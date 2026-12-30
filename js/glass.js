/* ==========================================================================
   LIQUID GLASS
   Every [data-glass] element blurs what is behind it (css) and, in Chromium
   browsers, also bends it at the rim like a thick lens. The bend is an SVG
   displacement map drawn to each element's exact size and corner radius.
   Other browsers can't use SVG filters on a backdrop, so they keep the blur.
   data-glass="soft" → small floating things; data-glass="deep" → reading panels.
   ========================================================================== */
(function () {
  const bends = /Chrom(e|ium)\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", "blur(1px)");
  const NS = "http://www.w3.org/2000/svg";
  const KINDS = {
    soft: { bezel: 16, scale: 46, css: (f) => `blur(5px) ${f} saturate(1.7)` },
    deep: { bezel: 34, scale: 90, css: (f) => `blur(13px) ${f} saturate(1.6)` },
  };
  let defs, count = 0;

  /** red = how far to push sideways, green = up/down; 128 = leave alone */
  function lens(w, h, radius, bezel) {
    const c = document.createElement("canvas"), q = 0.5; // half size is plenty: the map is smooth
    c.width = Math.max(2, Math.round(w * q));
    c.height = Math.max(2, Math.round(h * q));
    const ctx = c.getContext("2d"), img = ctx.createImageData(c.width, c.height), d = img.data;
    const r = Math.min(radius, w / 2, h / 2), hx = w / 2 - r, hy = h / 2 - r;
    for (let y = 0, i = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++, i += 4) {
        const px = (x + 0.5) / q - w / 2, py = (y + 0.5) / q - h / 2;
        const ox = Math.abs(px) - hx, oy = Math.abs(py) - hy;
        let nx = 0, ny = 0, depth;
        if (ox > 0 && oy > 0) { const l = Math.hypot(ox, oy) || 1; nx = ox / l; ny = oy / l; depth = r - l; }
        else if (ox > oy) { nx = 1; depth = r - ox; }
        else { ny = 1; depth = r - oy; }
        const t = Math.max(0, 1 - Math.max(0, depth) / bezel), m = t * t * 127;
        d[i] = 128 - Math.sign(px) * nx * m;
        d[i + 1] = 128 - Math.sign(py) * ny * m;
        d[i + 2] = 128;
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL();
  }

  function shape(el) {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h || el._size === w + "x" + h) return;
    el._size = w + "x" + h;
    const k = KINDS[el.dataset.glass] || KINDS.soft;
    if (!el._filter) {
      el._filter = document.createElementNS(NS, "filter");
      el._filter.id = "glass-" + ++count;
      defs.appendChild(el._filter);
    }
    const f = el._filter;
    for (const [a, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" })) f.setAttribute(a, v);
    const map = lens(w, h, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, k.bezel);
    f.innerHTML = `<feImage href="${map}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${k.scale}" xChannelSelector="R" yChannelSelector="G"/>`;
    el.style.backdropFilter = k.css(`url(#${f.id})`);
  }

  const watcher = bends && new ResizeObserver((list) => list.forEach((e) => shape(e.target)));

  window.Glass = {
    mount(root) {
      root.querySelectorAll("[data-glass]").forEach((el) => {
        // the highlight on the rim follows the pointer
        el.addEventListener("pointermove", (e) => {
          const b = el.getBoundingClientRect();
          el.style.setProperty("--gx", e.clientX - b.left + "px");
          el.style.setProperty("--gy", e.clientY - b.top + "px");
        });
        if (!bends) return;
        if (!defs) {
          const svg = document.createElementNS(NS, "svg");
          svg.setAttribute("aria-hidden", "true");
          svg.style.cssText = "position:absolute;width:0;height:0";
          defs = svg.appendChild(document.createElementNS(NS, "defs"));
          document.body.appendChild(svg);
        }
        watcher.observe(el);
      });
    },
    unmount(root) {
      root.querySelectorAll("[data-glass]").forEach((el) => {
        if (watcher) watcher.unobserve(el);
        if (el._filter) el._filter.remove();
      });
    },
  };
})();
