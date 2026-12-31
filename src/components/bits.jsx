import { useEffect, useRef } from 'react'
import { motion, useInView, useMotionValue, useSpring, animate } from 'framer-motion'

/* SplitText — words rise from an overflow mask with a stagger. */
export function SplitText({ text, className = '', delay = 0, wordClassName = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-8% 0px' })
  const words = text.split(' ')
  return (
    <span ref={ref} className={`split-text ${className}`} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} className="split-word" aria-hidden="true">
          <motion.span
            className={`split-word-inner ${wordClassName}`}
            initial={{ y: '115%', rotate: 4 }}
            animate={inView ? { y: '0%', rotate: 0 } : {}}
            transition={{ duration: 0.85, delay: delay + i * 0.055, ease: [0.22, 1, 0.36, 1] }}
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

/* ShinyText — animated light sweep across the glyphs. */
export function ShinyText({ children, className = '', speed = 3.2 }) {
  return (
    <span className={`shiny-text ${className}`} style={{ animationDuration: `${speed}s` }}>
      {children}
    </span>
  )
}

/* MagneticButton — element gravitates toward the cursor. */
export function Magnetic({ children, strength = 0.32, className = '' }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 180, damping: 14, mass: 0.25 })
  const sy = useSpring(y, { stiffness: 180, damping: 14, mass: 0.25 })
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const onLeave = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.div ref={ref} className={`magnetic ${className}`} style={{ x: sx, y: sy }} onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </motion.div>
  )
}

/* SpotlightCard — cursor-tracking radial highlight + border glow. */
export function SpotlightCard({ children, className = '', spotlightColor = 'rgba(103,232,249,0.14)' }) {
  const ref = useRef(null)
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`)
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <div
      ref={ref}
      className={`spotlight-card ${className}`}
      style={{ '--spotlight': spotlightColor }}
      onMouseMove={onMove}
    >
      <div className="spotlight-glow" aria-hidden="true" />
      {children}
    </div>
  )
}

/* CountUp — springs a number from 0 to `end` when scrolled into view. */
export function CountUp({ end, decimals = 0, prefix = '', suffix = '', duration = 2, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  useEffect(() => {
    if (!inView || !ref.current) return
    const controls = animate(0, end, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${prefix}${v.toFixed(decimals)}${suffix}`
      },
    })
    return () => controls.stop()
  }, [inView, end, decimals, prefix, suffix, duration])
  return (
    <span ref={ref} className={className}>
      {prefix}0{suffix}
    </span>
  )
}

/* TiltCard — pointer-driven 3D tilt with glare. */
export function TiltCard({ children, className = '', max = 7 }) {
  const ref = useRef(null)
  const rx = useSpring(useMotionValue(0), { stiffness: 160, damping: 18 })
  const ry = useSpring(useMotionValue(0), { stiffness: 160, damping: 18 })
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    ry.set(px * max * 2)
    rx.set(-py * max * 2)
    ref.current.style.setProperty('--mx', `${(px + 0.5) * 100}%`)
    ref.current.style.setProperty('--my', `${(py + 0.5) * 100}%`)
  }
  const onLeave = () => {
    rx.set(0)
    ry.set(0)
  }
  return (
    <motion.div
      ref={ref}
      className={`tilt-card ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {children}
      <div className="tilt-glare" aria-hidden="true" />
    </motion.div>
  )
}

/* Marquee — seamless infinite loop (scroll-velocity style strip). */
export function Marquee({ items, className = '', separator = '✦' }) {
  const row = (hidden) => (
    <div className="marquee-track" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span key={i} className="marquee-item">
          <span>{item}</span>
          <span className="marquee-sep">{separator}</span>
        </span>
      ))}
    </div>
  )
  return (
    <div className={`marquee ${className}`}>
      {row(false)}
      {row(true)}
    </div>
  )
}

/* Fade-up reveal wrapper. */
export function Reveal({ children, delay = 0, className = '', y = 28 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12% 0px' }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
