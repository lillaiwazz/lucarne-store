// Pixel light: lights that cast soft shadows, walls that catch them on their faces, and light
// that bounces off walls in their color. All of it in game pixels, for a game's own render.ts
// (copy lucarne/render.ts to render.ts), which imports lightValues and renderLit from this file
// and becomes:
//
//   export const values = { ...lightValues }
//   export function render(frame: Frame) {
//     renderLit(frame)
//   }
//
// - A thing shines with `screen.set({ light: '#ffb060', reach: 90 })` in its draw(): a light of
//   that color, reaching that far in game pixels, centered on the actor's position (its origin),
//   or `rise` pixels above it. Its bright pixels are drawn at full strength, unlit: a flame, a
//   crystal, a lamp.
// - A thing blocks light with `screen.set({ solid: true })`, and so does every tile of the
//   layers named in SOLID_LAYERS. A light inside something that blocks shines out of it: a
//   bearer can carry a lantern and still cast a shadow from the torches.
// - The game service sets the dark in its draw(): `screen.set({ ambient: '#141228' })`, the
//   light where no light reaches ('#ffffff' is the art as drawn).
//
// How: what blocks light becomes a distance field (a jump flood: each pixel learns where its
// nearest wall is, in ten passes). Each light then walks from every pixel towards itself, in
// steps as long as that distance, and the closest a walk passes by a wall makes the shadow's
// soft edge. A wall pixel walks through its own wall first, so the face turned to a light
// catches it, smoothed among the wall's pixels. Then each pixel looks around in twelve directions for the walls those lights
// hit, and takes back some of their color: the bounce. The screen gets the art, times the
// light in bands, with a dither between them.

import { flag, number, shader, text, type Frame, type Thing } from 'lucarne'

/** The layers whose tiles block light: a game names its own walls here. */
const SOLID_LAYERS = ['crypt-walls']
/** The most lights drawn in a frame: the nearest to the middle of the screen. */
const MOST_LIGHTS = 16

/** The values a game's render.ts declares for pixel light: `export const values = { ...lightValues }`. */
export const lightValues = {
  /** On a thing: its light's color ('' for none). */
  light: text(''),
  /** On a thing: how far its light reaches, in game pixels. */
  reach: number(0),
  /** On a thing: how far above its position its light is, in game pixels. */
  rise: number(0),
  /** On a thing: it blocks light. */
  solid: flag(false),
  /** On the frame: the light where no light reaches. */
  ambient: text('#24223a'),
}

type Light = { x: number; y: number; reach: number; color: string }

export function renderLit(frame: Frame) {
  // The world in game pixels, one pixel larger than the screen, from the camera's whole pixel.
  const fx = frame.camera.x - Math.floor(frame.camera.x)
  const fy = frame.camera.y - Math.floor(frame.camera.y)
  const offset = { x: fx, y: fy }
  const w = frame.width + 1
  const h = frame.height + 1
  const world = frame.target(w, h, 1)
  const solid = frame.target(w, h, 1)
  const glow = frame.target(w, h, 1)
  const lights: Light[] = []

  world.draw(frame.ground, { offset })
  for (const layer of frame.layers) {
    const things = layer.things.sort((a, b) => a.y - b.y || a.order - b.order)
    world.draw(layer.tiles, { offset })
    world.draw(things, { offset })
    if (SOLID_LAYERS.includes(layer.name)) solid.draw(layer.tiles, { offset, keep: 'opaque' })
    solid.draw(things.filter((t) => t.values.solid), { offset, keep: 'opaque' })
    const shining = things.filter(shines)
    glow.draw(shining, { offset })
    for (const t of shining) {
      lights.push({ x: t.x - Math.floor(frame.camera.x), y: t.y - t.values.rise - Math.floor(frame.camera.y), reach: t.values.reach, color: t.values.light })
    }
  }

  // The lights that reach the screen, the nearest to its middle first.
  const seen = lights
    .filter((l) => l.x + l.reach > 0 && l.y + l.reach > 0 && l.x - l.reach < w && l.y - l.reach < h)
    .sort((a, b) => Math.hypot(a.x - w / 2, a.y - h / 2) - Math.hypot(b.x - w / 2, b.y - h / 2))
    .slice(0, MOST_LIGHTS)

  // The jump flood: every pixel, where the nearest pixel that blocks light is.
  let field = frame.target(w, h, 1)
  field.pass('light-seed', { solid })
  for (let step = 2 ** Math.ceil(Math.log2(Math.max(w, h))) / 2; step >= 1; step /= 2) {
    const next = frame.target(w, h, 1)
    next.pass(shader('light-jump').with({ step }), { seeds: field })
    field = next
  }

  // The lights, two at a time, each pass adding to the one before.
  let light = frame.target(w, h, 1)
  light.clear('#000000')
  for (let i = 0; i < seen.length; i += 2) {
    const a = seen[i]!
    const b = seen[i + 1]
    const next = frame.target(w, h, 1)
    next.pass(
      shader('light-shine').with({
        colorA: a.color as `#${string}`,
        placeA: { x: a.x, y: a.y },
        reachA: a.reach,
        colorB: (b?.color ?? '#000000') as `#${string}`,
        placeB: { x: b?.x ?? 0, y: b?.y ?? 0 },
        reachB: b?.reach ?? 0,
      }),
      { before: light, field, solid },
    )
    light = next
  }

  // Walls smoothed: the light that went through their faces comes out in rays.
  const lit = frame.target(w, h, 1)
  lit.pass('light-walls', { light, solid })
  light = lit

  // The bounce, blurred across and down: light is soft, the pixels it falls on are not.
  const bounce = frame.target(w, h, 1)
  bounce.pass('light-bounce', { light, field, solid, world })
  const across = frame.target(w, h, 1)
  across.pass(shader('light-blur').with({ along: { x: 1, y: 0 } }), { image: bounce })
  const down = frame.target(w, h, 1)
  down.pass(shader('light-blur').with({ along: { x: 0, y: 1 } }), { image: across })

  frame.screen.pass(
    shader('light-show').with({ shift: { x: fx, y: fy }, ambient: frame.values.ambient as `#${string}` }),
    { world, light, bounce: down, glow },
  )
  frame.screen.draw(frame.ui)
}

function shines(t: Thing) {
  return t.values.reach > 0 && t.values.light !== ''
}
