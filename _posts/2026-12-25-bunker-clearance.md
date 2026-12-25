---
layout: post
title: "Bunker Clearance: 5 Rungs Down — A Zero-Dependency Tactical & Trivia Descent"
subtitle: "An interactive narrative, engineering puzzle, and escalating trivia game built with pure HTML, SVG, CSS, and synthesized Web Audio"
date: 2026-12-25
category: projects
summary: "Play Bunker Clearance: 5 Rungs Down directly in your browser — a zero-build static web game combining handcrafted SVG rungs, real-time engineering puzzles, Web Audio soundscapes, and 42 escalating trivia gates."
tags: [projects, game, html, css, javascript, svg, web-audio, static-web]
---

<div class="brief-actions" style="margin-bottom: 2rem;">
  <a href="/projects/bunker-clearance/">Launch Bunker Clearance</a>
  <a href="https://github.com/AmberAnt77/Bunker-Clearance" target="_blank" rel="noopener">View Source on GitHub</a>
</div>

**The Big Picture:** Modern browser apps routinely pull in hundreds of megabytes of build tooling before rendering a single interactive pixel. [**Bunker Clearance: 5 Rungs Down**](/projects/bunker-clearance/) takes the opposite path: an entire multi-stage interactive narrative, tactical puzzle suite, procedural Web Audio synthesizer, and 42-question trivia descent built in pure HTML, CSS, SVG, and vanilla JavaScript — with zero external frameworks and zero build steps.

---

### Why It Matters

Static web architecture does not have to mean static experiences. Shipping an interactive application as self-contained HTML, CSS, and JavaScript eliminates dependency drift, bundler fragility, and backend hosting requirements while remaining instantaneously playable on any modern browser — including directly from a static Jekyll site at [`/projects/bunker-clearance/`](/projects/bunker-clearance/).

### The Details

- **Five handcrafted subterranean rungs:** Descend from `0m` down to `-130m` beneath the frozen ferro-concrete carapace of Fort Douaumont-IX, tracked live on an interactive architectural cross-section map.
- **Hands-on tactical and engineering puzzles:** Time cover-to-cover sprints across automated 155mm turret sweeps, stabilize a live three-valve steam manifold, balance a 90-amp closed-loop sub-bus without tripping the main breaker, and execute a timed submarine damage-control sequence under pressure.
- **42 escalating trivia gates across 6 disciplines:** Pass undercover gatekeeper "Cletus's" checkpoints across *Star Trek*, *Military History*, *Weather & Meteorology*, *Submarines & Naval Engineering*, *Science Fiction Literature*, and *Cinema & Film Theory*, plus an Endless Lounge Trivia mode once you reach the Deep Core.
- **Zero-asset procedural audio:** Synthesized Arctic wind, steam hiss, Morse-code wrench taps, geothermal sub-bass, and warm Sanctuary ambience generated entirely via the browser's [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API).
- **Local state persistence:** Descent progress, logged field observations, and trivia records auto-save locally via `localStorage` so refreshing never interrupts a run.

---

## Go Deeper

### The Five-Rung Descent

Every rung pairs an interactive SVG viewport — complete with pulsing field-observation hotspots that log hidden narrative clues into the Observation Notebook — with a mechanical or tactical trial and a trivia checkpoint:

| Rung | Depth | Sector | Core Challenge |
| :--- | :--- | :--- | :--- |
| **Rung 01** | `0m` | Surface: The Carapace | Timed cover sprints across automated 155mm turret sweeps with an optional harmonic strobe desync |
| **Rung 02** | `-20m` | L1: Decontamination Throat | Real-time three-valve steam PSI stabilization and gatekeeper observation |
| **Rung 03** | `-50m` | L2: The Munitions Spine | Four-circuit sub-bus amperage routing to hit an exact 90A load curve without tripping 100A |
| **Rung 04** | `-90m` | L3: Pressure Lock & Sump | Timed submarine sump surge damage-control sequence on hydraulic shock-isolation springs |
| **Rung 05** | `-130m` | Deep Core: The Sanctuary | Dual-theme visual shift from Brutalist CRT to warm Sanctuary telemetry, final clearance evaluation, and Endless Lounge Trivia |

### Zero-Dependency Architecture

Instead of bundling a canvas engine, audio sprites, or a UI framework, the game relies on four clean static modules loaded directly by [`index.html`](/projects/bunker-clearance/):

* **Inline SVG Viewports:** Each sector renders crisp vector architecture with CSS keyframe animations (drifting snow, rising steam, sodium lamp flicker, and sweeping radar cones) that automatically honor `prefers-reduced-motion`.
* **Dual CSS Custom-Property Themes:** Crossing into the Deep Core Sanctuary transitions the entire surface palette, typography, border radius, and CRT scanline overlay through a single body-class swap.
* **Synthesized Soundscape:** Audio oscillators and filtered noise buffers generate atmospheric feedback on demand without fetching external MP3 or WAV files, toggleable anytime via the header control or the `M` shortcut.
* **Keyboard-First Controls:** Sprint with `Space`, answer trivia checkpoints with `A`–`D` or `1`–`4`, advance with `Enter`, close the field scanner with `Esc`, and toggle audio with `M`.

### Play It Now

You can launch the full game directly in your browser at [**`/projects/bunker-clearance/`**](/projects/bunker-clearance/) — use the **← PROJECTS** control in the game's top telemetry bar to return to the [Projects index](/projects/) at any time.

### The Bottom Line

Constraints sharpen craft. Stripping away build pipelines and external runtimes leaves behind fast, inspectable, durable web software that deploys anywhere a static file server can reach — and stays playable years from now with nothing more than a browser.
