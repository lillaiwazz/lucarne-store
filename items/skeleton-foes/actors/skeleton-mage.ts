// A skeleton in a robe: it keeps away from what it hunts and casts a bolt that follows it,
// slowly (code/undead.ts). The bolt leaves from the point `shot` of its attack.
import { number, sprite, spawn, wait, type Script } from 'lucarne'
import { Undead } from '../code/undead'
import SkeletonBolt from './skeleton-bolt'

export default class SkeletonMage extends Undead.with({ box: sprite('skeleton-mage-idle').box('solid'), health: number(2), speed: number(0.4) }) {
  look() {
    return { idle: 'skeleton-mage-idle', walk: 'skeleton-mage-walk', attack: 'skeleton-mage-attack', death: 'skeleton-mage-death' }
  }

  *act(): Script {
    for (;;) {
      const t = this.target()
      if (!t) {
        this.rest()
        yield wait()
        continue
      }
      const dx = t.x - this.x
      const dy = t.y - this.y
      const d = Math.hypot(dx, dy)
      if (d < 48) this.step(-dx, -dy)
      else if (d > 104) this.step(dx, dy)
      else {
        this.face(t)
        const staff = sprite('skeleton-mage-attack')
        this.body.play(staff)
        yield this.body.shows(3, staff)
        const at = this.body.sprite.point('shot')
        spawn(SkeletonBolt, { x: this.x + at.x, y: this.y + at.y }).chase(t)
        yield this.body.play(staff)
        this.rest()
        yield wait(100)
        continue
      }
      this.face(t)
      yield wait()
    }
  }
}
