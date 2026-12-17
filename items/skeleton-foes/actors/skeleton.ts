// A skeleton with a sword: it walks up beside what it hunts and swings (code/undead.ts).
import { sprite, wait, type Script } from 'lucarne'
import { Undead } from '../code/undead'

export default class Skeleton extends Undead.with({ box: sprite('skeleton-idle').box('solid') }) {
  look() {
    return { idle: 'skeleton-idle', walk: 'skeleton-walk', attack: 'skeleton-attack', death: 'skeleton-death' }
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
      // Beside it, on its row: its blade reaches 12 pixels in front.
      if (Math.abs(dx) > 4 && Math.abs(dx) < 16 && Math.abs(dy) < 6) {
        this.face(t)
        yield* this.attack()
        yield wait(30)
      } else {
        this.step(dx - Math.sign(dx || 1) * 10, dy)
        yield wait()
      }
    }
  }
}
