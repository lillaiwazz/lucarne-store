// A mage's bolt: it drifts toward what it was cast at, turning slowly, until it hits something
// it can hurt (it calls its `hurtBy`), a wall, or three seconds have gone.
import { Actor, animation, screen, sprite, wait, type Script } from 'lucarne'
import { Undead, hurt } from '../code/undead'

export default class SkeletonBolt extends Actor {
  body = animation(sprite('skeleton-bolt'))
  vx = 0
  vy = 0
  target: Actor | null = null

  /** Casts it at an actor: it sets off toward it, and follows it. */
  chase(target: Actor) {
    this.target = target
    const dx = target.x - this.x
    const dy = target.y - 8 - this.y
    const d = Math.hypot(dx, dy) || 1
    this.vx = (dx / d) * 1.2
    this.vy = (dy / d) * 1.2
  }

  create() {
    this.start(this.flight())
  }

  *flight(): Script {
    for (let i = 0; i < 180; i++) {
      yield wait()
      this.occupy('hit', this.body.sprite.box('hit'))
      for (const a of this.touching(Actor, 'hit', 'hurt')) {
        if (a instanceof Undead) continue
        hurt(a, this)
        return this.remove()
      }
      const t = this.target
      if (t && !t.removed) {
        const dx = t.x - this.x
        const dy = t.y - 8 - this.y
        const d = Math.hypot(dx, dy) || 1
        this.vx += ((dx / d) * 1.2 - this.vx) * 0.03
        this.vy += ((dy / d) * 1.2 - this.vy) * 0.03
      }
      if (!this.canReach(this.x + this.vx, this.y + this.vy)) return this.remove()
      this.move(this.vx, this.vy)
    }
    this.remove()
  }

  draw() {
    screen.sprite(this.body.sprite)
  }
}
