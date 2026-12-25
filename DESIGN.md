---
name: Ataz Labs Quiet Technical Journal
version: 5.0.0
description: Design system and visual specification for the unified Astro 7 site (Tactical dark mode, Clinical light mode, category accents, editorial components, and standalone Tactical Dashboard).
author: AtazDev
---

# Design System: Ataz Labs (v5.0.0)

## Atmosphere & Architecture

Ataz Labs is a static technical journal built on **Astro 7**, **TypeScript**, **Sass**, and **React islands**, organized around two intentional visual modes plus one standalone operational surface:

- **Primary Site (`src/styles/main.scss`)**: Quiet technical journal with deep neutral surfaces, restrained sky-blue and emerald accents, mono metadata/headings, and comfortable long-form reading rhythm. Supports two user-selectable themes toggled via [`ThemeToggle.astro`](src/components/ThemeToggle.astro) (`localStorage.theme`), applied before first paint in [`BaseLayout.astro`](src/layouts/BaseLayout.astro):
  - **Tactical (Dark — default)**: Deep obsidian surfaces (`#0D1117` / `#161B22`) with subtle top radial tint and 32px horizontal hairline texture.
  - **Clinical (Light — `:root.light-mode`)**: Crisp slate/white surfaces (`#F8FAFC` / `#FFFFFF`) with high-contrast slate typography and accessible emerald/blue accents.
- **Standalone Operational Dashboard (`/dashboard/`, `src/styles/dashboard.css`)**: Deliberately retains the high-contrast **Tactical Command Center** aesthetic (`#00FF88` / `#0EA5E9` / `#FF4444`, CRT scanlines, conic radar sweep, blinking cursor) as a self-contained React island.
- **Standalone Static Projects (`/projects/bunker-clearance/`)**: Self-contained apps with their own scoped theme tokens and return navigation back to `/projects/`.

---

## Color Tokens

### Main Site — Tactical (Dark) vs. Clinical (Light)
Source of truth: [`src/styles/_variables.scss`](src/styles/_variables.scss) and [`src/styles/_lightmode.scss`](src/styles/_lightmode.scss).

| CSS Variable | Tactical (Dark) | Clinical (Light) | Role |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `#0D1117` | `#F8FAFC` | Main page background and navbar fill |
| `--bg-surface` | `#161B22` | `#FFFFFF` | Cards, panels, dropdowns, page banners, code blocks |
| `--bg-elevated` | `#1C2128` | `#F1F5F9` | Hover states, raised surfaces, dropdown item hover |
| `--text-primary` | `#E6EDF3` | `#0F172A` | Primary headings and body copy |
| `--text-muted` | `#8B949E` | `#64748B` | Metadata, dates, inactive nav links, secondary copy |
| `--border` | `#30363D` | `#E2E8F0` | Structural borders and hairline dividers |
| `--accent-blue` | `#38BDF8` | `#2563EB` | Primary links, active nav states, focus rings, inline code |
| `--accent-green` | `#6EE7B7` | `#059669` | Secondary positive emphasis, timeline markers, reading progress |
| `--accent-red` | `#F87171` | `#DC2626` | Error, offline, and 404 alert states |
| `--glass-bg` | `rgba(22, 27, 34, 0.7)` | `rgba(255, 255, 255, 0.85)` | `.glass-panel` translucent surfaces (`blur(12px)`) |
| `--glass-border` | `rgba(0, 255, 136, 0.2)` | `rgba(5, 150, 105, 0.2)` | `.glass-panel` border tint |

Translucent card surfaces also use theme-aware alpha tokens (`--surface-52` through `--surface-97`, `--code-inline-bg`, `--tag-badge-bg`, `--code-copy-bg`).

### Category Accent Palette
Source of truth: [`src/styles/_components.scss`](src/styles/_components.scss). Applied via `.category-<slug>` classes on feed cards, mini-cards, and project cards (`--category-accent` controls the 2px left accent bar and pill badge):

| Class | Hex | Categories |
| :--- | :--- | :--- |
| `.category-ai` | `#A78BFA` | AI |
| `.category-devsecops`, `.category-cybersecurity` | `#6EE7B7` | DevSecOps, Cybersecurity |
| `.category-architecture`, `.category-gitops` | `#38BDF8` | Architecture, GitOps |
| `.category-development`, `.category-delivery` | `#FBBF24` | Development, Delivery |
| `.category-finance` | `#F472B6` | Finance |
| `.category-projects` | `#FB923C` | Projects |

### Standalone Dashboard Tokens (`/dashboard/`)
Source of truth: [`src/styles/dashboard.css`](src/styles/dashboard.css).

| CSS Variable | Hex | Role |
| :--- | :--- | :--- |
| `--bg-primary` / `--bg-surface` / `--bg-elevated` | `#0D1117` / `#161B22` / `#1C2128` | Command center surfaces |
| `--accent-green` | `#00FF88` | Nominal status, radar sweep, primary telemetry |
| `--accent-blue` | `#0EA5E9` | Secondary telemetry, data feed headers |
| `--accent-red` | `#FF4444` | Degraded / offline link status |

---

## Typography

Loaded via Google Fonts in [`BaseLayout.astro`](src/layouts/BaseLayout.astro) and [`dashboard.astro`](src/pages/dashboard.astro):

- **Body & Editorial Prose (`--font-body`)**: `'Inter', -apple-system, BlinkMacSystemFont, sans-serif` — body copy, brand wordmark (`font-weight: 800`), subtitles, and card summaries.
- **Technical & Structural (`--font-mono`)**: `'JetBrains Mono', 'Courier New', monospace` — page/post `h1` headings (`font-weight: 700`, `-0.02em` tracking), card titles (`1.08rem`, `600`), nav links (`0.78rem`), classification metadata (`0.72rem` uppercase), TOC links, code blocks (`0.9rem`), and dashboard headings.

---

## Layout & Grid

Source of truth: [`src/styles/_layout.scss`](src/styles/_layout.scss) (clean-room CSS replacing Bootstrap).

- **Container**: `.container` / `.container-md` (`max-width: 1140px`, `1.5rem` horizontal padding); `.container-fluid` for `full-width: true` posts.
- **Reading Column**: Centered editorial column via `.col-lg-10.offset-lg-1` (`>= 992px`, `83.33%`) and `.col-xl-8.offset-xl-2` (`>= 1200px`, `66.67%`).
- **Feed Cards**: CSS Grid — `.post-preview.post-has-image` uses a 2-column layout (`minmax(0, 1fr) minmax(9rem, 14rem)`, widened to `1.25fr / 14rem–20rem` for `.post-featured`); cards without hero imagery collapse to single-column (`minmax(0, 1fr)`).
- **Breakpoints**: Mobile nav collapses below `1200px`; `.navbar-status` hides below `575px`; `.dashboard-grid` collapses from `1fr 2fr 1fr` to `1fr` below `1024px`.

---

## Signature Components

| Component | Source | Behavior & Styling |
| :--- | :--- | :--- |
| **Primary Navbar** | [`Navbar.astro`](src/components/Navbar.astro), [`_navbar.scss`](src/styles/_navbar.scss) | Fixed top (`z-index: 1030`), solid `--bg-primary` with `1px solid var(--border)` bottom rule, Inter bold brand + mono `Notes` badge, dropdown menus (`Explore`, `Focus`, `Work`), `Ctrl+K` search trigger, and theme toggle. |
| **Theme Toggle** | [`ThemeToggle.astro`](src/components/ThemeToggle.astro), [`BaseLayout.astro`](src/layouts/BaseLayout.astro) | Switches `:root.light-mode` and persists `tactical` / `clinical` in `localStorage`. Early inline `<head>` script prevents dark-to-light flash. |
| **Command Palette Search** | [`SearchModal.astro`](src/components/SearchModal.astro), [`search.js`](public/assets/js/search.js) | Triggered by `Ctrl/Cmd+K` or navbar icon; queries `/assets/data/search.json` with keyboard arrow/Enter navigation and full dark + light mode styling. |
| **Home Feed & Filters** | [`HomeFeed.astro`](src/components/HomeFeed.astro) | Intro block, `Start Here` 3-card path grid, `Recently Updated` strip, client-side topic filter chips, featured essay card, and paginated post feed (`5` posts/page). |
| **Article Reading Chrome** | [`PostLayout.astro`](src/layouts/PostLayout.astro), [`site-interactions.js`](public/assets/js/site-interactions.js) | Top scroll progress bar, classification bar (date, updated date, read time, category, series, tags), AI visual disclaimer, auto-generated `.article-toc`, hover heading `#` anchors, `SeriesNavigator`, 3-card `Related Notes`, `Newsletter` block, and `Connect` CTA. |
| **Dual-Theme Code Blocks** | [`astro.config.mjs`](astro.config.mjs), [`Footer.astro`](src/components/Footer.astro) | Shiki dual themes (`github-dark` in Tactical mode, `github-light` in Clinical mode), `overflow-x: auto`, and hover-revealed `COPY` button. |
| **Editorial Timelines & Project Briefs** | [`aboutme.astro`](src/pages/aboutme.astro), [`site-changelog.astro`](src/pages/site-changelog.astro), [`projects.astro`](src/pages/projects.astro) | `.mission-timeline` vertical timeline with glowing markers and `.glass-panel` cards; `.project-brief` split main/sidebar cards with payload tag lists. |
| **Focus & Accessibility** | [`_base.scss`](src/styles/_base.scss), [`_layout.scss`](src/styles/_layout.scss) | Skip-to-content link, `2px solid var(--accent-blue)` `:focus-visible` outlines, smooth back-to-top button, and IntersectionObserver scroll-reveal motion. |

---

## Visual Language Guidelines

1. **Theme parity**: Every new component must work cleanly in both Tactical (dark) and Clinical (`:root.light-mode`) modes — prefer CSS custom properties from `_variables.scss` and add overrides in `_lightmode.scss` only when variable substitution isn't sufficient.
2. **Restrained motion**: Use `-2px` lift for feed and navigation cards (up to `-4px` for larger profile/project panels) and short `0.15s–0.2s` ease transitions.
3. **Typography separation**: Keep `Inter` for long-form prose and summaries; reserve `JetBrains Mono` for headings, navigation, technical metadata, and code.
4. **Scoped aesthetics**: Keep tactical HUD styling (CRT scanlines, `#00FF88` neon glow, radar sweep, blinking cursors) isolated to `/dashboard/` rather than leaking it across journal articles.
