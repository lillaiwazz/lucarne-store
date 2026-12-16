// A test item of the store: the art sways in a wave, row by row: screen.sprite(flag, shader('test-ripple')).
uniform float speed = 3.0;
uniform float height = 1.5;

vec4 draw(vec2 at) {
  float shift = floor(sin(time * speed + at.y * 0.6) * height + 0.5);
  return picture(vec2(at.x - shift, at.y));
}
