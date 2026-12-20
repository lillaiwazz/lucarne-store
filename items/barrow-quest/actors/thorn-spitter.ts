// A thorny bud, rooted where it grew. It swells, and spits a seed at Wren; the sword cuts both.
import { animation, find, number, screen, sound, spawn, sprite, wait, type Script } from 'lucarne'
import { BarrowFoe } from '../code/barrow'
import { Leaves } from '../code/barrow-bits'
import BarrowWren from './barrow-wren'
import ThornSeed from './thorn-seed'

export default class ThornSpitter extends BarrowFoe.with({ box: sprite('thorn-spitter').box('solid'), health: number(2) }) {
  look = animation(sprite('thorn-spitter'))
  root = { x: this.x, y: this.y }

  body() {
    return this.look.sprite
  }

  *live(): Script {
    for (;;) {
      this.look.play(sprite('thorn-spitter'))
      yield wait(80)
      const wren = find(BarrowWren)
      if (!wren || !this.near(130)) continue
      this.look.play(sprite('thorn-spitter-spit'))
      yield this.look.shows(3)
      const a = Math.atan2(wren.y - this.y, wren.x - this.x)
      sound('barrow-spit').play(this)
      spawn(ThornSeed, { x: this.x + Math.cos(a) * 10, y: this.y + Math.sin(a) * 10 }).fly(Math.cos(a) * 1.7, Math.sin(a) * 1.7)
      yield this.look.play(sprite('thorn-spitter-spit'))
    }
  }

  struck(x: number, y: number): boolean {
    const hit = super.struck(x, y)
    this.thrown = { x: 0, y: 0 }
    return hit
  }

  die() {
    spawn(Leaves, { x: this.x, y: this.y - 8 })
    super.die()
  }

  draw() {
    if (!this.blinks) screen.sprite(this.look.sprite)
  }
}
