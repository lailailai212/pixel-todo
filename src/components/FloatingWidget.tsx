import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { useIdleTimer } from '../hooks/useIdleTimer'
import { useMemos } from '../hooks/useMemos'
import { useSettings } from '../hooks/useSettings'
import {
  applyWindowMode,
  isTauri,
  persistWindowPosition,
  restoreWindowPosition,
  startWindowDrag,
} from '../lib/windowBridge'
import type { WidgetMode } from '../types'
import { PixelCat } from './PixelCat'
import { TodoPanel } from './TodoPanel'
import './FloatingWidget.css'

const DRAG_THRESHOLD = 4

function resolveIdleMs() {
  if (typeof window === 'undefined') return 60_000
  const raw = new URLSearchParams(window.location.search).get('idle')
  const seconds = raw ? Number(raw) : 60
  return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 60_000
}

export function FloatingWidget() {
  const [mode, setMode] = useState<WidgetMode>('cat')
  const [hovered, setHovered] = useState(false)
  const idleMs = resolveIdleMs()
  const dragStarted = useRef(false)
  const pointerOrigin = useRef<{ x: number; y: number } | null>(null)

  const {
    memos,
    archive,
    toast,
    addMemo,
    toggleMemo,
    updateMemo,
    removeMemo,
    restoreFromArchive,
    deleteFromArchive,
    clearArchive,
  } = useMemos()
  const { catSkin, setCatSkin } = useSettings()

  const [localToast, setLocalToast] = useState<string | null>(null)
  const displayToast = localToast ?? toast

  const collapse = useCallback(() => {
    setMode('cat')
    void (async () => {
      await applyWindowMode('cat')
      await persistWindowPosition()
    })()
  }, [])

  const { bump } = useIdleTimer(mode === 'panel', idleMs, collapse)

  useEffect(() => {
    void (async () => {
      await restoreWindowPosition()
      await applyWindowMode('cat')
    })()
  }, [])

  useEffect(() => {
    if (!isTauri()) return
    let unlistenShow: (() => void) | undefined
    let unlistenHide: (() => void) | undefined
    ;(async () => {
      const { listen } = await import('@tauri-apps/api/event')
      unlistenShow = await listen('tray-show-panel', () => {
        setMode('panel')
        void applyWindowMode('panel')
        bump()
      })
      unlistenHide = await listen('tray-collapse', () => {
        collapse()
      })
    })()
    return () => {
      unlistenShow?.()
      unlistenHide?.()
    }
  }, [bump, collapse])

  const openPanel = useCallback(() => {
    if (dragStarted.current) return
    setMode('panel')
    void applyWindowMode('panel')
    bump()
  }, [bump])

  const onToast = useCallback((msg: string) => {
    setLocalToast(msg)
    window.setTimeout(() => setLocalToast(null), 2800)
  }, [])

  const onCatPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    dragStarted.current = false
    pointerOrigin.current = { x: e.clientX, y: e.clientY }
  }

  const onCatPointerMove = (e: PointerEvent) => {
    if (!pointerOrigin.current || dragStarted.current) return
    const dx = e.clientX - pointerOrigin.current.x
    const dy = e.clientY - pointerOrigin.current.y
    if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
      dragStarted.current = true
      if (isTauri()) {
        void startWindowDrag()
      }
    }
  }

  const onCatPointerUp = () => {
    pointerOrigin.current = null
  }

  // Browser preview: CSS fixed position — simple translate drag
  const [previewPos, setPreviewPos] = useState({ x: 0, y: 0 })
  const previewDrag = useRef<{
    startX: number
    startY: number
    ox: number
    oy: number
  } | null>(null)

  const onPreviewPointerDown = (e: PointerEvent) => {
    if (isTauri() || mode !== 'cat') return
    previewDrag.current = {
      startX: e.clientX,
      startY: e.clientY,
      ox: previewPos.x,
      oy: previewPos.y,
    }
  }

  const onPreviewPointerMove = (e: PointerEvent) => {
    if (!previewDrag.current || isTauri()) return
    const dx = e.clientX - previewDrag.current.startX
    const dy = e.clientY - previewDrag.current.startY
    if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
      dragStarted.current = true
      setPreviewPos({
        x: previewDrag.current.ox + dx,
        y: previewDrag.current.oy + dy,
      })
    }
  }

  const onPreviewPointerUp = () => {
    previewDrag.current = null
  }

  return (
    <div
      className={`floating-widget mode-${mode} ${isTauri() ? 'is-tauri' : ''}`}
      style={
        !isTauri()
          ? { transform: `translate(${previewPos.x}px, ${previewPos.y}px)` }
          : undefined
      }
    >
      {mode === 'cat' ? (
        <div
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onPointerDown={(e) => {
            onCatPointerDown(e)
            onPreviewPointerDown(e)
          }}
          onPointerMove={(e) => {
            onCatPointerMove(e)
            onPreviewPointerMove(e)
          }}
          onPointerUp={() => {
            onCatPointerUp()
            onPreviewPointerUp()
          }}
          onPointerCancel={() => {
            onCatPointerUp()
            onPreviewPointerUp()
          }}
        >
          <PixelCat hovered={hovered} onOpen={openPanel} skin={catSkin} />
        </div>
      ) : (
        <TodoPanel
          memos={memos}
          archive={archive}
          toast={displayToast}
          catSkin={catSkin}
          onAdd={addMemo}
          onToggle={toggleMemo}
          onUpdate={updateMemo}
          onRemove={removeMemo}
          onRestore={restoreFromArchive}
          onDeleteArchive={deleteFromArchive}
          onClearArchive={clearArchive}
          onSelectSkin={(id) => {
            void setCatSkin(id)
          }}
          onCollapse={collapse}
          onActivity={bump}
          onToast={onToast}
        />
      )}
    </div>
  )
}
