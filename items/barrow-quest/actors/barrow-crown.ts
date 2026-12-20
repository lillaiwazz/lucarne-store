// The king's crown, when he no longer needs it.
import { Actor, animation, screen, sound, sprite, wait, type Script } from 'lucarne'

export default class BarrowCrown extends Actor {
  look = animation(sprite('barrow-crown'))
  high = 60

  create() {
    this.start(this.fall())
  }

  *fall(): Script {
    for (let v = 0; this.high > 0; v += 0.12) {
      this.high = Math.max(0, this.high - v)
      yield wait()
    }
    sound('barrow-clink').play(this)
    yield wait(30)
    for (;;) {
      this.occupy('pickup', this.look.sprite.box('pickup'))
      yield wait()
    }
  }

  draw() {
    screen.sprite(this.look.sprite.at(0, -Math.round(this.high)))
  }
}
