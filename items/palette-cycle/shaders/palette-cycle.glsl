// Color cycling, the old way to make water, lava and lights move: wherever the art has one of
// the palette's colors `first` to `last` (their places in palette.json, from 0), it takes the next
// one along, a step every 1/speed of a second, round and round. Its other colors stay as they are.
//   screen.sprite(s, shader('palette-cycle').with({ first: 4, last: 7 }))
uniform int first = 0;
uniform int last = 3;
uniform float speed = 6.0;

vec4 draw(vec2 at) {
  vec4 c = picture(at);
  if (c.a <= 0.0 || last <= first) return c;
  int n = last - first + 1;
  int turn = int(floor(time * speed));
  for (int i = 0; i < 256; i++) {
    if (i > last || i >= paletteSize) break;
    if (i < first) continue;
    if (distance(palette(i).rgb, c.rgb) < 0.01) return vec4(palette(first + (i - first + turn) % n).rgb, c.a);
  }
  return c;
}
