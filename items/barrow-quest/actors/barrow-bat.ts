// A bat. It circles above Wren, then dives. Walls stop it, water and pots do not.
import { animation, find, number, random, screen, sound, sprite, wait, type Script } from 'lucarne'
import { BarrowFoe } from '../code/barrow'
import BarrowWren from './barrow-wren'

export default class BarrowBat extends BarrowFoe.with({ box: sprite('barrow-bat').box('flyer'), health: number(1), speed: number(1.1) }) {
  look = animation(sprite('barrow-bat'))
  v = { x: 0, y: 0 }

  body() {
    return this.look.sprite
  }

  *live(): Script {
    const turn = random() < 0.5 ? 1 : -1
    let a = random() * Math.PI * 2
    for (;;) {
      for (let t = 70 + random() * 60; t > 0; t--) {
        const wren = find(BarrowWren)
        a += 0.035 * turn
        const there = wren && this.near(170)
        this.steer((there ? wren.x : this.x) + Math.cos(a) * 52, (there ? wren.y : this.y) + Math.sin(a) * 34, this.speed)
        yield wait()
      }
      const wren = find(BarrowWren)
      if (!wren || !this.near(120)) continue
      this.look.speed = 2
      const d = Math.hypot(wren.x - this.x, wren.y + 8 - this.y) || 1
      const way = { x: (wren.x - this.x) / d, y: (wren.y + 8 - this.y) / d }
      for (let t = 0; t < 44; t++) {
        this.v = { x: this.v.x * 0.86 + way.x * 0.32, y: this.v.y * 0.86 + way.y * 0.32 }
        this.move(this.v.x, this.v.y)
        yield wait()
      }
      this.look.speed = 1
    }
  }

  steer(x: number, y: number, most: number) {
    const d = Math.hypot(x - this.x, y - this.y) || 1
    this.v = { x: this.v.x * 0.94 + ((x - this.x) / d) * 0.06 * most, y: this.v.y * 0.94 + ((y - this.y) / d) * 0.06 * most }
    this.move(this.v.x, this.v.y)
  }

  draw() {
    if (!this.blinks) screen.sprite(this.look.sprite)
  }
}
