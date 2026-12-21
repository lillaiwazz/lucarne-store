// The lantern bearer: the arrows to walk. The lantern it carries is a light (code/pixel-light.ts).
import { Actor, animation, camera, input, screen, sprite, time, wait, type Script } from 'lucarne'

const WALK = 1.1

export default class CryptBearer extends Actor.with({ box: sprite('crypt-bearer-idle').box('walker') }) {
  body = animation(sprite('crypt-bearer-idle'))

  create() {
    camera.follow(this, () => ({ x: this.x, y: this.y - 8 }))
    this.start(this.walk())
  }

  *walk(): Script {
    for (;;) {
      const x = input.x
      const y = input.y
      if (x || y) {
        const k = x && y ? WALK * Math.SQRT1_2 : WALK
        this.move(x * k, y * k)
        if (x) this.body.flipX = x < 0
        this.body.play(sprite('crypt-bearer-walk'))
      } else this.body.play(sprite('crypt-bearer-idle'))
      yield wait()
    }
  }

  draw() {
    // A lantern's flame breathes a little.
    // Solid: the torches cast its shadow, and its lantern still shines out of it.
    screen.set({ light: '#ffd890', reach: 92 + Math.sin(time.ticks * 0.21) * 2, rise: 7, solid: true })
    screen.sprite(this.body.sprite)
  }
}
