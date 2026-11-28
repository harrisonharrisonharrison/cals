// Builds app icons + the HUD face asset from public/face.png (transparent cutout).
// Usage: node scripts/make-icons.mjs   (needs the `sharp` devDependency)
import sharp from 'sharp'

const SRC = new URL('../public/face.png', import.meta.url).pathname
const out = (name) => new URL(`../public/${name}`, import.meta.url).pathname

const face = await sharp(SRC).trim().png().toBuffer()

/** Glossy red gel tile: radial gradient, bevel, top shine. */
const tile = (size, rounded) => {
  const r = rounded ? size * 0.22 : 0
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="75%">
      <stop offset="0" stop-color="#ff5a68"/>
      <stop offset="0.55" stop-color="#d81f34"/>
      <stop offset="1" stop-color="#7a0614"/>
    </radialGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0.04"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#bg)"/>
  <rect x="${size * 0.015}" y="${size * 0.015}" width="${size * 0.97}" height="${size * 0.97}" rx="${r * 0.95}" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="${size * 0.012}"/>
</svg>`)
}

const shine = (size) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient></defs>
  <ellipse cx="${size / 2}" cy="${size * 0.05}" rx="${size * 0.62}" ry="${size * 0.4}" fill="url(#s)"/>
</svg>`)

async function icon(name, size, { inset = 0.12, rounded = false } = {}) {
  const faceSize = Math.round(size * (1 - inset * 2))
  const f = await sharp(face).resize(faceSize, faceSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer()
  // Soft drop shadow under the face.
  const shadow = await sharp(f).ensureAlpha().linear([0, 0, 0, 0.5], [0, 0, 0, 0]).blur(Math.max(1, size * 0.02)).toBuffer()
  const off = Math.round((size - faceSize) / 2)
  await sharp(tile(size, rounded))
    .composite([
      { input: shadow, left: off, top: off + Math.round(size * 0.02) },
      { input: f, left: off, top: off },
      { input: shine(size), left: 0, top: 0 },
    ])
    .png()
    .toFile(out(name))
  console.log('wrote', name)
}

// iOS applies its own rounded mask, so these are square tiles.
await icon('apple-touch-icon.png', 180)
await icon('pwa-192.png', 192)
await icon('pwa-512.png', 512)
await icon('pwa-maskable-512.png', 512, { inset: 0.22 })
await icon('favicon-64.png', 64, { inset: 0.06, rounded: true })

// HUD asset: trimmed face, small, square-padded so image + CSS mask align.
await sharp(face)
  .resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png({ compressionLevel: 9 })
  .toFile(out('face-hud.png'))
console.log('wrote face-hud.png')
