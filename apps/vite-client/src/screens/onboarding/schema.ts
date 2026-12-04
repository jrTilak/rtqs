import { z } from 'zod'

export const organizationSchema = z.object({
  name: z.string().trim().min(1, 'Enter an organization name.'),
})
