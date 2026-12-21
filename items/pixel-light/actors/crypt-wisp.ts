// A will-o'-wisp: it drifts about where it was placed, and every shadow turns with it.
import { Actor, random, screen, sprite, time, wait, type Script } from 'lucarne'

export default class CryptWisp extends Actor {
  home = { x: 0, y: 0 }

  create() {
    this.home = { x: this.x, y: this.y }
    this.start(this.drift())
  }

  *drift(): Script {
    for (;;) {
      const a = random() * Math.PI * 2
      const r = 20 + random() * 44
      const to = { x: this.home.x + Math.cos(a) * r, y: this.home.y + Math.sin(a) * r * 0.7 }
      const from = { x: this.x, y: this.y }
      const n = 90 + Math.floor(random() * 80)
      for (let i = 1; i <= n; i++) {
        const k = (1 - Math.cos((i / n) * Math.PI)) / 2
        this.move(from.x + (to.x - from.x) * k - this.x, from.y + (to.y - from.y) * k - this.y)
        yield wait()
      }
      yield wait(20 + Math.floor(random() * 40))
    }
  }

  draw() {
    const bob = Math.sin(time.ticks * 0.08 + this.home.x) * 3
    screen.set({ light: '#8fdcff', reach: 64, rise: 10 - bob })
    screen.sprite(sprite('crypt-wisp', Math.floor(time.ticks / 6) % 4).at(0, -10 + bob))
  }
}
