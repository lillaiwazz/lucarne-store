// Any sprite as a solid thing: each of its pixels becomes a block `depth` pixels deep, and the whole
// turns in the light, seen a little from above:
//   screen.sprite(sprite('royal-crown'), shader('voxel-spin'))
// A coin that only rocks, a sword held still, a thicker one with golden sides:
//   screen.sprite(s, shader('voxel-spin').with({ speed: 0, sway: 0.5 }))
//   screen.sprite(s, shader('voxel-spin').with({ speed: 0, angle: 0.6 }))
//   screen.sprite(s, shader('voxel-spin').with({ depth: 6, side: '#f0a828' }))
// It is drawn inside the sprite's frame only: leave a few empty pixels around the art.

// How deep the blocks are, in game pixels.
uniform float depth = 5.0;
// Turns a second (negative: the other way; 0: none), and how far it rocks instead, in radians.
uniform float speed = 0.35;
uniform float sway = 0.0;
// Where it starts, in radians, and how far it leans toward the eye.
uniform float angle = 0.0;
uniform float tilt = 0.28;
// How much light slides over it as it turns, 0 to 1.
uniform float glint = 1.0;
// The color of its sides; see-through, they have those of the art.
uniform vec4 side = vec4(0.0);
// In the game's own pixels, rather than the display's.
uniform bool chunky = false;

vec4 block(vec2 cell) {
  return picture(cell + 0.5);
}

vec4 draw(vec2 at) {
  vec2 pixel = chunky ? floor(at) + 0.5 : at;
  float a = angle + time * speed * 6.2831853 + sin(time * 2.4) * sway;
  float ca = cos(a), sa = sin(a), ct = cos(tilt), st = sin(tilt);

  // The eye is some way off, so what is near looks larger; the thing stands still and the eye turns.
  float far = max(size.x, size.y) * 2.6;
  vec3 eye = vec3(0.0, 0.0, -far);
  vec3 ray = normalize(vec3(pixel - size * 0.5, 0.0) - eye);
  eye = vec3(eye.x, eye.y * ct + eye.z * st, -eye.y * st + eye.z * ct);
  ray = vec3(ray.x, ray.y * ct + ray.z * st, -ray.y * st + ray.z * ct);
  eye = vec3(eye.x * ca + eye.z * sa, eye.y, -eye.x * sa + eye.z * ca);
  ray = vec3(ray.x * ca + ray.z * sa, ray.y, -ray.x * sa + ray.z * ca);
  ray += vec3(equal(ray, vec3(0.0))) * 1e-5;

  // Where the ray goes into the slab of blocks, and where it comes out.
  vec3 hull = vec3(size * 0.5, depth * 0.5);
  vec3 one = (-hull * sign(ray) - eye) / ray;
  vec3 two = (hull * sign(ray) - eye) / ray;
  float enter = max(one.x, max(one.y, one.z));
  float leave = min(two.x, min(two.y, two.z));
  if (enter >= leave) return vec4(0.0);
  vec3 face = enter == one.z ? vec3(0.0, 0.0, -sign(ray.z)) : enter == one.x ? vec3(-sign(ray.x), 0.0, 0.0) : vec3(0.0, -sign(ray.y), 0.0);

  // From block to block, until one is there.
  vec2 start = (eye + ray * (enter + 1e-3)).xy + size * 0.5;
  vec2 cell = clamp(floor(start), vec2(0.0), size - 1.0);
  vec2 stride = sign(ray.xy);
  vec2 next = (cell + max(stride, 0.0) - size * 0.5 - eye.xy) / ray.xy;
  vec2 each = abs(1.0 / ray.xy);
  float t = enter;
  vec4 c = vec4(0.0);
  for (int i = 0; i < 256; i++) {
    c = block(cell);
    if (c.a > 0.5) break;
    if (next.x < next.y) {
      t = next.x;
      next.x += each.x;
      cell.x += stride.x;
      face = vec3(-stride.x, 0.0, 0.0);
    } else {
      t = next.y;
      next.y += each.y;
      cell.y += stride.y;
      face = vec3(0.0, -stride.y, 0.0);
    }
    if (t >= leave) return vec4(0.0);
  }
  if (c.a <= 0.5) return vec4(0.0);

  // The light stays where it is while the thing turns: the face, back in the eye's space.
  vec3 n = vec3(face.x * ca - face.z * sa, face.y, face.x * sa + face.z * ca);
  n = vec3(n.x, n.y * ct - n.z * st, n.y * st + n.z * ct);
  float lit = max(dot(n, normalize(vec3(-0.55, -0.75, -0.85))), 0.0);
  bool front = face.z != 0.0;
  vec3 color = c.rgb;
  if (!front) {
    // A line drawn around the art would make every side dark: they take the color just inside it.
    vec4 inner = block(cell - face.xy * 2.0);
    if (inner.a > 0.5) color = mix(color, inner.rgb, 0.8);
    color = mix(color, side.rgb, side.a);
  }
  color *= 0.58 + 0.60 * lit;
  // The light that slides across it, in a wide band and a thin one.
  vec3 hit = eye + ray * t;
  if (front) {
    float turned = n.x * 1.9 + 0.35;
    float across = (hit.x * sign(-face.z) + hit.y * 0.55) / max(size.x, size.y);
    float band = abs(across - turned);
    float shine = band < 0.10 ? 0.42 : band > 0.14 && band < 0.17 ? 0.28 : 0.0;
    color += (color * 0.6 + 0.4) * shine * glint;
  } else {
    color += color * pow(lit, 6.0) * 0.7 * glint;
  }
  return vec4(min(color, 1.0), 1.0);
}
