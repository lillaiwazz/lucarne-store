// The king's crystal: the ground cracks, then it bursts out, stands a moment and sinks.
import { Actor, animation, screen, sound, sprite, wait, type Script } from 'lucarne'

export default class BarrowShard extends Actor {
  look = animation(sprite('barrow-shard'))

  create() {
    this.start(this.grow())
    this.start(this.cut())
  }

  *grow(): Script {
    yield this.look.shows(2)
    yield this.look.shows(7)
    yield wait(3)
    this.remove()
  }

  *cut(): Script {
    for (;;) {
      this.occupy('harm', this.look.sprite.box('harm'))
      yield wait()
    }
  }

  draw() {
    screen.sprite(this.look.sprite)
  }
}
