# Ahmed Atef: Portfolio Frontend

The frontend for my developer portfolio. It's a dark neon interface in a programmer/HUD style, with all content loaded live from the FastAPI backend (`../Portfolio-Backend-FastAPI`).

**Live:** <https://ahmed3atef.github.io/Portfolio-Frontend/> · **API:** <https://portfolio-backend-b6bbe035.fastapicloud.dev/docs>

## Features

- **Pages:** Home, Skills, Experience, Projects, Rewards and Contact, each on its own route.
- **Home:** the hero has an identity-scan photo ring and live stats (projects, skills, certificates).
- **Skills and Projects:** searchable with a `grep` box. Projects also have a "live demos only" filter.
- **Contact form:** client-side validation and a hidden spam trap. It shows clear messages for invalid input, rate limits and mail errors (422/429/502).
- **Boot screen:** about 1.5 s, plays once per browser session, and skips on any key or click. It preloads the API data while it runs.
- **Background:** a canvas "network" of moving nodes. It pauses when the tab is hidden and doesn't animate if the visitor prefers reduced motion.
- **Status bar:** an IDE-style bar showing the current file and the live API status and latency.
- **PWA:** installable, with an offline cache for the API data, images and fonts. It includes a maskable icon, shortcuts and install screenshots.
- **Accessibility and speed:** keyboard focus styles, a skip link and reduced-motion support. Fonts are self-hosted, and no third-party CSS or JS is loaded.

## Stack

React 19 · React Router 7 · Vite 7 · vite-plugin-pwa · axios · Fontsource (Rajdhani, Inter, JetBrains Mono). The styles are plain CSS in `src/styles/` (design tokens in `theme.css`).

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173/Portfolio-Frontend/
```

To use a local backend instead of the live one, create `.env.local`:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

The backend allows CORS only from ports 5173 and 3000.

**Production build:** `npm run build && npm run preview -- --port 5173`. The service worker and PWA only work in the production build.

## Deploy (GitHub Pages)

```bash
npm run deploy     # builds and pushes dist/ to the gh-pages branch
```

`public/404.html` redirects deep links back to the app, since GitHub Pages has no fallback for single-page apps.

## Brand assets

The `<AA/>` logo is defined once in `scripts/brand/make_logo.py`. That script writes:

- `public/logo.svg`
- `public/favicon.svg`
- `public/logo-maskable.svg`
- `src/components/BrandMark.jsx`

`scripts/brand/render_icons.py` renders the PNG icons and the OG image with headless Chromium (Playwright):

```bash
python3 scripts/brand/make_logo.py .
docker run --rm -v "$PWD/scripts/brand":/tools:ro -v "$PWD/public":/pub:ro -v "$PWD/public":/out \
  mcr.microsoft.com/playwright/python:v1.65.2-noble \
  sh -c "pip install -q playwright==1.65.2 && python /tools/render_icons.py /pub /out"
```

## Structure

```text
src/
  components/   Navbar, StatusBar, BootScreen, NetworkBackground, BrandMark, Icon, Footer, PageHead, States
  pages/        Home, Skills, Experience, Projects, Rewards, Contact, NotFound
  hooks/        useApi (cached fetch), useTypingEffect, useReducedMotion
  services/     api.js (base URL, request cache, contact)
  styles/       theme.css, layout.css, pages.css
  utils/        dates.js, boot.js
public/         icons, logo, manifest screenshots, 404 redirect
```
