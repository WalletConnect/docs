# WalletConnect Docs 

WalletConnect's documentation site, built with [Fumadocs](https://fumadocs.dev) on Next.js. It was migrated from Mintlify, and every URL from the Mintlify site still works.

## Development

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # static export to out/: generates every page and fails on any broken MDX
pnpm preview    # build, then serve out/ through the Cloudflare Worker at http://localhost:8787
pnpm lint
```

`pnpm dev` doesn't run the Worker, so redirects and `.md` URLs only work in `pnpm preview`.

## Hosting

The site is a static export (`output: 'export'`) served by Cloudflare Workers Static Assets, configured in `wrangler.jsonc`. There is no Next.js server.

- `out/`: every page, `/api/search.json`, `/llms*.txt`, the `.md` files, and OG images, all built by `pnpm build`.
- `worker/index.ts`: runs in front of page URLs and handles the redirects from `redirects.json`, `/<page>.md`, and Markdown for clients sending `Accept: text/markdown`. Anything else is served straight from `out/`; unknown URLs get `out/404.html`.
- Deploys: the `Deploy` GitHub Actions workflow (`.github/workflows/deploy.yml`) runs `wrangler deploy` on every push to `main`, served at `docs.walletconnect.com`. Every PR gets a preview URL in a PR comment. `pnpm run deploy` deploys by hand. Don't also connect Cloudflare Workers Builds, or the two deployers overwrite each other.

## Project layout

| Path | What it is |
| --- | --- |
| `content/docs/**/*.mdx` | Pages. The file path is the URL (`content/docs/network/specs.mdx` → `/network/specs`; an `index.mdx` maps to its folder, so `content/docs/wallets/index.mdx` → `/wallets`). |
| `content/navigation.json` | Sidebar and tabs. It keeps the schema of Mintlify's `docs.json` → `navigation`. |
| `content/snippets/` | Reusable MDX partials (formerly `/snippets`). |
| `redirects.json` | Redirects, applied by the Cloudflare Worker (`worker/index.ts`). |
| `openapi/*.json` | WalletConnect Pay OpenAPI specs, one per API version. |
| `public/` | Images, logos, and other static files. |
| `components/mdx.tsx` | Every component available in MDX without an import. |
| `lib/navigation.tsx` | Turns `navigation.json` into the Fumadocs page tree. |

## Writing docs

- **New page:** create an `.mdx` file under `content/docs/`, then add its path to `content/navigation.json`. Pages that aren't in the navigation still build and can be reached by URL.
- **Frontmatter:** `title`, `description`, `sidebarTitle` (the sidebar label), and `mode: frame` (a landing page with no title, TOC, or page actions).
- **Components:** use only the Fumadocs components registered in `components/mdx.tsx`. Mintlify syntax (`<Note>`, `<CardGroup>`, `<CodeGroup>`) breaks the build. [`AGENTS.md`](AGENTS.md#mdx-components) is the reference for every component and its props.
- **Code block titles:** write ```` ```ts title="app.ts" ````. For code tabs, give each block `tab="..."`.
- **Snippets:** import them with `import Relay from "@/content/snippets/cloud/relay.mdx"` and render them with `<Relay components={props.components} />`. You have to pass `components` so the snippet can use the MDX components.

### Navigation (`content/navigation.json`)

| `navigation.json` key | Rendered as |
| --- | --- |
| `tabs[]` | Navbar tabs |
| `dropdowns[]` (Wallets → Web, Android, …) and `versions[]` | A switcher next to the tabs |
| Top-level `group` | A section heading in the sidebar |
| Nested `group` | A collapsible folder |
| `global.anchors[]` | Links pinned above the sidebar on every tab |
| `anchors[]` on a tab (Payments → Report an Issue) | Replaces the global anchor with the same `anchor` label on that tab |
| A page not listed anywhere | Still gets a URL and the tab row; its sidebar shows only the anchors |

## API reference

API reference pages render `<APIPage document="<version>.json" operations={[...]} />` with [fumadocs-openapi](https://fumadocs.dev/docs/integrations/openapi).

`pnpm generate` (or the **Update OpenAPI Specs** GitHub workflow) does four things:

1. Fetches the latest specs.
2. Rewrites `openapi/`.
3. Rewrites `content/docs/payments/api-reference/<version>/`.
4. Updates the API Reference group (Payments tab → Get Started) in `navigation.json` and the `/payments/api-reference/latest` redirect.

## Built-in extras

- `⌘K` search: the index is exported to `/api/search.json` at build time and searched in the browser (`components/search.tsx`).
- The `.md` version of every page (`/wallets.md`), plus `/llms.txt`, `/llms-full.txt` and smaller `llms-full.txt` files by platform and section (`/wallets/ios/llms-full.txt`), defined in `lib/llms-bundles.ts`.
- Per-page actions: "Copy Markdown" and "Open in ChatGPT / Claude / …".
- OG images under `/og/...`.
- PostHog analytics, on the same project and host as before. Override them with `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST`.
