import type { Canvas } from './canvas'

const UPPER_HALF_BLOCK = 0x2580
const LOWER_HALF_BLOCK = 0x2584
const FULL_BLOCK = 0x2588
const SPACE = 0x20
/** The terminal's own default colour, in a Raster cell. */
const TERMINAL_DEFAULT = 0x01000000
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

const CODES = Uint8Array.from(ALPHABET, c => c.charCodeAt(0))
const PAD = 0x3d
const ASCII = new TextDecoder()

/**
 * Standard padded base64; written out so it runs in any JavaScript host. The
 * letters are written as bytes and decoded once, as a scene is encoded many
 * times a second and adding to a string a letter at a time is slow.
 */
export function toBase64(bytes: Uint8Array): string {
  const out = new Uint8Array(Math.ceil(bytes.length / 3) * 4)
  let i = 0
  let o = 0
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8) | bytes[i + 2]!
    out[o++] = CODES[(n >> 18) & 63]!
    out[o++] = CODES[(n >> 12) & 63]!
    out[o++] = CODES[(n >> 6) & 63]!
    out[o++] = CODES[n & 63]!
  }
  const rest = bytes.length - i
  if (rest > 0) {
    const n = (bytes[i]! << 16) | (rest === 2 ? bytes[i + 1]! << 8 : 0)
    out[o++] = CODES[(n >> 18) & 63]!
    out[o++] = CODES[(n >> 12) & 63]!
    out[o++] = rest === 2 ? CODES[(n >> 6) & 63]! : PAD
    out[o++] = PAD
  }
  return ASCII.decode(out)
}

/**
 * Packs a canvas into terminal Raster cells: each cell is an upper half
 * block, its foreground the upper pixel and its background the lower one,
 * so one cell holds two square pixels. With `inkOnly`, pixels of that colour
 * are drawn in the terminal's default foreground and the rest left blank.
 */
export function toRasterCells(
  canvas: Canvas,
  options: { inkOnly?: number } = {},
): { columns: number; rows: number; cells: string } {
  const columns = canvas.width
  const rows = Math.ceil(canvas.height / 2)
  const words = new Uint32Array(columns * rows * 3)
  for (let row = 0; row < rows; row++) {
    for (let x = 0; x < columns; x++) {
      const top = canvas.pixels[row * 2 * columns + x] ?? 0
      const bottom = row * 2 + 1 < canvas.height ? (canvas.pixels[(row * 2 + 1) * columns + x] ?? 0) : top
      const at = (row * columns + x) * 3
      if (options.inkOnly !== undefined) {
        // Black and white in the terminal's own colours: ink is drawn with
        // the default foreground, paper left as the default background.
        const isTop = top === options.inkOnly
        const isBottom = bottom === options.inkOnly
        words[at] = isTop ? (isBottom ? FULL_BLOCK : UPPER_HALF_BLOCK) : isBottom ? LOWER_HALF_BLOCK : SPACE
        words[at + 1] = TERMINAL_DEFAULT
        words[at + 2] = TERMINAL_DEFAULT
        continue
      }
      words[at] = UPPER_HALF_BLOCK
      words[at + 1] = top & 0xffffff
      words[at + 2] = bottom & 0xffffff
    }
  }
  return { columns, rows, cells: toBase64(new Uint8Array(words.buffer)) }
}

function hex(color: number): string {
  return '#' + (color & 0xffffff).toString(16).padStart(6, '0')
}

/**
 * Renders a canvas as crisp SVG: one path per colour, each horizontal run of
 * that colour a rectangle in it, which keeps wide scenes well under the size
 * a surface accepts.
 */
export function toSvg(canvas: Canvas, scale: number): string {
  const { width, height, pixels } = canvas
  const runs = new Map<number, string[]>()
  for (let y = 0; y < height; y++) {
    let x = 0
    while (x < width) {
      const color = pixels[y * width + x] ?? 0
      let run = 1
      while (x + run < width && pixels[y * width + x + run] === color) run++
      let list = runs.get(color)
      if (list === undefined) runs.set(color, (list = []))
      list.push(`M${x} ${y}h${run}v1h-${run}z`)
      x += run
    }
  }
  const paths = [...runs].map(([color, d]) => `<path fill="${hex(color)}" d="${d.join('')}"/>`)
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ` +
    `width="${width * scale}" height="${height * scale}" shape-rendering="crispEdges">` +
    paths.join('') +
    '</svg>'
  )
}

/** RGBA bytes, base64, as an Image element's `{ rgba, width, height }` takes them. */
export function toRgba(canvas: Canvas): { rgba: string; width: number; height: number } {
  const { pixels } = canvas
  const bytes = new Uint8Array(canvas.width * canvas.height * 4)
  for (let i = 0, at = 0; i < pixels.length; i++, at += 4) {
    const color = pixels[i]!
    bytes[at] = (color >> 16) & 255
    bytes[at + 1] = (color >> 8) & 255
    bytes[at + 2] = color & 255
    bytes[at + 3] = 255
  }
  return { rgba: toBase64(bytes), width: canvas.width, height: canvas.height }
}
