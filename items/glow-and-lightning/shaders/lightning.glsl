// A bolt of lightning down a rectangle, from its top to its bottom: it reaches down, forks,
// flickers and fades over `seconds` after `since`, its path changing twenty times a second:
//   screen.rect(x, 0, 24, groundY, shader('lightning').with({ since: this.struckAt }))
// Left at its default, it strikes every second and a half, to see it.
uniform vec4 color = vec4(0.55, 0.8, 1.0, 1.0);
uniform float since = -1.0;
uniform float seconds = 0.45;
uniform float wiggle = 5.0;

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float wave(float y, float s) {
  float i = floor(y), f = fract(y);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash(i + s * 17.0), hash(i + 1.0 + s * 17.0), f) * 2.0 - 1.0;
}
float pathAt(float y, float s) { return floor(size.x * 0.5 + wave(y / 7.0, s) * wiggle + wave(y / 2.5, s + 3.0) * wiggle * 0.35); }
// How far a pixel is from the bolt's row, the gap to the next row's x filled in.
float apart(vec2 p, float x0, float x1) { return max(0.0, max(min(x0, x1) - p.x, p.x - max(x0, x1))); }

vec4 draw(vec2 at) {
  float t = since < 0.0 ? mod(time, 1.5) : time - since;
  if (t < 0.0 || t >= seconds) return vec4(0.0);
  float k = t / seconds;
  float s = floor(time * 20.0);
  vec2 p = floor(at);
  if (p.y > size.y * min(1.0, k * 6.0)) return vec4(0.0);
  float d = apart(p, pathAt(p.y, s), pathAt(p.y + 1.0, s));
  // a fork leaving the bolt a third of the way down
  float side = hash(s + 2.0) > 0.5 ? 1.0 : -1.0, y0 = floor(size.y * 0.3);
  float fork = 99.0;
  if (p.y > y0 && p.y < size.y * 0.65) {
    float bx0 = pathAt(y0, s) + side * (p.y - y0) * 0.7 + wave(p.y / 2.0, s + 7.0) * 1.5;
    fork = apart(p, floor(bx0), floor(bx0 + side * 0.7));
  }
  float on = hash(s + 5.0) > 0.2 ? 1.0 : 0.35;
  float fade = 1.0 - k * k;
  if (d < 0.5) return vec4(mix(color.rgb, vec3(1.0), 0.85), on);
  if (d < 1.5 || fork < 0.5) return vec4(color.rgb, color.a * on * fade);
  if (d < 2.5) return vec4(color.rgb, color.a * on * fade * 0.35);
  return vec4(0.0);
}
