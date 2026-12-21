// A buoy riding the swell, its red lamp blinking.
import { Actor, animation, screen, sprite } from 'lucarne'
import { drawLit } from '../code/light-kit'

export default class HarborBuoy extends Actor {
  swell = animation(sprite('harbor-buoy'))

  draw() {
    // The lamp is lit on every other frame.
    if (this.swell.frame % 2 === 0) screen.set({ light: '#ff4a38', reach: 48, rise: 12 })
    drawLit(this.swell.sprite)
  }
}
