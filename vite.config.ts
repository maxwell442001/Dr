import { defineConfig } from "vite";
import dyadComponentTagger from "@dyad-sh/react-vite-component-tagger";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    dyadComponentTagger(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'logo.png', 'logo2.png', 'robots.txt'],
      manifest: {
        name: "تطبيق dyad - إدارة العلاج والتأهيل",
        short_name: "dyad",
        description: "تطبيق شامل لإدارة جلسات العلاج الطبيعي والتأهيل الرياضي",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#1a0f00",
        orientation: "any",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "/icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "/icons/icon-maskable-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "maskable"
          },
          {
            src: "/icons/icon-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable"
          }
        ],
        categories: ["medical", "productivity"],
        prefer_related_applications: false,
        shortcuts: [
          {
            "name": "المرضى",
            "short_name": "المرضى",
            "description": "عرض قائمة المرضى",
            "url": "/patients",
            "icons": [
              {
                "src": "/icons/icon-192x192.png",
                "sizes": "192x192"
              }
            ]
          },
          {
            "name": "إضافة مريض",
            "short_name": "إضافة",
            "description": "إضافة مريض جديد",
            "url": "/patients/add",
            "icons": [
              {
                "src": "/icons/icon-192x192.png",
                "sizes": "192x192"
              }
            ]
          }
        ],
        screenshots: [
          {
            "src": "/icons/screenshots/screenshot-1280x720.png",
            "sizes": "1280x720",
            "type": "image/png",
            "form_factor": "wide",
            "label": "Desktop View"
          },
          {
            "src": "/icons/screenshots/screenshot-540x720.png",
            "sizes": "540x720",
            "type": "image/png",
            "form_factor": "narrow",
            "label": "Mobile View"
          }
        ],
        share_target: {
          "action": "/share",
          "method": "POST",
          "enctype": "multipart/form-data",
          "params": {
            "title": "title",
            "text": "text",
            "url": "url"
          }
        }
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,woff,ttf,eot}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30 // 30 days
              }
            }
          },
          {
            urlPattern: /\.(?:js|css|woff2?)$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'assets-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7 // 7 days
              }
            }
          }
        ]
      },
      devOptions: {
        enabled: false
      },
      // Desktop and Mobile support
      manifestFilename: 'manifest.webmanifest'
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
