# Plasmo configuration, assets, and builds

Read this when changing project layout, manifest overrides, environment variables, assets or import schemes, icons, locale/tab/sandbox pages, or build targets.

## Contents

- [Project layout and `src/`](#project-layout-and-src)
- [Manifest overrides](#manifest-overrides)
- [Environment variables](#environment-variables)
- [Assets and import schemes](#assets-and-import-schemes)
- [Icons](#icons)
- [Build targets, tags, and flags](#build-targets-tags-and-flags)
- [Extension pages, tabs, locales, sandbox, and remote code](#extension-pages-tabs-locales-sandbox-and-remote-code)
- [Official docs](#official-docs)

## Project layout and `src/`

By default, all entry files and source files live in the project root. Plasmo also supports a `src/` layout, created with:

```bash
pnpm create plasmo --with-src
```

When using `src/`, keep **all** entry files (`popup.tsx`, `options.tsx`, `background.ts`, `contents/*`, `tabs/*`, and so on) in `src/`, and keep `assets/` at the project root. If an entry file stays outside `src/`, Plasmo will not find it and the built extension will be empty.

For TypeScript resolution, point the `~*` path at `./src/*`:

```json
{
  "extends": "plasmo/templates/tsconfig.base",
  "exclude": ["node_modules"],
  "include": [".plasmo/index.d.ts", "./**/*.ts", "./**/*.tsx"],
  "compilerOptions": {
    "paths": {
      "~*": ["./src/*"]
    },
    "baseUrl": "."
  }
}
```

How `~` resolves depends on context:

- **Default layout, source module import**: `~foo/bar` resolves to the project root.
- **`src/` layout, source module import**: `~foo/bar` resolves to `src/foo/bar`.
- **Scheme imports and manifest overrides**: `~` always resolves to the project root, for example `data-base64:~assets/icon.png` and `~raw.js` in `manifest.web_accessible_resources`.
- **Absolute `/` imports**: always resolve to the project root, regardless of `src/`.

Source code modules are files ending in `.ts`, `.tsx`, `.svelte`, `.vue`, or `.json`. For custom aliases:

- Map local or external TypeScript modules with `compilerOptions.paths` in `tsconfig.json`.
- Map an external file or API-compatible package with `package.json#alias` (for example, aliasing `react` and `react-dom` to `preact/compat`). Declare TypeScript types for external files.

## Manifest overrides

Plasmo generates `manifest.json` from your entry files. Add extra manifest fields in `package.json#manifest`; they are merged into the generated manifest.

```json
{
  "manifest": {
    "permissions": ["activeTab"],
    "host_permissions": ["https://example.com/*"],
    "default_locale": "en",
    "browser_specific_settings": {
      "gecko": { "id": "$FIREFOX_EXT_ID" }
    }
  }
}
```

Plasmo copies these `package.json` fields into the manifest automatically:

| `package.json` | Manifest field |
| --- | --- |
| `version` | `version` |
| `displayName` | `name` |
| `description` | `description` |
| `author` | `author` |
| `homepage` | `homepage_url` |

Substitutions inside `manifest`:

- `$ENV_VAR` is replaced with the environment variable of that name (public or private). If the variable is missing, Plasmo removes the field entirely.
- `__MSG_<key>__` uses a locale message key. See [Locales](#extension-pages-tabs-locales-sandbox-and-remote-code).

Web-accessible resources declared in `manifest.web_accessible_resources` are copied into the extension bundle, including globs, files referenced with `~`, and files inside `node_modules` packages:

```json
{
  "manifest": {
    "web_accessible_resources": [
      {
        "resources": ["~raw.js", "assets/pic*.png", "resources/test.json"],
        "matches": ["https://example.com/*"]
      }
    ]
  }
}
```

The copied files are reachable with `chrome.runtime.getURL()`. In runtime code, refer to a bundled asset folder with its bundle-absolute path (`/assets/wasm/...`), not with `~assets/...`. A `url:` import in a content script also adds that asset to `web_accessible_resources` automatically.

## Environment variables

Plasmo loads `.env*` files. Only variables prefixed with `PLASMO_PUBLIC_` are injected into extension code; access them as `process.env.PLASMO_PUBLIC_NAME`.

Built-in client-side variables:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `development` or `production`, depending on the command |
| `PLASMO_TARGET` | Target such as `chrome-mv3` |
| `PLASMO_BROWSER` | Browser name such as `chrome` or `firefox` |
| `PLASMO_MANIFEST_VERSION` | `mv3` or `mv2` |
| `PLASMO_TAG` | `dev`, `prod`, or a custom `--tag` value |

File precedence and cascading:

- `.env` is the base file.
- `.env.development` or `.env.production` follows `NODE_ENV`.
- `.env.<browser>` and `.env.<tag>` follow `--target` and `--tag`.
- `.env.local`, `.env.<browser>.local`, `.env.<tag>.local`, and `.env.<NODE_ENV>.local` override non-local files.
- `--env=.env.important` loads a file with the highest priority.

For example, `plasmo build --target=safari-mv3 --tag=alpha` considers `.env.safari`, `.env.alpha`, and `.env` (plus local variants). Within a namespace, values cascade, with later/more-specific files overriding earlier ones.

Environment variables work in more places than source code:

```ts
// Content script config
matches: ["$PLASMO_PUBLIC_SITE_URL/"]

// Remote code import
import "https://example.com/js?id=$PLASMO_PUBLIC_GTAG_ID"
```

```json
// package.json manifest override (private variables allowed here)
"manifest": { "key": "$CRX_PUBLIC_KEY" }
```

They also work in locale message strings. Remember that client-visible values are bundled into the extension and readable by users; do not put secrets in `.env` files that reach extension code.

## Assets and import schemes

All schemes use the form `<scheme>:<path>`. Paths can be relative, project-absolute (`/`), or tilde-based (`~`); remember the tilde rules above.

| Scheme | Result |
| --- | --- |
| `raw:./file` | Copies the file to the bundle root with a content hash. Returns an absolute `chrome-extension://` URL. |
| `raw-env:./file` | Like `raw`, with `PLASMO_PUBLIC_*` variables substituted. Useful for text assets. |
| `url:./file` | Bundles/optimizes the asset (HTML/JS/CSS/images), copies it with a hash, and returns an absolute URL. In content scripts it is added to `web_accessible_resources`. |
| `data-text:./style.css` | Reads, transforms, and inlines the content as a string. Use it to inject CSS into a CSUI Shadow DOM. |
| `data-text-env:./file` | Like `data-text`, with public env substitution. |
| `data-base64:~assets/icon.png` | Reads, transforms, and inlines the asset as a base64 data URI. |
| `data-env:./data.json` | Reads/injects public env and returns the runtime value (for JSON, an object without `JSON.parse`). |
| `react:./logo.svg` | Converts an SVG into a React component with SVGR/SVGO. |

Plain imports also work for `.css`, `.pcss`, `.sass`, `.scss`, `.less`, `.json`, `.json5`, `.graphql`, and `.gql`.

## Icons

Put PNG icons in `assets/`. Plasmo reads `assets/icon.png` by default and generates the 16, 32, 48, 64, and 128 px sizes.

- Alternative source names (pick one): `icon512`, `icon-512`, `icon-512x512`, `icon1024`, `icon-1024`, `icon-1024x1024`, each with `.png`.
- Development mode makes the icon grayscale unless you provide `assets/icon.development.png`.
- Tag-specific icons: `icon.<tag>.png` or `icon.<tag>.<NODE_ENV>.png`.
- Override a specific size with `icon<size>.png`, `icon-<size>.png`, or `icon-<size>x<size>.png` (optionally with `.<NODE_ENV>` before the extension).

## Build targets, tags, and flags

| Command | Output | Purpose |
| --- | --- | --- |
| `pnpm dev` / `plasmo dev` | `build/chrome-mv3-dev` | Watch, rebuild, live reload, HMR. Source maps on by default. |
| `pnpm build` / `plasmo build` | `build/chrome-mv3-prod` | Production bundle. |
| `pnpm package` / `plasmo package` | Production zip | Package for stores. |
| `plasmo build --zip` | `build/` plus zip | Build and package together. |
| `plasmo build --target=<browser>-<mv>` | `build/<target>-prod` | Build another browser/manifest pair. |
| `plasmo build --tag=staging` | `build/chrome-mv3-staging` | Custom tag; sets `PLASMO_TAG` and prioritizes `.env.staging` / `.env.staging.local`. |

Dev server defaults are `localhost:1012` (`--serve-host`, `--serve-port`) and HMR at `localhost:1815` (`--hmr-host`, `--hmr-port`), with the build reporter on HMR port + 1. Disable dev source maps with `--no-source-maps`.

Supported targets:

- `chrome-mv3` (default)
- `firefox-mv2`
- `firefox-mv3` (experimental)
- Chromium variants such as `edge-mv3`, `brave-mv3`, `opera-mv3`
- `safari-mv3` requires a workaround (Apple's web extension converter)

`--target` also enables target-specific `.env.<browser>`, target-specific entry files such as `popup.<browser>.tsx`, and `process.env.PLASMO_BROWSER` dead-code elimination:

```ts
if (process.env.PLASMO_BROWSER === "safari") {
  console.log("A")
} else {
  console.log("B")
}
```

Other build flags:

- `--source-maps`: include source maps in production.
- `--bundle-buddy`: generate a Bundle Buddy report (pair with `--source-maps`).
- `--no-minify`: disable minification.
- `--hoist`: deduplicate/hoist dependencies for smaller, faster bundles; can break plugins that load dependencies dynamically.
- `--env=.env.important`: load a highest-priority env file.
- `--verbose`: print detailed logs for debugging and bug reports.

Maintenance: update with `pnpm up -L plasmo` (or pin the version and reinstall; other package managers may need a lockfile refresh). To try the experimental build, set `"plasmo": "lab"` in dependencies and install.

## Extension pages, tabs, locales, sandbox, and remote code

- **Extension page entries**: `popup.tsx`, `options.tsx`, `newtab.tsx`, `sidepanel.tsx`, and `devtools.tsx`, or their folder forms (`popup/index.tsx`, and so on). Adding one while `plasmo dev` runs may require manually refreshing the extension.
- **Custom HTML**: place `popup.html` next to `popup.tsx` (or `popup/index.html`). Keep `__plasmo_static_index_title__` in the title; Plasmo injects the root element and script, so do not add them yourself.

```html
<!DOCTYPE html>
<html>
  <head>
    <title>__plasmo_static_index_title__</title>
    <meta charset="utf-8" />
  </head>
  <body></body>
</html>
```

- **Tab pages**: add `tabs/<name>.tsx` with a default-exported React component. It is served at `chrome-extension://<extension-id>/tabs/<name>.html`. Open it with `chrome.tabs.create({ url: chrome.runtime.getURL("tabs/<name>.html") })`; use tab pages for onboarding, auth, or multi-page flows.
- **Locales**: pick one location and stay with it: `/locales/{lang}/messages.json`, `/assets/_locales/{lang}/messages.json`, or `/assets/locales/{lang}/messages.json`. Set `"default_locale": "en"` in `package.json#manifest`; otherwise Plasmo picks the first locale alphabetically. Use `chrome.i18n.getMessage("key")` in code and `__MSG_key__` in package/manifest fields. Locale messages support env vars. The dev server watches locale files that existed when it started.
- **Sandbox pages**: create `sandbox.ts` (served as `sandbox.html`) or `sandboxes/<name>.ts` (served as `sandboxes/<name>.html`). Mount the page in an iframe and communicate with `window.postMessage`. Sandbox pages have a relaxed CSP that allows `eval`, but no direct extension APIs.
- **Remote code**: import a URL directly at build time, optionally with env substitution:

```ts
import "https://www.googletagmanager.com/gtag/js?id=$PLASMO_PUBLIC_GTAG_ID"
```

Plasmo downloads and bundles the remote code during the build, satisfying Manifest V3's restriction on remotely hosted code. Runtime `eval` belongs in a sandbox page instead.

## Official docs

- [Customization: src directory](https://docs.plasmo.com/framework/customization/src)
- [Customization: aliases](https://docs.plasmo.com/framework/customization/alias)
- [Customization: manifest](https://docs.plasmo.com/framework/customization/manifest)
- [Customization: HTML templates](https://docs.plasmo.com/framework/customization/html)
- [Environment variables](https://docs.plasmo.com/framework/env)
- [Assets](https://docs.plasmo.com/framework/assets)
- [Icon](https://docs.plasmo.com/framework/icon)
- [Import resolution](https://docs.plasmo.com/framework/import)
- [Tab pages](https://docs.plasmo.com/framework/tab-pages)
- [Localization](https://docs.plasmo.com/framework/locales)
- [Sandbox pages](https://docs.plasmo.com/framework/sandbox-pages)
- [Remote code](https://docs.plasmo.com/framework/remote-code)
- [Build workflow](https://docs.plasmo.com/framework/workflows/build)
- [Dev workflow](https://docs.plasmo.com/framework/workflows/dev)
- [Workflow FAQ and supported targets](https://docs.plasmo.com/framework/workflows/faq)
- [Examples](https://github.com/PlasmoHQ/examples)
