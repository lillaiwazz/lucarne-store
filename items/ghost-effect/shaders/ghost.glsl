// The best run's ghost: what is drawn, washed toward a pale blue and see-through.
uniform float fade = 1.0;

vec4 draw(vec2 at) {
  vec4 c = picture(at);
  return vec4(mix(c.rgb, vec3(0.55, 0.85, 1.0), 0.5), c.a * 0.6 * fade);
}
