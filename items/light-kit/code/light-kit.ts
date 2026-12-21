// Light kit: lights for a game's own render.ts (copy lucarne/render.ts to render.ts), in
// building blocks it puts together as it likes. With all of them, render.ts imports
// lightValues, scene, shadows, shine, bounce and show from this file, and becomes:
//
//   export const values = { ...lightValues }
//   export function render(frame: Frame) {
//     const lit = scene(frame)
//     const field = shadows(lit)
//     const light = shine(lit, field)
//     show(lit, light, bounce(lit, light, field), field)
//   }
//
// Leave a block out and its effect goes: `shine(lit)` lights without shadows, `show(lit, light)`
// without bounce or the darkening in corners.
//
// - A thing shines with `screen.set({ light: '#ffb060', reach: 90 })` in its draw(): a light of
//   that color reaching that far, in game pixels, around its position on the ground. `rise` is
//   how high above the ground it is: slopes turned to it catch it, and it shines over what is
//   lower than its way, so a lamp on a post throws short shadows and a lantern near the ground
//   long ones. With `spread` (degrees, 360 by default) it is a spotlight that wide, turned to
//   `aim` (degrees, 0 to the east, 90 to the south). What it draws in bright colors is drawn at
//   full strength, unlit: a flame, a lamp.
// - A thing blocks light with `screen.set({ solid: true })`: it stands on its foot, its lowest
//   pixels, as high as it is drawn, and is lit from the ground it stands on. Every tile of the
//   layers named in SOLID_LAYERS blocks light whole, as high as can be, and the face of a wall
//   turned to a light catches it. A light inside something that blocks shines out of it.
// - A sprite has relief when its normal map is drawn with it: `drawLit(this.body.sprite)` in
//   place of `screen.sprite(...)`. The normal map is the sprite named like it with `-normals`
//   after, frame for frame: red the slope to the east, green to the north (the usual normal
//   map colors), at 254 of 255 opacity, so that it keeps its colors when the palette changes,
//   and only on the pixels where the art is opaque. Everything else takes its relief from its
//   own shading: its bright pixels stand out.
// - The game service sets the dark in its draw(): `screen.set({ ambient: '#141228' })`.
//
// How the normal maps get through: drawLit draws a sprite's normal map, then its art over it.
// What is seen is the art; the targets that keep only see-through pixels get the normal map.
// Shadows come from a distance field (a jump flood: each pixel learns where its nearest foot
// or wall is, in ten passes): each light walks from every pixel towards itself in steps as
// long as that distance, rising as it goes, and the closest it passes by what is higher than
// its way makes the soft edge.

import { flag, number, screen, shader, sprite, text, type Frame, type Sprite, type Target, type Thing } from 'lucarne'

/** The layers whose tiles block light: a game names its own walls here. */
const SOLID_LAYERS = ['harbor-walls']
/** The most lights drawn in a frame: the nearest to the middle of the screen. */
const MOST_LIGHTS = 12
/** How high above the floor a light on the floor is, in game pixels: what slopes catch. */
const LIFT = 12

/** The values a game's render.ts declares for the kit: `export const values = { ...lightValues }`. */
export const lightValues = {
  /** On a thing: its light's color ('' for none). */
  light: text(''),
  /** On a thing: how far its light reaches, in game pixels. */
  reach: number(0),
  /** On a thing: how high above the ground its light is, in game pixels: what slopes catch of it. */
  rise: number(0),
  /** On a thing: where its spotlight points, in degrees (0 to the east, 90 to the south). */
  aim: number(0),
  /** On a thing: how wide its light is, in degrees (360 all around). */
  spread: number(360),
  /** On a thing: it blocks light. */
  solid: flag(false),
  /** On a thing: drawLit drew it, its normal map under its art. */
  mapped: flag(false),
  /** On the frame: the light where no light reaches. */
  ambient: text('#1c2036'),
}

/** Draws a sprite with its normal map (the sprite named like it, with -normals after), for the lights to shade. */
export function drawLit(s: Sprite) {
  screen.set({ mapped: true })
  const normals = sprite(`${s.name}-normals`, s.frame).at(s.x, s.y, s.flipX)
  screen.sprite(normals, shader('lightkit-normals').with({ mirrored: s.flipX }))
  screen.sprite(s)
}

type Light = { x: number; y: number; height: number; reach: number; color: string; aim: number; spread: number }

/** What a frame is made of for the lights: drawn once, read by every block after. */
export type Lit = {
  frame: Frame
  width: number
  height: number
  /** The camera's fraction of a pixel, where the game-pixel targets are placed. */
  shift: { x: number; y: number }
  /** The art. */
  world: Target
  /** Each pixel's slope (red and green) and shine (blue). */
  surface: Target
  /** What blocks light, how high, and how high above the ground each pixel of a thing standing is (lightkit-stand). */
  solid: Target
  /** What shines, drawn at full strength. */
  glow: Target
  lights: Light[]
}

/** Draws the frame into the targets the lights read, and finds its lights. */
export function scene(frame: Frame): Lit {
  // The world in game pixels, one pixel larger than the screen, from the camera's whole pixel.
  const shift = { x: frame.camera.x - Math.floor(frame.camera.x), y: frame.camera.y - Math.floor(frame.camera.y) }
  const offset = shift
  const w = frame.width + 1
  const h = frame.height + 1
  const world = frame.target(w, h, 1)
  const drawn = frame.target(w, h, 1)
  const walls = frame.target(w, h, 1)
  const standing = frame.target(w, h, 1)
  const glow = frame.target(w, h, 1)
  const lights: Light[] = []

  world.draw(frame.ground, { offset })
  drawn.draw(frame.ground, { offset, keep: 'opaque' })
  for (const layer of frame.layers) {
    const things = layer.things.sort((a, b) => a.y - b.y || a.order - b.order)
    world.draw(layer.tiles, { offset })
    world.draw(things, { offset })
    // The slopes: a mapped thing gives its normal map (its see-through pixels), any other its
    // art (opaque), which marks where the slope comes from the shading. In order, by runs.
    drawn.draw(layer.tiles, { offset, keep: 'opaque' })
    for (let i = 0; i < things.length; ) {
      const mapped = things[i]!.values.mapped
      let j = i
      while (j < things.length && things[j]!.values.mapped === mapped) j++
      drawn.draw(things.slice(i, j), { offset, keep: mapped ? 'see-through' : 'opaque' })
      i = j
    }
    if (SOLID_LAYERS.includes(layer.name)) walls.draw(layer.tiles, { offset, keep: 'opaque' })
    standing.draw(things.filter((t) => t.values.solid), { offset, keep: 'opaque' })
    const shining = things.filter(shines)
    glow.draw(shining, { offset })
    for (const t of shining) {
      const v = t.values
      lights.push({
        x: t.x - Math.floor(frame.camera.x),
        y: t.y - Math.floor(frame.camera.y),
        height: v.rise + LIFT,
        reach: v.reach,
        color: v.light,
        aim: (v.aim * Math.PI) / 180,
        spread: (Math.min(v.spread, 360) * Math.PI) / 360,
      })
    }
  }
  const surface = frame.target(w, h, 1)
  surface.pass('lightkit-surface', { drawn, world })
  // Walls block light whole; a thing that blocks stands on its foot (lightkit-stand).
  const down = frame.target(w, h, 1)
  down.pass('lightkit-down', { standing })
  const solid = frame.target(w, h, 1)
  solid.pass('lightkit-stand', { walls, down })

  // The lights that reach the screen, the nearest to its middle first.
  const seen = lights
    .filter((l) => l.x + l.reach > 0 && l.y + l.reach > 0 && l.x - l.reach < w && l.y - l.reach < h)
    .sort((a, b) => Math.hypot(a.x - w / 2, a.y - h / 2) - Math.hypot(b.x - w / 2, b.y - h / 2))
    .slice(0, MOST_LIGHTS)
  return { frame, width: w, height: h, shift, world, surface, solid, glow, lights: seen }
}

/** The distance field shadows and corners are made from: every pixel, where the nearest pixel that blocks light is. */
export function shadows(lit: Lit): Target {
  const { frame, width: w, height: h } = lit
  let field = frame.target(w, h, 1)
  field.pass('lightkit-seed', { solid: lit.solid })
  for (let step = 2 ** Math.ceil(Math.log2(Math.max(w, h))) / 2; step >= 1; step /= 2) {
    const next = frame.target(w, h, 1)
    next.pass(shader('lightkit-jump').with({ step }), { seeds: field })
    field = next
  }
  return field
}

/** The light on every pixel, each light added in its own pass; cut by the walls when given their field. */
export function shine(lit: Lit, field?: Target): Target {
  const { frame, width: w, height: h } = lit
  let light = frame.target(w, h, 1)
  light.clear('#000000')
  for (const l of lit.lights) {
    const next = frame.target(w, h, 1)
    next.pass(
      shader('lightkit-shine').with({
        color: l.color as `#${string}`,
        place: { x: l.x, y: l.y },
        height: l.height,
        reach: l.reach,
        aim: l.aim,
        spread: l.spread,
        shadows: !!field,
      }),
      { before: light, field: field ?? lit.solid, solid: lit.solid, surface: lit.surface },
    )
    light = next
  }
  // Walls smoothed: the light that went through their faces comes out in rays.
  const smooth = frame.target(w, h, 1)
  smooth.pass('lightkit-walls', { light, solid: lit.solid })
  return smooth
}

/** The light walls throw back in their own color, blurred: light is soft, the pixels it falls on are not. */
export function bounce(lit: Lit, light: Target, field: Target): Target {
  const { frame, width: w, height: h } = lit
  const thrown = frame.target(w, h, 1)
  thrown.pass('lightkit-bounce', { light, field, solid: lit.solid, world: lit.world })
  const across = frame.target(w, h, 1)
  across.pass(shader('lightkit-blur').with({ along: { x: 1, y: 0 } }), { image: thrown })
  const down = frame.target(w, h, 1)
  down.pass(shader('lightkit-blur').with({ along: { x: 0, y: 1 } }), { image: across })
  return down
}

/**
 * The screen: the art times the light, in bands with a dither between them, what shines at
 * full strength, then the UI. With the bounce, it adds; with the field, the floor darkens
 * where it meets a wall.
 */
export function show(lit: Lit, light: Target, bounced?: Target, field?: Target) {
  const { frame } = lit
  frame.screen.pass(
    shader('lightkit-show').with({
      shift: lit.shift,
      ambient: frame.values.ambient as `#${string}`,
      bounced: !!bounced,
      corners: !!field,
    }),
    { world: lit.world, light, bounce: bounced ?? light, glow: lit.glow, field: field ?? light, solid: lit.solid },
  )
  frame.screen.draw(frame.ui)
}

function shines(t: Thing) {
  return t.values.reach > 0 && t.values.light !== ''
}
