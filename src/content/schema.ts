import { z } from 'zod'

import { CATEGORY_KEYS } from './categories'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const localImagePattern = /^\/images\/(?:[a-z0-9_-][a-z0-9._-]*\/)*[a-z0-9_-][a-z0-9._-]*\.(?:avif|gif|jpe?g|png|webp)$/i

const nonemptyStringSchema = z.string().trim().min(1)

function isCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false

  const [, year, month, day] = match
  const parsed = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  return parsed.toISOString().slice(0, 10) === value
}

const calendarDateSchema = z.string().refine(isCalendarDate, {
  message: 'Article dates must be valid YYYY-MM-DD calendar dates.',
})

const slugSchema = z.string().regex(slugPattern, {
  message: 'Article slug must be a lowercase URL-safe segment.',
})

const relatedReferenceSchema = z.string().trim().min(1).refine((reference) => {
  const segments = reference.split('/')
  return segments.length === 1
    ? slugPattern.test(segments[0])
    : segments.length === 2
      && (CATEGORY_KEYS as readonly string[]).includes(segments[0])
      && slugPattern.test(segments[1])
}, {
  message: 'Related article references must be a slug or category/slug.',
})

const articleSeoSchema = z.object({
  title: nonemptyStringSchema.optional(),
  description: nonemptyStringSchema.optional(),
}).strict().refine((seo) => seo.title !== undefined || seo.description !== undefined, {
  message: 'SEO overrides must contain a title or description.',
})

export type ArticleSeo = Readonly<z.infer<typeof articleSeoSchema>>

export const articleFrontmatterSchema = z.object({
  title: nonemptyStringSchema,
  description: nonemptyStringSchema,
  slug: slugSchema,
  locale: z.literal('en'),
  category: z.enum(CATEGORY_KEYS),
  updatedAt: calendarDateSchema,
  publishedAt: calendarDateSchema,
  image: z.string().regex(localImagePattern, {
    message: 'Article image must be a canonical raster path beneath /images/.',
  }),
  imageAlt: nonemptyStringSchema,
  draft: z.boolean(),
  order: z.number().int().nonnegative(),
  tags: z.array(nonemptyStringSchema).optional(),
  featured: z.boolean().optional(),
  related: z.array(relatedReferenceSchema).optional(),
  seo: articleSeoSchema.optional(),
}).strict()

export type ArticleFrontmatter = Readonly<z.infer<typeof articleFrontmatterSchema>>
