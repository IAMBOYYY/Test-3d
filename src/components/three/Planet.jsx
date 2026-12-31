import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { makeEarthTextures } from '../../lib/textures.js'
import { atmosphereVert, atmosphereFrag, atmosphereRimFrag } from '../../lib/shaders.js'

const SUN_DIR = new THREE.Vector3(0.55, 0.32, -0.45).normalize()

export function Planet() {
  const group = useRef()
  const cloudsRef = useRef()
  const { map, clouds } = useMemo(makeEarthTextures, [])
  const haloMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVert,
        fragmentShader: atmosphereFrag,
        uniforms: {
          uColor: { value: new THREE.Color('#3d8bff') },
          uSunDir: { value: SUN_DIR },
          uIntensity: { value: 2.4 },
        },
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        fog: false,
      }),
    []
  )
  const rimMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVert,
        fragmentShader: atmosphereRimFrag,
        uniforms: {
          uColor: { value: new THREE.Color('#5db4ff') },
          uSunDir: { value: SUN_DIR },
          uIntensity: { value: 1.5 },
        },
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        transparent: true,
        depthWrite: false,
        fog: false,
      }),
    []
  )

  useFrame((state, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.004
    if (cloudsRef.current) cloudsRef.current.rotation.y += dt * 0.0065
  })

  return (
    <group position={[0, -54, -34]}>
      <group ref={group} rotation={[0.18, 0, 0.02]}>
        <mesh>
          <sphereGeometry args={[46, 72, 48]} />
          <meshStandardMaterial map={map} roughness={0.82} metalness={0.04} />
        </mesh>
        <mesh ref={cloudsRef} scale={1.012}>
          <sphereGeometry args={[46, 64, 44]} />
          <meshStandardMaterial map={clouds} transparent depthWrite={false} opacity={0.85} roughness={1} />
        </mesh>
        {/* Front-side fresnel rim: the visible atmospheric limb */}
        <mesh scale={1.02} material={rimMat}>
          <sphereGeometry args={[46, 64, 44]} />
        </mesh>
      </group>
      {/* Back-side halo: wide scattering glow beyond the limb */}
      <mesh scale={1.16} material={haloMat}>
        <sphereGeometry args={[46, 48, 32]} />
      </mesh>
    </group>
  )
}
