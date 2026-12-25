---
name: Ataz Labs Quiet Technical Journal
version: 5.0.0
description: Stitch-aligned visual reference synchronized with root DESIGN.md and the live Astro 7 site.
author: AtazDev
---

# Design System: Quiet Technical Journal (Stitch Reference)

> Canonical specification lives in [`DESIGN.md`](../DESIGN.md). This file keeps Stitch generations aligned with the live **v5.0.0 Astro** implementation.

## Atmosphere

Ataz Labs should feel like a thoughtful engineering notebook: precise, calm, readable, and quietly modern. The primary journal supports both **Tactical (Dark)** and **Clinical (Light, `:root.light-mode`)** themes, while isolating heavy tactical HUD effects (CRT scanlines, radar sweep, `#00FF88` neon glow) to the standalone `/dashboard/` React island.

- **Vibe**: Editorial, technical, focused, low-noise.
- **Surfaces**: Deep neutral backgrounds in dark mode (`#0D1117` / `#161B22`); crisp slate/white surfaces in light mode (`#F8FAFC` / `#FFFFFF`).
- **Motion**: Small, purposeful transitions (`translateY(-2px)` on feed/nav cards, `0.15s–0.2s` ease).
- **Voice**: Plain editorial terms like `"Journal"`, `"Notes"`, `"Essays"`, and `"Projects"` for journal pages (keep operational status copy scoped to `/dashboard/` or deliberate status callouts).

## Core Tokens (`src/styles/_variables.scss`)

| Token | Tactical (Dark) | Clinical (Light) | Role |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `#0D1117` | `#F8FAFC` | Main page background and solid navbar |
| `--bg-surface` | `#161B22` | `#FFFFFF` | Cards, banners, panels, code blocks |
| `--bg-elevated` | `#1C2128` | `#F1F5F9` | Hover states and raised surfaces |
| `--border` | `#30363D` | `#E2E8F0` | Structural borders |
| `--accent-blue` | `#38BDF8` | `#2563EB` | Primary links, active nav, focus rings |
| `--accent-green` | `#6EE7B7` | `#059669` | Secondary positive emphasis, progress bar |
| `--accent-red` | `#F87171` | `#DC2626` | Error, 404, and offline states |
| `--text-primary` | `#E6EDF3` | `#0F172A` | Body and heading text |
| `--text-muted` | `#8B949E` | `#64748B` | Metadata, captions, inactive labels |

### Category Accents (`src/styles/_components.scss`)
- `.category-ai`: `#A78BFA`
- `.category-devsecops`, `.category-cybersecurity`: `#6EE7B7`
- `.category-architecture`, `.category-gitops`: `#38BDF8`
- `.category-development`, `.category-delivery`: `#FBBF24`
- `.category-finance`: `#F472B6`
- `.category-projects`: `#FB923C`

## Typography

- **Body (`--font-body`)**: `Inter`, sans-serif — long-form prose, brand wordmark (`800`), subtitles, summaries.
- **Technical (`--font-mono`)**: `JetBrains Mono`, monospace — page/post `h1` headings (`700`), card titles (`1.08rem`), nav links (`0.78rem`), metadata labels (`0.72rem` uppercase), code blocks (`0.9rem`).

## Page Structure

### Homepage (`src/components/HomeFeed.astro`)
1. **Intro block**: Eyebrow `"Technical Journal"`, direct headline, supporting paragraph, primary links (`About`, `Dashboard`, `Topics`, `RSS`).
2. **Start Here**: 3-column path grid (`DevSecOps`, `Applied AI`, `Architecture`).
3. **Recently Updated**: 3-card evergreen notes strip with category accent rules.
4. **Topic Filter**: Interactive tag chips filtering visible feed cards client-side.
5. **Featured Essay & Feed**: `.post-preview.post-featured.post-has-image` wider treatment for the lead post, followed by consistent `.post-preview` cards (2-column CSS grid when `.post-has-image` is present, single-column otherwise) with 2px left `--category-accent` rule and pagination (`5` posts/page).

### Navigation, Search & Footer
- Fixed solid navbar (`--bg-primary` + `1px solid var(--border)`), mono nav links, dropdowns (`Explore`, `Focus`, `Work`), `Ctrl+K` Command Palette trigger (`SearchModal.astro`), and `ThemeToggle.astro`.
- Minimal editorial footer with RSS, Email, GitHub links and secondary navigation.

## Implementation Notes

- Use clean-room Astro layouts (`BaseLayout`, `PageLayout`, `PostLayout`, `DefaultLayout`) and CSS Grid rather than legacy float behavior.
- Support both Tactical (dark) and Clinical (`:root.light-mode`) themes — including Shiki dual-theme code blocks (`github-dark` / `github-light`).
- Keep standalone surfaces (`/dashboard/`, `/projects/bunker-clearance/`) visually isolated from the journal stylesheet.
