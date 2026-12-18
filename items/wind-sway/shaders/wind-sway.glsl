// Plants and trees in the wind: the art leans, more at its top, its foot still, in whole pixels.
// Give each plant its own phase, so that they do not sway as one:
//   screen.sprite(s, shader('wind-sway').with({ phase: this.x * 0.1 }))
// The art moves inside its frame: leave empty columns at its sides for the lean.
uniform float strength = 2.0;
uniform float speed = 1.6;
uniform float phase = 0.0;
uniform float gusts = 0.5;

vec4 draw(vec2 at) {
  float h = 1.0 - at.y / size.y;      // 0 at the foot, 1 at the top
  float wind = sin(time * speed + phase) + gusts * sin(time * speed * 2.7 + phase * 1.3);
  float shift = floor(wind * strength * h * h + 0.5);
  return picture(vec2(at.x - shift, at.y));
}
