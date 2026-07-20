export type Memo = {
  id: string
  content: string
  done: boolean
  createdAt: number
  updatedAt: number
  completedAt: number | null
  archivedAt: number | null
}

export type CatSkinId = 'orange' | 'tabby' | 'white' | 'black'

export type AppSettings = {
  windowX: number | null
  windowY: number | null
  autostart: boolean
  catSkin: CatSkinId
}

export type WidgetMode = 'cat' | 'panel'

export type PanelView = 'list' | 'archive' | 'export' | 'settings'

export type CatBehavior =
  | 'idle'
  | 'lick'
  | 'wash'
  | 'sleep'
  | 'eat'
  | 'play'
  | 'look'

export const MEMO_MAX_LENGTH = 5000
export const ARCHIVE_AFTER_MS = 2 * 24 * 60 * 60 * 1000

export const CAT_SIZE = { width: 128, height: 140 }
export const PANEL_SIZE = { width: 340, height: 480 }
