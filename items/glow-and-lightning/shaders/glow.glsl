// A soft neon glow around the art, in a few steps to stay pixel art, pulsing slowly. It glows
// into the empty pixels of the sprite's frame, so leave a margin of `radius` around the art:
//   screen.sprite(s, shader('glow').with({ color: '#ff3a9a' }))
uniform vec4 color = vec4(1.0, 0.25, 0.65, 1.0);
uniform float radius = 3.0;
uniform float pulse = 1.0;

vec4 draw(vec2 at) {
  vec4 c = picture(at);
  if (c.a > 0.0) return c;
  float best = 99.0;
  for (int j = -4; j <= 4; j++) for (int i = -4; i <= 4; i++) {
    vec2 o = vec2(float(i), float(j));
    if (length(o) > radius + 0.5) continue;
    if (picture(at + o).a > 0.0) best = min(best, length(o));
  }
  if (best > radius + 0.5) return vec4(0.0);
  float k = 1.0 - (best - 1.0) / radius;
  float p = pulse > 0.0 ? 0.8 + 0.2 * sin(time * pulse * 3.14159) : 1.0;
  float a = floor(k * p * 3.0 + 0.5) / 3.0;
  return vec4(color.rgb, color.a * a * 0.85);
}
