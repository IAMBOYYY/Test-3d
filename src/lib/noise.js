// Deterministic seedable value-noise + fractal Brownian motion.
// Used for terrain generation, procedural planet textures and cloud puffs.

export function mulberry32(seed = 1337) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const PERM = new Uint8Array(512)
{
  const rng = mulberry32(20261231)
  const p = [...Array(256).keys()]
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]
}

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10)
const lerp = (a, b, t) => a + (b - a) * t

function hash2(ix, iy) {
  return PERM[(PERM[ix & 255] + iy) & 255] / 255
}

/** 2D value noise in [-1, 1], tiles seamlessly when `period` is given. */
export function valueNoise2D(x, y, period = 0) {
  let xi = Math.floor(x)
  let yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const wrap = (v) => (period > 0 ? ((v % period) + period) % period : v)
  const u = fade(xf)
  const v = fade(yf)
  const aa = hash2(wrap(xi), wrap(yi))
  const ba = hash2(wrap(xi + 1), wrap(yi))
  const ab = hash2(wrap(xi), wrap(yi + 1))
  const bb = hash2(wrap(xi + 1), wrap(yi + 1))
  return lerp(lerp(aa, ba, u), lerp(ab, bb, u), v) * 2 - 1
}
function yiSafe(v, period) {
  return period > 0 ? ((v % period) + period) % period : v
}

/** Fractal Brownian motion. Optionally ridged (sharp mountain crests). */
export function fbm2D(x, y, octaves = 5, lacunarity = 2, gain = 0.5, ridged = false, period = 0) {
  let amp = 1
  let freq = 1
  let sum = 0
  let norm = 0
  for (let i = 0; i < octaves; i++) {
    let n = valueNoise2D(x * freq, y * freq, period > 0 ? period * freq : 0)
    if (ridged) n = 1 - Math.abs(n)
    sum += n * amp
    norm += amp
    amp *= gain
    freq *= lacunarity
  }
  return sum / norm
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
