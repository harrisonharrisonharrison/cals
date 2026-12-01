import { describe, expect, it } from 'vitest'
import { extractJson, parseGeminiText } from './parse'
import { percentDV, scaleItem, sumItems } from './nutrition'

const item = { name: 'Eggs', calories: 140, protein_g: 12, carbs_g: 1, fat_g: 10 }

describe('extractJson', () => {
  it('handles braces inside strings', () => {
    expect(extractJson('x {"a":"}{"} y')).toBe('{"a":"}{"}')
  })
  it('returns null when unbalanced', () => {
    expect(extractJson('{"a": 1')).toBeNull()
  })
})

describe('parseGeminiText', () => {
  it('parses a fenced JSON block with surrounding chatter', () => {
    const text = 'Sure! Here you go:\n```json\n' + JSON.stringify({ items: [item] }) + '\n```\nEnjoy!'
    const r = parseGeminiText(text)
    expect(r.ok && r.data.items[0].name).toBe('Eggs')
  })

  it('accepts a bare item object', () => {
    const r = parseGeminiText(JSON.stringify(item))
    expect(r.ok && r.data.items).toHaveLength(1)
  })

  it('accepts an array of items', () => {
    const r = parseGeminiText(JSON.stringify([item, { ...item, name: 'Toast' }]))
    expect(r.ok && r.data.items.map((i) => i.name)).toEqual(['Eggs', 'Toast'])
  })

  it('coerces unit strings like "45g" and "1,400 mg"', () => {
    const r = parseGeminiText(JSON.stringify({ ...item, protein_g: '45g', sodium_mg: '1,400 mg' }))
    expect(r.ok && r.data.items[0].protein_g).toBe(45)
    expect(r.ok && r.data.items[0].sodium_mg).toBe(1400)
  })

  it('repairs smart quotes and trailing commas', () => {
    const r = parseGeminiText('{“name”: “Eggs”, "calories": 140, "protein_g": 12, "carbs_g": 1, "fat_g": 10,}')
    expect(r.ok).toBe(true)
  })

  it('drops invalid optional fields instead of failing', () => {
    const r = parseGeminiText(JSON.stringify({ ...item, fiber_g: 'unknown', meal: 'brunch', micros: { iron_mg: 'n/a' } }))
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.data.items[0].fiber_g).toBeUndefined()
      expect(r.data.items[0].micros).toBeUndefined()
      expect(r.data.meal).toBeUndefined()
    }
  })

  it('reports missing required fields', () => {
    const r = parseGeminiText(JSON.stringify({ name: 'Mystery', calories: 100 }))
    expect(r.ok).toBe(false)
  })

  it('reports when there is no JSON', () => {
    expect(parseGeminiText('I had a sandwich').ok).toBe(false)
    expect(parseGeminiText('   ').ok).toBe(false)
  })

  it('rejects an empty items list (non-food photo)', () => {
    expect(parseGeminiText('{"items": []}').ok).toBe(false)
  })
})

describe('nutrition', () => {
  it('scales and sums', () => {
    const half = scaleItem({ ...item, micros: { iron_mg: 2 } }, 0.5)
    expect(half.calories).toBe(70)
    expect(half.micros?.iron_mg).toBe(1)
    const t = sumItems([item, half])
    expect(t.calories).toBe(210)
    expect(t.protein_g).toBe(18)
    expect(t.micros.iron_mg).toBe(1)
  })
})

describe('percentDV', () => {
  it('uses FDA daily values', () => {
    expect(percentDV('vitamin_c_mg', 45)).toBe(50)
    expect(percentDV('iron_mg', 4.2)).toBe(23)
  })
})

describe('confidence ratings', () => {
  const first = (raw: object) => {
    const r = parseGeminiText(JSON.stringify(raw))
    if (!r.ok) throw new Error(r.error)
    return r.data.items[0]
  }

  it('reads separate portion and nutrition confidence', () => {
    const i = first({ ...item, portion_confidence: 'low', nutrition_confidence: 'high' })
    expect(i.portion_confidence).toBe('low')
    expect(i.nutrition_confidence).toBe('high')
  })

  it('accepts the nested { confidence: { portion, nutrition } } form', () => {
    const i = first({ ...item, confidence: { portion: 'medium', nutrition: 'low' } })
    expect(i).toMatchObject({ portion_confidence: 'medium', nutrition_confidence: 'low' })
    expect(i.confidence).toBeUndefined()
  })

  it('normalizes case and drops unknown values', () => {
    const i = first({ ...item, portion_confidence: ' High ', nutrition_confidence: 'very sure' })
    expect(i.portion_confidence).toBe('high')
    expect(i.nutrition_confidence).toBeUndefined()
  })

  it('keeps the legacy single rating', () => {
    expect(first({ ...item, confidence: 'medium' }).confidence).toBe('medium')
  })
})
