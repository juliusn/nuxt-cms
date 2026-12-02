import { defineEventHandler, setHeader } from 'h3'
import { getSiteSettings } from '../utils/site-settings'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  return { settings: await getSiteSettings() }
})
