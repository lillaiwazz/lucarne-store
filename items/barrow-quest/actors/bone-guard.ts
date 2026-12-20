// A skeleton on watch. It walks at Wren when nothing is between them, draws back its sword, and
// swings where it looked: the time to step aside.
import { animation, find, number, screen, sound, sprite, time, wait, type Script } from 'lucarne'
import { BarrowFoe, fallToBones, wayTo, type Way } from '../code/barrow'
import BarrowWren from './barrow-wren'

export default class BoneGuard extends BarrowFoe.with({ box: sprite('bone-guard-walk-down').box('walker'), health: number(3), speed: number(0.62) }) {
  look = animation(sprite('bone-guard-walk-down'), { speed: 0 })
  way: Way = 'down'
  post = { x: this.x, y: this.y }

  body() {
    return this.look.sprite
  }

  *live(): Script {
    for (;;) {
      const wren = find(BarrowWren)
      const sees = !!wren && this.near(150) && this.canReach(wren.x, wren.y)
      if (wren && sees && this.near(27)) {
        yield* this.strike(wren.x - this.x, wren.y - this.y)
        continue
      }
      const to = wren && sees ? wren : this.post
      const far = Math.hypot(to.x - this.x, to.y - this.y) > 4
      if (time.ticks - this.hurtAt > 14) {
        if (far) {
          this.turn(to.x - this.x, to.y - this.y)
          this.go(to.x, to.y)
        }
        this.look.speed = far ? 1 : 0
        this.look.play(sprite(`bone-guard-walk-${this.way}` as const))
      }
      yield wait()
    }
  }

  turn(x: number, y: number) {
    this.way = wayTo(x, y)
    this.look.flipX = this.way === 'side' && x < 0
  }

  *strike(x: number, y: number): Script {
    this.turn(x, y)
    this.look.speed = 1
    this.look.play(sprite(`bone-guard-strike-${this.way}` as const))
    yield this.look.shows(3)
    sound('barrow-slash').play(this)
    yield this.look.shows(5)
    yield wait(12)
    this.look.play(sprite(`bone-guard-walk-${this.way}` as const))
    this.look.speed = 0
    yield wait(26)
  }

  die() {
    fallToBones(this)
    this.spill(0.7)
    this.remove()
  }

  draw() {
    if (!this.blinks) screen.sprite(this.look.sprite)
  }
}
