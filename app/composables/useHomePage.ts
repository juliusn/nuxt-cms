import { useFetch } from '#imports'

export function useHomePage() {
  return useFetch('/api/home-page', { key: 'home-page' })
}
