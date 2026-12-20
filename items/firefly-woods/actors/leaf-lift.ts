// A leaf that fireflies carry to and fro, `across` pixels to the right and `up` pixels down from
// where it is placed. It carries the fox standing on it.
import { Actor, animation, find, number, screen, sprite, wait, type Script } from 'lucarne'
import WoodsFox from './woods-fox'

export default class LeafLift extends Actor.with({ box: sprite('leaf-lift').box('platform'), across: number(0), up: number(0), speed: number(0.6) }) {
  body = animation(sprite('leaf-lift'))

  create() {
    this.start(this.carry())
  }

  *carry(): Script {
    const from = { x: this.x, y: this.y }
    const length = Math.hypot(this.across, this.up) || 1
    for (let t = 0; ; t += this.speed / length) {
      const k = (1 - Math.cos(t * 2)) / 2
      // In sixteenths of a pixel: what stands on it stays exactly on it.
      const dx = Math.round((from.x + this.across * k) * 16) / 16 - this.x
      const dy = Math.round((from.y + this.up * k) * 16) / 16 - this.y
      const fox = find(WoodsFox)
      const on = fox && this.holds(fox) ? fox : null
      if (on && dy <= 0) on.move(dx, dy)
      this.move(dx, dy)
      if (on && dy > 0) on.move(dx, dy)
      yield wait()
    }
  }

  holds(fox: WoodsFox): boolean {
    const top = this.y + this.box!.y
    const feet = fox.y + fox.box!.y + fox.box!.height
    const left = this.x + this.box!.x
    return fox.vy >= 0 && Math.abs(feet - top) < 0.01 && fox.x + 5 > left && fox.x - 5 < left + this.box!.width
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
