# My PWA App

A Progressive Web Application built with Vite + React + TypeScript.

## 🚀 Quick Start

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 📦 PWA Features

### Auto-Update Service Worker
- Automatically updates when new version is available
- Caches app shell for offline access
- Smart caching strategy for assets

### Manifest Configuration
- **Name**: My PWA App
- **Short Name**: PWA App
- **Theme Color**: #3178c6 (TypeScript blue)
- **Display**: Standalone (native app experience)
- **Icons**: 192x192, 512x512, maskable variants

### Caching Strategy
- **App Shell**: Cache First (permanent)
- **Google Fonts**: Cache First (1 year)
- **Images**: Cache First (30 days)
- **Assets**: Stale While Revalidate (7 days)

## 📱 Install on Devices

### Desktop (Windows/Mac/Linux)
1. Open app in Chrome/Edge
2. Look for install icon in address bar (⊕)
3. Click "Install"
4. App appears in Start Menu/Desktop/Dock

### Android (Chrome)
1. Open app in Chrome
2. Tap menu (⋮) → "Install app"
3. Or "Add to Home screen"
4. App icon appears on home screen

### iOS (Safari)
1. Open app in Safari
2. Tap Share button
3. Scroll down → "Add to Home Screen"
4. Tap "Add"
5. App icon appears on home screen

## 🛠️ Generate Icons

To regenerate PWA icons:
```bash
node generate-icons.cjs
```

This creates:
- `icon-192x192.png` - Main app icon
- `icon-512x512.png` - Large app icon
- `icon-maskable-192x192.png` - Android adaptive icon
- `icon-maskable-512x512.png` - Android adaptive icon (large)

## 📁 Project Structure

```
pwa-app/
├── public/
│   ├── icon-192x192.png
│   ├── icon-512x512.png
│   ├── icon-maskable-192x192.png
│   ├── icon-maskable-512x512.png
│   ├── icon.svg
│   └── favicon.ico
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
├── dist/              # Production build
├── vite.config.ts     # Vite + PWA config
├── generate-icons.cjs # Icon generator
├── package.json
└── README.md
```

## ⚙️ Configuration

### Vite Config (`vite.config.ts`)
```typescript
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: "My PWA App",
        short_name: "PWA App",
        // ... more config
      }
    })
  ]
})
```

### Customize Manifest
Edit `vite.config.ts` to change:
- App name and description
- Theme and background colors
- Icons and screenshots
- App shortcuts

## 🧪 Testing PWA

### 1. Check Manifest
Visit: `http://localhost:5173/manifest.webmanifest`

### 2. Check Service Worker
Open DevTools → Application → Service Workers

### 3. Lighthouse Audit
1. Open DevTools → Lighthouse
2. Select "Progressive Web App"
3. Run audit
4. Target: 100/100

### 4. Test Offline
1. Open DevTools → Application
2. Check "Offline"
3. Reload page
4. App should still load

## 🚀 Deployment

### Deploy to Vercel
```bash
npm i -g vercel
vercel --prod
```

### Deploy to Netlify
```bash
npm i -g netlify-cli
netlify deploy --prod --dir=dist
```

### Deploy to GitHub Pages
```bash
npm i -D gh-pages
npx gh-pages -d dist
```

## 📊 Performance Metrics

### Target Scores
- **Performance**: 90+
- **Accessibility**: 90+
- **Best Practices**: 90+
- **SEO**: 90+
- **PWA**: 100

### Build Size
- **Total**: ~234 KB (gzipped: ~64 KB)
- **JS**: ~194 KB (gzipped: ~61 KB)
- **CSS**: ~1.4 KB (gzipped: ~0.7 KB)

## 🔧 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## 📞 Support

### Useful Links
- [Vite Docs](https://vitejs.dev/)
- [PWA Docs](https://web.dev/progressive-web-apps/)
- [Vite PWA Plugin](https://vite-pwa-org.netlify.app/)

### Troubleshooting

**Service Worker not registering?**
- Check HTTPS (required for production)
- Clear old service workers in DevTools
- Hard refresh (Ctrl+Shift+R)

**Install button not showing?**
- Verify manifest is valid
- Check if already installed
- Test on HTTPS or localhost

---

**Built with:**
- ⚡ Vite
- ⚛️ React 19
- 📘 TypeScript
- 🔧 Vite PWA Plugin

**Status**: ✅ Production Ready
**Version**: 1.0.0
