// Electricity crackling over the art: it flickers in the bolt's color and arcs jump across it,
// for `seconds` after `since` (a hit by lightning, a shock):
//   screen.sprite(s, shader('electrified').with({ since: this.shockedAt }))
// Left at its default, it crackles all the time.
uniform vec4 color = vec4(0.45, 0.8, 1.0, 1.0);
uniform float since = -1.0;
uniform float seconds = 0.8;

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

vec4 draw(vec2 at) {
  vec4 c = picture(at);
  if (c.a <= 0.0) return c;
  if (since >= 0.0 && (time < since || time - since >= seconds)) return c;
  float s = floor(time * 15.0);
  vec2 p = floor(at);
  // two arcs, zigzagging across the art at rows that jump each flicker
  for (int i = 0; i < 2; i++) {
    float row = floor(hash(s + float(i) * 3.1) * size.y);
    float zig = floor(hash(floor(p.x / 2.0) + s * 7.0 + float(i)) * 3.0) - 1.0;
    if (abs(p.y - (row + zig)) < 0.5) return vec4(1.0, 1.0, 1.0, c.a);
  }
  // the art flickers between itself and the bolt's color, the dark parts lit
  float on = hash(s) > 0.5 ? 1.0 : 0.0;
  float lum = dot(c.rgb, vec3(0.3, 0.59, 0.11));
  vec3 lit = mix(color.rgb * 0.5, vec3(1.0), lum);
  return vec4(mix(c.rgb, lit, 0.35 + 0.45 * on), c.a);
}
