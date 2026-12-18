// The art wavers as if seen through water or heat: each row slides sideways by a whole pixel or
// two, the wave running up it:
//   screen.sprite(s, shader('ripple'))
uniform float amount = 1.0;
uniform float speed = 4.0;
uniform float waves = 0.8;

vec4 draw(vec2 at) {
  float shift = floor(sin(floor(at.y) * waves + time * speed) * amount + 0.5);
  return picture(vec2(at.x - shift, at.y));
}
