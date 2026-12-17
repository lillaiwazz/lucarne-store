// Shakes the picture of the world, strong at first and fading out: a hit, an explosion, a
// landing. The UI stays still. Start it from whoever caused it (an actor's script, a service):
//
//   this.start(shake(4, 20))        // 4 pixels, a third of a second
//
// The offsets come from the seeded `random()`, so a replay shakes the same. A newer shake
// started over an older one takes over the camera; when either ends, the picture goes back.
import { camera, random, wait, type Script } from 'lucarne'

/** Shakes the world on screen by up to `strength` pixels, fading out over `updates` updates. */
export function* shake(strength: number, updates: number): Script {
  const n = Math.max(1, Math.round(updates))
  try {
    for (let i = 0; i < n; i++) {
      const left = strength * (1 - i / n)
      camera.offset = { x: Math.round((random() * 2 - 1) * left), y: Math.round((random() * 2 - 1) * left) }
      yield wait()
    }
  } finally {
    camera.offset = { x: 0, y: 0 }
  }
}
