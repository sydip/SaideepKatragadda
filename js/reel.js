/* ==========================================================================
   REEL — the gallery of highlights on the Travel tab. The frames stand on a
   belt that drifts by from left to right, slowly and without a stop, and goes
   round for ever.
   It can be pulled along by hand, nudged with the two buttons, and paused;
   it waits by itself while it is off the screen, while something is open over
   it, and while the keyboard is on one of its frames.
   ========================================================================== */
window.Reel = class {
  constructor(el, { still }) {
    this.el = el; this.still = still;
    this.track = el.querySelector(".rl-track"); this.belt = el.querySelector(".rl-belt"); this.bar = el.querySelector(".player");
    this.first = [...this.belt.children]; // the frames themselves; what follows them are copies that close the ring
    this.seen = this.held = this.lit = false; this.pos = 0; this.frame = 0;
    this.fit();
    new ResizeObserver(() => this.fit()).observe(this.track);
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.sync(); }).observe(this.track);
    this.pause(still);
    this.pull();
    this.bar.addEventListener("click", (e) => {
      const b = e.target.closest("[data-slide]");
      if (b) b.dataset.slide === "0" ? this.pause(!this.paused) : this.glide(this.where() - b.dataset.slide * this.step, 700);
    });
    /* by keyboard: it stands still, with the frame in question in the middle */
    this.track.addEventListener("focusin", (e) => {
      if (this.pressed || !e.target.matches(":focus-visible")) return void (this.pressed = false); // back from a country that was opened with the mouse: it just goes on
      const f = e.target.closest(".slide"), mid = f.offsetLeft + this.wide / 2 - this.track.clientWidth / 2, now = this.where();
      this.lit = true; this.glide(mid + Math.round((now - mid) / this.w) * this.w, 450);
    });
    this.track.addEventListener("focusout", () => { this.lit = false; this.sync(); });
  }
  /** measures the belt, and gives it as many copies as the window needs */
  fit() {
    const f = this.first, n = f.length, a = f[0].getBoundingClientRect(), wide = a.width, view = this.track.clientWidth;
    if (!wide || (wide === this.wide && view === this.view)) return;
    const share = this.w ? this.where() / this.w : 0;
    this.wide = wide; this.view = view; this.step = f[1].getBoundingClientRect().left - a.left; /* to a fraction of a pixel, or the ring closes with a hitch */ this.w = this.step * n; this.speed = this.step / 13000; // one frame in 13 seconds
    while (this.belt.children.length < n * (1 + Math.ceil(view / this.w))) {
      const c = f[this.belt.children.length % n].cloneNode(true);
      c.setAttribute("aria-hidden", "true"); c.querySelector("button").tabIndex = -1;
      this.belt.append(c);
    }
    if (this.run) this.run.cancel();
    this.run = this.belt.animate([{ transform: `translate3d(${-this.w}px,0,0)` }, { transform: "translate3d(0,0,0)" }], { duration: this.w / this.speed, iterations: Infinity });
    this.set(share * this.w); this.sync();
  }
  /** which place on the belt is at the left edge, in pixels. It gets less while the belt drifts to the right */
  where() { return ((-this.run.currentTime * this.speed) % this.w + this.w) % this.w; }
  set(x) { this.run.currentTime = (((-x % this.w) + this.w) % this.w) / this.speed; }
  /** runs or waits, whichever is right just now */
  sync() {
    if (!this.run) return;
    const go = !this.paused && this.seen && !this.held && !this.lit && !this.frame && !document.documentElement.classList.contains("locked");
    if (go !== (this.run.playState === "running")) go ? this.run.play() : this.run.pause();
  }
  pause(yes) {
    this.paused = yes; this.bar.classList.toggle("paused", yes);
    this.bar.querySelector('[data-slide="0"]').setAttribute("aria-label", yes ? "Play the gallery" : "Pause the gallery");
    this.sync();
  }
  stop() { cancelAnimationFrame(this.frame); this.frame = 0; }
  /** moves to x and then drifts on from there */
  glide(x, ms) {
    this.stop();
    if (this.still) return this.set(x);
    const from = this.where(), t0 = performance.now();
    const go = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      this.set(from + (x - from) * (1 - Math.pow(1 - p, 3)));
      this.frame = p < 1 ? requestAnimationFrame(go) : 0;
      if (p === 1) this.sync();
    };
    this.frame = requestAnimationFrame(go); this.sync();
  }
  /** let go of with some speed, it runs out until it is back to its own */
  coast(v) {
    this.stop();
    const end = this.paused || this.still ? 0 : -this.speed; let last = performance.now();
    const go = (t) => {
      const dt = Math.min(40, Math.max(0, t - last)); last = t; v = end + (v - end) * Math.exp(-dt / 320);
      this.set(this.where() + v * dt);
      const done = Math.abs(v - end) < 0.012; this.frame = done ? 0 : requestAnimationFrame(go);
      if (done) this.sync();
    };
    this.frame = requestAnimationFrame(go); this.sync();
  }
  /* pulled along by a finger or the mouse, or by a sideways swipe on a trackpad */
  pull() {
    const t = this.track; let x0 = null, from = null, id = 0, trail = [], calm = 0, moved = false;
    t.addEventListener("pointerdown", (e) => { if (e.button) return; moved = false; x0 = e.clientX; id = e.pointerId; from = null; trail = []; });
    t.addEventListener("pointermove", (e) => {
      if (x0 === null || e.pointerId !== id) return;
      const dx = e.clientX - x0;
      if (from === null) { if (Math.abs(dx) < 6) return; this.stop(); this.held = moved = true; this.sync(); from = this.where() + dx; t.setPointerCapture(id); t.classList.add("held"); }
      this.set(from - dx);
      trail.push([e.timeStamp, e.clientX]); trail = trail.filter(([s]) => e.timeStamp - s < 90);
    });
    const end = (e) => {
      if (x0 === null || e.pointerId !== id) return;
      x0 = null; t.classList.remove("held");
      if (from === null) return;
      const a = trail[0], b = trail[trail.length - 1];
      this.held = false; this.coast(trail.length > 1 ? -(b[1] - a[1]) / Math.max(1, b[0] - a[0]) : 0);
    };
    t.addEventListener("pointerup", end); t.addEventListener("pointercancel", end);
    t.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); moved = false; } else this.pressed = e.detail > 0; }, true); // the end of a pull is not a press
    t.addEventListener("dragstart", (e) => e.preventDefault());
    t.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); this.stop(); this.held = true; this.sync(); this.set(this.where() + e.deltaX);
      clearTimeout(calm); calm = setTimeout(() => { this.held = false; this.sync(); }, 160);
    }, { passive: false });
  }
};
