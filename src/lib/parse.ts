import { MealPayloadSchema, type MealPayload } from './schema'

export type ParseResult = { ok: true; data: MealPayload } | { ok: false; error: string }

/**
 * Pull the first balanced JSON object/array out of arbitrary text —
 * handles ```json fences, "Here's your JSON:" preambles, trailing chatter.
 */
export function extractJson(text: string): string | null {
  const start = text.search(/[[{]/)
  if (start === -1) return null
  const stack: string[] = []
  let inString = false
  let escaped = false
  for (let i = start; i < text.length; i++) {
    const c = text[i]
    if (inString) {
      if (escaped) escaped = false
      else if (c === '\\') escaped = true
      else if (c === '"') inString = false
      continue
    }
    if (c === '"') inString = true
    else if (c === '{' || c === '[') stack.push(c === '{' ? '}' : ']')
    else if (c === '}' || c === ']') {
      if (stack.pop() !== c) return null
      if (stack.length === 0) return text.slice(start, i + 1)
    }
  }
  return null
}

/** Smart quotes and trailing commas are common copy/paste damage. */
function repair(json: string): string {
  return json
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/,\s*([}\]])/g, '$1')
}

/** Normalize the accepted shapes into { items: [...] }. */
function normalize(raw: unknown): unknown {
  if (Array.isArray(raw)) return { items: raw }
  if (raw && typeof raw === 'object') {
    const o = raw as Record<string, unknown>
    if (Array.isArray(o.items)) return o
    if (Array.isArray(o.foods)) return { ...o, items: o.foods }
    if ('name' in o && 'calories' in o) return { items: [o] }
  }
  return raw
}

export function parseGeminiText(text: string): ParseResult {
  const trimmed = text.trim()
  if (!trimmed) return { ok: false, error: 'Nothing to paste — clipboard is empty.' }

  const json = extractJson(trimmed)
  if (!json) return { ok: false, error: "Couldn't find any JSON in that text." }

  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    try {
      raw = JSON.parse(repair(json))
    } catch {
      return { ok: false, error: 'That JSON looks malformed. Ask Gemini to resend it.' }
    }
  }

  const result = MealPayloadSchema.safeParse(normalize(raw))
  if (!result.success) {
    const issues = result.error.issues.slice(0, 3).map((i) => {
      const path = i.path
        .map((p) => (typeof p === 'number' ? `item ${p + 1}` : String(p)))
        .filter((p) => p !== 'items')
        .join(' → ')
      return path ? `${path}: ${i.message}` : i.message
    })
    return { ok: false, error: `Missing or invalid fields — ${issues.join('; ')}` }
  }
  return { ok: true, data: result.data }
}
