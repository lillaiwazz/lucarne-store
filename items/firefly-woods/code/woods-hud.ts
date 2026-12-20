// The HUD of Firefly woods: hearts, fireflies, the owl's bar, the title, the dark between two
// places. It is drawn by the game's own service: services/game.ts, whole, is then
//
//   import { Service } from 'lucarne'
//   import { drawWoodsHud } from '../code/woods-hud'
//
//   export default class Game extends Service {
//     ui() {
//       drawWoodsHud()
//     }
//   }
import { screen, sprite, time, use } from 'lucarne'
import Woods from '../services/woods'

export function drawWoodsHud() {
  const woods = use(Woods)
  const middle = screen.width / 2
  if (!woods.awake || woods.won) {
    const float = Math.round(Math.sin(time.ticks / 40) * 2)
    screen.sprite(sprite('woods-title').at(middle, 54 + float))
  } else {
    for (let i = 0; i < woods.most; i++) screen.sprite(sprite('woods-hud-heart', i < woods.hearts ? 0 : 1).at(5 + i * 12, 5))
    screen.sprite(sprite('woods-firefly', Math.floor(time.ticks / 5) % 8).at(screen.width - 34, 11))
    drawNumber(woods.fireflies, screen.width - 25, 6)
  }
  if (woods.foe) {
    const width = 120
    const x = middle - width / 2
    const y = screen.height - 14
    screen.rect(x - 2, y - 2, width + 4, 8, '#1a1c2c')
    screen.rect(x, y, width, 4, '#5d275d')
    const full = Math.round((width * woods.foe.health) / woods.foe.most)
    screen.rect(x, y, full, 4, '#b13e53')
    screen.rect(x, y, full, 1, '#ef7d57')
  }
  if (woods.dark > 0) screen.rect(0, 0, screen.width, screen.height, `rgba(26, 28, 44, ${woods.dark})`)
}

/** A whole number in the HUD's digits, its top left at (x, y). */
export function drawNumber(n: number, x: number, y: number) {
  for (const digit of String(n)) {
    screen.sprite(sprite('woods-hud-digits', Number(digit)).at(x, y))
    x += 7
  }
}
