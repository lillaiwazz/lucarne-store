// The art burns away pixel by pixel behind a glowing edge: screen.sprite(s, shader('dissolve').with({ since })).
// `since` is when it started, in seconds (time.ms / 1000); left negative, it burns and comes back
// again and again, to see it.
uniform float since = -1.0;
uniform float seconds = 1.2;
uniform vec4 glow = vec4(1.0, 0.55, 0.15, 1.0);
uniform vec4 ember = vec4(1.0, 0.92, 0.55, 1.0);

float blob(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453);
  float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(12.9898, 78.233))) * 43758.5453);
  float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453);
  float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec4 draw(vec2 at) {
  vec4 c = picture(at);
  float t = since < 0.0 ? abs(fract(time / (seconds * 2.4)) * 2.4 - 1.2) / 1.2 : (time - since) / seconds;
  vec2 p = floor(at);
  // Coarse noise for the shape, fine noise per pixel, and a pull from the top down.
  float n = blob(p / 4.0) * 0.6 + fract(sin(dot(p, vec2(7.13, 3.71))) * 9137.31) * 0.25 + (1.0 - at.y / max(size.y, 1.0)) * 0.15;
  float edge = t * 1.15;
  if (n < edge - 0.1) return vec4(0.0);
  if (n < edge - 0.05) return c.a > 0.0 ? ember : c;
  if (n < edge) return c.a > 0.0 ? glow : c;
  return c;
}
