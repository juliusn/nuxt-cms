import { useFetch } from '#imports'

export function useSiteSettings() {
  return useFetch('/api/site', {
    key: 'site-settings',
    transform: response => response.settings
  })
}
