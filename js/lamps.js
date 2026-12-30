/* ==========================================================================
   LAMPS — the wall the records hang on, and the clips that hold them. By day
   the clips are plain black. At night they light up (css: .rec-clips); they
   leave no patches of light on the covers or on the wall.
   What reaches the cabinet, the player and the floor from all of them is a
   soft light from above (GLSL, used by js/turntable.js).
   Lengths are metres in the room: x from its middle to the right, y up from
   the floor, z off the wall.
   ========================================================================== */
(function () {
  const MOST = 16; // sleeves at most

  /* For js/turntable.js. `rows`: the lit records as one long lamp: its left end, right end, height, and how much of it is lit; `lit`: how far it is turned up */
  const GLSL = `
  uniform vec4 rows; uniform float lit;
  const vec3 WARM = vec3(1., .825, .64);
  /* its light on a surface at p that faces n */
  float beam(vec3 p, vec3 n) {
    vec2 d = vec2(rows.z - p.y, .16 - p.z); float h = inversesqrt(dot(d, d)), a = rows.x - p.x, b = rows.y - p.x, k = 1. / (h * h);
    return max(dot(n.yz, d), 0.) * max(d.x, 0.) * h * h * h * rows.w * .7854 * (b * inversesqrt(k + b * b) - a * inversesqrt(k + a * a));
  }`;

  const AT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
  const WALL = `precision highp float;
  uniform vec2 size; uniform float m, foot, top, night; // m: pixels in a metre; foot, top: heights of the lower edge, and of where the room begins
  uniform vec4 hung[${MOST}]; uniform float there[${MOST}]; // the sleeves: left, bottom, right, top; is it there
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float cloud(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
  float outside(vec2 p, vec4 r) { vec2 d = max(max(r.xy - p, p - r.zw), 0.); return length(d); }
  vec3 screen(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
  void main() {
    vec2 p = vec2((gl_FragCoord.x - size.x * .5) / m, gl_FragCoord.y / m + foot); float grain = (hash(gl_FragCoord.xy) - .5) / 255.;
    float open = 1.;
    for (int i = 0; i < ${MOST}; i++) if (there[i] > 0.) { float d = outside(p, hung[i]); open -= there[i] * (.15 * exp(-d * 80.) + .15 * exp(-d * 28.)); } // a little darker all round each sleeve
    float d = outside(p, vec4(-.86, .10, .86, .40)); open -= mix(.20, .42, night) * exp(-d * 9.) * smoothstep(.55, .1, p.y) + .13 * exp(-outside(p, vec4(-.228, .42, .228, .52)) * 22.);
    open -= .26 * smoothstep(.12, .0, p.y) * smoothstep(1.02, .72, abs(p.x)); // under the cabinet
    float wide = size.x / m * .5, plaster = (cloud(p * 210.) - .5) * .014 + (cloud(p * 34.) - .5) * .010;
    open *= 1. - .06 * smoothstep(.35, 1.05, abs(p.x) / wide) - .05 * smoothstep(.5, .0, p.y);
    vec3 day = vec3(.842, .846, .852) * open, dark = vec3(.0060, .0061, .0063) * open;
    vec3 c = screen(mix(day, dark, night) * (1. + plaster)) + grain;
    float a = smoothstep(top + .55, top - .12, p.y); // it comes up out of the page above
    gl_FragColor = vec4(clamp(c, 0., 1.) * a, a);
  }`;

  class Lamps {
    /** `canvas`: the wall behind the sleeves. `still`: nothing fades. `changed`: called when the clips got brighter or darker */
    constructor(canvas, { still = false, changed = () => {} } = {}) {
      Object.assign(this, { canvas, still, changed, dark: 0, power: false, lit: 0, wait: 0, last: 0, moving: false, rects: [], state: [], rows: new Float32Array(4) });
      this.gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "low-power" });
      if (this.gl) this.build();
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.of = null; });
      canvas.addEventListener("webglcontextrestored", () => { this.build(); this.draw(); });
      this.works = !!this.of;
    }
    build() {
      const { gl } = this, p = gl.createProgram(); this.of = null;
      for (const [type, src] of [[gl.VERTEX_SHADER, AT], [gl.FRAGMENT_SHADER, WALL]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return console.warn("lamps: " + gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
      gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.of = Object.fromEntries(["size", "m", "foot", "top", "night", "hung", "there"].map((n) => [n, gl.getUniformLocation(p, n)]));
    }
    /** `w` × `h`: the canvas on the page; `m`: pixels in a metre; `foot`, `top`: heights in the room of the lower edge, and of where the room begins; `rects`: the sleeves, `sides`: the box round those of each side, in pixels from the canvas's upper left corner */
    fit({ w, h, m, foot, top, rects, sides }) {
      Object.assign(this, { w, h, m, foot, top });
      this.rects = rects.map(({ x, y, s }) => [(x - w / 2) / m, (h - y - s) / m + foot, (x + s - w / 2) / m, (h - y) / m + foot]);
      const long = sides.reduce((t, b) => t + b.w, 0), from = Math.min(...sides.map((b) => b.x)), to = Math.max(...sides.map((b) => b.x + b.w));
      this.rows = Float32Array.of((from - w / 2) / m, (to - w / 2) / m, sides.reduce((t, b) => t + (h - b.y - b.h / 2) * b.w, 0) / long / m + foot, Math.min(1, long / (to - from)));
      rects.forEach((_, i) => { this.state[i] ||= { v: 0, to: 0, soft: 0 }; });
    }
    /** sleeve i hangs there or not, with the slightly darker wall round it; `soft`: seconds until it does */
    hang(i, on, soft = 0) { const s = this.state[i]; s.to = on ? 1 : 0; s.soft = soft; if (!soft || this.still) s.v = s.to; this.draw(); this.wake(); }
    /** day or night. By day the clips are dark at once, at night they come on a moment later */
    set night(v) { if (v !== this.dark) { this.dark = v; this.wait = 0.22; if (!v) this.turn(0); } this.draw(); this.wake(); }
    get night() { return this.dark; }
    /** someone comes into the room: from now on the clips glow at night */
    enter() { if (this.power) return; this.power = true; this.wait = 0.3; this.wake(); }
    get wants() { return this.dark && this.power ? 1 : 0; }
    turn(v) { if (this.lit !== v) { this.lit = v; this.changed(v); } }
    /** moves everything on until all is as it should be */
    wake() {
      if (this.still) { if (this.lit !== this.wants) { this.turn(this.wants); this.draw(); } return; }
      if (this.moving) return; this.moving = true; this.last = performance.now() - 16;
      const go = (now) => { const dt = Math.min(0.12, Math.max(0, now - this.last) / 1000); this.last = now; const more = this.step(dt); this.draw(); if (more) requestAnimationFrame(go); else this.moving = false; };
      requestAnimationFrame(go);
    }
    step(dt) {
      let more = false;
      for (const s of this.state) if (s.v !== s.to) { s.v = Math.max(0, Math.min(1, s.v + (s.to ? dt : -dt) / s.soft)); more = true; }
      if (this.lit !== this.wants) { more = true; if (this.wait > 0) this.wait -= dt; else this.turn(Math.min(1, this.lit + dt / 0.75)); }
      return more;
    }
    draw() {
      const { gl, of, canvas } = this; if (!this.w || !of) return;
      const k = 0.5, w = Math.ceil(this.w * k), h = Math.ceil(this.h * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.uniform2f(of.size, w, h); gl.uniform1f(of.m, this.m * k); gl.uniform1f(of.foot, this.foot); gl.uniform1f(of.top, this.top); gl.uniform1f(of.night, this.dark);
      gl.uniform4fv(of.hung, Float32Array.from({ length: MOST * 4 }, (_, i) => this.rects[i >> 2]?.[i & 3] ?? -99)); gl.uniform1fv(of.there, Float32Array.from({ length: MOST }, (_, i) => this.state[i]?.v ?? 0));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  Lamps.eased = (v) => v * v * (3 - 2 * v); // a lamp that is turned up: slowly first, slowly last
  Lamps.GLSL = GLSL;
  window.Lamps = Lamps;
})();
