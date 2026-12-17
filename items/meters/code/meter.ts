// What a HUD shows of a number: a row of icons (hearts) or a bar. Call them from the game
// service's `ui()`, or from a service's drawing that `ui()` calls.
//
//   drawIcons(sprite('heart'), hero.health, hero.most, 6, 6)       // 2 points to a heart
//   drawBar(6, 16, 40, 3, hero.mana, 10, '#5ae8ff', '#1e1b26')
import { screen, sprite, type Sprite } from 'lucarne'

/**
 * A row of icons, one per two points of `max`: frame 0 of the sprite full, 1 half, 2 empty
 * (the UI kit's `heart` is drawn so). A sprite with only two frames shows a half as full. The
 * row starts at (x, y), the top left of the first icon, `gap` pixels between icons.
 */
export function drawIcons(s: Sprite, value: number, max: number, x: number, y: number, gap = 1): void {
  const icons = Math.ceil(max / 2)
  for (let i = 0; i < icons; i++) {
    const left = value - i * 2
    const frame = left >= 2 ? 0 : left >= 1 ? Math.min(1, s.frames - 1) : Math.min(2, s.frames - 1)
    const icon = sprite(s.name, frame)
    screen.sprite(icon.at(x + i * (s.width + gap) + s.origin.x, y + s.origin.y))
  }
}

/**
 * A bar `width` × `height` with its top left at (x, y): `back` behind, `fill` over as much of it
 * as `value` is of `max`, in whole pixels (a sliver of health still shows one).
 */
export function drawBar(x: number, y: number, width: number, height: number, value: number, max: number, fill: string, back: string): void {
  screen.rect(x, y, width, height, back)
  const part = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0
  const w = part > 0 ? Math.max(1, Math.round(width * part)) : 0
  if (w) screen.rect(x, y, w, height, fill)
}
