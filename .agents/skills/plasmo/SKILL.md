---
name: plasmo
description: >-
  Guide agents to build and maintain Chrome and browser extensions with the
  Plasmo framework: file-based entry points, popups, options, newtab,
  sidepanel, tab and devtools pages, content scripts, content script UI
  (CSUI), background service workers, manifest overrides, environment
  variables, targets, and build/package workflows. Use whenever the user
  mentions Plasmo, plasmo dev/build/package, @plasmohq/messaging,
  @plasmohq/storage, or asks to create, debug, or extend a Plasmo extension,
  even if they only describe a Chrome extension feature such as a popup,
  content script overlay, background messaging, or shared storage. Also use
  when working inside an existing Plasmo project with popup.tsx, contents/,
  tabs/, or package.json manifest overrides. Skip non-Plasmo extension stacks
  (WXT, CRXJS, raw Manifest V3) unless migrating to Plasmo.
---

# Plasmo browser extensions

Plasmo is a file-based browser extension framework, like Next.js for extensions. Entry files declare what the extension contains: `popup.tsx` becomes the popup, `content.tsx` becomes a content script UI, and `background.ts` becomes the service worker. Plasmo generates `manifest.json` from those files plus `package.json#manifest`. The default target is Manifest V3 for Chrome (`chrome-mv3`), with first-class React and TypeScript support.

Work with the version installed in the project. Plasmo changes quickly, so read `package.json` first and fetch the official docs linked at the end when a flag or API is uncertain.

## Inspect the project first

- `package.json`: scripts (`dev`, `build`, `package`), `manifest` overrides, `displayName`, and dependencies (`plasmo`, `@plasmohq/messaging`, `@plasmohq/storage`, React version).
- `tsconfig.json`: whether `compilerOptions.paths["~*"]` is `["./src/*"]`, which means the optional `src/` layout is enabled.
- Entry files: `popup.tsx` or `popup/index.tsx`, `options.tsx`, `newtab.tsx`, `sidepanel.tsx`, `devtools.tsx`, `background.ts` or `background/index.ts`, `content.ts(x)` or `contents/`, `tabs/`, `sandboxes/`, and `assets/icon.png`.
- Companion packages are not installed by the generated template. Run `pnpm add @plasmohq/storage` or `pnpm add @plasmohq/messaging` before importing them.
- Do not hand-write `manifest.json` or edit `build/`. Both are generated outputs and your edits disappear on the next build.

## Project map

| Path | Becomes | Notes |
| --- | --- | --- |
| `popup.tsx` or `popup/index.tsx` | Popup page | Default-export a React component. |
| `options.tsx` or `options/index.tsx` | Options page (`options_ui`) | Default-export a React component. |
| `newtab.tsx` or `newtab/index.tsx` | New Tab override | Default-export a React component. |
| `sidepanel.tsx` or `sidepanel/index.tsx` | Side Panel | Default-export a React component. |
| `devtools.tsx` or `devtools/index.tsx` | DevTools page | Default-export a React component. |
| `background.ts` or `background/index.ts` | Background service worker | Use `background/index.ts` when adding `@plasmohq/messaging`. |
| `content.ts` or `contents/*.ts` | Content script in the isolated world | No UI runtime is bundled for `.ts`. Add `export {}` when there are no imports or exports. |
| `content.tsx` or `contents/*.tsx` | Content Script UI (CSUI) | Default-export a component; Plasmo mounts it in a Shadow DOM. `.vue` and `.svelte` entries work the same way. |
| `tabs/<name>.tsx` | Static extension page | Available at `chrome-extension://<id>/tabs/<name>.html`. |
| `sandbox.ts` or `sandboxes/<name>.ts` | Sandbox page | Available as `sandbox.html` or `sandboxes/<name>.html`; relaxed CSP allows dynamic `eval` here. |
| `assets/icon.png` | Extension icons | Plasmo generates the 16, 32, 48, 64, and 128 px sizes. |
| `package.json#manifest` | Manifest overrides | Use for `permissions`, `host_permissions`, `web_accessible_resources`, `default_locale`, `browser_specific_settings`. |
| `background/messages/<name>.ts` | One-time message handler | Requires `@plasmohq/messaging`; the file name is the message name. |
| `background/ports/<name>.ts` | Long-lived port handler | Requires `@plasmohq/messaging`; the file name is the port name. |

## Workflow

### 1. Scaffold a new extension

```bash
pnpm create plasmo
# or: yarn create plasmo / npm create plasmo
```

Pass a project name to skip the naming prompt: `pnpm create plasmo "My Extension"`. `npm` does not forward flags to its child command, so separate them with `--`:

```bash
npm create plasmo -- --entry=options,newtab,contents/inline
pnpm create plasmo --entry=options,newtab,contents/inline
pnpm create plasmo --with-src
pnpm create plasmo --with-tailwindcss
pnpm create plasmo --with-env
```

`--entry` takes comma-separated entry names such as `options`, `newtab`, and `contents/inline`. `--with-<example>` pulls an official example template. The docs list Node.js 16.14 or later; prefer a current Node LTS.

### 2. Develop with live reload

```bash
pnpm dev
# or: npm run dev / plasmo dev
```

This writes `build/chrome-mv3-dev`, watches files, rebuilds, and reloads the extension with React HMR. Dev builds prefix the extension name with `DEV |` and gray out the icon.

Load `build/chrome-mv3-dev` once:

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and choose `build/chrome-mv3-dev`.
4. Pin the extension from the puzzle-piece menu to reach its popup.

Refresh the extension manually after adding a new page entry such as `options.tsx` or a `tabs/` page. The dev runtime may not be listening for a page that did not exist when it started.

Useful flags: `--target=firefox-mv2`, `--no-source-maps`, `--serve-host`, `--serve-port`, `--hmr-host`, `--hmr-port`.

### 3. Build and package

```bash
pnpm build          # build/chrome-mv3-prod
pnpm package        # production zip for stores
pnpm build --zip    # build and zip in one step
plasmo build --target=firefox-mv2   # build/firefox-mv2-prod
plasmo build --tag=staging          # build/chrome-mv3-staging, PLASMO_TAG=staging
```

The default target is `chrome-mv3`. Official targets are `chrome-mv3`, `firefox-mv2`, and experimental `firefox-mv3`; Chromium variants such as `edge-mv3`, `brave-mv3`, and `opera-mv3` generally work. `safari-mv3` needs a workaround. See [references/configuration.md](references/configuration.md) for target files, env precedence, and optimization flags (`--source-maps`, `--no-minify`, `--hoist`, `--bundle-buddy`, `--env`).

### 4. Verify in the right context

- **Popup, options, newtab, sidepanel, devtools, tabs**: open the page and check the browser UI. Extension pages have full extension APIs.
- **Content scripts and CSUI**: reload the matched web page, inspect it in DevTools, and check the isolated script context or the `plasmo-csui` shadow host.
- **Background service worker**: on `chrome://extensions`, click the **Service Worker** link to open its inspector. Popup console logs will not show background errors.
- **Errors**: run `plasmo --verbose` for detailed CLI output before guessing.

## Core patterns

Install a companion package before importing it.

### Popup or options page

```tsx
// popup.tsx (after: pnpm add @plasmohq/storage)
import { useStorage } from "@plasmohq/storage/hook"

export default function Popup() {
  const [enabled, setEnabled] = useStorage("enabled", true)

  return (
    <button onClick={() => setEnabled(!enabled)}>
      {enabled ? "Enabled" : "Disabled"}
    </button>
  )
}
```

`@plasmohq/storage` is a separate install and automatically adds the `storage` permission when listed as a dependency.

### Content script

```ts
// content.ts
import type { PlasmoCSConfig } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: ["https://example.com/*"],
  all_frames: true
}

export {}
```

`.ts` content scripts skip the frontend runtime. Keep them lean for DOM work; use `.tsx` when you need UI.

### Content Script UI

```tsx
// content.tsx
import cssText from "data-text:./style.css"

import type { PlasmoCSConfig, PlasmoGetStyle } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: ["https://example.com/*"]
}

export const getStyle: PlasmoGetStyle = () => {
  const style = document.createElement("style")
  style.textContent = cssText
  return style
}

export default function Overlay() {
  return <div className="overlay">Injected UI</div>
}
```

CSUI styles live in a Shadow DOM: inject them through `getStyle` (with `data-text:` for CSS files) instead of a plain `import "./style.css"`. Anchors, custom containers, and styling caveats are in [references/content-script-ui.md](references/content-script-ui.md).

### Background service worker

```ts
// background.ts
export {}

chrome.runtime.onInstalled.addListener(() => {
  console.log("Installed")
})
```

`export {}` keeps the file a module, which Plasmo's TypeScript setup expects. In MV3 the worker can stop when idle, so keep durable state in storage rather than module variables.

### Messaging

With `@plasmohq/messaging` installed, the background script must move into `background/index.ts`:

```ts
// background/messages/ping.ts
import type { PlasmoMessaging } from "@plasmohq/messaging"

const handler: PlasmoMessaging.MessageHandler = async (req, res) => {
  res.send({ message: `pong: ${req.body.id}` })
}

export default handler
```

```ts
// from a popup, tab page, or content script
import { sendToBackground } from "@plasmohq/messaging"

const resp = await sendToBackground({
  name: "ping",
  body: { id: 123 }
})
```

Plasmo generates handler-name types on dev/build. If TypeScript reports that `name` is `never`, start the dev server and restart the TypeScript server. Relay and port flows are covered in [references/messaging-storage.md](references/messaging-storage.md).

### Storage

```ts
import { Storage } from "@plasmohq/storage"

const storage = new Storage({ area: "local" }) // defaults to "sync"
await storage.set("capt", { color: "red" })
const capt = await storage.get("capt")
```

`Storage` works in extension pages, content scripts, and the background worker. It is not available in a content script running in the `MAIN` world. Use `useStorage("key", initialValue)` from `@plasmohq/storage/hook` for React state that stays in sync across contexts.

### Environment variables

```ini
# .env.local
PLASMO_PUBLIC_API_URL=https://api.example.com
```

```ts
const apiUrl = process.env.PLASMO_PUBLIC_API_URL
```

Only variables prefixed with `PLASMO_PUBLIC_` are injected into extension code. Everything in the extension bundle is readable by users, so never place secrets there; private variables are only for manifest overrides and similar build-time substitutions.

### Manifest override

Edit `package.json`, not a manifest file:

```json
{
  "manifest": {
    "permissions": ["activeTab"],
    "host_permissions": ["https://example.com/*"]
  }
}
```

## Rules that prevent bugs

- **Never create `manifest.json` by hand.** Plasmo generates it from entry files and `package.json#manifest`; `version`, `displayName` (as `name`), `description`, `author`, and `homepage` are copied from `package.json`.
- **`src/` layout moves every entry file.** With `src/`, put `popup.tsx`, `background.ts`, `contents/`, and all other source files under `src/`, update `tsconfig.json` `paths["~*"]` to `./src/*`, and keep `assets/` at the project root. Otherwise Plasmo builds an empty extension.
- **`~` depends on context.** In source modules it points to the source root (`src/` when that layout is enabled); in scheme imports such as `data-base64:~assets/icon.png` and in manifest overrides it always points to the project root. `/` always means the project root.
- **Blank `.ts` scripts need `export {}`.** Without an import or export, TypeScript treats the file as a script rather than a module and Plasmo may reject it.
- **`.ts` vs `.tsx` changes the bundle.** `.ts` content scripts omit React/Vue/Svelte runtime; `.tsx`, `.vue`, and `.svelte` are treated as CSUI and bundle the UI runtime.
- **Service worker memory is not durable.** MV3 stops idle workers and loses their variables; persist with `@plasmohq/storage`, extension storage, or a remote service. Dev mode keeps the worker active, so dev results do not prove production behavior.
- **Content scripts live in an isolated world.** They cannot read page JavaScript globals directly; use `world: "MAIN"` only when you must touch `window`, and remember MAIN-world scripts lose `chrome.*` and the Storage API. A MAIN-world sender must pass `extensionId` to `sendToBackground`.
- **CORS belongs in the background.** Content scripts inherit the page's origin. Proxy cross-origin fetches through a background message handler, and declare only the narrowest `host_permissions` the background or extension pages need.
- **CSUI style isolation has limits.** CSS variables are shared with the page frame (prefix yours, scope to `:host`, or use an iframe), global `*` rules can override the root container (override `#plasmo-shadow-container` or use `!important`), and custom fonts must be declared in global CSS via `config.css` plus `data-base64:`.
- **Anchor lists are static.** `getOverlayAnchorList` and `getInlineAnchorList` do not observe anchors added later. For reorder- or removal-heavy lists, set a stable `getShadowHostId` so unmount lookup stays efficient.
- **Messaging needs the folder layout.** Handlers live in `background/messages/` and ports in `background/ports/`, next to `background/index.ts`; a flat `background.ts` will not register them.
- **Only `PLASMO_PUBLIC_*` reaches client code.** Do not treat env vars as secret storage: bundle contents are inspectable. Use a backend for credentials.
- **Icons must be PNG files in `assets/`.** Use `assets/icon.png` or an alternative such as `icon512.png`; `icon.development.png` overrides the gray dev icon. Supported generated sizes are 16, 32, 48, 64, and 128 px.
- **Remote code in MV3 is build-time only.** Plasmo bundles `import "https://..."` during build; dynamic `eval` belongs in a sandbox page, not normal extension pages.
- **New page entries need a manual extension refresh** during `plasmo dev`; otherwise the new popup, options, newtab, sidepanel, devtools, or tabs page may not appear.
- **Check the installed version.** Plasmo is alpha software and flags/APIs shift; when something is not covered here, fetch the official page or example instead of inventing an option.

## References

Read only the reference for the task at hand:

| Task | Read |
| --- | --- |
| Manifest overrides, env precedence, import schemes, icons, `src/`/aliases, locales, tabs/sandbox, targets and build flags | [references/configuration.md](references/configuration.md) |
| CSUI anchors, inline vs overlay, lifecycle, custom root container or renderer, styling, Tailwind, fonts, caveats | [references/content-script-ui.md](references/content-script-ui.md) |
| `@plasmohq/messaging` message/relay/ports flows, `@plasmohq/storage`, SecureStorage, `useStorage`, Firefox add-on ID | [references/messaging-storage.md](references/messaging-storage.md) |

## Official docs

Fetch these when a signature, flag, or latest behavior matters:

- Framework and quick start: [docs.plasmo.com/framework](https://docs.plasmo.com/framework)
- Extension pages: [docs.plasmo.com/framework/ext-pages](https://docs.plasmo.com/framework/ext-pages)
- Content scripts: [docs.plasmo.com/framework/content-scripts](https://docs.plasmo.com/framework/content-scripts)
- Content Scripts UI: [docs.plasmo.com/framework/content-scripts-ui](https://docs.plasmo.com/framework/content-scripts-ui)
- Background service worker: [docs.plasmo.com/framework/background-service-worker](https://docs.plasmo.com/framework/background-service-worker)
- Messaging: [docs.plasmo.com/framework/messaging](https://docs.plasmo.com/framework/messaging)
- Storage: [docs.plasmo.com/framework/storage](https://docs.plasmo.com/framework/storage)
- Environment variables: [docs.plasmo.com/framework/env](https://docs.plasmo.com/framework/env)
- Manifest overrides: [docs.plasmo.com/framework/customization/manifest](https://docs.plasmo.com/framework/customization/manifest)
- New project, dev server, build, FAQ: [new](https://docs.plasmo.com/framework/workflows/new), [dev](https://docs.plasmo.com/framework/workflows/dev), [build](https://docs.plasmo.com/framework/workflows/build), [FAQ](https://docs.plasmo.com/framework/workflows/faq)
- Examples: [github.com/PlasmoHQ/examples](https://github.com/PlasmoHQ/examples)
- Framework source: [github.com/PlasmoHQ/plasmo](https://github.com/PlasmoHQ/plasmo)

## Review checklist

- [ ] Entry files are in the right place (project root, or `src/` when that layout is configured), and `assets/` stays at the project root.
- [ ] Manifest changes live in `package.json#manifest`; there is no hand-written `manifest.json` and no manual edits under `build/`.
- [ ] State that must survive worker restarts or cross contexts uses `@plasmohq/storage` or a backend, not module variables.
- [ ] CSUI styles are injected through `getStyle` and `data-text:`, and checked against page CSS variables and `*` rules.
- [ ] The right target and command are used (`pnpm dev` for `chrome-mv3-dev`, `pnpm build` for `chrome-mv3-prod`, `--target` for Firefox and other browsers).
- [ ] The change is verified in the matching context: extension page, matched web page, or service worker inspector.
