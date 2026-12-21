// A brazier: a bowl of fire on iron legs, its light above the bowl.
import { Actor, screen, sprite, time } from 'lucarne'

export default class CryptBrazier extends Actor {
  draw() {
    const t = time.ticks + this.x * 5
    const flicker = Math.sin(t * 0.29) * 4 + Math.sin(t * 0.77) * 3
    screen.set({ light: '#ffa648', reach: 128 + flicker, rise: 14 })
    screen.sprite(sprite('crypt-brazier', Math.floor(t / 6) % 6))
  }
}
