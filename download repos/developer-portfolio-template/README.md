<div align="center">

# Developer Portfolio Template

**A minimal, kinetic, static-prerendered portfolio template for software & data engineers.**

Built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **DE/EN i18n**, and a full **Playwright + axe-core** QA suite.

<p>
  <a href="https://fatlind-azemi.de"><strong>Live Demo</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/FatlindAzemi/developer-portfolio-template/generate"><strong>Use this Template</strong></a>
  &nbsp;·&nbsp;
  <a href="#customization-guide"><strong>Customization Guide</strong></a>
  &nbsp;·&nbsp;
  <a href="#deployment"><strong>Deployment</strong></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-141418?style=flat-square&logo=react&logoColor=4f86ff" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-141418?style=flat-square&logo=typescript&logoColor=4f86ff" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-141418?style=flat-square&logo=tailwindcss&logoColor=4f86ff" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vite-SSR_Prerender-141418?style=flat-square&logo=vite&logoColor=4f86ff" alt="Vite" />
  <img src="https://img.shields.io/badge/Playwright-E2E_%2B_axe-141418?style=flat-square&logo=playwright&logoColor=4f86ff" alt="Playwright" />
  <img src="https://img.shields.io/badge/License-MIT-4f86ff?style=flat-square" alt="MIT License" />
</p>

<br />

<a href="https://fatlind-azemi.de">
  <img src="./docs/preview-hero.png" alt="Portfolio Hero Preview — Desktop" width="100%" />
</a>

</div>

---

## Preview

Live screenshots from [fatlind-azemi.de](https://fatlind-azemi.de) — the production portfolio this template is extracted from.

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/preview-expertise.png" alt="Expertise & Interactive Terminal Preview" width="100%" />
      <p align="center"><sub><strong>Interactive Expertise &amp; CLI Console</strong> — hover or click any skill to preview live-style commands</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/preview-projects.png" alt="Projects & Custom SVG Data Visualizations" width="100%" />
      <p align="center"><sub><strong>Pinned Horizontal Projects &amp; Data Viz</strong> — scroll-driven showcase with custom animated SVG charts</sub></p>
    </td>
  </tr>
</table>

<details>
  <summary><strong>Mobile Preview (Responsive Layout)</strong></summary>
  <br />
  <p align="center">
    <img src="./docs/preview-mobile.png" alt="Mobile Portfolio Preview" width="320" />
  </p>
</details>

---

## Highlights

- **Static & Prerendered (DE + EN)** — Zero backend, zero runtime APIs. Build-time SSR prerendering emits real HTML for `/` (German) and `/en/` (English) with per-locale `<head>`, `canonical`, `hreflang`, Open Graph, and `Person` JSON-LD — then seamlessly hydrates into the interactive site.
- **Kinetic, Restraint-First Motion** — Cipher-text hero reveal, scroll-pinned horizontal projects track, custom animated SVG data visualizations, magnetic CTA button, and ink-drop ripple. Respects `prefers-reduced-motion` and works gracefully with JavaScript disabled (`<noscript>` fallback).
- **Interactive Skill Console** — Each capability card pairs clickable/hoverable skills with a live-style terminal command & output preview.
- **Privacy-First Architecture** — Self-hosted `Inter` and `Geist Mono` webfonts (zero Google Fonts or external CDN requests), strict Content Security Policy, no tracking cookies, native `mailto:` handoff, and bilingual legal page templates (`impressum.html`, `datenschutz.html`).
- **Production QA Suite Included** — Cross-browser Playwright suite (Chromium + WebKit, desktop + mobile) with `axe-core` accessibility audits, SEO verification, hydration checks, responsive overflow checks, and 24px touch-target enforcement.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework & Build** | [Vite](https://vite.dev/) + [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + CSS design tokens (`src/index.css`) |
| **Animation** | [Framer Motion](https://motion.dev/) + custom hooks (`useCipherText`, `useMagnetic`, `useInkDrop`, `useReveal`) |
| **Rendering** | Static build with Vite SSR prerendering (`scripts/prerender.mjs`) |
| **Testing & A11y** | [Playwright](https://playwright.dev/) (Chromium & WebKit) + [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) |
| **Runtime / Package Manager** | [Bun](https://bun.sh/) (Node.js 22+ also works for `prerender.mjs` and Playwright) |

---

## Quick Start

### 1. Create your repository

Click **[Use this template](https://github.com/FatlindAzemi/developer-portfolio-template/generate)** on GitHub (recommended), or clone directly:

```bash
git clone https://github.com/FatlindAzemi/developer-portfolio-template.git my-portfolio
cd my-portfolio
```

### 2. Install dependencies & run locally

```bash
bun install
bun run dev
```

Open `http://localhost:5173` in your browser.

### 3. Available Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the Vite development server with HMR |
| `bun run build` | Type-check (`tsc -b`), build client bundle, build SSR bundle, and prerender `/` & `/en/` |
| `bun run preview` | Preview the production build locally |
| `bun run test:e2e` | Run the full Playwright + axe-core QA suite (run `npx playwright install` first) |
| `bun run test:e2e:report` | Open the HTML Playwright test report |

---

## Customization Guide

The template comes pre-filled with an **Alex Morgan** demo profile (`example.com`) so it builds and passes all tests out of the box. Follow this checklist to make it yours:

| What to customize | File(s) |
| --- | --- |
| **Name, bio, email, skills, terminal outputs, certifications, projects & social links** | `src/data/portfolio.en.ts`, `src/data/portfolio.de.ts` |
| **UI headings, navigation labels, mailto draft & chart labels** | `src/i18n/ui.en.ts`, `src/i18n/ui.de.ts` |
| **Colors, accent hue, radius & layout spacing** | `src/index.css` (`:root` custom properties — change `--accent` to re-theme the whole site) |
| **Domain, page title, description, Open Graph, CSP & JSON-LD** | `index.html`, `scripts/prerender.mjs`, `public/sitemap.xml`, `public/robots.txt` |
| **Portrait / hero visual & social preview banner** | `public/portrait.jpg` (1:1 recommended), `public/og-image.jpg` (1200×630) |
| **Logo, favicon & certification badges** | `public/logo.svg`, `public/favicon.svg`, `public/certs/*` |
| **Legal notice & privacy policy** *(or remove links in `Footer.tsx`)* | `public/impressum.html`, `public/datenschutz.html` |
| **Optional cookie-free analytics (e.g. Umami)** | Uncomment & configure the snippet in `index.html` and add its origin to the CSP |
| **E2E test assertions for your name & domain** | `tests/helpers.ts`, `tests/seo.spec.ts`, `tests/hydration.spec.ts`, `tests/prerender.spec.ts`, `tests/visual.spec.ts` |

> [!TIP]
> **Only need English (single language)?**
> Point `scripts/prerender.mjs` to render only `'en'` into `dist/index.html`, remove `<LanguageSwitch />` in `src/components/Navigation.tsx`, and simplify `hreflang` tags in `scripts/prerender.mjs` and `public/sitemap.xml`.

---

## Project Structure

```text
.
├── .github/workflows/
│   └── ci-deploy.yml          # PR QA gate + optional atomic VPS deployment
├── public/
│   ├── certs/                 # Certification badge assets
│   ├── fonts/                 # Self-hosted Inter & Geist Mono (.woff2)
│   ├── datenschutz.html       # Bilingual privacy policy template
│   ├── impressum.html         # Bilingual legal notice template
│   ├── favicon.svg            # Site favicon
│   ├── logo.svg               # Navbar & legal header wordmark
│   ├── og-image.jpg           # 1200×630 Open Graph preview image
│   ├── portrait.jpg           # Hero portrait / artwork (preloaded for LCP)
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   ├── prerender.mjs          # Renders dist/index.html (DE) & dist/en/index.html (EN)
│   └── static-server.mjs      # Zero-dependency static server for E2E tests
├── src/
│   ├── components/
│   │   ├── expertise/         # Capability cards, skill selector & terminal console
│   │   ├── footer/            # Contact CTA, magnetic button & ink-drop ripple
│   │   ├── hero/              # Cipher-text title, portrait mask & CTAs
│   │   ├── projects/          # Pinned horizontal track + custom SVG DataViz
│   │   ├── ui/                # Icons, LanguageSwitch, MagneticWrapper, SectionHeader
│   │   ├── Navigation.tsx     # Fixed scroll-spy header
│   │   └── ParallaxBackground.tsx
│   ├── data/                  # Content per locale (portfolio.en.ts, portfolio.de.ts)
│   ├── hooks/                 # useCipherText, useInkDrop, useMagnetic, useReveal, ...
│   ├── i18n/                  # LanguageProvider & UI string dictionaries
│   ├── types/                 # Shared TypeScript interfaces
│   ├── utils/                 # Native mailto builder
│   ├── App.tsx
│   ├── entry-server.tsx       # SSR entry point for static prerendering
│   ├── index.css              # Design system tokens & Tailwind CSS v4 layers
│   └── main.tsx               # Client hydration entry point
└── tests/                     # Playwright + axe-core QA suite
```

---

## How Prerendering Works

`bun run build` runs three steps:

1. `tsc -b` — strict TypeScript check.
2. `vite build` — builds the optimized client bundle into `dist/`.
3. `vite build --ssr src/entry-server.tsx` + `node scripts/prerender.mjs` — renders both locales to static HTML (`dist/index.html` and `dist/en/index.html`) with matching `<html lang>`, `<title>`, `<meta>`, `canonical`, and `hreflang` tags.

Search engines and social link previews receive complete HTML immediately without executing JavaScript, while browsers hydrate into the full animated experience.

---

## Testing & Quality Assurance

Install browsers once, then run the suite against your local build:

```bash
bun run build
npx playwright install chromium webkit
bun run test:e2e
```

You can also run the exact same suite against a live or staging deployment:

```bash
QA_BASE_URL=https://your-domain.com bun run test:e2e
```

**What the suite checks:**
- Zero console errors, uncaught page errors, or failed network requests (`smoke.spec.ts`)
- Full content visibility with JavaScript disabled (`prerender.spec.ts`)
- Zero React hydration mismatches & working DE/EN switching (`hydration.spec.ts`)
- Canonical URLs, `hreflang`, Open Graph, robots & `Person` JSON-LD (`seo.spec.ts`)
- WCAG accessibility audit via `axe-core` (`a11y.spec.ts`)
- No horizontal overflow and ≥24px tap targets on mobile & desktop (`responsive.spec.ts`)
- Valid links, anchor navigation & pinned horizontal project track (`links.spec.ts`, `navigation.spec.ts`, `projects-pin.spec.ts`)
- Full-page & viewport screenshots saved to `test-results/screens/` (`visual.spec.ts`)

Deliberate, documented exceptions (such as WCAG 2.5.8 inline link exceptions) live in `tests/accepted.ts`.

---

## Deployment

Because `bun run build` outputs a purely static `dist/` folder, you can deploy anywhere:

### Static Hosts (Vercel, Netlify, Cloudflare Pages, GitHub Pages)
- **Build command:** `bun run build`
- **Output directory:** `dist`
- No server-side runtime required.

### Automated VPS Deployment (Included in GitHub Actions)
`.github/workflows/ci-deploy.yml` runs the full Playwright QA suite on every PR and push to `main`. To enable its built-in atomic SSH/rsync VPS deployment (with automatic rollback backups):

1. Go to **Settings → Secrets and variables → Actions → Variables** and add:
   - `ENABLE_VPS_DEPLOY` = `true`
   - `SITE_URL` = `https://your-domain.com` *(optional, enables post-deploy HTTP 200 check)*
2. Go to **Settings → Secrets and variables → Actions → Secrets** and add:
   - `VPS_HOST` — server hostname or IP
   - `VPS_USER` — SSH deploy user
   - `VPS_SSH_KEY` — private SSH deploy key
   - `VPS_APP_DIR` — absolute path of your web root parent directory

---

## License & Attribution

Released under the [MIT License](./LICENSE).

Originally designed and built by **[Fatlind Azemi](https://fatlind-azemi.de)**. Feel free to use this template for your own personal portfolio — a star or a brief credit is always appreciated, though not required.
