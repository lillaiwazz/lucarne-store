// Five screens made of Moonstone UI, to walk through: a title, settings, a bag, a game being
// played, a victory. To see them, services/game.ts, whole, is
//
//   import { Service, use } from 'lucarne'
//   import MoonTour from './moon-tour'
//
//   export default class Game extends Service {
//     create() {
//       this.start(use(MoonTour).walk())
//     }
//     ui() {
//       use(MoonTour).show()
//     }
//   }
//
// Then borrow what fits the game, and remove this file.
import { font, input, screen, Service, sprite, time, wait, type Script } from 'lucarne'
import { drawBar, drawButton, drawCentered, drawFocus, drawHand, drawIcon, drawKey, drawLine, drawOrb, drawRibbon, drawRound, drawSlider, drawTabs, drawText, drawTip, drawToggle, drawWindow, type Icon } from '../code/moon-ui'

const MENU = ['Play', 'Bag', 'Settings'] as const
const LOOT = ['Moonblade', 'Red potion', 'Ether', 'Star ring', 'Old letter', 'Tower key', 'Moonstone', 'Royal shield', 'Apple', 'Yew bow']
const TOLD = ['+12 attack', 'Heals 30', '+20 magic', 'Lucky', 'Sealed', 'It hums', 'Cold', '+8 guard', 'Crisp', '+9 range']
/** What lies in the bag: the picture, how rare it is (0 to 4), how many. */
const BAG = [[0, 4, 1], [7, 2, 1], [9, 1, 1], [3, 3, 1], [1, 0, 5], [2, 0, 3], [8, 0, 12], [6, 2, 2], [4, 1, 1], [5, 3, 1]] as const
const SAID = ['The moon is late tonight, little fox. Someone has been at its stones.', 'Take this one. It will show you the way.']
const COLUMNS = 6

export default class MoonTour extends Service {
  page: 'title' | 'settings' | 'bag' | 'play' | 'won' = 'title'
  row = 0
  pressed = false
  /** Since when the page has been open, in updates: what comes in, comes in by it. */
  age = 0
  music = 0.7
  sound = 0.4
  hints = true
  knob = 1
  item = 0
  line = 0
  letters = 0
  health = 46
  magic = 30;

  *walk(): Script {
    for (;;) {
      this.age++
      this.knob += Math.sign(Number(this.hints) - this.knob) * Math.min(0.25, Math.abs(Number(this.hints) - this.knob))
      if (this.page === 'title') yield* this.title()
      else if (this.page === 'settings') yield* this.settings()
      else if (this.page === 'bag') this.bag()
      else if (this.page === 'play') this.talk()
      else if (input.pressed('south')) this.open('title')
      if (this.page !== 'title' && input.pressed('east')) this.open('title')
      yield wait()
    }
  }

  open(page: MoonTour['page']) {
    this.page = page
    this.row = this.item = this.line = this.letters = this.age = 0
    this.health = 46
    this.magic = 30
  }

  step(rows: number) {
    if (input.pressed('down')) this.row = (this.row + 1) % rows
    if (input.pressed('up')) this.row = (this.row + rows - 1) % rows
  }

  *press(): Script {
    this.pressed = true
    yield wait(9)
    this.pressed = false
    yield wait(5)
  }

  *title(): Script {
    this.step(MENU.length)
    if (!input.pressed('south')) return
    yield* this.press()
    this.open((['play', 'bag', 'settings'] as const)[this.row]!)
  }

  *settings(): Script {
    this.step(4)
    const way = input.pressed('right') ? 0.1 : input.pressed('left') ? -0.1 : 0
    if (this.row === 0) this.music = Math.min(1, Math.max(0, this.music + way))
    if (this.row === 1) this.sound = Math.min(1, Math.max(0, this.sound + way))
    if (this.row === 2 && (way || input.pressed('south'))) this.hints = !this.hints
    if (this.row === 3 && input.pressed('south')) {
      yield* this.press()
      this.open('title')
    }
  }

  bag() {
    const slots = COLUMNS * 3
    if (input.pressed('right')) this.item = (this.item + 1) % slots
    if (input.pressed('left')) this.item = (this.item + slots - 1) % slots
    if (input.pressed('down')) this.item = (this.item + COLUMNS) % slots
    if (input.pressed('up')) this.item = (this.item + slots - COLUMNS) % slots
  }

  talk() {
    const said = SAID[this.line]!
    this.letters = Math.min(said.length, this.letters + 0.5)
    if (this.line === 1) {
      this.health = Math.min(60, this.health + 0.15)
      this.magic = Math.min(40, this.magic + 0.1)
    }
    if (!input.pressed('south')) return
    if (this.letters < said.length) this.letters = said.length
    else if (this.line === 0) this.line = 1
    else this.open('won')
    if (this.page === 'play') this.letters = this.line === 1 && this.letters === SAID[0]!.length ? 0 : this.letters
  }

  // ---- what it looks like

  show() {
    this.sky()
    if (this.page === 'title') this.drawTitle()
    else if (this.page === 'settings') this.drawSettings()
    else if (this.page === 'bag') this.drawBag()
    else if (this.page === 'play') this.drawPlay()
    else this.drawWon()
  }

  sky() {
    screen.sprite(sprite('moon-night'))
    for (const [name, speed] of [['moon-clouds-far', 0.1], ['moon-clouds-near', 0.25]] as const) {
      const x = -((time.ticks * speed) % 320)
      screen.sprite(sprite(name).at(x, 0))
      screen.sprite(sprite(name).at(x + 320, 0))
    }
  }

  /** How far above its place something still is, falling into it: 0 once there. */
  drop(from: number, after = 0): number {
    const t = Math.min(1, Math.max(0, (this.age - after) / 22))
    return Math.round(-from * (1 - t) ** 3)
  }

  hint(label: string, text: string, x: number) {
    const w = drawKey(label, x, 155)
    drawText(text, x + w + 4, 160)
    return x + w + 4
  }

  drawTitle() {
    const middle = screen.width / 2
    drawRibbon('Moonstone', middle, 18 + this.drop(60), 1)
    MENU.forEach((label, i) => {
      const focus = this.row === i
      drawButton(middle - 46, 66 + i * 27 - this.drop(140, i * 4), 92, label, (['green', 'blue', 'gold'] as const)[i], focus, focus && this.pressed)
      if (focus) drawHand(middle - 50, 76 + i * 27 - this.drop(140, i * 4))
    })
  }

  drawSettings() {
    const y = 26 + this.drop(170)
    drawWindow(56, y, 208, 126, 'Settings')
    const rows: [Icon, string][] = [['music', 'Music'], ['sound', 'Sounds'], ['info', 'Hints']]
    rows.forEach(([icon, label], i) => {
      const top = y + 24 + i * 22
      if (this.row === i) screen.panel(sprite('moon-inset'), 72, top - 3, 176, 21)
      drawIcon(icon, 78, top)
      drawText(label, 98, top + 4, this.row === i ? '#ffcd75' : '#f4f4f4')
    })
    drawSlider(146, y + 27, 92, this.music, this.row === 0)
    drawSlider(146, y + 49, 92, this.sound, this.row === 1)
    drawToggle(206, y + 67, this.knob)
    drawButton(124, y + 92, 72, 'Done', 'green', this.row === 3, this.pressed)
  }

  drawBag() {
    const x = 29
    const y = 30 + this.drop(180)
    drawTabs(x + 18, y + 3, ['bag', 'sword', 'book', 'map'], 0)
    drawWindow(x, y, 262, 118, '', true)
    for (let i = 0; i < COLUMNS * 3; i++) {
      const left = x + 15 + (i % COLUMNS) * 29
      const top = y + 16 + Math.floor(i / COLUMNS) * 30
      const held = BAG[i]
      screen.sprite((held ? sprite('moon-rarity', held[1]) : sprite('moon-slot', i > 15 ? 2 : 0)).at(left, top))
      if (held) {
        const up = i === this.item ? Math.round(Math.sin(time.ticks / 9)) : 0
        screen.sprite(sprite('moon-loot', held[0]).at(left + 13, top + 13 + up))
        if (held[2] > 1) drawText(String(held[2]), left + (held[2] > 9 ? 13 : 19), top + 18)
      }
      if (i === this.item) drawFocus(left, top, 27, 27)
    }
    const held = BAG[this.item]
    drawCentered(held ? LOOT[held[0]]! : '-', x + 221, y + 20, '#ffcd75')
    drawLine(x + 194, y + 31, 54)
    screen.sprite(sprite('moon-medallion').at(x + 197, y + 37))
    if (held) screen.sprite(sprite('moon-loot', held[0]).at(x + 221, y + 61))
    if (held) drawTip(TOLD[held[0]]!, x + 221, y + 111)
    this.hint('Esc', 'Back', 34)
  }

  drawPlay() {
    const down = this.drop(60)
    drawOrb(6, 5 + down, this.health, 60, 'red')
    drawOrb(271, 5 + down, this.magic, 40, 'blue')
    drawBar(54, 10 + down, 74, 68, 100, 'gold')
    drawText('Level 7', 56, 26 + down, '#ffcd75')
    drawRound(242, 8 + down, 'pause', 'stone')
    const up = -this.drop(90, 8)
    const y = 108 + up
    drawWindow(6, y, 308, 62, '', true)
    screen.sprite(sprite('moon-portrait').at(16, y + 7))
    screen.sprite(sprite('moon-face', this.line).at(22, y + 13))
    const said = SAID[this.line]!
    drawText(this.line ? 'Fox' : 'Owl', 74, y + 12, '#ffcd75', true)
    screen.text(wrapped(said, 218).slice(0, Math.floor(this.letters)), 74, y + 27, '#f4f4f4', { font: font('moon-text') })
    if (this.letters >= said.length) screen.sprite(sprite('moon-next', Math.floor(time.ticks / 6) % 6).at(290, y + 42))
  }

  drawWon() {
    const middle = screen.width / 2
    drawWindow(70, 52 + this.drop(170), 180, 100)
    drawRibbon('Victory', middle, 38 + this.drop(170), 0)
    for (let i = 0; i < 3; i++) {
      const t = this.age - 30 - i * 14
      const s = t < 0 ? sprite('moon-star') : t < 24 ? sprite('moon-star-pop', Math.floor(t / 3)) : sprite('moon-star', 1)
      screen.sprite(s.at(middle - 36 + i * 36, 88 - (i === 1 ? 4 : 0) + this.drop(170)))
    }
    const gold = Math.min(250, Math.max(0, (this.age - 74) * 5))
    drawCentered(`${gold} gold`, middle, 108 + this.drop(170), '#ffcd75', true)
    drawButton(middle - 36, 120 + this.drop(170), 72, 'Next', 'green', this.age > 74)
  }
}

/** The text with its line breaks where it will wrap: written letter by letter, no word jumps. */
function wrapped(text: string, width: number): string {
  return font('moon-text').lines(text, width).join('\n')
}
