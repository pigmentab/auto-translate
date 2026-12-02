import { describe, expect, it } from 'vitest'

import { stripLocalizedArrayItemIds } from '../src/utilities/fieldHelpers.js'

const fields: any[] = [
  { name: 'rows', type: 'array', fields: [{ name: 'label', type: 'text', localized: true }] },
  { name: 'locRows', type: 'array', localized: true, fields: [{ name: 'sub', type: 'array', fields: [] }] },
  { type: 'row', fields: [{ name: 'blk', type: 'blocks', blocks: [{ slug: 'a', fields: [] }] }] },
]

describe('stripLocalizedArrayItemIds', () => {
  it('keeps ids on non-localized arrays/blocks, strips on localized ones (incl. nested)', () => {
    const data = {
      id: 1,
      blk: [{ id: 'b', blockType: 'a' }],
      locRows: [{ id: 'l', sub: [{ id: 's' }] }],
      rows: [{ id: 'r', label: 'x' }],
    }
    expect(stripLocalizedArrayItemIds(data, fields)).toEqual({
      id: 1,
      blk: [{ id: 'b', blockType: 'a' }],
      locRows: [{ sub: [{}] }],
      rows: [{ id: 'r', label: 'x' }],
    })
  })
})
