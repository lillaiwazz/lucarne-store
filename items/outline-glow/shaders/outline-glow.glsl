// A pulsing outline around the art: screen.sprite(s, shader('outline-glow')). It is drawn in the
// frame's empty pixels next to the art, so the art needs a pixel of room around it.
uniform vec4 color = vec4(1.0, 0.85, 0.25, 1.0);
uniform float speed = 4.0;
uniform bool corners = false;

vec4 draw(vec2 at) {
  vec4 c = picture(at);
  if (c.a > 0.0) return c;
  float near = picture(at + vec2(1.0, 0.0)).a + picture(at - vec2(1.0, 0.0)).a
    + picture(at + vec2(0.0, 1.0)).a + picture(at - vec2(0.0, 1.0)).a;
  if (corners) near += picture(at + vec2(1.0, 1.0)).a + picture(at - vec2(1.0, 1.0)).a
    + picture(at + vec2(1.0, -1.0)).a + picture(at - vec2(1.0, -1.0)).a;
  if (near == 0.0) return c;
  float pulse = 0.55 + 0.45 * sin(time * speed);
  // A step in brightness, never a blend, so it stays pixel art.
  return pulse > 0.5 ? color : vec4(mix(color.rgb, vec3(1.0), 0.5), color.a);
}
