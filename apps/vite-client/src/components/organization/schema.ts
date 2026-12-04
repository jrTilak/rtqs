import { z } from 'zod'

export const organizationSchema = z.object({
  name: z.string().trim().min(1, 'Enter an organization name.'),
  slug: z.string(),
})

export const organizationWithSlugSchema = organizationSchema.extend({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and single hyphens.'),
})
