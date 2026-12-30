/* ==========================================================================
   GLOBE — the ball of liquid glass on the Travel tab, drawn live in WebGL.
   The countries on the side you see are lit plates on its surface; the glass is
   frosted, so of the far side only soft, blurred shapes come through. The cities are green dots that all pulse together; a
   few that mean more sparkle like stars instead. It turns slowly by itself and can be turned by hand.
   assets/travel/globe-coasts.webp: how far every place is from the nearest
   coast (upper half) and border (lower half), worked out from Natural Earth
   (public domain); globe-countries.webp: which of the visited countries it is in.
   ========================================================================== */
(function () {
  const RAD = Math.PI / 180, PULSE = 2.8, SPARKLE = 2.6, SLOW = 7; // seconds, seconds, degrees a second
  const FILL = 0.92, IOR = 1.1; // how much of the canvas the ball fills; how strongly the glass bends
  const HEAD = `#version 300 es
  precision highp float;
  const float FILL = ${FILL.toFixed(3)}, IOR = ${IOR.toFixed(3)};`;
  const FLAT = HEAD + `in vec2 p; out vec2 at; void main() { at = p / FILL; gl_Position = vec4(p, 0., 1.); }`;
  /* the ball: once for the far side, once for what lies over it */
  const BALL = HEAD + `
  in vec2 at; out vec4 o;
  uniform sampler2D coasts, lands; uniform mat3 turn; uniform float night, back, lit, gone, litBy, px; uniform vec3 green;
  const float PI = 3.14159265;
  vec2 uv(vec3 e) { return vec2(atan(e.x, e.z) / (2. * PI) + .5, acos(clamp(e.y, -1., 1.)) / PI); }
  /** radians to the coast, more than 0 on land */
  float coast(vec2 u) { return (textureLod(coasts, vec2(u.x, clamp(u.y, .0006, .9994) * .5), 0.).r * 255. - 128.) / 127. * .032; }
  float border(vec2 u) { return textureLod(coasts, vec2(u.x, clamp(u.y, .0006, .9994) * .5 + .5), 0.).r * .016; }
  /** how much of this place belongs to country n: read by hand, because numbers of countries can't be mixed */
  float inside(vec2 u, float n) {
    if (n < .5) return 0.; vec2 t = u * vec2(2048., 1024.) - .5, f = fract(t); ivec2 i = ivec2(floor(t)); vec4 s;
    for (int k = 0; k < 4; k++) { ivec2 c = i + ivec2(k & 1, k >> 1); s[k] = step(abs(texelFetch(lands, ivec2((c.x + 2048) % 2048, clamp(c.y, 0, 1023)), 0).r * 10.2 - n), .3); }
    return smoothstep(.3, .7, mix(mix(s.x, s.y, f.x), mix(s.z, s.w, f.x), f.y));
  }
  vec4 over(vec4 a, vec4 b) { return a + b * (1. - a.a); } // both already multiplied by how solid they are
  vec4 paint(vec3 c, float a) { return vec4(c * a, a); }
  void main() {
    float r = length(at), edge = clamp((1. - r) / px + .5, 0., 1.); if (edge <= 0.) { o = vec4(0.); return; }
    vec3 n = vec3(at, sqrt(max(0., 1. - r * r))); float z = n.z; vec2 out_ = at / max(r, 1e-4);
    if (back > .5) { // through the glass to the far side
      vec3 d = refract(vec3(0., 0., -1.), n, 1. / IOR), b = n - d * 2. * dot(d, n), s = normalize(cross(b, vec3(0., 1., .01))), t = cross(b, s); float land = 0.;
      for (int i = 0; i < 24; i++) { float g = float(i), a = g * 2.39996; land += smoothstep(-.03, .03, coast(uv(normalize(b + (s * cos(a) + t * sin(a)) * .17 * sqrt((g + .5) / 24.)) * turn))); } // the frosted glass blurs it
      o = paint(mix(vec3(.40), vec3(.80), night), land / 24. * mix(.62, .50, night) * smoothstep(1., .70, r)) * edge; return;
    }
    const vec2 SUN = vec2(-.6, .8);
    vec2 u = uv(n * turn); float c = coast(u), w = px / max(z, .16) * .75, land = smoothstep(-w, w, c);
    /* the body: frosted, lit from the sunny side, deeper towards the rim */
    float rim = 1. - z, thick = pow(rim, 2.2), day = clamp(dot(n, normalize(vec3(SUN, 1.5))), 0., 1.);
    vec4 k = paint(mix(mix(vec3(.90, .93, .915), vec3(1.), day) - .13 * thick, mix(vec3(.055, .065, .06), vec3(.125, .145, .134), day) + vec3(.03, .10, .055) * thick, night), .84);
    /* light that went through the ball gathers opposite the sun */
    float glow = smoothstep(.45, 1., dot(at, -SUN)) * smoothstep(1., .90, r); k = over(paint(vec3(1.), glow * mix(.55, .16, night)), k);
    /* the countries: frosted plates with a polished edge, and the shade they throw into the glass */
    float shade = smoothstep(-.012, .018, coast(uv(normalize(n + vec3(-.016, .024, 0.)) * turn))) * (1. - land); k = over(paint(vec3(0.), shade * mix(.12, .34, night) * smoothstep(.1, .5, z)), k);
    float mine = max(inside(u, lit) * litBy, 0.), away = inside(u, gone), line = 1. - smoothstep(.0009, .0009 + w * 1.7, border(u));
    vec3 frost = mix(vec3(.60), vec3(.47), night) * (mix(.86, .62, night) + mix(.26, .58, night) * day); // the side you see is the bright one
    frost = mix(frost, mix(vec3(.55), vec3(.50), night), mine);
    frost = mix(frost, mix(vec3(1.), vec3(.075), night), line * mix(.85, .8, night));
    k = over(paint(frost, land * (1. - .8 * away) * .96), k);
    float lipW = max(.0050, px * 1.8), lip = land * smoothstep(lipW, 0., c) * (1. - away), step_ = lipW * .8; // which way the coast faces: is the land higher towards the sun or away from it?
    float face = clamp((coast(uv(normalize(n - vec3(SUN, 0.) * step_) * turn)) - coast(uv(normalize(n + vec3(SUN, 0.) * step_) * turn))) / (2. * step_), -1., 1.);
    k = over(paint(vec3(1.), lip * max(face, 0.) * mix(.95, .62, night) * smoothstep(.08, .5, z)), k); k = over(paint(vec3(0.), lip * max(-face, 0.) * mix(.24, .40, night) * smoothstep(.08, .5, z)), k);
    /* the polish: a bright line round the rim where the light grazes it, a darker one within, a window and its echo */
    float turnTo = dot(out_, SUN), gleam = pow(abs(turnTo), 2.5) * (turnTo > 0. ? 1. : .72);
    k = over(paint(mix(vec3(.06), vec3(0.), night), smoothstep(.90, .985, r) * smoothstep(1.002, .985, r) * mix(.20, .34, night) * (1. - .7 * gleam)), k);
    float ring = smoothstep(px * 2.6 + .004, 0., abs(r - (1. - px * 1.4 - .003))); k = over(paint(vec3(1.), ring * mix(mix(.35, .16, night), mix(1., .92, night), gleam)), k);
    float inner = smoothstep(.020, 0., abs(r - .958 - .010 * turnTo)) * smoothstep(.55, .98, turnTo); k = over(paint(vec3(1.), inner * mix(.75, .34, night)), k);
    vec2 q = vec2(dot(at, SUN), dot(at, vec2(SUN.y, -SUN.x))); float bow = length(q - vec2(-.12, 0.)); // a wide, bent window high on the sunny side
    float window = smoothstep(.80, .835, bow) * smoothstep(.985, .945, bow) * smoothstep(.44, .38, abs(q.y + .02)); k = over(paint(vec3(1.), window * mix(.62, .17, night) * (.55 + .45 * smoothstep(.80, .98, bow))), k);
    float echo = smoothstep(.030, .0, abs(length(q - vec2(.10, 0.)) - .945)) * smoothstep(.34, .10, abs(q.y)) * step(q.x, 0.); k = over(paint(vec3(1.), echo * mix(.8, .24, night)), k);
    o = k * edge;
  }`;
  /* the cities, each a small square lying on the ball */
  const DOT_AT = HEAD + `
  in vec2 p; in vec3 city; in vec2 kind; out vec2 at; flat out float shines, see; out float w;
  uniform mat3 turn; uniform float size, px, stars; // stars: the ones that sparkle are drawn, after all others and over them
  void main() {
    vec3 q = turn * city, up = normalize(turn[1] - q * dot(turn[1], q)), side = cross(up, q); float s = kind.y;
    at = p * 3.6; shines = kind.x; vec3 c = q + (side * at.x + up * at.y) * size * s; see = smoothstep(.02, .16, q.z);
    gl_Position = see > 0. && (kind.x > .5) == (stars > .5) ? vec4(c.xy * FILL, 0., 1.) : vec4(2., 2., 0., 1.); w = px / (size * s);
  }`;
  const DOT = HEAD + `
  in vec2 at; flat in float shines, see; in float w; out vec4 o; uniform vec3 green; uniform float beat, glint; // how far the pulse and the sparkle are; less than 0: neither moves
  float star(vec2 q, float far) { q = sqrt(abs(q) / far); return smoothstep(1.08, .70, q.x + q.y); } // four fine points that reach that far
  float flash(float t, float at, float wide) { t = (t - at) / wide; return exp(-t * t); }
  void main() {
    float d = length(at) - 1., f = max(fwidth(d), w * .6), solid = 1. - smoothstep(-f * .5, f * .5, d);
    float k = min(beat / .7, 1.), grow = 1. + 1.5 * (1. - (1. - k) * (1. - k));
    float ring = beat < 0. || shines > .5 ? 0. : (1. - smoothstep(-f * .5, f * .5, length(at) - grow)) * .55 * (1. - k) * (1. - k);
    vec4 c = vec4(green, 1.) * ring; c = mix(c, vec4(green, 1.), solid);
    if (shines > .5 && glint >= 0.) { // light flashes out of it, strongly and then once more a little; the next one does so in between
      float t = fract(glint + (shines - 1.) * .5), much = flash(t, .22, .075) + .6 * flash(t, .52, .055);
      float points = max(star(at, 1. + 2.6 * much), .8 * star(mat2(.7071, .7071, -.7071, .7071) * at, .7 + 1.1 * much)), core = exp(-dot(at, at) * .8), r2 = dot(at, at);
      c = mix(c, vec4(mix(green, vec3(1.), .6), 1.), .34 * much * exp(-r2 * .30)); // a soft shine round it
      c = mix(c, vec4(1.), clamp(much * max(points, core), 0., 1.));
    }
    o = c * see;
  }`;
  const mul = (a, b) => [0, 1, 2].flatMap((c) => [0, 1, 2].map((r) => a[r] * b[c * 3] + a[r + 3] * b[c * 3 + 1] + a[r + 6] * b[c * 3 + 2])); // column by column
  const ball = (lat, lon) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
  const load = (src) => { const im = new Image(); im.src = src; return im.decode().then(() => im); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), near = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

  class Globe {
    /** `cities`: { lat, lon, of, shines }. `lands`: the ids of the countries, numbered as in the picture. `still`: it only turns by hand and nothing pulses */
    constructor(canvas, { cities, lands, still = false, onframe = () => {} }) {
      Object.assign(this, { canvas, cities, lands, still, onframe, lon: -92, lat: 24, speed: SLOW, vx: 0, vy: 0, held: false, rest: false, night: 0, on: false, seen: false, ready: false, lit: null, litBy: 0, gone: null });
      this.where = cities.map((c) => ball(c.lat, c.lon));
      if (!canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true })) return;
      this.works = true;
      Promise.all([load("assets/travel/globe-coasts.webp"), load("assets/travel/globe-countries.webp")]).then((pics) => {
        this.pics = pics; const c = document.createElement("canvas"); c.width = pics[1].naturalWidth; c.height = pics[1].naturalHeight; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(pics[1], 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data; this.map = { w: c.width, h: c.height, of: Uint8Array.from({ length: c.width * c.height }, (_, i) => Math.round(d[i * 4] / 25)) };
        this.build(); this.start();
      }).catch((e) => console.warn("globe: " + e.message));
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.ready = false; });
      canvas.addEventListener("webglcontextrestored", () => { this.build(); this.start(); });
      new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.wake(); }).observe(canvas);
      new ResizeObserver(() => { this.sized = 0; this.draw(); }).observe(canvas);
    }
    start() { this.ready = true; this.draw(); this.canvas.classList.add("ready"); this.wake(); }
    program(vs, fs) {
      const gl = this.gl, p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const at = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(p, i); at[u.name] = gl.getUniformLocation(p, u.name); }
      return { p, at };
    }
    build() {
      const gl = (this.gl = this.canvas.getContext("webgl2"));
      this.ball = this.program(FLAT, BALL); this.dots = this.program(DOT_AT, DOT);
      const put = (vao, prog, name, data, size, each, step = 0, off = 0) => { const a = gl.getAttribLocation(prog.p, name); if (data) { gl.bindBuffer(gl.ARRAY_BUFFER, data.buf || (data.buf = gl.createBuffer())); if (data.v) gl.bufferData(gl.ARRAY_BUFFER, data.v, gl.DYNAMIC_DRAW); } gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, size, gl.FLOAT, false, step, off); gl.vertexAttribDivisor(a, each); };
      this.sheet = gl.createVertexArray(); gl.bindVertexArray(this.sheet); put(0, this.ball, "p", { v: new Float32Array([-1, -1, 3, -1, -1, 3]) }, 2, 0);
      this.marks = gl.createVertexArray(); gl.bindVertexArray(this.marks); put(0, this.dots, "p", { v: new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]) }, 2, 0);
      this.spots = { v: new Float32Array(this.cities.length * 5) }; put(0, this.dots, "city", this.spots, 3, 1, 20, 0); put(0, this.dots, "kind", { buf: this.spots.buf }, 2, 1, 20, 12);
      this.pics.forEach((pic, i) => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, pic);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, i ? gl.NEAREST : gl.LINEAR);
      });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.sized = 0;
    }
    /** a new size: the dots keep theirs on the screen, and those that would cover each other move apart until they only touch */
    size(D) {
      this.sized = D; this.dot = clamp(D * 0.0056, 2.7, 4.6) / (D / 2); // half a dot, in radii of the ball
      const at = this.cities.map((c) => ball(c.lat, c.lon));
      for (let n = 0; n < 120; n++) at.forEach((a, i) => at.forEach((b, j) => {
        if (j <= i) return; const d = b.map((v, k) => v - a[k]), l = Math.hypot(...d) || 1e-6, gap = this.dot * 2.1, k = Math.max(0, gap - l) / l, [m, o] = [0.5, 0.5];
        if (k) for (let q = 0; q < 3; q++) { a[q] -= d[q] * k * m; b[q] += d[q] * k * o; }
      }));
      this.where = at.map((p) => { const l = Math.hypot(...p); return p.map((v) => v / l); }); this.told = null; let k = 0; this.kinds = this.cities.map((c) => (c.shines ? (k++ % 2) + 1 : 0)); // two kinds, which sparkle by turns
    }
    /** how the ball is turned: from places on it to the screen (right, up, towards you) */
    matrix() { const [a, b, c, d] = [Math.cos(this.lon * RAD), Math.sin(this.lon * RAD), Math.cos(this.lat * RAD), Math.sin(this.lat * RAD)]; return mul([1, 0, 0, 0, c, d, 0, -d, c], [a, 0, b, 0, 1, 0, -b, 0, a]); }
    draw(now = performance.now()) {
      const W = this.canvas.clientWidth; if (!this.ready || !W) return;
      const { gl, canvas } = this, w = Math.min(1500, Math.round(W * Math.min(devicePixelRatio || 1, 2.5))), D = W * FILL, m = this.matrix(), px = 2 / (w * FILL);
      if (canvas.width !== w) { canvas.width = w; canvas.height = w; }
      if (this.sized !== D) this.size(D);
      if (this.told !== this.town) { this.told = this.town ?? null; this.where.forEach((p, i) => this.spots.v.set([...p, this.kinds[i], i === this.town ? 1.55 : 1], i * 5)); gl.bindBuffer(gl.ARRAY_BUFFER, this.spots.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.spots.v); }
      const css = getComputedStyle(canvas), rgb = (v) => v.match(/[\d.]+/g).slice(0, 3).map((x) => x / 255), beat = this.still ? -1 : (now / 1000 / PULSE) % 1;
      gl.viewport(0, 0, w, w); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      const all = ({ p, at }, back) => { gl.useProgram(p); gl.uniformMatrix3fv(at.turn, false, m); gl.uniform1f(at.back, back); gl.uniform1f(at.px, px); };
      for (const back of [1, 0]) {
        all(this.ball, back); const a = this.ball.at; gl.uniform1i(a.coasts, 0); gl.uniform1i(a.lands, 1); gl.uniform1f(a.night, this.night); gl.uniform1f(a.lit, this.lands.indexOf(this.lit) + 1); gl.uniform1f(a.litBy, this.litBy); gl.uniform1f(a.gone, this.lands.indexOf(this.gone) + 1);
        gl.bindVertexArray(this.sheet); gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (back) continue; // no dots show through the frosted glass
        all(this.dots, 0); const b = this.dots.at; gl.uniform1f(b.size, this.dot); gl.uniform1f(b.beat, beat); gl.uniform1f(b.glint, this.still ? -1 : (now / 1000 / SPARKLE) % 1); gl.uniform3fv(b.green, rgb(css.color));
        gl.bindVertexArray(this.marks); for (const stars of [0, 1]) { gl.uniform1f(b.stars, stars); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.cities.length); }
      }
      this.onframe();
    }
    /** where a place on the ball is in the window; z: how much it faces you, below 0 on the far side */
    onScreen(p) { const b = this.canvas.getBoundingClientRect(), R = (b.width * FILL) / 2, m = this.matrix(), q = [0, 1, 2].map((r) => m[r] * p[0] + m[r + 3] * p[1] + m[r + 6] * p[2]); return { x: b.left + b.width / 2 + q[0] * R, y: b.top + b.height / 2 - q[1] * R, z: q[2], R }; }
    city(i) { return this.onScreen(this.where[i]); }
    place(lat, lon) { return this.onScreen(ball(lat, lon)); }
    /** the city under a point of the window, -1 if there is none */
    cityAt(x, y, reach = 13) { let best = -1; this.where.forEach((_, i) => { const c = this.city(i), d = Math.hypot(c.x - x, c.y - y); if (c.z > 0.12 && d < reach) { reach = d; best = i; } }); return best; }
    /** the visited country under it, null if there is none; undefined beside the ball */
    landAt(x, y) {
      const b = this.canvas.getBoundingClientRect(), R = (b.width * FILL) / 2, u = (x - b.left - b.width / 2) / R, v = -(y - b.top - b.height / 2) / R, r = u * u + v * v; if (r > 1 || !this.map) return undefined;
      const n = [u, v, Math.sqrt(1 - r)], m = this.matrix(), e = [0, 1, 2].map((c) => m[c * 3] * n[0] + m[c * 3 + 1] * n[1] + m[c * 3 + 2] * n[2]), { w, h, of } = this.map;
      const X = Math.min(w - 1, Math.floor((Math.atan2(e[0], e[2]) / 2 / Math.PI + 0.5) * w)), Y = Math.min(h - 1, Math.floor((Math.acos(clamp(e[1], -1, 1)) / Math.PI) * h)); return this.lands[of[Y * w + X] - 1] ?? null;
    }
    /** turns to a place: gliding there, or at once */
    face(lat, lon, quick) { this.vx = this.vy = 0; const to = { lat: clamp(lat, -50, 60), lon: this.lon + near(lon - this.lon) }; if (quick || this.still) { Object.assign(this, to, { goal: null }); this.draw(); } else { this.goal = to; this.wake(); } }
    /** dx, dy: how far the hand moved, in pixels */
    drag(dx, dy, dt) { const R = (this.canvas.clientWidth * FILL) / 2, a = -dx / R / RAD, b = dy / R / RAD; this.goal = null; this.lon += a; this.lat = clamp(this.lat + b, -65, 65); if (dt > 0) { const k = 1 - Math.exp(-dt / 0.05); this.vx += (a / dt - this.vx) * k; this.vy += (b / dt - this.vy) * k; } if (!this.going) this.draw(); }
    show(land) { if (land === this.want) return; this.want = land; if (land) this.lit = land; if (this.still || !this.going) { this.litBy = land ? 1 : 0; this.draw(); } }
    /** `on`: it is on the page that shows and nothing lies over it */
    play(on) { if (on !== this.on) { this.on = on; this.wake(); } }
    wake() {
      if (this.going || this.still || !this.ready || !this.on || !this.seen) return;
      this.going = true; let last = performance.now();
      const go = (now) => {
        if (!this.ready || !this.on || !this.seen) { this.going = false; return; }
        const dt = clamp((now - last) / 1000, 0, 0.05), ease = (s) => 1 - Math.exp(-dt / s); last = now;
        this.litBy += ((this.want ? 1 : 0) - this.litBy) * ease(0.09);
        this.speed += ((this.rest || this.held || this.goal ? 0 : SLOW) - this.speed) * ease(this.rest || this.held ? 0.12 : 0.7);
        if (this.goal) { const k = ease(0.16); this.lon += (this.goal.lon - this.lon) * k; this.lat += (this.goal.lat - this.lat) * k; if (Math.abs(this.goal.lon - this.lon) < 0.05 && Math.abs(this.goal.lat - this.lat) < 0.05 && !this.stay) this.goal = null; }
        else if (!this.held) { this.lon += (this.vx - this.speed) * dt; this.lat = clamp(this.lat + this.vy * dt, -65, 65); const f = Math.exp(-dt / 0.55); this.vx *= f; this.vy *= f; if (!this.rest) this.lat += (24 - this.lat) * ease(6); } // after a push it rolls out, and slowly comes back upright
        this.lon = near(this.lon); if (this.goal) this.goal.lon = this.lon + near(this.goal.lon - this.lon);
        this.draw(now); requestAnimationFrame(go);
      };
      requestAnimationFrame(go);
    }
  }
  window.Globe = Globe;
})();
