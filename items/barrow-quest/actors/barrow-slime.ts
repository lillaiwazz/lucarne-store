// A jelly. It looks about, gathers itself, and hops: at Wren when near, anywhere when not.
import { animation, find, number, random, screen, sound, sprite, wait, type Script } from 'lucarne'
import { BarrowFoe } from '../code/barrow'
import BarrowWren from './barrow-wren'

export default class BarrowSlime extends BarrowFoe.with({ box: sprite('barrow-slime-idle').box('walker'), health: number(2), speed: number(1.3) }) {
  look = animation(sprite('barrow-slime-idle'))

  body() {
    return this.look.sprite
  }

  *live(): Script {
    for (;;) {
      this.look.play(sprite('barrow-slime-idle'))
      yield wait(25 + Math.floor(random() * 45))
      const wren = find(BarrowWren)
      const a = wren && this.near(110) ? Math.atan2(wren.y - this.y, wren.x - this.x) : random() * Math.PI * 2
      this.look.play(sprite('barrow-slime-hop'))
      yield this.look.shows(2)
      const leap = this.start(this.leap(Math.cos(a) * this.speed, Math.sin(a) * this.speed))
      yield this.look.shows(7)
      leap.stop()
      if (this.near(140)) sound('barrow-slime').play(this)
      yield this.look.play(sprite('barrow-slime-hop'))
    }
  }

  *leap(dx: number, dy: number): Script {
    for (;;) {
      this.move(dx, dy)
      yield wait()
    }
  }

  draw() {
    if (!this.blinks) screen.sprite(this.look.sprite)
  }
}
