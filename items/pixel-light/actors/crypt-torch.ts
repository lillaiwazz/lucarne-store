// A torch on the face of a wall, placed on the floor just below it: its light starts there,
// in front of the wall, and climbs the wall's face.
import { Actor, screen, sprite, time } from 'lucarne'

export default class CryptTorch extends Actor {
  draw() {
    const t = time.ticks + this.x * 7
    const flicker = Math.sin(t * 0.37) * 3 + Math.sin(t * 0.91) * 2 + Math.sin(t * 1.7) * 1.5
    screen.set({ light: '#ff9a3c', reach: 96 + flicker })
    screen.sprite(sprite('crypt-torch', Math.floor(t / 5) % 6))
  }
}
