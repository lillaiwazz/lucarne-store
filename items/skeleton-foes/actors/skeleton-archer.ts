// A skeleton with a bow: it keeps its distance, gets on the row of what it hunts and shoots
// along it (code/undead.ts). The arrow leaves from the point `shot` of its attack.
import { number, sprite, spawn, wait, type Script } from 'lucarne'
import { Undead } from '../code/undead'
import SkeletonArrow from './skeleton-arrow'

export default class SkeletonArcher extends Undead.with({ box: sprite('skeleton-archer-idle').box('solid'), health: number(2) }) {
  look() {
    return { idle: 'skeleton-archer-idle', walk: 'skeleton-archer-walk', attack: 'skeleton-archer-attack', death: 'skeleton-archer-death' }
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
      const away = Math.abs(dx)
      if (away < 40) this.step(-Math.sign(dx || 1), dy * 0.2)
      else if (away > 140 || Math.abs(dy) > 3) this.step(away > 140 ? dx : 0, dy)
      else {
        this.face(t)
        yield* this.shoot()
        yield wait(50)
        continue
      }
      this.face(t)
      yield wait()
    }
  }

  *shoot(): Script {
    const bow = sprite('skeleton-archer-attack')
    this.body.play(bow)
    yield this.body.shows(3, bow)
    const at = this.body.sprite.point('shot')
    spawn(SkeletonArrow, { x: this.x + at.x, y: this.y + at.y }).fly(this.body.flipX ? -1 : 1, 0)
    yield this.body.play(bow)
    this.rest()
  }
}
