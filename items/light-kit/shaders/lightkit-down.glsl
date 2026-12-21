// Light kit, the first half of what stands (see lightkit-stand): for each pixel of a thing that
// blocks, how far down its column goes on (red, in pixels / 255); blue 1 where something stands.
uniform sampler2D standing;

bool stands(vec2 q) {
  return q.y >= 0.0 && q.y < size.y && picture(standing, q).a > 0.5;
}

vec4 draw(vec2 at) {
  if (!stands(at)) return vec4(0.0, 0.0, 0.0, 1.0);
  float down = 0.0;
  for (int i = 1; i <= 160; i++) {
    if (!stands(at + vec2(0.0, float(i)))) break;
    down += 1.0;
  }
  return vec4(down / 255.0, 0.0, 1.0, 1.0);
}
