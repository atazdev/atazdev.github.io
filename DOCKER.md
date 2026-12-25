# Docker Setup for Ataz Labs (Astro)

Multi-stage Docker configuration for running the Astro site in development or production (Nginx).

## Quick Start

### Development Mode
```bash
docker compose --profile dev up
```
Access the site at http://localhost:4321

### Production Mode
```bash
docker compose --profile prod up
```
Access the site at http://localhost:8080
