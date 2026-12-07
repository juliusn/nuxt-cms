import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ZodType } from 'zod'
import { imageDraftSchema, imageFileSchema } from '../shared/schemas/image'
import { mediaMetadataSchema, mediaParams, mediaUploadFormSchema } from '../shared/schemas/media'
import { createPageFormData, pageContentDraftSchema, pageContentToDraft, pageDraftSchema, pageToDraft } from '../shared/schemas/page-form'
import { pageContentInputSchema, pageInputSchema } from '../shared/schemas/page-input'
import { normalizePageSlug, pageContentSchema, pageSlugMaxLength, pageSchema } from '../shared/schemas/page'
import { createSiteFormData, siteDraftSchema, siteInputSchema, siteToDraft } from '../shared/schemas/site-settings'

const imageId = '01234567-89ab-4def-8123-456789abcdef'
const image = { src: `/api/media/${imageId}`, alt: 'Saved alternative text' }
const page = { slug: 'about', navigationLabel: 'About', blocks: [] }
const file = (type = 'image/png', size = 1) => new File([new Uint8Array(size)], 'image', { type })

function issues(schema: ZodType, value: unknown) {
  const result = schema.safeParse(value)
  if (result.success) assert.fail('Expected validation to reject this input')
  return result.error.issues.map(issue => issue.path.join('.'))
}

test('ordinary page routes enforce slug rules and exclude the homepage and admin routes', () => {
  assert.equal(normalizePageSlug('  My--New ! Page  '), 'my-newpage')
  assert.equal(pageInputSchema.parse({ ...page, slug: 'MY--PAGE!' }).slug, 'my-page')
  for (const slug of ['a', 'about-us', 'a1-b2', 'a'.repeat(pageSlugMaxLength)]) {
    assert.equal(pageInputSchema.safeParse({ ...page, slug }).success, true, slug)
  }
  for (const slug of ['/', '', ' ', '-about', 'about-', 'a'.repeat(pageSlugMaxLength + 1), 'admin', 'ADMIN!']) {
    assert.ok(issues(pageInputSchema, { ...page, slug }).includes('slug'), slug)
  }
})

test('page and site required text rejects whitespace and applies the site name limit', () => {
  for (const navigationLabel of ['', '   ']) {
    assert.ok(issues(pageDraftSchema, { ...page, navigationLabel }).includes('navigationLabel'))
  }
  for (const name of ['', '   ', 'a'.repeat(121)]) {
    assert.ok(issues(siteDraftSchema, { name }).includes('name'))
    assert.ok(issues(siteInputSchema, { name }).includes('name'))
  }
  assert.equal(siteDraftSchema.parse({ name: ' Brand ' }).name, 'Brand')
  assert.equal(siteDraftSchema.safeParse({ name: 'a'.repeat(120) }).success, true)
})

test('content links preserve relative URLs and supported navigation protocols', () => {
  for (const to of ['', '/', '/about?from=home#team', './team', '../contact', '?page=2', '#features', '//example.com/path', 'https://example.com', 'http://localhost:3000', 'mailto:hello@example.com', 'tel:+358123456789']) {
    const blocks = [
      { id: 'section', type: 'section', content: { features: [{ to }] } },
      { id: 'cards', type: 'featureCardBlock', cards: [{ to, features: [{ to }] }] }
    ]
    for (const schema of [pageSchema, pageInputSchema, pageDraftSchema, pageContentSchema, pageContentInputSchema, pageContentDraftSchema]) {
      assert.equal(schema.safeParse({ ...page, blocks }).success, true, to)
    }
  }
  const saved = pageInputSchema.parse({
    ...page, blocks: [{ id: 'section', type: 'section', content: { features: [{ to: ' /about ' }] } }]
  })
  const section = saved.blocks[0]!
  if (section.type === 'section') assert.equal(section.content.features[0]?.to, '/about')
})

test('executable and unsupported links are rejected at every content field path', () => {
  for (const to of ['javascript:alert(1)', 'JAVASCRIPT:alert(1)', 'java\nscript:alert(1)', 'java\tscript:alert(1)', '\u0000javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:msgbox(1)', 'file:///etc/passwd', 'blob:https://example.com/id', 'ftp://example.com', 'http://[']) {
    const blocks = [
      { id: 'section', type: 'section', content: { features: [{ to }] } },
      { id: 'cards', type: 'featureCardBlock', cards: [{ to, features: [{ to }] }] }
    ]
    for (const schema of [pageSchema, pageInputSchema, pageDraftSchema, pageContentSchema, pageContentInputSchema, pageContentDraftSchema]) {
      const paths = issues(schema, { ...page, blocks })
      for (const path of ['blocks.0.content.features.0.to', 'blocks.1.cards.0.to', 'blocks.1.cards.0.features.0.to']) {
        assert.ok(paths.includes(path), `${to}: ${path}`)
      }
    }
  }
})

test('optional SEO needs a title when present, with errors at the form field paths', () => {
  for (const title of ['', '   ']) {
    assert.ok(issues(pageDraftSchema, { ...page, seo: { title } }).includes('seo.title'))
    assert.ok(issues(siteDraftSchema, { name: 'Brand', seo: { title } }).includes('seo.title'))
  }
  assert.equal(pageDraftSchema.safeParse(page).success, true)
  assert.equal(siteDraftSchema.safeParse({ name: 'Brand' }).success, true)
  assert.equal(pageDraftSchema.parse({ ...page, seo: { title: ' Title ' } }).seo?.title, 'Title')
})

test('block IDs and types are validated in saved, request, and draft schemas', () => {
  const section = { id: 'section', type: 'section', content: { features: [] } }
  for (const schema of [pageSchema, pageInputSchema, pageDraftSchema, pageContentSchema, pageContentInputSchema, pageContentDraftSchema]) {
    assert.ok(issues(schema, { ...page, blocks: [section, section] }).includes('blocks.1.id'))
    assert.ok(issues(schema, { ...page, blocks: [{ ...section, id: ' ' }] }).includes('blocks.0.id'))
    assert.equal(schema.safeParse({ ...page, blocks: [{ ...section, type: 'unknown' }] }).success, false)
  }
})

test('home page content needs no navigation metadata and supports empty content', () => {
  for (const schema of [pageContentSchema, pageContentInputSchema, pageContentDraftSchema]) {
    assert.deepEqual(schema.parse({ blocks: [] }), { blocks: [] })
    assert.ok(issues(schema, { blocks: [], seo: { title: '' } }).includes('seo.title'))
  }
  assert.deepEqual(pageContentToDraft(), { blocks: [] })
  assert.equal(pageDraftSchema.safeParse({ blocks: [] }).success, false)
})

test('home page drafts reset independently and serialize section and SEO images without navigation fields', () => {
  const saved = {
    header: { title: 'Home' },
    seo: { title: 'Home SEO', image },
    blocks: [{ id: 'hero', type: 'section' as const, content: { image, features: [] } }]
  }
  const draft = pageContentToDraft(saved)
  draft.header!.title = 'Edited home'
  draft.seo!.image!.alt = 'Home social image'
  const section = draft.blocks[0]!
  assert.equal(section.type, 'section')
  if (section.type === 'section') section.content.image!.file = file()
  assert.equal(saved.header.title, 'Home')
  assert.equal(saved.seo.image.alt, image.alt)
  const body = createPageFormData(pageContentDraftSchema.parse(draft))
  const metadata = pageContentInputSchema.parse(JSON.parse(body.get('page') as string))
  assert.equal(metadata.seo?.image?.src, image.src)
  assert.equal(metadata.seo?.image?.alt, 'Home social image')
  assert.ok(body.get('section-image:hero') instanceof File)
  assert.equal('slug' in metadata, false)
  assert.equal('navigationLabel' in metadata, false)
  assert.equal(pageContentToDraft(saved).header?.title, 'Home')
})

test('image files enforce JPEG, PNG, SVG and the 4 MB limit', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/svg+xml']) {
    assert.equal(imageFileSchema.safeParse(file(type)).success, true, type)
  }
  assert.equal(imageFileSchema.safeParse(file('image/png', 4 * 1024 * 1024)).success, true)
  for (const value of [null, undefined, '/image.png', file('text/plain'), file('image/png', 4 * 1024 * 1024 + 1)]) {
    assert.equal(imageFileSchema.safeParse(value).success, false)
  }
  assert.equal(mediaUploadFormSchema.safeParse({ image: { file: file(), alt: '' } }).success, true)
  assert.ok(issues(mediaUploadFormSchema, { image: { file: null, alt: '' } }).includes('image.file'))
})

test('logo, favicon, page SEO, site SEO, and section images all require a valid selection', () => {
  const empty = { file: null, alt: '' }
  const bad = { file: file('text/plain'), alt: '' }
  for (const selection of [empty, bad]) {
    assert.ok(issues(siteDraftSchema, { name: 'Brand', logo: selection }).includes('logo.file'))
    assert.ok(issues(siteDraftSchema, { name: 'Brand', favicon: selection }).includes('favicon.file'))
    assert.ok(issues(siteDraftSchema, { name: 'Brand', seo: { title: 'SEO', image: selection } }).includes('seo.image.file'))
    assert.ok(issues(pageDraftSchema, { ...page, seo: { title: 'SEO', image: selection } }).includes('seo.image.file'))
    assert.ok(issues(pageDraftSchema, {
      ...page, blocks: [{ id: 'section', type: 'section', content: { features: [], image: selection } }]
    }).includes('blocks.0.content.image.file'))
  }
  assert.equal(imageDraftSchema.safeParse({ ...image, file: null }).success, true)
  assert.equal(imageDraftSchema.safeParse({ file: file(), alt: '' }).success, true)
})

test('section image expansion defaults to false and accepts only booleans in saved, request, and draft schemas', () => {
  for (const schema of [pageSchema, pageInputSchema, pageDraftSchema, pageContentSchema, pageContentInputSchema, pageContentDraftSchema]) {
    for (const expandable of [undefined, false, true]) {
      const saved = schema.parse({
        ...page,
        blocks: [{ id: 'section', type: 'section', content: { features: [], image: { ...image, file: null, expandable } } }]
      })
      const section = saved.blocks[0]
      assert.ok(section?.type === 'section')
      assert.equal(section.content.image?.expandable, expandable ?? false)
    }
    for (const expandable of ['true', 'false', 0, 1, null]) {
      assert.ok(issues(schema, {
        ...page,
        blocks: [{ id: 'section', type: 'section', content: { features: [], image: { ...image, file: null, expandable } } }]
      }).includes('blocks.0.content.image.expandable'))
    }
  }
})

test('page and home page drafts preserve section image expansion through uploads, serialization, and reset', () => {
  for (const { toDraft, draftSchema, inputSchema } of [
    { toDraft: pageToDraft, draftSchema: pageDraftSchema, inputSchema: pageInputSchema },
    { toDraft: pageContentToDraft, draftSchema: pageContentDraftSchema, inputSchema: pageContentInputSchema }
  ]) {
    for (const expandable of [false, true]) {
      const saved = {
        ...page,
        blocks: [{ id: 'section', type: 'section' as const, content: { features: [], image: { ...image, expandable } } }]
      }
      const draft = toDraft(saved)
      const section = draft.blocks[0]
      assert.ok(section?.type === 'section' && section.content.image)
      assert.equal(section.content.image.expandable, expandable)
      section.content.image.expandable = !expandable
      assert.equal(saved.blocks[0]!.content.image.expandable, expandable)

      for (const upload of [false, true]) {
        section.content.image.file = upload ? file() : null
        const body = createPageFormData(draftSchema.parse(draft))
        const metadata = inputSchema.parse(JSON.parse(body.get('page') as string))
        const submitted = metadata.blocks[0]
        assert.ok(submitted?.type === 'section')
        assert.deepEqual(submitted.content.image, {
          ...(upload ? {} : { src: image.src }),
          alt: image.alt,
          expandable: !expandable
        })
        assert.equal(body.has('section-image:section'), upload)
      }

      const reset = toDraft(saved).blocks[0]
      assert.ok(reset?.type === 'section')
      assert.equal(reset.content.image?.expandable, expandable)
    }

    const legacy = toDraft({
      ...page,
      blocks: [{ id: 'section', type: 'section', content: { features: [], image } }]
    }).blocks[0]
    assert.ok(legacy?.type === 'section')
    assert.equal(legacy.content.image?.expandable, false)
  }
})

test('gallery metadata allows decorative images and normalizes image IDs before API lookups', () => {
  assert.deepEqual(mediaMetadataSchema.parse({ alt: '  Description  ' }), { alt: 'Description' })
  assert.equal(mediaMetadataSchema.safeParse({ alt: '' }).success, true)
  assert.equal(mediaMetadataSchema.safeParse({ alt: 123 }).success, false)
  assert.equal(mediaMetadataSchema.safeParse({ alt: '', storageKey: 'private' }).success, false)
  assert.deepEqual(mediaParams.parse({ id: imageId.toUpperCase() }), { id: imageId })
  assert.equal(mediaParams.safeParse({ id: 'invalid' }).success, false)
})

test('page drafts and multipart requests preserve gallery selections and per-use text', () => {
  const saved = { ...page, seo: { title: 'SEO', image }, blocks: [{ id: 's', type: 'section' as const, content: { image, features: [] } }] }
  const draft = pageToDraft(saved)
  draft.seo!.image!.alt = 'Context-specific text'
  assert.equal(saved.seo.image.alt, image.alt, 'Editing a draft must not mutate the reset baseline')
  let body = createPageFormData(pageDraftSchema.parse(draft))
  let metadata = pageInputSchema.parse(JSON.parse(body.get('page') as string))
  assert.equal(metadata.seo?.image?.src, image.src)
  assert.equal(metadata.seo?.image?.alt, 'Context-specific text')
  assert.deepEqual([...body.keys()], ['page'], 'Gallery selections must not duplicate uploads')

  draft.seo!.image!.file = file()
  body = createPageFormData(pageDraftSchema.parse(draft))
  metadata = pageInputSchema.parse(JSON.parse(body.get('page') as string))
  assert.equal(metadata.seo?.image?.src, undefined, 'Replacing a saved image must submit the new file')
  assert.ok(body.get('seo-image') instanceof File)
  draft.seo!.image = undefined
  body = createPageFormData(pageDraftSchema.parse(draft))
  assert.equal(JSON.parse(body.get('page') as string).seo.image, undefined)
})

test('site drafts reset independently and serialize optional image removal and uploads', () => {
  const saved = { name: 'Brand', logo: image, seo: { title: 'SEO', image } }
  const draft = siteToDraft(saved)
  draft.logo!.alt = 'Logo-specific text'
  assert.equal(saved.logo.alt, image.alt)
  draft.seo!.image!.file = file()
  let body = createSiteFormData(siteDraftSchema.parse(draft))
  const metadata = siteInputSchema.parse(JSON.parse(body.get('site') as string))
  assert.equal(metadata.logo?.src, image.src)
  assert.equal(metadata.seo?.image?.src, undefined)
  assert.ok(body.get('seo-image') instanceof File)
  draft.logo = undefined
  draft.seo = undefined
  body = createSiteFormData(siteDraftSchema.parse(draft))
  assert.deepEqual(JSON.parse(body.get('site') as string), { name: 'Brand' })
  assert.equal(siteToDraft(saved).logo?.alt, image.alt)
})

test('optional favicons preserve gallery selections, upload replacements, and removal', () => {
  assert.equal(siteInputSchema.safeParse({ name: 'Brand' }).success, true)
  const saved = { name: 'Brand', favicon: image }
  const draft = siteToDraft(saved)
  draft.favicon!.alt = 'Favicon'
  assert.equal(saved.favicon.alt, image.alt)
  let body = createSiteFormData(siteDraftSchema.parse(draft))
  let metadata = siteInputSchema.parse(JSON.parse(body.get('site') as string))
  assert.deepEqual(metadata.favicon, { ...image, alt: 'Favicon' })
  assert.deepEqual([...body.keys()], ['site'])

  draft.favicon!.file = file('image/png')
  body = createSiteFormData(siteDraftSchema.parse(draft))
  metadata = siteInputSchema.parse(JSON.parse(body.get('site') as string))
  assert.equal(metadata.favicon?.src, undefined)
  assert.ok(body.get('favicon') instanceof File)

  draft.favicon = undefined
  body = createSiteFormData(siteDraftSchema.parse(draft))
  assert.deepEqual(JSON.parse(body.get('site') as string), { name: 'Brand' })
  assert.deepEqual(siteToDraft(saved).favicon, { ...image, file: null })
})
