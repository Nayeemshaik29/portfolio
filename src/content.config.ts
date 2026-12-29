import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    project: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    summary: z.string(),
    order: z.number(),
    stack: z.array(z.string()),
    repo: z.string().url(),
    status: z.string(),
    highlights: z.array(z.string()),
    flow: z.array(z.object({ label: z.string(), note: z.string() })).default([]),
    category: z.enum(['Microservices', 'Backend', 'DevOps', 'Full-stack']),
  }),
});

const link = z.object({ label: z.string(), url: z.string().url() });
const news = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/news' }),
  schema: z.object({
    edition: z.number(),
    date: z.coerce.date(),
    title: z.string(),
    tagline: z.string(),
    lead: z.object({
      kicker: z.string(),
      headline: z.string(),
      dek: z.string(),
      body: z.array(z.string()),
      diagram: z.string().optional(),
      caption: z.string().optional(),
      sources: z.array(link),
    }),
    stories: z.array(z.object({
      kicker: z.string(),
      headline: z.string(),
      body: z.array(z.string()),
      diagram: z.string().optional(),
      caption: z.string().optional(),
      sources: z.array(link),
    })),
    briefs: z.array(z.object({ text: z.string(), source: link })),
    glossary: z.array(z.object({ term: z.string(), meaning: z.string() })),
    watch: z.array(z.string()).default([]),
    careers: z.object({
      headline: z.string(),
      intro: z.string(),
      tracks: z.array(z.object({
        name: z.string(),
        roles: z.array(z.object({ role: z.string(), note: z.string(), tag: z.enum(['hot', 'rising', 'steady', 'new']).default('steady') })),
      })),
      prepare: z.array(z.string()),
      sources: z.array(link),
    }).optional(),
  }),
});

export const collections = { blog, projects, news };
