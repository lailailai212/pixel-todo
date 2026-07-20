import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { getCatSkin } from '../lib/catSkins'
import { startWindowDrag } from '../lib/windowBridge'
import type { CatSkinId, Memo, PanelView } from '../types'
import { ExportView } from './ExportView'
import { MemoRow } from './MemoRow'
import { SettingsView } from './SettingsView'
import './TodoPanel.css'

type Props = {
  memos: Memo[]
  archive: Memo[]
  toast: string | null
  catSkin: CatSkinId
  onAdd: (content: string) => void
  onToggle: (id: string) => void
  onUpdate: (id: string, content: string) => void
  onRemove: (id: string) => void
  onRestore: (id: string) => void
  onDeleteArchive: (id: string) => void
  onClearArchive: () => void
  onSelectSkin: (id: CatSkinId) => void
  onCollapse: () => void
  onActivity: () => void
  onToast: (msg: string) => void
}

export function TodoPanel({
  memos,
  archive,
  toast,
  catSkin,
  onAdd,
  onToggle,
  onUpdate,
  onRemove,
  onRestore,
  onDeleteArchive,
  onClearArchive,
  onSelectSkin,
  onCollapse,
  onActivity,
  onToast,
}: Props) {
  const [view, setView] = useState<PanelView>('list')
  const [draft, setDraft] = useState('')
  const [composerOpen, setComposerOpen] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const active = memos.filter((t) => !t.done)
  const done = memos.filter((t) => t.done)
  const doneCount = done.length
  const total = memos.length
  const skinPalette = getCatSkin(catSkin).palette

  useEffect(() => {
    if (view !== 'list') setComposerOpen(false)
  }, [view])

  useEffect(() => {
    if (composerOpen) inputRef.current?.focus()
  }, [composerOpen])

  const openComposer = () => {
    setComposerOpen(true)
    onActivity()
  }

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    if (!draft.trim()) return
    onAdd(draft)
    setDraft('')
    onActivity()
  }

  const onComposerKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      if (!draft.trim()) {
        setComposerOpen(false)
      } else {
        setDraft('')
      }
      return
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  const onComposerBlur = () => {
    // Defer so clicking "+" still submits before collapse
    window.setTimeout(() => {
      if (document.activeElement === inputRef.current) return
      if (!draft.trim()) setComposerOpen(false)
    }, 0)
  }

  const todayLabel = new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date())

  return (
    <div
      className="todo-panel"
      onPointerDown={onActivity}
      onKeyDown={onActivity}
    >
      <header
        className="todo-panel__header"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('[data-no-drag]')) return
          void startWindowDrag()
        }}
      >
        <div className="todo-panel__brand">
          <span
            className="todo-panel__cat-mini"
            aria-hidden
            style={{
              background: `linear-gradient(135deg, ${skinPalette.furLight} 40%, ${skinPalette.fur} 40% 70%, ${skinPalette.furDark} 70%)`,
              borderColor: skinPalette.outline,
            }}
          />
          <div>
            <h1 className="todo-panel__title">Pixel ToDo</h1>
            <p className="todo-panel__meta">
              {todayLabel} · {doneCount}/{total}
            </p>
          </div>
        </div>
        <div className="todo-panel__header-actions" data-no-drag>
          <button
            type="button"
            className="todo-panel__icon-btn"
            onClick={() => {
              setView('settings')
              onActivity()
            }}
            aria-label="设置"
            title="设置"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden
            >
              <path
                d="M6.5 1.5h3l.4 1.6a4.5 4.5 0 0 1 1.3.75l1.55-.55 1.5 2.6-1.15 1.15c.1.42.15.86.15 1.3s-.05.88-.15 1.3l1.15 1.15-1.5 2.6-1.55-.55a4.5 4.5 0 0 1-1.3.75L9.5 14.5h-3l-.4-1.6a4.5 4.5 0 0 1-1.3-.75l-1.55.55-1.5-2.6 1.15-1.15A4.7 4.7 0 0 1 2.75 8c0-.44.05-.88.15-1.3L1.75 5.55l1.5-2.6 1.55.55a4.5 4.5 0 0 1 1.3-.75L6.5 1.5Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
          <button
            type="button"
            className="todo-panel__collapse"
            onClick={onCollapse}
            aria-label="收起为小猫"
            title="收起"
          >
            −
          </button>
        </div>
      </header>

      {view === 'list' && (
        <>
          {composerOpen ? (
            <form
              className="todo-panel__composer is-open"
              onSubmit={submit}
              data-no-drag
            >
              <textarea
                ref={inputRef}
                className="todo-panel__input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onComposerKey}
                onBlur={onComposerBlur}
                placeholder="写点什么…（Enter 发送，Shift+Enter 换行）"
                rows={3}
                maxLength={5000}
              />
              <button
                type="submit"
                className="todo-panel__add"
                aria-label="添加"
                disabled={!draft.trim()}
              >
                +
              </button>
            </form>
          ) : (
            <button
              type="button"
              className="todo-panel__composer-trigger"
              data-no-drag
              onClick={openComposer}
            >
              添加备忘…
            </button>
          )}

          <div className="todo-panel__list" data-no-drag>
            {memos.length === 0 && (
              <div className="todo-panel__empty">
                <p>今天还没有备忘</p>
                <span>在上面写一件事吧</span>
              </div>
            )}

            {active.map((memo) => (
              <MemoRow
                key={memo.id}
                memo={memo}
                mode="active"
                onToggle={() => {
                  onToggle(memo.id)
                  onActivity()
                }}
                onUpdate={(content) => {
                  onUpdate(memo.id, content)
                  onActivity()
                }}
                onRemove={() => {
                  onRemove(memo.id)
                  onActivity()
                }}
              />
            ))}

            {done.length > 0 && active.length > 0 && (
              <div className="todo-panel__divider">已完成（满 2 天零点归档）</div>
            )}

            {done.map((memo) => (
              <MemoRow
                key={memo.id}
                memo={memo}
                mode="active"
                onToggle={() => {
                  onToggle(memo.id)
                  onActivity()
                }}
                onUpdate={(content) => {
                  onUpdate(memo.id, content)
                  onActivity()
                }}
                onRemove={() => {
                  onRemove(memo.id)
                  onActivity()
                }}
              />
            ))}
          </div>
        </>
      )}

      {view === 'archive' && (
        <div className="todo-panel__subview" data-no-drag>
          <div className="todo-panel__subhead">
            <button
              type="button"
              className="link-btn"
              onClick={() => setView('settings')}
            >
              ← 返回
            </button>
            <span>归档</span>
            {archive.length > 0 && (
              <button
                type="button"
                className="link-btn is-danger"
                onClick={() => {
                  if (window.confirm(`确定清空全部 ${archive.length} 条归档？`)) {
                    onClearArchive()
                    onActivity()
                  }
                }}
              >
                清空
              </button>
            )}
          </div>
          <div className="todo-panel__list">
            {archive.length === 0 && (
              <div className="todo-panel__empty">
                <p>暂无归档</p>
                <span>已完成满 2 天会在每天零点归档</span>
              </div>
            )}
            {archive.map((memo) => (
              <MemoRow
                key={memo.id}
                memo={memo}
                mode="archive"
                onRestore={() => {
                  onRestore(memo.id)
                  onActivity()
                }}
                onDelete={() => {
                  onDeleteArchive(memo.id)
                  onActivity()
                }}
              />
            ))}
          </div>
        </div>
      )}

      {view === 'export' && (
        <ExportView
          memos={memos}
          archive={archive}
          onBack={() => setView('settings')}
          onActivity={onActivity}
          onToast={onToast}
        />
      )}

      {view === 'settings' && (
        <SettingsView
          catSkin={catSkin}
          archiveCount={archive.length}
          onSelectSkin={onSelectSkin}
          onOpenExport={() => setView('export')}
          onOpenArchive={() => setView('archive')}
          onBack={() => setView('list')}
          onActivity={onActivity}
        />
      )}

      {toast && <div className="todo-panel__toast">{toast}</div>}
    </div>
  )
}
