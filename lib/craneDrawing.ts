// The elevation of a tower crane stacking containers, drawn on a small grid that CSS scales up.

export const WIDTH = 256
export const HEIGHT = 168

const GROUND = HEIGHT
const JIB = 40
const MAST = 218
const CONTAINER = { width: 42, height: 15 }

/** Where the hook takes the next container from, and how high it travels. */
export const PICK_UP = { x: 24, y: GROUND - CONTAINER.height }
export const TRAVEL_Y = JIB + 21
export const IDLE = { x: 140, y: JIB + 9 }

export interface Palette {
  bg: string
  plan: string
  tint: string
  sign: string
  onSign: string
}

/** The hook, seen from the container under it: `x` is its middle and `y` its top. */
export interface Hook {
  x: number
  y: number
}

export interface Scene {
  /** How many containers of the plan are in place. */
  placed: number
  /** Whether the next one hangs from the hook. */
  loaded: boolean
  hook: Hook
  /** From 0 to 1, how much of the waiting container is drawn. */
  waiting: number
}

// In delivery order: name, column, storey.
const PLAN = ([
  ['LEGACY', 0, 0], ['DB', 1, 0], ['CACHE', 2, 0],
  ['API', 0, 1], ['AUTH', 1, 1], ['QUEUE', 2, 1],
  ['WEB', 0, 2], ['ADMIN', 1, 2],
  ['HOTFIX', 1, 3],
] as const).map(([name, column, storey]) => ({
  name,
  x: 56 + column * 44,
  y: GROUND - CONTAINER.height - storey * (CONTAINER.height - 1),
}))

export const TOTAL = PLAN.length

/** Where the hook lets container `index` go. */
export const slot = (index: number): Hook => ({
  x: PLAN[index].x + CONTAINER.width / 2,
  y: PLAN[index].y,
})

/** Where container `index` hangs until it is delivered. */
export const hover = (index: number): Hook => ({ ...slot(index), y: PLAN[index].y - 34 })

// Letters are 5 rows high, written row after row.
const GLYPHS: Record<string, string> = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '11111', L: '100100100100111', M: '1000111011101011000110001', N: '10011101101110011001',
  O: '111101101101111', P: '110101110100100', Q: '010101101110011', T: '111010010010010',
  U: '101101101101111', W: '1000110001101011010101010', X: '101101010101101', Y: '101101010010010',
  0: '111101101101111', 1: '010110010010111', 3: '111001011001111', 6: '111100111101111',
  '+': '000010111010000', '±': '010111010000111', '.': '00001',
}
const glyphWidth = (character: string) => GLYPHS[character].length / 5
const textWidth = (text: string) => [...text].reduce((width, c) => width + glyphWidth(c) + 1, -1)

export function drawCrane(ctx: CanvasRenderingContext2D, palette: Palette, scene: Scene) {
  const { bg, plan, tint, sign, onSign } = palette

  const rect = (x: number, y: number, width: number, height: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, width, height)
  }
  const line = (x0: number, y0: number, x1: number, y1: number, color: string) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
    for (let i = 0; i <= steps; i++) {
      rect(Math.round(x0 + (x1 - x0) * i / steps), Math.round(y0 + (y1 - y0) * i / steps), 1, 1, color)
    }
  }
  const box = (x: number, y: number, width: number, height: number, color: string) => {
    rect(x, y, width, height, color)
    rect(x + 1, y + 1, width - 2, height - 2, bg)
  }
  const text = (value: string, x: number, y: number, color: string) => {
    for (const character of value) {
      const width = glyphWidth(character)
      ;[...GLYPHS[character]].forEach((bit, i) => {
        if (bit === '1') rect(x + i % width, y + Math.floor(i / width), 1, 1, color)
      })
      x += width + 1
    }
  }

  const planned = (x: number, y: number) => {
    const { width, height } = CONTAINER
    for (let i = 0; i < width; i += 4) {
      rect(x + i, y, 2, 1, tint)
      rect(x + i, y + height - 1, 2, 1, tint)
    }
    for (let i = 0; i < height; i += 4) {
      rect(x, y + i, 1, 2, tint)
      rect(x + width - 1, y + i, 1, 2, tint)
    }
  }
  const container = (name: string, x: number, y: number, { onHook = false, drawn = 1 } = {}) => {
    const { width, height } = CONTAINER
    const edge = onHook ? onSign : plan
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, Math.round(width * drawn), height)
    ctx.clip()
    rect(x, y, width, height, edge)
    rect(x + 1, y + 1, width - 2, height - 2, onHook ? sign : bg)
    const label = textWidth(name)
    const start = (width - label) >> 1
    for (let i = 3; i < width - 2; i += 3) {
      if (i < start - 2 || i > start + label + 1) rect(x + i, y + 3, 1, height - 6, onHook ? '#d9a300' : tint)
    }
    text(name, x + start, y + 5, edge)
    ctx.restore()
  }
  const level = (y: number, label: string) => {
    rect(192, y, 20, 1, tint)
    for (let i = 0; i < 3; i++) rect(194 - i, y - 1 - i, 1 + 2 * i, 1, plan)
    text(label, 191, y - 10, plan)
  }

  const crane = () => {
    // Stays
    line(MAST + 4, 14, 84, JIB - 6, tint)
    line(MAST + 4, 14, 248, JIB - 3, tint)
    line(MAST, JIB - 6, MAST + 4, 13, plan)
    line(MAST + 8, JIB - 6, MAST + 4, 13, plan)
    // Mast
    for (let y = JIB + 2; y < GROUND - 4; y += 8) {
      line(MAST + 1, y, MAST + 7, y + 7, tint)
      rect(MAST, y, 9, 1, tint)
    }
    rect(MAST, JIB - 6, 1, GROUND - JIB + 3, plan)
    rect(MAST + 8, JIB - 6, 1, GROUND - JIB + 3, plan)
    // Jib and counter-jib
    for (let x = 10; x < MAST - 6; x += 10) {
      line(x, JIB - 1, x + 5, JIB - 5, tint)
      line(x + 5, JIB - 5, x + 10, JIB - 1, tint)
    }
    rect(8, JIB, 244, 1, plan)
    rect(13, JIB - 6, MAST - 13, 1, plan)
    line(8, JIB, 13, JIB - 6, plan)
    rect(MAST + 8, JIB - 3, 26, 1, plan)
    // Counterweight, cab and base
    box(238, JIB, 12, 11, plan)
    for (let i = 2; i < 10; i += 3) rect(238 + i, JIB + 2, 1, 7, tint)
    box(MAST - 11, JIB, 12, 12, plan)
    rect(MAST - 9, JIB + 3, 5, 5, tint)
    box(MAST - 6, GROUND - 4, 21, 4, plan)
  }

  ctx.clearRect(0, 0, WIDTH, HEIGHT)
  PLAN.slice(scene.placed).forEach(({ x, y }) => planned(x, y))
  PLAN.slice(0, scene.placed).forEach(({ name, x, y }) => container(name, x, y))

  // Four containers of 2.59 m
  level(GROUND, '±0.00')
  level(PLAN[TOTAL - 1].y, '+10.36')

  const next = PLAN[scene.placed + (scene.loaded ? 1 : 0)]
  if (next) container(next.name, PICK_UP.x - CONTAINER.width / 2, PICK_UP.y, { drawn: scene.waiting })
  crane()

  const x = Math.round(scene.hook.x)
  const y = Math.round(scene.hook.y)
  rect(x - 5, JIB + 1, 11, 2, plan)
  rect(x, JIB + 3, 1, Math.max(0, y - JIB - 12), plan)
  rect(x - 1, y - 10, 3, 3, plan)
  if (scene.loaded) {
    line(x, y - 7, x - 18, y - 1, plan)
    line(x, y - 7, x + 18, y - 1, plan)
    container(PLAN[scene.placed].name, x - CONTAINER.width / 2, y, { onHook: true })
  }
}
