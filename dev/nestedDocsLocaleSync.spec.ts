import type { Payload } from 'payload'

import config from '@payload-config'
import { TranslationService } from '@pigment/auto-translate'
import { getPayload } from 'payload'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'

let payload: Payload

beforeAll(async () => {
  payload = await getPayload({ config })
  // Stub the translator so that the test needs no OpenAI key.
  vi.spyOn(TranslationService.prototype, 'translate').mockImplementation(({ data, toLocale }) =>
    Promise.resolve({ ...data, title: `[${toLocale}] ${data.title}` }),
  )
})

afterAll(async () => {
  vi.restoreAllMocks()
  await payload.destroy()
})

// Regression: nested-docs `resaveChildren` re-saves the children with the parent's `req`.
// The child's locale sync changed `req.locale` and `req.context`, so the parent skipped its
// own locale sync and only the default locale was saved.
test('publishing a parent page with children syncs every locale of the parent', async () => {
  const suffix = Date.now()
  const parent = await payload.create({
    collection: 'pages',
    data: { slug: `parent-${suffix}`, _status: 'published', title: 'Parent v1' },
    locale: 'sv',
  })
  const child = await payload.create({
    collection: 'pages',
    data: { slug: `child-${suffix}`, _status: 'published', parent: parent.id, title: 'Child' },
    locale: 'sv',
  })

  try {
    await payload.update({
      id: parent.id,
      collection: 'pages',
      data: { _status: 'published', title: 'Parent v2' },
      locale: 'sv',
    })

    for (const locale of ['en', 'de'] as const) {
      const doc = await payload.findByID({
        id: parent.id,
        collection: 'pages',
        fallbackLocale: false,
        locale,
      })
      expect(doc.title).toBe(`[${locale}] Parent v2`)
    }
  } finally {
    await payload.delete({ id: child.id, collection: 'pages' })
    await payload.delete({ id: parent.id, collection: 'pages' })
  }
})
