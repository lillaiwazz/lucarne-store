// What is lying there to be taken: a coin, a heart.
import { Actor, spawn, wait, type Script, type Sprite } from 'lucarne'
import { Glint } from './barrow-bits'

/** What Wren takes by walking over it. */
export abstract class Prize extends Actor {
  age = 0
  abstract body(): Sprite
  abstract taken(): void

  create() {
    this.start(this.lie())
  }

  *lie(): Script {
    for (;;) {
      this.age++
      if (this.age > 14) this.occupy('pickup', this.body().box('pickup'))
      yield wait()
    }
  }

  take() {
    this.taken()
    spawn(Glint, { x: this.x, y: this.y - 8 })
    this.remove()
  }

  /** How high it is in the air: it hops out of what held it. */
  get hop(): number {
    return this.age < 22 ? Math.round(Math.sin((Math.PI * this.age) / 22) * 11) : 0
  }
}
