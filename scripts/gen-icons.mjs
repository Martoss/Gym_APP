// Vygeneruje ikony appky (PWA + Android) bez externých knižníc.
// Použitie: node scripts/gen-icons.mjs   (Android časť sa spraví, ak existuje priečinok android/)
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync, existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const BLUE = [0x23, 0x40, 0xff], WHITE = [255, 255, 255], CORAL = [0xf2, 0x48, 0x2a]

// ---- PNG ----
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc32 = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, c])
}
function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h)
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4) }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}
const pngSize = f => { const b = readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)] }

// ---- tvary (súradnice 0..1) ----
const rrect = (x0, y0, x1, y1, r) => (x, y) => {
  const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r)
  return x >= x0 && x <= x1 && y >= y0 && y <= y1 && (x - cx) ** 2 + (y - cy) ** 2 <= r * r
}
// činka
const BAR = [
  rrect(0.20, 0.465, 0.80, 0.535, 0.01),
  rrect(0.27, 0.29, 0.35, 0.71, 0.03), rrect(0.65, 0.29, 0.73, 0.71, 0.03),
  rrect(0.195, 0.36, 0.265, 0.64, 0.025), rrect(0.735, 0.36, 0.805, 0.64, 0.025),
  rrect(0.15, 0.455, 0.20, 0.545, 0.012), rrect(0.80, 0.455, 0.85, 0.545, 0.012),
]
const ACCENT = rrect(0.40, 0.70, 0.60, 0.74, 0.02) // koralová linka pod činkou

/** bg: 'square' | 'rounded' | 'circle' | 'none'; scale: veľkosť piktogramu (1 = plná) */
function render(W, H, { bg = 'rounded', scale = 1 } = {}) {
  const out = Buffer.alloc(W * H * 4), SS = 4, S = Math.min(W, H)
  const bgShape = bg === 'rounded' ? rrect(0, 0, 1, 1, 0.22) : bg === 'circle' ? (x, y) => (x - .5) ** 2 + (y - .5) ** 2 <= .25 : bg === 'square' ? () => true : () => false
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    let r = 0, g = 0, b = 0, a = 0
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const X = (px + (sx + .5) / SS), Y = (py + (sy + .5) / SS)
      const bx = X / W, by = Y / H                                  // pozadie cez celú plochu
      const gx = ((X - W / 2) / S) / scale + .5, gy = ((Y - H / 2) / S) / scale + .5 // piktogram štvorcový v strede
      let c = null
      if (BAR.some(f => f(gx, gy))) c = WHITE
      else if (ACCENT(gx, gy)) c = CORAL
      else if (bgShape(bx, by)) c = BLUE
      if (c) { r += c[0]; g += c[1]; b += c[2]; a += 1 }
    }
    const n = SS * SS, i = (py * W + px) * 4
    if (a) { out[i] = r / a; out[i + 1] = g / a; out[i + 2] = b / a }
    out[i + 3] = Math.round(255 * a / n)
  }
  return png(W, H, out)
}
const write = (f, buf) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, buf); console.log('  ' + f.replace(ROOT, '.')) }

// ---- PWA ----
console.log('PWA ikony:')
write(join(ROOT, 'public/icons/icon-192.png'), render(192, 192, { bg: 'rounded', scale: .9 }))
write(join(ROOT, 'public/icons/icon-512.png'), render(512, 512, { bg: 'rounded', scale: .9 }))
write(join(ROOT, 'public/icons/icon-512-maskable.png'), render(512, 512, { bg: 'square', scale: .72 }))

// ---- Android ----
const RES = join(ROOT, 'android/app/src/main/res')
if (existsSync(RES)) {
  console.log('Android ikony:')
  const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }
  for (const [d, k] of Object.entries(dens)) {
    write(join(RES, `mipmap-${d}/ic_launcher.png`), render(48 * k, 48 * k, { bg: 'rounded', scale: .9 }))
    write(join(RES, `mipmap-${d}/ic_launcher_round.png`), render(48 * k, 48 * k, { bg: 'circle', scale: .85 }))
    write(join(RES, `mipmap-${d}/ic_launcher_foreground.png`), render(108 * k, 108 * k, { bg: 'none', scale: .78 }))
  }
  write(join(RES, 'values/ic_launcher_background.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#2340FF</color>\n</resources>\n')
  // splash obrázky: prepíš všetky existujúce splash.png rovnakej veľkosti
  const walk = dir => readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p] })
  for (const f of walk(RES).filter(p => /[\\/]splash\.png$/.test(p))) {
    const [w, h] = pngSize(f)
    write(f, render(w, h, { bg: 'square', scale: 0.35 }))
  }
}
console.log('Hotovo.')
