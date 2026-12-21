// Light kit, one light added to the light before. It falls off towards its reach, within its
// spread when it is a spotlight; slopes turned to it catch more of it and slopes turned away
// less, a normal map's catching a glint. With shadows, what stands between it and a pixel cuts
// it, with soft edges, unless the light passes over it: a high lamp throws short shadows, a
// lantern held low long ones. A pixel of something standing is lit from the ground under it,
// that high up; a wall pixel looks through its own wall first, so its face turned to a light
// catches it, fading the deeper it goes. The light is kept at half (a pixel can be lit twice over).
uniform sampler2D before;
uniform sampler2D field;
uniform sampler2D solid;
uniform sampler2D surface;
uniform vec4 color;
uniform vec2 place;
uniform float height;
uniform float reach;
uniform float aim;
uniform float spread = 3.1415927;
uniform bool shadows = true;
/** How big a light is, in pixels from its middle: the bigger, the softer its shadows' edges. */
uniform float radius = 4.0;
/** How deep a wall's face takes light, in pixels: two tiles' worth fades to dim. */
uniform float depth = 56.0;

vec2 wallNear(vec2 q) {
  vec4 c = picture(field, q);
  if (c.b > 0.5 || q.x < 0.0 || q.y < 0.0 || q.x >= size.x || q.y >= size.y) return vec2(1e5);
  float high = floor(c.b * 255.0 + 0.5);
  return floor(c.rg * 255.0 + 0.5) + vec2(mod(high, 8.0), floor(high / 8.0)) * 256.0 + 0.5;
}

bool blocks(vec2 q) {
  return picture(solid, q).b > 0.5;
}

/** How high what blocks at q is, in pixels. */
float tall(vec2 q) {
  return picture(solid, q).r * 255.0;
}

/** How much of a light at `to`, `high` up, reaches `from`, `low` up: 0 in a shadow, 1 in the open. */
float open(vec2 from, vec2 to, float low, float high) {
  vec2 d = to - from;
  float far = length(d);
  if (far < 1.0) return 1.0;
  vec2 dir = d / far;
  float t = 0.0;
  float seen = 1.0;
  // A pixel in what blocks looks through it first: the face turned to the light catches it.
  if (blocks(from)) {
    for (int i = 0; i < 37; i++) {
      t += 1.0;
      if (t >= far - 1.0) return 1.0 - t / depth;
      if (i == 36) return 0.0;
      if (!blocks(from + dir * t)) break;
    }
    seen = 1.0 - t / depth;
  }
  // A light inside something that blocks (a lantern in its bearer's hand) shines out of it.
  bool inside = blocks(to);
  // Out of its own wall, a pixel takes no soft edge from it.
  float outside = t + 2.0;
  float result = 1.0;
  for (int i = 0; i < 80; i++) {
    if (t >= far - 3.0) break;
    vec2 q = from + dir * t;
    vec2 near = wallNear(q);
    float h = length(near - q) - 0.75;
    // How high the way to the light is here.
    float up = mix(low, high, t / far);
    if (h <= 0.0) {
      // The light passes over what is lower than its way.
      if (tall(near) < up) {
        t += 1.0;
        continue;
      }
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
    // The edge is soft as far from what casts it as the light is wide: sharp where a shadow
    // starts, softer the farther it goes. Near a light inside something, that something casts
    // no soft edge, nor does what the light passes over.
    if (t > outside && !(inside && t > far - 10.0) && tall(near) >= up) result = min(result, h * far / (max(t, 1.0) * radius));
    t += max(h, 0.75);
  }
  return seen * smoothstep(0.0, 1.0, result);
}

vec4 draw(vec2 at) {
  vec2 p = floor(at) + 0.5;
  vec3 c = picture(before, at).rgb;
  // A pixel of something standing is lit as the ground under it, that high up.
  float lift = picture(solid, p).g * 255.0;
  vec2 ground = p + vec2(0.0, lift);
  vec2 d = place - ground;
  float far = length(d);
  if (reach <= 0.0 || far >= reach) return vec4(c, 1.0);
  float fall = 1.0 - far / reach;
  fall = fall * fall * 1.25;
  // A spotlight: only within its spread of its aim, with a soft edge, and a little all around it.
  if (spread < 3.14159) {
    float off = abs(mod(atan(-d.y, -d.x) - aim + 3.1415927, 6.2831853) - 3.1415927);
    float cone = 1.0 - smoothstep(spread - 0.1, spread + 0.12, off);
    fall *= max(cone, 1.0 - smoothstep(4.0, 16.0, far));
    if (fall <= 0.0) return vec4(c, 1.0);
  }
  // The slope: flat is as lit as the floor, a slope turned to the light up to nearly twice; a
  // normal map's slopes count more than those read from the art's shading.
  vec4 s = picture(surface, p);
  vec2 slope = s.rg * 2.0 - 1.0;
  vec3 n = vec3(slope, sqrt(max(1.0 - dot(slope, slope), 0.0)));
  vec3 l = normalize(vec3(d, max(height - lift, 4.0)));
  float relief = clamp(1.0 + (dot(n, l) - l.z) * mix(0.9, 2.0, s.b), 0.0, 1.8);
  float glint = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 24.0) * s.b * 1.4;
  float seen = shadows ? open(ground, place, lift, height) : 1.0;
  c += 0.5 * color.rgb * fall * seen * (relief + glint);
  return vec4(c, 1.0);
}
