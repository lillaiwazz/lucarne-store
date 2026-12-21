// The harbor keeper: the arrows to walk. Its lantern is a spotlight, turned the way it last
// walked (code/light-kit.ts), and its oilskin has a normal map: lights shade it as it passes.
import { Actor, animation, camera, input, screen, sprite, time, wait, type Script } from 'lucarne'
import { drawLit } from '../code/light-kit'

const WALK = 1.1

export default class HarborKeeper extends Actor.with({ box: sprite('harbor-keeper-idle').box('walker') }) {
  body = animation(sprite('harbor-keeper-idle'))
  /** Where the lantern points, in degrees: where it last walked. */
  aim = 0

  create() {
    camera.follow(this, () => ({ x: this.x, y: this.y - 10 }))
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
        this.aim = (Math.atan2(y, x) * 180) / Math.PI
        this.body.play(sprite('harbor-keeper-walk'))
      } else this.body.play(sprite('harbor-keeper-idle'))
      yield wait()
    }
  }

  draw() {
    // The flame breathes a little; solid, the keeper casts a shadow from every other light.
    const breath = Math.sin(time.ticks * 0.19) * 3
    screen.set({ light: '#ffe2a0', reach: 150 + breath, rise: 11, aim: this.aim, spread: 64, solid: true })
    drawLit(this.body.sprite)
  }
}
