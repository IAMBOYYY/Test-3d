// Shared mutable scroll / pointer state — updated outside React's render
// cycle so the 3D rig can read it every frame without re-rendering the DOM.
export const scrollState = {
  target: 0, // raw page progress 0..1 (set by the DOM scroll listener)
  current: 0, // smoothed progress (driven by CameraRig)
  velocity: 0, // smoothed progress velocity, used for motion blur
  pointerX: 0, // -1..1
  pointerY: 0, // -1..1
}

/** Linearly interpolate numeric keyframes [{t, ...numbers}] at progress p. */
export function sampleStops(stops, p) {
  if (p <= stops[0].t) return { ...stops[0] }
  for (let i = 1; i < stops.length; i++) {
    if (p <= stops[i].t) {
      const a = stops[i - 1], b = stops[i]
      const f = (p - a.t) / Math.max(1e-6, b.t - a.t)
      const out = {}
      for (const k of Object.keys(b)) {
        if (k === 't') continue
        out[k] = a[k] + (b[k] - a[k]) * f
      }
      return out
    }
  }
  return { ...stops[stops.length - 1] }
}

export function bindScrollTracking(progressBarRef, chapterRef) {
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    scrollState.target = p
    if (progressBarRef?.current) {
      progressBarRef.current.style.transform = `scaleX(${p})`
    }
    if (chapterRef?.current) {
      const chapters = ['ORBIT', 'PLATFORM', 'SURFACE', 'CORE', 'SPECS', 'PLANS', 'EARTHRISE']
      const idx = Math.min(chapters.length - 1, Math.floor(p * chapters.length * 1.05))
      const label = `0${idx + 1} — ${chapters[idx]}`
      if (chapterRef.current.textContent !== label) chapterRef.current.textContent = label
    }
  }
  const onPointer = (e) => {
    scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1
    scrollState.pointerY = (e.clientY / window.innerHeight) * 2 - 1
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  window.addEventListener('pointermove', onPointer, { passive: true })
  return () => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    window.removeEventListener('pointermove', onPointer)
  }
}
