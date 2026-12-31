# Download Repos — reference library

Cloned shallow (2026-12-31) from GitHub for the anti-slop redesign of AETHERFORGE.
These are third-party reference repos. They are **not** imported by the site build;
the redesign in `src/` is original work informed by their design principles (see notes).
Each folder keeps its original LICENSE/README. `.git` folders were stripped to save space.

| Folder | Source | Commit | Files | What we took from it |
|---|---|---|---|---|
| `DesignEnd-Website-Template` | https://github.com/AHMAD-JX/DesignEnd-Website-Template.git | `f6e8942` | 43 | Template structure reference (MIT). Studied section composition. |
| `GSAP` | https://github.com/greensock/GSAP.git | `5e6c35f` | 180 | Motion reference only (non-MIT license — nothing copied). Studied ScrollTrigger pacing/inertia ideas. |
| `bmo-portfolio` | https://github.com/schyro/bmo-portfolio.git | `c20ffa8` | 33 | Interactive 3D portfolio (MIT). Studied object-as-navigation idea. |
| `desk-portfolio` | https://github.com/hitianqi/desk-portfolio.git | `4d1bd70` | 85 | Editorial 3D set, warm bone/charcoal/burnt-orange palette. KEY palette & tone reference for redesign. |
| `developer-portfolio-template` | https://github.com/FatlindAzemi/developer-portfolio-template.git | `a991ba4` | 74 | Kinetic-type portfolio. Studied masked line reveals & type-led layout. |
| `drill-webgi-tutorial` | https://github.com/ektogamat/drill-webgi-tutorial.git | `3c77f76` | 20 | Scroll-scrubbed 3D landing reference. Studied scroll-camera choreography. |
| `lenis` | https://github.com/darkroomengineering/lenis.git | `a115fba` | 147 | Smooth-scroll engine. ADOPTED: installed via npm and integrated for buttery inertia + anchor scrolling. |
| `lumen-saas-landing-page-template` | https://github.com/MiddleSugar7000/lumen-saas-landing-page-template.git | `277b8de` | 20 | Dark cinematic scroll-driven template (MIT). Studied section pacing. |
| `minimal-dev-portfolio` | https://github.com/Terminal-Blank/minimal-dev-portfolio.git | `dbe2500` | 17 | Clean minimal portfolio (MIT). Studied restraint: type, spacing, hairlines. |
| `react-postprocessing` | https://github.com/pmndrs/react-postprocessing.git | `ab2c4a2` | 145 | Post-processing wrapper reference (already in stack). Studied effect composition. |
| `react-three-fiber` | https://github.com/pmndrs/react-three-fiber.git | `d23a8b4` | 234 | 3D renderer reference (already our engine). Studied current patterns; no code copied. |
| `threejs-template-gsap-scrolltrigger` | https://github.com/mohnishlandge/threejs-template-gsap-scrolltrigger.git | `1c58561` | 15 | Tiny GSAP+ScrollTrigger 3D-on-scroll template. Studied trigger structure. |

**Total: 12 repos, 1013 files.** Clone again with `git clone --depth 1 <url>` using the table above.

## Redesign principles distilled from these repos

1. **Typography first, effects second** — masked line reveals, huge tight headlines, mixed serif-italic accents (desk-portfolio, kinetic template).
2. **Warm paper + charcoal + one burnt-orange accent** instead of neon blue/violet gradients (desk-portfolio palette).
3. **Hairline grids and sharp corners** — datasheet tables, index strips, numbered rows; no glassmorphism cards (minimal portfolios).
4. **Inertia scrolling** via Lenis; camera easing tuned to match (lenis).
5. **Scroll choreography**: camera moves in beats and settles while text is read (drill-webgi, lumen, threejs-gsap).
6. **Restraint in motion**: opacity/translate reveals only; no tilt cards, no magnetic gimmicks, no fake live telemetry (minimal portfolios).
7. **Real, understated copy** — engineering datasheet tone, specific numbers, no buzzword soup.
