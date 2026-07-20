import { useEffect, useRef, useState } from 'react'
import { getCatSkin, type CatPalette } from '../lib/catSkins'
import type { CatBehavior, CatSkinId } from '../types'
import './PixelCat.css'

const SCALE = 6
const W = 16
const H = 16

type Pixel = [number, number, string]

function px(pixels: Pixel[], ctx: CanvasRenderingContext2D) {
  for (const [x, y, color] of pixels) {
    ctx.fillStyle = color
    ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE)
  }
}

function baseBody(frame: number, C: CatPalette, look = false): Pixel[] {
  const blink = frame % 12 === 11
  const breathe = frame % 8 < 4 ? 0 : 1
  const eyeY = look ? 6 : 7
  const pixels: Pixel[] = [
    [4, 2, C.outline],
    [5, 2, C.fur],
    [5, 3, C.fur],
    [4, 3, C.furDark],
    [11, 2, C.outline],
    [10, 2, C.fur],
    [10, 3, C.fur],
    [11, 3, C.furDark],
    [5, 4, C.pink],
    [10, 4, C.pink],
    [3, 4, C.outline],
    [12, 4, C.outline],
    [3, 5, C.fur],
    [4, 5, C.furLight],
    [5, 5, C.fur],
    [6, 5, C.fur],
    [7, 5, C.fur],
    [8, 5, C.fur],
    [9, 5, C.fur],
    [10, 5, C.fur],
    [11, 5, C.furLight],
    [12, 5, C.fur],
    [2, 6, C.outline],
    [13, 6, C.outline],
    [2, 7, C.outline],
    [13, 7, C.outline],
    [2, 8, C.outline],
    [13, 8, C.outline],
    [3, 6, C.fur],
    [4, 6, C.fur],
    [5, 6, C.fur],
    [6, 6, C.fur],
    [7, 6, C.fur],
    [8, 6, C.fur],
    [9, 6, C.fur],
    [10, 6, C.fur],
    [11, 6, C.fur],
    [12, 6, C.fur],
    [3, 7, C.fur],
    [4, 7, C.fur],
    [5, 7, C.fur],
    [6, 7, C.fur],
    [7, 7, C.fur],
    [8, 7, C.fur],
    [9, 7, C.fur],
    [10, 7, C.fur],
    [11, 7, C.fur],
    [12, 7, C.fur],
    [3, 8, C.fur],
    [4, 8, C.fur],
    [5, 8, C.fur],
    [6, 8, C.fur],
    [7, 8, C.fur],
    [8, 8, C.fur],
    [9, 8, C.fur],
    [10, 8, C.fur],
    [11, 8, C.fur],
    [12, 8, C.fur],
    [6, 8, C.white],
    [7, 8, C.white],
    [8, 8, C.white],
    [9, 8, C.white],
    [7, 9, C.nose],
    [8, 9, C.nose],
    [4, 10 + breathe, C.outline],
    [11, 10 + breathe, C.outline],
    [4, 11 + breathe, C.fur],
    [5, 11 + breathe, C.fur],
    [6, 11 + breathe, C.furLight],
    [7, 11 + breathe, C.furLight],
    [8, 11 + breathe, C.furLight],
    [9, 11 + breathe, C.fur],
    [10, 11 + breathe, C.fur],
    [11, 11 + breathe, C.fur],
    [4, 12 + breathe, C.furDark],
    [5, 12 + breathe, C.fur],
    [6, 12 + breathe, C.fur],
    [7, 12 + breathe, C.fur],
    [8, 12 + breathe, C.fur],
    [9, 12 + breathe, C.fur],
    [10, 12 + breathe, C.fur],
    [11, 12 + breathe, C.furDark],
    [5, 14, C.white],
    [6, 14, C.white],
    [9, 14, C.white],
    [10, 14, C.white],
    [5, 15, C.outline],
    [6, 15, C.outline],
    [9, 15, C.outline],
    [10, 15, C.outline],
    [12, 11 + breathe, C.furDark],
    [13, 10 + breathe, C.fur],
    [14, 9 + (frame % 6 < 3 ? 0 : 1), C.fur],
  ]

  if (C.stripes) {
    pixels.push(
      [6, 5, C.furDark],
      [7, 5, C.furDark],
      [8, 5, C.white],
      [9, 5, C.furDark],
      [6, 6, C.furDark],
      [9, 6, C.furDark],
      [5, 11 + breathe, C.furDark],
      [7, 11 + breathe, C.white],
      [9, 11 + breathe, C.furDark],
      [6, 12 + breathe, C.furDark],
      [8, 12 + breathe, C.white],
    )
  }

  if (blink && !look) {
    pixels.push([5, eyeY, C.outline], [10, eyeY, C.outline])
  } else {
    pixels.push(
      [5, eyeY, C.eye],
      [6, eyeY, C.white],
      [10, eyeY, C.eye],
      [11, eyeY, C.white],
    )
  }

  return pixels
}

function drawBehavior(
  ctx: CanvasRenderingContext2D,
  behavior: CatBehavior,
  frame: number,
  C: CatPalette,
) {
  ctx.clearRect(0, 0, W * SCALE, H * SCALE)
  let pixels: Pixel[] = []

  switch (behavior) {
    case 'look':
      pixels = baseBody(frame, C, true)
      break
    case 'lick': {
      pixels = baseBody(frame, C)
      const lift = frame % 6 < 3
      if (lift) {
        pixels = pixels.filter(
          ([x, y]) => !(y >= 14 && (x === 5 || x === 6)),
        )
        pixels.push([4, 9, C.white], [5, 9, C.white], [5, 10, C.pink])
      }
      break
    }
    case 'wash': {
      pixels = baseBody(frame, C)
      const phase = frame % 8
      pixels.push(
        [3, 5 + (phase < 4 ? 0 : 1), C.white],
        [2, 6 + (phase < 4 ? 0 : 1), C.white],
        [3, 7, C.pink],
      )
      break
    }
    case 'sleep': {
      pixels = baseBody(frame, C).map(([x, y, c]) => {
        if (c === C.eye || (c === C.white && (x === 6 || x === 11) && y <= 8)) {
          return [x, y, C.fur] as Pixel
        }
        return [x, y, c] as Pixel
      })
      pixels.push([5, 7, C.outline], [10, 7, C.outline])
      const z = frame % 9
      if (z < 3) pixels.push([13, 3, C.zzz])
      else if (z < 6) pixels.push([14, 2, C.zzz], [13, 3, C.zzz])
      else pixels.push([14, 1, C.zzz], [14, 2, C.zzz], [13, 3, C.zzz])
      break
    }
    case 'eat': {
      pixels = baseBody(frame, C)
      pixels.push(
        [6, 13, C.food],
        [7, 13, C.food],
        [8, 13, C.food],
        [9, 13, C.food],
        [7, 14, C.outline],
        [8, 14, C.outline],
      )
      if (frame % 4 < 2) {
        pixels.push([7, 9, C.outline], [8, 9, C.outline])
      }
      break
    }
    case 'play': {
      pixels = baseBody(frame, C)
      const bob = frame % 6 < 3 ? 0 : 1
      pixels.push(
        [1, 12 + bob, C.yarn],
        [2, 12 + bob, C.yarn],
        [2, 13 + bob, C.yarn],
        [1, 13 + bob, C.outline],
      )
      pixels = pixels.filter(
        ([x, y]) => !(y >= 14 && (x === 5 || x === 6)),
      )
      pixels.push([3, 12 + bob, C.white], [3, 13 + bob, C.outline])
      break
    }
    default:
      pixels = baseBody(frame, C)
  }

  px(pixels, ctx)
}

const RANDOM_BEHAVIORS: CatBehavior[] = [
  'lick',
  'wash',
  'sleep',
  'eat',
  'play',
]

export const BEHAVIOR_MS: Record<CatBehavior, number> = {
  idle: 0,
  look: 0,
  lick: 2200,
  wash: 2200,
  eat: 2200,
  play: 2200,
  sleep: 4000,
}

type Props = {
  hovered: boolean
  onOpen: () => void
  skin?: CatSkinId
  forceBehavior?: CatBehavior | null
}

export function PixelCat({
  hovered,
  onOpen,
  skin = 'orange',
  forceBehavior = null,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [behavior, setBehavior] = useState<CatBehavior>('idle')
  const [hint, setHint] = useState(false)
  const frameRef = useRef(0)
  const behaviorRef = useRef<CatBehavior>('idle')
  const skinRef = useRef(skin)
  const actionTimerRef = useRef<number | null>(null)

  skinRef.current = skin

  const clearActionTimer = () => {
    if (actionTimerRef.current != null) {
      window.clearTimeout(actionTimerRef.current)
      actionTimerRef.current = null
    }
  }

  useEffect(() => {
    behaviorRef.current = hovered ? 'look' : behavior
  }, [hovered, behavior])

  useEffect(() => {
    if (forceBehavior) {
      clearActionTimer()
      setBehavior(forceBehavior)
      setHint(false)
      return
    }
    if (hovered) {
      setBehavior('look')
      setHint(true)
      return
    }
    setHint(false)
    setBehavior((b) => (b === 'look' ? 'idle' : b))
  }, [hovered, forceBehavior])

  useEffect(() => {
    if (hovered || forceBehavior) return
    const id = window.setInterval(() => {
      const current = behaviorRef.current
      if (current !== 'idle' && current !== 'look') return
      if (Math.random() >= 0.45) return
      const next =
        RANDOM_BEHAVIORS[Math.floor(Math.random() * RANDOM_BEHAVIORS.length)]
      clearActionTimer()
      setBehavior(next)
      const ms = BEHAVIOR_MS[next]
      if (ms > 0) {
        actionTimerRef.current = window.setTimeout(() => {
          setBehavior('idle')
        }, ms)
      }
    }, 3200)
    return () => {
      window.clearInterval(id)
      clearActionTimer()
    }
  }, [hovered, forceBehavior])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false

    let raf = 0
    let last = 0
    const tick = (t: number) => {
      if (t - last > 140) {
        frameRef.current += 1
        const palette = getCatSkin(skinRef.current).palette
        drawBehavior(ctx, behaviorRef.current, frameRef.current, palette)
        last = t
      }
      raf = requestAnimationFrame(tick)
    }
    const palette = getCatSkin(skinRef.current).palette
    drawBehavior(ctx, behaviorRef.current, 0, palette)
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Redraw immediately when skin changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    drawBehavior(
      ctx,
      behaviorRef.current,
      frameRef.current,
      getCatSkin(skin).palette,
    )
  }, [skin])

  return (
    <button
      type="button"
      className={`pixel-cat ${hovered ? 'is-hovered' : ''}`}
      onClick={(e) => {
        e.stopPropagation()
        onOpen()
      }}
      aria-label="打开待办"
      title="点击打开待办"
    >
      <canvas
        ref={canvasRef}
        width={W * SCALE}
        height={H * SCALE}
        className="pixel-cat__canvas"
      />
      {hint && <span className="pixel-cat__hint">点击打开</span>}
    </button>
  )
}
