# PWA Setup Guide - dyad App

## ✅ PWA Features Implemented

### 1. Service Worker
- **Auto-update**: Service worker automatically updates when new version is available
- **Offline Support**: App works without internet connection
- **Smart Caching**: 
  - App shell cached permanently
  - Google Fonts cached for 1 year
  - Images cached for 30 days
  - 29 files precached (2.2 MB)

### 2. Web App Manifest
- **Name**: تطبيق dyad - إدارة العلاج والتأهيل
- **Short Name**: dyad
- **Theme Color**: #1a0f00
- **Background**: #ffffff
- **Display Mode**: Standalone (looks like native app)
- **Icons**: 192x192, 512x512, maskable variants
- **Shortcuts**: Quick access to Patients and Add Patient

### 3. Install Button
- Located in sidebar (above logout)
- Blue gradient design
- Shows install instructions for iOS
- Auto-hides after installation

## 📱 Installation Instructions

### Android (Chrome)
1. Open the app in Chrome
2. Click "تثبيت التطبيق" in sidebar
3. Click "Install" in the prompt
4. App appears on home screen

### iOS (Safari)
1. Open the app in Safari
2. Click "تثبيت التطبيق" in sidebar
3. Follow the alert instructions:
   - Tap Share button
   - Select "Add to Home Screen"
   - Tap "Add"
4. App appears on home screen

### Desktop (Chrome/Edge)
1. Open the app in browser
2. Look for install icon in address bar
3. Click "Install"
4. App appears as desktop application

## 🔧 Configuration

### vite.config.ts
```typescript
VitePWA({
  registerType: 'autoUpdate',
  manifest: { ... },
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
    runtimeCaching: [
      // Google Fonts cache
      // Images cache
    ]
  }
})
```

### Generated Files
```
dist/
├── manifest.webmanifest    # PWA manifest
├── sw.js                   # Service worker
├── workbox-*.js           # Workbox library
└── index.html             # Main HTML
```

## 🎨 Icons

All icons are auto-generated in `/public/icons/`:
- `icon-192x192.png` - Main app icon
- `icon-512x512.png` - Large app icon
- `icon-maskable-*.png` - Adaptive icons for Android
- `favicon-*.png` - Browser favicons
- `apple-touch-icon.png` - iOS home screen icon
- `screenshots/` - App screenshots for manifest

### Regenerate Icons
```bash
node scripts/generate-icons.cjs
```

## 📊 Cache Strategy

| Asset Type | Strategy | Max Age | Max Entries |
|------------|----------|---------|-------------|
| App Shell | Cache First | Permanent | - |
| Google Fonts | Cache First | 1 year | 10 |
| Images | Cache First | 30 days | 50 |
| API Calls | Network First | - | - |

## 🚀 Testing PWA

### 1. Build
```bash
npm run build
```

### 2. Preview (Production)
```bash
npm run preview
```

### 3. Chrome DevTools
1. Open DevTools → Application tab
2. Check "Manifest" section
3. Verify service worker registration
4. Test offline mode

### 4. Lighthouse
1. Open DevTools → Lighthouse tab
2. Select "Progressive Web App"
3. Run audit
4. Should score 100/100

## ✨ Features

### Offline Capabilities
- ✅ App loads without internet
- ✅ Cached data accessible
- ✅ Offline indicator in UI
- ✅ Auto-sync when back online

### App Shortcuts
Long-press app icon to access:
- المرضى (Patients)
- إضافة مريض (Add Patient)

### Auto-Update
- Service worker checks for updates on load
- New version downloads in background
- App updates on next reload
- No manual intervention needed

## 🔒 Security

- HTTPS required for production
- Service worker only works on HTTPS
- Exception: localhost for development
- All cached data is sandboxed

## 📱 Mobile Optimization

### Meta Tags
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
```

### Safe Areas
- Notch support on iPhone X+
- Status bar integration
- Home indicator spacing

## 🐛 Troubleshooting

### Install Button Not Showing
1. Check if already installed
2. Verify HTTPS in production
3. Check browser console for errors
4. Ensure manifest is valid

### Service Worker Not Registering
1. Check browser console
2. Verify scope is correct
3. Clear old service workers
4. Hard refresh (Ctrl+Shift+R)

### Cache Issues
```javascript
// In browser console
navigator.serviceWorker.getRegistrations().then(regs => {
  regs.forEach(reg => reg.unregister());
});
caches.keys().then(names => names.forEach(n => caches.delete(n)));
```

## 📈 Performance

### Lighthouse Scores Target
- Performance: 90+
- Accessibility: 90+
- Best Practices: 90+
- SEO: 90+
- PWA: 100

### Load Times
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Speed Index: < 3s

## 🎯 Next Steps

1. ✅ PWA configured
2. ✅ Service worker active
3. ✅ Install button added
4. ✅ Icons generated
5. ⏭️ Test on real devices
6. ⏭️ Deploy to HTTPS server

## 📞 Support

For issues or questions:
1. Check Chrome DevTools Console
2. Verify manifest validity
3. Test service worker registration
4. Check network tab for errors

---

**Status**: ✅ Production Ready
**Version**: 1.0.0
**Last Updated**: 2025-02-25
