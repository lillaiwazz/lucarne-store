// What shows for a moment and is gone: a burst, dust under the feet, a firefly's last light.
import { Actor, animation, screen, sprite, type Script } from 'lucarne'

abstract class Bit extends Actor {
  abstract look: ReturnType<typeof animation>

  create() {
    this.start(this.show())
  }

  *show(): Script {
    yield this.look.play(this.look.sprite)
    this.remove()
  }

  draw() {
    screen.sprite(this.look.sprite)
  }
}

export class Burst extends Bit {
  look = animation(sprite('woods-poof'))
}

export class Dust extends Bit {
  look = animation(sprite('woods-dust'))
}

export class Twinkle extends Bit {
  look = animation(sprite('woods-twinkle'))
}
