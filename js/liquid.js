/* ==========================================================================
   LIQUID — a faint green liquid that moves slowly behind the pages, and on
   the wall behind the records, where it is a canvas of its own. The wall
   behind the record player shows a copy of the first. What is not on the screen rests.
   ========================================================================== */
(function () {
  const EVERY = 32, SHARP = 1 / 3; // milliseconds from one drawing to the next; its pixels for each one of the window (it is all soft shapes)
  const AT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
  const clock = { time: 40, at: 0 }; // one for all, so that it flows on from the page to the wall
  const FLOW = `precision highp float;
  uniform vec2 size, rise; uniform float time; // size: of the window; rise: for the one on the wall, the heights between which it comes in from above
  uniform vec4 wall, green; // green.a: how much of it there is where the liquid is thickest
  void main() {
    vec2 p = gl_FragCoord.xy / sqrt(size.x * size.y) * 4.4 + vec2(3., 1.); float t = time;
    for (float i = 1.; i < 5.; i++) { // waves that bend waves
      p.x += .62 / i * sin(i * 1.25 * p.y + t * (.9 + .13 * i) + i * 1.7);
      p.y += .62 / i * cos(i * 1.15 * p.x - t * (.7 + .11 * i) + i * 2.3);
    }
    float deep = .5 + .5 * sin(p.x * 1.5 + 1.2 * sin(p.y * 1.3) + .5 * p.y), body = smoothstep(.34, 1., deep); // where it gathers
    float line = pow(1. - abs(2. * smoothstep(.12, .62, deep) - 1.), 3.); // the light along its edge
    float a = green.a * (.80 * body + .34 * line);
    float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5; // so that such small steps of colour show no bands
    if (rise.x > 0.) { a = clamp(a * smoothstep(rise.x, rise.y, gl_FragCoord.y) + grain / 255., 0., 1.); gl_FragColor = vec4(green.rgb * a, a); return; }
    gl_FragColor = vec4(mix(wall.rgb, green.rgb, a) + grain / 255., 1.);
  }`;

  class Liquid {
    /** `still`: one picture that does not move. `wall`: it lies on something, as large as fit() says; else it fills the window */
    constructor(canvas, { still = false, wall = false } = {}) {
      Object.assign(this, { canvas, still, wall, copies: new Set(), rest: wall, at: 0 });
      const gl = (this.gl = canvas.getContext("webgl", { alpha: wall, antialias: false, depth: false, powerPreference: "low-power" }));
      if (!gl) return;
      this.build();
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.prog = null; });
      canvas.addEventListener("webglcontextrestored", () => { this.build(); this.draw(); });
      if (!wall) addEventListener("resize", () => this.draw());
      if (still) return;
      const go = (now) => { requestAnimationFrame(go); if (this.rest || now - this.at < EVERY - 4) return; this.at = now; clock.time += Math.min(0.1, (now - clock.at) / 1000) * 0.16; clock.at = now; this.draw(); };
      requestAnimationFrame(go);
    }
    build() {
      const gl = this.gl, p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, AT], [gl.FRAGMENT_SHADER, FLOW]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return console.warn("liquid: " + gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
      gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.of = Object.fromEntries(["size", "rise", "time", "wall", "green"].map((n) => [n, gl.getUniformLocation(p, n)])); this.prog = p;
    }
    /** on a wall: `w` × `h`, the canvas on the page; it comes in between `from` and `to`, pixels above its lower edge */
    fit({ w, h, from, to }) { this.box = [w, h, from * SHARP, to * SHARP]; this.draw(); }
    /** its colours come from the page: `--wall`, and `--liquid`, the green with how much of it */
    draw() {
      if (!this.prog || (this.wall && !this.box)) return;
      const { gl, canvas, of, box = [innerWidth, innerHeight, 0, 0] } = this, css = getComputedStyle(canvas), rgba = (v) => { const n = v.match(/[\d.]+/g).map(Number); return [n[0] / 255, n[1] / 255, n[2] / 255, n[3] ?? 1]; };
      const w = Math.ceil(box[0] * SHARP), h = Math.ceil(box[1] * SHARP); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.uniform2f(of.size, innerWidth * SHARP, innerHeight * SHARP); gl.uniform2f(of.rise, box[2], box[3]); gl.uniform1f(of.time, clock.time); gl.uniform4fv(of.wall, rgba(css.backgroundColor)); gl.uniform4fv(of.green, rgba(css.color));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      for (const c of this.copies) {
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        c.getContext("2d").drawImage(canvas, 0, 0);
      }
    }
    /** shows it on another canvas too */
    copy(canvas) { this.copies.add(canvas); this.draw(); }
    end(canvas) { this.copies.delete(canvas); }
  }
  window.Liquid = Liquid;
})();
