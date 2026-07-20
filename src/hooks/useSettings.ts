import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_CAT_SKIN } from '../lib/catSkins'
import { loadSettings, saveSettings } from '../lib/storage'
import type { AppSettings, CatSkinId } from '../types'

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings | null>(null)

  useEffect(() => {
    let cancelled = false
    void loadSettings().then((s) => {
      if (!cancelled) setSettings(s)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    const current = (await loadSettings()) ?? {
      windowX: null,
      windowY: null,
      autostart: false,
      catSkin: DEFAULT_CAT_SKIN,
    }
    const next = { ...current, ...patch }
    await saveSettings(next)
    setSettings(next)
    return next
  }, [])

  const setCatSkin = useCallback(
    async (catSkin: CatSkinId) => {
      await updateSettings({ catSkin })
    },
    [updateSettings],
  )

  return {
    settings,
    catSkin: settings?.catSkin ?? DEFAULT_CAT_SKIN,
    setCatSkin,
    updateSettings,
  }
}
