import { motion } from 'motion/react'
import { BarChart3, Plus, Settings, Sun } from 'lucide-react'
import { press, spring } from '../styles/motion'

export type TabId = 'today' | 'history' | 'settings'

const TABS = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'history', label: 'History', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const

interface Props {
  tab: TabId
  onTab(t: TabId): void
  onLog(): void
}

export function TabBar({ tab, onTab, onLog }: Props) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 pb-safe">
      <div className="mx-auto mb-3 flex max-w-lg items-center gap-3 px-4">
        <div className="panel flex flex-1 rounded-full p-1.5">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onTab(id)}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-medium transition-colors ${tab === id ? 'text-ink' : 'text-ink-3'}`}
            >
              {tab === id && <motion.span layoutId="tab-pill" className="gel gel-neutral absolute inset-0.5 rounded-full" transition={spring.ui} />}
              <Icon size={20} className="relative" />
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
        <motion.button
          {...press}
          whileTap={{ scale: 0.9, rotate: 90 }}
          onClick={onLog}
          aria-label="Log food"
          className="gel gel-accent grid size-[62px] shrink-0 place-items-center rounded-full"
        >
          <Plus size={28} strokeWidth={2.5} />
        </motion.button>
      </div>
    </nav>
  )
}
