// A hedgehog: nobody jumps on it. Its spines stop feet, not a tail.
import { animation, number, screen, sprite, wait, type Script } from 'lucarne'
import { Foe } from '../code/woods'

export default class Thornback extends Foe.with({ box: sprite('thornback').box('jumper'), health: number(2), speed: number(0.4) }) {
  body = animation(sprite('thornback'))

  get soft() {
    return false
  }

  *live(): Script {
    for (;;) {
      this.occupy('hurt', this.body.sprite.box('hurt'))
      this.pace()
      this.body.flipX = this.facing < 0
      yield wait()
    }
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
