import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { makePbrPanelTextures } from '../../lib/textures.js'
import { solarVert, solarFrag } from '../../lib/shaders.js'
import { mulberry32 } from '../../lib/noise.js'

const SUN_DIR = new THREE.Vector3(0.55, 0.32, -0.45).normalize()

/**
 * The orbital compute ring — detailed procedural geometry:
 * segmented pressure ring, module pods, truss spokes, radiator
 * skin, articulated solar wings, docking arm, dishes, greebles,
 * pipes and blinking nav beacons. Hull uses a procedural PBR set
 * (diffuse / roughness / metalness / bump) generated on a canvas.
 */
export function Station() {
  const group = useRef()
  const ringGroup = useRef()
  const beaconMat = useRef()
  const beacon2Mat = useRef()
  const holoRef = useRef()
  const plumeRef = useRef()
  const solarUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSunDir: { value: SUN_DIR },
      uWaveStrength: { value: 0.85 },
    }),
    []
  )
  const solarMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: solarVert,
        fragmentShader: solarFrag,
        uniforms: solarUniforms,
        side: THREE.DoubleSide,
      }),
    [solarUniforms]
  )
  const pbr = useMemo(() => makePbrPanelTextures(42), [])
  const pbr2 = useMemo(() => makePbrPanelTextures(1234), [])
  const hull = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      map: pbr.map, roughnessMap: pbr.roughnessMap, metalnessMap: pbr.metalnessMap,
      bumpMap: pbr.bumpMap, bumpScale: 0.6, metalness: 0.92, roughness: 1.0, envMapIntensity: 0.9,
    })
    m.map.repeat.set(2, 2); m.roughnessMap.repeat.set(2, 2); m.metalnessMap.repeat.set(2, 2); m.bumpMap.repeat.set(2, 2)
    return m
  }, [pbr])
  const hullDark = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      map: pbr2.map, roughnessMap: pbr2.roughnessMap, metalnessMap: pbr2.metalnessMap,
      bumpMap: pbr2.bumpMap, bumpScale: 0.5, metalness: 0.9, roughness: 1.0, envMapIntensity: 0.75,
      color: new THREE.Color('#9aa7b4'),
    })
    return m
  }, [pbr2])
  const whitePaint = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#c8d2da', roughness: 0.42, metalness: 0.55, envMapIntensity: 0.8 }),
    []
  )
  const darkMetal = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2b343d', roughness: 0.38, metalness: 0.95, envMapIntensity: 1.0 }),
    []
  )
  const radiatorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3a1408', emissive: new THREE.Color('#ff5a1a'), emissiveIntensity: 1.35,
        roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide,
      }),
    []
  )

  // Instanced greebles: hundreds of hull boxes, pipes stubs & tanks.
  const greebles = useMemo(() => {
    const rng = mulberry32(4242)
    const items = []
    for (let i = 0; i < 260; i++) {
      const a = rng() * Math.PI * 2
      const r = 9 + (rng() - 0.5) * 0.9
      const y = (rng() - 0.5) * 1.5
      items.push({
        pos: [Math.cos(a) * r, y, Math.sin(a) * r],
        rotY: -a,
        scale: [0.25 + rng() * 0.9, 0.18 + rng() * 0.5, 0.2 + rng() * 0.55],
      })
    }
    // hub cluster greebles
    for (let i = 0; i < 120; i++) {
      const a = rng() * Math.PI * 2
      const y = (rng() - 0.5) * 5.4
      const r = 1.35 + rng() * 0.25
      items.push({
        pos: [Math.cos(a) * r, y, Math.sin(a) * r],
        rotY: -a + Math.PI / 2,
        scale: [0.16 + rng() * 0.4, 0.14 + rng() * 0.42, 0.12 + rng() * 0.3],
      })
    }
    return items
  }, [])
  const greebleRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (group.current) group.current.rotation.y = t * 0.016
    if (ringGroup.current) ringGroup.current.rotation.y = 0 // ring stays locked to spokes
    if (holoRef.current) holoRef.current.rotation.y = -t * 0.6
    solarUniforms.uTime.value = t
    if (beaconMat.current) { const b = Math.max(0, Math.sin(t * 3.4)) * 6 + 0.15; beaconMat.current.color.setRGB(b, b * 0.06, b * 0.16) }
    if (beacon2Mat.current) beacon2Mat.current.color.set('#22d3ee').multiplyScalar(Math.max(0, Math.sin(t * 2.2 + 1.4)) * 4 + 0.2)
    if (plumeRef.current) {
      const s = 0.85 + Math.sin(t * 23) * 0.12 + Math.sin(t * 7.3) * 0.08
      plumeRef.current.scale.set(s, s, 1.6 + Math.sin(t * 11) * 0.25)
    }
    if (greebleRef.current && !greebleRef.current.userData.done) {
      greebleRef.current.userData.done = true
      greebles.forEach((g, i) => {
        dummy.position.set(...g.pos)
        dummy.rotation.set(0, g.rotY, 0)
        dummy.scale.set(...g.scale)
        dummy.updateMatrix()
        greebleRef.current.setMatrixAt(i, dummy.matrix)
      })
      greebleRef.current.instanceMatrix.needsUpdate = true
    }
  })

  const pods = useMemo(() => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2), [])

  return (
    <group ref={group} position={[0, 0, 0]}>
      {/* -------- central hub -------- */}
      <group>
        <mesh material={whitePaint} position={[0, 0, 0]}>
          <cylinderGeometry args={[1.25, 1.45, 6.4, 24]} />
        </mesh>
        <mesh material={hull} position={[0, 1.9, 0]}>
          <cylinderGeometry args={[1.62, 1.62, 1.7, 24]} />
        </mesh>
        <mesh material={hullDark} position={[0, -2.1, 0]}>
          <cylinderGeometry args={[1.7, 1.5, 1.6, 24]} />
        </mesh>
        {/* ribbed compute drum rings */}
        {[-2.9, -1.2, 0.05, 1.15, 2.95].map((y, i) => (
          <mesh key={i} material={darkMetal} position={[0, y, 0]}>
            <torusGeometry args={[1.42, 0.11, 10, 36]} />
          </mesh>
        ))}
        {/* docking cone + arm */}
        <mesh material={darkMetal} position={[0, 3.85, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[1.05, 1.5, 24, 1, true]} />
        </mesh>
        <mesh material={hull} position={[0, 4.75, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.9, 16]} />
        </mesh>
        {/* mast + beacon */}
        <mesh material={darkMetal} position={[0, 5.6, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 1.3, 8]} />
        </mesh>
        <mesh position={[0, 6.3, 0]}>
          <sphereGeometry args={[0.14, 12, 10]} />
          <meshBasicMaterial ref={beaconMat} color="#ff2244" toneMapped={false} />
        </mesh>
        {/* dishes */}
        {[0, 1].map((i) => (
          <group key={i} position={[(i ? -1 : 1) * 1.25, 2.6 - i * 0.6, 0.5 - i * 0.9]} rotation={[0.5, i ? 2.6 : 0.6, 0.4]}>
            <mesh material={whitePaint}>
              <sphereGeometry args={[0.85, 24, 12, 0, Math.PI * 2, 0, 0.95]} />
            </mesh>
            <mesh material={darkMetal} position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.7, 6]} />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <sphereGeometry args={[0.09, 10, 8]} />
              <meshBasicMaterial color="#67e8f9" toneMapped={false} />
            </mesh>
          </group>
        ))}
        {/* aft engine bell + plume */}
        <mesh material={darkMetal} position={[0, -3.55, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.8, 1.1, 24, 1, true]} />
        </mesh>
        <mesh ref={plumeRef} position={[0, -4.6, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.42, 2.4, 20, 1, true]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        {/* glow strips on hub */}
        {[1.28, -1.55].map((y, i) => (
          <mesh key={i} position={[0, y, 0]}>
            <torusGeometry args={[1.56, 0.045, 8, 48]} />
            <meshBasicMaterial color={i ? '#f59e0b' : '#22d3ee'} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* holo ring around hub */}
      <mesh ref={holoRef} position={[0, 0.9, 0]} rotation={[Math.PI / 2.25, 0, 0.3]}>
        <torusGeometry args={[2.3, 0.03, 8, 90]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.75} toneMapped={false} />
      </mesh>

      {/* -------- rotating pressure ring -------- */}
      <group ref={ringGroup}>
        <mesh material={hull}>
          <torusGeometry args={[9, 0.62, 20, 90]} />
        </mesh>
        <mesh material={darkMetal} position={[0, 0.72, 0]}>
          <torusGeometry args={[9, 0.16, 10, 90]} />
        </mesh>
        <mesh material={darkMetal} position={[0, -0.72, 0]}>
          <torusGeometry args={[9, 0.16, 10, 90]} />
        </mesh>
        {pods.map((a, i) => (
          <group key={i} position={[Math.cos(a) * 9, 0, Math.sin(a) * 9]} rotation={[0, -a + Math.PI / 2, 0]}>
            <mesh material={i % 2 ? hull : hullDark} castShadow>
              <boxGeometry args={[2.5, 1.55, 1.85]} />
            </mesh>
            {/* window band */}
            <mesh position={[0, 0.18, 0.95]}>
              <boxGeometry args={[2.1, 0.3, 0.06]} />
              <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
            </mesh>
            <mesh position={[0, -0.42, 0.95]}>
              <boxGeometry args={[2.1, 0.09, 0.06]} />
              <meshBasicMaterial color="#67e8f9" toneMapped={false} />
            </mesh>
            {/* pod end tanks */}
            <mesh material={whitePaint} position={[-1.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.34, 0.5, 6, 12]} />
            </mesh>
            <mesh material={whitePaint} position={[1.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.34, 0.5, 6, 12]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* spokes hub -> ring */}
      {[0.4, Math.PI / 2 + 0.4, Math.PI + 0.4, -Math.PI / 2 + 0.4].map((a, i) => (
        <group key={i} rotation={[0, -a, 0]}>
          <mesh material={hull} position={[5.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.42, 0.42, 7.6, 16]} />
          </mesh>
          <mesh material={darkMetal} position={[5.3, 0.55, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 7.6, 10]} />
          </mesh>
          <mesh material={darkMetal} position={[5.3, -0.55, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 7.6, 10]} />
          </mesh>
        </group>
      ))}

      {/* -------- solar wings (wave shader skin) -------- */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 11.5, 0, 0]} rotation={[0.22, 0, side * 0.06]}>
          <mesh material={darkMetal} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.16, 5.2, 10]} />
          </mesh>
          {[-1.7, 1.7].map((off, i) => (
            <group key={i} position={[side * 2.4, off, 0]}>
              <mesh material={solarMat}>
                <boxGeometry args={[4.4, 3.05, 0.09]} />
              </mesh>
              <mesh material={darkMetal} position={[0, 1.56, 0]}>
                <boxGeometry args={[4.5, 0.09, 0.14]} />
              </mesh>
              <mesh material={darkMetal} position={[0, -1.56, 0]}>
                <boxGeometry args={[4.5, 0.09, 0.14]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* -------- radiator skin (glowing heat rejection) -------- */}
      {[0.5, Math.PI * 0.5 + 0.5, Math.PI + 0.5, -Math.PI / 2 + 0.5].map((a, i) => (
        <group key={i} position={[Math.cos(a) * 4.4, i % 2 ? 2.2 : -2.2, Math.sin(a) * 4.4]} rotation={[-0.35, -a, 0]}>
          <mesh material={radiatorMat}>
            <boxGeometry args={[2.6, 3.4, 0.07]} />
          </mesh>
          <mesh material={darkMetal} position={[0, 0, -0.06]}>
            <boxGeometry args={[2.75, 3.55, 0.03]} />
          </mesh>
        </group>
      ))}

      {/* nav beacons at wing tips */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 19, 0.4, 0]}>
          <sphereGeometry args={[0.16, 12, 10]} />
          <meshBasicMaterial ref={s < 0 ? beacon2Mat : undefined} color={s < 0 ? '#22d3ee' : '#ff3355'} toneMapped={false} />
        </mesh>
      ))}

      {/* instanced greebles */}
      <instancedMesh ref={greebleRef} args={[undefined, undefined, greebles.length]} material={hullDark} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  )
}

/** Asteroid field: instanced displaced icosahedra drifting around the station. */
export function AsteroidField({ count = 260 }) {
  const ref = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const mats = useMemo(() => {
    const rng = mulberry32(31337)
    const arr = []
    for (let i = 0; i < count; i++) {
      const r = 26 + rng() * 85
      const a = rng() * Math.PI * 2
      arr.push({
        pos: [Math.cos(a) * r, (rng() - 0.5) * 42, Math.sin(a) * r - 18],
        rot: [rng() * 3, rng() * 3, rng() * 3],
        s: 0.14 + Math.pow(rng(), 2.4) * 1.9,
        spin: (rng() - 0.5) * 0.5,
      })
    }
    return arr
  }, [count])
  useFrame((state, dt) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    mats.forEach((m, i) => {
      dummy.position.set(m.pos[0] + Math.sin(t * 0.05 + i) * 0.6, m.pos[1] + Math.cos(t * 0.04 + i * 1.7) * 0.5, m.pos[2])
      dummy.rotation.set(m.rot[0] + t * m.spin * 0.12, m.rot[1] + t * m.spin * 0.09, m.rot[2])
      dummy.scale.setScalar(m.s)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color="#6b7280" roughness={0.95} metalness={0.08} flatShading />
    </instancedMesh>
  )
}
