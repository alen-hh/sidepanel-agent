# Messaging and storage

Read this when adding cross-context communication (`@plasmohq/messaging`) or persistent shared state (`@plasmohq/storage`). Both are separate packages, not part of the default template.

## Contents

- [`@plasmohq/messaging`](#plasmohqmessaging)
- [Message flow](#message-flow)
- [Relay flow](#relay-flow)
- [Ports](#ports)
- [`@plasmohq/storage`](#plasmohqstorage)
- [SecureStorage](#securestorage)
- [React hook `useStorage`](#react-hook-usestorage)
- [Examples and docs](#examples-and-docs)

## `@plasmohq/messaging`

```bash
pnpm install @plasmohq/messaging
```

The library requires the background service worker in a `background/` folder, not a flat `background.ts`. Move an existing script to `background/index.ts` first. Message and port file names become their names.

```
.
├── background
│   ├── index.ts
│   ├── messages
│   │   └── ping.ts
│   └── ports
│       └── mail.ts
```

Plasmo generates static types for handler names during `plasmo dev` and `plasmo build`. If TypeScript reports that `name` is `never`, run the dev server and restart the TypeScript server.

| API | From | To | One-time | Long-lived |
| --- | --- | --- | --- | --- |
| Message Flow | Extension pages / content scripts | Background service worker | Yes | No |
| Relay Flow | Website page | Content script / background | Yes | No |
| Ports | Extension pages / content scripts | Background service worker | No | Yes |
| Ports | Background service worker | Extension pages / content scripts | No | Yes |
| Ports + Relay | Background service worker | Web page | Yes | Yes |

## Message flow

Use a message handler when a popup, options page, tab page, or content script needs a one-time request to the background service worker, such as offloading work or proxying a cross-origin fetch.

```ts
// background/messages/ping.ts
import type { PlasmoMessaging } from "@plasmohq/messaging"

const handler: PlasmoMessaging.MessageHandler = async (req, res) => {
  const message = await querySomeApi(req.body.id)
  res.send({ message })
}

export default handler
```

```ts
// popup.tsx, a tab page, or a content script
import { sendToBackground } from "@plasmohq/messaging"

const resp = await sendToBackground({
  name: "ping",
  body: { id: 123 }
})
```

`req.body` is the sender payload; `res.send(...)` resolves the sender's promise. Message names are typed from `background/messages/*` after compilation. A content script running in the `MAIN` world has no extension runtime, so it must include the extension ID (find it in `chrome://extensions`):

```ts
const resp = await sendToBackground({
  name: "ping",
  body: { id: 123 },
  extensionId: "your-extension-id"
})
```

End-to-end body typing is still in progress. Pass generics explicitly when you want typed bodies:

```ts
// background/messages/ping.ts
export type RequestBody = { id: number }
export type ResponseBody = { message: string }

const handler: PlasmoMessaging.MessageHandler<RequestBody, ResponseBody> =
  async (req, res) => {
    res.send({ message: `Hello ${req.body.id}` })
  }
```

```ts
import type { RequestBody, ResponseBody } from "~background/messages/ping"

const resp = await sendToBackground<RequestBody, ResponseBody>({
  name: "ping",
  body: { id: 123 }
})
```

## Relay flow

The Relay Flow connects a target webpage to the background service worker through `window.postMessage` and a content script relay. It is in **public alpha**: expect bugs and API changes. Restrict `config.matches` so unrelated origins cannot use the relay.

```ts
// contents/relay.ts
import type { PlasmoCSConfig } from "plasmo"
import { relayMessage } from "@plasmohq/messaging"

export const config: PlasmoCSConfig = {
  matches: ["https://www.example.com/*"] // only relay messages from this origin
}

relayMessage({ name: "ping" })
```

```ts
// webpage code
import { sendToBackgroundViaRelay } from "@plasmohq/messaging"

const resp = await sendToBackgroundViaRelay({ name: "ping" })
```

From a context without `chrome.runtime` (for example a sandbox page), pass a local handler as the second argument: `relayMessage({ name: "ping" }, async (req) => ({ message: "Hello from sandbox" }))`. For production web-to-extension messaging, compare with Chrome's native `externally_connectable` approach and pick the one your security model supports.

## Ports

The Ports API is also in **public alpha**. It wraps Chrome's port API to keep a long-lived connection to the background service worker.

```ts
// background/ports/mail.ts
import type { PlasmoMessaging } from "@plasmohq/messaging"

const handler: PlasmoMessaging.PortHandler = async (req, res) => {
  console.log(req)
  res.send({ message: "Hello from port handler" })
}

export default handler
```

In React, use the `usePort` hook from `@plasmohq/messaging/hook`:

```tsx
// tabs/delta.tsx
import { usePort } from "@plasmohq/messaging/hook"

export default function DeltaTab() {
  const mailPort = usePort("mail")

  return (
    <div>
      {mailPort.data?.message}
      <button onClick={() => mailPort.send({ hello: "world" })}>Send data</button>
    </div>
  )
}
```

Outside React, use `getPort` from `@plasmohq/messaging/port` and remove your listener when the context is destroyed:

```ts
import { getPort } from "@plasmohq/messaging/port"

const messageListener = (msg) => console.log(msg)
const mailPort = getPort("mail")
mailPort.onMessage.addListener(messageListener)
mailPort.postMessage({ hello: "world" })
// cleanup: mailPort.onMessage.removeListener(messageListener)
```

## `@plasmohq/storage`

```bash
pnpm install @plasmohq/storage
```

Listing `@plasmohq/storage` as a dependency in a Plasmo project automatically enables the `storage` permission in the generated manifest. The package exports three modules:

| Module | Purpose |
| --- | --- |
| `@plasmohq/storage` | Base `Storage` API |
| `@plasmohq/storage/secure` | `SecureStorage` with at-rest encryption |
| `@plasmohq/storage/hook` | React `useStorage` hook |

### Base Storage

```ts
import { Storage } from "@plasmohq/storage"

const storage = new Storage() // area defaults to "sync"

await storage.set("key", "value")
const data = await storage.get("key")
await storage.set("capt", { color: "red" })
const capt = await storage.get("capt")
```

- Works in extension pages, content scripts (isolated world), and background service workers. Values must be serializable (primitives or plain objects/arrays).
- `area` defaults to `"sync"` across signed-in Chrome instances. Use `new Storage({ area: "local" })` for device-local data; other Chrome storage areas work the same way.
- Copy selected keys to the webpage's `localStorage` when used in content scripts or extension pages with `new Storage({ copiedKeyList: ["shield-modulation"] })`.
- Not available in a content script running in the `MAIN` world, because extension APIs are unavailable there. Use messaging or an isolated content script instead.
- Watch changes for cross-context sync:

```ts
storage.watch({
  "serial-number": (change) => console.log(change.newValue),
  make: (change) => console.log(change.newValue)
})
```

- Firefox development requires an explicit add-on ID or the storage API fails with a temporary add-on ID error. Add it under `manifest.browser_specific_settings.gecko.id`:

```json
"manifest": {
  "browser_specific_settings": {
    "gecko": { "id": "your-id@example.com" }
  }
}
```

Use an email-like ID (`your-id@example.com`) for MV2, or a UUID (`{ed7ba470-8e54-465e-825c-99712043e01c}`) for MV3. Confirm the final ID on the Firefox developer page after publishing.

### SecureStorage

```ts
import { SecureStorage } from "@plasmohq/storage/secure"

const storage = new SecureStorage()
await storage.setPassword("roosevelt")
await storage.set("key", "value")
const data = await storage.get("key")
```

`SecureStorage` extends `Storage` with encryption/decryption at rest via Web Crypto `SubtleCrypto`, which requires a secure context (HTTPS). It protects stored values with the password; it does not make extension memory or bundled code secret.

### React hook `useStorage`

```tsx
import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/hook"

const [hailingFrequency] = useStorage("hailing")

// custom area
const [localValue] = useStorage({
  key: "hailing",
  instance: new Storage({ area: "local" })
})
```

Static versus function initial values:

- `useStorage("hailing", "42")` renders `"42"` only in this hook instance when storage has no value; other contexts see `undefined` or their own initial value until a value is written.
- `useStorage("hailing", (v) => (v === undefined ? "42" : v))` writes the initial value to storage, so every context sees `"42"`.

Advanced API for controlled inputs:

```tsx
const [value, setValue, { setRenderValue, setStoreValue, remove }] =
  useStorage("hailing")

<input value={value} onChange={(e) => setRenderValue(e.target.value)} />
<button onClick={() => setStoreValue()}>Save</button>
<button onClick={() => remove()}>Remove</button>
```

Every `useStorage` hook watching the same key stays in sync across popup, options, content scripts, and background contexts.

## Examples and docs

- [with-messaging example](https://github.com/PlasmoHQ/examples/tree/main/with-messaging)
- [with-storage example](https://github.com/PlasmoHQ/examples/tree/main/with-storage)
- [Messaging API docs](https://docs.plasmo.com/framework/messaging)
- [Storage API docs](https://docs.plasmo.com/framework/storage)
