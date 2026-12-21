// Light kit, a sprite's normal map as drawLit draws it, under its art: at 254 of 255 opacity,
// which the targets keeping only see-through pixels get and the art then covers. Mirrored, a
// slope to the east becomes one to the west.
uniform bool mirrored = false;

vec4 draw(vec2 at) {
  vec4 n = picture(at);
  if (n.a < 0.5) return vec4(0.0);
  if (mirrored) n.r = 1.0 - n.r;
  return vec4(n.rgb, 254.0 / 255.0);
}
