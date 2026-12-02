export function resolveSeoImageUrl(src: string | undefined, origin: string): string | undefined {
  if (!src) return undefined

  try {
    const url = new URL(src, origin)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : undefined
  } catch {
    return undefined
  }
}
