// A hit: the art flashes white, then blinks red and fades back, over `seconds` after `since`:
//   screen.sprite(s, shader('hit-flash').with({ since: this.hitAt }))   // hitAt = time.ms / 1000
// Left at its default, it plays every second and a half, to see it.
uniform float since = -1.0;
uniform float seconds = 0.4;
uniform vec4 flash = vec4(1.0, 1.0, 1.0, 1.0);
uniform vec4 tint = vec4(1.0, 0.25, 0.2, 1.0);

vec4 draw(vec2 at) {
  vec4 c = picture(at);
  if (c.a <= 0.0) return c;
  float t = since < 0.0 ? mod(time, 1.5) : time - since;
  if (t < 0.0 || t >= seconds) return c;
  float k = t / seconds;
  // white for the first quarter, then the tint blinking on and off as it fades
  if (k < 0.25) return vec4(flash.rgb, c.a);
  float on = fract(k * 4.0) < 0.5 ? 1.0 : 0.0;
  return vec4(mix(c.rgb, tint.rgb, (1.0 - k) * on * 0.8), c.a);
}
