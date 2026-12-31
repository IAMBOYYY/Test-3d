import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, ChromaticAberration, HueSaturation, BrightnessContrast, Noise, Vignette, ToneMapping } from '@react-three/postprocessing'
import { Effect, ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import { scrollState, sampleStops } from '../../store.js'
import { motionBlurFrag } from '../../lib/shaders.js'

/* Colour-grade keyframes per chapter (saturation / hue / brightness /
   contrast / bloom). The surface chapter desaturates into rainy teal;
   the core chapter pushes neon saturation and emissive bloom. */
const GRADE_KEYS = [
  { t: 0.0, sat: 0.02, hue: 0.01, br: -0.01, ct: 0.12, bloom: 0.85 },
  { t: 0.21, sat: 0.05, hue: 0.01, br: 0.0, ct: 0.13, bloom: 0.9 },
  { t: 0.3, sat: -0.06, hue: 0.03, br: -0.02, ct: 0.16, bloom: 0.75 },
  { t: 0.38, sat: -0.12, hue: 0.04, br: -0.03, ct: 0.18, bloom: 0.7 },
  { t: 0.42, sat: -0.05, hue: 0.03, br: -0.02, ct: 0.16, bloom: 0.78 },
  { t: 0.5, sat: 0.0, hue: 0.01, br: 0.0, ct: 0.14, bloom: 0.85 },
  { t: 0.63, sat: 0.16, hue: -0.01, br: 0.01, ct: 0.16, bloom: 1.1 },
  { t: 0.74, sat: 0.06, hue: 0.01, br: 0.0, ct: 0.14, bloom: 0.9 },
  { t: 1.0, sat: 0.03, hue: 0.01, br: 0.0, ct: 0.12, bloom: 0.85 },
]

export function Effects() {
  const bloomRef = useRef()
  const hueRef = useRef()
  const bcRef = useRef()
  const isSmall = typeof window !== 'undefined' && window.innerWidth < 760
  const chromaOffset = useMemo(() => new THREE.Vector2(0.0009, 0.00055), [])

  const motionBlur = useMemo(
    () =>
      new Effect('AetherMotionBlur', motionBlurFrag, {
        uniforms: new Map([['uAmount', { value: 0 }]]),
      }),
    []
  )

  useFrame(() => {
    const p = scrollState.current
    const g = sampleStops(GRADE_KEYS, p)
    if (bloomRef.current) bloomRef.current.intensity = g.bloom
    if (hueRef.current) {
      hueRef.current.saturation = g.sat
      hueRef.current.hue = g.hue
    }
    if (bcRef.current) {
      bcRef.current.brightness = g.br
      bcRef.current.contrast = g.ct
    }
    // Radial motion blur driven by smoothed scroll velocity.
    const amount = THREE.MathUtils.clamp(Math.abs(scrollState.velocity) * 0.16, 0, 0.17)
    const u = motionBlur.uniforms.get('uAmount')
    if (u) u.value += (amount - u.value) * 0.35
  })

  return (
    <EffectComposer multisampling={isSmall ? 0 : 4} enableNormalPass={false}>
      <Bloom ref={bloomRef} intensity={0.85} luminanceThreshold={0.5} luminanceSmoothing={0.32} mipmapBlur radius={0.72} />
      <primitive object={motionBlur} dispose={null} />
      <ChromaticAberration offset={chromaOffset} radialModulation={false} modulationOffset={0.15} />
      <HueSaturation ref={hueRef} hue={0} saturation={0.16} />
      <BrightnessContrast ref={bcRef} brightness={0} contrast={0.07} />
      <Noise opacity={0.055} />
      <Vignette offset={0.24} darkness={0.72} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
