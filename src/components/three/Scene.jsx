import { Suspense, useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { Stars, Environment, Lightformer } from '@react-three/drei'
import { Planet } from './Planet.jsx'
import { Station, AsteroidField } from './Station.jsx'
import { Surface, SURFACE_POS } from './Surface.jsx'
import { Core } from './Core.jsx'
import { VolumetricClouds } from './VolumetricClouds.jsx'
import { CameraRig } from './CameraRig.jsx'
import { Effects } from './Effects.jsx'

const IS_SMALL = typeof window !== 'undefined' && window.innerWidth < 760

function SunTargetSetup() {
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const light = scene.getObjectByName('key-sun')
    if (light) {
      light.target.position.set(...SURFACE_POS)
      scene.add(light.target)
    }
  }, [scene])
  return null
}

export function Scene() {
  const isSmall = IS_SMALL
  return (
    <>
      <fogExp2 attach="fog" args={['#060b16', 0.01]} />
      <hemisphereLight name="hemi-light" args={['#41607f', '#0b0f14', 0.55]} />
      <ambientLight intensity={0.14} />
      {/* Key sun — direction is global, shadow frustum is fitted to the surface base */}
      <directionalLight
        name="key-sun"
        castShadow={!isSmall}
        position={[SURFACE_POS[0] + 38, 54, SURFACE_POS[2] + 30]}
        intensity={2.6}
        color="#dbeafe"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-camera-near={10}
        shadow-camera-far={190}
        shadow-bias={-0.00035}
      />
      <directionalLight position={[-40, -18, -30]} intensity={0.35} color="#5b7fa6" />
      <SunTargetSetup />
      <Suspense fallback={null}>
        <Environment resolution={256} frames={1} background={false}>
          <Lightformer intensity={2.2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#bcd7ff" />
          <Lightformer intensity={1.4} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[9, 2, 1]} color="#7dd3fc" />
          <Lightformer intensity={1.1} position={[5, -1, 0]} rotation-y={-Math.PI / 2} scale={[9, 2, 1]} color="#f0abfc" />
          <Lightformer intensity={0.8} position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} color="#1e3a4c" />
        </Environment>
      </Suspense>

      <Stars radius={340} depth={90} count={isSmall ? 2600 : 6500} factor={6} saturation={0} fade speed={0.7} />

      <Planet />
      <Station />
      <AsteroidField count={isSmall ? 120 : 260} />
      <Surface />
      <Core />
      <VolumetricClouds />

      <CameraRig />
      <Effects />
    </>
  )
}
