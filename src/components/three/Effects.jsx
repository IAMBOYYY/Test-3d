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
  { t: 0.0, sat: 0.16, hue: 0.0, br: 0.0, ct: 0.07, bloom: 1.15 },
  { t: 0.21, sat: 0.2, hue: 0.01, br: 0.01, ct: 0.09, bloom: 1.25 },
  { t: 0.3, sat: 0.04, hue: 0.04, br: -0.02, ct: 0.12, bloom: 1.05 },
  { t: 0.38, sat: -0.06, hue: 0.05, br: -0.04, ct: 0.15, bloom: 0.95 },
  { t: 0.42, sat: 0.0, hue: 0.04, br: -0.02, ct: 0.13, bloom: 1.05 },
  { t: 0.5, sat: 0.1, hue: 0.0, br: 0.0, ct: 0.1, bloom: 1.2 },
  { t: 0.63, sat: 0.34, hue: -0.04, br: 0.02, ct: 0.12, bloom: 1.55 },
  { t: 0.74, sat: 0.18, hue: 0.0, br: 0.0, ct: 0.1, bloom: 1.3 },
  { t: 1.0, sat: 0.12, hue: 0.0, br: 0.0, ct: 0.08, bloom: 1.15 },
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
      <Bloom ref={bloomRef} intensity={1.15} luminanceThreshold={0.28} luminanceSmoothing={0.32} mipmapBlur radius={0.72} />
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
