import { computed, inject, provide, ref } from 'vue'
import type { ComputedRef, InjectionKey } from 'vue'

type FormPending = {
  pending: ComputedRef<boolean>
  run: <T>(request: () => Promise<T>) => Promise<T>
}

const formPendingKey: InjectionKey<FormPending> = Symbol('form-pending')

export function useFormPending(): FormPending {
  const parent = inject(formPendingKey, undefined)
  if (parent) return parent

  const requests = ref(0)
  const pending = computed(() => requests.value > 0)

  async function run<T>(request: () => Promise<T>): Promise<T> {
    requests.value++
    try {
      return await request()
    } finally {
      requests.value--
    }
  }

  const state = { pending, run }
  provide(formPendingKey, state)
  return state
}
