import * as THREE from 'three'
import { mulberry32, fbm2D, valueNoise2D, clamp, smoothstep } from './noise.js'

function canvasTex(w, h, draw, { srgb = false, repeat = true } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new THREE.CanvasTexture(c)
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

/* ------------------------------------------------------------------ */
/*  Procedural PBR panel set: diffuse / roughness / metalness / bump  */
/*  One shared "layout" keeps panel lines, rivets & scratches        */
/*  perfectly registered across every PBR channel.                   */
/* ------------------------------------------------------------------ */
function panelLayout(seed = 42) {
  const rng = mulberry32(seed)
  const tiles = []
  const TS = 128
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      const kind = rng()
      tiles.push({
        x: x * TS,
        y: y * TS,
        shade: 0.82 + rng() * 0.36,
        painted: kind < 0.28, // painted (non-metal) panel
        accent: kind > 0.93, // safety-orange panel
        vent: rng() < 0.3,
        rivets: rng() < 0.75,
      })
    }
  const scratches = Array.from({ length: 90 }, () => ({
    x: rng() * 512,
    y: rng() * 512,
    len: 8 + rng() * 70,
    a: rng() * Math.PI,
    w: 0.6 + rng() * 1.4,
  }))
  const grime = Array.from({ length: 46 }, () => ({
    x: rng() * 512,
    y: rng() * 512,
    r: 12 + rng() * 46,
    a: 0.05 + rng() * 0.14,
  }))
  return { tiles, scratches, grime }
}

export function makePbrPanelTextures(seed = 42) {
  const L = panelLayout(seed)
  const TS = 128

  const drawTiles = (ctx, fn) => {
    for (const t of L.tiles) fn(ctx, t)
    ctx.strokeStyle = 'rgba(8,10,14,0.9)'
    ctx.lineWidth = 3
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo(i * TS, 0); ctx.lineTo(i * TS, 512); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(0, i * TS); ctx.lineTo(512, i * TS); ctx.stroke()
    }
  }
  const rivets = (ctx, t, style) => {
    if (!t.rivets) return
    ctx.fillStyle = style
    const inset = 10
    for (const [rx, ry] of [[inset, inset], [TS - inset, inset], [inset, TS - inset], [TS - inset, TS - inset], [TS / 2, inset], [TS / 2, TS - inset]]) {
      ctx.beginPath(); ctx.arc(t.x + rx, t.y + ry, 2.4, 0, 7); ctx.fill()
    }
  }
  const vents = (ctx, t, style) => {
    if (!t.vent) return
    ctx.strokeStyle = style
    ctx.lineWidth = 3
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      ctx.moveTo(t.x + 22, t.y + 44 + i * 11)
      ctx.lineTo(t.x + 106, t.y + 44 + i * 11)
      ctx.stroke()
    }
  }

  const map = canvasTex(512, 512, (ctx) => {
    ctx.fillStyle = '#79828d'; ctx.fillRect(0, 0, 512, 512)
    drawTiles(ctx, (c, t) => {
      const base = t.accent ? [196, 96, 38] : t.painted ? [168, 176, 184] : [118, 128, 140]
      c.fillStyle = `rgb(${base.map((v) => Math.round(v * t.shade)).join(',')})`
      c.fillRect(t.x + 2, t.y + 2, TS - 4, TS - 4)
      const g = c.createLinearGradient(t.x, t.y, t.x + TS, t.y + TS)
      g.addColorStop(0, 'rgba(255,255,255,0.10)')
      g.addColorStop(0.5, 'rgba(255,255,255,0)')
      g.addColorStop(1, 'rgba(0,0,0,0.16)')
      c.fillStyle = g; c.fillRect(t.x + 2, t.y + 2, TS - 4, TS - 4)
      vents(c, t, 'rgba(10,14,18,0.55)')
      rivets(c, t, 'rgba(230,238,244,0.85)')
      if (t.accent) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(t.x + 10, t.y + 104, 54, 8) }
    })
    for (const s of L.scratches) {
      ctx.strokeStyle = 'rgba(215,224,232,0.35)'; ctx.lineWidth = s.w
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(s.a) * s.len, s.y + Math.sin(s.a) * s.len); ctx.stroke()
    }
    for (const g of L.grime) {
      const rg = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r)
      rg.addColorStop(0, `rgba(20,24,28,${g.a})`); rg.addColorStop(1, 'rgba(20,24,28,0)')
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, 7); ctx.fill()
    }
  }, { srgb: true })

  const roughnessMap = canvasTex(512, 512, (ctx) => {
    ctx.fillStyle = '#9a9a9a'; ctx.fillRect(0, 0, 512, 512)
    drawTiles(ctx, (c, t) => {
      const v = t.painted ? 168 : Math.round(105 + t.shade * 45)
      c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(t.x + 2, t.y + 2, TS - 4, TS - 4)
      vents(c, t, '#cfcfcf'); rivets(c, t, '#6a6a6a')
    })
    for (const s of L.scratches) {
      ctx.strokeStyle = 'rgba(70,70,70,0.7)'; ctx.lineWidth = s.w
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(s.a) * s.len, s.y + Math.sin(s.a) * s.len); ctx.stroke()
    }
    for (const g of L.grime) {
      const rg = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r)
      rg.addColorStop(0, `rgba(225,225,225,${g.a * 2.4})`); rg.addColorStop(1, 'rgba(225,225,225,0)')
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, 7); ctx.fill()
    }
  })

  const metalnessMap = canvasTex(512, 512, (ctx) => {
    ctx.fillStyle = '#e8e8e8'; ctx.fillRect(0, 0, 512, 512)
    drawTiles(ctx, (c, t) => {
      const v = t.painted || t.accent ? 46 : 225
      c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(t.x + 2, t.y + 2, TS - 4, TS - 4)
      vents(c, t, '#3c3c3c'); rivets(c, t, '#f2f2f2')
    })
  })

  const bumpMap = canvasTex(512, 512, (ctx) => {
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 512, 512)
    drawTiles(ctx, (c, t) => {
      vents(c, t, '#2a2a2a'); rivets(c, t, '#d8d8d8')
      c.strokeStyle = 'rgba(40,40,40,0.8)'; c.lineWidth = 2
      c.strokeRect(t.x + 5, t.y + 5, TS - 10, TS - 10)
    })
  })

  return { map, roughnessMap, metalnessMap, bumpMap }
}

/* ------------------------------------------------------------------ */
/*  Earth: procedural continents, oceans, polar caps + cloud layer  */
/* ------------------------------------------------------------------ */
export function makeEarthTextures() {
  const W = 1024, H = 512
  const map = canvasTex(W, H, (ctx) => {
    const img = ctx.createImageData(W, H)
    const d = img.data
    for (let y = 0; y < H; y++) {
      const v = y / H
      for (let x = 0; x < W; x++) {
        const u = x / W
        const cont = fbm2D(u * 6, v * 3, 6, 2, 0.52, false, 6)
        const detail = fbm2D(u * 24, v * 12, 4, 2, 0.5, false, 24)
        const h = cont + detail * 0.16
        const moisture = fbm2D(u * 8 + 40, v * 4 + 9, 4, 2, 0.5, false, 8)
        const i = (y * W + x) * 4
        let r, g, b
        if (h < 0.1) {
          const depth = clamp((0.1 - h) / 0.1, 0, 1)
          const shallow = smoothstep(0.35, -0.05, h)
          r = 7 + shallow * 10; g = 26 + shallow * 34; b = 52 + shallow * 44
          r *= 1 - depth * 0.35; g *= 1 - depth * 0.3; b *= 1 - depth * 0.15
        } else {
          const alt = clamp((h - 0.1) / 0.55, 0, 1)
          const dry = clamp(0.5 - moisture, 0, 1) * (1 - Math.abs(v - 0.5) * 1.6)
          r = 46 + alt * 120 + dry * 74
          g = 88 + alt * 78 - dry * 14
          b = 52 + alt * 66 - dry * 34
          if (alt > 0.62) { const s = smoothstep(0.62, 0.9, alt); r = lerpC(r, 228, s); g = lerpC(g, 234, s); b = lerpC(b, 240, s) }
        }
        const polar = smoothstep(0.4, 0.47, Math.abs(v - 0.5) + detail * 0.035)
        r = lerpC(r, 235, polar); g = lerpC(g, 242, polar); b = lerpC(b, 250, polar)
        d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255
      }
    }
    ctx.putImageData(img, 0, 0)
  }, { srgb: true, repeat: false })

  const clouds = canvasTex(W, H, (ctx) => {
    const img = ctx.createImageData(W, H)
    const d = img.data
    for (let y = 0; y < H; y++) {
      const v = y / H
      for (let x = 0; x < W; x++) {
        const u = x / W
        const warp = valueNoise2D(u * 5, v * 2.5, 5) * 0.35
        const c = fbm2D(u * 7 + warp, v * 3.5 + warp * 0.6, 5, 2, 0.55, false, 7)
        const band = 0.75 + 0.25 * Math.sin(v * Math.PI * 7 + c * 5)
        const a = smoothstep(0.12, 0.62, c * band + 0.12) * 215
        const shade = 205 + clamp(c, -0.5, 0.8) * 55
        const i = (y * W + x) * 4
        d[i] = shade; d[i + 1] = shade + 4; d[i + 2] = shade + 12; d[i + 3] = a
      }
    }
    ctx.putImageData(img, 0, 0)
  }, { repeat: false })
  return { map, clouds }
}
const lerpC = (a, b, t) => a + (b - a) * t

/* Soft volumetric cloud puff sprite (used for billboard cloud sea). */
export function makePuffTexture() {
  return canvasTex(256, 256, (ctx) => {
    const rng = mulberry32(777)
    ctx.clearRect(0, 0, 256, 256)
    for (let i = 0; i < 110; i++) {
      const ang = rng() * Math.PI * 2
      const dist = Math.pow(rng(), 0.6) * 72
      const x = 128 + Math.cos(ang) * dist * 1.25
      const y = 128 + Math.sin(ang) * dist * 0.72
      const r = 16 + rng() * 42
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, `rgba(255,255,255,${0.05 + rng() * 0.09})`)
      g.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill()
    }
    ctx.globalCompositeOperation = 'destination-in'
    const mask = ctx.createRadialGradient(128, 128, 10, 128, 128, 126)
    mask.addColorStop(0, 'rgba(255,255,255,1)')
    mask.addColorStop(0.65, 'rgba(255,255,255,0.55)')
    mask.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = mask; ctx.fillRect(0, 0, 256, 256)
  }, { repeat: false })
}

/* Server-rack face: rows of units with glowing status LEDs. */
export function makeServerFaceTexture() {
  return canvasTex(256, 512, (ctx) => {
    const rng = mulberry32(99)
    ctx.fillStyle = '#04070b'; ctx.fillRect(0, 0, 256, 512)
    const ledColors = ['#34f5c5', '#38bdf8', '#fbbf24', '#f472b6', '#a5f3fc']
    for (let row = 0; row < 16; row++) {
      const y = 8 + row * 31
      ctx.fillStyle = row % 4 === 3 ? '#0a1016' : '#0d151d'
      ctx.fillRect(8, y, 240, 26)
      ctx.strokeStyle = 'rgba(120,160,190,0.22)'; ctx.lineWidth = 1
      ctx.strokeRect(8.5, y + 0.5, 239, 25)
      // vents
      ctx.fillStyle = 'rgba(0,0,0,0.55)'
      for (let vx = 0; vx < 6; vx++) ctx.fillRect(16 + vx * 7, y + 6, 3, 14)
      // LEDs
      for (let i = 0; i < 9; i++) {
        const on = rng() > 0.22
        ctx.fillStyle = on ? ledColors[Math.floor(rng() * ledColors.length)] : 'rgba(90,110,125,0.35)'
        ctx.beginPath(); ctx.arc(96 + i * 16, y + 10, 2.1, 0, 7); ctx.fill()
      }
      if (rng() > 0.55) {
        ctx.fillStyle = 'rgba(56,189,248,0.85)'
        ctx.fillRect(190, y + 17, 12 + rng() * 30, 3)
      }
    }
  }, { srgb: true, repeat: false })
}

/* ------------------------------------------------------------------ */
/*  Hydraulic erosion heightfield                                     */
/*  Droplet simulation: rain falls, flows downhill, erodes &         */
/*  deposits sediment — carving channels like real terrain.          */
/* ------------------------------------------------------------------ */
export function generateErodedHeightfield({ size = 129, droplets = 22000, seed = 7 } = {}) {
  const rng = mulberry32(seed)
  const N = size
  const h = new Float32Array(N * N)
  const sediment = new Float32Array(N * N)

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = x / (N - 1), v = y / (N - 1)
      let e = fbm2D(u * 5, v * 5, 6, 2, 0.52) * 3.4
      e += Math.pow(Math.max(0, fbm2D(u * 3 + 30, v * 3 + 30, 4, 2, 0.5, true)), 1.6) * 4.2
      // gentle dish so the island edges sink into the fog
      const edge = smoothstep(0.5, 0.92, Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2)
      e -= edge * 4.5
      h[y * N + x] = e
    }
  }

  const idx = (x, y) => y * N + x
  const sample = (fx, fy) => {
    const x0 = clamp(Math.floor(fx), 0, N - 2), y0 = clamp(Math.floor(fy), 0, N - 2)
    const tx = clamp(fx - x0, 0, 1), ty = clamp(fy - y0, 0, 1)
    return (
      h[idx(x0, y0)] * (1 - tx) * (1 - ty) + h[idx(x0 + 1, y0)] * tx * (1 - ty) +
      h[idx(x0, y0 + 1)] * (1 - tx) * ty + h[idx(x0 + 1, y0 + 1)] * tx * ty
    )
  }
  const deposit = (fx, fy, amount, mapArr) => {
    const x0 = clamp(Math.floor(fx), 0, N - 2), y0 = clamp(Math.floor(fy), 0, N - 2)
    const tx = clamp(fx - x0, 0, 1), ty = clamp(fy - y0, 0, 1)
    mapArr[idx(x0, y0)] += amount * (1 - tx) * (1 - ty)
    mapArr[idx(x0 + 1, y0)] += amount * tx * (1 - ty)
    mapArr[idx(x0, y0 + 1)] += amount * (1 - tx) * ty
    mapArr[idx(x0 + 1, y0 + 1)] += amount * tx * ty
  }

  const INERTIA = 0.32, CAP = 4.5, ERODE = 0.42, DEPOSIT = 0.32, EVAP = 0.985, GRAV = 3.5, MAX = 42
  let used = 0
  for (let d = 0; d < droplets; d++) {
    used++
    let px = 2 + rng() * (N - 4), py = 2 + rng() * (N - 4)
    let dx = 0, dy = 0, speed = 1, water = 1, sed = 0
    for (let step = 0; step < MAX; step++) {
      const xi = Math.floor(px), yi = Math.floor(py)
      if (xi < 1 || yi < 1 || xi > N - 3 || yi > N - 3) break
      // gradient at droplet
      const gx = (h[idx(xi + 1, yi)] - h[idx(xi - 1, yi)]) * 0.5 * (1 - (py - yi)) + (h[idx(xi + 1, yi + 1)] - h[idx(xi - 1, yi + 1)]) * 0.5 * (py - yi)
      const gy = (h[idx(xi, yi + 1)] - h[idx(xi, yi - 1)]) * 0.5 * (1 - (px - xi)) + (h[idx(xi + 1, yi + 1)] - h[idx(xi + 1, yi - 1)]) * 0.5 * (px - xi)
      const oldH = sample(px, py)
      dx = dx * INERTIA - gx * (1 - INERTIA)
      dy = dy * INERTIA - gy * (1 - INERTIA)
      const len = Math.hypot(dx, dy)
      if (len < 1e-6) { dx = rng() - 0.5; dy = rng() - 0.5 } else { dx /= len; dy /= len }
      px += dx; py += dy
      if (px < 1 || py < 1 || px > N - 2 || py > N - 2) break
      const newH = sample(px, py)
      const dh = newH - oldH
      const capacity = Math.max(-dh, 0.012) * speed * water * CAP
      if (sed > capacity || dh > 0) {
        const amount = dh > 0 ? Math.min(dh, sed) : (sed - capacity) * DEPOSIT
        sed -= amount
        deposit(px, py, -amount, h)
        deposit(px, py, amount, sediment)
      } else {
        const amount = Math.min((capacity - sed) * ERODE, -dh < 0 ? -dh : 0.001 + Math.abs(dh))
        deposit(px, py, -amount, h) // carve channel
        sed += amount
      }
      speed = Math.sqrt(Math.max(0, speed * speed + -dh * GRAV))
      water *= EVAP
    }
  }

  // Flatten an operations plateau near the centre for the surface base.
  // Fully flat inside 80% of the ellipse so buildings & the landing pad
  // always sit on solid ground; a soft shoulder blends into the wilds.
  const cx = N * 0.47, cy = N * 0.54
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const dist = Math.hypot((x - cx) / (N * 0.3), (y - cy) / (N * 0.26))
      const flat = smoothstep(1.05, 0.8, dist)
      if (flat > 0) h[idx(x, y)] = h[idx(x, y)] * (1 - flat) + 0.55 * flat
    }

  let sedMax = 0.0001
  for (let i = 0; i < sediment.length; i++) sedMax = Math.max(sedMax, sediment[i])
  return { heights: h, sediment, sedMax, size: N, dropletsUsed: used }
}
