// A coin.
import { animation, screen, sound, sprite, use } from 'lucarne'
import { Prize } from '../code/barrow-prize'
import Barrow from '../services/barrow'

export default class BarrowCoin extends Prize {
  look = animation(sprite('barrow-coin'))

  body() {
    return this.look.sprite
  }

  taken() {
    use(Barrow).coins++
    sound('barrow-coin').play()
  }

  draw() {
    screen.sprite(this.look.sprite.at(0, -this.hop))
  }
}
