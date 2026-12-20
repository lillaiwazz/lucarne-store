// A locked door, two tiles wide: a key opens it.
import { Actor, screen, sound, sprite, use, wait, type Script } from 'lucarne'
import Barrow from '../services/barrow'

export default class BarrowDoor extends Actor.with({ box: sprite('barrow-door').box('solid') }) {
  wide = 0
  tried = 0

  create() {
    this.start(this.stand())
  }

  *stand(): Script {
    for (;;) {
      if (this.tried) this.tried--
      if (!this.wide) this.occupy('pickup', sprite('barrow-door').box('pickup'))
      yield wait()
    }
  }

  unlock() {
    if (this.wide || this.tried) return
    const barrow = use(Barrow)
    if (!barrow.keys) {
      this.tried = 40
      sound('barrow-clink').play(this)
      return
    }
    barrow.keys--
    this.start(this.part())
  }

  *part(): Script {
    sound('barrow-unlock').play(this)
    this.wide = 1
    yield wait(16)
    for (; this.wide < 4; this.wide++) yield wait(7)
    this.box = null
  }

  draw() {
    const shiver = this.tried > 26 && this.tried % 4 < 2 ? 1 : 0
    screen.sprite(sprite('barrow-door', this.wide).at(shiver, 0))
  }
}
