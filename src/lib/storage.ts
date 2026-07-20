import { DEFAULT_CAT_SKIN, getCatSkin } from './catSkins'
import type { AppSettings, Memo } from '../types'

const MEMOS_KEY = 'pixel-todo-memos'
const ARCHIVE_KEY = 'pixel-todo-archive'
const SETTINGS_KEY = 'pixel-todo-settings'

export const defaultSettings = (): AppSettings => ({
  windowX: null,
  windowY: null,
  autostart: false,
  catSkin: DEFAULT_CAT_SKIN,
})

function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

async function readJsonFile<T>(name: string, fallback: T): Promise<T> {
  if (!isTauri()) {
    try {
      const key =
        name === 'memos.json'
          ? MEMOS_KEY
          : name === 'archive.json'
            ? ARCHIVE_KEY
            : SETTINGS_KEY
      const raw = localStorage.getItem(key)
      if (!raw) return fallback
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  }

  const { readTextFile, BaseDirectory, exists } = await import(
    '@tauri-apps/plugin-fs'
  )
  const path = `pixel-todo/${name}`
  try {
    if (!(await exists(path, { baseDir: BaseDirectory.AppData }))) {
      return fallback
    }
    const raw = await readTextFile(path, { baseDir: BaseDirectory.AppData })
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

async function writeJsonFile<T>(name: string, data: T): Promise<void> {
  if (!isTauri()) {
    const key =
      name === 'memos.json'
        ? MEMOS_KEY
        : name === 'archive.json'
          ? ARCHIVE_KEY
          : SETTINGS_KEY
    localStorage.setItem(key, JSON.stringify(data))
    return
  }

  const { writeTextFile, mkdir, BaseDirectory } = await import(
    '@tauri-apps/plugin-fs'
  )
  await mkdir('pixel-todo', { baseDir: BaseDirectory.AppData, recursive: true })
  await writeTextFile(`pixel-todo/${name}`, JSON.stringify(data, null, 2), {
    baseDir: BaseDirectory.AppData,
  })
}

export async function loadMemos(): Promise<Memo[]> {
  const data = await readJsonFile<Memo[]>('memos.json', [])
  return Array.isArray(data) ? data : []
}

export async function saveMemos(memos: Memo[]): Promise<void> {
  await writeJsonFile('memos.json', memos)
}

export async function loadArchive(): Promise<Memo[]> {
  const data = await readJsonFile<Memo[]>('archive.json', [])
  return Array.isArray(data) ? data : []
}

export async function saveArchive(memos: Memo[]): Promise<void> {
  await writeJsonFile('archive.json', memos)
}

export async function loadSettings(): Promise<AppSettings> {
  const data = await readJsonFile<Partial<AppSettings>>(
    'settings.json',
    defaultSettings(),
  )
  const merged = { ...defaultSettings(), ...data }
  merged.catSkin = getCatSkin(merged.catSkin).id
  return merged
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await writeJsonFile('settings.json', settings)
}
