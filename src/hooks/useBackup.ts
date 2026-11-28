import { useRepo } from '../data/DataProvider'
import type { Backup } from '../data/repo'
import { toDateKey } from '../lib/nutrition'

export function useBackup() {
  const repo = useRepo()

  return {
    async exportFile() {
      const data = await repo.exportAll()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const file = new File([blob], `cals-backup-${toDateKey()}.json`, { type: 'application/json' })
      // iOS: the share sheet lets you save to Files. Elsewhere: download.
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] })
          return
        } catch {
          /* cancelled → fall back to download */
        }
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      a.click()
      URL.revokeObjectURL(url)
    },

    /** Returns the number of entries imported. */
    async importFile(file: File): Promise<number> {
      const data = JSON.parse(await file.text()) as Backup
      if (data?.app !== 'cals' || !Array.isArray(data.entries)) throw new Error('Not a cals backup file.')
      await repo.importAll({ ...data, favorites: data.favorites ?? [] })
      return data.entries.length
    },
  }
}
