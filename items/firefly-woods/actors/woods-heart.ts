// A heart: one more, when one is missing.
import { Actor, animation, screen, sound, spawn, sprite, use, wait, type Script } from 'lucarne'
import { Twinkle } from '../code/woods-bits'
import Woods from '../services/woods'

export default class WoodsHeart extends Actor {
  body = animation(sprite('woods-heart'))

  create() {
    this.start(this.beat())
  }

  *beat(): Script {
    for (;;) {
      this.occupy('pickup', this.body.sprite.box('pickup'))
      yield wait()
    }
  }

  collect() {
    const woods = use(Woods)
    if (woods.hearts >= woods.most) return
    woods.hearts++
    sound('woods-heart').play(this)
    spawn(Twinkle, { x: this.x, y: this.y })
    this.remove()
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
