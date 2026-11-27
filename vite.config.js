import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const BASE = "/Portfolio-Frontend/";
const API_ORIGIN = "https://portfolio-backend-b6bbe035.fastapicloud.dev";

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "favicon.png", "apple-touch-icon.png", "logo.svg"],
      manifest: {
        id: BASE,
        name: "Ahmed Atef — Backend Developer",
        short_name: "Ahmed.Atef",
        description: "Portfolio of Ahmed Atef: backend developer. Projects, experience, skills and certificates.",
        lang: "en",
        dir: "ltr",
        start_url: BASE,
        scope: BASE,
        display: "standalone",
        display_override: ["standalone", "minimal-ui"],
        launch_handler: { client_mode: ["navigate-existing", "auto"] },
        prefer_related_applications: false,
        orientation: "any",
        background_color: "#06080e",
        theme_color: "#06080e",
        categories: ["portfolio", "developer", "productivity"],
        icons: [
          { src: "pwa-64x64.png", sizes: "64x64", type: "image/png" },
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "maskable-icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          { src: "logo.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
        ],
        shortcuts: [
          { name: "Projects", short_name: "Projects", url: `${BASE}projects`, icons: [{ src: "pwa-192x192.png", sizes: "192x192" }] },
          { name: "Experience", short_name: "Experience", url: `${BASE}experience`, icons: [{ src: "pwa-192x192.png", sizes: "192x192" }] },
          { name: "Contact", short_name: "Contact", url: `${BASE}contact`, icons: [{ src: "pwa-192x192.png", sizes: "192x192" }] },
        ],
        screenshots: [
          { src: "screenshot-desktop.png", sizes: "1280x800", type: "image/png", form_factor: "wide", label: "Home — identity scan" },
          { src: "screenshot-mobile.png", sizes: "750x1334", type: "image/png", form_factor: "narrow", label: "Projects on mobile" },
        ],
      },
      workbox: {
        navigateFallback: `${BASE}index.html`,
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        // Precache only the Latin font files; other subsets are fetched (and cached) on demand.
        globIgnores: ["**/*-{cyrillic,cyrillic-ext,greek,greek-ext,vietnamese,latin-ext,devanagari}-*.woff2", "screenshot-*.png", "og-image.png"],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // Portfolio data: fast from cache, refreshed in the background, works offline.
            urlPattern: ({ url }) => url.origin === API_ORIGIN && url.pathname.startsWith("/api/") && !url.pathname.startsWith("/api/contact"),
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "api-data",
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            urlPattern: ({ request }) => request.destination === "font",
            handler: "CacheFirst",
            options: { cacheName: "fonts", expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
          {
            // Project / certificate / profile images on Cloudinary.
            urlPattern: ({ url }) => url.origin === "https://res.cloudinary.com",
            handler: "CacheFirst",
            options: {
              cacheName: "images",
              expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
});
