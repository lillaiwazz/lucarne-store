// Pixel light, the jump flood's start: a pixel that blocks light holds its own place, the
// others hold nothing (see light-jump). A place is kept in a color: x and y in 8 bits each,
// red and green, their high bits in blue (up to 2048 pixels); blue at 1.0 is nothing.
uniform sampler2D solid;

vec4 draw(vec2 at) {
  vec2 p = floor(at);
  if (picture(solid, at).a < 0.5) return vec4(1.0);
  return vec4(mod(p, 256.0) / 255.0, (floor(p.x / 256.0) + floor(p.y / 256.0) * 8.0) / 255.0, 1.0);
}
