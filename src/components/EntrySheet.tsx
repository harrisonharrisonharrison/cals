import { Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useQuickAdd } from '../hooks/useQuickAdd'
import { entryToItem, scaleItem } from '../lib/nutrition'
import { MEALS, type Entry, type FoodItem, type Meal } from '../lib/schema'
import { ItemEditor } from './ItemEditor'
import { MEAL_LABEL } from './nutrients'
import { BottomSheet } from './ui/BottomSheet'
import { Button } from './ui/Button'
import { Segmented } from './ui/Segmented'

interface Props {
  entry: Entry | null
  onClose(): void
  onSave(id: string, patch: Partial<Omit<Entry, 'id'>>): void
  onDelete(entry: Entry): void
}

/** Edit a logged entry: portion, numbers, meal, favorite. */
export function EntrySheet({ entry, onClose, onSave, onDelete }: Props) {
  const [item, setItem] = useState<FoodItem | null>(null)
  const [multiplier, setMultiplier] = useState(1)
  const [meal, setMeal] = useState<Meal>('snack')
  const quick = useQuickAdd()

  useEffect(() => {
    if (!entry) return
    setItem(entryToItem(entry))
    setMultiplier(entry.multiplier || 1)
    setMeal(entry.meal)
  }, [entry])

  const save = () => {
    if (!entry || !item) return
    onSave(entry.id, { ...scaleItem(item, multiplier), multiplier, meal })
    onClose()
  }

  return (
    <BottomSheet
      open={!!entry}
      onClose={onClose}
      title="Edit entry"
      footer={
        <div className="flex gap-2">
          <Button variant="danger" onClick={() => entry && (onDelete(entry), onClose())} aria-label="Delete">
            <Trash2 size={18} />
          </Button>
          <Button block onClick={save}>
            Save
          </Button>
        </div>
      }
    >
      {item && (
        <div className="flex flex-col gap-4">
          <ItemEditor
            item={item}
            multiplier={multiplier}
            onChange={(i, m) => {
              setItem(i)
              setMultiplier(m)
            }}
            favorite={quick.isFavorite(item)}
            onToggleFavorite={() => quick.toggleFavorite(item)}
          />
          <Segmented size="sm" options={MEALS.map((m) => ({ value: m, label: MEAL_LABEL[m] }))} value={meal} onChange={setMeal} />
        </div>
      )}
    </BottomSheet>
  )
}
