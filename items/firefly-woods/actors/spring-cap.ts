// A soft mushroom: what falls on it is thrown high.
import { Actor, animation, screen, sound, sprite, wait, type Script, type ScriptHandle } from 'lucarne'

export default class SpringCap extends Actor {
  body = animation(sprite('spring-cap'))
  bouncing: ScriptHandle | null = null

  create() {
    this.start(this.stand())
  }

  *stand(): Script {
    for (;;) {
      this.occupy('pickup', this.body.sprite.box('pickup'))
      yield wait()
    }
  }

  push() {
    sound('woods-spring').play(this)
    this.bouncing?.stop()
    this.body.play(sprite('spring-cap'))
    this.bouncing = this.start(this.bounce())
  }

  *bounce(): Script {
    yield this.body.play(sprite('spring-cap-bounce'))
    this.body.play(sprite('spring-cap'))
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
