import { ARCHIVE_AFTER_MS, type Memo } from '../types'

/** Move done memos older than 2 days from active list into archive. */
export function runArchivePass(
  memos: Memo[],
  archive: Memo[],
  now = Date.now(),
): { memos: Memo[]; archive: Memo[]; moved: number } {
  const stay: Memo[] = []
  const moving: Memo[] = []

  for (const memo of memos) {
    const due =
      memo.done &&
      memo.completedAt != null &&
      now - memo.completedAt >= ARCHIVE_AFTER_MS
    if (due) {
      moving.push({ ...memo, archivedAt: now, updatedAt: now })
    } else {
      stay.push(memo)
    }
  }

  if (moving.length === 0) {
    return { memos, archive, moved: 0 }
  }

  const archiveIds = new Set(archive.map((m) => m.id))
  const nextArchive = [
    ...moving.filter((m) => !archiveIds.has(m.id)),
    ...archive,
  ]

  return { memos: stay, archive: nextArchive, moved: moving.length }
}

/** ms until next local midnight */
export function msUntilNextMidnight(now = new Date()): number {
  const next = new Date(now)
  next.setHours(24, 0, 0, 0)
  return next.getTime() - now.getTime()
}
