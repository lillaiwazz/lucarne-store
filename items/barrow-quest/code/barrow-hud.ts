// The HUD of Barrow quest: hearts, coins, keys, the king's bar, the title, the dark between two
// places. It is drawn by the game's own service: services/game.ts, whole, is then
//
//   import { Service } from 'lucarne'
//   import { drawBarrowHud } from '../code/barrow-hud'
//
//   export default class Game extends Service {
//     ui() {
//       drawBarrowHud()
//     }
//   }
import { screen, sprite, time, use } from 'lucarne'
import Barrow from '../services/barrow'

export function drawBarrowHud() {
  const barrow = use(Barrow)
  const middle = screen.width / 2
  if (!barrow.awake || barrow.won) {
    screen.sprite(sprite('barrow-title').at(middle, 56 + Math.round(Math.sin(time.ticks / 40) * 2)))
  } else {
    for (let i = 0; i < barrow.most; i++) screen.sprite(sprite('barrow-hud', i < barrow.hearts ? 10 : 11).at(6 + i * 11, 6))
    const right = screen.width - 30
    screen.sprite(sprite('barrow-coin').at(right, 18))
    drawNumber(barrow.coins, right + 8, 5)
    for (let i = 0; i < barrow.keys; i++) screen.sprite(sprite('barrow-key').at(right - 14 - i * 10, 18))
  }
  if (barrow.foe) {
    const width = 140
    const x = middle - width / 2
    const y = screen.height - 14
    screen.rect(x - 2, y - 2, width + 4, 8, '#1a1c2c')
    screen.rect(x, y, width, 4, '#29366f')
    const full = Math.round((width * barrow.foe.health) / barrow.foe.most)
    screen.rect(x, y, full, 4, '#41a6f6')
    screen.rect(x, y, full, 1, '#73eff7')
  }
  if (barrow.dark > 0) screen.rect(0, 0, screen.width, screen.height, `rgba(26, 28, 44, ${barrow.dark})`)
}

/** A whole number in the HUD's digits, its top left at (x, y). */
export function drawNumber(n: number, x: number, y: number) {
  for (const digit of String(n)) {
    screen.sprite(sprite('barrow-hud', Number(digit)).at(x, y))
    x += 8
  }
}
