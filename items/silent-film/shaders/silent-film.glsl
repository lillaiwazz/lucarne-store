// An old black-and-white film: the picture in a few tones of dots, its shapes inked, with the
// scratches, the dust, the flicker and the dark corners of a reel played too many times.
//
// The whole game, in its own render.ts (world: a target the game was drawn into):
//   frame.screen.pass(shader('silent-film'), { film: world })
// One picture (cinema-moon comes with it):
//   screen.sprite(sprite('cinema-moon'), shader('silent-film'))
// Ink and paper only, as on the first home computers, with nothing worn:
//   shader('silent-film').with({ tones: 2, wear: 0 })
// Sepia, or a green handheld:
//   shader('silent-film').with({ ink: '#2a160c', paper: '#f4dcb0' })
//   shader('silent-film').with({ ink: '#0f380f', paper: '#9bbc0f', wear: 0 })
//
// A scene ends as they did then: `iris` from 1 to 0 closes a circle on `center`, and opens it again.

// What is filmed, besides the art it is drawn with.
uniform sampler2D film;
uniform vec4 ink = vec4(0.05, 0.05, 0.06, 1.0);
uniform vec4 paper = vec4(0.96, 0.95, 0.91, 1.0);
// Where the circle closes, in game pixels from the middle, and how open it is, 0 to 1.
uniform vec2 center = vec2(0.0, 0.0);
uniform float iris = 1.0;
// How many tones from ink to paper (2: ink and paper only).
uniform float tones = 4.0;
// How strongly shapes are inked where light meets dark, 0 to 1.
uniform float lines = 0.6;
// How worn the reel is, 0 to 1.
uniform float wear = 0.7;

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x * 43.17);
}

// What is filmed there: the target given, the art over it.
vec4 seen(vec2 at) {
  vec4 over = picture(at), under = picture(film, at);
  float a = over.a + under.a * (1.0 - over.a);
  return vec4(a > 0.0 ? (over.rgb * over.a + under.rgb * under.a * (1.0 - over.a)) / a : vec3(0.0), a);
}

// As film saw color: reds dark, blues light.
float light(vec2 at) {
  vec4 c = seen(at);
  return dot(c.rgb, vec3(0.24, 0.56, 0.20)) * c.a;
}

// The order in which the dots of an 8 by 8 cell fill, 0 to 1.
float order(vec2 p) {
  ivec2 i = ivec2(mod(p, 8.0));
  int x = i.x ^ i.y, v = 0;
  for (int b = 0; b < 3; b++) v |= (((x >> b) & 1) << (5 - 2 * b)) | (((i.y >> b) & 1) << (4 - 2 * b));
  return (float(v) + 0.5) / 64.0;
}

vec4 draw(vec2 at) {
  // Sixteen pictures a second, each a little off from the last.
  float shot = mod(floor(time * 16.0), 4096.0);
  vec2 cell = floor(at);
  float jump = hash(vec2(shot, 3.0));
  vec2 moved = cell + 0.5 + vec2(0.0, jump > 1.0 - wear * 0.10 ? 1.0 : 0.0);

  float alpha = seen(moved).a;
  if (alpha <= 0.0) return vec4(0.0);

  // Its light, with more contrast than life, and a glow where it is bright.
  float l = light(moved);
  float around = (light(moved + vec2(2.0, 0.0)) + light(moved - vec2(2.0, 0.0)) + light(moved + vec2(0.0, 2.0)) + light(moved - vec2(0.0, 2.0))) * 0.25;
  float v = pow(l, 0.80);
  v = mix(v, smoothstep(0.04, 0.92, v), 0.75);
  v += max(around - 0.55, 0.0) * 0.35;

  // Ink where it falls from light to dark.
  float fall = max(max(light(moved + vec2(1.0, 0.0)), light(moved - vec2(1.0, 0.0))), max(light(moved + vec2(0.0, 1.0)), light(moved - vec2(0.0, 1.0)))) - l;
  v -= smoothstep(0.10, 0.34, fall) * lines * 0.8;

  // The lamp flickers, the corners are dark.
  v *= 1.0 - wear * 0.13 * hash(vec2(shot, 7.0)) - wear * 0.05 * sin(time * 5.0);
  vec2 q = (cell + 0.5) / size - 0.5;
  float corner = dot(q, q) * 2.0;
  v -= wear * smoothstep(0.42, 1.05, corner) * 0.75;

  // Grain, scratches that stay for a while and wander, dust and hairs that flash by.
  v += (hash(cell + shot * 1.7) - 0.5) * 0.16 * wear;
  for (int i = 0; i < 3; i++) {
    float k = float(i), life = floor(shot / (9.0 + k * 7.0)) + k * 31.0;
    if (hash(vec2(life, 11.0)) > wear * 0.75) continue;
    float x = floor(hash(vec2(life, 13.0)) * size.x + sin(shot * 0.35 + k) * 1.6);
    if (cell.x == x && hash(vec2(floor(cell.y / 7.0), life)) > 0.22) v += i == 1 ? -0.55 : 0.50;
  }
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    if (hash(vec2(shot, 17.0 + k)) > wear * 0.55) continue;
    vec2 d = cell - floor(vec2(hash(vec2(shot, 23.0 + k)), hash(vec2(shot, 29.0 + k))) * size);
    float bend = floor(d.x * d.x * 0.12 * (hash(vec2(shot, 37.0 + k)) - 0.3));
    bool hair = i == 0 && abs(d.x) < 7.0 && abs(d.y - bend) < 1.0;
    bool speck = i > 0 && dot(d, d) < 1.0 + 3.0 * hash(vec2(shot, 31.0 + k));
    if (hair || speck) v += i == 2 ? 0.8 : -0.8;
  }

  // In a few tones, dots between one and the next.
  float n = max(floor(tones + 0.5), 2.0) - 1.0;
  float tone = clamp(floor(clamp(v, 0.0, 1.0) * n + order(cell)), 0.0, n) / n;

  // The circle that closes, its edge soft in dots too.
  float reach = length(size * 0.5 + abs(center)) + 8.0;
  float edge = iris * reach - length(cell + 0.5 - size * 0.5 - center);
  if (iris < 1.0 && edge / 8.0 < order(cell)) tone = 0.0;

  return vec4(mix(ink.rgb, paper.rgb, tone), alpha);
}
