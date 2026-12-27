# Content Scripts UI (CSUI)

Read this when building or debugging injected UI with Plasmo: anchors, inline vs overlay placement, custom containers, styling, and lifecycle caveats.

## Contents

- [Basics and config](#basics-and-config)
- [Lifecycle and terminology](#lifecycle-and-terminology)
- [Anchor getters](#anchor-getters)
- [Root container and Shadow DOM](#root-container-and-shadow-dom)
- [Custom renderer](#custom-renderer)
- [Styling](#styling)
- [Caveats and verification](#caveats-and-verification)
- [Official docs](#official-docs)

## Basics and config

A `.ts` content script is an isolated-world script with no frontend runtime. Entries ending in `.tsx`, `.vue`, or `.svelte` are CSUI: Plasmo bundles the UI runtime, mounts the default-exported component into a Shadow DOM root container, and keeps page styles out. Use `content.tsx` for one CSUI or `contents/*.tsx` for many.

```tsx
// content.tsx — the default export is mounted automatically
const CustomButton = () => <button>Custom button</button>
export default CustomButton
```

```ts
import type { PlasmoCSConfig } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: ["https://example.com/*"],
  all_frames: false
}
```

`matches` decides where the script runs; other fields mirror Chrome's static content script config.

## Lifecycle and terminology

CSUI gets an **anchor**, creates or locates a **root container**, and mounts the component with the **renderer**.

| Term | Meaning |
| --- | --- |
| Anchor | `{ type: "overlay" \| "inline", element: Element }`; tells CSUI where and how to mount |
| Anchor-getter | Exported function returning an anchor or anchor list |
| Overlay | Top-level, max-z-index container positioned relative to the anchor |
| Inline | Component embedded in the page DOM next to the anchor element |
| Root Container | Shadow DOM element created by CSUI to isolate styles and markup |
| Renderer | Observes the DOM, matches anchors to root containers, mounts/unmounts components |

Without an anchor-getter, CSUI uses an overlay anchor on `document.body`: `{ type: "overlay", element: document.body }`. Read the anchor through `PlasmoCSUIProps`:

```tsx
import type { PlasmoCSUIProps } from "plasmo"

export default function AnchorType({ anchor }: PlasmoCSUIProps) {
  return <span>{anchor.type}</span>
}
```

Anchor-getters may be async, so they also control when mounting happens: wait for a selector before resolving.

## Anchor getters

### Overlay

```ts
import type { PlasmoGetOverlayAnchor } from "plasmo"

export const getOverlayAnchor: PlasmoGetOverlayAnchor = async () =>
  document.querySelector("#pricing")
```

Return a list with `getOverlayAnchorList`:

```ts
import type { PlasmoGetOverlayAnchorList } from "plasmo"

export const getOverlayAnchorList: PlasmoGetOverlayAnchorList = async () =>
  document.querySelectorAll("a")
```

Overlay containers listen to window scroll by default. `getOverlayAnchorList` does not observe anchors added after the initial render. Customize repositioning and return a cleanup:

```ts
import type { PlasmoWatchOverlayAnchor } from "plasmo"

export const watchOverlayAnchor: PlasmoWatchOverlayAnchor = (updatePosition) => {
  const interval = setInterval(() => updatePosition(), 8472)
  return () => clearInterval(interval)
}
```

### Inline

```ts
import type { PlasmoGetInlineAnchor } from "plasmo"

export const getInlineAnchor: PlasmoGetInlineAnchor = async () => ({
  element: document.querySelector("#pricing"),
  insertPosition: "afterend"
})
```

Returning just the element also works. For lists, return one `{ element, insertPosition }` per anchor:

```ts
import type { PlasmoGetInlineAnchorList } from "plasmo"

export const getInlineAnchorList: PlasmoGetInlineAnchorList = async () => {
  const anchors = document.querySelectorAll("a")
  return Array.from(anchors).map((element) => ({
    element,
    insertPosition: "afterend"
  }))
}
```

Like overlay lists, inline list getters do not watch anchors added later; use a custom renderer or an explicit re-mount strategy for changing lists.

## Root container and Shadow DOM

The built-in root container is a Shadow DOM host with the `plasmo-csui` custom tag. The shadow host is inserted after the inline anchor element, or before `document.body` for an overlay anchor. Style the container through `#plasmo-shadow-container` and `#plasmo-inline`.

### Custom mounting and closed roots

```tsx
import type { PlasmoMountShadowHost } from "plasmo"

export const mountShadowHost: PlasmoMountShadowHost = ({ shadowHost, anchor, mountState }) => {
  anchor.element.appendChild(shadowHost)
  mountState.observer.disconnect() // optional: stop the observer when you manage mounting
}
```

```ts
import type { PlasmoCreateShadowRoot } from "plasmo"

export const createShadowRoot: PlasmoCreateShadowRoot = (shadowHost) =>
  shadowHost.attachShadow({ mode: "closed" })
```

### Custom root container

```ts
import type { PlasmoGetRootContainer } from "plasmo"

export const getRootContainer = () => document.getElementById("extension-root")
```

Use this to mount directly into the page or an iframe. When `getRootContainer` is exported, Shadow DOM helpers such as `getStyle` and `getShadowHostId` are ignored; move needed logic into your custom container flow.

### Stable shadow host IDs

For lists where items are added or removed, export `getShadowHostId` so the renderer can detect removed containers without scanning the document:

```ts
import type { PlasmoGetShadowHostId } from "plasmo"

export const getShadowHostId: PlasmoGetShadowHostId = ({ element }) =>
  element.getAttribute("data-custom-id") + "-extension-overlay"
```

## Custom renderer

Export `PlasmoRender` when you need a custom container, mount logic, or `MutationObserver`:

```tsx
import { createRoot } from "react-dom/client"
import type { PlasmoRender } from "plasmo"

export const render: PlasmoRender = async ({ anchor, createRootContainer }) => {
  const rootContainer = await createRootContainer()
  const root = createRoot(rootContainer)
  root.render(<div>Custom renderer: {anchor.type}</div>)
}
```

The third renderer argument exposes built-in containers (`OverlayCSUIContainer` or the inline container) if you want default positioning around custom markup; pass `anchor` to the container. If you provide your own `MutationObserver`, do not export an anchor-getter, or Plasmo's built-in observer still starts.

## Styling

The Shadow DOM keeps most page styles out and your styles in. Export `getStyle` to return a `<style>` element.

### Raw CSS and stylesheets

```tsx
import type { PlasmoGetStyle } from "plasmo"

export const getStyle: PlasmoGetStyle = () => {
  const style = document.createElement("style")
  style.textContent = `.overlay { background: yellow; padding: 12px; }`
  return style
}
```

Import a stylesheet as text with `data-text:` (CSS/LESS/SASS are transformed and inlined):

```tsx
import styleText from "data-text:./style.scss"
import type { PlasmoGetStyle } from "plasmo"

export const getStyle: PlasmoGetStyle = () => {
  const style = document.createElement("style")
  style.textContent = styleText
  return style
}
```

### CSS Modules

Import the stylesheet twice: as text for `getStyle` and as a module for class names.

```tsx
import styleText from "data-text:./style.module.css"
import * as style from "./style.module.css"

export const getStyle = () => {
  const styleElement = document.createElement("style")
  styleElement.textContent = styleText
  return styleElement
}

export default function Overlay() {
  return <h1 className={style.header}>Captain Log</h1>
}
```

### Tailwind and CSS-in-JS

```tsx
import cssText from "data-text:~style.css"
import type { PlasmoGetStyle } from "plasmo"

export const getStyle: PlasmoGetStyle = () => {
  const style = document.createElement("style")
  style.textContent = cssText
  return style
}
```

If Tailwind plugins declare variables on `:root`, scope them to the shadow host with e.g. `cssText.replaceAll(":root", ":host(plasmo-csui)")`.

For CSS-in-JS, hydrate the cache into the style element returned by `getStyle`, for example Emotion:

```tsx
import createCache from "@emotion/cache"
import type { PlasmoGetStyle } from "plasmo"

const styleElement = document.createElement("style")
const styleCache = createCache({ key: "plasmo-emotion-cache", prepend: true, container: styleElement })

export const getStyle: PlasmoGetStyle = () => styleElement
```

### Custom fonts

Fonts declared only inside a Shadow DOM are not recognized, so load them globally:

1. Put the font in `assets/`, for example `assets/Fascinate.woff2`.
2. Create `font.css` next to the content script:

```css
@font-face {
  font-family: "Fascinate";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(data-base64:~assets/Fascinate.woff2) format("woff2");
}
```

3. Add it to the content script config: `css: ["font.css"]` alongside `matches`.
4. Use `font-family: "Fascinate"` in your CSUI styles.

## Caveats and verification

- **CSS variables are shared across the frame.** A page's `:root` variables can take precedence. Prefix custom variables, scope them under `:host`, or mount inside an iframe.
- **Global `*` rules can hit the root container.** Override root-container styles with an inline style or `!important`, for example `#plasmo-shadow-container { z-index: 2147483646 !important; }`.
- **Dynamic anchor lists are not observed.** List getters capture the initial set; use a custom renderer for virtualized or continuously changing lists.
- **Custom root container disables shadow helpers.** `getStyle`, `getShadowHostId`, and similar helpers are ignored when `getRootContainer` is exported.
- **Stable IDs help list unmounting.** Export `getShadowHostId` for repeated inline or overlay items.

Verification checklist:

- [ ] The component mounts only on URLs matched by `config.matches`.
- [ ] Overlay stays positioned above the page and tracks scroll (or your `watchOverlayAnchor`); inline sits beside the anchor with the intended `insertPosition`.
- [ ] DevTools shows the `plasmo-csui` custom tag and shadow root; CSUI styles do not leak into the page.
- [ ] Page CSS variables and `*` rules do not break the UI.
- [ ] Removing a dynamic item removes its shadow host; newly added items are handled by your renderer/getter logic.
- [ ] Custom fonts load without CSP errors.

## Official docs

- [Content Scripts](https://docs.plasmo.com/framework/content-scripts)
- [Content Scripts UI](https://docs.plasmo.com/framework/content-scripts-ui)
- [Life Cycle of Plasmo CSUI](https://docs.plasmo.com/framework/content-scripts-ui/life-cycle)
- [Styling Plasmo CSUI](https://docs.plasmo.com/framework/content-scripts-ui/styling)
- [Tailwind CSS quickstart](https://docs.plasmo.com/quickstarts/with-tailwindcss)
- [with-content-scripts-ui example](https://github.com/PlasmoHQ/examples/tree/main/with-content-scripts-ui)
