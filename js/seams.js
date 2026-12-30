/* ==========================================================================
   SEAMS — the thin green lines between the sections of both pages. Each
   opens by itself from its middle to the full width of the page once it is
   reached, and stays that way however the page is scrolled. Only when it is
   scrolled back down to the foot of the screen does it close again. It is a
   string, too: it swings while the page moves fast, and comes to rest straight.
   ========================================================================== */
(function () {
  const HIGH = 72, SWING = 17; // the height of the drawing, and how far a string swings at most
  const OPENS = 0.92, CLOSES = 0.84, BACK = 24, SECONDS = [0.75, 0.5]; // how far down the screen it opens on the way in and closes on the way back; pixels the page has to turn round for that; how long the two take
  const clamp = (v) => Math.min(1, Math.max(0, v)), soft = (t) => t * t * (3 - 2 * t);

  class Seam {
    /** `el`: an empty box as wide as the page, with the line in its middle */
    constructor(el, still) {
      Object.assign(this, { el, still, swing: 0, turn: Math.random() * 6, last: 0, at: -1e6, open: still, part: still ? 1 : 0, edge: Infinity }); // last, at: where it was, and when; part: how much of it is there; edge: the furthest it got down (closed) or up (open) the screen
      this.canvas = el.appendChild(document.createElement("canvas")); this.x = this.canvas.getContext("2d");
      new IntersectionObserver(([e]) => {
        const was = this.on, y = this.y(); this.on = e.isIntersecting;
        if (this.on) { if (!was && !this.open) this.edge = scrollY > 2 || document.documentElement.scrollHeight - innerHeight < 9 ? Infinity : y; this.wake(); } // at the top of a page it waits for the first scroll
        else this.set(el.offsetWidth > 0 && y < innerHeight / 2);
      }).observe(el);
      new IntersectionObserver(([e]) => { if (e.isIntersecting && !this.on && e.boundingClientRect.bottom < 0) this.set(true); }, { rootMargin: "1000000px 0px 0px 0px" }).observe(el); // jumped over: it is there when someone scrolls back up to it
      new ResizeObserver(() => { this.size(); this.wake(); }).observe(el);
      addEventListener("scroll", () => this.wake(), { passive: true });
    }
    y() { const b = this.el.getBoundingClientRect(); return b.top + b.height / 2; }
    /** there or not, at once: nobody sees it now */
    set(open) { if (this.still) return; Object.assign(this, { open, part: open ? 1 : 0, edge: open ? -Infinity : Infinity, swing: 0 }); this.draw(); }
    size() { const d = (this.d = Math.min(2, devicePixelRatio || 1)); this.w = this.el.offsetWidth; this.canvas.width = Math.round(this.w * d); this.canvas.height = HIGH * d; this.draw(); }
    wake() { if (this.on && !this.frame) this.frame = requestAnimationFrame((t) => this.go(t)); }
    go(now) {
      this.frame = 0; if (!this.on) return;
      const gone = now - this.at, dt = Math.min(0.05, Math.max(0.001, gone / 1000)), y = this.y(), H = innerHeight, fast = gone > 150 ? 0 : Math.abs(y - this.last) / Math.max(dt, gone / 1000); this.at = now; this.last = y;
      if (!this.still) {
        const end = y - (document.documentElement.scrollHeight - H - scrollY) + 30; // one near the end of a page opens there, even if it gets no higher
        this.edge = this.open ? Math.min(this.edge, y) : Math.max(this.edge, y); // on the way back it is the turn that counts, so it does not flutter
        if (this.open ? y > H * CLOSES && y - this.edge > BACK : y < Math.max(H * OPENS, end) && this.edge - y > BACK) { this.open = !this.open; this.edge = y; }
        this.part = clamp(this.part + (this.open ? dt / SECONDS[0] : -dt / SECONDS[1]));
      }
      const goal = this.still ? 0 : Math.min(SWING, fast * 0.02); this.swing = goal > this.swing ? this.swing + (goal - this.swing) * (1 - Math.exp(-dt * 16)) : this.swing * Math.exp(-dt * 2.7); if (this.swing < 0.12) this.swing = 0;
      this.turn += dt * 15; this.draw();
      if (this.swing || this.part !== (this.open ? 1 : 0)) this.frame = requestAnimationFrame((t) => this.go(t));
    }
    draw() {
      const { x: g, d, w, swing, turn } = this; if (!w) return;
      const long = soft(this.part), half = (w / 2) * long, from = w / 2 - half, mid = HIGH / 2, end = clamp((1 - long) * 12); // end: the bright ends, there while it grows
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, HIGH); if (half < 1) return;
      const green = getComputedStyle(this.el).color, n = swing ? Math.ceil((half * 2) / 7) : 1, line = new Path2D();
      for (let i = 0; i <= n; i++) { const p = i / n, X = from + half * 2 * p, s = X - w / 2, v = swing * Math.sin(Math.PI * p) ** 0.6 * (0.62 * Math.sin(s * 0.0125) * Math.cos(turn) + 0.38 * Math.sin(s * 0.031 + 1) * Math.cos(turn * 1.62)); i ? line.lineTo(X, mid + v) : line.moveTo(X, mid + v); }
      g.strokeStyle = g.fillStyle = green; g.lineCap = "round"; g.lineJoin = "round";
      if (swing) for (const [wide, a] of [[16, 0.05], [9, 0.09], [5, 0.14]]) { g.lineWidth = wide; g.globalAlpha = a * clamp(swing / 5); g.stroke(line); }
      g.globalAlpha = 1; g.lineWidth = 2; g.stroke(line);
      if (end) for (const X of [from, from + half * 2]) for (const [r, a] of [[13, 0.1], [8, 0.18], [3.6, 1]]) { g.globalAlpha = a * end; g.beginPath(); g.arc(X, mid, r, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
  }
  window.Seams = (all, still) => all.map((el) => new Seam(el, still));
})();
