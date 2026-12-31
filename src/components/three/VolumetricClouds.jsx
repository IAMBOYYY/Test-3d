import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { makePuffTexture } from '../../lib/textures.js'
import { mulberry32 } from '../../lib/noise.js'

const IS_SMALL = typeof window !== 'undefined' && window.innerWidth < 760

/**
 * Billboard volumetric cloud clusters: an orbital cloud sea below
 * the station, two transit tunnels the camera dives through between
 * chapters, and low ground-mist banks around the surface base.
 * Layered over the planet's own cloud shell, these sell volume.
 */
function Cluster({ seed, count, generator, tint = '#bcd6e8', opacity = 0.16, scale = [16, 26] }) {
  const tex = useMemo(makePuffTexture, [])
  const puffs = useMemo(() => {
    const rng = mulberry32(seed)
    return Array.from({ length: count }, () => generator(rng))
  }, [seed, count, generator])
  return (
    <group>
      {puffs.map((p, i) => (
        <sprite key={i} position={p.pos} scale={[p.s * 1.55, p.s, 1]}>
          <spriteMaterial attach="material" map={tex} transparent depthWrite={false} opacity={p.o} color={tint} />
        </sprite>
      ))}
    </group>
  )
}

export function VolumetricClouds() {
  const sea = useRef()
  const tunnel1 = useRef()
  const tunnel2 = useRef()
  const isSmall = IS_SMALL
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (sea.current) sea.current.rotation.y = t * 0.0045
    if (tunnel1.current) tunnel1.current.rotation.y = Math.sin(t * 0.05) * 0.06
    if (tunnel2.current) tunnel2.current.rotation.y = Math.cos(t * 0.045) * 0.06
  })

  return (
    <group>
      {/* cloud sea far below the orbital ring */}
      <group ref={sea} position={[0, -13, -30]}>
        <Cluster
          seed={11}
          count={isSmall ? 26 : 44}
          tint="#a9c6de"
          opacity={0.2}
          generator={(rng) => {
            const a = rng() * Math.PI * 2
            const r = 14 + rng() * 52
            return { pos: [Math.cos(a) * r, (rng() - 0.5) * 4, Math.sin(a) * r * 0.8], s: 13 + rng() * 17, o: 0.1 + rng() * 0.13 }
          }}
        />
      </group>

      {/* transit tunnel: station -> surface */}
      <group ref={tunnel1} position={[40, 11, -36]}>
        <Cluster
          seed={23}
          count={isSmall ? 18 : 30}
          tint="#9fc0d8"
          opacity={0.22}
          generator={(rng) => {
            const a = rng() * Math.PI * 2
            const r = 7 + rng() * 13
            return {
              pos: [Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.55 + (rng() - 0.5) * 5, (rng() - 0.5) * 26],
              s: 10 + rng() * 13, o: 0.12 + rng() * 0.15,
            }
          }}
        />
      </group>

      {/* transit tunnel: surface -> core */}
      <group ref={tunnel2} position={[128, 12, -114]}>
        <Cluster
          seed={37}
          count={isSmall ? 18 : 30}
          tint="#a8bdd4"
          opacity={0.22}
          generator={(rng) => {
            const a = rng() * Math.PI * 2
            const r = 7 + rng() * 14
            return {
              pos: [Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.55 + (rng() - 0.5) * 5, (rng() - 0.5) * 28],
              s: 10 + rng() * 14, o: 0.12 + rng() * 0.15,
            }
          }}
        />
      </group>

      {/* ascent bank near the finale flight path */}
      <Cluster
        seed={53}
        count={isSmall ? 14 : 24}
        tint="#b6cfE6"
        opacity={0.2}
        generator={(rng) => ({
          pos: [95 + (rng() - 0.5) * 55, 26 + (rng() - 0.5) * 12, -55 + (rng() - 0.5) * 55],
          s: 14 + rng() * 16, o: 0.1 + rng() * 0.13,
        })}
      />

      {/* ground mist banks around the surface base */}
      <Cluster
        seed={67}
        count={isSmall ? 14 : 22}
        tint="#8fb2bd"
        opacity={0.13}
        generator={(rng) => ({
          pos: [85 + (rng() - 0.5) * 44, 1.4 + rng() * 2.4, -75 + (rng() - 0.5) * 34],
          s: 8 + rng() * 9, o: 0.07 + rng() * 0.09,
        })}
      />
    </group>
  )
}
