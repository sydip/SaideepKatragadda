/* ==========================================================================
   APPEAR — how things come in on the about page, once they are scrolled to.
   The portrait starts as a turning record that opens up, the photos of the
   hobbies stand up out of an equalizer, the bars of one run out along
   a spiral and uncover the globe, and over the photos of the Travel gallery an equalizer stands
   upright and slides from left to right. Words just fade in.
   `.mz` waits until it is scrolled to, `.mz.late` also until the page has been
   scrolled at all. data-as: record, levels, spiral, beam, or nothing.
   ========================================================================== */
(function () {
  const BAR = 5, STEP = 11, HIGH = 46; // how thick the bars are, how far from one to the next, how long at most
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  /** a photo: a record that turns, slows down and opens */
  function record(el, delay) {
    const o = { duration: 1250, delay, fill: "backwards" }, disc = Object.assign(document.createElement("i"), { className: "groove" }); disc.setAttribute("aria-hidden", "true"); el.append(disc);
    disc.animate([{ opacity: 1 }, { opacity: 1, offset: 0.42 }, { opacity: 0, offset: 0.85 }, { opacity: 0 }], o).onfinish = () => disc.remove();
    return el.animate([
      { clipPath: "circle(0% at 50% 50%)", transform: "rotate(-420deg)", easing: "cubic-bezier(.2,.7,.3,1)" },
      { clipPath: "circle(33% at 50% 50%)", transform: "rotate(-70deg)", offset: 0.45, easing: "cubic-bezier(.3,0,.3,1)" },
      { clipPath: "circle(35% at 50% 50%)", transform: "rotate(0deg)", offset: 0.66, easing: "cubic-bezier(.5,0,.2,1)" },
      { clipPath: "circle(76% at 50% 50%)", transform: "rotate(0deg)" }], o);
  }
  /** a photo: cut into the bars of an equalizer, which dance, grow and close up to the whole picture. Those that come in together move as one */
  function levels(el) {
    const W = el.offsetWidth, H = el.offsetHeight, d = Math.min(2, devicePixelRatio || 1), n = Math.max(6, Math.round(W / 21)), step = W / n, tip = Math.max(4, Math.min(6, step * 0.24));
    const c = Object.assign(document.createElement("canvas"), { className: "levels", width: Math.ceil(W * d), height: Math.ceil(H * d) }), g = c.getContext("2d"), soft = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
    c.setAttribute("aria-hidden", "true"); g.scale(d, d); g.fillStyle = getComputedStyle(el).getPropertyValue("--green"); el.append(c);
    const a = el.animate([{ opacity: 1 }, { opacity: 1 }], 1500), end = () => { c.remove(); if (!el.querySelector(".levels")) el.style.clipPath = ""; };
    const go = () => {
      if (a.playState !== "running") return;
      const ms = a.currentTime || 0, p = Math.min(1, ms / 1500), t = performance.now() / 1000, up = 0.30 * soft(0, 0.24, p) + 0.70 * soft(0.34, 0.92, p), dance = 0.26 * soft(0, 0.16, p) * (1 - soft(0.62, 0.94, p)), gap = 2 * (1 - soft(0.68, 0.92, p)), shape = [];
      g.clearRect(0, 0, W, H); g.globalAlpha = 1 - soft(0.84, 1, p); g.beginPath();
      for (let i = 0; i < n; i++) { // two slow waves run through the row, so neighbours are always close to each other
        const h = H * Math.min(1, Math.max(0, up + dance * (0.62 * Math.sin(i * 0.62 - t * 8) + 0.38 * Math.sin(i * 0.23 + t * 5)))), x = i * step + gap, x1 = (i + 1) * step - gap, y = H - h;
        shape.push(`${x.toFixed(1)}px ${H}px,${x.toFixed(1)}px ${y.toFixed(1)}px,${x1.toFixed(1)}px ${y.toFixed(1)}px,${x1.toFixed(1)}px ${H}px`); g.rect(x, y, x1 - x, Math.min(tip, h));
      }
      g.fill(); el.style.clipPath = `polygon(${shape.join()})`;
      requestAnimationFrame(go);
    };
    el.style.clipPath = "inset(100% 0 0 0)"; a.addEventListener("finish", end); a.addEventListener("cancel", end); requestAnimationFrame(go);
    return a;
  }
  /** the globe: the bars of an equalizer run out along a spiral that turns, from the middle to its rim, and uncover it as they go. There they stand all round for a moment and sink into it */
  function spiral(el) {
    const W = el.offsetWidth, R = W * 0.464, long = Math.min(54, Math.max(22, W * 0.085)), S = Math.ceil(2 * (R + long + 6)), d = Math.min(2, devicePixelRatio || 1), n = Math.round((2 * Math.PI * R) / 11.5), step = (2 * Math.PI) / n, full = 3 * 2 * Math.PI, soft = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
    const c = Object.assign(document.createElement("canvas"), { className: "spiral", width: Math.ceil(S * d), height: Math.ceil(S * d) }), g = c.getContext("2d"), ball = el.querySelector("canvas"), asked = performance.now();
    c.setAttribute("aria-hidden", "true"); c.style.cssText = `width:${S}px;height:${S}px;left:${el.offsetLeft + (W - S) / 2}px;top:${el.offsetTop + (el.offsetHeight - S) / 2}px`; g.strokeStyle = getComputedStyle(el).getPropertyValue("--green"); g.lineCap = "round"; el.after(c);
    const a = el.animate([{ opacity: 1 }, { opacity: 1 }], 2700), end = () => { c.remove(); if (!el.parentElement.querySelector(".spiral")) el.style.clipPath = ""; };
    const go = () => {
      if (a.playState === "paused" && (!ball.offsetWidth || ball.matches(".ready") || performance.now() - asked > 1500)) a.play(); // the globe has to be there first
      if (a.playState === "paused") return requestAnimationFrame(go);
      if (a.playState !== "running") return;
      const p = Math.min(1, (a.currentTime || 0) / 2700), t = performance.now() / 1000, q = Math.min(1, p / 0.64), way = (q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q)) * (full + 2 * Math.PI), spin = 5.4 * (1 - (1 - p) ** 2.2), sink = 1 - soft(0.72, 0.98, p), wider = 1 + 0.3 * soft(0.6, 0.86, p), shape = [];
      for (let k = 0; k <= 120; k++) { const v = way - 2 * Math.PI * (1 - k / 120), r = R * Math.min(1, Math.max(0, v / full)) * wider; shape.push(`${(W / 2 + r * Math.cos(v + spin)).toFixed(1)}px ${(W / 2 + r * Math.sin(v + spin)).toFixed(1)}px`); }
      el.style.clipPath = `polygon(${shape.join()})`;
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, S, S); g.translate(S / 2, S / 2); g.globalAlpha = soft(0, 0.05, p) * (1 - soft(0.92, 1, p));
      for (let k = Math.floor(way / step), last = Math.max(1, k - n + 1); k >= last; k--) { // the last turn of it. The waves close round the ring, and neighbours are always close to each other
        const v = k * step, r = R * Math.min(1, v / full), thick = Math.min(5, r * step * 0.48); if (thick < 0.9) continue;
        const h = long * sink * (0.14 + 0.86 * (0.5 + 0.5 * Math.sin(6 * v - t * 8)) * (0.64 + 0.36 * Math.sin(4 * v + t * 5))) * (0.3 + 0.7 * (r / R)) * (0.6 + 0.4 * Math.exp((v - way) * 0.6)), x = Math.cos(v + spin), y = Math.sin(v + spin);
        g.lineWidth = thick; g.beginPath(); g.moveTo(x * r, y * r); g.lineTo(x * (r + h), y * (r + h)); g.stroke();
      }
      requestAnimationFrame(go);
    };
    a.pause(); el.style.clipPath = "circle(0)"; a.addEventListener("finish", end); a.addEventListener("cancel", end); requestAnimationFrame(go);
    return a;
  }
  const rise = (el, delay) => el.animate([{ opacity: 0, translate: "0 20px" }, { opacity: 1, translate: "0 0" }], { duration: 700, delay, fill: "backwards", easing: "cubic-bezier(.2,.8,.2,1)" });
  const OWN = { record, levels, spiral };

  /** the row of bars, `long` pixels of it. They stand on the edge that uncovers the page, or, `upright`, trail to the left of it */
  class Bars {
    constructor(home, long) {
      const c = (this.canvas = document.createElement("canvas")), d = (this.dpr = Math.min(2, devicePixelRatio || 1));
      c.className = "sweep"; c.setAttribute("aria-hidden", "true"); c.width = Math.ceil(HIGH * d); c.height = Math.ceil(long * d); c.style.width = HIGH + "px"; c.style.height = long + "px";
      this.long = long; this.x = c.getContext("2d"); this.x.fillStyle = getComputedStyle(home).getPropertyValue("--green"); home.append(c);
    }
    /** at `x`, `y`; `t` in seconds; `k` from 0 to 1: how far they are out */
    draw(x, y, t, k) {
      const { x: g, dpr: d, long } = this, n = Math.floor((long + STEP - BAR) / STEP), from = (long - n * STEP + STEP - BAR) / 2; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, HIGH, long); g.beginPath();
      for (let i = 0; i < n; i++) { // two slow waves run through the row, so neighbours are always close to each other
        const h = Math.max(BAR, k * HIGH * (0.16 + 0.84 * (0.5 + 0.5 * Math.sin(i * 0.33 - t * 7.5)) * (0.62 + 0.38 * Math.sin(i * 0.107 + t * 4.2))));
        g.roundRect(HIGH - h, from + i * STEP, h, BAR, BAR / 2);
      }
      g.globalAlpha = Math.min(1, k * 2.5); g.fill();
      this.canvas.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
    remove() { this.canvas.remove(); }
  }

  window.Appear = class {
    /** `el` holds everything marked `.mz` */
    constructor(el, { still }) {
      this.el = el; this.still = still; this.moved = false; this.own = new Set(); this.bars = new Map(); // what plays; the equalizers that are on their way, by what they uncover
      const seen = (list) => { const now = list.filter((e) => e.isIntersecting && this.may(e.target)).map((e) => e.target); if (now.length) this.bring(now); };
      this.near = new IntersectionObserver(seen, { rootMargin: "0px 0px -9% 0px" }); this.edge = new IntersectionObserver(seen); // the countries come with the globe, even at the very foot of the screen
      this.far = new IntersectionObserver(seen, { rootMargin: "0px 0px -42% 0px" }); // the gallery waits until there is something of it to see
      addEventListener("scroll", () => {
        if (scrollY < 6 || !el.offsetWidth) return;
        if (!this.moved) { this.moved = true; this.watch(el.querySelectorAll(".mz.late:not(.in)")); }
        this.end();
      }, { passive: true });
    }
    may(x) { return !x.matches(".in") && (this.moved || !x.matches(".late")); }
    eye(x) { return x.dataset.as === "beam" ? this.far : x.matches(".at-list") ? this.edge : this.near; }
    watch(all) { for (const x of all) { this.eye(x).unobserve(x); this.eye(x).observe(x); } }
    /** at the very end of the page (or where it all fits on the screen) nothing can come further up, so the rest comes in */
    end() {
      if (!this.el.offsetWidth || scrollY + innerHeight < document.documentElement.scrollHeight - 8) return;
      this.bring([...this.el.querySelectorAll(".mz:not(.in)")].filter((x) => { if (!this.may(x) || !x.offsetWidth) return false; const b = x.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0; }));
    }
    /** everything in these parts is hidden again and comes in anew */
    again(...parts) {
      this.moved = scrollY > 5;
      for (const [x, r] of this.bars) this.done(x, r);
      for (const p of parts) { const all = [...(p.matches(".mz") ? [p] : []), ...p.querySelectorAll(".mz")]; for (const x of all) { x.classList.remove("in"); for (const a of this.own) if (a.of === x) a.cancel(); } this.watch(all); }
      clearTimeout(this.late); this.late = setTimeout(() => this.end(), 400);
    }
    bring(list) {
      let i = 0;
      for (const x of list) {
        this.eye(x).unobserve(x); x.classList.add("in"); if (this.still) continue;
        const as = x.dataset.as; if (as === "beam") this.slide(x); else this.play(x, OWN[as] || rise, i++ * 85);
      }
    }
    /** a photo, the globe, or something that just rises */
    play(x, how, delay) {
      const a = how(x, delay); a.of = x; this.own.add(a);
      a.onfinish = a.oncancel = () => { this.own.delete(a); if (a.playState === "idle") x.querySelectorAll(".groove").forEach((i) => i.remove()); };
    }
    done(x, r) { cancelAnimationFrame(r.frame); r.bars.remove(); this.bars.delete(x); x.style.clipPath = ""; x.classList.remove("sliding"); }

    /** the upright one, from the left edge of the screen to the right. `x` is as wide as the page */
    slide(x) {
      const base = this.el.getBoundingClientRect(), b = x.getBoundingClientRect(), photo = x.querySelector(".pic").getBoundingClientRect(), wide = b.width, ms = Math.min(1900, 1150 + wide * 0.35), t0 = performance.now();
      const r = { bars: new Bars(this.el, photo.height) }; this.bars.set(x, r); x.classList.add("sliding"); // the captions come after it x.style.clipPath = "inset(0 100% 0 0)";
      const go = (now) => {
        const p = Math.min(1, Math.max(0, now - t0) / ms), at = (wide + HIGH) * (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p));
        if (p === 1) return this.done(x, r);
        x.style.clipPath = `inset(-40px ${Math.max(-40, wide - at).toFixed(1)}px -40px -40px)`;
        r.bars.draw(b.left - base.left + at - HIGH, photo.top - base.top, (now - t0) / 1000, Math.min(1, p * 9));
        r.frame = requestAnimationFrame(go);
      };
      r.frame = requestAnimationFrame(go);
    }
  };
})();
