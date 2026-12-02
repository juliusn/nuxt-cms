import assert from 'node:assert/strict'
import { test } from 'node:test'
import { effectScope, nextTick, ref } from 'vue'
import { useFormDraft } from '../app/composables/useFormDraft'
import { areFormValuesEqual } from '../app/utils/form-values'
import { pageDraftSchema, pageToDraft } from '../shared/schemas/page-form'
import type { Page } from '../shared/types/content'

const page: Page = { slug: 'about', navigationLabel: 'About', blocks: [] }

test('drafts enable submission only for changed, valid values without changing saved content', () => {
  const scope = effectScope()
  try {
    scope.run(() => {
      const { state, hasChanges, canSubmit } = useFormDraft(() => pageToDraft(page), pageDraftSchema)
      assert.equal(hasChanges.value, false)
      assert.equal(canSubmit.value, false)

      state.value.navigationLabel = '   '
      assert.equal(hasChanges.value, true)
      assert.equal(canSubmit.value, false)
      state.value.navigationLabel = 'Our story'
      assert.equal(canSubmit.value, true)
      assert.equal(page.navigationLabel, 'About')

      state.value.navigationLabel = page.navigationLabel
      assert.equal(hasChanges.value, false)
      assert.equal(canSubmit.value, false)
      state.value.seo = { title: '' }
      assert.equal(canSubmit.value, false)
      state.value.seo.title = 'About us'
      assert.equal(canSubmit.value, true)
    })
  } finally {
    scope.stop()
  }
})

test('reset removes added optional fields and files and prepares fields for remounting', () => {
  const scope = effectScope()
  try {
    scope.run(() => {
      const { state, reset, resetVersion, hasChanges } = useFormDraft(() => pageToDraft(page), pageDraftSchema)
      state.value.header = { title: 'Added header' }
      state.value.seo = { title: 'SEO', image: { file: new File(['image'], 'image.png', { type: 'image/png' }), alt: '' } }
      state.value.blocks.push({ id: 'section', type: 'section', content: { features: [] } })
      assert.equal(hasChanges.value, true)

      reset()
      assert.deepEqual(state.value, pageToDraft(page))
      assert.equal(state.value.header, undefined)
      assert.equal(state.value.seo, undefined)
      assert.equal(state.value.blocks.length, 0)
      assert.equal(hasChanges.value, false)
      assert.equal(resetVersion.value, 1)
    })
  } finally {
    scope.stop()
  }
})

test('a successful save replaces both the draft and its reset baseline', async () => {
  const scope = effectScope()
  const saved = ref<Page>(page)
  try {
    const form = scope.run(() => useFormDraft(() => pageToDraft(saved.value), pageDraftSchema))!
    form.state.value.header = { title: 'Draft title' }
    saved.value = { ...page, header: { title: 'Saved title' } }
    await nextTick()

    assert.equal(form.state.value.header?.title, 'Saved title')
    assert.equal(form.hasChanges.value, false)
    assert.equal(form.canSubmit.value, false)
    assert.equal(form.resetVersion.value, 1)
    form.state.value.header!.title = 'Unsaved title'
    assert.equal(saved.value.header?.title, 'Saved title')
    form.reset()
    assert.equal(form.state.value.header?.title, 'Saved title')
  } finally {
    scope.stop()
  }
})

test('form equality ignores omitted optional properties but preserves list order and file identity', () => {
  assert.equal(areFormValuesEqual({ name: 'Site' }, { name: 'Site', logo: undefined }), true)
  assert.equal(areFormValuesEqual({ b: 2, a: 1 }, { a: 1, b: 2 }), true)
  assert.equal(areFormValuesEqual([{ id: 'a' }, { id: 'b' }], [{ id: 'b' }, { id: 'a' }]), false)
  assert.equal(areFormValuesEqual([], {}), false)
  assert.equal(areFormValuesEqual(undefined, null), false)
  const file = new File(['image'], 'image.png', { type: 'image/png' })
  const duplicate = new File(['image'], 'image.png', { type: 'image/png' })
  assert.equal(areFormValuesEqual({ file }, { file }), true)
  assert.equal(areFormValuesEqual({ file }, { file: duplicate }), false)
  assert.equal(areFormValuesEqual({ file }, { file: null }), false)
})
