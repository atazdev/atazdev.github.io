---
layout: page
title: Projects
subtitle: "Experiments, prototypes, and working notes"
---

<section class="resource-intro">
  <p class="profile-kicker">Project Index</p>
  <h2>Technical explorations and supporting work.</h2>
  <p>
    A collection of prototypes, research notes, and architectural experiments 
    connected to the journal.
  </p>
</section>

<div class="project-list">
  <section class="project-brief">
    <div class="brief-main">
      <span class="profile-kicker">Featured Game</span>
      <h3>Bunker Clearance: 5 Rungs Down</h3>
      <p>
        A zero-dependency interactive narrative, tactical puzzle, and escalating trivia
        descent beneath Fort Douaumont-IX — featuring handcrafted SVG viewports,
        real-time engineering trials, procedural Web Audio synthesis, and 42 trivia
        gates playable directly in the browser.
      </p>
      <div class="brief-actions">
        <a href="{{ '/projects/bunker-clearance/' | relative_url }}">Play Game</a>
        <a href="{{ '/2026-12-25-bunker-clearance/' | relative_url }}">Read Write-up</a>
        <a href="https://github.com/AmberAnt77/Bunker-Clearance" target="_blank" rel="noopener">View source</a>
      </div>
    </div>
    <div class="brief-sidebar">
      <div>
        <span class="sidebar-label">Payload</span>
        <ul class="tech-list">
          <li>HTML5</li>
          <li>SVG</li>
          <li>CSS3</li>
          <li>Vanilla JS</li>
          <li>Web Audio</li>
        </ul>
      </div>
      <div>
        <span class="sidebar-label">Status</span>
        <span class="status-value">// LIVE</span>
      </div>
    </div>
  </section>

  <section class="project-brief">
    <div class="brief-main">
      <span class="profile-kicker">Source Prototype</span>
      <h3>Dashboard Experiment</h3>
      <p>
        A Vite-based <a href="{{ '/dashboard/' | relative_url }}">operational dashboard</a> 
        prototype designed for exploring interface ideas separately from the main journal. 
        This prototype serves as a sandbox for high-fidelity UI experiments.
      </p>
      <div class="brief-actions">
        <a href="{{ '/dashboard/' | relative_url }}">Launch Dashboard</a>
        <a href="https://github.com/{{ site.repository }}/tree/main/dashboard" target="_blank" rel="noopener">View source</a>
      </div>
    </div>
    <div class="brief-sidebar">
      <div>
        <span class="sidebar-label">Payload</span>
        <ul class="tech-list">
          <li>React</li>
          <li>Vite</li>
          <li>Tailwind</li>
          <li>Lucide</li>
        </ul>
      </div>
      <div>
        <span class="sidebar-label">Status</span>
        <span class="status-value">// IN_PROTOTYPE</span>
      </div>
    </div>
  </section>

  <section class="project-brief">
    <div class="brief-main">
      <span class="profile-kicker">Design System</span>
      <h3>Modern Editorial V2</h3>
      <p>
        The current site design system: high-trust editorial surfaces, refined 
        typography scales, balanced grid layouts, and a content-first philosophy.
      </p>
      <div class="brief-actions">
        <a href="{{ '/resources' | relative_url }}">View resources</a>
      </div>
    </div>
    <div class="brief-sidebar">
      <div>
        <span class="sidebar-label">Payload</span>
        <ul class="tech-list">
          <li>Jekyll</li>
          <li>Inter</li>
          <li>JetBrains Mono</li>
        </ul>
      </div>
      <div>
        <span class="sidebar-label">Status</span>
        <span class="status-value">// PRODUCTION</span>
      </div>
    </div>
  </section>

  <section class="project-brief">
    <div class="brief-main">
      <span class="profile-kicker">Writing System</span>
      <h3>Knowledge Graph</h3>
      <p>
        The journal's series and topic navigation structure, designed to connect 
        recurring themes across security, DevSecOps, and architecture.
      </p>
      <div class="brief-actions">
        <a href="{{ '/tags' | relative_url }}">Browse topics</a>
      </div>
    </div>
    <div class="brief-sidebar">
      <div>
        <span class="sidebar-label">Payload</span>
        <ul class="tech-list">
          <li>Liquid</li>
          <li>Jekyll Series</li>
        </ul>
      </div>
      <div>
        <span class="sidebar-label">Status</span>
        <span class="status-value">// ACTIVE</span>
      </div>
    </div>
  </section>
</div>

{% assign date_format = site.date_format | default: "%B %-d, %Y" %}
{% assign project_posts = site.posts | where: "category", "projects" %}
{% if project_posts.size > 0 %}
<section class="topic-section" aria-labelledby="project-posts-heading">
  <div class="topic-section-header">
    <h2 id="project-posts-heading">Project Notes</h2>
    <span><a href="{{ '/categories' | relative_url }}#projects">Category: projects</a></span>
  </div>
  <div class="resource-grid">
    {% for post in project_posts %}
    <section class="resource-card category-projects">
      <span>{{ post.category }} · {{ post.date | date: date_format }}</span>
      <h3>{{ post.title }}</h3>
      <p>{{ post.summary | default: post.subtitle }}</p>
      <a href="{{ post.url | relative_url }}">Read note</a>
    </section>
    {% endfor %}
  </div>
</section>
{% endif %}
