// A lit window, placed on a warehouse's dark one: its light spills down onto the quay.
import { Actor, animation, screen, sprite } from 'lucarne'

export default class HarborWindow extends Actor {
  panes = animation(sprite('harbor-window'))

  draw() {
    screen.set({ light: '#ffaa58', reach: 72, aim: 90, spread: 150 })
    screen.sprite(this.panes.sprite)
  }
}
