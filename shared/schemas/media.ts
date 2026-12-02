import z from 'zod'
import { imageFileSchema, imageMetadataSchema } from './image'

export const mediaParams = z.object({ id: z.uuid().toLowerCase() })
export const mediaMetadataSchema = imageMetadataSchema.strict()
const mediaUploadSchema = mediaMetadataSchema.extend({ file: imageFileSchema })
export const mediaUploadFormSchema = z.object({ image: mediaUploadSchema })
export type MediaMetadata = z.output<typeof mediaMetadataSchema>
export type MediaUpload = z.output<typeof mediaUploadSchema>
