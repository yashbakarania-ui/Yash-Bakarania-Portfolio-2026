import { z } from "zod";

export const ALLOWED_SERVICES = ["3D Animation", "Motion Graphics", "AI Storytelling", "Editing", "Other"];
export const ALLOWED_BUDGETS = ["< $5k", "$5k–$15k", "$15k–$40k", "$40k+"];

export const InquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  company: z.string().trim().max(160).optional().default(""),
  service: z.enum(ALLOWED_SERVICES),
  budget: z.enum(ALLOWED_BUDGETS),
  message: z.string().trim().min(5).max(3000)
});

export const LoginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

export const WorkSchema = z.object({
  index: z.string().optional().default(""),
  title: z.string().min(1),
  client: z.string().optional().default(""),
  year: z.string().optional().default(""),
  category: z.string().optional().default(""),
  span: z.enum(["small", "large"]).default("small"),
  poster: z.string().optional().default(""),
  video_url: z.string().optional().default(""),
  desc: z.string().optional().default(""),
  order: z.coerce.number().int().default(0)
});

export const ShowreelSchema = z.object({
  title: z.string().default("Showreel — 2025"),
  duration: z.string().default(""),
  poster: z.string().default(""),
  youtube_id: z.string().default("")
});

export const TestimonialSchema = z.object({
  quote: z.string().min(1),
  name: z.string().min(1),
  role: z.string().optional().default(""),
  order: z.coerce.number().int().default(0)
});

export const ServiceSchema = z.object({
  number: z.string().optional().default(""),
  title: z.string().min(1),
  blurb: z.string().optional().default(""),
  tags: z.array(z.string()).optional().default([]),
  order: z.coerce.number().int().default(0)
});

export const SkillSchema = z.object({
  name: z.string().min(1),
  level: z.coerce.number().int().min(0).max(100).default(80),
  family: z.string().optional().default(""),
  years: z.coerce.number().int().min(0).max(80).default(1),
  order: z.coerce.number().int().default(0)
});

export const ExperienceSchema = z.object({
  role: z.string().min(1),
  company: z.string().min(1),
  period: z.string().optional().default(""),
  duration: z.string().optional().default(""),
  current: z.coerce.boolean().optional().default(false),
  summary: z.string().optional().default(""),
  highlights: z.array(z.string()).optional().default([]),
  order: z.coerce.number().int().default(0)
});

export const JourneySchema = z.object({
  year: z.string().min(1),
  chapter: z.string().optional().default(""),
  title: z.string().min(1),
  body: z.string().optional().default(""),
  tag: z.string().optional().default(""),
  order: z.coerce.number().int().default(0)
});

export const SEOSchema = z.object({
  title: z.string().default("Yash Bakarania — Motion Artist"),
  description: z.string().default(""),
  keywords: z.string().default(""),
  og_image: z.string().default(""),
  og_url: z.string().default(""),
  twitter_handle: z.string().default(""),
  theme_color: z.string().default("#FF5F1F"),
  favicon_url: z.string().default("")
});

export const SocialItemSchema = z.object({
  order: z.coerce.number().int().default(0),
  label: z.string().min(1),
  handle: z.string().default(""),
  url: z.string().default("#"),
  status: z.enum(["live", "soon"]).default("live")
});

export const SocialsSchema = z.object({
  items: z.array(SocialItemSchema).default([])
});
