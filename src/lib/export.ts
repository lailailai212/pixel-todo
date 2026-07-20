import type { Memo } from '../types'

function startOfDay(d: Date): number {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x.getTime()
}

function endOfDay(d: Date): number {
  const x = new Date(d)
  x.setHours(23, 59, 59, 999)
  return x.getTime()
}

export function filterCompletedInRange(
  memos: Memo[],
  archive: Memo[],
  from: Date,
  to: Date,
): Memo[] {
  const start = startOfDay(from)
  const end = endOfDay(to)
  const all = [...memos, ...archive]
  return all
    .filter(
      (m) =>
        m.done &&
        m.completedAt != null &&
        m.completedAt >= start &&
        m.completedAt <= end,
    )
    .sort((a, b) => (a.completedAt ?? 0) - (b.completedAt ?? 0))
}

function formatStamp(ts: number): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(ts))
}

function formatDay(d: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

function escapeMemoBody(content: string): string {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  if (lines.length === 1) return lines[0]
  return [lines[0], ...lines.slice(1).map((l) => `  ${l}`)].join('\n')
}

export function buildExportMarkdown(
  items: Memo[],
  from: Date,
  to: Date,
): string {
  const header = [
    '# Pixel ToDo 导出',
    `范围：${formatDay(from)} ~ ${formatDay(to)}`,
    `仅已完成，共 ${items.length} 条`,
    '',
  ]

  const body = items.map((m) => {
    const when = m.completedAt ? formatStamp(m.completedAt) : '未知'
    return `- [完成于 ${when}] ${escapeMemoBody(m.content)}`
  })

  return [...header, ...body, ''].join('\n')
}

export function defaultExportFilename(from: Date, to: Date): string {
  const fmt = (d: Date) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
  return `备忘录-已完成-${fmt(from)}_${fmt(to)}.md`
}
