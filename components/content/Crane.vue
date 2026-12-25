<script lang="ts">
// Kept while the visitor moves between pages, so that the crane works by itself only once per visit.
const site = { placed: 5, opened: false }
</script>

<script setup lang="ts">
import { drawCrane, HEIGHT, hover, IDLE, PICK_UP, slot, TOTAL, TRAVEL_Y, WIDTH } from '~/lib/craneDrawing'
import type { Hook, Palette, Scene } from '~/lib/craneDrawing'

const AFTER_CLEARING = 3

const colorMode = useColorMode()
const button = ref<HTMLButtonElement>()
const canvas = ref<HTMLCanvasElement>()

const scene: Scene = { placed: site.placed, loaded: false, hook: { ...IDLE }, waiting: 1 }
let palette: Palette
let frame = 0
let busy = false
let opening: ReturnType<typeof setTimeout>

function readPalette() {
  const css = getComputedStyle(document.documentElement)
  const color = (name: string) => css.getPropertyValue(`--${name}`).trim()
  palette = { bg: color('bg'), plan: color('plan'), tint: color('tint'), sign: color('sign'), onSign: color('on-sign') }
}

function draw() {
  const ctx = canvas.value?.getContext('2d')
  if (ctx) drawCrane(ctx, palette, scene)
}

/** Every pixel of the drawing covers a whole number of screen pixels, and 2 CSS pixels at most. */
function resize() {
  const page = button.value?.parentElement
  if (!page || !canvas.value) return
  const room = innerWidth >= 900
    ? page.clientWidth - Math.min(page.clientWidth / 2, 595) - 40
    : innerWidth - 16
  const scale = Math.max(1, Math.min(Math.floor(2 * devicePixelRatio), Math.floor(room * devicePixelRatio / WIDTH)))
  canvas.value.style.width = `${WIDTH * scale / devicePixelRatio}px`
  canvas.value.style.height = `${HEIGHT * scale / devicePixelRatio}px`
}

function settle() {
  scene.placed = site.placed
  scene.loaded = scene.placed < TOTAL
  scene.waiting = 1
  Object.assign(scene.hook, scene.loaded ? hover(scene.placed) : IDLE)
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2)

function animate(duration: number, step: (progress: number) => void) {
  return new Promise<void>((resolve) => {
    let start: number | undefined
    const tick = (now: number) => {
      start ??= now
      const progress = Math.min(1, (now - start) / duration)
      step(ease(progress))
      draw()
      if (progress < 1) frame = requestAnimationFrame(tick)
      else resolve()
    }
    frame = requestAnimationFrame(tick)
  })
}

function move(axis: keyof Hook, to: number) {
  const from = scene.hook[axis]
  const distance = Math.abs(to - from)
  return animate(axis === 'x' ? 300 + distance * 8 : 200 + distance * 9, (progress) => {
    scene.hook[axis] = from + (to - from) * progress
    // The container that waits next is drawn while the loaded hook travels.
    if (axis === 'x' && scene.loaded) scene.waiting = progress
  })
}

async function clear() {
  scene.loaded = false
  while (scene.placed > AFTER_CLEARING) {
    site.placed = --scene.placed
    await animate(110, () => {})
  }
}

async function putDown() {
  await move('y', slot(scene.placed).y)
  site.placed = ++scene.placed
  scene.loaded = false
  await move('y', TRAVEL_Y)
}

async function pickUp() {
  await move('x', PICK_UP.x)
  await move('y', PICK_UP.y)
  scene.loaded = true
  scene.waiting = 0
  await move('y', TRAVEL_Y)
  await move('x', hover(scene.placed).x)
  await move('y', hover(scene.placed).y)
}

async function deliver() {
  if (busy) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    site.placed = site.placed < TOTAL ? site.placed + 1 : AFTER_CLEARING
    settle()
    return draw()
  }
  busy = true
  if (scene.placed < TOTAL) await putDown()
  else await clear()
  if (scene.placed < TOTAL) await pickUp()
  else await move('x', IDLE.x)
  busy = false
}

onMounted(() => {
  readPalette()
  settle()
  resize()
  draw()
  addEventListener('resize', resize)
  if (!site.opened && !matchMedia('(prefers-reduced-motion: reduce)').matches) opening = setTimeout(deliver, 1400)
  site.opened = true
})

onBeforeUnmount(() => {
  removeEventListener('resize', resize)
  clearTimeout(opening)
  cancelAnimationFrame(frame)
})

watch(() => colorMode.value, () => {
  readPalette()
  draw()
}, { flush: 'post' })
</script>

<template>
  <button
    ref="button"
    type="button"
    class="crane"
    aria-label="Drawing of a tower crane stacking containers named legacy, db, cache, api, auth, queue, web, admin and hotfix. Press to deliver the next one."
    @click="deliver"
  >
    <canvas ref="canvas" :width="WIDTH" :height="HEIGHT" aria-hidden="true" />
  </button>
</template>
