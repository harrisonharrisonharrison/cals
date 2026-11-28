import { AnimatePresence, motion } from 'motion/react'
import { Check, ClipboardPaste, Copy, Keyboard, Plus, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { LogItem } from '../hooks/useLogItems'
import { useClipboardPaste } from '../hooks/useClipboardPaste'
import { useQuickAdd } from '../hooks/useQuickAdd'
import { GEMINI_GEM_INSTRUCTIONS } from '../lib/geminiPrompt'
import { mealForTime, scaleItem, sumItems } from '../lib/nutrition'
import { MEALS, type FoodItem, type Meal } from '../lib/schema'
import { fadeUp, press, spring } from '../styles/motion'
import { ItemEditor } from './ItemEditor'
import { MEAL_LABEL } from './nutrients'
import { BottomSheet } from './ui/BottomSheet'
import { Button } from './ui/Button'
import { Segmented } from './ui/Segmented'
import { useToast } from './ui/Toast'

interface Props {
  open: boolean
  onClose(): void
  onLog(items: LogItem[], meal: Meal): Promise<void>
  /** Shown in the header, e.g. "Today" / "Mon, Nov 24". */
  dayLabel: string
}

interface Draft extends LogItem {
  key: string
}

type Tab = 'paste' | 'quick'

let draftSeq = 0
const toDraft = (item: FoodItem): Draft => ({ key: `d${draftSeq++}`, item, multiplier: 1 })

export function LogSheet({ open, onClose, onLog, dayLabel }: Props) {
  const [tab, setTab] = useState<Tab>('paste')
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [meal, setMeal] = useState<Meal>(mealForTime())
  const [manual, setManual] = useState(false)
  const [text, setText] = useState('')
  const [done, setDone] = useState(false)
  const [shake, setShake] = useState(0)
  const { result, clipboardBlocked, pasteFromClipboard, parseText, reset } = useClipboardPaste()
  const quick = useQuickAdd()
  const toast = useToast()

  // Fresh state every time the sheet opens.
  useEffect(() => {
    if (!open) return
    setTab('paste')
    setDrafts([])
    setMeal(mealForTime())
    setManual(false)
    setText('')
    setDone(false)
    reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const accept = (r: ReturnType<typeof parseText> | null) => {
    if (!r) return
    if (!r.ok) return setShake((s) => s + 1)
    setDrafts((d) => [...d, ...r.data.items.map(toDraft)])
    if (r.data.meal) setMeal(r.data.meal)
    setText('')
    setManual(false)
  }

  const addQuick = (item: FoodItem) => {
    setDrafts((d) => [...d, toDraft(item)])
    setTab('paste')
  }

  const totals = sumItems(drafts.map((d) => scaleItem(d.item, d.multiplier)))

  const submit = async () => {
    await onLog(drafts, meal)
    setDone(true)
    setTimeout(onClose, 450)
  }

  const copyInstructions = async () => {
    await navigator.clipboard.writeText(GEMINI_GEM_INSTRUCTIONS)
    toast({ message: 'Gemini instructions copied' })
  }

  const footer = drafts.length ? (
    <div className="flex flex-col gap-3">
      <Segmented size="sm" options={MEALS.map((m) => ({ value: m, label: MEAL_LABEL[m] }))} value={meal} onChange={setMeal} />
      <Button block onClick={submit} disabled={done} className="h-13 text-base">
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.span key="done" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-2">
              <Check size={20} strokeWidth={3} /> Logged
            </motion.span>
          ) : (
            <motion.span key="log" exit={{ opacity: 0, y: -6 }} className="tnum">
              Log {drafts.length > 1 ? `${drafts.length} items · ` : ''}
              {totals.calories.toLocaleString()} kcal
            </motion.span>
          )}
        </AnimatePresence>
      </Button>
    </div>
  ) : undefined

  return (
    <BottomSheet open={open} onClose={onClose} title={<span>Log food <span className="font-normal text-ink-2">· {dayLabel}</span></span>} footer={footer}>
      <div className="mb-4">
        <Segmented
          options={[
            { value: 'paste', label: drafts.length ? `Review (${drafts.length})` : 'Paste' },
            { value: 'quick', label: 'Recent & saved' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {tab === 'paste' ? (
          <motion.div key="paste" {...fadeUp} transition={spring.ui} className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {drafts.map((d) => (
                <motion.div key={d.key} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96, height: 0 }} transition={spring.ui}>
                  <ItemEditor
                    item={d.item}
                    multiplier={d.multiplier}
                    onChange={(item, multiplier) => setDrafts((all) => all.map((x) => (x.key === d.key ? { ...x, item, multiplier } : x)))}
                    favorite={quick.isFavorite(d.item)}
                    onToggleFavorite={() => quick.toggleFavorite(d.item)}
                    onRemove={() => setDrafts((all) => all.filter((x) => x.key !== d.key))}
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            {manual || clipboardBlocked ? (
              <motion.div {...fadeUp} className="flex flex-col gap-2">
                <textarea
                  autoFocus
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste Gemini's JSON here…"
                  rows={5}
                  className="w-full resize-none rounded-control border border-line bg-surface-2 p-3 font-mono text-sm outline-none focus:border-accent"
                />
                <Button variant="secondary" onClick={() => accept(parseText(text))} disabled={!text.trim()}>
                  Add from text
                </Button>
              </motion.div>
            ) : (
              <motion.button
                {...press}
                onClick={async () => accept(await pasteFromClipboard())}
                className={`flex items-center gap-4 rounded-card border-2 border-dashed border-line p-5 text-left ${drafts.length ? 'py-4' : ''}`}
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-accent-ink">
                  {drafts.length ? <Plus size={22} /> : <ClipboardPaste size={22} />}
                </span>
                <span>
                  <span className="block font-semibold">{drafts.length ? 'Paste another' : 'Paste from Gemini'}</span>
                  <span className="block text-sm text-ink-2">Reads the JSON on your clipboard</span>
                </span>
              </motion.button>
            )}

            <AnimatePresence>
              {result && !result.ok && (
                <motion.div
                  key={shake}
                  initial={{ opacity: 0, x: 0 }}
                  animate={{ opacity: 1, x: [0, -8, 8, -5, 5, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="rounded-control bg-danger/10 px-4 py-3 text-sm text-danger"
                >
                  {result.error}
                </motion.div>
              )}
            </AnimatePresence>

            {!drafts.length && (
              <div className="mt-1 flex justify-between text-sm">
                {!clipboardBlocked && (
                  <button onClick={() => setManual((m) => !m)} className="flex items-center gap-1.5 font-medium text-ink-2">
                    <Keyboard size={15} /> {manual ? 'Use clipboard' : 'Type instead'}
                  </button>
                )}
                <button onClick={copyInstructions} className="ml-auto flex items-center gap-1.5 font-medium text-ink-2">
                  <Copy size={15} /> Gemini instructions
                </button>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="quick" {...fadeUp} transition={spring.ui}>
            <QuickList quick={quick} onPick={addQuick} />
          </motion.div>
        )}
      </AnimatePresence>
    </BottomSheet>
  )
}

function QuickList({ quick, onPick }: { quick: ReturnType<typeof useQuickAdd>; onPick(item: FoodItem): void }) {
  const [which, setWhich] = useState<'recent' | 'saved'>('recent')
  const items: FoodItem[] =
    which === 'recent' ? quick.recents : quick.favorites.map(({ id: _id, savedAt: _s, ...item }) => item)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 text-sm">
        {(['recent', 'saved'] as const).map((w) => (
          <button
            key={w}
            onClick={() => setWhich(w)}
            className={`rounded-full px-3 py-1.5 font-medium ${which === w ? 'bg-ink text-bg' : 'bg-surface-2 text-ink-2'}`}
          >
            {w === 'recent' ? 'Recent' : 'Saved'}
          </button>
        ))}
      </div>
      {!items.length && (
        <p className="py-8 text-center text-sm text-ink-2">
          {which === 'recent' ? 'Foods you log show up here.' : 'Tap ☆ on a food to save it here.'}
        </p>
      )}
      <div className="flex flex-col gap-1">
        {items.map((item) => (
          <motion.div key={item.name} layout className="flex items-center gap-2 rounded-control px-1">
            <motion.button {...press} onClick={() => onPick(item)} className="flex min-w-0 flex-1 items-center gap-3 py-2.5 text-left">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 text-accent">
                <Plus size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{item.name}</span>
                <span className="block truncate text-xs text-ink-2">{item.serving ?? `P ${item.protein_g} · C ${item.carbs_g} · F ${item.fat_g}`}</span>
              </span>
              <span className="tnum text-sm font-semibold">{item.calories}</span>
            </motion.button>
            <button onClick={() => quick.toggleFavorite(item)} className="grid size-9 place-items-center" aria-label="Favorite">
              <Star size={18} className={quick.isFavorite(item) ? 'fill-carbs text-carbs' : 'text-ink-3'} />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
