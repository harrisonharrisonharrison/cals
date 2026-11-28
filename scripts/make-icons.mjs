// Renders the app icon (green tile + progress ring) to PNGs with no dependencies.
// Usage: node scripts/make-icons.mjs
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const BG = [0x2f, 0x8f, 0x6b]

function crc32(buf) {
  let c, crc = 0xffffffff
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    crc = (crc >>> 8) ^ c
  }
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}

function render(size) {
  const SS = 4 // supersampling for anti-aliasing
  const raw = Buffer.alloc(size * (size * 3 + 1))
  const cx = size / 2, R = size * 0.27, W = size * 0.11
  const startA = -Math.PI / 2, sweep = Math.PI * 2 * 0.72
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0
    for (let x = 0; x < size; x++) {
      let ring = 0, track = 0
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const px = x + (sx + 0.5) / SS - cx, py = y + (sy + 0.5) / SS - cx
        const d = Math.hypot(px, py)
        let a = Math.atan2(py, px) - startA
        if (a < 0) a += Math.PI * 2
        const onBand = Math.abs(d - R) <= W / 2
        // round caps
        const capAt = (ang) => Math.hypot(px - R * Math.cos(startA + ang), py - R * Math.sin(startA + ang)) <= W / 2
        if ((onBand && a <= sweep) || capAt(0) || capAt(sweep)) ring++
        else if (onBand) track++
      }
      const r = ring / (SS * SS), t = track / (SS * SS)
      const i = y * (size * 3 + 1) + 1 + x * 3
      for (let ch = 0; ch < 3; ch++) {
        const base = BG[ch]
        raw[i + ch] = Math.round(base * (1 - r - t) + 255 * r + (base + (255 - base) * 0.3) * t)
      }
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ])
}

for (const [name, size] of [['apple-touch-icon.png', 180], ['pwa-192.png', 192], ['pwa-512.png', 512]]) {
  writeFileSync(new URL(`../public/${name}`, import.meta.url), render(size))
  console.log('wrote', name)
}
