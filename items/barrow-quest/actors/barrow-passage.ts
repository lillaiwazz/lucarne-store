// A way to another map: the barrow's mouth, an arch over steps down, or steps up into the
// daylight. Wren takes it by walking into it, and comes out at `to`.
import { Actor, oneOf, place, screen, sprite, wait, type Script } from 'lucarne'

export default class BarrowPassage extends Actor.with({ looks: oneOf('mouth', 'arch', 'daylight'), to: place(), layer: 'barrow-low' }) {
  create() {
    this.start(this.stand())
  }

  *stand(): Script {
    for (;;) {
      this.occupy('pickup', sprite(`barrow-${this.looks}` as const).box('pickup'))
      yield wait()
    }
  }

  draw() {
    screen.sprite(sprite(`barrow-${this.looks}` as const))
  }
}
