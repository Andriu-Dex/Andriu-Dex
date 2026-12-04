import {z} from 'zod';

const line = (limit = 150) => z.string().trim().min(1).max(limit);
const localized = (limit: number) => z.object({es:line(limit), en:line(limit)});
const tags = z.array(line(45)).max(16);
const details = z.array(line(400)).max(12);

export const portfolioSchema = z.object({
  profile: z.object({
    name: line(80),
    email: z.email().max(180),
    github: z.string().regex(/^https:\/\/github\.com\/[A-Za-z0-9-]+\/?$/),
    photo: z.string().regex(/^(?:\/(?:uploads\/[a-zA-Z0-9_.-]+|profile\.webp))?$/),
    role: localized(150),
    intro: localized(440),
    bio: localized(1800),
    education: localized(250),
    experience: z.array(z.object({
      organization: line(), title: localized(150), period: line(100), description: localized(1000),
    })).max(20).default([]),
    skills: z.array(z.object({title: localized(100), description: localized(350), tools: tags})).max(12).default([]),
  }),
  projects: z.array(z.object({
    title: line(), repo: line(100).regex(/^[a-zA-Z0-9_.-]+$/), symbol: line(10),
    workflow: localized(180), summary: localized(180), description: localized(630),
    features: z.object({es: details, en: details}), tags,
  })).max(24).refine(items => new Set(items.map(project => project.repo.toLowerCase())).size === items.length, {
    message: 'Los repositorios de los proyectos deben ser distintos.',
  }),
});

export type Portfolio = z.infer<typeof portfolioSchema>;
export type ContentLocale = 'es' | 'en';
