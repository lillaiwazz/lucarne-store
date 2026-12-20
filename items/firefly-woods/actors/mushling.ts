// A mushroom that walks to and fro. Jump on it, or strike it.
import { animation, screen, sound, spawn, sprite, time, wait, type Script } from 'lucarne'
import { Foe } from '../code/woods'
import { Burst } from '../code/woods-bits'

export default class Mushling extends Foe.with({ box: sprite('mushling-walk').box('jumper') }) {
  body = animation(sprite('mushling-walk'));

  *live(): Script {
    for (;;) {
      this.occupy('hurt', this.body.sprite.box('hurt'))
      this.pace()
      this.body.flipX = this.facing < 0
      yield wait()
    }
  }

  stomped(): boolean {
    this.mind?.stop()
    sound('woods-stomp').play(this)
    this.hurtAt = time.ticks
    this.start(this.flat())
    return true
  }

  *flat(): Script {
    yield this.body.play(sprite('mushling-squash'))
    spawn(Burst, { x: this.x, y: this.y - 6 })
    this.remove()
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
