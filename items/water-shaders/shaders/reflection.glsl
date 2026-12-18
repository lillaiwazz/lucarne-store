// A reflection in water of what stands on it: the sprite given as `art`, upside down, rippling,
// tinted, and fading with depth. Draw it as a rectangle the size of its frame, its top at the
// sprite's feet (its frame's top left, moved down by the frame's height, when the origin is at the feet):
//   screen.rect(left, feet, width, height, shader('reflection').with({ art: this.body.sprite }))
uniform sampler2D art;
uniform vec4 tint = vec4(0.2, 0.45, 0.75, 1.0);
uniform float strength = 0.6;

vec4 draw(vec2 at) {
  float wave = floor(sin(floor(at.y) * 0.9 - time * 5.0) * 0.8 + 0.5);
  vec4 c = picture(art, vec2(at.x + wave, size.y - at.y));
  if (c.a <= 0.0) return vec4(0.0);
  float fade = 1.0 - at.y / size.y;
  // deeper down, every other row is gone, as the water breaks it up
  if (fade < 0.5 && mod(floor(at.y), 2.0) == 1.0) return vec4(0.0);
  return vec4(mix(c.rgb, tint.rgb, 0.5), c.a * strength * fade);
}
