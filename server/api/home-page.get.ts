import { defineEventHandler, setHeader } from 'h3'
import { getHomePage } from '../utils/home-page'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  return getHomePage()
})
