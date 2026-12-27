import {z} from 'zod';

const line = (limit = 150) => z.string().trim().min(1).max(limit);
const localized = (limit: number) => z.object({es:line(limit), en:line(limit)});
const tags = z.array(line(45)).max(16);
const details = z.array(line(400)).max(12);
// Optional fields arrive as '' from the editor's empty inputs.
const blank = z.literal('');
// Case study text may be left empty in the editor.
const optionalText = z.object({es:z.string().trim().max(600), en:z.string().trim().max(600)});
const logo = z.string().regex(/^\/logos\/[a-zA-Z0-9_-]+\.(?:png|webp|svg)$/).or(z.literal('')).optional();
const optionalLink = z.url({protocol:/^https$/}).max(300).or(blank).optional();

export const portfolioSchema = z.object({
  profile: z.object({
    name: line(80),
    legalName: line(120).or(blank).optional(),
    email: z.email().max(180),
    github: z.string().regex(/^https:\/\/github\.com\/[A-Za-z0-9-]+\/?$/),
    linkedin: z.string().regex(/^https:\/\/(?:www\.)?linkedin\.com\/in\/[\w%-]+\/?$/).or(blank).optional(),
    website: optionalLink,
    location: line(120).or(blank).optional(),
    phone: z.string().trim().regex(/^\+?[\d ()-]{7,20}$/).or(blank).optional(),
    photo: z.string().regex(/^(?:\/(?:uploads\/[a-zA-Z0-9_.-]+|profile\.webp))?$/),
    role: localized(150),
    intro: localized(440),
    bio: localized(1800),
    education: localized(250),
    languages: localized(200).optional(),
    availability: localized(200).optional(),
    experience: z.array(z.object({
      organization: line(), title: localized(150), period: line(100), description: localized(1000), logo, tags: tags.optional(),
    })).max(20).default([]),
    certifications: z.array(z.object({
      name: line(200), issuer: line(), date: line(60), logo,
    })).max(20).default([]),
    skills: z.array(z.object({title: localized(100), description: localized(350), tools: tags})).max(12).default([]),
  }),
  projects: z.array(z.object({
    logo,
    title: line(), repo: line(100).regex(/^[a-zA-Z0-9_.-]+$/), symbol: line(10),
    workflow: localized(180), summary: localized(180), description: localized(630),
    features: z.object({es: details, en: details}), tags, demo: optionalLink,
    // Overrides the repository link when it is not under the profile's GitHub account.
    repoUrl: optionalLink,
    // A project with a problem statement is shown as a full case study.
    caseStudy: z.object({problem: optionalText, work: optionalText, result: optionalText}).optional(),
    // false keeps the project on the website only.
    inResume: z.boolean().optional(),
    // Screenshot for the printed portfolio, served from public/projects.
    image: z.string().regex(/^\/projects\/[a-zA-Z0-9_-]+\.(?:webp|jpe?g|png)$/).or(blank).optional(),
  })).max(24).refine(items => new Set(items.map(project => project.repo.toLowerCase())).size === items.length, {
    message: 'Los repositorios de los proyectos deben ser distintos.',
  }),
});

export type Portfolio = z.infer<typeof portfolioSchema>;
export type ContentLocale = 'es' | 'en';
