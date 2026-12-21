// Pixel light, one round of the jump flood: of the places its neighbors `step` pixels away
// hold, each pixel keeps the nearest wall. From half the screen down to 1, a pixel ends up
// knowing its nearest wall in about ten rounds.
uniform sampler2D seeds;
uniform float step = 1.0;

vec2 placeIn(vec4 c) {
  if (c.b > 0.5) return vec2(-1e5);
  float high = floor(c.b * 255.0 + 0.5);
  return floor(c.rg * 255.0 + 0.5) + vec2(mod(high, 8.0), floor(high / 8.0)) * 256.0;
}

vec4 draw(vec2 at) {
  vec2 p = floor(at);
  vec4 best = vec4(1.0);
  float near = 1e9;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 q = p + vec2(i, j) * step + 0.5;
      if (q.x < 0.0 || q.y < 0.0 || q.x >= size.x || q.y >= size.y) continue;
      vec4 c = picture(seeds, q);
      vec2 w = placeIn(c);
      float d = dot(w - p, w - p);
      if (c.b <= 0.5 && d < near) {
        near = d;
        best = c;
      }
    }
  }
  return best;
}
