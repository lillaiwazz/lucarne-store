// The art as a flickering hologram: screen.sprite(s, shader('hologram')).
uniform vec4 tint = vec4(0.35, 0.95, 1.0, 1.0);
uniform float glitch = 0.15;

float rand(float x) { return fract(sin(x * 91.345) * 47453.5453); }

vec4 draw(vec2 at) {
  float row = floor(at.y);
  float beat = floor(time * 12.0);
  // Now and then, a few rows slip sideways.
  float slip = rand(beat + row * 0.13) < glitch ? floor((rand(beat * 3.1 + row) - 0.5) * 4.0) : 0.0;
  vec4 c = picture(vec2(at.x - slip, at.y));
  if (c.a == 0.0) return c;
  float light = dot(c.rgb, vec3(0.3, 0.59, 0.11));
  vec3 col = tint.rgb * (0.45 + light * 0.9);
  // Scanlines that roll down, and a bright band passing.
  float scan = mod(row + floor(time * 8.0), 3.0) == 0.0 ? 0.55 : 1.0;
  float band = abs(mod(time * 14.0, size.y + 12.0) - 6.0 - at.y) < 1.0 ? 1.6 : 1.0;
  float flicker = rand(beat) < 0.06 ? 0.4 : 1.0;
  return vec4(min(col * scan * band, vec3(1.0)), c.a * 0.85 * flicker);
}
