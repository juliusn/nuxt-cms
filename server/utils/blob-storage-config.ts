import z from 'zod'
import type { S3DriverOptions } from '@nuxthub/core/blob/drivers/s3'

const runtimeValue = z.string().trim().min(1).refine(value => value !== '[SENSITIVE]')
const storageEnvSchema = z.object({
  AWS_ENDPOINT_URL_S3: z.url({ protocol: /^https?$/ }),
  AWS_REGION: runtimeValue,
  AWS_ACCESS_KEY_ID: runtimeValue,
  AWS_SECRET_ACCESS_KEY: runtimeValue
})

export function getS3StorageOptions(env: NodeJS.ProcessEnv): S3DriverOptions | undefined {
  if (!env.AWS_ENDPOINT_URL_S3 && env.VERCEL !== '1') return undefined

  const result = storageEnvSchema.safeParse(env)
  if (!result.success) {
    const keys = result.error.issues.map(issue => issue.path.join('.'))
    throw new Error(`Image storage requires valid runtime values for: ${keys.join(', ')}. Vercel [SENSITIVE] placeholders cannot be used.`)
  }

  return {
    bucket: 'media',
    endpoint: result.data.AWS_ENDPOINT_URL_S3,
    region: result.data.AWS_REGION,
    accessKeyId: result.data.AWS_ACCESS_KEY_ID,
    secretAccessKey: result.data.AWS_SECRET_ACCESS_KEY
  }
}
