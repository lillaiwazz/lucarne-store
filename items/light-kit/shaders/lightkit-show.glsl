// Light kit, on the screen: the art times the light, in bands with a dither between them, the
// bright pixels of what shines drawn at full strength, and a little haze in the air. With the
// bounce, it adds to the light; with the walls' field, the ground darkens where it meets them.
uniform sampler2D world;
uniform sampler2D light;
uniform sampler2D bounce;
uniform sampler2D glow;
uniform sampler2D field;
uniform sampler2D solid;
uniform vec2 shift;
uniform vec4 ambient = vec4(0.11, 0.13, 0.21, 1.0);
uniform bool bounced = false;
uniform bool corners = false;
uniform float bands = 6.0;
uniform float haze = 0.12;
uniform float dark = 0.45;

float bayer(vec2 p) {
  vec2 q = mod(floor(p), 4.0);
  int i = int(q.x) + int(q.y) * 4;
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(m[i]) + 0.5) / 16.0;
}

vec2 wallNear(vec2 q) {
  vec4 c = picture(field, q);
  if (c.b > 0.5) return vec2(1e5);
  float high = floor(c.b * 255.0 + 0.5);
  return floor(c.rg * 255.0 + 0.5) + vec2(mod(high, 8.0), floor(high / 8.0)) * 256.0 + 0.5;
}

vec4 draw(vec2 at) {
  vec2 p = at + shift;
  vec4 c = picture(world, p);
  vec3 shone = picture(light, p).rgb * 2.0;
  vec3 around = ambient.rgb;
  // Where the floor meets a wall, less light gets in: the corner darkens.
  vec4 s = picture(solid, p);
  if (corners && s.b < 0.5 && s.g == 0.0) {
    vec2 q = floor(p) + 0.5;
    float near = length(wallNear(q) - q);
    float k = mix(1.0 - dark, 1.0, smoothstep(0.5, 9.0, near));
    around *= k;
    shone *= mix(1.0, k, 0.5);
  }
  vec3 lit = around + shone;
  if (bounced) lit += picture(bounce, p).rgb * 2.0;
  lit = floor(lit * bands + bayer(p) - 0.25) / bands;
  vec3 color = c.rgb * max(lit, around) + shone * shone * haze;
  vec4 g = picture(glow, p);
  float bright = smoothstep(0.45, 0.8, max(g.r, max(g.g, g.b))) * g.a;
  color = mix(color, g.rgb, bright);
  return vec4(color, 1.0);
}
