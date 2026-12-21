// A coil of rope lying on the ground: low, it catches light without blocking it.
import { Actor, sprite } from 'lucarne'
import { drawLit } from '../code/light-kit'

export default class HarborRope extends Actor {
  draw() {
    drawLit(sprite('harbor-rope'))
  }
}
