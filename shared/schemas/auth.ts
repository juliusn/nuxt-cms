import z from 'zod'

export const setupSchema = z.object({
  secret: z.string().min(1, 'Enter the installation secret').max(512)
}).strict()

export const githubIdentitySchema = z.object({
  id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  login: z.string().trim().min(1)
})
