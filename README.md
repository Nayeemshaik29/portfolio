<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/banner-light.svg">
    <img src=".github/assets/banner-dark.svg" width="100%" alt="Portfolio: cards for a project, a blog post and a freelance service slide in.">
  </picture>
</p>

The personal site and blog of Shaik Nayeem Basha, a Java backend engineer working with Spring Boot, microservices and Kafka. It is a static [Astro](https://astro.build) site with a few small serverless functions for visitor features.

[![Live](https://img.shields.io/badge/live-nayeem--shaik.vercel.app-B93A63?labelColor=2B1F1A)](https://nayeem-shaik.vercel.app)
![Astro](https://img.shields.io/badge/Astro-7-2B1F1A?logo=astro&logoColor=F3A6B8)
![React](https://img.shields.io/badge/React-19-2B1F1A?logo=react&logoColor=9ED8C6)
![Tailwind](https://img.shields.io/badge/Tailwind-4-2B1F1A?logo=tailwindcss&logoColor=F3A6B8)
![Three.js](https://img.shields.io/badge/Three.js-0.186-2B1F1A?logo=threedotjs&logoColor=9ED8C6)

## What is on the site

| Page | What it shows |
|---|---|
| Home | 3D hero scene, experience, skills, certifications, an idempotency demo, and a visitor wall |
| Projects | Six case studies: SentinelBank, SoftLaunch, Skillora, BookingBlock, CI/CD Playground and a Kafka location tracker |
| Blog | Four posts, with an RSS feed (`/rss.xml`) |
| Freelance | Services, pricing tabs, process and FAQ |
| Feedback and booked | A client feedback form unlocked by a one-time code |
| Admin | A private view of visitor data, protected by a PIN |

Light and dark themes, a sitemap, Open Graph images and Vercel Analytics are included.

## How it fits together

```mermaid
flowchart LR
    V["Visitor"] --> S["Static pages<br/>Astro on Vercel"]
    S --> H["React islands<br/>3D scene, pricing tabs, FAQ, nav"]
    S -->|fetch| API["Serverless functions /api"]
    API --> R[("Upstash Redis<br/>via REST")]
    A["Admin page"] -->|PIN in the request body| API
    C["content/ and data/<br/>Markdown and TypeScript"] --> S
```

The serverless functions in `api/`:

| Function | What it does |
|---|---|
| `hit` | Counts a visit. Stores only a number, nothing about the visitor. |
| `hi` | Lets a visitor leave their name, stored privately. |
| `wall` | Returns totals and the names of people who ticked "show my name". |
| `admin` | Returns private data. It needs `ADMIN_PIN`, sent in the body and never in the URL. |

If Redis is not configured, the visitor features stay off and the rest of the site works.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # writes to dist/ (17 pages)
npm run preview    # serve the production build
```

### Settings

| Variable | Purpose |
|---|---|
| `SITE_URL` | Public URL used for the sitemap and links. Defaults to `https://nayeem-shaik.vercel.app`. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Redis for visitor features. Vercel's Upstash integration sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`, which also work. |
| `ADMIN_PIN` | Turns on the admin page. |

## Edit the content

| What | Where |
|---|---|
| Name, bio, experience, skills, links | `src/data/profile.ts` |
| Project case studies | `src/content/projects/*.md` |
| Blog posts | `src/content/blog/*.md` (set `draft: true` to hide) |
| Services, pricing, FAQ | `src/data/services.ts` |
| Testimonials and client codes | `src/data/feedback.ts`, `node scripts/new-client-code.mjs "Client Name"` |
| "More on GitHub" repos | `src/data/repos.json` and `moreRepos` in `profile.ts` |
| Resume | `public/resume.pdf` |

## Deploy

Every push to `main` is deployed by Vercel (framework preset: Astro).

## Project structure

```
src/pages/        routes: home, blog, projects, freelance, feedback, admin, rss
src/components/   Astro components, React islands (react/) and UI primitives (ui/)
src/content/      blog and project Markdown
src/data/         profile, services, feedback and repo lists
api/              serverless functions for visitor features
scripts/          one-time client code generator
```

## Author

**Shaik Nayeem Basha**, Associate Software Engineer.
[GitHub](https://github.com/Nayeemshaik29) · [LinkedIn](https://www.linkedin.com/in/nayeem-shaik29/)
