const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function generateIcons() {
  const publicDir = path.join(__dirname, 'public');
  
  // Create SVG icon
  const svg = `
    <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
      <rect width="512" height="512" rx="60" fill="#3178c6"/>
      <text x="256" y="280" font-family="Arial" font-size="200" fill="white" text-anchor="middle" font-weight="bold">PWA</text>
    </svg>
  `;
  
  const svgPath = path.join(publicDir, 'icon.svg');
  fs.writeFileSync(svgPath, svg);
  
  // Generate PNG from SVG
  await sharp(Buffer.from(svg))
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'icon-512x512.png'));
  
  await sharp(Buffer.from(svg))
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'icon-192x192.png'));
  
  // Create maskable icon (with padding)
  const maskableSvg = `
    <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
      <rect width="512" height="512" fill="#3178c6"/>
      <rect x="64" y="64" width="384" height="384" rx="40" fill="white"/>
      <text x="256" y="280" font-family="Arial" font-size="150" fill="#3178c6" text-anchor="middle" font-weight="bold">PWA</text>
    </svg>
  `;
  
  await sharp(Buffer.from(maskableSvg))
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'icon-maskable-512x512.png'));
  
  await sharp(Buffer.from(maskableSvg))
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'icon-maskable-192x192.png'));
  
  console.log('✓ PWA icons generated!');
}

generateIcons().catch(console.error);
