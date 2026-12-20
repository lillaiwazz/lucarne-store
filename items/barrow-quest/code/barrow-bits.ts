// What shows for a moment and is gone: what a blow breaks, dust, sparks.
import { Actor, animation, screen, sprite, wait, type Script } from 'lucarne'

abstract class Bit extends Actor {
  abstract look: ReturnType<typeof animation>

  create() {
    this.start(this.show())
  }

  *show(): Script {
    let frame = 0
    while (this.look.frame >= frame) {
      frame = this.look.frame
      yield wait()
    }
    this.remove()
  }

  draw() {
    screen.sprite(this.look.sprite)
  }
}

export class Puff extends Bit {
  look = animation(sprite('barrow-puff'))
}

export class Spark extends Bit {
  look = animation(sprite('barrow-spark'))
}

export class Glint extends Bit {
  look = animation(sprite('barrow-glint'))
}

export class Leaves extends Bit {
  look = animation(sprite('barrow-leaves'))
}

export class Crocks extends Bit {
  look = animation(sprite('barrow-crocks'))
}

export class Bones extends Bit {
  look = animation(sprite('barrow-bones'))
}

export class Rubble extends Bit {
  look = animation(sprite('barrow-rubble'))
}
