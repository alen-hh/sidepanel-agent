export const DEEPSEEK_ASR_ENDPOINT = "https://api.deepseek.com/v1/tools/asr"
export const MAX_RECORDING_SECONDS = 20

const TARGET_SAMPLE_RATE = 16000
const MAX_AUDIO_BYTES = 8 * 1024 * 1024

export interface AsrResponse {
  request_id: string
  text: string
  duration_ms: number
}

function downsampleBuffer(
  samples: Float32Array,
  inputSampleRate: number,
  outputSampleRate: number
): Float32Array {
  if (outputSampleRate === inputSampleRate) return samples
  if (outputSampleRate > inputSampleRate) return samples
  const ratio = inputSampleRate / outputSampleRate
  const newLength = Math.round(samples.length / ratio)
  const result = new Float32Array(newLength)
  let offsetResult = 0
  let offsetBuffer = 0
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio)
    let accum = 0
    let count = 0
    for (
      let index = offsetBuffer;
      index < nextOffsetBuffer && index < samples.length;
      index += 1
    ) {
      accum += samples[index]
      count += 1
    }
    result[offsetResult] = count > 0 ? accum / count : 0
    offsetResult += 1
    offsetBuffer = nextOffsetBuffer
  }
  return result
}

function mergeBuffers(chunks: Float32Array[], totalLength: number): Float32Array {
  const result = new Float32Array(totalLength)
  let offset = 0
  for (const chunk of chunks) {
    result.set(chunk, offset)
    offset += chunk.length
  }
  return result
}

function writeString(view: DataView, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index))
  }
}

function encodeWav16BitMono(samples: Float32Array, sampleRate: number): Blob {
  const dataSize = samples.length * 2
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)

  writeString(view, 0, "RIFF")
  view.setUint32(4, 36 + dataSize, true)
  writeString(view, 8, "WAVE")
  writeString(view, 12, "fmt ")
  view.setUint32(16, 16, true) // PCM chunk size
  view.setUint16(20, 1, true) // Audio format: PCM
  view.setUint16(22, 1, true) // Channels: mono
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true) // Byte rate
  view.setUint16(32, 2, true) // Block align
  view.setUint16(34, 16, true) // Bits per sample
  writeString(view, 36, "data")
  view.setUint32(40, dataSize, true)

  let offset = 44
  for (let index = 0; index < samples.length; index += 1) {
    const sample = Math.max(-1, Math.min(1, samples[index]))
    view.setInt16(
      offset,
      sample < 0 ? sample * 0x8000 : sample * 0x7fff,
      true
    )
    offset += 2
  }

  return new Blob([buffer], { type: "audio/wav" })
}

export interface WavRecorder {
  stop: () => Promise<Blob>
  cancel: () => void
}

export async function startWavRecorder(): Promise<WavRecorder> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Microphone recording is not supported in this browser.")
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      echoCancellation: true,
      noiseSuppression: true
    }
  })

  let audioContext: AudioContext
  try {
    audioContext = new AudioContext({ sampleRate: TARGET_SAMPLE_RATE })
  } catch {
    audioContext = new AudioContext()
  }

  if (audioContext.state === "suspended") {
    await audioContext.resume()
  }

  const source = audioContext.createMediaStreamSource(stream)
  const processor = audioContext.createScriptProcessor(4096, 1, 1)
  const silentGain = audioContext.createGain()
  silentGain.gain.value = 0

  const chunks: Float32Array[] = []
  let totalLength = 0
  let closed = false

  processor.onaudioprocess = (event) => {
    if (closed) return
    const input = event.inputBuffer.getChannelData(0)
    const copy = new Float32Array(input.length)
    copy.set(input)
    chunks.push(copy)
    totalLength += copy.length
  }

  source.connect(processor)
  processor.connect(silentGain)
  silentGain.connect(audioContext.destination)

  const cleanup = async () => {
    if (closed) return
    closed = true
    processor.onaudioprocess = null
    try {
      source.disconnect()
      processor.disconnect()
      silentGain.disconnect()
    } catch {
      // Ignore disconnect errors.
    }
    for (const track of stream.getTracks()) {
      track.stop()
    }
    try {
      await audioContext.close()
    } catch {
      // Ignore close errors.
    }
  }

  return {
    stop: async () => {
      const sampleRate = audioContext.sampleRate
      await cleanup()
      const merged = mergeBuffers(chunks, totalLength)
      if (merged.length === 0) {
        throw new Error("No audio was captured.")
      }
      const resampled = downsampleBuffer(merged, sampleRate, TARGET_SAMPLE_RATE)
      const outputRate =
        sampleRate > TARGET_SAMPLE_RATE ? TARGET_SAMPLE_RATE : sampleRate
      return encodeWav16BitMono(resampled, outputRate)
    },
    cancel: () => {
      void cleanup()
    }
  }
}

export async function transcribeWithDeepSeekAsr(
  audioBlob: Blob,
  apiKey: string,
  signal?: AbortSignal
): Promise<AsrResponse> {
  const trimmedKey = apiKey.trim()
  if (!trimmedKey) {
    throw new Error("DeepSeek ASR API key is not configured.")
  }
  if (audioBlob.size > MAX_AUDIO_BYTES) {
    throw new Error("Recorded audio exceeds the 8 MiB limit.")
  }

  const formData = new FormData()
  formData.append("file", audioBlob, "speech.wav")

  const response = await fetch(DEEPSEEK_ASR_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + trimmedKey
    },
    body: formData,
    signal
  })

  if (!response.ok) {
    let detail = ""
    try {
      const body = await response.json()
      detail =
        body?.error?.message ||
        body?.message ||
        (typeof body === "string" ? body : "")
    } catch {
      try {
        detail = await response.text()
      } catch {
        detail = ""
      }
    }
    const statusLabel = "HTTP " + response.status
    throw new Error(detail ? statusLabel + ": " + detail : statusLabel)
  }

  const data = (await response.json()) as Partial<AsrResponse>
  return {
    request_id: typeof data.request_id === "string" ? data.request_id : "",
    text: typeof data.text === "string" ? data.text.trim() : "",
    duration_ms: typeof data.duration_ms === "number" ? data.duration_ms : 0
  }
}
