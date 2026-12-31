import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { makePbrPanelTextures, makeServerFaceTexture } from '../../lib/textures.js'
import { shaftVert, shaftFrag, fogSheetVert, fogSheetFrag } from '../../lib/shaders.js'
import { mulberry32 } from '../../lib/noise.js'

export const CORE_POS = [170, 0, -170]
const IS_SMALL = typeof window !== 'undefined' && window.innerWidth < 760

/**
 * The compute core: a cathedral of server racks around a levitating
 * reactor orb. Planar-reflective floor, instanced racks with a
 * procedural LED-face texture, gyroscopic rings, volumetric light
 * shafts and drifting coolant mist.
 */
export function Core() {
  const isSmall = IS_SMALL
  const ring1 = useRef()
  const ring2 = useRef()
  const orb = useRef()
  const orbGlow = useRef()
  const sparksRef = useRef()
  const rackFaceRef = useRef()
  const rackBodyRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const pbr = useMemo(() => makePbrPanelTextures(2024), [])
  const wallMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      map: pbr.map, roughnessMap: pbr.roughnessMap, metalnessMap: pbr.metalnessMap,
      bumpMap: pbr.bumpMap, bumpScale: 0.4, color: new THREE.Color('#8d9aa6'),
      metalness: 0.85, roughness: 1, envMapIntensity: 0.55,
    })
    ;[m.map, m.roughnessMap, m.metalnessMap, m.bumpMap].forEach((t) => t.repeat.set(6, 2))
    return m
  }, [pbr])
  const darkMetal = useMemo(() => new THREE.MeshStandardMaterial({ color: '#232b33', roughness: 0.45, metalness: 0.92, envMapIntensity: 0.8 }), [])
  const rackBodyMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#131a21', roughness: 0.55, metalness: 0.85, envMapIntensity: 0.7 }), [])
  const faceTex = useMemo(makeServerFaceTexture, [])
  const faceMat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ map: faceTex })
    m.color.setRGB(1.7, 1.7, 1.8)
    return m
  }, [faceTex])

  const shaftMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: shaftVert,
        fragmentShader: shaftFrag,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color('#67e8f9') },
          uIntensity: { value: 0.34 },
        },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      }),
    []
  )
  const mistMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: fogSheetVert,
        fragmentShader: fogSheetFrag,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color('#5f7f96') },
          uOpacity: { value: 0.16 },
          uScale: { value: 2.2 },
          uThreshold: { value: 0.34 },
          uDrift: { value: new THREE.Vector2(0.012, 0.005) },
        },
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
      }),
    []
  )

  /* Rack layout: two long rows flanking the central aisle. */
  const racks = useMemo(() => {
    const rng = mulberry32(2026)
    const arr = []
    const rows = isSmall ? 10 : 13
    for (let i = 0; i < rows; i++) {
      const z = 12 - i * 1.85
      for (const side of [-1, 1]) {
        if (rng() < 0.06) continue // occasional service gap
        arr.push({ x: side * 4.6, z, side, jitter: (rng() - 0.5) * 0.06 })
      }
    }
    // far-end arc of racks facing the reactor
    for (let i = 0; i < 7; i++) {
      const a = (i / 6 - 0.5) * 1.9
      arr.push({ x: Math.sin(a) * 8.5, z: -13.5 - Math.cos(a) * 2.2, side: 0, rotY: a + Math.PI, jitter: 0 })
    }
    return arr
  }, [isSmall])

  /* Rising coolant sparks around the orb. */
  const sparks = useMemo(() => {
    const COUNT = isSmall ? 160 : 340
    const rng = mulberry32(4711)
    const pos = new Float32Array(COUNT * 3)
    const seed = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      const a = rng() * Math.PI * 2
      const r = 0.6 + rng() * 2.6
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = rng() * 6
      pos[i * 3 + 2] = Math.sin(a) * r
      seed[i] = rng()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const mat = new THREE.PointsMaterial({
      color: '#7dd7f8', size: 0.07, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    })
    return { geo, mat, COUNT }
  }, [isSmall])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    shaftMat.uniforms.uTime.value = t
    mistMat.uniforms.uTime.value = t
    if (ring1.current) { ring1.current.rotation.set(t * 0.42, t * 0.3, 0.2) }
    if (ring2.current) { ring2.current.rotation.set(-0.4, t * -0.34, t * 0.28) }
    if (orb.current) {
      const s = 1 + Math.sin(t * 2.1) * 0.045
      orb.current.scale.setScalar(s)
      orb.current.position.y = 3.5 + Math.sin(t * 0.8) * 0.12
    }
    if (orbGlow.current) {
      const s = 1.5 + Math.sin(t * 2.1 + 0.6) * 0.12
      orbGlow.current.scale.setScalar(s)
    }
    if (sparksRef.current) {
      sparksRef.current.rotation.y = t * 0.08
      const p = sparks.geo.attributes.position
      for (let i = 0; i < sparks.COUNT; i++) {
        const ph = (t * (0.12 + sparks.geo.attributes.aSeed.getX(i) * 0.15) + sparks.geo.attributes.aSeed.getX(i) * 7) % 1
        p.setY(i, ph * 6.4)
      }
      p.needsUpdate = true
    }
    // instance the racks once
    if (rackBodyRef.current && !rackBodyRef.current.userData.done) {
      rackBodyRef.current.userData.done = true
      racks.forEach((r, i) => {
        dummy.position.set(r.x, 1.55, r.z)
        dummy.rotation.set(0, r.side === 0 ? r.rotY : Math.PI / 2 + r.jitter, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        rackBodyRef.current.setMatrixAt(i, dummy.matrix)
        // Face plane normal must point into the aisle / toward the orb.
        const faceRot = r.side === 0 ? Math.PI - r.rotY : -r.side * (Math.PI / 2)
        dummy.rotation.set(0, faceRot, 0)
        dummy.position.x += Math.sin(faceRot) * 0.49
        dummy.position.z += Math.cos(faceRot) * 0.49
        dummy.updateMatrix()
        rackFaceRef.current.setMatrixAt(i, dummy.matrix)
      })
      rackBodyRef.current.instanceMatrix.needsUpdate = true
      rackFaceRef.current.instanceMatrix.needsUpdate = true
    }
  })

  const W = 15, H = 7.5, L = 36 // room width / height / length (local, front wall at z=+L/2)

  return (
    <group position={CORE_POS}>
      {/* floor — planar reflection of racks & reactor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, L]} />
        <MeshReflectorMaterial
          blur={[300, 70]}
          resolution={isSmall ? 256 : 1024}
          mixBlur={0.9}
          mixStrength={9}
          roughness={0.85}
          depthScale={1.2}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0a0e13"
          metalness={0.65}
          mirror={0.8}
        />
      </mesh>
      {/* aisle guide strips */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.9, 0.03, 0]}>
          <boxGeometry args={[0.12, 0.03, L - 3]} />
          <meshBasicMaterial color="#22d3ee" toneMapped={false} />
        </mesh>
      ))}

      {/* walls / ceiling */}
      <mesh material={wallMat} position={[-W / 2, H / 2, 0]} receiveShadow>
        <boxGeometry args={[0.4, H, L]} />
      </mesh>
      <mesh material={wallMat} position={[W / 2, H / 2, 0]} receiveShadow>
        <boxGeometry args={[0.4, H, L]} />
      </mesh>
      <mesh material={wallMat} position={[0, H, 0]}>
        <boxGeometry args={[W, 0.4, L]} />
      </mesh>
      <mesh material={wallMat} position={[0, H / 2, -L / 2]}>
        <boxGeometry args={[W, H, 0.4]} />
      </mesh>
      {/* front wall with entrance aperture (camera flies through) */}
      <mesh material={wallMat} position={[-4.9, H / 2, L / 2]}>
        <boxGeometry args={[W / 2 - 2.1, H, 0.4]} />
      </mesh>
      <mesh material={wallMat} position={[4.9, H / 2, L / 2]}>
        <boxGeometry args={[W / 2 - 2.1, H, 0.4]} />
      </mesh>
      <mesh material={wallMat} position={[0, 6.35, L / 2]}>
        <boxGeometry args={[4.6, 2.3, 0.4]} />
      </mesh>
      {/* door frame glow — exterior face for the approach, interior face for the retreat */}
      <mesh position={[0, 5.25, L / 2 + 0.26]}>
        <boxGeometry args={[4.4, 0.1, 0.12]} />
        <meshBasicMaterial color="#f59e0b" toneMapped={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 2.2, 2.6, L / 2 + 0.26]}>
          <boxGeometry args={[0.1, 5.2, 0.12]} />
          <meshBasicMaterial color="#f59e0b" toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 5.25, L / 2 - 0.26]}>
        <boxGeometry args={[4.4, 0.1, 0.12]} />
        <meshBasicMaterial color="#f59e0b" toneMapped={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 2.2, 2.6, L / 2 - 0.26]}>
          <boxGeometry args={[0.1, 5.2, 0.12]} />
          <meshBasicMaterial color="#f59e0b" toneMapped={false} />
        </mesh>
      ))}

      {/* ceiling beams + light strips */}
      {Array.from({ length: 10 }, (_, i) => -L / 2 + 3 + i * 3.6).map((z, i) => (
        <mesh key={i} material={darkMetal} position={[0, H - 0.45, z]}>
          <boxGeometry args={[W - 1, 0.5, 0.55]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 3.4, H - 0.28, 0]}>
          <boxGeometry args={[0.22, 0.08, L - 4]} />
          <meshBasicMaterial color="#bfe9ff" toneMapped={false} />
        </mesh>
      ))}
      {/* wall columns with vertical light seams */}
      {Array.from({ length: 9 }, (_, i) => -L / 2 + 4 + i * 4.2).map((z, i) => (
        <group key={i}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * (W / 2 - 0.45), 0, z]}>
              <mesh material={wallMat} position={[0, H / 2, 0]}>
                <boxGeometry args={[0.7, H, 0.9]} />
              </mesh>
              <mesh position={[-s * 0.37, H / 2, 0]}>
                <boxGeometry args={[0.05, H - 1.2, 0.12]} />
                <meshBasicMaterial color={i % 3 ? '#22d3ee' : '#f59e0b'} toneMapped={false} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* ceiling coolant pipes */}
      {[-1.2, 1.2].map((x, i) => (
        <mesh key={i} material={darkMetal} position={[x, H - 0.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, L - 4, 12]} />
        </mesh>
      ))}

      {/* server racks (instanced bodies + LED faces) */}
      <instancedMesh ref={rackBodyRef} args={[undefined, undefined, racks.length]} material={rackBodyMat} frustumCulled={false}>
        <boxGeometry args={[0.95, 3.1, 1.55]} />
      </instancedMesh>
      <instancedMesh ref={rackFaceRef} args={[undefined, undefined, racks.length]} material={faceMat} frustumCulled={false}>
        <planeGeometry args={[0.86, 2.95]} />
      </instancedMesh>

      {/* ---------- reactor orb ---------- */}
      <group position={[0, 0, -13.5]}>
        {/* pedestal emitter */}
        <mesh material={darkMetal} position={[0, 1.1, 0]}>
          <cylinderGeometry args={[1.5, 2.1, 2.2, 8]} />
        </mesh>
        <mesh position={[0, 2.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.25, 0.09, 10, 40]} />
          <meshBasicMaterial color="#22d3ee" toneMapped={false} />
        </mesh>
        <mesh ref={orb} position={[0, 3.5, 0]}>
          <sphereGeometry args={[0.95, 40, 28]} />
          <meshBasicMaterial color="#a5f3fc" toneMapped={false} />
        </mesh>
        <mesh ref={orbGlow} position={[0, 3.5, 0]}>
          <sphereGeometry args={[0.95, 32, 22]} />
          <meshBasicMaterial color="#0ea5e9" transparent opacity={0.32} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <mesh ref={ring2} position={[0, 3.5, 0]}>
          <torusGeometry args={[2.25, 0.055, 10, 64]} />
          <meshBasicMaterial color="#e879f9" toneMapped={false} />
        </mesh>
      </group>
      <group position={[0, 3.5, -13.5]}>
        <mesh ref={ring1}>
          <torusGeometry args={[1.85, 0.07, 10, 64]} />
          <meshBasicMaterial color="#67e8f9" toneMapped={false} />
        </mesh>
      </group>

      <points ref={sparksRef} geometry={sparks.geo} material={sparks.mat} position={[0, 0.4, -13.5]} frustumCulled={false} />

      {/* volumetric shaft from ceiling vent onto the orb */}
      <mesh position={[0, 5.3, -13.5]} rotation={[Math.PI, 0, 0]} material={shaftMat}>
        <coneGeometry args={[2.4, 4.4, 28, 1, true]} />
      </mesh>
      {/* coolant mist banks — vertical fbm sheets the camera drifts through */}
      {[-2, -7.5, -12].map((z, i) => (
        <mesh key={i} position={[0, 1.7, z]} material={mistMat}>
          <planeGeometry args={[13.5, 3.2]} />
        </mesh>
      ))}

      {/* lights */}
      <pointLight position={[0, 3.6, -13.5]} intensity={60} distance={26} decay={1.7} color="#38bdf8" />
      <pointLight position={[0, 4.5, -4]} intensity={18} distance={18} decay={1.8} color="#7dd3fc" />
      <pointLight position={[0, 3, 12]} intensity={10} distance={15} decay={1.8} color="#fbbf24" />
    </group>
  )
}
