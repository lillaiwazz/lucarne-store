// Pixel light, the bounce: each pixel looks in twelve directions for the nearest wall, and
// takes back the light that wall catches, in the wall's color, less the farther it is.
uniform sampler2D light;
uniform sampler2D field;
uniform sampler2D solid;
uniform sampler2D world;
uniform float strength = 2.4;
uniform float far = 56.0;

vec2 wallNear(vec2 q) {
  vec4 c = picture(field, q);
  if (c.b > 0.5 || q.x < 0.0 || q.y < 0.0 || q.x >= size.x || q.y >= size.y) return vec2(1e5);
  float high = floor(c.b * 255.0 + 0.5);
  return floor(c.rg * 255.0 + 0.5) + vec2(mod(high, 8.0), floor(high / 8.0)) * 256.0 + 0.5;
}

vec4 draw(vec2 at) {
  vec2 p = floor(at) + 0.5;
  if (picture(solid, p).a > 0.5) return vec4(0.0, 0.0, 0.0, 1.0);
  float turn = fract(sin(dot(floor(at), vec2(12.9898, 78.233))) * 43758.5453) * 6.2831853 / 12.0;
  vec3 sum = vec3(0.0);
  for (int k = 0; k < 12; k++) {
    float a = turn + float(k) * 6.2831853 / 12.0;
    vec2 dir = vec2(cos(a), sin(a));
    float t = 1.0;
    for (int i = 0; i < 24; i++) {
      vec2 q = p + dir * t;
      float h = length(wallNear(q) - q) - 0.75;
      if (h <= 0.0) {
        vec2 front = q - dir * 1.5;
        vec3 caught = picture(light, front).rgb * 2.0;
        vec3 wall = picture(world, q + dir).rgb;
        float fall = 1.0 - t / far;
        sum += caught * wall * fall * fall;
        break;
      }
      t += max(h, 0.75);
      if (t > far) break;
    }
  }
  return vec4(sum * strength / 12.0 * 0.5, 1.0);
}
