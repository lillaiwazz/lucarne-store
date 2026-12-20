// A heart: one back.
import { animation, screen, sound, sprite, use } from 'lucarne'
import { Prize } from '../code/barrow-prize'
import Barrow from '../services/barrow'

export default class BarrowHeart extends Prize {
  look = animation(sprite('barrow-heart'))

  body() {
    return this.look.sprite
  }

  taken() {
    const barrow = use(Barrow)
    barrow.hearts = Math.min(barrow.most, barrow.hearts + 1)
    sound('barrow-heart').play()
  }

  draw() {
    screen.sprite(this.look.sprite.at(0, -this.hop))
  }
}
