# atazdev.github.io

Personal website and technical journal at **atakuzi.com**, built with **Astro 7**, **TypeScript**, **Sass**, and **React** (unified build with clean-room Ataz Labs layouts, dual Tactical/Clinical themes, and an interactive operational dashboard island).

## Local Development

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # astro check && astro build -> dist/
npm run preview  # preview production build locally
```

See [DOCKER.md](DOCKER.md) for containerized development and unprivileged Nginx production builds (`docker compose --profile dev|prod up`).

## Project Structure

```text
.
├── astro.config.mjs             # Astro + React + Sitemap + Shiki dual-theme (dark/light) config
├── package.json                 # Unified Node/Astro/React dependencies (v5.0.0)
├── tsconfig.json                # TypeScript strict configuration
├── src/
│   ├── content.config.ts        # Zod-validated Markdown blog collection schema
│   ├── content/posts/           # Blog posts (YYYY-MM-DD-slug.md)
│   ├── layouts/                 # Clean-room Base, Page, Default, and Post layouts
│   ├── components/              # Navbar, Footer, HomeFeed, ThemeToggle, SearchModal, SeriesNavigator, Newsletter, DashboardApp (React)
│   ├── pages/                   # Site pages, pagination, [...slug], RSS (feed.xml), and JSON endpoints
│   ├── styles/                  # v5.0 Quiet Technical Journal Sass (Tactical dark + Clinical light) & standalone dashboard CSS
│   └── lib/                     # Site config and sanitized post helpers
├── public/
│   ├── CNAME                    # Custom domain (atakuzi.com)
│   ├── robots.txt               # Crawler rules & sitemap-index.xml reference
│   ├── manifest.json            # PWA web app manifest
│   ├── sw.js                    # Offline fallback service worker
│   ├── assets/                  # Images and vanilla JS (search, interactions)
│   └── projects/                # Standalone static projects (e.g., bunker-clearance)
├── .github/workflows/
│   ├── deploy.yml               # GitHub Pages Astro deployment workflow
│   └── ci.yml                   # Pull-request typecheck & build validation
├── DESIGN.md                    # v5.0 design system, tokens, themes, and component specification
├── DOCKER.md                    # Docker dev and production usage guide
├── SECURITY.md                  # Security policy and vulnerability reporting
├── Dockerfile                   # Multi-stage Node 22 -> unprivileged Nginx 1.27 (port 8080) build
├── docker-compose.yml           # Local dev and production container setup
└── LICENSE                      # MIT License (Copyright Ataz Labs)
```

## Authoring New Posts

Add a Markdown file in `src/content/posts/YYYY-MM-DD-post-slug.md`:

```yaml
---
title: "Post title"
subtitle: "Short supporting line"
date: YYYY-MM-DD
last-updated: YYYY-MM-DD # optional
category: devsecops      # ai | architecture | cybersecurity | delivery | development | devsecops | finance | gitops | projects
series: "Secure Delivery" # optional
summary: "One sentence used for cards, search, SEO, RSS, and related posts."
tags: [devsecops, security, automation]
share-img: /assets/img/hero/example.png # optional
featured: true           # optional (includes post on /recommended/)
toc: true                # optional (defaults to true)
full-width: false        # optional
---
```
