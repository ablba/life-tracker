#!/usr/bin/env node

// ═══════════════════════════════════════════
// Icon Generator — Creates PNG icons from SVG
// Uses: Node.js built-in + qlmanage (macOS)
// ═══════════════════════════════════════════

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ICONS_DIR = path.join(__dirname, 'icons');
const SVG_PATH = path.join(ICONS_DIR, 'icon.svg');
const TEMP_DIR = path.join(__dirname, '.tmp');

const SIZES = [
  { name: 'icon-32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'icon-maskable-192.png', size: 192 },
  { name: 'icon-maskable-512.png', size: 512 },
];

// Ensure dirs exist
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });

console.log('⚡ LifeTracker Icon Generator\n');

// Strategy: Use qlmanage to render SVG to PNG, then sips to resize.
// qlmanage renders at a large size, then sips downscales.
try {
  // Step 1: Render SVG at max size using qlmanage
  const tempPng = path.join(TEMP_DIR, 'icon.svg.png');
  
  console.log('📐 Rendering SVG via qlmanage...');
  execSync(`qlmanage -t -s 1024 -o "${TEMP_DIR}" "${SVG_PATH}" 2>/dev/null`);
  
  if (!fs.existsSync(tempPng)) {
    console.error('❌ qlmanage failed to generate PNG. Trying alternative...');
    process.exit(1);
  }
  
  console.log('✅ Base PNG rendered at 1024×1024\n');
  
  // Step 2: Use sips to create each size
  SIZES.forEach(({ name, size }) => {
    const outPath = path.join(ICONS_DIR, name);
    
    // Copy temp PNG
    fs.copyFileSync(tempPng, outPath);
    
    // Resize with sips
    execSync(`sips -z ${size} ${size} "${outPath}" --out "${outPath}" 2>/dev/null`);
    
    const stats = fs.statSync(outPath);
    console.log(`  ✅ ${name} (${size}×${size}) — ${(stats.size / 1024).toFixed(1)} KB`);
  });
  
  // Cleanup
  fs.rmSync(TEMP_DIR, { recursive: true, force: true });
  
  console.log('\n🎉 All icons generated in /icons/');
  console.log('   You can now test the PWA on your iPhone!');
  
} catch (err) {
  console.error('❌ Error:', err.message);
  console.log('\n💡 Alternative: Open generate-icons.html in your browser');
  console.log('   to generate icons manually via Canvas API.');
  process.exit(1);
}
