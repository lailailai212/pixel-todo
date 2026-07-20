import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = join(__dirname, '..', 'src-tauri', 'icons')
mkdirSync(outDir, { recursive: true })

const C = {
  outline: [0x2a, 0x22, 0x1c, 255],
  fur: [0xe8, 0xa4, 0x5a, 255],
  furDark: [0xc4, 0x7a, 0x32, 255],
  furLight: [0xf2, 0xc4, 0x8a, 255],
  white: [0xff, 0xf6, 0xe8, 255],
  pink: [0xf0, 0xa0, 0xa8, 255],
  nose: [0xe0, 0x70, 0x80, 255],
  eye: [0x2a, 0x22, 0x1c, 255],
  clear: [0, 0, 0, 0],
}

/** Same 16×16 orange cat as PixelCat idle (no blink). */
const CAT = [
  [4, 2, 'outline'],
  [5, 2, 'fur'],
  [5, 3, 'fur'],
  [4, 3, 'furDark'],
  [11, 2, 'outline'],
  [10, 2, 'fur'],
  [10, 3, 'fur'],
  [11, 3, 'furDark'],
  [5, 4, 'pink'],
  [10, 4, 'pink'],
  [3, 4, 'outline'],
  [12, 4, 'outline'],
  [3, 5, 'fur'],
  [4, 5, 'furLight'],
  [5, 5, 'fur'],
  [6, 5, 'fur'],
  [7, 5, 'fur'],
  [8, 5, 'fur'],
  [9, 5, 'fur'],
  [10, 5, 'fur'],
  [11, 5, 'furLight'],
  [12, 5, 'fur'],
  [2, 6, 'outline'],
  [13, 6, 'outline'],
  [2, 7, 'outline'],
  [13, 7, 'outline'],
  [2, 8, 'outline'],
  [13, 8, 'outline'],
  [3, 6, 'fur'],
  [4, 6, 'fur'],
  [5, 6, 'fur'],
  [6, 6, 'fur'],
  [7, 6, 'fur'],
  [8, 6, 'fur'],
  [9, 6, 'fur'],
  [10, 6, 'fur'],
  [11, 6, 'fur'],
  [12, 6, 'fur'],
  [3, 7, 'fur'],
  [4, 7, 'fur'],
  [5, 7, 'fur'],
  [6, 7, 'fur'],
  [7, 7, 'fur'],
  [8, 7, 'fur'],
  [9, 7, 'fur'],
  [10, 7, 'fur'],
  [11, 7, 'fur'],
  [12, 7, 'fur'],
  [3, 8, 'fur'],
  [4, 8, 'fur'],
  [5, 8, 'fur'],
  [6, 8, 'white'],
  [7, 8, 'white'],
  [8, 8, 'white'],
  [9, 8, 'white'],
  [10, 8, 'fur'],
  [11, 8, 'fur'],
  [12, 8, 'fur'],
  [5, 7, 'eye'],
  [6, 7, 'white'],
  [10, 7, 'eye'],
  [11, 7, 'white'],
  [7, 9, 'nose'],
  [8, 9, 'nose'],
  [4, 10, 'outline'],
  [11, 10, 'outline'],
  [4, 11, 'fur'],
  [5, 11, 'fur'],
  [6, 11, 'furLight'],
  [7, 11, 'furLight'],
  [8, 11, 'furLight'],
  [9, 11, 'fur'],
  [10, 11, 'fur'],
  [11, 11, 'fur'],
  [4, 12, 'furDark'],
  [5, 12, 'fur'],
  [6, 12, 'fur'],
  [7, 12, 'fur'],
  [8, 12, 'fur'],
  [9, 12, 'fur'],
  [10, 12, 'fur'],
  [11, 12, 'furDark'],
  [12, 11, 'furDark'],
  [13, 10, 'fur'],
  [14, 9, 'fur'],
  [5, 14, 'white'],
  [6, 14, 'white'],
  [9, 14, 'white'],
  [10, 14, 'white'],
  [5, 15, 'outline'],
  [6, 15, 'outline'],
  [9, 15, 'outline'],
  [10, 15, 'outline'],
]

function crc32(buf) {
  let c = ~0
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : c >>> 1
  }
  return ~c >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeBuf = Buffer.from(type)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crc])
}

function encodePng(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    for (let x = 0; x < size; x++) {
      const src = (y * size + x) * 4
      const dst = y * (size * 4 + 1) + 1 + x * 4
      raw[dst] = rgba[src]
      raw[dst + 1] = rgba[src + 1]
      raw[dst + 2] = rgba[src + 2]
      raw[dst + 3] = rgba[src + 3]
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function drawCat(size) {
  const rgba = Buffer.alloc(size * size * 4)
  const cell = size / 16
  for (const [px, py, key] of CAT) {
    const [r, g, b, a] = C[key]
    const x0 = Math.floor(px * cell)
    const y0 = Math.floor(py * cell)
    const x1 = Math.floor((px + 1) * cell)
    const y1 = Math.floor((py + 1) * cell)
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = (y * size + x) * 4
        rgba[i] = r
        rgba[i + 1] = g
        rgba[i + 2] = b
        rgba[i + 3] = a
      }
    }
  }
  return encodePng(size, rgba)
}

function icoFromPng(pngBuf) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(1, 4)
  const entry = Buffer.alloc(16)
  entry[0] = 0
  entry[1] = 0
  entry[2] = 0
  entry[3] = 0
  entry.writeUInt16LE(1, 4)
  entry.writeUInt16LE(32, 6)
  entry.writeUInt32LE(pngBuf.length, 8)
  entry.writeUInt32LE(22, 12)
  return Buffer.concat([header, entry, pngBuf])
}

const png32 = drawCat(32)
const png128 = drawCat(128)
const png256 = drawCat(256)

writeFileSync(join(outDir, '32x32.png'), png32)
writeFileSync(join(outDir, '128x128.png'), png128)
writeFileSync(join(outDir, '128x128@2x.png'), png256)
writeFileSync(join(outDir, 'icon.png'), png256)
writeFileSync(join(outDir, 'icon.ico'), icoFromPng(png256))
writeFileSync(join(outDir, 'icon.icns'), png256)

console.log('pixel cat icons written to', outDir)
