// A black hole: light is followed around it, so the picture behind bends, and the far side of its
// burning disc is seen over and under it. All in whole game pixels, its colors in dithered steps.
//
// Over a picture, which it bends (nebula-sky comes with it):
//   screen.sprite(sprite('nebula-sky'), shader('event-horizon'))
// Alone, over whatever is drawn already (leave room: the disc is 3 times as wide as the hole):
//   screen.rect(x, y, 120, 80, shader('event-horizon').with({ radius: 10 }))
// In a game's own render.ts, bending the game itself, at a place on the screen:
//   frame.screen.pass(shader('event-horizon').with({ center: { x: 40, y: -10 } }), { behind: world })
//
// It opens at `since` and collapses at `until`, both in seconds (time.ms / 1000); negative: never.

// What it bends, besides the art it is drawn with.
uniform sampler2D behind;
// The disc: its burning inside, its cooler edge.
uniform vec4 hot = vec4(1.0, 0.62, 0.22, 1.0);
uniform vec4 cool = vec4(0.80, 0.16, 0.24, 1.0);
// Where it is, in game pixels from the middle of what is drawn.
uniform vec2 center = vec2(0.0, 0.0);
// The dark hole's radius, in game pixels (0: it fits what is drawn).
uniform float radius = 0.0;
// How the disc is seen: 0 from its edge, 1 from above. And how fast it turns (negative: backward).
uniform float tilt = 0.16;
uniform float spin = 1.0;
uniform float since = -1.0;
uniform float until = -1.0;

const int STEPS = 72;
// In units of the hole: where its disc starts and ends, and how far its pull is felt.
const float INNER = 2.7;
const float OUTER = 7.6;
const float REACH = 15.0;

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x * 43.17);
}

// Smooth noise, going round after `turns` cells across.
float noise(vec2 p, float turns) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, turns), x1 = mod(i.x + 1.0, turns);
  return mix(mix(hash(vec2(x0, i.y)), hash(vec2(x1, i.y)), f.x), mix(hash(vec2(x0, i.y + 1.0)), hash(vec2(x1, i.y + 1.0)), f.x), f.y);
}

// The disc's gas: streaks, long around it and thin across it.
float gas(float r, float angle) {
  float a = angle / 6.2831853;
  return 0.5 * noise(vec2(a * 8.0, r * 2.4), 8.0) + 0.5 * noise(vec2(a * 18.0, r * 5.0 + 40.0), 18.0);
}

// It turns faster near the hole. Two layers take turns, so that it never winds up.
float turning(float r, float angle) {
  float speed = spin * 7.0 / (r * sqrt(r));
  float t = time / 4.0;
  float a = fract(t), b = fract(t + 0.5);
  return mix(gas(r, angle - speed * a * 4.0), gas(r + 11.0, angle - speed * b * 4.0), abs(a * 2.0 - 1.0));
}

// The order in which a 4 × 4 square of pixels fills up.
float bayer(vec2 p) {
  ivec2 i = ivec2(mod(p, 4.0));
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(m[i.y * 4 + i.x]) + 0.5) / 16.0;
}

vec3 fire(float heat) {
  vec3 c = mix(cool.rgb * 0.28, cool.rgb, smoothstep(0.0, 0.34, heat));
  c = mix(c, hot.rgb, smoothstep(0.28, 0.62, heat));
  return mix(c, mix(hot.rgb, vec3(1.0), 0.86), smoothstep(0.66, 1.0, heat));
}

vec4 seen(vec2 at) {
  vec4 c = picture(at);
  return c.a > 0.0 ? c : picture(behind, at);
}

// How open it is: it springs a little past its size, then settles; it collapses faster and faster.
float opened() {
  float o = 1.0;
  if (since >= 0.0) {
    float t = clamp((time - since) / 0.9, 0.0, 1.0) - 1.0;
    o = time < since ? 0.0 : 1.0 + t * t * (2.7 * t + 1.7);
  }
  if (until >= 0.0) {
    float t = clamp((time - until) / 0.6, 0.0, 1.0);
    o *= 1.0 - t * t * t;
  }
  return o;
}

vec4 draw(vec2 at) {
  float open = opened();
  // A hole of radius 1 is seen 2.6 wide: light too near it falls in too.
  float unit = (radius > 0.0 ? radius : min(size.x / 18.4, size.y / 11.6) * 2.6) / 2.6 * open;
  vec2 middle = floor(size / 2.0 + center);
  vec2 pixel = floor(at) + 0.5;
  if (unit < 0.15) return seen(at);
  vec2 from = (pixel - middle) / unit;
  if (length(from) > REACH) return seen(at);

  // Light, followed backward from the eye: it comes in straight, and the hole turns it.
  vec3 p = vec3(from, -16.0);
  vec3 v = vec3(0.0, 0.0, 1.0);
  vec3 turn = cross(p, v);
  float pull = -1.5 * dot(turn, turn);
  // The disc leans toward the eye, and a little to the side.
  float lean = mix(0.02, 1.45, clamp(tilt, 0.0, 1.0));
  vec3 up = normalize(vec3(0.16, -cos(lean), -sin(lean)));
  vec3 across = normalize(cross(up, vec3(0.0, 0.0, 1.0)));
  vec3 along = cross(up, across);
  float order = bayer(floor(at));

  vec3 light = vec3(0.0);
  float left = 1.0;
  float haze = 0.0;
  bool fell = false;
  float height = dot(p, up);
  for (int i = 0; i < STEPS; i++) {
    float r2 = dot(p, p);
    float r = sqrt(r2);
    if (r < 1.0) { fell = true; break; }
    if (p.z > 16.0 || (r > 17.0 && dot(p, v) > 0.0)) break;
    float dt = clamp(r * 0.16, 0.05, 1.1);
    // Halfway first, for a bend that stays true in few steps.
    vec3 halfway = v + p * (pull / (r2 * r2 * r)) * dt * 0.5;
    vec3 next = p + halfway * dt;
    float n2 = dot(next, next);
    v = halfway + next * (pull / (n2 * n2 * sqrt(n2))) * dt * 0.5;

    float after = dot(next, up);
    if (height * after < 0.0) {
      vec3 hit = mix(p, next, height / (height - after));
      float q = length(hit);
      if (q > INNER && q < OUTER) {
        float way = (q - INNER) / (OUTER - INNER);
        float g = turning(q, atan(dot(hit, along), dot(hit, across)));
        // The side that comes toward the eye shines brighter than the one that leaves.
        vec3 flow = cross(up, hit) / q * sign(spin + 0.0001);
        float beam = 1.0 - 0.62 * dot(flow, normalize(v)) / sqrt(q / INNER);
        float heat = (1.06 - way * 0.92) * (0.06 + 1.5 * g) * pow(beam, 1.5);
        float thick = smoothstep(0.0, 0.07, way) * (1.0 - smoothstep(0.42, 1.0, way + (0.5 - g) * 0.7));
        heat = floor(clamp(heat, 0.0, 1.0) * 7.0 + order * 0.9) / 7.0;
        thick = smoothstep(0.0, 0.55, thick) > order * 0.92 + 0.04 ? 0.96 : 0.0;
        light += left * thick * fire(heat);
        left *= 1.0 - thick;
        if (left < 0.06) break;
      }
    }
    // A glow hangs around the disc.
    float q = length(next);
    haze += dt * exp(-abs(after) * 1.5) * smoothstep(OUTER * 1.25, INNER, q) * smoothstep(1.5, 2.8, q);
    height = after;
    p = next;
  }

  vec4 back;
  if (fell) {
    back = vec4(0.0, 0.0, 0.0, 1.0);
  } else {
    // What is behind, where the light came from: by whole pixels, less and less far out.
    vec2 bent = (p.xy - from) * smoothstep(REACH, REACH * 0.45, length(from));
    vec2 to = at + floor(bent * unit + 0.5);
    // Past an edge, the picture goes on as in a mirror.
    to = size - abs(mod(to, size * 2.0) - size);
    back = seen(clamp(to, vec2(0.01), size - 0.01));
  }
  vec4 c = vec4(light + left * back.rgb * back.a, 1.0 - left * (1.0 - back.a));
  float shine = fell ? 0.0 : floor(max(min(haze * 0.13, 0.62) * 6.0 - 0.35, 0.0) + order) / 6.0 * 0.5 * left;
  c.rgb = c.rgb * (1.0 - shine * 0.5) + mix(cool.rgb, hot.rgb, shine) * shine;
  c.a = max(c.a, shine);
  return c.a > 0.0 ? vec4(min(c.rgb / c.a, 1.0), c.a) : vec4(0.0);
}
