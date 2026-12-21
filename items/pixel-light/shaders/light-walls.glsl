// Pixel light, on walls: the light a wall pixel caught, smoothed with the wall pixels around
// it (never the open floor's), so a face turned to a light is lit evenly.
uniform sampler2D light;
uniform sampler2D solid;

vec4 draw(vec2 at) {
  vec4 here = picture(light, at);
  if (picture(solid, at).a < 0.5) return here;
  vec3 sum = vec3(0.0);
  float n = 0.0;
  for (int j = -2; j <= 2; j++) {
    for (int i = -2; i <= 2; i++) {
      vec2 q = at + vec2(i, j);
      if (picture(solid, q).a < 0.5) continue;
      float w = 3.0 - max(abs(float(i)), abs(float(j)));
      sum += picture(light, q).rgb * w;
      n += w;
    }
  }
  return vec4(sum / n, 1.0);
}
