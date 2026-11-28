import { motion } from 'motion/react'
import { Cloud, Copy, Download, HardDrive, LogOut, Upload } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { NUTRIENT_UI } from '../components/nutrients'
import { Button } from '../components/ui/Button'
import { useToast } from '../components/ui/Toast'
import { useData } from '../data/DataProvider'
import { useBackup } from '../hooks/useBackup'
import { useGoals } from '../hooks/useGoals'
import { GEMINI_GEM_INSTRUCTIONS } from '../lib/geminiPrompt'
import type { Goals } from '../lib/schema'
import { fadeUp } from '../styles/motion'

const GOAL_FIELDS: (keyof Goals)[] = ['calories', 'protein_g', 'carbs_g', 'fat_g', 'fiber_g', 'sugar_g', 'sodium_mg']

export function Settings() {
  const { goals, saveGoals } = useGoals()
  const { mode, user, signOut } = useData()
  const backup = useBackup()
  const toast = useToast()
  const [draft, setDraft] = useState(goals)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => setDraft(goals), [goals])
  const dirty = GOAL_FIELDS.some((f) => draft[f] !== goals[f])
  const macroKcal = draft.protein_g * 4 + draft.carbs_g * 4 + draft.fat_g * 9

  const copy = async () => {
    await navigator.clipboard.writeText(GEMINI_GEM_INSTRUCTIONS)
    toast({ message: 'Copied — paste into your Gem’s instructions' })
  }

  return (
    <div className="flex flex-col gap-5 pt-2">
      <h1 className="text-2xl font-bold tracking-tight">Settings</h1>

      <Card title="Daily goals">
        <div className="flex flex-col divide-y divide-line">
          {GOAL_FIELDS.map((f) => (
            <label key={f} className="flex items-center justify-between py-2.5">
              <span className="flex items-center gap-2.5">
                <span className="size-2.5 rounded-full" style={{ background: NUTRIENT_UI[f].color }} />
                {NUTRIENT_UI[f].label}
                {NUTRIENT_UI[f].limit && <span className="text-xs text-ink-3">max</span>}
              </span>
              <span className="flex items-baseline gap-1">
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={draft[f] || ''}
                  onChange={(e) => setDraft({ ...draft, [f]: Number(e.target.value) || 0 })}
                  className="tnum w-20 rounded-lg bg-surface-2 px-2 py-1 text-right font-semibold outline-none focus:ring-2 focus:ring-accent"
                />
                <span className="w-8 text-xs text-ink-3">{NUTRIENT_UI[f].unit}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-3">
          Macros add up to {macroKcal.toLocaleString()} kcal
          {Math.abs(macroKcal - draft.calories) > 150 && ' — a bit off from your calorie goal'}.
        </p>
        {dirty && (
          <motion.div {...fadeUp} className="mt-3 flex gap-2">
            <Button variant="secondary" onClick={() => setDraft(goals)}>
              Reset
            </Button>
            <Button block onClick={() => (saveGoals(draft), toast({ message: 'Goals saved' }))}>
              Save goals
            </Button>
          </motion.div>
        )}
      </Card>

      <Card title="Gemini setup">
        <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink-2">
          <li>Open gemini.google.com → Gems → New Gem.</li>
          <li>Paste the instructions below and save it as “Calories”.</li>
          <li>Send it a photo or description, copy its reply, tap + then Paste.</li>
        </ol>
        <pre className="mt-3 max-h-40 overflow-auto rounded-control bg-surface-2 p-3 text-[11px] leading-relaxed whitespace-pre-wrap text-ink-2">
          {GEMINI_GEM_INSTRUCTIONS}
        </pre>
        <Button block variant="secondary" className="mt-3" onClick={copy}>
          <Copy size={16} /> Copy instructions
        </Button>
      </Card>

      <Card title="Data">
        <div className="mb-3 flex items-center gap-2 text-sm text-ink-2">
          {mode === 'cloud' ? <Cloud size={16} /> : <HardDrive size={16} />}
          {mode === 'cloud' ? `Syncing as ${user?.email}` : 'Stored on this device only (Firebase not configured)'}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => void backup.exportFile()}>
            <Download size={16} /> Export
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> Import
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            try {
              const n = await backup.importFile(file)
              toast({ message: `Imported ${n} entries` })
            } catch (err) {
              toast({ message: err instanceof Error ? err.message : 'Import failed' })
            }
          }}
        />
        {mode === 'cloud' && (
          <Button variant="ghost" block className="mt-2" onClick={() => void signOut()}>
            <LogOut size={16} /> Sign out
          </Button>
        )}
      </Card>
    </div>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-card bg-surface p-5 shadow-card">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  )
}
