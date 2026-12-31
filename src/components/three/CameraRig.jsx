import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { scrollState, sampleStops } from '../../store.js'

/**
 * Scroll-driven cinematic camera.
 * Piecewise-smootherstep path through keyframed waypoints, timed to
 * the DOM chapters: orbit (0–.21) → surface rain (.30–.42) → core
 * fly-through (.50–.63) → retreat & earthrise finale (.68–1).
 * Includes pointer parallax, gentle handheld drift, eased FOV moves
 * and a volumetric fog rig graded per chapter.
 */
const KEYS = [
  { t: 0.0, pos: [21, 7.5, 28], look: [0, 1, -3], fov: 55 },
  { t: 0.07, pos: [15, 5, 22], look: [0, 1, 0], fov: 54 },
  { t: 0.14, pos: [-12, 3.5, 13], look: [0, 1.5, 0], fov: 58 },
  { t: 0.21, pos: [-17, 2.5, 9], look: [-4, 0.5, 0], fov: 60 },
  { t: 0.26, pos: [-2, 9, 16], look: [16, 2, -18], fov: 62 },
  { t: 0.3, pos: [44, 14, -24], look: [85, 1, -75], fov: 60 },
  { t: 0.34, pos: [63, 6, -45], look: [87, 2, -76], fov: 57 },
  { t: 0.38, pos: [71, 2.4, -57], look: [90, 2.2, -77], fov: 55 },
  { t: 0.42, pos: [99, 3.4, -54], look: [84, 2, -76], fov: 56 },
  { t: 0.46, pos: [128, 9, -105], look: [170, 3, -160], fov: 60 },
  { t: 0.5, pos: [161, 4.5, -138], look: [170, 3, -168], fov: 58 },
  { t: 0.54, pos: [170, 3.1, -149], look: [170, 3.2, -175], fov: 60 },
  { t: 0.58, pos: [170, 3.0, -160], look: [170, 3.3, -183], fov: 62 },
  { t: 0.63, pos: [170, 3.1, -172], look: [170, 3.5, -184], fov: 60 },
  { t: 0.68, pos: [170, 3.2, -146], look: [128, 7, -112], fov: 62 },
  { t: 0.74, pos: [118, 24, -82], look: [30, 2, -20], fov: 60 },
  { t: 0.82, pos: [70, 30, -30], look: [0, 1, -5], fov: 57 },
  { t: 0.9, pos: [34, 13, 36], look: [0, -1, -4], fov: 53 },
  { t: 1.0, pos: [24, 9, 30], look: [0, 0, -2], fov: 52 },
].map((k) => ({ ...k, pos: new THREE.Vector3(...k.pos), look: new THREE.Vector3(...k.look) }))

const FOG_KEYS = [
  { t: 0.0, density: 0.01, sun: 2.6, hemi: 0.55, r: 0.024, g: 0.043, b: 0.086 },
  { t: 0.21, density: 0.007, sun: 2.7, hemi: 0.5, r: 0.024, g: 0.043, b: 0.086 },
  { t: 0.3, density: 0.016, sun: 2.0, hemi: 0.55, r: 0.039, g: 0.086, b: 0.125 },
  { t: 0.38, density: 0.028, sun: 1.15, hemi: 0.7, r: 0.051, g: 0.114, b: 0.141 },
  { t: 0.42, density: 0.026, sun: 1.25, hemi: 0.68, r: 0.051, g: 0.114, b: 0.141 },
  { t: 0.46, density: 0.02, sun: 1.8, hemi: 0.55, r: 0.039, g: 0.078, b: 0.122 },
  { t: 0.5, density: 0.011, sun: 1.2, hemi: 0.35, r: 0.02, g: 0.027, b: 0.05 },
  { t: 0.58, density: 0.019, sun: 0.55, hemi: 0.3, r: 0.027, g: 0.043, b: 0.078 },
  { t: 0.63, density: 0.015, sun: 0.5, hemi: 0.32, r: 0.039, g: 0.059, b: 0.118 },
  { t: 0.74, density: 0.009, sun: 2.1, hemi: 0.5, r: 0.024, g: 0.043, b: 0.086 },
  { t: 0.9, density: 0.008, sun: 2.4, hemi: 0.53, r: 0.024, g: 0.043, b: 0.086 },
  { t: 1.0, density: 0.009, sun: 2.5, hemi: 0.55, r: 0.02, g: 0.039, b: 0.082 },
]

const smootherstep = (x) => x * x * x * (x * (x * 6 - 15) + 10)

export function CameraRig() {
  const tmpPos = useMemo(() => new THREE.Vector3(), [])
  const tmpLook = useMemo(() => new THREE.Vector3(), [])
  const fogColor = useMemo(() => new THREE.Color(), [])
  const sunRef = useRef(null)
  const hemiRef = useRef(null)

  useFrame((state, dt) => {
    const camera = state.camera
    const scene = state.scene
    const t = state.clock.elapsedTime
    const clampedDt = Math.min(dt, 0.05)

    // eased scroll follow + smoothed velocity (drives motion blur)
    const prev = scrollState.current
    scrollState.current += (scrollState.target - scrollState.current) * (1 - Math.exp(-clampedDt * 4.2))
    const instVel = clampedDt > 0 ? (scrollState.current - prev) / clampedDt : 0
    scrollState.velocity += (instVel - scrollState.velocity) * (1 - Math.exp(-clampedDt * 6))

    const p = scrollState.current
    let i = 1
    while (i < KEYS.length - 1 && p > KEYS[i].t) i++
    const a = KEYS[i - 1], b = KEYS[i]
    const local = Math.min(1, Math.max(0, (p - a.t) / Math.max(1e-6, b.t - a.t)))
    const e = smootherstep(local)
    tmpPos.lerpVectors(a.pos, b.pos, e)
    tmpLook.lerpVectors(a.look, b.look, e)

    // gentle handheld drift + pointer parallax
    tmpPos.x += Math.sin(t * 0.43) * 0.07
    tmpPos.y += Math.sin(t * 0.57 + 1.3) * 0.055
    tmpLook.x += scrollState.pointerX * 1.6
    tmpLook.y += -scrollState.pointerY * 0.9 + Math.sin(t * 0.31) * 0.05

    camera.position.copy(tmpPos)
    camera.lookAt(tmpLook)

    const fov = a.fov + (b.fov - a.fov) * e
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }

    // volumetric fog rig graded per chapter
    if (!scene.fog) scene.fog = new THREE.FogExp2('#060b16', 0.01)
    const fg = sampleStops(FOG_KEYS, p)
    fogColor.setRGB(fg.r, fg.g, fg.b)
    scene.fog.color.copy(fogColor)
    scene.fog.density = fg.density
    if (!scene.background || !scene.background.isColor) scene.background = new THREE.Color()
    scene.background.copy(fogColor)

    if (!sunRef.current) sunRef.current = scene.getObjectByName('key-sun')
    if (!hemiRef.current) hemiRef.current = scene.getObjectByName('hemi-light')
    if (sunRef.current) sunRef.current.intensity = fg.sun
    if (hemiRef.current) hemiRef.current.intensity = fg.hemi
  })
  return null
}
