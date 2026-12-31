import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Lenis from 'lenis'
import { ArrowUpRight, ArrowDown } from 'lucide-react'
import { Scene } from './components/three/Scene.jsx'
import { MaskLine, Reveal, CountUp } from './components/bits.jsx'
import { bindScrollTracking } from './store.js'

const IS_SMALL = typeof window !== 'undefined' && window.innerWidth < 760

function Loader({ done }) {
  return (
    <div className={`loader ${done ? 'loader-done' : ''}`} aria-hidden={done}>
      <div className="loader-word">Aetherforge®</div>
      <div className="loader-bar"><span /></div>
      <div className="loader-status">Loading orbit — 550 km</div>
    </div>
  )
}

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const progressRef = useRef(null)
  const chapterRef = useRef(null) // legacy hook kept for the scroll tracker; element optional

  useEffect(() => bindScrollTracking(progressRef, chapterRef), [])

  // Let the loader paint before heavy procedural generation blocks the main thread.
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 90)
    return () => clearTimeout(id)
  }, [])

  // Lenis inertia scrolling (from the downloaded lenis repo) + smooth anchors.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    let rafId
    const loop = (time) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]')
      if (!a) return
      const hash = a.getAttribute('href')
      if (hash === '#top' || hash === '#') {
        e.preventDefault()
        lenis.scrollTo(0, { duration: 1.4 })
      } else {
        const el = document.querySelector(hash)
        if (el) {
          e.preventDefault()
          lenis.scrollTo(el, { duration: 1.4 })
        }
      }
    }
    document.addEventListener('click', onClick)
    return () => {
      cancelAnimationFrame(rafId)
      document.removeEventListener('click', onClick)
      lenis.destroy()
    }
  }, [])

  const onSubmit = (e) => {
    e.preventDefault()
    if (email.trim()) setSent(true)
  }

  return (
    <>
      <Loader done={loaded} />
      <div className="scroll-progress" ref={progressRef} />

      <div className="webgl-wrap">
        {mounted && (
          <Canvas
            shadows="soft"
            dpr={[1, IS_SMALL ? 1.3 : 1.75]}
            camera={{ position: [21, 7.5, 28], fov: 55, near: 0.1, far: 1400 }}
            gl={{ antialias: false, powerPreference: 'high-performance' }}
            onCreated={(state) => {
              state.gl.domElement.style.touchAction = 'auto'
              setTimeout(() => setLoaded(true), 500)
            }}
          >
            <Suspense fallback={null}>
              <Scene />
            </Suspense>
          </Canvas>
        )}
      </div>

      <header className="nav">
        <a className="brand" href="#top" aria-label="AetherForge — home">
          <span className="brand-name">Aetherforge<sup>®</sup></span>
          <span className="brand-sub">Orbital compute systems</span>
        </a>
        <nav className="nav-links" aria-label="Primary">
          <a href="#platform">Platform</a>
          <a href="#surface">Surface</a>
          <a href="#core">Core</a>
          <a href="#specs">Specification</a>
          <a href="#plans">Deployment</a>
        </nav>
        <a className="nav-cta" href="#contact">Book a briefing <ArrowUpRight size={13} /></a>
      </header>

      <main className="page" id="top">
        {/* ---------------- HERO ---------------- */}
        <section className="chapter hero">
          <div className="hero-top">
            <span>Orbital compute infrastructure</span>
            <span className="hide-sm">26.9° N — 550 km altitude</span>
            <span>Est. 2026</span>
          </div>

          <div>
            <h1 className="hero-title">
              <MaskLine>Compute</MaskLine>
              <MaskLine delay={0.14}>
                <em>beyond</em> Earth
              </MaskLine>
            </h1>

            <div className="hero-row">
              <Reveal delay={0.3}>
                <div className="hero-ctas">
                  <a className="btn btn-light" href="#contact">Book a briefing <ArrowUpRight size={14} /></a>
                  <a className="tlink" href="#platform">Begin descent <ArrowDown size={13} /></a>
                </div>
              </Reveal>
              <Reveal delay={0.42}>
                <p className="hero-copy">
                  We build <strong>AI data centres in orbit</strong> — megawatt-scale compute cooled by deep space,
                  hardened against radiation, and connected to Earth in under 40 milliseconds. Scroll down; the
                  camera does the rest.
                </p>
              </Reveal>
            </div>

            <div className="stats-row">
              <div className="stat"><b><CountUp end={2.4} decimals={1} suffix=" EFLOPS" /></b><span>Orbital compute capacity</span></div>
              <div className="stat"><b><CountUp end={99.99} decimals={2} suffix="%" /></b><span>Uptime, by design</span></div>
              <div className="stat"><b><CountUp end={270} prefix="−" suffix="°C" /></b><span>Passive radiative sink</span></div>
              <div className="stat"><b><CountUp end={38} prefix="<" suffix=" ms" /></b><span>Earth uplink latency</span></div>
            </div>
          </div>
        </section>

        {/* ---------------- INDEX STRIP ---------------- */}
        <nav className="index-strip" aria-label="Contents">
          <a href="#platform"><span>01</span> Platform</a>
          <a href="#surface"><span>02</span> Surface</a>
          <a href="#core"><span>03</span> Core</a>
          <a href="#specs"><span>04</span> Specification</a>
          <a href="#plans"><span>05</span> Deployment</a>
          <a href="#contact"><span>06</span> Contact</a>
        </nav>

        {/* ---------------- 01 PLATFORM ---------------- */}
        <section className="chapter" id="platform">
          <div className="chapter-inner flex-right">
            <Reveal className="panel panel-paper">
              <p className="eyebrow">01 — Platform</p>
              <h2 className="h2">
                <MaskLine>A data centre</MaskLine>
                <MaskLine delay={0.1}>that <em>never lands.</em></MaskLine>
              </h2>
              <p className="body">
                The ring carries <strong>128 accelerator racks</strong> around a pressure-stabilised hub, wrapped
                in a photovoltaic skin. Heat leaves through radiator panels into deep space — no water, no chillers,
                no fans fighting gravity. Every panel of the hull is modelled and lit as real composite armour.
              </p>
              <div className="rows">
                <div className="row-item"><span className="row-n">01</span><div><h3>Orbital compute ring</h3><p>A rotating ring with autonomous docking and servicing arms. No crew required for a ten-year design life.</p></div></div>
                <div className="row-item"><span className="row-n">02</span><div><h3>Radiator skin</h3><p>Waste heat is rejected through emissive radiator wings — an orange signature visible from orbit.</p></div></div>
                <div className="row-item"><span className="row-n">03</span><div><h3>Photovoltaic wave skin</h3><p>Triple-junction cells under a live wave shader. Power is harvested, routed and visualised in real time.</p></div></div>
                <div className="row-item"><span className="row-n">04</span><div><h3>Docking &amp; service port</h3><p>Robotic tugs swap compute sleds like magazines. Upgrade a node without deorbiting the ring.</p></div></div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------- 02 SURFACE ---------------- */}
        <section className="chapter" id="surface">
          <div className="chapter-inner flex-left">
            <Reveal className="panel panel-paper">
              <p className="eyebrow">02 — Surface proving field</p>
              <h2 className="h2">
                <MaskLine>Proven where</MaskLine>
                <MaskLine delay={0.1}>the <em>weather bites.</em></MaskLine>
              </h2>
              <p className="body">
                Space hardware should earn its flight. Every design is certified at our flooded proving field —
                terrain carved by <strong>24,000 simulated erosion droplets</strong>, then rained on while wetlands
                mirror the floodlights in true planar reflection.
              </p>
              <div className="rows">
                <div className="row-item"><span className="row-n">01</span><div><h3>Storm-cell certification</h3><p>2,600 shader-driven rain streaks per test cell. Seals, connectors and optics must survive — then they fly.</p></div></div>
                <div className="row-item"><span className="row-n">02</span><div><h3>Erosion-scanned terrain</h3><p>Hydraulic droplet simulation carves sediment channels before a single foundation is poured at any site.</p></div></div>
                <div className="row-item"><span className="row-n">03</span><div><h3>Volumetric operations</h3><p>Layered fog sheets and light-shaft cones stand in for lunar dust and martian haze during rehearsals.</p></div></div>
              </div>
              <div className="paper-stats">
                <div><b><CountUp end={24000} duration={2.4} /></b><span>Erosion droplets simulated</span></div>
                <div><b><CountUp end={300} suffix=" mm/h" /></b><span>Certification storm</span></div>
                <div><b><CountUp end={14} suffix="" /></b><span>Surface sites surveyed</span></div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------- 03 CORE ---------------- */}
        <section className="chapter" id="core">
          <div className="chapter-inner flex-right">
            <Reveal className="panel panel-dark">
              <p className="eyebrow">03 — Inside</p>
              <h2 className="h2">
                <MaskLine>The machine</MaskLine>
                <MaskLine delay={0.1}><em>mind.</em></MaskLine>
              </h2>
              <p className="body">
                Through the airlock: rows of racks reflected in a polished cold-plate floor, coolant mist at ankle
                height, and the reactor orb levitating in gyroscopic rings at the end of the aisle. Workloads are
                fine-tuned with <strong>Unsloth kernels</strong> — <span className="accent">2.4× faster LoRA iteration</span> on
                radiation-tolerant accelerators, measured in orbit.
              </p>
              <div className="kv-list">
                <div className="kv-row"><span>Accelerator racks</span><b>128</b></div>
                <div className="kv-row"><span>Optical interconnect</span><b>400 Gb/s</b></div>
                <div className="kv-row"><span>Power usage effectiveness</span><b>1.08 PUE</b></div>
                <div className="kv-row"><span>Compute utilisation</span><b>94%</b></div>
                <div className="kv-row"><span>Thermal safety margin</span><b>71%</b></div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------- 04 SPECIFICATION ---------------- */}
        <section className="chapter chapter-paper" id="specs">
          <div className="chapter-inner">
            <div className="section-head">
              <p className="eyebrow">04 — Specification</p>
              <h2 className="h2">
                <MaskLine>Ring-class <em>datasheet.</em></MaskLine>
              </h2>
            </div>
            <Reveal>
              <dl className="spec-table">
                <div className="spec-row"><span className="spec-n">A</span><dt>Compute</dt><dd><strong>2.4 EFLOPS</strong> across 128 radiation-tolerant accelerator racks, hot-swappable in orbit without deorbited downtime.</dd></div>
                <div className="spec-row"><span className="spec-n">B</span><dt>Power</dt><dd><strong>8.4 MW</strong> from the photovoltaic wave skin — sized so eclipse batteries are a landing reserve, not a way of life.</dd></div>
                <div className="spec-row"><span className="spec-n">C</span><dt>Cooling</dt><dd>Passive radiative rejection to a <strong>−270 °C</strong> deep-space sink. Zero water. Zero compressors. Zero moving parts.</dd></div>
                <div className="spec-row"><span className="spec-n">D</span><dt>Shielding</dt><dd>40 mm composite water-wall armour, rated for a <strong>ten-year</strong> cosmic-ray and micrometeorite flux.</dd></div>
                <div className="spec-row"><span className="spec-n">E</span><dt>Uplink</dt><dd><strong>400 Gb/s</strong> optical mesh to Earth in under 40 ms, with a laser fallback that works through storm cloud.</dd></div>
                <div className="spec-row"><span className="spec-n">F</span><dt>Autonomy</dt><dd>Unsloth-optimised fine-tuning runs on-orbit — models improve <strong>2.4× faster</strong> without touching Earth.</dd></div>
              </dl>
            </Reveal>
          </div>
        </section>

        {/* ---------------- 05 DEPLOYMENT ---------------- */}
        <section className="chapter chapter-paper plans-section" id="plans">
          <div className="chapter-inner">
            <div className="section-head">
              <p className="eyebrow">05 — Deployment</p>
              <h2 className="h2">
                <MaskLine>Pick your <em>orbit.</em></MaskLine>
              </h2>
            </div>
            <Reveal>
              <div className="plans-grid">
                <article className="plan">
                  <p className="plan-tag">LEO-1 — The Ring</p>
                  <h3 className="plan-name">Orbital Ring</h3>
                  <div className="plan-price">$4.8M<span>/ month</span></div>
                  <p className="plan-desc">Your training cluster on our ring at 550 km — teleported capacity, Earth-close latency.</p>
                  <ul>
                    <li>32 accelerator racks reserved</li>
                    <li>2.1 MW photovoltaic allocation</li>
                    <li>38 ms Earth optical uplink</li>
                    <li>Quarterly sled upgrades</li>
                  </ul>
                  <a className="btn btn-outline-dark" href="#contact">Reserve LEO-1</a>
                </article>

                <article className="plan plan--dark">
                  <span className="plan-badge">Most deployed</span>
                  <p className="plan-tag">Lunar South Pole</p>
                  <h3 className="plan-name">Surface Node</h3>
                  <div className="plan-price">$18M<span>/ month</span></div>
                  <p className="plan-desc">Regolith-shielded vaults in permanently shadowed craters, cooled by the coldest geology available.</p>
                  <ul>
                    <li>Full 128-rack vault</li>
                    <li>Regolith radiation shielding</li>
                    <li>Unsloth on-orbit fine-tuning included</li>
                    <li>Annual robotic service mission</li>
                  </ul>
                  <a className="btn btn-outline-light" href="#contact">Deploy a node</a>
                </article>

                <article className="plan">
                  <p className="plan-tag">Cis-Lunar Gateway</p>
                  <h3 className="plan-name">Deep Space</h3>
                  <div className="plan-price">Custom<span>/ mission</span></div>
                  <p className="plan-desc">Sovereign compute beyond low Earth orbit for lunar programs and deep-space networks.</p>
                  <ul>
                    <li>Dedicated gateway station</li>
                    <li>Delay-tolerant autonomy stack</li>
                    <li>Science payload co-hosting</li>
                    <li>Dedicated mission-control channel</li>
                  </ul>
                  <a className="btn btn-outline-dark" href="#contact">Talk to mission design</a>
                </article>
              </div>
            </Reveal>

            <div className="partners">
              <span className="partners-label">In orbit with</span>
              <span>Helios Labs</span><span>Vanta Aerospace</span><span>Polaris Systems</span>
              <span>Unsloth</span><span>Northstar Grid</span><span>Khyber Semiconductor</span>
            </div>
          </div>
        </section>

        {/* ---------------- 06 CONTACT ---------------- */}
        <section className="chapter" id="contact">
          <div className="chapter-inner">
            <p className="eyebrow">06 — Earthrise</p>
            <h2 className="h2 finale-title">
              <MaskLine>Build where</MaskLine>
              <MaskLine delay={0.12}><em>physics</em> is free.</MaskLine>
            </h2>
            <Reveal delay={0.15}>
              <div className="finale-row">
                <p className="body body-light">
                  Cooling that costs nothing. Power that rarely sets. Radiation handled as a design
                  constraint, not a surprise. Tell mission control where your models need to live —
                  we reply within one Earth day.
                </p>
                {sent ? (
                  <div className="form-success" role="status"><span className="sq" /> Briefing requested — transmission confirmed. Check your inbox.</div>
                ) : (
                  <form className="brief-form" onSubmit={onSubmit}>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Work email" aria-label="Work email" />
                    <button className="btn btn-light" type="submit">Request briefing <ArrowUpRight size={14} /></button>
                  </form>
                )}
              </div>
              <p className="finale-fine">No spam. Telemetry-grade news, quarterly.</p>
            </Reveal>
          </div>
        </section>

        <footer className="footer">
          <div className="footer-grid">
            <div className="footer-brand">
              <a className="brand" href="#top">
                <span className="brand-name">Aetherforge<sup>®</sup></span>
                <span className="brand-sub">Orbital compute systems</span>
              </a>
              <p>AI data centres designed on Earth and deployed beyond it — in orbit, on the lunar surface, and wherever physics is kind to computation.</p>
            </div>
            <div>
              <h5>Platform</h5>
              <ul><li><a href="#platform">The Ring</a></li><li><a href="#surface">Surface Nodes</a></li><li><a href="#core">Compute Core</a></li><li><a href="#specs">Specification</a></li></ul>
            </div>
            <div>
              <h5>Company</h5>
              <ul><li><a href="#plans">Deployment plans</a></li><li><a href="#contact">Careers — mission control</a></li><li><a href="#contact">Press kit</a></li></ul>
            </div>
            <div>
              <h5>Connect</h5>
              <ul><li><a href="#contact">Book a briefing</a></li><li><a href="mailto:hello@aetherforge.space">hello@aetherforge.space</a></li><li><a href="#contact">Partnerships</a></li></ul>
            </div>
          </div>
          <div className="footer-word" aria-hidden="true">AETHERFORGE</div>
          <div className="footer-bottom">
            <span>© 2026 AetherForge Systems</span>
            <span>Ambāla — Houston — Tsukuba</span>
            <a href="#top">Back to top ↑</a>
          </div>
        </footer>
      </main>
    </>
  )
}
