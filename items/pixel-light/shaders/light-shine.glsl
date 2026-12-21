// Pixel light, two lights added to the light before: each falls off towards its reach, and
// is cut by the walls between it and the pixel, with soft edges. A wall pixel looks through
// its own wall first (up to 8 pixels), so the face of a wall turned to a light catches it.
// The light is kept at half (a pixel can be lit twice over).
uniform sampler2D before;
uniform sampler2D field;
uniform sampler2D solid;
uniform vec4 colorA;
uniform vec4 colorB;
uniform vec2 placeA;
uniform vec2 placeB;
uniform float reachA;
uniform float reachB;
uniform float softness = 6.0;

vec2 wallNear(vec2 q) {
  vec4 c = picture(field, q);
  if (c.b > 0.5 || q.x < 0.0 || q.y < 0.0 || q.x >= size.x || q.y >= size.y) return vec2(1e5);
  float high = floor(c.b * 255.0 + 0.5);
  return floor(c.rg * 255.0 + 0.5) + vec2(mod(high, 8.0), floor(high / 8.0)) * 256.0 + 0.5;
}

bool blocks(vec2 q) {
  return picture(solid, q).a > 0.5;
}

/** How much of a light at `to` reaches `from`: 0 in a wall's shadow, 1 in the open. */
float open(vec2 from, vec2 to) {
  vec2 d = to - from;
  float far = length(d);
  if (far < 1.0) return 1.0;
  vec2 dir = d / far;
  float t = 0.0;
  float seen = 1.0;
  // A wall pixel looks through its own wall first: the face turned to the light catches it.
  if (blocks(from)) {
    for (int i = 0; i < 17; i++) {
      t += 1.0;
      if (t >= far - 1.0) return 1.0 - t / 28.0;
      if (i == 16) return 0.0;
      if (!blocks(from + dir * t)) break;
    }
    seen = 1.0 - t / 28.0;
  }
  // A light inside something that blocks (a lantern in its bearer's hand) shines out of it.
  bool inside = blocks(to);
  // Out of its own wall, a pixel takes no soft edge from it.
  float outside = t + 2.0;
  float result = 1.0;
  for (int i = 0; i < 64; i++) {
    if (t >= far - 3.0) break;
    vec2 q = from + dir * t;
    float h = length(wallNear(q) - q) - 0.75;
    if (h <= 0.0) {
      // Within reach of the light's holder, its gaps (between legs, under an arm) let it out.
      if (inside && far - t < 10.0) break;
      if (!inside) return 0.0;
      for (int j = 0; j < 48; j++) {
        t += 1.0;
        if (t >= far || far - t < 10.0) return seen * smoothstep(0.0, 1.0, result);
        if (!blocks(from + dir * t)) return 0.0;
      }
      return 0.0;
    }
    // Near a light inside something, that something casts no soft edge either.
    if (t > outside && !(inside && t > far - 10.0)) result = min(result, softness * h / max(t, 1.0));
    t += max(h, 0.75);
  }
  return seen * smoothstep(0.0, 1.0, result);
}

vec3 shine(vec2 p, vec4 color, vec2 place, float reach) {
  if (reach <= 0.0) return vec3(0.0);
  float far = length(place - p);
  if (far >= reach) return vec3(0.0);
  float fall = 1.0 - far / reach;
  return color.rgb * fall * fall * 1.25 * open(p, place);
}

vec4 draw(vec2 at) {
  vec2 p = floor(at) + 0.5;
  vec3 c = picture(before, at).rgb;
  c += 0.5 * (shine(p, colorA, placeA, reachA) + shine(p, colorB, placeB, reachB));
  return vec4(c, 1.0);
}
