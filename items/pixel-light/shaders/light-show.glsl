// Pixel light, on the screen: the art times the light, in bands with a dither between them,
// the bright pixels of what shines drawn at full strength, and a little haze in the air.
uniform sampler2D world;
uniform sampler2D light;
uniform sampler2D bounce;
uniform sampler2D glow;
uniform vec2 shift;
uniform vec4 ambient = vec4(0.14, 0.13, 0.23, 1.0);
uniform float bands = 6.0;
uniform float haze = 0.12;

float bayer(vec2 p) {
  vec2 q = mod(floor(p), 4.0);
  int i = int(q.x) + int(q.y) * 4;
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(m[i]) + 0.5) / 16.0;
}

vec4 draw(vec2 at) {
  vec2 p = at + shift;
  vec4 c = picture(world, p);
  vec3 shone = picture(light, p).rgb * 2.0;
  vec3 lit = ambient.rgb + shone + picture(bounce, p).rgb * 2.0;
  lit = floor(lit * bands + bayer(p) - 0.25) / bands;
  vec3 color = c.rgb * max(lit, ambient.rgb) + shone * shone * haze;
  vec4 g = picture(glow, p);
  float bright = smoothstep(0.45, 0.8, max(g.r, max(g.g, g.b))) * g.a;
  color = mix(color, g.rgb, bright);
  return vec4(color, 1.0);
}
