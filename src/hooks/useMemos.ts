import { useCallback, useEffect, useRef, useState } from 'react'
import { msUntilNextMidnight, runArchivePass } from '../lib/archive'
import {
  loadArchive,
  loadMemos,
  saveArchive,
  saveMemos,
} from '../lib/storage'
import { MEMO_MAX_LENGTH, type Memo } from '../types'

function clampContent(raw: string): { content: string; truncated: boolean } {
  const trimmed = raw.replace(/\r\n/g, '\n')
  if (trimmed.length <= MEMO_MAX_LENGTH) {
    return { content: trimmed, truncated: false }
  }
  return {
    content: trimmed.slice(0, MEMO_MAX_LENGTH),
    truncated: true,
  }
}

export function useMemos() {
  const [memos, setMemos] = useState<Memo[]>([])
  const [archive, setArchive] = useState<Memo[]>([])
  const [ready, setReady] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const memosRef = useRef(memos)
  const archiveRef = useRef(archive)
  memosRef.current = memos
  archiveRef.current = archive

  const persist = useCallback(async (nextMemos: Memo[], nextArchive: Memo[]) => {
    setMemos(nextMemos)
    setArchive(nextArchive)
    await Promise.all([saveMemos(nextMemos), saveArchive(nextArchive)])
  }, [])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 2800)
  }, [])

  const archivePass = useCallback(async () => {
    const result = runArchivePass(memosRef.current, archiveRef.current)
    if (result.moved === 0) return
    await persist(result.memos, result.archive)
    showToast(`已归档 ${result.moved} 条`)
  }, [persist, showToast])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const [m, a] = await Promise.all([loadMemos(), loadArchive()])
      if (cancelled) return
      const result = runArchivePass(m, a)
      setMemos(result.memos)
      setArchive(result.archive)
      if (result.moved > 0) {
        await Promise.all([
          saveMemos(result.memos),
          saveArchive(result.archive),
        ])
        showToast(`已归档 ${result.moved} 条`)
      }
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [showToast])

  // Schedule archive at local midnight
  useEffect(() => {
    if (!ready) return
    let timer: number | null = null
    const schedule = () => {
      timer = window.setTimeout(async () => {
        await archivePass()
        schedule()
      }, msUntilNextMidnight())
    }
    schedule()
    return () => {
      if (timer != null) window.clearTimeout(timer)
    }
  }, [ready, archivePass])

  const addMemo = useCallback(
    async (raw: string) => {
      const { content, truncated } = clampContent(raw)
      if (!content.trim()) return
      const now = Date.now()
      const memo: Memo = {
        id: crypto.randomUUID(),
        content: content.trimEnd(),
        done: false,
        createdAt: now,
        updatedAt: now,
        completedAt: null,
        archivedAt: null,
      }
      await persist([memo, ...memosRef.current], archiveRef.current)
      if (truncated) showToast(`已截断至 ${MEMO_MAX_LENGTH} 字`)
    },
    [persist, showToast],
  )

  const toggleMemo = useCallback(
    async (id: string) => {
      const next = memosRef.current.map((m) => {
        if (m.id !== id) return m
        const done = !m.done
        return {
          ...m,
          done,
          updatedAt: Date.now(),
          completedAt: done ? Date.now() : null,
        }
      })
      await persist(next, archiveRef.current)
    },
    [persist],
  )

  const updateMemo = useCallback(
    async (id: string, raw: string) => {
      const { content, truncated } = clampContent(raw)
      if (!content.trim()) return
      const next = memosRef.current.map((m) =>
        m.id === id
          ? { ...m, content: content.trimEnd(), updatedAt: Date.now() }
          : m,
      )
      await persist(next, archiveRef.current)
      if (truncated) showToast(`已截断至 ${MEMO_MAX_LENGTH} 字`)
    },
    [persist, showToast],
  )

  const removeMemo = useCallback(
    async (id: string) => {
      await persist(
        memosRef.current.filter((m) => m.id !== id),
        archiveRef.current,
      )
    },
    [persist],
  )

  const restoreFromArchive = useCallback(
    async (id: string) => {
      const item = archiveRef.current.find((m) => m.id === id)
      if (!item) return
      const restored: Memo = {
        ...item,
        archivedAt: null,
        updatedAt: Date.now(),
      }
      await persist(
        [restored, ...memosRef.current],
        archiveRef.current.filter((m) => m.id !== id),
      )
    },
    [persist],
  )

  const deleteFromArchive = useCallback(
    async (id: string) => {
      await persist(
        memosRef.current,
        archiveRef.current.filter((m) => m.id !== id),
      )
    },
    [persist],
  )

  const clearArchive = useCallback(async () => {
    await persist(memosRef.current, [])
    showToast('归档已清空')
  }, [persist, showToast])

  return {
    memos,
    archive,
    ready,
    toast,
    addMemo,
    toggleMemo,
    updateMemo,
    removeMemo,
    restoreFromArchive,
    deleteFromArchive,
    clearArchive,
  }
}
