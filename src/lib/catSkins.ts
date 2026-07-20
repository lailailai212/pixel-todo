import type { CatSkinId } from '../types'

export type { CatSkinId }

export type CatPalette = {
  outline: string
  fur: string
  furDark: string
  furLight: string
  white: string
  pink: string
  nose: string
  eye: string
  yarn: string
  food: string
  zzz: string
  /** Draw gray/white tabby stripes on head & back */
  stripes?: boolean
}

export type CatSkinOption = {
  id: CatSkinId
  name: string
  desc: string
  palette: CatPalette
}

export const CAT_SKINS: CatSkinOption[] = [
  {
    id: 'orange',
    name: '橘猫',
    desc: '默认皮肤',
    palette: {
      outline: '#2a221c',
      fur: '#e8a45a',
      furDark: '#c47a32',
      furLight: '#f2c48a',
      white: '#fff6e8',
      pink: '#f0a0a8',
      nose: '#e07080',
      eye: '#2a221c',
      yarn: '#5bb8a8',
      food: '#c45c3a',
      zzz: '#7a6e62',
    },
  },
  {
    id: 'tabby',
    name: '虎斑起司',
    desc: '灰 + 白',
    palette: {
      outline: '#2a221c',
      fur: '#9aa0a6',
      furDark: '#6b7178',
      furLight: '#c5c9ce',
      white: '#f4f5f6',
      pink: '#e8a0a8',
      nose: '#c87880',
      eye: '#2a221c',
      yarn: '#5bb8a8',
      food: '#c45c3a',
      zzz: '#7a6e62',
      stripes: true,
    },
  },
  {
    id: 'white',
    name: '白猫',
    desc: '雪白短毛',
    palette: {
      outline: '#3a342e',
      fur: '#f2efe8',
      furDark: '#d8d2c6',
      furLight: '#ffffff',
      white: '#ffffff',
      pink: '#f0a8b0',
      nose: '#e88890',
      eye: '#3a5a7a',
      yarn: '#5bb8a8',
      food: '#c45c3a',
      zzz: '#8a8074',
    },
  },
  {
    id: 'black',
    name: '黑猫',
    desc: '夜色短毛',
    palette: {
      outline: '#0e0e10',
      fur: '#2c2c32',
      furDark: '#1a1a1e',
      furLight: '#4a4a52',
      white: '#e8e4dc',
      pink: '#c07078',
      nose: '#a85860',
      eye: '#d4c040',
      yarn: '#5bb8a8',
      food: '#c45c3a',
      zzz: '#8a8490',
    },
  },
]

export const DEFAULT_CAT_SKIN: CatSkinId = 'orange'

export function getCatSkin(id: CatSkinId | string | undefined): CatSkinOption {
  return CAT_SKINS.find((s) => s.id === id) ?? CAT_SKINS[0]
}
