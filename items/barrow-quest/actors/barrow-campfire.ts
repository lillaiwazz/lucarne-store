// A campfire: Wren lights it by walking past, gets every heart back, and comes back here when
// they are gone.
import { Actor, screen, sound, spawn, sprite, time, use, wait, type Script } from 'lucarne'
import { Glint } from '../code/barrow-bits'
import Barrow from '../services/barrow'

export default class BarrowCampfire extends Actor.with({ box: sprite('barrow-campfire').box('solid') }) {
  lit = false

  /** Cold is frame 0, the fire the eight after it. */
  get look() {
    return sprite('barrow-campfire', this.lit ? 1 + (Math.floor(time.ticks / 5) % 8) : 0)
  }

  create() {
    this.start(this.stand())
  }

  *stand(): Script {
    for (;;) {
      this.occupy('pickup', this.look.box('pickup'))
      yield wait()
    }
  }

  light() {
    const barrow = use(Barrow)
    if (this.lit && barrow.hearts === barrow.most) return
    this.lit = true
    barrow.rest({ map: this.map!, x: this.x, y: this.y + 14 })
    sound('barrow-fire').play(this)
    spawn(Glint, { x: this.x, y: this.y - 18 })
  }

  draw() {
    screen.sprite(this.look)
  }
}
