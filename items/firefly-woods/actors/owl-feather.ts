// A feather of the owl king: it flies straight, spinning, until it hits the ground or
// the fox. A spin of the fox's tail bursts it.
import { Actor, animation, screen, sprite, spawn, tileAt, wait, type Script } from 'lucarne'
import { Twinkle } from '../code/woods-bits'

export default class OwlFeather extends Actor {
  body = animation(sprite('owl-feather'))
  vx = 0
  vy = 0

  fly(vx: number, vy: number) {
    this.vx = vx
    this.vy = vy
    this.start(this.flight())
  }

  *flight(): Script {
    for (let i = 0; i < 240; i++) {
      this.occupy('harm', this.body.sprite.box('harm'))
      this.move(this.vx, this.vy)
      if (!this.map || tileAt(this.x, this.y, 'woods-ground')) break
      yield wait()
    }
    this.burst()
  }

  burst() {
    if (this.removed) return
    spawn(Twinkle, { x: this.x, y: this.y })
    this.remove()
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
