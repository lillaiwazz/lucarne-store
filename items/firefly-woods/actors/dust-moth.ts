// A moth that flies to and fro in waves, around where it is placed.
import { animation, number, screen, sprite, wait, type Script } from 'lucarne'
import { Foe } from '../code/woods'

export default class DustMoth extends Foe.with({ speed: number(0.7), reach: number(48) }) {
  body = animation(sprite('dust-moth'))
  home = { x: this.x, y: this.y }
  flown = 0;

  *live(): Script {
    for (;;) {
      this.occupy('hurt', this.body.sprite.box('hurt'))
      this.flown += this.speed / this.reach
      const x = this.home.x + Math.sin(this.flown) * this.reach
      this.body.flipX = x < this.x
      this.move(x - this.x, this.home.y + Math.sin(this.flown * 3) * 12 - this.y)
      yield wait()
    }
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
