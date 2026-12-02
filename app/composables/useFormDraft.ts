import { computed, ref, watch } from 'vue'
import type { ZodType } from 'zod'
import { areFormValuesEqual } from '../utils/form-values'

export function useFormDraft<T extends object>(createDraft: () => T, schema: Pick<ZodType, 'safeParse'>) {
  const initialState = computed(createDraft)
  const state = ref<T>(createDraft())
  const resetVersion = ref(0)
  const hasChanges = computed(() => !areFormValuesEqual(state.value, initialState.value))
  const canSubmit = computed(() => hasChanges.value && schema.safeParse(state.value).success)

  function reset() {
    state.value = createDraft()
    resetVersion.value++
  }

  watch(initialState, reset)

  return { state, hasChanges, canSubmit, resetVersion, reset }
}
