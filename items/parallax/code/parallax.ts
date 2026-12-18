// A background behind the world, repeated sideways, each layer moving slower than the world
// the farther it is. Draw the layers from the game service's draw() (the ground, under the
// maps and the actors), the farthest first:
//
//   draw() {
//     parallax(sprite('sunset-sky'), 0.02)
//     parallax(sprite('sunset-far'), 0.1)
//     parallax(sprite('sunset-mid'), 0.25)
//     parallax(sprite('sunset-near'), 0.5)
//     parallax(sprite('sunset-front'), 0.85)
//   }
//
// `speed` is how fast a layer moves on screen when the camera moves: 0 stays put, 1 moves with
// the world. A sky at 0.02 barely drifts, so its sun stays in view for a long level. A layer
// keeps its height on screen whatever the camera does up and down: `y`, from the top of the
// screen, places it. Its sprite repeats sideways, so its art meets itself at its left and right
// edges; a layer narrower than the screen is drawn as many times as it takes.
import { screen, type Sprite } from 'lucarne'

/** Draws `layer` across the screen, moving at `speed` times the camera (0 still, 1 with the world), its top `y` pixels below the screen's top. */
export function parallax(layer: Sprite, speed: number, y = 0): void {
  const camera = screen.viewer.camera // each player sees their own
  const w = layer.width
  const left = camera.x - mod(camera.x * speed, w)
  for (let x = left; x < camera.x + screen.width; x += w) {
    screen.sprite(layer.at(x + layer.origin.x, camera.y + y + layer.origin.y))
  }
}

function mod(a: number, n: number): number {
  return ((a % n) + n) % n
}
