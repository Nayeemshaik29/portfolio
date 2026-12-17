---
title: NoScamBro
tagline: A free AI career agent that helps IT freshers in India find real jobs and avoid fake ones.
summary: A Spring Boot and React PWA with learning roadmaps, job matching from public company boards, a recruiter-email assistant with scam checks and a skill-gap engine, running on free tiers only.
order: 0
category: Full-stack
status: Live
repo: https://github.com/Nayeemshaik29/fresherpilot
stack: [Java 21, Spring Boot 4, React 19, Vite, TypeScript, PostgreSQL, pgvector, Flyway, Gemini, Groq, Gmail API, PWA]
highlights:
  - Scam checks on recruiter emails are plain rules, not a model guess, and the app never sends anything on its own. Only an explicit send action does.
  - Jobs come from legal public sources (company boards on Greenhouse, Lever, Ashby and SmartRecruiters) and are scored against the student's skills.
  - A skill-gap engine joins the two halves, so a missing skill in a job points straight to a learning roadmap step.
  - Background work runs on a Postgres-backed task queue using SKIP LOCKED, with stuck-task recovery.
  - Every AI call goes through one gateway with caching, a daily budget, an audit trail and a Gemini-to-Groq fallback. Personal data reaches a model only when allowed.
  - Gmail tokens are encrypted with AES-GCM, and the browser extension gets its own narrowly scoped token.
  - Installable on Android and iOS, with layouts tested at 200% text size on small phones.
flow:
  - { label: "Learn", note: "Roadmaps for freshers with progress and streaks." }
  - { label: "Find jobs", note: "Public company boards are ingested, classified and matched to the student's skills." }
  - { label: "Close the gap", note: "The skill-gap engine turns missing skills into the next roadmap steps." }
  - { label: "Check the inbox", note: "Recruiter emails are scored for scam signals with rules only; replies are drafted for the student to approve." }
  - { label: "Track and practise", note: "Applications move through a tracker, and a mock interview prepares the next round." }
---

## Why I built it

Freshers get a lot of fake offers: fees for a "joining kit", personal Gmail addresses pretending to be a company, jobs that do not exist on the real careers page. NoScamBro puts the job search, the learning plan and the scam checks in one free app.

## How the scam check works

It is deliberately boring. Rules look at the sender domain against the company's own domain, requests for money, free-mail senders and whether the role exists on the official board. Rules are explainable, repeatable and cheap, so the student can see why an email looks risky. A model only helps with drafting, and only on text the student chooses to share.

## Engineering notes

- **Free tiers only.** The app runs on Render and Supabase with a keep-alive ping, because the target users cannot pay for anything.
- **No auto-send.** The only code path that sends email is an explicit user action.
- **Data is data.** Text from resumes, emails and job posts is placed inside delimiters for the model and its output is validated, so instructions hidden in an email cannot steer the app.
- **Quality gates.** The interview question bank has tests that check sample answers cover their own key points, and the UI is tested on Pixel 7 and iPhone 14 layouts.

The live app is at [noscambro.onrender.com](https://noscambro.onrender.com).
