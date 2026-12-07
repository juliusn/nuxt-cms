import z from 'zod'
import { imageDraftSchema, imageInputSchema, imageSchema } from './image'

const expandable = z.boolean().default(false)

export const sectionImageSchema = imageSchema.extend({ expandable })
export const sectionImageInputSchema = imageInputSchema.extend({ expandable })
export const sectionImageDraftSchema = imageDraftSchema.safeExtend({ expandable })
