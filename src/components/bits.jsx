import { useEffect, useRef } from 'react'
import { motion, useInView, animate } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]

/**
 * MaskLine — a line of type rises from behind an overflow mask.
 * Children can be any ReactNode, so mixed-type lines
 * (Archivo caps + Instrument Serif italic) work.
 */
export function MaskLine({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-6% 0px' })
  return (
    <span ref={ref} className={`mask-line ${className}`}>
      <motion.span
        className="mask-line-inner"
        initial={{ y: '112%' }}
        animate={inView ? { y: '0%' } : {}}
        transition={{ duration: 0.95, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  )
}

/* Reveal — quiet fade + rise when a block enters the viewport. */
export function Reveal({ children, delay = 0, className = '', y = 18 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.85, delay, ease: EASE }}
    >
      {children}
    </motion.div>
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
