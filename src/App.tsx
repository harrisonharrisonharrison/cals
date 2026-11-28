import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { LogSheet } from './components/LogSheet'
import { TabBar, type TabId } from './components/TabBar'
import { ToastProvider } from './components/ui/Toast'
import { DataProvider, useData } from './data/DataProvider'
import { useLogItems, type LogItem } from './hooks/useLogItems'
import { formatDateKey, toDateKey } from './lib/nutrition'
import type { Meal } from './lib/schema'
import { History } from './pages/History'
import { Login } from './pages/Login'
import { Settings } from './pages/Settings'
import { Today } from './pages/Today'
import { fadeUp, spring } from './styles/motion'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <DataProvider>
        <ToastProvider>
          <Gate />
        </ToastProvider>
      </DataProvider>
    </MotionConfig>
  )
}

function Gate() {
  const { repo, loading } = useData()
  if (loading) return null
  return repo ? <Shell /> : <Login />
}

function Shell() {
  const [tab, setTab] = useState<TabId>('today')
  const [date, setDate] = useState(toDateKey())
  const [logOpen, setLogOpen] = useState(false)
  const logItems = useLogItems()

  // Roll over to the new day when the app is reopened after midnight.
  useEffect(() => {
    let last = toDateKey()
    const onVisible = () => {
      const now = toDateKey()
      if (document.visibilityState === 'visible' && now !== last) {
        setDate((d) => (d === last ? now : d))
        last = now
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  const logDate = tab === 'today' ? date : toDateKey()

  const onLog = useCallback(
    async (items: LogItem[], meal: Meal) => {
      await logItems(items, meal, logDate)
      if (tab !== 'today') {
        setDate(logDate)
        setTab('today')
      }
    },
    [logItems, logDate, tab],
  )

  return (
    <div className="mx-auto min-h-full max-w-lg px-4 pt-safe pb-[calc(env(safe-area-inset-bottom)+110px)]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={tab} {...fadeUp} transition={spring.ui} className="pt-3">
          {tab === 'today' && <Today date={date} onDateChange={setDate} />}
          {tab === 'history' && <History onOpenDay={(d) => (setDate(d), setTab('today'))} />}
          {tab === 'settings' && <Settings />}
        </motion.main>
      </AnimatePresence>

      <TabBar tab={tab} onTab={setTab} onLog={() => setLogOpen(true)} />
      <LogSheet open={logOpen} onClose={() => setLogOpen(false)} onLog={onLog} dayLabel={formatDateKey(logDate)} />
    </div>
  )
}
