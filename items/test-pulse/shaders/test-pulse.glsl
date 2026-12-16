// A test item of the store, sent from the editor's submit: the art brightens and dims: screen.sprite(flag, shader('test-pulse')).
uniform float speed = 2.0;

vec4 draw(vec2 at) {
  vec4 color = picture(at);
  return vec4(color.rgb * (0.8 + 0.2 * sin(time * speed)), color.a);
}
