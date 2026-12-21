// Light kit, each pixel's slope: a normal map's where one was drawn (a see-through pixel at
// 254 of 255), else from the art's own shading, its bright pixels standing out. Kept as the
// slope to the east and to the south in red and green, and in blue how much it shines: a
// normal map's pixels catch a glint.
uniform sampler2D drawn;
uniform sampler2D world;
uniform float bumps = 1.0;

float bright(vec2 q) {
  return dot(picture(world, q).rgb, vec3(0.3, 0.59, 0.11));
}

vec4 draw(vec2 at) {
  vec4 d = picture(drawn, at);
  if (d.a > 0.99 && d.a < 0.999) {
    // Green is the slope to the north in a normal map, the screen's y goes south.
    vec2 n = vec2(d.r * 2.0 - 1.0, 1.0 - d.g * 2.0);
    return vec4(n * 0.5 + 0.5, 1.0, 1.0);
  }
  float gx = bright(at + vec2(1, -1)) + 2.0 * bright(at + vec2(1, 0)) + bright(at + vec2(1, 1))
    - bright(at + vec2(-1, -1)) - 2.0 * bright(at + vec2(-1, 0)) - bright(at + vec2(-1, 1));
  float gy = bright(at + vec2(-1, 1)) + 2.0 * bright(at + vec2(0, 1)) + bright(at + vec2(1, 1))
    - bright(at + vec2(-1, -1)) - 2.0 * bright(at + vec2(0, -1)) - bright(at + vec2(1, -1));
  vec3 n = normalize(vec3(-gx * bumps, -gy * bumps, 1.0));
  return vec4(n.xy * 0.5 + 0.5, 0.0, 1.0);
}
