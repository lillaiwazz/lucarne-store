// A firefly to collect.
import { Actor, animation, screen, sound, spawn, sprite, use, wait, type Script } from 'lucarne'
import { Twinkle } from '../code/woods-bits'
import Woods from '../services/woods'

export default class WoodsFirefly extends Actor {
  body = animation(sprite('woods-firefly'))

  create() {
    this.start(this.glow())
  }

  *glow(): Script {
    for (;;) {
      this.occupy('pickup', this.body.sprite.box('pickup'))
      yield wait()
    }
  }

  collect() {
    use(Woods).fireflies++
    sound('woods-firefly').play(this)
    spawn(Twinkle, { x: this.x, y: this.y })
    this.remove()
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
