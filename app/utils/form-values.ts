export function areFormValuesEqual(current: unknown, initial: unknown): boolean {
  if (Object.is(current, initial)) return true
  if (typeof File !== 'undefined' && (current instanceof File || initial instanceof File)) return false

  if (Array.isArray(current) || Array.isArray(initial)) {
    return Array.isArray(current) && Array.isArray(initial)
      && current.length === initial.length
      && current.every((value, index) => areFormValuesEqual(value, initial[index]))
  }

  if (!current || !initial || typeof current !== 'object' || typeof initial !== 'object') return false

  const currentEntries = Object.entries(current).filter(([, value]) => value !== undefined)
  const initialEntries = Object.entries(initial).filter(([, value]) => value !== undefined)
  return currentEntries.length === initialEntries.length
    && currentEntries.every(([key, value]) => Object.hasOwn(initial, key)
      && areFormValuesEqual(value, Reflect.get(initial, key)))
}
