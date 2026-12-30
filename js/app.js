/* ==========================================================================
   APP — two pages, home and about. Home is one walk that scrolling leads:
   the photo, the highlights, the room with the records, and from there
   a flight down to its record player, where each track of the record holds
   some skills (js/turntable.js draws it).
   #/about, #/about/hobbies, #/about/travel, #/about/travel/<id>, #/projects/<id>, #/experience/<id>, #/skills/<id>, #/resume, #/phone open directly.
   ========================================================================== */
(function () {
  const S = window.SITE, C = window.Covers, LISTS = Views.lists;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const page = $("#page"), view = $("#view"), stage = $("#stage"), tip = $("#tip"), root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.2,.8,.2,1)";
  const clamp = (v) => Math.min(1, Math.max(0, v)), part = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, soft = (t) => t * t * (3 - 2 * t);

  view.innerHTML = Views.page();
  if (still) root.classList.add("still");
  const home = $("#pg-home"), about = $("#pg-about"), hero = $("#home"), favs = $("#favorites"), walk = $("#walk"), set = $(".set");
  const room = $("#records"), recs = $$(".rec"), plate = $(".plate");
  const skills = $("#skills"), view3d = $(".sk-view"), behind = $(".sk-wall"), card = $(".sk-card"), names = $$(".sk-tracks button"), ways = $(".ways"), toSkills = $(".to-skills");

  /* ---------------- Day and night ---------------- */
  $(".theme").insertAdjacentHTML("afterend", Views.reach());
  const reach = $(".reach"), themeBtn = $(".theme"), bar = $('meta[name="theme-color"]'), system = matchMedia("(prefers-color-scheme: dark)");
  function setTheme(t) {
    root.dataset.theme = t;
    themeBtn.setAttribute("aria-pressed", t === "dark");
    bar.content = getComputedStyle(root).getPropertyValue("--wall").trim();
    if (table) { table.night = t === "dark" ? 1 : 0; if (still) frame(); else paint(); }
    light.night = t === "dark" ? 1 : 0;
    if (globe) { globe.night = t === "dark" ? 1 : 0; globe.draw(); }
    liquid.draw(); pool.draw();
  }
  const liquid = new Liquid($("#liquid"), { still }), pool = new Liquid($(".wall-liquid"), { still, wall: true }), light = new Lamps($(".wall-light"), { still, changed: glow });
  if (!light.works) root.classList.add("no-light");
  /** the clips got brighter or darker: the clips themselves (css), and what stands under them */
  function glow(v) { $("#records").style.setProperty("--lit", Lamps.eased(v).toFixed(3)); if (table) { table.lit = v; if (still) frame(); else if (!flying) paint(); } }
  let globe = null, table = null, seen = 0; // the record player, and how much of the way to it the camera has flown
  setTheme(root.dataset.theme);
  async function fadeTo(t) {
    // have the pictures in the other light ready first, so everything changes in one go
    const ready = ["player", "arm"].map((n) => { const im = new Image(); im.src = `assets/room/${n}-${t}.webp`; return im.decode().catch(() => {}); });
    await Promise.race([Promise.all(ready), new Promise((r) => setTimeout(r, 1800))]);
    if (still || !document.startViewTransition) setTheme(t);
    else document.startViewTransition(() => setTheme(t));
  }
  themeBtn.addEventListener("click", () => {
    const t = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", t); } catch (e) {}
    fadeTo(t);
  });
  system.addEventListener("change", (e) => {
    let saved; try { saved = localStorage.getItem("theme"); } catch (x) {}
    if (!saved) fadeTo(e.matches ? "dark" : "light");
  });

  /* ---------------- Arrivals ---------------- */
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -14% 0px" });
  $$(".rise").forEach((el) => io.observe(el));
  Seams($$(".seam"), still);
  const appear = new Appear(about, { still }); // the about page has its own way
  requestAnimationFrame(() => root.classList.add("ready"));

  /* ---------------- The walk ----------------
     The wall with the records stands still while scrolling flies the camera to the record player under it. `aim` is how far the scroll has got,
     `seen` how far the camera has: it follows a little behind, so a wheel that turns in steps still makes a smooth flight. */
  const topOf = (el) => el.getBoundingClientRect().top + scrollY;
  const flows = () => still || !table; // no flight: the player's part simply comes after the wall
  /* Each part stands still for a moment once it fills the screen: it is pinned there (position: sticky) while a little more is scrolled. `pins`: where that starts, and how long it lasts */
  let pins = [], roomEnd = 0;
  let favTop = 0, roomTop = 0, flyAt = 0, flyFor = 1, deskTop = 0, aim = 0, clear = 40; // clear: how long before the room's end the record player has left the place of the buttons at the foot

  function measure() {
    if (home.hidden) return;
    room.style.transform = "";
    const H = skills.offsetHeight, tall = room.offsetHeight, upright = home.offsetWidth < H;
    const pause = still ? 0 : Math.min(340, H * (upright ? 0.28 : 0.36)), before = !flows() && tall > H * 1.04 ? pause : 0; // before: a room that is higher than the screen stops when it arrives, too, not only at its end
    favs.style.height = pause ? favs.lastElementChild.offsetHeight + pause + "px" : ""; set.style.height = before ? tall + before + "px" : "";
    favTop = topOf(favs); roomTop = topOf(walk); roomEnd = roomTop + before + tall - innerHeight; pins = [[favTop, pause], [roomTop, before]];
    if (flows()) { walk.style.height = ""; flyAt = roomTop + tall; deskTop = topOf(skills); }
    else {
      const linger = pause, rest = H * 0.4;
      set.style.top = Math.min(0, H - tall - before).toFixed(2) + "px";
      flyAt = roomTop + before + tall - H + linger; pins.push([flyAt - linger, linger]);
      flyFor = H * (upright ? 1.7 : 2.2);
      walk.style.height = (before + tall + linger + flyFor + rest).toFixed(2) + "px";
      deskTop = flyAt + flyFor + rest * 0.5;
    }
    const box = room.getBoundingClientRect(), rects = recs.map((el) => { const b = $(".rec-sleeve", el).getBoundingClientRect(); return { x: b.left - box.left, y: b.top - box.top, s: b.width }; });
    const m = metre(), up = innerHeight * 0.3, foot = Turntable.SEEN.foot, top = box.height / m + foot; clear = Math.max(24, 0.6 * m - 78);
    light.fit({ w: box.width, h: box.height + up, m, foot, top, sides: $$(".side ul", room).map((el) => { const b = el.getBoundingClientRect(); return { x: b.left - box.left, y: b.top - box.top + up, w: b.width, h: b.height }; }), rects: rects.map((r) => ({ ...r, y: r.y + up })) }); light.draw();
    pool.fit({ w: box.width, h: box.height + up, from: box.height + 0.55 * m, to: box.height - 0.12 * m }); // as the wall does
    if (table) frame();
  }
  const metre = () => parseFloat(getComputedStyle(toSkills).width) / 0.5; // a metre of the wall, in pixels
  /** where the record goes on this screen: by itself, and beside or above the card with its skills */
  function frame() {
    const W = skills.clientWidth, H = skills.clientHeight, head = $("header", skills), wide = W > H, up = ((wide ? 62 : 66) * Math.PI) / 180, B = Turntable.reach("body", up), D = Turntable.reach("disc", up), R = Turntable.REC.r;
    const words = head.offsetLeft + $("h2", head).offsetWidth, foot = head.offsetTop + head.offsetHeight, mid = (b, i) => (b[i] + b[i + 2]) / 2;
    const low = !wide ? 76 : H < 560 ? 0 : 52; // left free at the bottom, for the way back up
    let m, x, y;
    if (wide) { // the words on the left, the player beside them
      const from = words + 14, m1 = Math.min((H - 44 - low) / (B[3] - B[1]), (W - from - 12) / ((B[2] - B[0]) * 0.93));
      m = Math.max(m1, 212 / R);
      x = Math.max(from - (m > m1 ? D[0] : B[0] * 0.93) * m, W / 2 - mid(B, 0) * m);
      y = m > m1 ? 22 - D[1] * m : (H - low) / 2 - mid(B, 1) * m;
    } else { // the words above it
      const most = innerHeight - low - foot - 18; m = Math.max((W - 24) / (B[2] - B[0]), Math.min(0.6 * W, 262) / R);
      const whole = m * (B[2] - B[0]) <= W, b = whole ? B : D; m = Math.min(m, most / (b[3] - b[1]));
      x = whole ? W / 2 - mid(B, 0) * m : W / 2;
      y = Math.max(foot + 18 - b[1] * m, Math.min(H * 0.52 - mid(b, 1) * m, innerHeight - low - b[3] * m));
    }
    const c = { w: card.offsetWidth, h: card.offsetHeight }, side = { up };
    if (wide) {
      const room = W - c.w - parseFloat(getComputedStyle(card).right); side.m = Math.min(m, (room - 28) / (D[2] - D[0]), (H - 28 - low) / (D[3] - D[1]));
      const body = (B[2] - B[0]) * side.m; side.x = Math.max(12 - D[0] * side.m, room / 2 - (body < room - 20 ? mid(B, 0) : mid(D, 0) + 0.02) * side.m); side.y = (H - low) / 2 - mid(m > 212 / R + 1 ? B : D, 1) * side.m;
    } else {
      const top = 62, room = H - (H - innerHeight) - c.h - 16 - top; side.m = Math.min(m, (W - 20) / (D[2] - D[0]), room / (D[3] - D[1])); side.x = W / 2 - mid(D, 0) * side.m; side.y = top + room / 2 - mid(D, 1) * side.m;
    }
    table.fit({ w: W, h: H, sharp: full(), scale: metre(), rows: light.rows, rest: { m, x, y, up }, side });
    if (still) { // no flight: a picture of it stands under the wall
      const k = view3d.width / W, h = Math.round(metre() * 0.95); table.p = 0; table.draw(); Object.assign(plate, { width: view3d.width, height: Math.round(h * k) }); plate.style.height = h + "px"; plate.getContext("2d").drawImage(view3d, 0, plate.height - view3d.height);
      table.p = seen;
    }
    table.draw();
  }

  /* what fades: the way to the player at once; the light on the wall and what stands under it as the room comes up */
  const first = [toSkills], plates = [$(".wall-light"), $(".wall-liquid"), still ? plate : view3d];
  function fade(els, v) { const o = v >= 1 ? "" : v.toFixed(3); for (const el of els) if (el.dataset.fade !== o) { el.dataset.fade = o; el.style.opacity = o; } }

  /* one picture of the flight, and the next while anything still moves */
  const full = () => Math.min(3, Math.max(1.5, devicePixelRatio || 1)); // how sharp the player is once the flight is over: every pixel the screen has
  let flying = false, last = 0, pace = 0.016, fine = 1, quick = Math.min(devicePixelRatio || 1, 2); // pace: how long a frame takes here; a screen that can't keep up gets fewer pixels on the way, and a few less while a track plays
  function fly(now) {
    const dt = Math.min(0.05, (now - last) / 1000), gap = aim - seen;
    last = now;
    pace += (dt - pace) * 0.08;
    if (gap && pace > 0.027 && quick > 1) { quick = Math.max(1, quick * 0.8); pace = 0.016; }
    seen = still || Math.abs(gap) < 3e-4 ? aim : seen + gap * (1 - Math.exp(-dt * 9));
    table.p = seen;
    const busy = table.step(dt);
    if (seen !== aim) table.crisp(quick, 4.4e6);
    else { if (!busy) fine = 1; else if (pace > 0.022 && fine > 0.75) { fine -= 0.125; pace = 0.016; } table.crisp(Math.max(Math.min(full(), 1.5), full() * fine)); }
    paint();
    flying = seen > 0 && !home.hidden && (seen !== aim || busy) || seen !== aim;
    if (flying) requestAnimationFrame(fly);
  }
  function wake() { if (table && !flying && !home.hidden) { flying = true; last = performance.now() - 16; requestAnimationFrame(fly); } }
  function paint() {
    const there = seen > 0.9;
    root.classList.toggle("away", seen > 0);
    skills.classList.toggle("there", there);
    table.draw();
    if (!still) {
      room.style.transform = seen > 0 ? table.wall(room.offsetWidth, room.offsetHeight) : "";
      fade(first, clamp(1 - seen / 0.1)); fade([behind], table.shown());
      room.style.visibility = seen > 0.93 ? "hidden" : ""; flow();
      if (room.inert !== seen > 0.25) room.inert = !room.inert;
    }
    if (there) names.forEach((b, i) => { const s = table.spot(i); b.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) translate(-50%,-50%)`; b.style.height = s.h.toFixed(1) + "px"; });
  }

  /** the liquid behind the pages rests when the wall is before it, the one on the wall when that is not to be seen. The one behind the record player is the page's, shown there too */
  function flow() {
    const y = scrollY, there = !home.hidden && (flows() ? y > flyAt - innerHeight : seen > 0.72);
    if (there !== liquid.copies.has(behind)) there ? liquid.copy(behind) : liquid.end(behind);
    liquid.rest = !home.hidden && y > roomTop && !there; pool.rest = home.hidden || y <= roomTop - innerHeight || (flows() ? y > flyAt : seen > 0.93);
  }
  let ticking = false, warm = false;
  function onScroll() {
    ticking = false;
    if (home.hidden) return;
    const y = scrollY, H = innerHeight;
    aim = flows() ? 1 : part(y, flyAt, flyAt + flyFor);
    flow();
    reach.classList.toggle("on", y > (favTop || H) * 0.8); // the first screen has them in words
    fade(plates, still ? 1 : part(y, roomTop - H, roomTop - H * 0.62)); // the wall reaches up behind the favorites: it appears with the first step towards it
    const near = y > roomTop - H * 0.7 && y < (flows() ? flyAt : flyAt + flyFor * 0.93);
    if (near !== warm) { warm = near; room.style.willChange = near && !flows() ? "transform" : ""; } // got ready while the room comes into view, so the flight starts without a hitch
    if (y > roomTop - H * 0.62) light.enter();
    if (near && !hung && y > roomTop - H * 0.62) hangUp();
    if (track && aim < 0.97) lift(); // walking away from the player ends the track
    if (aim !== seen) wake();
    // at the foot of each part, where nothing is under it: the way on, and from the records onwards the way back up
    const at = (from, to) => y > from && y < to + H * 0.16;
    const next = at(roomTop - H - pins[0][1] - 40, roomTop - H) ? "room" : at(favTop - H - 24, favTop - H) ? "favorites" : y > roomEnd - clear && y < (flows() ? flyAt - H * 0.5 : flyAt + flyFor * 0.02) ? "skills" : "", up = y > roomEnd - clear;
    if (next) ways.dataset.next = next; // its words stay while it fades
    ways.classList.toggle("on", !!next); ways.classList.toggle("up", up);
    if (next && up) for (const b of ways.children) ways.style.setProperty("--" + b.dataset.way, b.offsetWidth + 10 + "px"); // how far the two stand aside for each other
    place = y > favTop - 3 && y < favTop + pins[0][1] + 3 ? 3 : Math.abs(y - roomTop) < 3 ? 1 : y > flyAt + flyFor - 3 ? 2 : 0;
    mirror();
  }
  /** the records are hung up one after another */
  let hung = false;
  function hangUp() {
    hung = true;
    for (const part of $$(".side")) { $$("li", part).forEach((li, i) => { li.style.setProperty("--i", i); const k = recs.indexOf(li.firstChild); if (still) light.hang(k, true); else setTimeout(() => light.hang(k, true, 0.4), 220 + i * 55); }); part.classList.add("in"); }
  }
  const soon = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener("scroll", soon, { passive: true });
  /* 1 at the records, 2 at the player, 3 at the favorites. Kept from the last scroll, because a window that changes size moves the page before it says so */
  let place = 0;
  const stay = (y) => scrollTo({ top: [y, roomTop, deskTop, favTop][place], behavior: "instant" });
  /** be where the scroll is at once, without flying there */
  const arrive = () => { onScroll(); if (table) { seen = aim; if (aim > 0.9) table.ink = 1; wake(); } };
  function relayout() {
    if (home.hidden) return;
    measure();
    if (place) stay(); // things moved (fonts arrived, window resized): stay in this part
    arrive();
    if (table) paint();
  }
  addEventListener("resize", relayout); addEventListener("resize", () => { if (!about.hidden) about.style.setProperty("--head", $(".ab-head").offsetHeight + "px"); });
  let gliding = 0;
  function goTo(y, most = 3000) {
    cancelAnimationFrame(gliding);
    if (still) return scrollTo({ top: y, behavior: "instant" });
    // a glide does not stop where a part stands still: it goes by what is seen to move, and leaves those stretches out
    const seenAt = (v) => pins.reduce((t, [at, long]) => t - Math.min(long, Math.max(0, v - at)), v), on = y > scrollY, back = (t) => pins.reduce((v, [at, long]) => (on ? v >= at - 0.5 : v > at + 0.5) ? v + long : v, t);
    const from = seenAt(scrollY), to = seenAt(y), t0 = performance.now(), ms = Math.min(most, 520 + Math.abs(to - from) * 0.95);
    const go = (t) => {
      const p = clamp((t - t0) / ms);
      scrollTo({ top: p === 1 ? y : (on ? Math.min : Math.max)(y, back(mix(from, to, p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p)))), behavior: "instant" });
      if (p < 1) gliding = requestAnimationFrame(go);
    };
    gliding = requestAnimationFrame(go);
  }
  for (const e of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(e, () => cancelAnimationFrame(gliding), { passive: true });
  toSkills.addEventListener("click", () => goTo(deskTop));
  ways.addEventListener("click", (e) => { const b = e.target.closest("[data-way]"); if (b) b.dataset.way === "home" ? goTo(0, 2200) : goTo({ favorites: favTop, room: roomTop, skills: deskTop }[ways.dataset.next]); });

  /* moving through the page by keyboard walks along with it */
  home.addEventListener("focusin", (e) => {
    if (flows() || !e.target.matches(":focus-visible")) return;
    if (skills.contains(e.target) && aim < 1) goTo(deskTop);
    else if (room.contains(e.target) && scrollY > flyAt) goTo(Math.max(roomTop, roomEnd));
  });

  /* ---------------- The record player: every track of its record is a section of skills ---------------- */
  let track = null; // the id of the one that is playing
  function setUpTable() {
    try { table = new Turntable(view3d, LISTS.skills.map((c) => c.name), { still }); }
    catch (e) { console.warn(e.message); root.classList.add("flat"); return; } // no 3D here: the tracks are a plain list instead
    table.night = root.dataset.theme === "dark" ? 1 : 0;
    const spot = (e) => { const b = view3d.getBoundingClientRect(); return table.pick(e.clientX - b.left, e.clientY - b.top); };
    const point = (i) => { view3d.style.cursor = i === -1 ? "" : "pointer"; if (table.wants.hover !== i) { table.wants.hover = i; wake(); } };
    view3d.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") point(spot(e)); });
    view3d.addEventListener("pointerleave", () => point(-1));
    view3d.addEventListener("click", (e) => {
      const i = spot(e), list = LISTS.skills;
      if (i === -2) return track ? hold() : playTrack(list[0].id); // the player's own start and stop button
      if (i >= 0) return list[i].id === track ? hold() : playTrack(list[i].id);
      if (track) lift();
    });
    names.forEach((b, i) => { b.addEventListener("focus", () => { if (b.matches(":focus-visible")) point(i); }); b.addEventListener("blur", () => point(-1)); });
  }
  /** the needle goes to a track, and its skills are laid out beside the record */
  function playTrack(id) {
    const list = LISTS.skills, i = list.findIndex((c) => c.id === id), was = track;
    if (i < 0) return;
    track = id;
    card.innerHTML = Views.track(list[i], i, list.length);
    card.inert = false;
    skills.classList.add("playing");
    names.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    if (was) { card.classList.remove("fresh"); void card.offsetWidth; } // the lines come in again
    card.classList.add("fresh");
    if (table) { Object.assign(table, { creep: 0, paused: false }); Object.assign(table.wants, { play: i, open: 1, hover: -1 }); frame(); wake(); }
    history.replaceState(null, "", `#/skills/${id}`);
    $("#sk-name").focus({ preventScroll: true });
  }
  function hold() {
    const p = card.classList.toggle("held"), b = $("[data-hold]", card);
    b.classList.toggle("paused", p); b.setAttribute("aria-label", p ? "Play" : "Pause");
    if (table) { table.paused = p; wake(); }
  }
  /** the needle goes back to its rest */
  function lift() {
    if (!track) return;
    const back = names[LISTS.skills.findIndex((c) => c.id === track)], inside = card.contains(document.activeElement);
    track = null;
    card.inert = true; card.classList.remove("held", "fresh");
    skills.classList.remove("playing");
    names.forEach((b) => b.setAttribute("aria-pressed", false));
    if (table) { table.paused = false; Object.assign(table.wants, { play: -1, open: 0 }); wake(); }
    if (location.hash.startsWith("#/skills")) history.replaceState(null, "", location.pathname + location.search);
    if (inside && aim > 0.97) back.focus({ preventScroll: true });
  }
  const nextTrack = (n) => { const list = LISTS.skills, i = list.findIndex((c) => c.id === track); playTrack(list[(i + n + list.length) % list.length].id); };

  /* ---------------- Home: the roles, one after another, and the clock ----------------
     An equalizer that lies on its side wipes from one to the next: its bars dance out over the words from the left until they are covered, and draw back from the next ones. */
  const roleNow = $(".role-now"), roles = S.profile.buildingAs;
  if (still) roleNow.textContent = roles[0];
  else (async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)), eq = $(".role-eq"), size = () => [roleNow.offsetWidth, roleNow.offsetHeight], ease = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
    /** the bars reach over the words (`out`) or draw back; `w` × `h`: what they cover. The words are only there beyond the ends of the bars */
    const sweep = (w, h, out, ms) => new Promise((done) => {
      const n = Math.max(5, Math.round(h / 4.6)), row = h / n, bars = Array.from({ length: n }, (_, i) => { const u = document.createElement("u"); u.style.cssText = `top:${(i * row + 0.5).toFixed(2)}px;height:${(row - 1).toFixed(2)}px`; return u; }), t0 = performance.now();
      eq.style.width = w + "px"; eq.style.height = h + "px"; eq.replaceChildren(...bars);
      const go = (now) => {
        const p = clamp((now - t0) / ms), t = now / 1000, lively = Math.sin(Math.PI * p) ** 0.8, whole = ease(out ? p : 1 - p);
        const ends = bars.map((_, i) => clamp(whole + 0.24 * lively * (0.6 * Math.sin(t * (9 + (i % 3) * 2.3) + i * 2.4) + 0.4 * Math.sin(t * (15.5 - (i % 2) * 3) + i * 1.3))) * w);
        bars.forEach((u, i) => { u.style.translate = (ends[i] - w).toFixed(1) + "px 0"; });
        roleNow.style.clipPath = `polygon(${w + 9}px 0,${ends.map((x, i) => `${x.toFixed(1)}px ${(i * row).toFixed(2)}px,${x.toFixed(1)}px ${((i + 1) * row).toFixed(2)}px`).join()},${w + 9}px ${h}px)`;
        if (p < 1) return requestAnimationFrame(go);
        if (!out) { eq.replaceChildren(); roleNow.style.clipPath = ""; }
        done();
      };
      go(t0);
    });
    await wait(900);
    for (let k = 0; ; k = (k + 1) % roles.length) {
      while (home.hidden || scrollY > innerHeight) await wait(400); // nobody sees it
      const was = roleNow.textContent, [w0, h0] = size(); roleNow.textContent = roles[k]; const [w1, h1] = size(), w = Math.max(w0, w1), h = Math.max(h0, h1); roleNow.textContent = was; // as large as the larger of the two
      await sweep(w, h, true, 720); roleNow.textContent = roles[k]; await sweep(w, h, false, 820);
      await wait(2300);
    }
  })();

  /* ---------------- A highlighted record turns while it is pointed at, and comes to rest upright ---------------- */
  if (!still) for (const fav of $$(".fav")) {
    const cover = $(".face", fav);
    let on = false, angle = 0, speed = 0, end = 0, last = 0, going = false;
    const turn = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (on) speed += (76 - speed) * (1 - Math.exp(-dt * 3)); // degrees a second
      else speed += ((end - angle) * 16 - speed * 8) * dt; // a spring without a swing pulls it to the next upright
      angle += speed * dt;
      if (!on && Math.abs(end - angle) < 0.05 && Math.abs(speed) < 0.5) { angle = speed = 0; going = false; cover.style.rotate = ""; return; }
      cover.style.rotate = angle.toFixed(2) + "deg";
      requestAnimationFrame(turn);
    };
    const set = (yes) => {
      if (on === yes) return;
      on = yes;
      fav.classList.toggle("plays", on); // the needle goes to the record, or back to its rest
      if (!on) end = Math.round((angle + speed / 8) / 360) * 360; // the upright nearest to where it would run out
      if (on && !going) { going = true; last = performance.now(); requestAnimationFrame(turn); }
    };
    fav.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") set(true); });
    fav.addEventListener("pointerleave", () => set(fav.matches(":focus-visible")));
    fav.addEventListener("focus", () => { if (fav.matches(":focus-visible")) set(true); });
    fav.addEventListener("blur", () => set(false));
  }
  const tick = () => ($(".time").textContent = new Date().toLocaleString("en-US", { timeZone: "America/Chicago", hour: "numeric", minute: "2-digit" }));
  tick(); setInterval(tick, 10000);
  const spin = (el, frames, ms, o = {}) => el.animate(frames, { duration: ms, easing: EASE, ...o });

  /* the music bubble: what is on it, and previous / pause / next through all the roles and then all the projects, as they hang on the wall */
  const ALL = ["experience", "projects"].flatMap((kind) => LISTS[kind].map((it) => [kind, it.id]));
  const beside = (kind, id, n) => ALL[(ALL.findIndex(([k, x]) => k === kind && x === id) + n + ALL.length) % ALL.length];
  function playing(el, kind, it) {
    const list = LISTS[kind];
    $(".pl-art", el).innerHTML = C.album(it);
    $(".pl-text b", el).textContent = C.title(it);
    $(".pl-text small", el).textContent = `${kind === "projects" ? "Project" : "Experience"} ${list.indexOf(it) + 1} of ${list.length}`;
  }
  /** stops the player of the opened record, or starts it again */
  function paused(p) {
    const d = $(".deck", stage), toggle = $(".pl-toggle", stage);
    d.classList.toggle("paused", p); toggle.classList.toggle("paused", p); // the needle goes to its rest
    toggle.setAttribute("aria-label", p ? "Play" : "Pause");
    motor($(".face", d), !p);
  }
  /** the platter gets going, or runs out */
  function motor(face, on) {
    const a = face.getAnimations()[0]; if (!a) return;
    const from = a.playbackRate, t0 = performance.now();
    cancelAnimationFrame(face.going);
    const go = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 700)); if (p) a.playbackRate = from + ((on ? 1 : 0) - from) * p * p * (3 - 2 * p);
      if (p < 1 && face.isConnected) face.going = requestAnimationFrame(go);
    };
    face.going = requestAnimationFrame(go);
  }
  /* arrow keys go along the records, or the tabs */
  view.addEventListener("keydown", (e) => {
    const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key], q = [".rec", ".tab"].find((x) => e.target.matches(x));
    if (!n || !q) return;
    e.preventDefault();
    const all = $$(q), next = all[(all.indexOf(e.target) + n + all.length) % all.length];
    next.focus();
    if (q === ".tab") next.click();
  });

  /* ---------------- Opening a record, a country or the resume ---------------- */
  let open = null; // { kind, id, opener, from: the highlighted record it was, if it was one }

  function begin(kind, id) {
    const swap = !!open;
    hideTip();
    if (swap) { mark(false); Glass.unmount(stage); }
    else open = { opener: document.activeElement };
    Object.assign(open, { kind, id, from: null });
    return swap;
  }
  function raise(html, cls, swap, hash) {
    if (stage.firstChild) liquid.end($(".veil", stage));
    stage.innerHTML = `<canvas class="veil"></canvas><div class="scene ${cls}" role="dialog" aria-modal="true" aria-labelledby="stage-title">${html}</div>`;
    if (cls === "for-land") liquid.copy($(".veil", stage));
    Glass.mount(stage);
    lock(true);
    history.replaceState(null, "", hash);
    stage.className = "open" + (swap ? " swapped" : "");
    $("#stage-title").focus({ preventScroll: true });
  }
  const SHUT = `<button class="shut glass" data-glass="soft" aria-label="Close">${Views.icons.close}</button>`;
  const controls = (what, name, i, n) => `
    <div class="player glass" data-glass="soft">
      <button data-step="-1" aria-label="Previous ${what}">${Views.icons.prev}</button>
      <span class="pl-text"><b>${name}</b><small>${i + 1} of ${n}</small></span>
      <button data-step="1" aria-label="Next ${what}">${Views.icons.next}</button>
    </div>${SHUT}`;

  function show(kind, id, src) {
    const it = Views.find(kind, id);
    if (!it) return;
    if (kind === "skills") return playTrack(id);
    if (finish) finish();
    if (kind === "travel") return showLand(it);
    const last = $(".deck-disc", stage), angle = last && (parseFloat(getComputedStyle($(".face", last)).rotate) || 0), swap = begin(kind, id);
    open.from = src?.matches?.(".fav") ? src : recs.find((el) => el.dataset.open === `${kind}/${id}`);
    mark(true); // its sleeve is gone at once
    raise(`<div class="deck">${Views.deck(it)}</div><div class="player glass" data-glass="soft">${Views.bar()}</div>
      <div class="liner glass" data-glass="deep"><div class="liner-in">${Views.liner(kind, it)}</div></div>
      ${SHUT}`, "for-record", swap, `#/${kind}/${id}`); // what there is to read pops up, then the player fades in with the record turning on it (css)
    playing($(".player", stage), kind, it);
    if (!last || still) return;
    const disc = $(".deck-disc", stage); disc.before(last); // from one record to the next: it fades in over the last one, and both keep turning
    for (const d of [disc, last]) $(".face", d).style.animationDelay = (-angle / 360) * TURN + "s";
    spin(disc, [{ opacity: 0 }, { opacity: 1 }], 520, { easing: "ease" }).onfinish = () => last.remove();
  }
  const TURN = 9; // seconds an opened record takes for a turn (css: .for-record .face)

  /** a country comes off the globe and grows until it fills the screen. Its photos are below it */
  function showLand(c) {
    const from = open || still ? null : landRect(c.id), swap = begin("travel", c.id), list = LISTS.travel;
    mark(true);
    raise(Views.land(c) + controls("country", c.name, list.indexOf(c), list.length), "for-land", swap, `#/about/travel/${c.id}`);
    const piece = $(".land-piece", stage);
    for (const a of stage.getAnimations({ subtree: true })) if (/sparkle|twinkle|pulse/.test(a.animationName)) a.startTime = 0; // the dots keep time with those on the globe
    spread($(".cities", piece)); spreads.observe($(".cities", piece));
    for (const im of $$(".shots img", stage)) im.decode().then(() => im.closest("li").style.setProperty("--r", (im.naturalWidth / im.naturalHeight).toFixed(3))).catch(() => {}); // rows of photos in their own shapes
    if (still) return;
    if (from) {
      spin(piece, [{ transform: onMap(piece, c.id, from) }, { transform: "none" }], 950);
      spin(piece, [{ opacity: 0 }, { opacity: 1 }], 110, { easing: "linear" });
    }
    else spin(piece, [{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }], 620);
  }
  /** the latitude and longitude in the middle of a country's main part */
  const middles = {};
  function middle(id) {
    if (middles[id]) return middles[id];
    const { c, main: [x, y, w, h] } = MAP.lands[id], e = 0.01; let [lat, lon] = c === "states" ? [38, -96] : c;
    for (let i = 0; i < 6; i++) { // Newton: from a guess to the place that falls there
      const p = MAP.near(id, lat, lon), a = MAP.near(id, lat + e, lon), b = MAP.near(id, lat, lon + e), u = x + w / 2 - p[0], v = y + h / 2 - p[1];
      const ax = (a[0] - p[0]) / e, ay = (a[1] - p[1]) / e, bx = (b[0] - p[0]) / e, by = (b[1] - p[1]) / e, d = ax * by - bx * ay;
      lat += (u * by - bx * v) / d; lon += (ax * v - ay * u) / d;
    }
    return (middles[id] = [lat, lon]);
  }
  /** where the main part of a country is on the globe on the screen; null if it can't be seen */
  function landRect(id) {
    if (!globe.ready || !ball.clientWidth) return null;
    const { x, y, z, R } = globe.place(...middle(id)), { main: [, , w, h], k } = MAP.lands[id], s = (R / k) * Math.sqrt(Math.max(0, z));
    return z > 0.25 && x > 0 && x < innerWidth && y > 0 && y < innerHeight ? { left: x - (w * s) / 2, top: y - (h * s) / 2, width: w * s, height: h * s } : null;
  }
  /** the transform that lays an enlarged country over its place on the globe */
  function onMap(el, id, r) {
    const b = el.getBoundingClientRect(), { main: [x, y, w, h], size: [W] } = MAP.lands[id], u = b.width / W, k = Math.sqrt((r.width * r.height) / (w * u * h * u));
    return `translate(${r.left + r.width / 2 - b.left - (x + w / 2) * u * k}px,${r.top + r.height / 2 - b.top - (y + h / 2) * u * k}px) scale(${k})`;
  }
  function showResume() { if (finish) finish(); raise(Views.resume(), "for-resume", begin("resume"), "#/resume"); }
  function showPhone() { if (finish) finish(); raise(Views.phone(), "for-phone", begin("phone"), "#/phone"); }

  const tracks = $$(".fav");
  /** takes a country off the globe, or puts it back (null), a moment after what covers it has come or gone */
  let leaving = 0;
  function leave(id, ms) {
    const go = () => { if (globe.gone !== id) { globe.gone = id; globe.draw(); } };
    clearTimeout(leaving); if (ms && !still) leaving = setTimeout(go, ms); else go();
  }
  /** while something is open, its place on the wall or the globe is empty */
  function mark(out) {
    const record = out && !!open && (open.kind === "projects" || open.kind === "experience");
    for (const f of tracks) f.classList.toggle("is-out", record && open.from === f);
    recs.forEach((el, i) => { const gone = record && open.from === el; if (el.classList.toggle("is-out", gone) !== !!el.gone) { el.gone = gone; if (hung) light.hang(i, !gone, gone ? 0 : 0.4); } });
    leave(out && open?.kind === "travel" ? open.id : null, out ? 100 : 0);
  }

  /* the page stands still while something is open, and its scrollbar with it: a copy takes the place of the real one */
  const gutter = Object.assign(document.createElement("div"), { className: "track", inert: true, innerHTML: "<i></i>" });
  function mirror() {
    if (!gutter.isConnected) return;
    gutter.firstChild.style.height = root.scrollHeight + "px";
    gutter.scrollTop = scrollY;
  }
  function lock(yes) {
    const gap = innerWidth - root.clientWidth; // none where scrollbars float over the page
    if (yes && !root.classList.contains("locked")) { root.style.setProperty("--gap", gap + "px"); if (gap) stage.before(gutter); }
    if (!yes) gutter.remove();
    root.classList.toggle("locked", yes);
    reel.sync();
    globe.play(!yes);
    page.inert = yes;
    mirror();
  }

  /** at once: when a link has already taken the page somewhere else */
  let finish = null; // while something is on its way back: ends that at once
  function close(atOnce) {
    atOnce = atOnce === true;
    if (finish && atOnce) return finish();
    if (!open || finish) return;
    const { kind, id, opener } = open;
    hideTip();
    stage.classList.add("closing");
    if (!atOnce) history.replaceState(null, "", home.hidden ? tabLink() : location.pathname + location.search);
    const done = finish = () => {
      if (finish !== done) return;
      finish = null;
      mark(false);
      open = null;
      Glass.unmount(stage);
      liquid.end($(".veil", stage));
      stage.innerHTML = "";
      stage.className = "";
      lock(false); soon();
      if (opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    };
    if (still || atOnce) return done();
    if (kind === "travel") {
      globe.face(...middle(id), true); // it goes back to a place in plain view
      const piece = $(".land-piece", stage), to = $(".scene", stage).scrollTop < innerHeight * 0.4 && landRect(id);
      if (to) { leave(null, 390); spin(piece, [{ opacity: 1 }, { opacity: 1, offset: 0.78 }, { opacity: 0 }], 520, { easing: "linear", fill: "forwards" }); }
      return void spin(piece, [to ? { transform: "none" } : { transform: "none", opacity: 1 }, to ? { transform: onMap(piece, id, to) } : { transform: "none", opacity: 0 }], to ? 520 : 300, { easing: to ? "cubic-bezier(.5,0,.2,1)" : "ease", fill: "forwards" }).finished.then(done);
    }
    if (kind === "resume") return void spin($(".folder", stage), [{ transform: "none", opacity: 1 }, { transform: "translateY(60px)", opacity: 0 }], 440, { easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" }).finished.then(done);
    if (kind === "phone") return void spin($(".number", stage), [{ transform: "none", opacity: 1 }, { transform: "scale(.95)", opacity: 0 }], 260, { easing: "ease", fill: "forwards" }).finished.then(done);
    mark(false); // everything fades out (css), and what it came from is back in its place
    for (const el of $$(".fav-deck, .rec-sleeve", open.from)) spin(el, [{ opacity: 0 }, { opacity: 1 }], 420, { easing: "ease" });
    setTimeout(done, 340);
  }
  function step(n) {
    if (!open || /^(resume|phone)$/.test(open.kind) || stage.classList.contains("closing")) return;
    if (open.kind === "travel") { const list = LISTS.travel, i = list.findIndex((x) => x.id === open.id); show("travel", list[(i + n + list.length) % list.length].id); }
    else if (n) show(...beside(open.kind, open.id, n));
    else return paused(!$(".deck", stage).classList.contains("paused"));
    $(`[data-step="${n}"]`, stage).focus({ preventScroll: true });
  }

  document.addEventListener("click", (e) => {
    const t = e.target, hit = (q) => t.closest(q);
    const skill = hit("[data-skill]"), hold_ = hit("[data-hold]"), opener = hit("[data-open]"), stepper = hit("[data-step]"), zoom = hit("[data-zoom]"), land = hit("[data-land]"), spot = hit("[data-spot]"), turn = hit("[data-track]");
    if (skill) return playTrack(skill.dataset.skill);
    if (turn) return nextTrack(+turn.dataset.track);
    if (hit("[data-lift]")) return lift();
    if (hold_) return hold();
    if (t === ball) return void (!grip?.moved && under(e).land && show("travel", under(e).land));
    const box = hit(".land-piece"), town = box && cityAt(box, e);
    if (land) return show("travel", land.dataset.land);
    if (box) return point(town); // on a country: a tap names the city
    if (spot) return $(".land-shots", stage).scrollIntoView({ behavior: still ? "instant" : "smooth" });
    if (opener) return show(...opener.dataset.open.split("/"), opener);
    if (hit("[data-resume]")) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // still a normal link for opening in a new tab
      e.preventDefault();
      return showResume();
    }
    if (hit("[data-phone]")) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      return showPhone();
    }
    if (stepper) return step(+stepper.dataset.step);
    if (hit(".shut") || t.matches(".veil, .scene")) return close();
    if (zoom) {
      const big = $(".desk").classList.toggle("big");
      zoom.setAttribute("aria-pressed", big);
      zoom.textContent = big ? "Zoom out" : "Zoom in";
    }
  });
  document.addEventListener("keydown", (e) => {
    if (!open) { // the card beside the record player
      if (track && e.key === "Escape") lift();
      if (track && card.contains(document.activeElement) && /^Arrow(Left|Right)$/.test(e.key)) nextTrack(e.key === "ArrowRight" ? 1 : -1);
      return;
    }
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "Tab") { // keep focus inside the pop-up
      const all = $$("a[href], button, [tabindex='0']", stage).filter((x) => !x.closest("[inert]") && getComputedStyle(x).visibility === "visible"), f = document.activeElement, end = e.shiftKey ? all[0] : all[all.length - 1];
      if (f === end || (e.shiftKey && f.id === "stage-title")) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0]).focus(); }
    }
  });

  /* ---------------- The glass globe on the travel tab: turned by hand, and what is under the pointer ---------------- */
  const ball = $(".at-globe canvas"), spot = $(".at-spot"), towns = S.travel.flatMap((c) => c.cities.map((city) => ({ lat: city[1], lon: city[2], shines: !!city[4], label: Views.label(c, city), of: c.id })));
  globe = new Globe(ball, { cities: towns, lands: LISTS.travel.map((c) => c.id), still, onframe: follow });
  globe.night = root.dataset.theme === "dark" ? 1 : 0;
  globe.play(true);
  if (!globe.works) $(".atlas").classList.add("no-globe"); // a picture of it, and the countries as buttons
  /** the city and the visited country under the pointer */
  function under(e) {
    const i = globe.cityAt(e.clientX, e.clientY), land = i < 0 ? globe.landAt(e.clientX, e.clientY) : towns[i].of;
    return { i, land, on: land !== undefined };
  }
  /** the label over a dot goes round with it */
  function follow() {
    if (globe.town == null) return;
    const c = globe.city(globe.town), b = ball.getBoundingClientRect();
    if (c.z < 0.08) return nameCity(null);
    spot.style.translate = `${(c.x - b.left).toFixed(1)}px ${(c.y - b.top).toFixed(1)}px`;
    showTip(spot);
  }
  /** that city grows and says its name; null: none does */
  function nameCity(i) {
    if (i === (globe.town ?? null)) return;
    globe.town = i;
    if (i === null) hideTip(); else { spot.dataset.tip = towns[i].label; tipFor = null; }
    if (still || i !== null) globe.draw();
  }
  function rest() { globe.rest = false; globe.show(null); nameCity(null); }
  let grip = null; // the hand on it: { x, y, t, moved, down }
  ball.addEventListener("pointerdown", (e) => { if (e.button) return; grip = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: false, down: true }; globe.held = true; globe.vx = globe.vy = 0; });
  ball.addEventListener("pointermove", (e) => {
    if (grip?.down) {
      const dx = e.clientX - grip.x, dy = e.clientY - grip.y;
      if (!grip.moved && Math.hypot(dx, dy) < 5) return;
      if (!grip.moved) { grip.moved = true; ball.setPointerCapture(e.pointerId); ball.style.cursor = "grabbing"; rest(); }
      globe.drag(dx, dy, (e.timeStamp - grip.t) / 1000);
      return void Object.assign(grip, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    }
    if (e.pointerType !== "mouse") return;
    const { i, land, on } = under(e);
    globe.rest = !!land; globe.show(land || null); nameCity(i < 0 ? null : i);
    ball.style.cursor = land ? "pointer" : on ? "grab" : "";
  });
  for (const end of ["pointerup", "pointercancel"]) ball.addEventListener(end, (e) => {
    if (!grip?.down) return;
    grip.down = globe.held = false; ball.style.cursor = "";
    if (e.timeStamp - grip.t > 70) globe.vx = globe.vy = 0; // it was stopped before it was let go
  });
  ball.addEventListener("pointerleave", () => { if (!grip?.down) rest(); });
  /* with the keys: the names of the countries are buttons, and the globe turns to the one that has the focus */
  $(".at-list").addEventListener("focusin", (e) => { const id = e.target.dataset.land; if (id && e.target.matches(":focus-visible")) { globe.face(...middle(id)); globe.show(id); globe.rest = true; } });
  $(".at-list").addEventListener("focusout", rest);
  /** dots that would cover each other move apart until they only touch, whatever the size of the map */
  function spread(box) {
    const W = box.clientWidth, H = box.clientHeight, all = [...box.children]; if (!W) return;
    const wide = all.map((c) => (c.offsetWidth / 1.6) * 0.55), at = all.map((c) => [(c.dataset.x / 100) * W, (c.dataset.y / 100) * H]);
    for (let n = 0; n < 80; n++) at.forEach((a, i) => at.slice(i + 1).forEach((b, j) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = Math.max(0, wide[i] + wide[i + 1 + j] - d) / 2 / d;
      a[0] -= dx * k; a[1] -= dy * k; b[0] += dx * k; b[1] += dy * k;
    }));
    all.forEach((c, i) => { c.style.setProperty("--x", ((at[i][0] / W) * 100).toFixed(3)); c.style.setProperty("--y", ((at[i][1] / H) * 100).toFixed(3)); });
  }
  const spreads = new ResizeObserver((es) => es.forEach((e) => spread(e.target)));
  /** the city nearest to the pointer, if one is near */
  function cityAt(box, e) {
    let best = null, near = 24;
    for (const c of $$(".city", box)) { const b = c.getBoundingClientRect(), d = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2); if (d < near) { near = d; best = c; } }
    return best;
  }
  /** that city grows and says its name; null: none does */
  let town = null;
  function point(c) {
    if (town && town !== c) town.classList.remove("lit");
    town = c;
    if (!c) return hideTip();
    c.classList.add("lit"); showTip(c);
  }
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const box = e.target.closest(".land-piece"), name = e.target.closest(".land-cities li"), c = box ? cityAt(box, e) : name ? $$(".land-piece .city")[name.dataset.city] : null;
    if (c !== town) point(c);
  });
  const reel = new Reel($(".reel"), { still });

  /* ---------------- The glass label that floats by what you point at ---------------- */
  let tipFor = null;
  function showTip(el) {
    if (tipFor !== el) { tipFor = el; tip.innerHTML = `<span>${el.dataset.tip}</span>`; }
    const b = el.getBoundingClientRect(), w = tip.offsetWidth, above = b.top - tip.offsetHeight - 20;
    tip.style.left = Math.max(10, Math.min(innerWidth - w - 10, b.left + b.width / 2 - w / 2)) + "px";
    tip.style.top = (above > 10 ? above : b.bottom + 12) + "px";
    tip.classList.add("on");
  }
  function hideTip() { tipFor = null; tip.classList.remove("on"); }
  document.addEventListener("pointerover", (e) => {
    const el = e.target.closest("[data-tip]");
    if (el && e.pointerType === "mouse") showTip(el); else if (!el && !town && globe.town == null) hideTip();
  });
  document.addEventListener("focusin", (e) => { const el = e.target.closest("[data-tip]"); if (el && el.matches(":focus-visible")) showTip(el); else if (!el) hideTip(); });
  addEventListener("scroll", () => { point(null); nameCity(null); }, { passive: true, capture: true });

  /* ---------------- Two pages: the photo stays while the rest changes around it ---------------- */
  let kept = 0, left = null;
  addEventListener("popstate", () => { left = home.hidden ? null : scrollY; }); // on Back and Forward the browser moves the page before it says where to
  const TITLES = { home: "Home | " + S.profile.name, about: "About | " + S.profile.name };
  document.title = TITLES.home;
  function turnTo(name, quick) {
    if ((name === "about") === home.hidden) return;
    cancelAnimationFrame(gliding); // a glide on the page that goes must not move the one that comes
    const swap = () => {
      if (name === "about") { kept = left ?? scrollY; left = null; }
      home.hidden = name === "about"; about.hidden = name !== "about";
      root.dataset.page = name;
      document.title = TITLES[name];
      if (name === "about") { flow(); reach.classList.add("on"); about.style.setProperty("--head", $(".ab-head").offsetHeight + "px"); appear.again(about); }
      if (name === "home") { measure(); stay(kept); arrive(); if (table) paint(); } else { lift(); warm = false; scrollTo({ top: 0, behavior: "instant" }); }
    };
    const after = () => (name === "about" ? $("#about-title") : $(".me-link")).focus({ preventScroll: true });
    if (still || quick || !document.startViewTransition) { swap(); after(); }
    else {
      root.classList.add("turning");
      const v = document.startViewTransition(swap);
      v.updateCallbackDone.then(after);
      v.finished.finally(() => root.classList.remove("turning"));
    }
  }

  /* the tabs on the about page */
  const tabs = $$(".tab"), tabLink = () => { const t = $('.tab[aria-selected="true"]').dataset.tab; return t === "background" ? "#/about" : "#/about/" + t; };
  let tabAt = 0;
  function openTab(name) {
    const at = Math.max(0, tabs.findIndex((t) => t.dataset.tab === name));
    tabs.forEach((t, i) => { t.setAttribute("aria-selected", i === at); t.tabIndex = i === at ? 0 : -1; $("#panel-" + t.dataset.tab).hidden = i !== at; });
    tabs[0].parentElement.style.setProperty("--at", at);
    if (at !== tabAt && !about.hidden) { scrollTo({ top: 0, behavior: "instant" }); appear.again($("#panel-" + tabs[at].dataset.tab), $(".foot")); }
    tabAt = at;
  }
  tabs.forEach((t) => t.addEventListener("click", () => { openTab(t.dataset.tab); history.replaceState(null, "", tabLink()); }));
  openTab();

  /* ---------------- Links straight to a room or an item ---------------- */
  function route(first) {
    const [, sec, id] = location.hash.match(/^#\/?([\w-]+)(?:\/(.+))?$/) || [], quick = first === true;
    if (sec === "resume") return showResume();
    if (sec === "phone") return showPhone();
    if (open) close(true);
    if (track && !(sec === "skills" && id)) lift();
    if (sec === "about") {
      const [tab, land] = (id || "").split("/");
      openTab(tab); turnTo("about", quick);
      return land && show("travel", land);
    }
    turnTo("home", quick);
    if (!sec && location.hash) history.replaceState(null, "", location.pathname + location.search);
    if (sec === "favorites") { goTo(favTop); return history.replaceState(null, "", location.pathname + location.search); }
    if (!LISTS[sec] || sec === "travel") return;
    const half = sec === "projects" && $(`[data-side="${sec}"]`), y = sec === "skills" ? deskTop : half && half.offsetLeft < 60 ? Math.min(flyAt, roomTop + pins[1][1] + half.offsetTop - 70) : roomTop; // where the halves of the wall lie one above the other, to the right one
    if (!(sec === "skills" && aim === 1)) { scrollTo({ top: y, behavior: "instant" }); arrive(); }
    if (id) return show(sec, decodeURIComponent(id), null);
    history.replaceState(null, "", location.pathname + location.search);
  }
  addEventListener("hashchange", route);

  Glass.mount(document);
  setUpTable();
  measure();
  arrive();
  if (table) { table.p = 0.5; table.draw(); table.p = seen; paint(); } // drawn once out of sight, so the first flight starts without a hitch
  if (document.fonts) document.fonts.ready.then(() => { if (table) table.print(); relayout(); });
  addEventListener("load", () => {
    relayout();
    for (const it of [...LISTS.projects, ...LISTS.experience]) if (it.cover) new Image().src = it.cover; // ready before they are opened
  });
  route(true);
})();
