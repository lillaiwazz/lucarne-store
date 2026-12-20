// A lantern: the fox lights it by walking past, gets its hearts back, and comes back here when
// they are gone.
import { Actor, animation, screen, sound, spawn, sprite, use, wait, type Script } from 'lucarne'
import { Twinkle } from '../code/woods-bits'
import Woods from '../services/woods'

export default class CampLantern extends Actor.with({ layer: 'woods-back' }) {
  body = animation(sprite('camp-lantern'))
  lit = false

  create() {
    this.start(this.stand())
  }

  *stand(): Script {
    for (;;) {
      this.occupy('pickup', this.body.sprite.box('pickup'))
      yield wait()
    }
  }

  light() {
    if (this.lit) return
    this.lit = true
    use(Woods).rest(this)
    sound('woods-lantern').play(this)
    this.body.play(sprite('camp-lantern-lit'))
    spawn(Twinkle, { x: this.x, y: this.y - 30 })
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
