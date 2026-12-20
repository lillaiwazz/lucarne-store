// A pot: there may be something in it.
import { screen, sound, spawn, sprite, wait, type Script } from 'lucarne'
import { Breakable } from '../code/barrow'
import { Crocks } from '../code/barrow-bits'

export default class BarrowPot extends Breakable.with({ box: sprite('barrow-pot').box('solid') }) {
  create() {
    this.start(this.stand())
  }

  *stand(): Script {
    for (;;) {
      this.occupy('hurt', sprite('barrow-pot').box('hurt'))
      yield wait()
    }
  }

  struck(): boolean {
    sound('barrow-bones').play(this)
    spawn(Crocks, { x: this.x, y: this.y - 6 })
    this.spill(0.55)
    this.remove()
    return true
  }

  draw() {
    screen.sprite(sprite('barrow-pot'))
  }
}
