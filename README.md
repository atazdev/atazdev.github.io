# atazdev.github.io

Personal website and technical journal built with **Astro**, **TypeScript**, and **React** (unified build with custom Ataz Labs layouts, design tokens, and interactive operational dashboard).

## Local Development

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # astro check && astro build -> dist/
npm run preview  # preview production build locally
```

## Project Structure

```text
.
├── astro.config.mjs             # Astro + React + Sitemap configuration
├── package.json                 # Unified Node/Astro/React dependencies
├── tsconfig.json                # TypeScript strict configuration
├── src/
│   ├── content.config.ts        # Zod-validated Markdown blog collection schema
│   ├── content/posts/           # Blog posts (YYYY-MM-DD-slug.md)
│   ├── layouts/                 # Clean-room Base, Page, Default, and Post layouts
│   ├── components/              # Navbar, Footer, SearchModal, Newsletter, DashboardApp (React)
│   ├── pages/                   # Site pages, pagination, [slug], RSS, and JSON endpoints
│   ├── styles/                  # Modern Editorial V2 Sass design system + dashboard CSS
│   └── lib/                     # Site config and post helpers
├── public/
│   ├── CNAME                    # Custom domain (atakuzi.com)
│   ├── assets/                  # Images and vanilla JS (search, interactions)
│   └── projects/                # Standalone static projects (e.g., bunker-clearance)
├── .github/workflows/
│   ├── deploy.yml               # GitHub Pages Astro deployment workflow
│   └── ci.yml                   # Pull-request typecheck & build validation
├── Dockerfile                   # Multi-stage Node 22 -> Nginx 1.27 build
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
category: devsecops
series: "Secure Delivery"
summary: "One sentence used for cards, search, SEO, and related posts."
tags: [devsecops, security, automation]
---
```
