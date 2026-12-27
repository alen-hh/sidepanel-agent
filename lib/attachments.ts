import type { Translator } from "@/lib/i18n"
import JSZip from "jszip"
import type { ChatCompletionContentPart } from "openai/resources/chat/completions"

export type AttachmentKind = "document" | "image" | "audio" | "video"
export type UploadedMediaKind = Exclude<AttachmentKind, "document">

export interface UploadedDocumentAttachment {
  kind: "document"
  name: string
  content: string
  truncated?: boolean
}

export interface UploadedMediaAttachment {
  kind: UploadedMediaKind
  name: string
  mimeType: string
  dataUrl: string
  size: number
}

export type UploadedAttachment =
  | UploadedDocumentAttachment
  | UploadedMediaAttachment

const MAX_DOCUMENT_UPLOAD_BYTES = 2 * 1024 * 1024
const MAX_DOCUMENT_UPLOAD_CHARS = 120_000
const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024
const MAX_AUDIO_UPLOAD_BYTES = 25 * 1024 * 1024
const MAX_VIDEO_UPLOAD_BYTES = 25 * 1024 * 1024

const DOCUMENT_EXTENSIONS = [".txt", ".md", ".doc", ".docx"] as const

const SUPPORTED_UPLOAD_EXTENSIONS = [
  ...DOCUMENT_EXTENSIONS,
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".mp3",
  ".wav",
  ".m4a",
  ".aac",
  ".ogg",
  ".flac",
  ".webm",
  ".mp4",
  ".mov"
] as const

export const SUPPORTED_UPLOAD_ACCEPT = SUPPORTED_UPLOAD_EXTENSIONS.join(",")

interface MediaTypeInfo {
  kind: UploadedMediaKind
  mimeType: string
}

const MEDIA_TYPES: Record<string, MediaTypeInfo> = {
  ".png": { kind: "image", mimeType: "image/png" },
  ".jpg": { kind: "image", mimeType: "image/jpeg" },
  ".jpeg": { kind: "image", mimeType: "image/jpeg" },
  ".webp": { kind: "image", mimeType: "image/webp" },
  ".gif": { kind: "image", mimeType: "image/gif" },
  ".mp3": { kind: "audio", mimeType: "audio/mpeg" },
  ".wav": { kind: "audio", mimeType: "audio/wav" },
  ".m4a": { kind: "audio", mimeType: "audio/mp4" },
  ".aac": { kind: "audio", mimeType: "audio/aac" },
  ".ogg": { kind: "audio", mimeType: "audio/ogg" },
  ".flac": { kind: "audio", mimeType: "audio/flac" },
  ".mp4": { kind: "video", mimeType: "video/mp4" },
  ".mov": { kind: "video", mimeType: "video/quicktime" }
}

export function getFileExtension(fileName: string) {
  const match = fileName.toLowerCase().match(/\.[^.]+$/)
  return match ? match[0] : ""
}

function isDocumentExtension(ext: string) {
  return (DOCUMENT_EXTENSIONS as readonly string[]).includes(ext)
}

function resolveMediaType(ext: string, fileType: string) {
  if (ext === ".webm") {
    const normalized = fileType.toLowerCase()
    return normalized.startsWith("audio/")
      ? { kind: "audio" as const, mimeType: "audio/webm" }
      : { kind: "video" as const, mimeType: "video/webm" }
  }
  return MEDIA_TYPES[ext]
}

function getMediaUploadLimit(kind: UploadedMediaKind) {
  if (kind === "image") return MAX_IMAGE_UPLOAD_BYTES
  if (kind === "audio") return MAX_AUDIO_UPLOAD_BYTES
  return MAX_VIDEO_UPLOAD_BYTES
}

function assertUploadSize(file: File, maxBytes: number, t: Translator) {
  if (file.size > maxBytes) {
    throw new Error(
      t("sidepanel.uploadTooLarge", {
        size: maxBytes / 1024 / 1024
      })
    )
  }
}

async function extractDocument(
  file: File,
  ext: string,
  t: Translator
): Promise<{ content: string; truncated: boolean }> {
  let content = ""

  if (ext === ".txt" || ext === ".md") {
    content = await file.text()
  } else if (ext === ".docx") {
    const buffer = await file.arrayBuffer()
    const zip = await JSZip.loadAsync(buffer)
    const documentXmlFile = zip.file("word/document.xml")
    if (!documentXmlFile) {
      throw new Error(t("sidepanel.docxInvalid"))
    }

    const documentXml = await documentXmlFile.async("text")
    const xmlDoc = new DOMParser().parseFromString(
      documentXml,
      "application/xml"
    )
    if (xmlDoc.querySelector("parsererror")) {
      throw new Error(t("sidepanel.docxParseFailed"))
    }

    const paragraphs = Array.from(xmlDoc.getElementsByTagName("w:p"))
      .map((paragraph) =>
        Array.from(paragraph.getElementsByTagName("w:t"))
          .map((node) => node.textContent || "")
          .join("")
      )
      .filter(Boolean)
    content = paragraphs.join("\n")
  } else {
    const buffer = await file.arrayBuffer()
    content = new TextDecoder("windows-1252")
      .decode(buffer)
      .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\u00FF]/g, " ")
  }

  const normalized = content
    .replace(/\u0000/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
  if (!normalized) {
    throw new Error(t("sidepanel.uploadNoText"))
  }

  if (normalized.length > MAX_DOCUMENT_UPLOAD_CHARS) {
    return {
      content:
        normalized.slice(0, MAX_DOCUMENT_UPLOAD_CHARS) + "\n\n...[truncated]",
      truncated: true
    }
  }

  return { content: normalized, truncated: false }
}

function readFileAsDataUrl(
  file: File,
  mimeType: string,
  t: Translator
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    const typedBlob =
      file.type === mimeType ? file : new Blob([file], { type: mimeType })
    reader.onload = () => {
      if (typeof reader.result === "string" && reader.result) {
        resolve(reader.result)
      } else {
        reject(new Error(t("sidepanel.uploadReadFailed")))
      }
    }
    reader.onerror = () => {
      reject(new Error(t("sidepanel.uploadReadFailed")))
    }
    reader.readAsDataURL(typedBlob)
  })
}

export async function readUploadedAttachment(
  file: File,
  t: Translator
): Promise<UploadedAttachment> {
  const ext = getFileExtension(file.name)

  if (isDocumentExtension(ext)) {
    assertUploadSize(file, MAX_DOCUMENT_UPLOAD_BYTES, t)
    const document = await extractDocument(file, ext, t)
    return {
      kind: "document",
      name: file.name,
      content: document.content,
      truncated: document.truncated
    }
  }

  const media = resolveMediaType(ext, file.type)
  if (!media) {
    throw new Error(t("sidepanel.uploadUnsupported"))
  }

  assertUploadSize(file, getMediaUploadLimit(media.kind), t)
  const dataUrl = await readFileAsDataUrl(file, media.mimeType, t)

  return {
    kind: media.kind,
    name: file.name,
    mimeType: media.mimeType,
    dataUrl,
    size: file.size
  }
}

function stripDataUrlPrefix(dataUrl: string) {
  const marker = ";base64,"
  const index = dataUrl.indexOf(marker)
  return index >= 0 ? dataUrl.slice(index + marker.length) : dataUrl
}

function getAudioFormat(fileName: string) {
  const ext = getFileExtension(fileName)
  return ext ? ext.slice(1) : "mp3"
}

export function buildAttachmentContentPart(
  attachment: UploadedAttachment
): ChatCompletionContentPart | null {
  if (attachment.kind === "document") return null

  if (attachment.kind === "image") {
    return {
      type: "image_url",
      image_url: { url: attachment.dataUrl }
    }
  }

  if (attachment.kind === "audio") {
    return {
      type: "input_audio",
      input_audio: {
        data: stripDataUrlPrefix(attachment.dataUrl),
        format: getAudioFormat(attachment.name)
      }
    } as unknown as ChatCompletionContentPart
  }

  return {
    type: "video_url",
    video_url: { url: attachment.dataUrl }
  } as unknown as ChatCompletionContentPart
}
