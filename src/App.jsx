import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion } from 'framer-motion'
import {
  Orbit, Fan, Zap, Rocket, CloudRain, Mountain, SatelliteDish, ArrowRight, ArrowDown,
  Check, Cpu, ShieldCheck, Snowflake, Satellite, Server, CircuitBoard, Sparkles, RadioTower,
} from 'lucide-react'
import { Scene } from './components/three/Scene.jsx'
import { SplitText, ShinyText, Magnetic, SpotlightCard, CountUp, TiltCard, Marquee, Reveal } from './components/bits.jsx'
import { bindScrollTracking } from './store.js'

function Loader({ done }) {
  return (
    <div className={`loader ${done ? 'loader-done' : ''}`} aria-hidden={done}>
      <div className="loader-orbit"><div className="loader-core" /></div>
      <div className="loader-title">Initialising orbital systems</div>
      <div className="loader-bar"><span /></div>
    </div>
  )
}

function Telemetry() {
  const [t, setT] = useState({ pwr: 8.42, temp: -271.4, lat: 38, load: 94 })
  useEffect(() => {
    const id = setInterval(() => {
      setT({
        pwr: 8.42 + (Math.random() - 0.5) * 0.14,
        temp: -271.4 + (Math.random() - 0.5) * 1.6,
        lat: 34 + Math.round(Math.random() * 9),
        load: 92 + Math.round(Math.random() * 6),
      })
    }, 1800)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="telemetry" aria-hidden="true">
      <h4>Ring telemetry</h4>
      <div className="telemetry-row"><span>POWER SKIN</span><b>{t.pwr.toFixed(2)} MW</b></div>
      <div className="telemetry-row"><span>RADIATOR LOOP</span><b>{t.temp.toFixed(1)} °C</b></div>
      <div className="telemetry-row"><span>EARTH UPLINK</span><b>{t.lat} ms</b></div>
      <div className="telemetry-row"><span>GPU LOAD</span><b>{t.load}%</b></div>
    </div>
  )
}

function Bar({ label, value, display }) {
  return (
    <div className="bar-row">
      <header><span>{label}</span><b>{display}</b></header>
      <div className="bar-track">
        <motion.div
          className="bar-fill"
          initial={{ width: '0%' }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  )
}

const IS_SMALL = typeof window !== 'undefined' && window.innerWidth < 760

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const progressRef = useRef(null)
  const chapterRef = useRef(null)

  useEffect(() => bindScrollTracking(progressRef, chapterRef), [])
  // Let the loader paint & animate before heavy procedural generation blocks the main thread.
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 90)
    return () => clearTimeout(id)
  }, [])
  // Let the loader paint & animate before heavy procedural generation blocks the main thread.
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 90)
    return () => clearTimeout(id)
  }, [])

  const onSubmit = (e) => {
    e.preventDefault()
    if (email.trim()) setSent(true)
  }

  return (
    <>
      <Loader done={loaded} />
      <div className="scroll-progress" ref={progressRef} />
      <div className="frame-shade" />

      <div className="webgl-wrap">
        {mounted && (
        <Canvas
          shadows="soft"
          dpr={[1, IS_SMALL ? 1.3 : 1.75]}
          camera={{ position: [21, 7.5, 28], fov: 55, near: 0.1, far: 1400 }}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          onCreated={(state) => {
            // R3F defaults canvas touch-action to none, which would block page scrolling on touch devices.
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
        <a className="logo" href="#top" aria-label="AetherForge home">
          <span className="logo-mark" />
          <span className="logo-text">AETHERFORGE<sup style={{ fontSize: 9 }}>®</sup><small>SPACE COMPUTE SYSTEMS</small></span>
        </a>
        <nav className="nav-links">
          <a className="nav-link" href="#platform">Platform</a>
          <a className="nav-link" href="#surface">Surface</a>
          <a className="nav-link" href="#core">Core</a>
          <a className="nav-link" href="#specs">Specs</a>
          <a className="nav-link" href="#plans">Deploy</a>
          <Magnetic><a className="btn btn-primary btn-sm" href="#contact">Book a briefing</a></Magnetic>
        </nav>
      </header>

      <div className="chapter-indicator" ref={chapterRef}>01 — ORBIT</div>

      <main className="page" id="top">
        {/* ---------------- HERO ---------------- */}
        <section className="chapter" style={{ alignItems: 'flex-end' }}>
          <div className="chapter-inner">
            <div className="hero-content">
              <Reveal><span className="eyebrow">AI data centres for space</span></Reveal>
              <h1 className="h-display hero-h">
                <span style={{ display: 'block' }}><SplitText text="Intelligence," /></span>
                <span style={{ display: 'block' }}><SplitText text="beyond" delay={0.12} /></span>
                <span style={{ display: 'block' }}><SplitText text="Earth." delay={0.24} wordClassName="text-gradient" /></span>
              </h1>
              <Reveal delay={0.35}>
                <p className="lede hero-sub">
                  AetherForge builds <strong>orbital AI data centres</strong> — megawatt-scale compute rings in free
                  space, cooled by the coldest sink in physics and hardened against radiation. Your models train
                  where power is abundant, cooling is free, and latency to orbit is <span className="accent-cyan">38 milliseconds</span>.
                </p>
              </Reveal>
              <Reveal delay={0.45}>
                <div className="hero-ctas">
                  <Magnetic><a className="btn btn-primary" href="#contact">Reserve capacity <ArrowRight size={16} /></a></Magnetic>
                  <Magnetic><a className="btn btn-ghost" href="#platform">Begin the descent <ArrowDown size={16} /></a></Magnetic>
                </div>
              </Reveal>
              <Reveal delay={0.55}>
                <div className="hero-stats">
                  <div className="stat-chip"><b><CountUp end={2.4} decimals={1} suffix=" EFLOPS" /></b><span>Orbital compute</span></div>
                  <div className="stat-chip"><b><CountUp end={99.99} decimals={2} suffix="%" /></b><span>Uptime by design</span></div>
                  <div className="stat-chip"><b><CountUp end={270} prefix="−" suffix="°C" /></b><span>Passive radiative cooling</span></div>
                  <div className="stat-chip"><b><CountUp end={38} prefix="&lt;" suffix=" ms" /></b><span>Earth uplink latency</span></div>
                </div>
              </Reveal>
            </div>
          </div>
          <Telemetry />
          <div className="scroll-cue" aria-hidden="true"><span className="mouse" />Scroll to descend</div>
        </section>

        <div className="marquee-wrap">
          <Marquee
            items={['Orbital compute', 'Radiation hardened', '−270°C cooling', 'Lunar surface nodes', 'Unsloth-optimised training', '400 Gb/s optical mesh', 'Rain-certified hardware']}
          />
        </div>

        {/* ---------------- 01 PLATFORM ---------------- */}
        <section className="chapter" id="platform">
          <div className="chapter-inner">
            <div className="panel align-right">
              <Reveal><span className="eyebrow">01 — The Platform</span></Reveal>
              <h2 className="h-display"><SplitText text="A data centre that" /> <SplitText text="never lands." wordClassName="text-gradient" delay={0.25} /></h2>
              <Reveal delay={0.15}>
                <p className="lede">
                  Our flagship ring carries <strong>128 accelerator racks</strong> around a pressure-stabilised hub,
                  wrapped in a photovoltaic skin. Heat is rejected through glowing radiator panels into deep space —
                  no water, no chillers, no fans fighting gravity. The hull is a procedural-age alloy system of
                  PBR-mapped composite armour, modeled panel by panel.
                </p>
              </Reveal>
              <div className="card-grid">
                <SpotlightCard>
                  <div className="icon-badge"><Orbit size={20} /></div>
                  <h3>Orbital Compute Ring</h3>
                  <p>A rotating habitat-compute ring with autonomous docking, servicing arms and zero long-term crew dependency.</p>
                </SpotlightCard>
                <SpotlightCard spotlightColor="rgba(251,146,60,0.16)">
                  <div className="icon-badge" style={{ color: '#fb923c', borderColor: 'rgba(251,146,60,0.35)' }}><Fan size={20} /></div>
                  <h3>Radiator Skin</h3>
                  <p>Megawatts of waste heat glow away through emissive radiator wings — an orange signature visible from orbit.</p>
                </SpotlightCard>
                <SpotlightCard spotlightColor="rgba(167,139,250,0.18)">
                  <div className="icon-badge" style={{ color: '#a78bfa', borderColor: 'rgba(167,139,250,0.35)' }}><Zap size={20} /></div>
                  <h3>Photovoltaic Wave Skin</h3>
                  <p>Triple-junction cells under a live energy-wave shader — power harvested, routed and visualised in real time.</p>
                </SpotlightCard>
                <SpotlightCard spotlightColor="rgba(52,245,197,0.14)">
                  <div className="icon-badge" style={{ color: '#34f5c5', borderColor: 'rgba(52,245,197,0.32)' }}><Rocket size={20} /></div>
                  <h3>Docking &amp; Service Port</h3>
                  <p>Robotic tugs swap compute sleds like magazines. Upgrade a node without ever deorbiting the ring.</p>
                </SpotlightCard>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 02 SURFACE ---------------- */}
        <section className="chapter" id="surface">
          <div className="chapter-inner">
            <div className="panel align-left">
              <Reveal><span className="eyebrow amber">02 — Surface Operations</span></Reveal>
              <h2 className="h-display"><SplitText text="Certified where the" /> <SplitText text="weather bites." wordClassName="text-gradient-amber" delay={0.2} /></h2>
              <Reveal delay={0.15}>
                <p className="lede">
                  Space is unforgiving, so we prove our hardware in the harshest place we can reach:
                  a <strong>flooded proving field</strong> carved by simulated hydraulic erosion. Terrain is generated
                  droplet by droplet, then rained on — hard — while planar reflections bounce every floodlight off the wet plain.
                </p>
              </Reveal>
              <div className="feature-list">
                <Reveal>
                  <div className="feature-row">
                    <div className="icon-badge"><CloudRain size={18} /></div>
                    <div><h4>Storm-cell certification</h4><p>2,600 shader-driven rain streaks per test cell. Seals, connectors and optics must survive 300&nbsp;mm/h — then fly.</p></div>
                  </div>
                </Reveal>
                <Reveal delay={0.08}>
                  <div className="feature-row">
                    <div className="icon-badge"><Mountain size={18} /></div>
                    <div><h4>Erosion-scanned terrain</h4><p>24,000 simulated droplets carve channels of sediment before a single foundation is poured at any site.</p></div>
                  </div>
                </Reveal>
                <Reveal delay={0.16}>
                  <div className="feature-row">
                    <div className="icon-badge"><SatelliteDish size={18} /></div>
                    <div><h4>Volumetric operations</h4><p>Layered fog sheets, light-shaft cones and volumetric clouds model lunar dust and martian haze before deployment.</p></div>
                  </div>
                </Reveal>
              </div>
              <div className="mini-stats">
                <div className="mini-stat"><b><CountUp end={24000} duration={2.4} /></b><span>Erosion droplets simulated</span></div>
                <div className="mini-stat"><b><CountUp end={300} suffix=" mm/h" /></b><span>Rain certification storm</span></div>
                <div className="mini-stat"><b><CountUp end={14} suffix=" nodes" /></b><span>Surface sites surveyed</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 03 CORE ---------------- */}
        <section className="chapter" id="core">
          <div className="chapter-inner">
            <div className="panel align-right">
              <Reveal><span className="eyebrow violet">03 — The Machine Mind</span></Reveal>
              <h2 className="h-display"><SplitText text="Inside the" /> <SplitText text="machine mind." wordClassName="text-gradient" delay={0.2} /></h2>
              <Reveal delay={0.15}>
                <p className="lede">
                  Fly through the airlock and the corridor opens onto rows of bladder-cooled racks reflected in a
                  polished cold-plate floor. At the end of the aisle, the <strong>reactor orb</strong> levitates inside
                  gyroscopic containment rings. Workloads are fine-tuned with <strong>Unsloth kernels</strong> —
                  we measured <span className="accent-cyan">2.4× faster LoRA iteration</span> on radiation-tolerant accelerators.
                </p>
              </Reveal>
              <div className="bars">
                <Bar label="Compute utilisation" value={94} display="94%" />
                <Bar label="Radiative headroom" value={78} display="78%" />
                <Bar label="Optical uplink margin" value={86} display="86%" />
                <Bar label="Thermal safety margin" value={71} display="71%" />
              </div>
              <div className="mini-stats">
                <div className="mini-stat"><b><CountUp end={128} /></b><span>Accelerator racks</span></div>
                <div className="mini-stat"><b><CountUp end={400} suffix=" Gb/s" /></b><span>Free-space optical mesh</span></div>
                <div className="mini-stat"><b><CountUp end={1.08} decimals={2} suffix=" PUE" /></b><span>Power usage effectiveness</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 04 SPECS ---------------- */}
        <section className="chapter" id="specs">
          <div className="chapter-inner">
            <div className="panel panel-wide">
              <div style={{ textAlign: 'center' }}>
                <Reveal><span className="eyebrow" style={{ justifyContent: 'center' }}>04 — Engineering record</span></Reveal>
                <h2 className="h-display"><ShinyText>Ring-class specification</ShinyText></h2>
              </div>
              <Reveal delay={0.1}>
                <dl className="spec-table">
                  <div className="spec-row"><dt>Compute</dt><dd><em>2.4 EFLOPS</em> across 128 radiation-tolerant accelerator racks, hot-swappable in orbit.</dd></div>
                  <div className="spec-row"><dt>Power</dt><dd><em>8.4 MW</em> from the photovoltaic wave skin — no eclipse batteries required beyond LEO night passes.</dd></div>
                  <div className="spec-row"><dt>Cooling</dt><dd>Passive radiative rejection to <em>−270 °C</em> deep space. Zero water. Zero compressors.</dd></div>
                  <div className="spec-row"><dt>Shielding</dt><dd>40&nbsp;mm composite water-wall armour, rated for a <em>10-year</em> cosmic-ray and micrometeorite flux.</dd></div>
                  <div className="spec-row"><dt>Uplink</dt><dd>400&nbsp;Gb/s optical mesh to Earth <em>in under 40&nbsp;ms</em>, with laser fallback through storm cloud.</dd></div>
                  <div className="spec-row"><dt>Autonomy</dt><dd>Unsloth-optimised fine-tuning runs on-orbit — models improve <em>2.4× faster</em> without touching Earth.</dd></div>
                </dl>
              </Reveal>
              <div className="mini-stats" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
                <div className="mini-stat"><b><Cpu size={18} style={{ color: 'var(--cyan)', marginBottom: 6 }} /><br /><CountUp end={2.4} decimals={1} suffix=" EFLOPS" /></b><span>Peak training throughput</span></div>
                <div className="mini-stat"><b><ShieldCheck size={18} style={{ color: 'var(--cyan)', marginBottom: 6 }} /><br />10 yr</b><span>Uncrewed design life</span></div>
                <div className="mini-stat"><b><Snowflake size={18} style={{ color: 'var(--cyan)', marginBottom: 6 }} /><br /><CountUp end={0} suffix=" L" /></b><span>Coolant water consumed</span></div>
                <div className="mini-stat"><b><Satellite size={18} style={{ color: 'var(--cyan)', marginBottom: 6 }} /><br />LEO · Lunar · Cis-lunar</b><span>Deployment shells</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 05 PLANS ---------------- */}
        <section className="chapter" id="plans">
          <div className="chapter-inner">
            <div style={{ textAlign: 'center', maxWidth: 760, margin: '0 auto' }}>
              <Reveal><span className="eyebrow" style={{ justifyContent: 'center' }}>05 — Deployment plans</span></Reveal>
              <h2 className="h-display"><SplitText text="Pick your orbit." /> <SplitText text="We handle gravity." wordClassName="text-gradient" delay={0.15} /></h2>
              <Reveal delay={0.2}><p className="lede" style={{ margin: '0 auto' }}>Capacity reservations include launch, integration, thermal design and two orbital service visits per year.</p></Reveal>
            </div>
            <div className="plans-grid">
              <Reveal delay={0.05}>
                <TiltCard>
                  <div className="plan-tag">LEO-1 · The Ring</div>
                  <div className="plan-name">Orbital Ring</div>
                  <p className="plan-desc">Your training cluster on our crewed-capable ring at 550&nbsp;km — teleported capacity, Earth-close latency.</p>
                  <div className="plan-price">$4.8M <small>/ month</small></div>
                  <ul className="plan-features">
                    <li><Check size={16} />32 accelerator racks reserved</li>
                    <li><Check size={16} />2.1 MW photovoltaic allocation</li>
                    <li><Check size={16} />38 ms Earth optical uplink</li>
                    <li><Check size={16} />Quarterly sled upgrades</li>
                  </ul>
                  <a className="btn btn-ghost" href="#contact" style={{ justifyContent: 'center' }}>Reserve LEO-1</a>
                </TiltCard>
              </Reveal>
              <Reveal delay={0.12}>
                <TiltCard className="featured">
                  <span className="plan-badge">MOST DEPLOYED</span>
                  <div className="plan-tag">Lunar South Pole</div>
                  <div className="plan-name">Surface Node</div>
                  <p className="plan-desc">Regolith-shielded vaults in permanently shadowed craters, cooled by the coldest vacuum geology offers.</p>
                  <div className="plan-price">$18M <small>/ month</small></div>
                  <ul className="plan-features">
                    <li><Check size={16} />Full 128-rack vault</li>
                    <li><Check size={16} />Regolith radiation shielding</li>
                    <li><Check size={16} />Unsloth on-orbit fine-tuning included</li>
                    <li><Check size={16} />Annual robotic service mission</li>
                  </ul>
                  <a className="btn btn-primary" href="#contact" style={{ justifyContent: 'center' }}>Deploy a node</a>
                </TiltCard>
              </Reveal>
              <Reveal delay={0.19}>
                <TiltCard>
                  <div className="plan-tag">Cis-Lunar Gateway</div>
                  <div className="plan-name">Deep Space</div>
                  <p className="plan-desc">Sovereign compute beyond low Earth orbit for lunar programs, deep-space networks and science consortia.</p>
                  <div className="plan-price">Custom <small>/ mission</small></div>
                  <ul className="plan-features">
                    <li><Check size={16} />Dedicated gateway station</li>
                    <li><Check size={16} />Delay-tolerant autonomy stack</li>
                    <li><Check size={16} />Science payload co-hosting</li>
                    <li><Check size={16} />Dedicated mission control channel</li>
                  </ul>
                  <a className="btn btn-ghost" href="#contact" style={{ justifyContent: 'center' }}>Talk to mission design</a>
                </TiltCard>
              </Reveal>
            </div>
          </div>
        </section>

        {/* partners */}
        <section className="partners">
          <Reveal>
            <p>In orbit with</p>
            <div className="partner-row">
              <span>HELIOS LABS</span><span>VANTA AEROSPACE</span><span>POLARIS SYSTEMS</span>
              <span>UNSLOTH</span><span>NORTHSTAR GRID</span><span>KHYBER SEMICONDUCTOR</span>
            </div>
          </Reveal>
        </section>

        {/* ---------------- 06 FINALE ---------------- */}
        <section className="chapter" id="contact">
          <div className="chapter-inner">
            <div className="panel finale-panel">
              <Reveal><span className="eyebrow">06 — Earthrise</span></Reveal>
              <h2 className="h-display" style={{ fontSize: 'clamp(2.4rem, 5.6vw, 4.4rem)' }}>
                <SplitText text="Build where" /> <SplitText text="physics is free." wordClassName="text-gradient" delay={0.2} />
              </h2>
              <Reveal delay={0.2}>
                <p className="lede">
                  Cooling that costs nothing. Power that never sets twice. Radiation as a design constraint, not a surprise.
                  Tell mission control where your models need to live — we will reply within one Earth day.
                </p>
              </Reveal>
              <Reveal delay={0.3}>
                {sent ? (
                  <div className="form-success" role="status"><Sparkles size={17} /> Briefing requested — check your inbox for transmission confirmation.</div>
                ) : (
                  <form className="brief-form" onSubmit={onSubmit}>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@mission-control.dev" aria-label="Work email" />
                    <Magnetic strength={0.18}><button className="btn btn-primary" type="submit">Request briefing <ArrowRight size={15} /></button></Magnetic>
                  </form>
                )}
                <p className="finale-fine">No spam. Only telemetry-grade news, quarterly.</p>
              </Reveal>
              <div className="mini-stats" style={{ marginTop: 36, textAlign: 'left' }}>
                <div className="mini-stat"><b><Server size={17} style={{ color: 'var(--cyan)' }} /> 128 racks</b><span>Per ring, hot-swappable</span></div>
                <div className="mini-stat"><b><CircuitBoard size={17} style={{ color: 'var(--cyan)' }} /> Unsloth</b><span>2.4× on-orbit fine-tuning</span></div>
                <div className="mini-stat"><b><RadioTower size={17} style={{ color: 'var(--cyan)' }} /> 400 Gb/s</b><span>Optical mesh to Earth</span></div>
              </div>
            </div>
          </div>
        </section>

        <footer className="footer">
          <div className="footer-grid">
            <div className="footer-brand">
              <a className="logo" href="#top">
                <span className="logo-mark" />
                <span className="logo-text">AETHERFORGE<sup style={{ fontSize: 9 }}>®</sup><small>SPACE COMPUTE SYSTEMS</small></span>
              </a>
              <p>AI data centres designed on Earth and deployed beyond it — in orbit, on the lunar surface, and wherever physics is kind to computation.</p>
            </div>
            <div>
              <h5>Platform</h5>
              <ul><li><a href="#platform">The Ring</a></li><li><a href="#surface">Surface Nodes</a></li><li><a href="#core">Compute Core</a></li><li><a href="#specs">Specification</a></li></ul>
            </div>
            <div>
              <h5>Company</h5>
              <ul><li><a href="#top">Mission</a></li><li><a href="#plans">Deployment plans</a></li><li><a href="#contact">Careers — mission control</a></li><li><a href="#contact">Press kit</a></li></ul>
            </div>
            <div>
              <h5>Connect</h5>
              <ul><li><a href="#contact">Book a briefing</a></li><li><a href="mailto:hello@aetherforge.space">hello@aetherforge.space</a></li><li><a href="#contact">Partnerships</a></li></ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 AetherForge Systems</span>
            <span>Designed on Earth · Deployed beyond it</span>
            <span>Ambāla · Houston · Tsukuba</span>
          </div>
        </footer>
      </main>
    </>
  )
}
