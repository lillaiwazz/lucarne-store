// The golden acorn the owl king stole: the fox takes it, and the woods are safe.
import { Actor, animation, screen, sound, sprite, tileAt, wait, type Script } from 'lucarne'

export default class GoldenAcorn extends Actor {
  body = animation(sprite('golden-acorn'))
  taken = false

  create() {
    this.start(this.drop())
  }

  *drop(): Script {
    while (!tileAt(this.x, this.y + 18, 'woods-ground')) {
      this.move(0, 1)
      yield wait()
    }
    while (!this.taken) {
      this.occupy('pickup', this.body.sprite.box('pickup'))
      yield wait()
    }
    for (let i = 0; i < 30; i++) {
      this.move(0, -1)
      yield wait()
    }
  }

  take() {
    this.taken = true
    sound('woods-acorn').play()
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
