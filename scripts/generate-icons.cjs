const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function generateIcons() {
  const publicIconsDir = path.join(__dirname, '..', 'public', 'icons');
  const sourceIcon = path.join(publicIconsDir, 'icon-192x192.png');
  
  // Check if source icon exists
  if (!fs.existsSync(sourceIcon)) {
    console.log('Source icon not found, creating placeholder...');
    // Create a simple blue circle as placeholder
    const svg = `
      <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
        <rect width="512" height="512" fill="#1a0f00"/>
        <circle cx="256" cy="256" r="200" fill="#4F8EF7"/>
        <text x="256" y="280" font-family="Arial" font-size="200" fill="white" text-anchor="middle" font-weight="bold">D</text>
      </svg>
    `;
    await sharp(Buffer.from(svg))
      .resize(512, 512)
      .png()
      .toFile(sourceIcon);
  }

  // Generate all required sizes
  const sizes = [
    { size: 192, name: 'icon-192x192.png' },
    { size: 512, name: 'icon-512x512.png' },
    { size: 192, name: 'icon-maskable-192x192.png' },
    { size: 512, name: 'icon-maskable-512x512.png' },
    { size: 32, name: 'favicon-32x32.png' },
    { size: 16, name: 'favicon-16x16.png' },
    { size: 180, name: 'apple-touch-icon.png' },
    { size: 150, name: 'mstile-150x150.png' },
    { size: 310, name: 'mstile-310x310.png' },
  ];

  for (const { size, name } of sizes) {
    const outputPath = path.join(publicIconsDir, name);
    
    if (!fs.existsSync(outputPath)) {
      console.log(`Generating ${name}...`);
      await sharp(sourceIcon)
        .resize(size, size)
        .png()
        .toFile(outputPath);
    }
  }

  // Generate screenshots
  const screenshotsDir = path.join(publicIconsDir, 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const screenshotSizes = [
    { width: 540, height: 720, name: 'screenshot-540x720.png' },
    { width: 1280, height: 720, name: 'screenshot-1280x720.png' },
  ];

  for (const { width, height, name } of screenshotSizes) {
    const outputPath = path.join(screenshotsDir, name);
    if (!fs.existsSync(outputPath)) {
      console.log(`Generating ${name}...`);
      const svg = `
        <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
          <rect width="${width}" height="${height}" fill="#080C16"/>
          <text x="${width/2}" y="${height/2}" font-family="Arial" font-size="40" fill="#4F8EF7" text-anchor="middle">
            dyad App Screenshot
          </text>
        </svg>
      `;
      await sharp(Buffer.from(svg))
        .png()
        .toFile(outputPath);
    }
  }

  console.log('✓ All icons generated successfully!');
}

generateIcons().catch(console.error);
