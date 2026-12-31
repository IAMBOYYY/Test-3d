import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { generateErodedHeightfield } from '../../lib/textures.js'
import { makePbrPanelTextures } from '../../lib/textures.js'
import { fogSheetVert, fogSheetFrag, shaftVert, shaftFrag, rainVert, rainFrag } from '../../lib/shaders.js'
import { mulberry32, fbm2D, clamp } from '../../lib/noise.js'

export const SURFACE_POS = [85, 0, -75]
const IS_SMALL = typeof window !== 'undefined' && window.innerWidth < 760

function Strut({ a, b, r = 0.06, material }) {
  const { mid, len, quat } = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const dir = vb.clone().sub(va)
    const len = dir.length()
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
    return { mid: va.clone().add(vb).multiplyScalar(0.5), len, quat }
  }, [a, b])
  return (
    <mesh position={mid} quaternion={quat} material={material}>
      <cylinderGeometry args={[r, r, len, 8]} />
    </mesh>
  )
}

/** Rain-washed surface node on hydraulically-eroded terrain. */
export function Surface() {
  const dishRef = useRef()
  const rainMat = useRef()
  const splashRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const isSmall = IS_SMALL

  const terrain = useMemo(() => {
    const field = generateErodedHeightfield({ size: 129, droplets: isSmall ? 9000 : 24000 })
    const SIZE = 64
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, 128, 128)
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position
    const N = field.size
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      const ix = clamp(Math.round(((x / SIZE) + 0.5) * (N - 1)), 0, N - 1)
      const iz = clamp(Math.round(((z / SIZE) + 0.5) * (N - 1)), 0, N - 1)
      pos.setY(i, field.heights[iz * N + ix])
    }
    geo.computeVertexNormals()
    const norm = geo.attributes.normal
    const colors = new Float32Array(pos.count * 3)
    const cLow = new THREE.Color('#24313b'), cMid = new THREE.Color('#4a5a64'), cHigh = new THREE.Color('#97a7b1')
    const cRock = new THREE.Color('#313b43'), cWet = new THREE.Color('#14242a'), tmp = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      const slope = 1 - norm.getY(i)
      const ix = clamp(Math.round(((pos.getX(i) / SIZE) + 0.5) * (N - 1)), 0, N - 1)
      const iz = clamp(Math.round(((pos.getZ(i) / SIZE) + 0.5) * (N - 1)), 0, N - 1)
      const sed = clamp(field.sediment[iz * N + ix] / field.sedMax, 0, 1)
      tmp.copy(y < 0.8 ? cLow : cMid).lerp(cHigh, clamp((y - 0.8) / 6, 0, 1))
      tmp.lerp(cRock, clamp(slope * 2.6, 0, 0.85))
      tmp.lerp(cWet, sed * 0.75) // rain-darkened sediment channels
      const patina = fbm2D(pos.getX(i) * 0.16 + 9, pos.getZ(i) * 0.16, 3)
      tmp.offsetHSL(0, patina * 0.03, patina * 0.02)
      colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return { geo, droplets: field.dropletsUsed }
  }, [isSmall])

  const pbr = useMemo(() => makePbrPanelTextures(777), [])
  const hull = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      map: pbr.map, roughnessMap: pbr.roughnessMap, metalnessMap: pbr.metalnessMap,
      bumpMap: pbr.bumpMap, bumpScale: 0.5, metalness: 0.9, roughness: 1, envMapIntensity: 0.8, color: new THREE.Color('#b6c2cc'),
    })
    ;[m.map, m.roughnessMap, m.metalnessMap, m.bumpMap].forEach((t) => t.repeat.set(3, 2))
    return m
  }, [pbr])
  const darkMetal = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2c353f', roughness: 0.42, metalness: 0.92, envMapIntensity: 0.9 }), [])
  const whitePaint = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c3ced6', roughness: 0.5, metalness: 0.5, envMapIntensity: 0.7 }), [])

  const fogSheets = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        y: 1.1 + i * 0.85,
        size: 58 - i * 3,
        opacity: 0.16 + i * 0.035,
        scale: 1.6 + i * 0.5,
        speed: (i % 2 ? -1 : 1) * (0.008 + i * 0.002),
        rot: i * 0.7,
      })),
    []
  )
  const fogMats = useMemo(
    () =>
      fogSheets.map(
        (s) =>
          new THREE.ShaderMaterial({
            vertexShader: fogSheetVert,
            fragmentShader: fogSheetFrag,
            uniforms: {
              uTime: { value: 0 },
              uColor: { value: new THREE.Color('#7fa6b4') },
              uOpacity: { value: s.opacity },
              uScale: { value: s.scale },
              uThreshold: { value: 0.3 },
              uDrift: { value: new THREE.Vector2(s.speed, s.speed * 0.4) },
            },
            transparent: true, depthWrite: false, side: THREE.DoubleSide,
          })
      ),
    [fogSheets]
  )

  const shaftMats = useMemo(
    () =>
      [0, 1].map(
        () =>
          new THREE.ShaderMaterial({
            vertexShader: shaftVert,
            fragmentShader: shaftFrag,
            uniforms: {
              uTime: { value: 0 },
              uColor: { value: new THREE.Color('#ffcf99') },
              uIntensity: { value: 0.5 },
            },
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
          })
      ),
    []
  )

  /* Rain: instanced-line streaks with a wind-slanted shader fall. */
  const rain = useMemo(() => {
    const COUNT = isSmall ? 1100 : 2600
    const rng = mulberry32(5150)
    const positions = new Float32Array(COUNT * 2 * 3)
    const ends = new Float32Array(COUNT * 2)
    const seeds = new Float32Array(COUNT * 2 * 3)
    for (let i = 0; i < COUNT; i++) {
      const sx = rng(), sz = rng(), phase = rng()
      for (let e = 0; e < 2; e++) {
        const vi = i * 2 + e
        ends[vi] = e
        seeds[vi * 3] = sx; seeds[vi * 3 + 1] = phase; seeds[vi * 3 + 2] = sz
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aEnd', new THREE.BufferAttribute(ends, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3))
    const mat = new THREE.ShaderMaterial({
      vertexShader: rainVert,
      fragmentShader: rainFrag,
      uniforms: {
        uTime: { value: 0 },
        uHeight: { value: 19 },
        uSpeed: { value: 0.85 },
        uSize: { value: new THREE.Vector3(48, 0, 30) },
        uWind: { value: new THREE.Vector2(0.55, 0.22) },
        uColor: { value: new THREE.Color('#a8c8d8') },
        uOpacity: { value: 0.5 },
      },
      transparent: true, depthWrite: false,
    })
    return { geo, mat, COUNT }
  }, [isSmall])

  const splashes = useMemo(() => {
    const rng = mulberry32(808)
    return Array.from({ length: isSmall ? 50 : 110 }, () => ({
      x: -14 + rng() * 30, z: -2 + rng() * 17, phase: rng(), speed: 0.5 + rng() * 0.8,
    }))
  }, [isSmall])

  const crates = useMemo(() => {
    const rng = mulberry32(64)
    return Array.from({ length: 26 }, () => ({
      pos: [-9 + rng() * 7, 0, 3 + rng() * 6],
      rot: rng() * Math.PI,
      s: [0.7 + rng() * 0.9, 0.5 + rng() * 0.7, 0.7 + rng() * 0.9],
      y: 0.55,
    }))
  }, [])
  const crateRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    rainMat.current = rain.mat
    rain.mat.uniforms.uTime.value = t
    fogMats.forEach((m) => (m.uniforms.uTime.value = t))
    shaftMats.forEach((m) => (m.uniforms.uTime.value = t))
    if (dishRef.current) dishRef.current.rotation.y = Math.sin(t * 0.18) * 0.7
    if (splashRef.current) {
      splashes.forEach((s, i) => {
        const ph = (t * s.speed + s.phase) % 1
        dummy.position.set(s.x, 0.64, s.z)
        dummy.rotation.set(-Math.PI / 2, 0, 0)
        const sc = 0.12 + ph * 0.5
        dummy.scale.set(sc, sc, sc)
        dummy.updateMatrix()
        splashRef.current.setMatrixAt(i, dummy.matrix)
      })
      splashRef.current.instanceMatrix.needsUpdate = true
    }
    if (crateRef.current && !crateRef.current.userData.done) {
      crateRef.current.userData.done = true
      crates.forEach((c, i) => {
        dummy.position.set(c.pos[0], c.y + c.s[1] / 2, c.pos[2])
        dummy.rotation.set(0, c.rot, 0)
        dummy.scale.set(...c.s)
        dummy.updateMatrix()
        crateRef.current.setMatrixAt(i, dummy.matrix)
      })
      crateRef.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group position={SURFACE_POS}>
      {/* eroded terrain */}
      <mesh geometry={terrain.geo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.94} metalness={0.06} envMapIntensity={0.45} />
      </mesh>

      {/* flooded plain — true planar reflection of the base in rainwater */}
      <mesh position={[-1, 0.6, 5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[32, 19]} />
        <MeshReflectorMaterial
          blur={[280, 60]}
          resolution={isSmall ? 256 : 1024}
          mixBlur={0.85}
          mixStrength={7}
          roughness={0.82}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#10181e"
          metalness={0.6}
          mirror={0.72}
        />
      </mesh>

      {/* ---------- habitat modules ---------- */}
      <group position={[-3, 0.55, -4]}>
        {/* main hab cylinder on legs */}
        <mesh material={whitePaint} position={[0, 2.1, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[1.9, 1.9, 10, 28]} />
        </mesh>
        <mesh material={hull} position={[0, 2.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[1.93, 0.12, 8, 36]} />
        </mesh>
        {[-3.4, 0, 3.4].map((x, i) => (
          <mesh key={i} material={hull} position={[x, 2.1, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[1.94, 0.14, 8, 36]} />
          </mesh>
        ))}
        {[[-4.2, -1.2], [-4.2, 1.2], [0, -1.2], [0, 1.2], [4.2, -1.2], [4.2, 1.2]].map(([x, z], i) => (
          <mesh key={i} material={darkMetal} position={[x, 0.55, z]} castShadow>
            <boxGeometry args={[0.35, 1.6, 0.35]} />
          </mesh>
        ))}
        {/* window band */}
        <mesh position={[0, 2.45, 1.88]}>
          <boxGeometry args={[8.4, 0.5, 0.08]} />
          <meshBasicMaterial color="#ffcf9e" toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.65, 1.92]}>
          <boxGeometry args={[8.4, 0.12, 0.08]} />
          <meshBasicMaterial color="#67e8f9" toneMapped={false} />
        </mesh>
        {/* end airlock */}
        <mesh material={darkMetal} position={[5.3, 1.6, 0]} castShadow>
          <boxGeometry args={[1.4, 2.4, 1.8]} />
        </mesh>
        <mesh position={[5.3, 1.7, 0.95]}>
          <boxGeometry args={[0.8, 1.5, 0.06]} />
          <meshBasicMaterial color="#fbbf24" toneMapped={false} />
        </mesh>
      </group>

      {/* compute annex boxes */}
      {[
        { p: [3.5, 1.5, -6.5], s: [5.4, 2.6, 3.4] },
        { p: [-8.5, 1.1, -7.5], s: [4.2, 1.9, 3] },
        { p: [7.5, 0.9, -2.5], s: [3, 1.6, 2.4] },
      ].map((b, i) => (
        <group key={i} position={b.p} castShadow>
          <mesh material={hull}>
            <boxGeometry args={b.s} />
          </mesh>
          <mesh position={[0, b.s[1] / 2 + 0.04, 0]} material={darkMetal}>
            <boxGeometry args={[b.s[0] * 0.92, 0.12, b.s[2] * 0.92]} />
          </mesh>
          <mesh position={[0, 0.3, b.s[2] / 2 + 0.03]}>
            <boxGeometry args={[b.s[0] * 0.7, 0.16, 0.05]} />
            <meshBasicMaterial color="#67e8f9" toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* spherical fuel / coolant tanks with pipework */}
      {[[9.5, -6], [11.5, -4.2], [-7, -3]].map(([x, z], i) => (
        <group key={i} position={[x, 0.55, z]}>
          <mesh material={whitePaint} position={[0, 1.9, 0]} castShadow>
            <sphereGeometry args={[1.35, 24, 18]} />
          </mesh>
          {[0, 1, 2].map((k) => {
            const a = (k / 3) * Math.PI * 2 + 0.5
            return <Strut key={k} a={[Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05]} b={[0, 1.25, 0]} r={0.09} material={darkMetal} />
          })}
          <mesh material={darkMetal} position={[0, 3.35, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.5, 10]} />
          </mesh>
        </group>
      ))}
      <Strut a={[9.5, 3.6, -6]} b={[3.8, 2.6, -6.5]} r={0.11} material={darkMetal} />
      <Strut a={[11.2, 3.4, -4.4]} b={[9.8, 3.2, -5.8]} r={0.11} material={darkMetal} />

      {/* ---------- comms tower ---------- */}
      <group position={[-11, 0.55, -8]}>
        <Strut a={[-0.9, 0, -0.9]} b={[-0.22, 6.4, -0.22]} r={0.07} material={darkMetal} />
        <Strut a={[0.9, 0, -0.9]} b={[0.22, 6.4, -0.22]} r={0.07} material={darkMetal} />
        <Strut a={[-0.9, 0, 0.9]} b={[-0.22, 6.4, 0.22]} r={0.07} material={darkMetal} />
        <Strut a={[0.9, 0, 0.9]} b={[0.22, 6.4, 0.22]} r={0.07} material={darkMetal} />
        {[1.2, 2.6, 4, 5.2].map((y, i) => {
          const w = 0.95 - y * 0.09
          return (
            <mesh key={i} material={darkMetal} position={[0, y, 0]}>
              <boxGeometry args={[w * 2, 0.08, w * 2]} />
            </mesh>
          )
        })}
        <mesh material={darkMetal} position={[0, 7, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 1.4, 8]} />
        </mesh>
        <mesh position={[0, 7.85, 0]}>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshBasicMaterial color="#ff3355" toneMapped={false} />
        </mesh>
        <group ref={dishRef} position={[0, 6.1, 0]}>
          <mesh material={whitePaint} rotation={[0.9, 0, 0]}>
            <sphereGeometry args={[1.35, 24, 12, 0, Math.PI * 2, 0, 0.85]} />
          </mesh>
          <mesh material={darkMetal} position={[0, 0.45, 0.35]} rotation={[0.9, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 1, 6]} />
          </mesh>
        </group>
        <mesh position={[0, 5.4, 0.5]}>
          <boxGeometry args={[0.7, 0.08, 0.08]} />
          <meshBasicMaterial color="#67e8f9" toneMapped={false} />
        </mesh>
      </group>

      {/* ---------- landing pad on the wet plain ---------- */}
      <group position={[8.5, 0.62, 8.5]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[4.6, 4.9, 0.28, 36]} />
          <meshStandardMaterial color="#232c33" roughness={0.38} metalness={0.85} envMapIntensity={1.1} />
        </mesh>
        <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.4, 3.65, 48]} />
          <meshBasicMaterial color="#f59e0b" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <torusGeometry args={[1.1, 0.045, 8, 48]} />
          <meshBasicMaterial color="#67e8f9" toneMapped={false} />
        </mesh>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2 + 0.4
          return (
            <mesh key={i} position={[Math.cos(a) * 4.4, 0.25, Math.sin(a) * 4.4]}>
              <sphereGeometry args={[0.11, 10, 8]} />
              <meshBasicMaterial color="#34f5c5" toneMapped={false} />
            </mesh>
          )
        })}
      </group>

      {/* ---------- rover ---------- */}
      <group position={[-5.5, 0.55, 6.5]} rotation={[0, 0.7, 0]}>
        <mesh material={hull} position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[2.6, 0.75, 1.5]} />
        </mesh>
        <mesh material={darkMetal} position={[0.5, 1.75, 0]}>
          <boxGeometry args={[0.9, 0.55, 0.9]} />
        </mesh>
        <mesh position={[0.98, 1.8, 0]}>
          <boxGeometry args={[0.05, 0.16, 0.5]} />
          <meshBasicMaterial color="#67e8f9" toneMapped={false} />
        </mesh>
        {[-1, 0, 1].map((sx) =>
          [-1, 1].map((sz) => (
            <mesh key={`${sx}${sz}`} material={darkMetal} position={[sx * 1.05, 0.42, sz * 0.92]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.22, 18]} />
            </mesh>
          ))
        )}
        <Strut a={[-0.8, 1.3, 0]} b={[-1.4, 2.4, 0]} r={0.05} material={darkMetal} />
        <mesh material={whitePaint} position={[-1.45, 2.5, 0]}>
          <sphereGeometry args={[0.34, 16, 12, 0, Math.PI * 2, 0, 1.1]} />
        </mesh>
        <pointLight position={[0, 2.2, 2.5]} intensity={6} distance={9} color="#ffd9a0" />
      </group>

      {/* crates */}
      <instancedMesh ref={crateRef} args={[undefined, undefined, crates.length]} material={hull} castShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {/* floodlight poles + volumetric shafts */}
      {[
        { p: [4.5, 5.5], tilt: -0.5, mat: 0 },
        { p: [-8, 2.5], tilt: 0.45, mat: 1 },
      ].map((f, i) => (
        <group key={i} position={[f.p[0], 0.55, f.p[1]]}>
          <mesh material={darkMetal} position={[0, 2.6, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.13, 5.2, 10]} />
          </mesh>
          <mesh position={[0, 5.3, 0]}>
            <boxGeometry args={[0.7, 0.22, 0.3]} />
            <meshBasicMaterial color="#ffe9c4" toneMapped={false} />
          </mesh>
          <mesh position={[Math.sin(f.tilt) * -2.4, 2.9, 0]} rotation={[0, 0, f.tilt]} material={shaftMats[f.mat]}>
            <coneGeometry args={[2.1, 5.4, 24, 1, true]} />
          </mesh>
          <pointLight position={[0, 5.1, 0]} intensity={26} distance={20} decay={1.8} color="#ffd2a0" />
        </group>
      ))}

      {/* rain + splashes */}
      <lineSegments geometry={rain.geo} material={rain.mat} frustumCulled={false} position={[0, 0.5, 2]} />
      <instancedMesh ref={splashRef} args={[undefined, undefined, splashes.length]} frustumCulled={false}>
        <ringGeometry args={[0.72, 1, 20]} />
        <meshBasicMaterial color="#9fd8e8" transparent opacity={0.32} depthWrite={false} side={THREE.DoubleSide} />
      </instancedMesh>

      {/* layered volumetric fog sheets */}
      {fogSheets.map((s, i) => (
        <mesh key={i} position={[0, s.y, 0]} rotation={[-Math.PI / 2, 0, s.rot]} material={fogMats[i]}>
          <planeGeometry args={[s.size, s.size]} />
        </mesh>
      ))}
      {/* back wall of mist behind the base */}
      <mesh position={[0, 3.2, -16]} material={fogMats[1]}>
        <planeGeometry args={[56, 11]} />
      </mesh>
      {/* mid-ground volumetric banks the ground camera looks through */}
      <mesh position={[0, 2.4, 11]} material={fogMats[2]}>
        <planeGeometry args={[46, 6]} />
      </mesh>
      <mesh position={[-15, 2.2, 0]} rotation={[0, 0.85, 0]} material={fogMats[3]}>
        <planeGeometry args={[36, 5]} />
      </mesh>

      {/* rocky spires on the terrain rim */}
      {[[-16, -12, 5], [16, -14, 7], [19, 6, 4], [-19, 8, 6], [12, -20, 8]].map(([x, z, hgt], i) => (
        <mesh key={i} position={[x, hgt * 0.32, z]} material={darkMetal} castShadow>
          <coneGeometry args={[hgt * 0.3, hgt, 7]} />
        </mesh>
      ))}
    </group>
  )
}
