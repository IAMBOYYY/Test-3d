# AETHERFORGE® — AI Data Centres for Space

A cinematic, scroll-driven 3D website for a space AI-data-centre startup.
You scroll; the camera descends from an orbital compute ring, through
volumetric clouds, down to a rain-washed surface base, then inside the
compute core — before pulling back to an Earthrise finale.

Built with **React + Vite + Three.js (React Three Fiber)**, ready to deploy
on **Vercel** in one import.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build -> dist/
npm run preview   # preview the production build
```

## Deploy on Vercel

1. Push this repo to GitHub.
2. In [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Vercel auto-detects the included `vercel.json` (framework: Vite,
   build: `npm run build`, output: `dist/`). No environment variables needed.
4. Deploy — every push to the production branch ships automatically.

## What's inside (your feature list, implemented)

| Requested | Implementation |
|---|---|
| Detailed geometry | Orbital ring built from ~600 procedural parts: segmented pressure ring, module pods, truss spokes, radiator wings, docking cone, dishes, plumbing, plus **380 instanced hull greebles**. |
| PBR texture | Fully procedural canvas-generated PBR sets (diffuse / roughness / metalness / bump, perfectly registered) for hull armour — zero external assets. |
| Planar reflection | `MeshReflectorMaterial` flooded plain at the surface base **and** the polished core floor — true mirrored reflections with blur & distortion. |
| Emissive bloom | Post-processing Bloom (mipmap blur) over windows, radiator glow, beacons, LED rack faces and the reactor orb. |
| Volumetric fog | Exponential fog graded per chapter **plus** layered fbm fog sheets, vertical mist banks with distance-based near fade. |
| Colour grading + rain | Per-chapter animated colour grade (hue / saturation / brightness / contrast) and a custom shader-driven **rain system** (2,600 wind-slanted streaks + expanding splash rings). |
| Erosion noise | Terrain heightfield generated with **hydraulic droplet erosion** — 24,000 simulated droplets carve sediment channels into fbm ridged noise. |
| Wave shader | Custom GLSL photovoltaic "wave skin": travelling cyan/violet energy waves sweep the solar panels. |
| Atmospheric scattering | Dual-shell Rayleigh-style fresnel atmosphere around a procedural Earth (continents, oceans, polar caps, cloud layer). |
| Volumetric clouds | Billboard cloud sea below the station, two cloud transit tunnels the camera flies through, ground-mist banks, and a full planet cloud shell. |
| Motion blur + colour grading | Custom **radial motion-blur effect pass** driven live by smoothed scroll velocity, ACES tone mapping, chromatic aberration, film grain, vignette. |

### UI layer (React Bits–style components, hand-built)

`SplitText`, `ShinyText`, `Magnetic` buttons, `SpotlightCard`,
`CountUp`, `TiltCard`, infinite `Marquee`, scroll progress bar and a
live telemetry card — all in `src/components/bits.jsx`.

### Copy notes

- The stack nods to **Unsloth** (on-orbit LoRA fine-tuning at 2.4×) as requested.
- Brand name **AETHERFORGE** is a placeholder concept — rename in
  `index.html` (title), `src/App.jsx` (logo/footer) and `README.md`.

## Project structure

```
src/
  App.jsx                  DOM chapters, nav, loader, Canvas host
  index.css                design system
  store.js                 shared scroll/pointer state (no re-renders)
  lib/
    noise.js               seeded value-noise / fbm
    textures.js            procedural PBR, Earth, erosion heightfield
    shaders.js             atmosphere, solar wave, fog sheets, shafts, rain, motion blur
  components/
    bits.jsx               React Bits–style UI primitives
    three/
      Scene.jsx            lights, environment, assembly
      Planet.jsx           Earth + atmospheric scattering shells
      Station.jsx          orbital ring, solar wings (wave shader), asteroids
      Surface.jsx          eroded terrain, base, planar-reflection plain, rain
      Core.jsx             rack corridor, reactor orb, reflective floor
      VolumetricClouds.jsx cloud sea + transit tunnels + mist banks
      CameraRig.jsx        scroll-path camera, fog & light grading
      Effects.jsx          bloom, motion blur, colour grade chain
```

## Performance notes

- Procedural generation = no texture/model downloads; works fully offline.
- Mobile profiles automatically reduce rain/spark/cloud counts, reflector
  resolution, pixel ratio and disable shadow maps.
- The heavy terrain/Earth generation runs once at load behind the loader.

## Customising

- **Camera path**: edit `KEYS` in `src/components/three/CameraRig.jsx`.
- **Colour grades**: edit `GRADE_KEYS` in `src/components/three/Effects.jsx`.
- **Fog moods**: edit `FOG_KEYS` in `CameraRig.jsx`.
- **Brand/copy**: sections live in `src/App.jsx`.
