# Cody Ren · Personal website

The site is a static portfolio with an optional interactive tool graph. Node.js 20 or later builds HTML from local content. There are no runtime packages, hosted fonts, model calls or application servers. The graph shows a simulated JSON request and reads local project data. The browser stores only the colour preference in local storage.

## Build and preview

Run these commands in `personal_website` with Node.js installed.

```sh
npm test
npm run preview
```

The tests build the site first. Open [the local preview](http://127.0.0.1:4173/) and stop it with Ctrl+C. You can also open `dist/index.html` directly. In that mode **Copy link** produces a local file URL. Use the deployed website to get public links.

## How to edit

| File | Purpose |
| --- | --- |
| `src/profile.json` | Site URL, introduction, contacts, studies and grouped skills |
| `src/projects.json` | One entry per project, in presentation order. The first three appear on the homepage |
| `src/page.mjs` | Shared shell, metadata, navigation and initial homepage |
| `src/stories.mjs` | Shared case study layout, figures, metrics, optional architecture and individual project extras |
| `public/assets/explorer.js` | Graph, profile and contact panels, keyboard interactions and history |
| `public/assets/media.js` | Image viewer, playback controls and sharing |
| `public/assets/styles.css`, `layout.css` | Graph, case studies, themes, responsive layout and accessibility |
| `public/media/` | Approved captures, recorded demos and architecture diagrams |
| `tools/share.html` | Render this at 1200 × 630 to refresh `public/assets/share.png` after a branding change |

Each project has a stable internal `id` for the graph and homepage anchors, and a `slug` for the shareable path. For example, Atlas uses `research` and `projects/atlas/`. Keep both stable after sharing links. A new project needs one image at minimum. Copy an existing entry, choose unique keys, add a 24 × 24 SVG icon path and choose the first three tags for the cards. The case study uses all tags. Optional `diagram`, `stats` and `extra` fields add detail. Use lossless WebP for screenshots, with filenames given without the extension. Keep long explanations in the article. Keep `summary` to one short sentence. The build expects trusted, locally edited content.

Run `npm run build` after editing. Files in `dist/` are generated. For a new release use a clean checkout so deleted pages or assets from earlier builds cannot linger. Never put credentials or drafts in `public/`.

## Hosting and public URLs

The [Pages workflow](.github/workflows/pages.yml) runs on every push to `main`. It reads the configured Pages URL into `SITE_URL`, runs `npm test` to build and check the site, then publishes only the contents of `dist/` if the tests pass. Keep `dist/` out of Git. The site uses relative assets and generates canonical links, social metadata and the sitemap for the deployment URL.

1. Use this directory as the website repository root. In **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**.
2. Push to `main` and check **Actions → Publish portfolio to GitHub Pages**. If the first push happened before Pages was enabled, use **Run workflow** on `main` to retry without another commit.
3. Open the deployment URL and check the homepage, all six project routes and `assets/share.png`. Confirm that a direct refresh, back navigation, email and profile links work.
4. Local builds default to `https://misaka-0721.github.io/personal_website/` unless you set `SITE_URL`. If the published address differs, update `site` in `src/profile.json` for local previews and the links in the separate GitHub profile README before publishing it.

## Review checklist

- On desktop, hover or tab between a project node and its matching card. Confirm the selection does not change until activation.
- Open a featured project and press browser Back. The three featured items should return. Try Back and Forward after using more than one tool.
- On a phone, check the first card, scroll to a returned result, and use Explore another tool. Test the six project nodes on a narrow viewport.
- Check both themes, reduced motion, keyboard focus, Escape to close media, architecture zoom, demo playback controls and the long legal screenshot.
- Verify dates, personal contributions and evaluation caveats before replacing evidence.
