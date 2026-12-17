// An archer's arrow: it flies straight until it hits something it can hurt (it calls its
// `hurtBy`), a wall, or two seconds have gone.
import { Actor, screen, sprite, wait, type Script } from 'lucarne'
import { Undead, hurt } from '../code/undead'

export default class SkeletonArrow extends Actor {
  vx = 2.5
  vy = 0

  /** Sends it toward (dx, dy): a direction, any length. */
  fly(dx: number, dy: number) {
    const d = Math.hypot(dx, dy) || 1
    this.vx = (dx / d) * 2.5
    this.vy = (dy / d) * 2.5
  }

  create() {
    this.start(this.flight())
  }

  *flight(): Script {
    for (let i = 0; i < 120; i++) {
      yield wait()
      this.occupy('hit', this.picture().box('hit'))
      for (const a of this.touching(Actor, 'hit', 'hurt')) {
        if (a instanceof Undead) continue
        hurt(a, this)
        return this.remove()
      }
      if (!this.canReach(this.x + this.vx, this.y + this.vy)) return this.remove()
      this.move(this.vx, this.vy)
    }
    this.remove()
  }

  picture() {
    return sprite('skeleton-arrow').at(0, 0, this.vx < 0)
  }

  draw() {
    screen.sprite(this.picture())
  }
}
