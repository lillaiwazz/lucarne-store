// Light kit, what stands in the light's way. A wall's tiles block it whole, as high as can be.
// A thing that blocks stands upright on the ground, its foot the lowest of its columns nearby
// (a lamp's head overhangs its post, and stands on the post's foot): only its foot blocks, as
// high as the thing is drawn, and every pixel of it is lit from the ground under it, that far
// up. Kept as: red, how high what blocks here is (1 for a wall); green, how far above the
// ground this pixel is; blue, 1 where light is blocked.
uniform sampler2D walls;
/** How far down each column of a thing goes on, from lightkit-down. */
uniform sampler2D down;
/** How deep a thing's foot is, in pixels: what of it blocks. */
uniform float foot = 5.0;
/** How far to each side a thing's foot is looked for, in pixels. */
uniform float wide = 7.0;

vec4 draw(vec2 at) {
  if (picture(walls, at).a > 0.5) return vec4(1.0, 0.0, 1.0, 1.0);
  vec4 here = picture(down, at);
  if (here.b < 0.5) return vec4(0.0, 0.0, 0.0, 1.0);
  // The ground under this pixel: the lowest a column of its thing goes, nearby on this row.
  float low = here.r * 255.0;
  for (int i = -7; i <= 7; i++) {
    vec2 q = at + vec2(float(i), 0.0);
    if (abs(float(i)) > wide || q.x < 0.0 || q.x >= size.x) continue;
    vec4 c = picture(down, q);
    if (c.b > 0.5) low = max(low, c.r * 255.0);
  }
  float lift = low;
  if (low >= foot || here.r * 255.0 < low) return vec4(0.0, lift / 255.0, 0.0, 1.0);
  // A foot: as high as its thing goes up from here.
  float up = 0.0;
  for (int i = 1; i <= 160; i++) {
    vec2 q = at - vec2(0.0, float(i));
    if (q.y < 0.0 || picture(down, q).b < 0.5) break;
    up += 1.0;
  }
  return vec4((up + low + 1.0) / 255.0, lift / 255.0, 1.0, 1.0);
}
