// Bars across a way, two tiles wide. They rise when no foe is left within `reach` of them.
import { Actor, actorsIn, animation, camera, number, screen, sound, sprite, until, use, wait, type Script } from 'lucarne'
import { BarrowFoe } from '../code/barrow'
import Barrow from '../services/barrow'

export default class BarrowGate extends Actor.with({ box: sprite('barrow-gate').box('solid'), reach: number(160) }) {
  up = 0

  create() {
    this.start(this.guard())
  }

  *guard(): Script {
    yield until(() => this.map === camera.map)
    for (;;) {
      const { x, y, reach } = this
      if (!actorsIn({ x: x - reach, y: y - reach, width: reach * 2, height: reach * 2 }, BarrowFoe).length) break
      yield wait(10)
    }
    yield wait(30)
    sound('barrow-gate').play(this)
    use(Barrow).shake(2)
    for (; this.up < 3; this.up++) yield wait(6)
    this.box = null
    this.layer = 'barrow-low'
  }

  draw() {
    screen.sprite(sprite('barrow-gate', this.up))
  }
}
