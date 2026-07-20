import { useMemo, useState } from 'react'
import {
  buildExportMarkdown,
  defaultExportFilename,
  filterCompletedInRange,
} from '../lib/export'
import { isTauri } from '../lib/windowBridge'
import type { Memo } from '../types'
import './ExportView.css'

type Props = {
  memos: Memo[]
  archive: Memo[]
  onBack: () => void
  onActivity: () => void
  onToast: (msg: string) => void
}

type Preset = 'today' | '7d' | '30d' | 'custom'

function toInputDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function fromInputDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function rangeForPreset(preset: Preset): { from: Date; to: Date } {
  const to = new Date()
  const from = new Date()
  if (preset === '7d') from.setDate(from.getDate() - 6)
  if (preset === '30d') from.setDate(from.getDate() - 29)
  return { from, to }
}

export function ExportView({
  memos,
  archive,
  onBack,
  onActivity,
  onToast,
}: Props) {
  const [preset, setPreset] = useState<Preset>('7d')
  const initial = rangeForPreset('7d')
  const [fromStr, setFromStr] = useState(toInputDate(initial.from))
  const [toStr, setToStr] = useState(toInputDate(initial.to))
  const [busy, setBusy] = useState(false)

  const applyPreset = (p: Preset) => {
    setPreset(p)
    onActivity()
    if (p === 'custom') return
    const { from, to } = rangeForPreset(p)
    setFromStr(toInputDate(from))
    setToStr(toInputDate(to))
  }

  const from = fromInputDate(fromStr)
  const to = fromInputDate(toStr)

  const items = useMemo(
    () => filterCompletedInRange(memos, archive, from, to),
    [memos, archive, fromStr, toStr],
  )

  const doExport = async () => {
    onActivity()
    if (items.length === 0) return
    const md = buildExportMarkdown(items, from, to)
    const filename = defaultExportFilename(from, to)
    setBusy(true)
    try {
      if (isTauri()) {
        const { save } = await import('@tauri-apps/plugin-dialog')
        const { writeTextFile } = await import('@tauri-apps/plugin-fs')
        const path = await save({
          defaultPath: filename,
          filters: [{ name: 'Markdown', extensions: ['md'] }],
        })
        if (!path) return
        await writeTextFile(path, md)
        onToast(`已导出 ${items.length} 条`)
      } else {
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        a.click()
        URL.revokeObjectURL(url)
        onToast(`已导出 ${items.length} 条`)
      }
    } catch {
      onToast('导出失败')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="export-view" data-no-drag>
      <div className="export-view__toolbar">
        <button type="button" className="link-btn" onClick={onBack}>
          ← 返回
        </button>
        <span>导出已完成</span>
      </div>

      <div className="export-view__presets">
        {(
          [
            ['today', '今天'],
            ['7d', '近 7 天'],
            ['30d', '近 30 天'],
            ['custom', '自定义'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={preset === key ? 'is-active' : ''}
            onClick={() => applyPreset(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="export-view__dates">
        <label>
          开始
          <input
            type="date"
            value={fromStr}
            onChange={(e) => {
              setPreset('custom')
              setFromStr(e.target.value)
              onActivity()
            }}
          />
        </label>
        <label>
          结束
          <input
            type="date"
            value={toStr}
            onChange={(e) => {
              setPreset('custom')
              setToStr(e.target.value)
              onActivity()
            }}
          />
        </label>
      </div>

      <p className="export-view__count">将导出 {items.length} 条已完成</p>

      <button
        type="button"
        className="export-view__go"
        disabled={items.length === 0 || busy}
        onClick={doExport}
      >
        {busy ? '导出中…' : '导出到文件'}
      </button>
    </div>
  )
}
