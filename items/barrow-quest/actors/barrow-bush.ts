// A bush in the way, until there is a sword to cut it with.
import { screen, sound, spawn, sprite, wait, type Script } from 'lucarne'
import { Breakable } from '../code/barrow'
import { Leaves } from '../code/barrow-bits'

export default class BarrowBush extends Breakable.with({ box: sprite('barrow-bush').box('solid') }) {
  create() {
    this.start(this.stand())
  }

  *stand(): Script {
    for (;;) {
      this.occupy('hurt', sprite('barrow-bush').box('hurt'))
      yield wait()
    }
  }

  struck(): boolean {
    sound('barrow-leaves').play(this)
    spawn(Leaves, { x: this.x, y: this.y - 6 })
    this.spill(0.3)
    this.remove()
    return true
  }

  draw() {
    screen.sprite(sprite('barrow-bush'))
  }
}
