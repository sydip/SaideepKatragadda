/* ==========================================================================
   COVERS — what is printed on the records: album covers and picture discs.
   An item with a `cover` image uses it; otherwise its cover is drawn here
   from its `look` in data.js.
   ========================================================================== */
(function () {
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const fract = (n) => n - Math.floor(n);
  const rnd = (i) => fract(Math.sin(i * 127.1 + 11.7) * 43758.5453);

  /* Each pattern fills a 400×400 square: a = second colour, b = text colour */
  const ART = {
    arcs: (a, b) => range(7, (i) => `<circle cx="400" cy="0" r="${70 + i * 46}" fill="none" stroke="${i % 3 === 1 ? b : a}" stroke-width="24"/>`),
    speed: (a) => range(13, (i) => `<rect x="${-40 + rnd(i) * 150}" y="${14 + i * 19}" width="${180 + rnd(i + 40) * 260}" height="${3 + i * 0.9}" fill="${a}"/>`),
    tiles: (a, b) => range(24, (i) => { const x = (i % 6) * 67, y = Math.floor(i / 6) * 67, k = Math.floor(rnd(i + 3) * 4);
      return `<path transform="translate(${x} ${y}) rotate(${k * 90} 33.5 33.5)" d="M0 0h67A67 67 0 0 1 0 67z" fill="${rnd(i + 70) > 0.75 ? b : a}" opacity="${rnd(i + 9) > 0.2 ? 1 : 0}"/>`; }),
    pixels: (a, b) => range(100, (i) => { const x = i % 10, y = Math.floor(i / 10), d = Math.hypot(x - 5.6, y - 3.2);
      return d > 4.2 + rnd(i) ? "" : `<rect x="${x * 40}" y="${y * 40 - 8}" width="40.5" height="40.5" fill="${rnd(i + 5) > 0.86 ? b : a}" opacity="${Math.max(0.16, 1 - d / 5).toFixed(2)}"/>`; }),
    orbits: (a, b) => range(6, (i) => `<ellipse cx="200" cy="140" rx="${54 + i * 36}" ry="${18 + i * 17}" fill="none" stroke="${a}" stroke-width="2.5" transform="rotate(-22 200 140)"/>`) +
      `<circle cx="200" cy="140" r="34" fill="${b}"/><circle cx="312" cy="72" r="13" fill="${a}"/><circle cx="60" cy="216" r="9" fill="${a}"/><circle cx="124" cy="112" r="6" fill="${b}"/>`,
    swap: (a, b) => `<path d="M0 40h210a70 70 0 0 1 0 140H0z" fill="${a}"/><path d="M400 110H270a70 70 0 0 0 0 140h130z" fill="${b}" opacity=".92"/><circle cx="210" cy="110" r="30" fill="${b}"/><circle cx="270" cy="180" r="30" fill="${a}"/>`,
    routes: (a, b) => range(9, (i) => { const y = 24 + i * 27, e = 24 + ((i * 4) % 9) * 27; return `<path d="M0 ${y}H90C190 ${y} 210 ${e} 310 ${e}H400" fill="none" stroke="${i % 4 === 1 ? "#fff" : a}" stroke-width="9"/>`; }),
    chevrons: (a, b) => range(6, (i) => `<path d="M${-60 + i * 74} 270 L${70 + i * 74} 20 h40 L${-20 + i * 74} 270z" fill="${i % 3 === 2 ? b : a}"/>`),
    dots: (a) => range(91, (i) => { const x = i % 13, y = Math.floor(i / 13); return `<circle cx="${20 + x * 30}" cy="${28 + y * 34}" r="${(2 + 13 * Math.pow(Math.sin(x * 0.42 + y * 0.5) * 0.5 + 0.5, 1.4)).toFixed(1)}" fill="${a}"/>`; }),
    steps: (a, b) => range(7, (i) => `<rect x="${i * 57.2}" y="${240 - i * 34}" width="57.8" height="${40 + i * 34}" fill="${i === 5 ? b : a}" opacity="${0.35 + i * 0.1}"/>`),
    bars: (a, b) => range(20, (i) => { const h = 40 + (Math.sin(i * 0.55) * 0.5 + 0.5) * 90 + i * 5; return `<rect x="${i * 20 + 3}" y="${280 - h}" width="13" height="${h}" fill="${i === 13 ? b : a}"/>`; }),
  };

  const title = (it) => it.look.title || it.name;
  const vars = (it) => `--c1:${it.look.colors[0]};--c2:${it.look.colors[1]};--ct:${it.look.colors[2]};--c3:${it.look.colors[3] || it.look.colors[1]}`;
  /** type size that lets the longest word fit the width (in % of the cover) */
  const fit = (text, room, max) => Math.min(max, room / Math.max(...text.split(" ").map((w) => w.length))).toFixed(1);

  window.Covers = {
    title, vars,
    album: (it) => it.cover
      ? `<div class="cover" style="${vars(it)}"><img src="${it.cover}" alt="Album cover for ${title(it)}"></div>`
      : `<div class="cover" style="${vars(it)}">
          <svg viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">${ART[it.look.art](it.look.colors[1], it.look.colors[2])}</svg>
          <span class="cover-text"><b style="--fs:${fit(title(it), 142, 19)}">${title(it)}</b><small>${it.kicker || it.role}</small></span>
        </div>`,
    /** a plain black record, as it sticks out of its sleeve: nothing is printed on it */
    vinyl: () => `<span class="vinyl"><i></i></span>`,
    /** a record with its cover pressed into it, as picture discs are made. Only `.face` turns: the light stays where it is */
    picture: (it) => `<span class="picture"><span class="face">${it.cover ? `<img src="${it.cover}" alt="" width="1000" height="1000" draggable="false">` : window.Covers.album(it)}</span></span>`,
  };
})();
