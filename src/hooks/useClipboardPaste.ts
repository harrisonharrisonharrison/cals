import { useCallback, useState } from 'react'
import { parseGeminiText, type ParseResult } from '../lib/parse'

/** Read the clipboard (needs a user gesture on iOS) and parse it as Gemini JSON. */
export function useClipboardPaste() {
  const [result, setResult] = useState<ParseResult | null>(null)
  const [clipboardBlocked, setClipboardBlocked] = useState(false)

  const parseText = useCallback((text: string) => {
    const r = parseGeminiText(text)
    setResult(r)
    return r
  }, [])

  const pasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText()
      return parseText(text)
    } catch {
      // Permission denied or API unavailable → caller shows a textarea.
      setClipboardBlocked(true)
      return null
    }
  }, [parseText])

  return { result, clipboardBlocked, pasteFromClipboard, parseText, reset: () => setResult(null) }
}
