// A rowboat moored on the water.
import { Actor, sprite } from 'lucarne'
import { drawLit } from '../code/light-kit'

export default class HarborBoat extends Actor {
  draw() {
    drawLit(sprite('harbor-boat'))
  }
}
