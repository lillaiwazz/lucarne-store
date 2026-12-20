// The old tree: its door leads `to` another place, set with its arrow on the World page.
import { Actor, place, screen, sprite, wait, type Script } from 'lucarne'

export default class HollowDoor extends Actor.with({ to: place(), layer: 'woods-back' }) {
  create() {
    this.start(this.stand())
  }

  *stand(): Script {
    for (;;) {
      this.occupy('pickup', sprite('hollow-door').box('pickup'))
      yield wait()
    }
  }

  draw() {
    screen.sprite(sprite('hollow-door'))
  }
}
