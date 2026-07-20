import { useState, type KeyboardEvent } from 'react'
import type { Memo } from '../types'
import './MemoRow.css'

type Props = {
  memo: Memo
  mode: 'active' | 'archive'
  onToggle?: () => void
  onUpdate?: (content: string) => void
  onRemove?: () => void
  onRestore?: () => void
  onDelete?: () => void
}

export function MemoRow({
  memo,
  mode,
  onToggle,
  onUpdate,
  onRemove,
  onRestore,
  onDelete,
}: Props) {
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(memo.content)
  const [menuOpen, setMenuOpen] = useState(false)

  const lines = memo.content.split('\n')
  const needsClamp = lines.length > 3 || memo.content.length > 90

  const startEdit = () => {
    if (mode !== 'active' || !onUpdate) return
    setDraft(memo.content)
    setEditing(true)
    setMenuOpen(false)
  }

  const saveEdit = () => {
    onUpdate?.(draft)
    setEditing(false)
  }

  const onEditKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setEditing(false)
      setDraft(memo.content)
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      saveEdit()
    }
  }

  return (
    <div className={`memo-row ${memo.done ? 'is-done' : ''}`}>
      {mode === 'active' && (
        <button
          type="button"
          className="memo-row__check"
          onClick={onToggle}
          aria-label={memo.done ? '标记未完成' : '标记完成'}
        >
          {memo.done ? '✓' : ''}
        </button>
      )}

      <div className="memo-row__body">
        {editing ? (
          <textarea
            className="memo-row__edit"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onEditKey}
            onBlur={saveEdit}
            rows={Math.min(8, Math.max(3, draft.split('\n').length))}
            autoFocus
          />
        ) : (
          <button
            type="button"
            className={`memo-row__content ${expanded ? 'is-expanded' : ''}`}
            onDoubleClick={startEdit}
          >
            {memo.content}
          </button>
        )}

        {needsClamp && !editing && (
          <button
            type="button"
            className="memo-row__expand"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? '收起' : '展开'}
          </button>
        )}
      </div>

      <div className="memo-row__more-wrap">
        <button
          type="button"
          className="memo-row__more"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="更多"
        >
          ⋯
        </button>
        {menuOpen && (
          <div className="memo-row__menu">
            {mode === 'active' && (
              <>
                <button type="button" onClick={startEdit}>
                  编辑
                </button>
                <button
                  type="button"
                  className="is-danger"
                  onClick={() => {
                    onRemove?.()
                    setMenuOpen(false)
                  }}
                >
                  删除
                </button>
              </>
            )}
            {mode === 'archive' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onRestore?.()
                    setMenuOpen(false)
                  }}
                >
                  恢复
                </button>
                <button
                  type="button"
                  className="is-danger"
                  onClick={() => {
                    if (window.confirm('确定永久删除这条归档？')) {
                      onDelete?.()
                    }
                    setMenuOpen(false)
                  }}
                >
                  删除
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
