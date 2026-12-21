// A cluster of crystals glowing in its color, slowly breathing.
import { Actor, oneOf, screen, sprite, time } from 'lucarne'

const COLORS = { cyan: '#5ee8ff', violet: '#b070ff', green: '#6cff8a', amber: '#ffc040', rose: '#ff6aa8' }
const LOOKS = ['cyan', 'violet', 'green', 'amber', 'rose'] as const

export default class CryptCrystal extends Actor.with({ looks: oneOf(...LOOKS) }) {
  draw() {
    const breath = Math.sin(time.ticks * 0.035 + this.x * 0.1)
    screen.set({ light: COLORS[this.looks], reach: 74 + breath * 8, rise: 8 })
    screen.sprite(sprite('crypt-crystal', LOOKS.indexOf(this.looks)))
  }
}
