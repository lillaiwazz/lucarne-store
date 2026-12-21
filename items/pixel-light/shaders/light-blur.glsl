// Pixel light, a blur along one direction: the bounce is soft.
uniform sampler2D image;
uniform vec2 along;

vec4 draw(vec2 at) {
  vec3 c = vec3(0.0);
  float n = 0.0;
  for (int i = -3; i <= 3; i++) {
    vec2 q = at + along * float(i) * 1.5;
    float w = 4.0 - abs(float(i));
    if (q.x < 0.0 || q.y < 0.0 || q.x >= size.x || q.y >= size.y) continue;
    c += picture(image, q).rgb * w;
    n += w;
  }
  return vec4(c / n, 1.0);
}
