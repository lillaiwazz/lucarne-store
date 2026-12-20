// A chest. Wren opens it from below; `holds` says what is in it.
import { Actor, oneOf, screen, sprite, wait, type Script } from 'lucarne'

export default class BarrowChest extends Actor.with({ box: sprite('barrow-chest').box('solid'), holds: oneOf('coins', 'sword', 'key', 'heart') }) {
  open = false
  /** How far its lid is up: its frame. */
  lid = 0

  create() {
    this.start(this.stand())
  }

  *stand(): Script {
    while (!this.open) {
      this.occupy('pickup', sprite('barrow-chest').box('pickup'))
      yield wait()
    }
  }

  draw() {
    screen.sprite(sprite('barrow-chest', this.lid))
  }
}
