// Moonstone UI: each piece of a menu, drawn with one call from what the game draws on the
// screen (the `ui()` of services/game.ts, or a service's drawing that it calls):
//
//   drawWindow(40, 30, 240, 120, 'Settings')
//   drawButton(120, 60, 80, 'Play', 'blue', row === 0)
//   drawBar(8, 8, 60, hero.health, hero.most, 'red')
//
// Nothing here remembers anything: what is chosen, pressed or full is the game's own, and is
// given. services/moon-tour.ts is whole screens made of these, to read and to borrow from.
import { font, screen, sprite, time } from 'lucarne'

export type Tone = 'blue' | 'green' | 'red' | 'gold' | 'stone'

/** The icons, in the order they are drawn in `moon-icons`. */
export const ICONS = ['play', 'pause', 'back', 'close', 'check', 'plus', 'minus', 'gear', 'home', 'heart', 'star', 'drop', 'bolt', 'bag', 'map', 'book', 'sword', 'shield', 'sound', 'mute', 'music', 'trophy', 'lock', 'open', 'info', 'help', 'save', 'trash', 'people', 'clock', 'eye', 'crown'] as const
export type Icon = (typeof ICONS)[number]

const INK = '#1a1c2c'
const WHITE = '#f4f4f4'

/** The frame an endless animation shows now. */
function now(name: string, ms: number): number {
  return Math.floor((time.ticks * 1000) / 60 / ms) % sprite(name).frames
}

/** A line of text, dark under it so that it reads on anything; `bold` in the title font. */
export function drawText(text: string, x: number, y: number, color = WHITE, bold = false) {
  const options = { font: font(bold ? 'moon-title' : 'moon-text') }
  if (color !== INK) screen.text(text, x, y + 1, INK, options)
  screen.text(text, x, y, color, options)
}

/** The same, its middle at `x`. */
export function drawCentered(text: string, x: number, y: number, color = WHITE, bold = false) {
  const { width } = font(bold ? 'moon-title' : 'moon-text').measure(text)
  drawText(text, Math.round(x - width / 2), y, color, bold)
}

/** An icon, its top left at (x, y): 15 pixels square. */
export function drawIcon(icon: Icon, x: number, y: number) {
  screen.sprite(sprite('moon-icons', ICONS.indexOf(icon)).at(x, y))
}

/** A window in gold, its title on a plate over its top edge. At least 57 pixels either way. `plain`: no curls in its corners, for one that is filled. */
export function drawWindow(x: number, y: number, width: number, height: number, title = '', plain = false) {
  screen.panel(sprite('moon-window', plain ? 1 : 0), x, y, width, height)
  if (title) drawPlaque(title, x + width / 2, y - 7)
}

/** A word on a plate, its middle at `x`. */
export function drawPlaque(text: string, x: number, y: number) {
  const width = Math.max(77, font('moon-title').measure(text).width + 46)
  const left = Math.round(x - width / 2)
  screen.panel(sprite('moon-plaque'), left, y, width, 23)
  drawCentered(text, left + width / 2, y + 8, WHITE, true)
}

/** A button, 22 high. Pressed, it goes down; `off`, it is grey. */
export function drawButton(x: number, y: number, width: number, label: string, tone: Tone = 'blue', focus = false, pressed = false, off = false) {
  const frame = off ? 3 : pressed ? 2 : focus ? 1 : 0
  screen.panel(sprite(`moon-button-${tone}`, frame), x, y, width, 22)
  drawCentered(label, x + width / 2, y + (pressed ? 9 : 6), off ? '#94b0c2' : WHITE, true)
}

/** A round button with an icon, 23 wide. */
export function drawRound(x: number, y: number, icon: Icon, tone: Tone = 'blue', focus = false, pressed = false) {
  screen.sprite(sprite(`moon-round-${tone}`, pressed ? 2 : focus ? 1 : 0).at(x, y))
  drawIcon(icon, x + 4, y + (pressed ? 5 : 2))
}

/** How much of `most` there is, 13 high. */
export function drawBar(x: number, y: number, width: number, value: number, most: number, tone: 'red' | 'blue' | 'green' | 'gold') {
  screen.panel(sprite('moon-bar'), x, y, width, 13)
  const full = Math.round((width - 6) * Math.min(Math.max(value / most, 0), 1))
  if (full > 0) screen.panel(sprite(`moon-fill-${tone}`), x + 3, y + 3, full, 7)
}

/** A glass of it instead: 43 pixels across, and never still. */
export function drawOrb(x: number, y: number, value: number, most: number, tone: 'red' | 'blue' | 'green') {
  const level = Math.ceil(16 * Math.min(Math.max(value / most, 0), 1))
  screen.sprite(sprite(`moon-orb-${tone}`, level * 4 + (Math.floor(time.ticks / 9) % 4)).at(x, y))
}

/** On or off, 31 wide. `on` may be anything from 0 to 1: the knob on its way. */
export function drawToggle(x: number, y: number, on: boolean | number) {
  screen.sprite(sprite('moon-toggle', Math.round(Number(on) * 4)).at(x, y))
}

/** How much, from 0 to 1, along a line 9 high. */
export function drawSlider(x: number, y: number, width: number, value: number, focus = false) {
  screen.panel(sprite('moon-track'), x, y, width, 9)
  const at = Math.round((width - 13) * value) + 6
  if (at > 3) screen.panel(sprite('moon-fill-blue'), x + 2, y + 1, at, 7)
  screen.sprite(sprite('moon-knob', focus ? 1 : 0).at(x + at, y + 4))
}

/** Tabs side by side, on the top edge of what they open: `y` is that edge. */
export function drawTabs(x: number, y: number, icons: readonly Icon[], chosen: number) {
  icons.forEach((icon, i) => {
    screen.panel(sprite('moon-tab', i === chosen ? 1 : 0), x + i * 29, y - 18, 28, 21)
    drawIcon(icon, x + i * 29 + 6, y - 15 + (i === chosen ? 0 : 2))
  })
}

/** Corners that breathe around what is chosen. */
export function drawFocus(x: number, y: number, width: number, height: number) {
  screen.panel(sprite('moon-focus', now('moon-focus', 90)), x - 3, y - 3, width + 6, height + 6)
}

/** A few words in a small box over what they are about: its bottom middle at (x, y). */
export function drawTip(text: string, x: number, y: number) {
  const { width, height } = font('moon-text').measure(text)
  const left = Math.round(Math.min(Math.max(x - width / 2 - 7, 2), screen.width - width - 16))
  screen.panel(sprite('moon-tip'), left, y - height - 14, width + 14, height + 14)
  drawText(text, left + 7, y - height - 7)
}

/** What is said, in a bubble whose tail is at (x, y). */
export function drawBubble(text: string, x: number, y: number) {
  const { width, height } = font('moon-text').measure(text)
  const left = Math.round(x - width / 2 - 9)
  screen.panel(sprite('moon-bubble'), left, y - height - 22, width + 18, height + 16)
  screen.sprite(sprite('moon-bubble-tail').at(x, y - 6))
  screen.text(text, left + 9, y - height - 14, INK, { font: font('moon-text') })
}

/** A word on a ribbon, its middle at `x`: 0 red, 1 blue, 2 green, 3 gold. */
export function drawRibbon(text: string, x: number, y: number, kind = 0) {
  const width = Math.max(120, font('moon-title').measure(text).width + 70)
  screen.panel(sprite('moon-ribbon', kind), Math.round(x - width / 2), y, width, 31)
  drawCentered(text, x, y + 8, kind === 3 ? '#5d275d' : WHITE, true)
}

/** A key to press, its letter on it: 17 wide, or more for a longer name. */
export function drawKey(label: string, x: number, y: number, pressed = false) {
  const { width } = font('moon-text').measure(label)
  const w = Math.max(17, width + 11)
  screen.panel(sprite('moon-key', pressed ? 1 : 0), x, y, w, 18)
  screen.text(label, Math.round(x + (w - width) / 2), y + (pressed ? 6 : 4), INK, { font: font('moon-text') })
  return w
}

/** A hand that points at (x, y). */
export function drawHand(x: number, y: number) {
  screen.sprite(sprite('moon-hand', now('moon-hand', 90)).at(x, y))
}

/** A line with a stone in its middle. */
export function drawLine(x: number, y: number, width: number) {
  screen.panel(sprite('moon-line'), x, y, width, 5)
}
