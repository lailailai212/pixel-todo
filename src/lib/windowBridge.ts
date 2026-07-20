import { CAT_SIZE, PANEL_SIZE, type WidgetMode } from '../types'
import { loadSettings, saveSettings } from './storage'

export function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

type Rect = { x: number; y: number; width: number; height: number }
type Point = { x: number; y: number }

/** Cat position before opening the panel — restored on collapse. */
let savedCatPos: Point | null = null

async function getWorkArea(): Promise<Rect | null> {
  const { currentMonitor, primaryMonitor } = await import(
    '@tauri-apps/api/window'
  )
  const monitor = (await currentMonitor()) ?? (await primaryMonitor())
  if (!monitor) return null

  const area = monitor.workArea
  const scale = monitor.scaleFactor || 1
  return {
    x: area.position.x / scale,
    y: area.position.y / scale,
    width: area.size.width / scale,
    height: area.size.height / scale,
  }
}

function clampSizeToWorkArea(
  width: number,
  height: number,
  work: Rect,
): { width: number; height: number } {
  const margin = 12
  return {
    width: Math.min(width, Math.max(200, work.width - margin)),
    height: Math.min(height, Math.max(180, work.height - margin)),
  }
}

function clampPosToWorkArea(
  x: number,
  y: number,
  width: number,
  height: number,
  work: Rect,
): Point {
  const maxX = work.x + work.width - width
  const maxY = work.y + work.height - height
  return {
    x: Math.min(Math.max(x, work.x), Math.max(work.x, maxX)),
    y: Math.min(Math.max(y, work.y), Math.max(work.y, maxY)),
  }
}

/**
 * Resize for cat/panel mode.
 * - Opening panel: remember cat position, grow toward top-left into the work area.
 * - Collapsing: restore the exact cat position from before expand.
 */
export async function applyWindowMode(mode: WidgetMode): Promise<void> {
  if (!isTauri()) return

  const { getCurrentWindow } = await import('@tauri-apps/api/window')
  const { LogicalSize, LogicalPosition } = await import('@tauri-apps/api/dpi')
  const win = getCurrentWindow()

  const prevPos = await win.outerPosition()
  const prevSize = await win.outerSize()
  const scale = await win.scaleFactor()
  const prevLogical = {
    x: prevPos.x / scale,
    y: prevPos.y / scale,
    width: prevSize.width / scale,
    height: prevSize.height / scale,
  }

  const desired = mode === 'cat' ? CAT_SIZE : PANEL_SIZE
  const work = await getWorkArea()
  const size = work
    ? clampSizeToWorkArea(desired.width, desired.height, work)
    : desired

  await win.setSize(new LogicalSize(size.width, size.height))

  let nextX = prevLogical.x
  let nextY = prevLogical.y

  if (mode === 'panel') {
    // Snapshot cat spot before the window moves.
    savedCatPos = { x: prevLogical.x, y: prevLogical.y }
    // Expand from the cat's bottom-right corner into the screen.
    nextX = prevLogical.x + prevLogical.width - size.width
    nextY = prevLogical.y + prevLogical.height - size.height
  } else if (savedCatPos) {
    nextX = savedCatPos.x
    nextY = savedCatPos.y
  }

  if (work) {
    // Cat restore: only nudge if somehow off-screen; prefer original spot.
    const clamped = clampPosToWorkArea(
      nextX,
      nextY,
      size.width,
      size.height,
      work,
    )
    nextX = clamped.x
    nextY = clamped.y
  }

  await win.setPosition(new LogicalPosition(nextX, nextY))
}

export async function startWindowDrag(): Promise<void> {
  if (!isTauri()) return
  const { getCurrentWindow } = await import('@tauri-apps/api/window')
  await getCurrentWindow().startDragging()
}

export async function restoreWindowPosition(): Promise<void> {
  if (!isTauri()) return
  const settings = await loadSettings()
  if (settings.windowX == null || settings.windowY == null) return

  const { getCurrentWindow } = await import('@tauri-apps/api/window')
  const { LogicalPosition } = await import('@tauri-apps/api/dpi')
  const work = await getWorkArea()
  if (!work) return

  const size = CAT_SIZE
  const clamped = clampPosToWorkArea(
    settings.windowX,
    settings.windowY,
    size.width,
    size.height,
    work,
  )
  savedCatPos = { x: clamped.x, y: clamped.y }
  await getCurrentWindow().setPosition(
    new LogicalPosition(clamped.x, clamped.y),
  )
}

export async function persistWindowPosition(): Promise<void> {
  if (!isTauri()) return
  const { getCurrentWindow } = await import('@tauri-apps/api/window')
  const win = getCurrentWindow()
  const pos = await win.outerPosition()
  const scale = await win.scaleFactor()
  const settings = await loadSettings()
  const point = {
    x: pos.x / scale,
    y: pos.y / scale,
  }
  // Keep cat snapshot in sync when user drags the cat.
  savedCatPos = point
  await saveSettings({
    ...settings,
    windowX: point.x,
    windowY: point.y,
  })
}

export async function setAutostart(enabled: boolean): Promise<void> {
  if (!isTauri()) return
  const { enable, disable } = await import('@tauri-apps/plugin-autostart')
  if (enabled) await enable()
  else await disable()
  const settings = await loadSettings()
  await saveSettings({ ...settings, autostart: enabled })
}
