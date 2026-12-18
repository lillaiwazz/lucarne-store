// Water filling a rectangle: two blues in slow moving bands, and glints that come and go, in
// whole pixels to sit with the art:
//   screen.rect(x, y, w, h, shader('water'))
uniform vec4 deep = vec4(0.13, 0.31, 0.55, 1.0);
uniform vec4 shallow = vec4(0.2, 0.47, 0.72, 1.0);
uniform vec4 glint = vec4(0.78, 0.92, 1.0, 1.0);
uniform float speed = 1.0;

vec4 draw(vec2 at) {
  vec2 p = floor(at);
  float t = time * speed;
  float w = sin(p.x * 0.35 + t * 1.3 + sin(p.y * 0.5 + t) * 1.5) + sin(p.y * 0.9 - t * 0.7);
  vec4 c = w > 0.6 ? shallow : deep;
  // glints: two pixels wide, here and there on the light bands, each lasting a moment
  vec2 cell = vec2(floor(p.x / 2.0), p.y);
  float g = fract(sin(dot(cell, vec2(12.9898, 78.233)) + floor(t * 2.0) * 3.7) * 43758.5453);
  return g > 0.985 && w > 0.6 ? glint : c;
}
