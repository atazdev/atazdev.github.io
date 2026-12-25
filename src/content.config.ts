import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    date: z.coerce.date(),
    'last-updated': z.coerce.date().optional(),
    category: z.string().optional(),
    series: z.string().optional(),
    summary: z.string().optional(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().optional(),
    'full-width': z.boolean().optional(),
    'resource-index': z.boolean().optional(),
    'resource-theme': z.string().optional(),
    'share-img': z.string().optional(),
    toc: z.boolean().optional(),
    layout: z.string().optional(),
  }),
});

export const collections = { posts };
