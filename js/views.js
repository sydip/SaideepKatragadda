/* ==========================================================================
   VIEWS — HTML for the two pages (home and about) and for whatever pops up.
   Home is one walk: the photo, four favorite records, the wall the records
   hang on, and the record player under it, whose record holds the skills.
   ========================================================================== */
(function () {
  const S = window.SITE, C = window.Covers, M = window.MAP;
  const P = S.profile;
  const icon = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
    prev: icon('<path class="f" d="M18 6v12L9 12zM6 6h2v12H6z"/>'),
    next: icon('<path class="f" d="M6 6v12l9-6zM16 6h2v12h-2z"/>'),
    pause: icon('<path class="f p-pause" d="M7 6h3.4v12H7zM13.6 6H17v12h-3.4z"/><path class="f p-play" d="M8 5.5v13l10-6.5z"/>'),
    arrow: icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    down: '<svg class="ic" viewBox="0 0 16 26" aria-hidden="true"><path d="M8 2v21M2.5 17.5 8 23l5.5-5.5"/></svg>',
  };
  const LISTS = { skills: S.skillSets, projects: S.projects, experience: S.experience, travel: S.travel };
  const SIDES = [["experience", "Experience"], ["projects", "Projects"]]; // the two halves of the wall
  const STACK = ["ml", "languages", "frontend", "data", "tools", "backend"]; // the order of a record's tech stack
  const usedIn = (id) => new Set(S.skills.filter((k) => k.links.includes(id)).map((k) => k.name));
  const statText = (s) => (s.text != null ? s.text : s.value.toLocaleString("en-US") + (s.suffix || ""));
  const find = (kind, id) => LISTS[kind] && LISTS[kind].find((x) => x.id === id);
  const ext = (href) => (/^http/.test(href) ? ' target="_blank" rel="noopener"' : "");
  
  /** what the caption under a record says, and what else there is to know it by */
  const words = (kind, it) => (kind === "projects" ? [it.name, it.kicker] : [it.role, it.org]);

  /** an opened record: on a player like the favorites', wearing its cover */
  const deck = (it) => `<i class="tt-body"></i><div class="deck-disc">${C.picture(it)}</div><i class="tt-arm"></i>`;
  /** a record on the wall, held by two clips: its sleeve, the record in it, and its name under it */
  const hung = (kind, it) => { const [name, more] = words(kind, it); return `<li><button class="rec" data-open="${kind}/${it.id}" aria-label="${name}, ${more}${it.upcoming ? ", upcoming" : ""}"><span class="rec-disc">${C.vinyl()}</span><span class="rec-sleeve">${C.album(it)}</span><span class="rec-clips"><i></i><i></i></span><b>${name}</b></button></li>`; };

  const noteOf = (name) => (S.skills.find((x) => x.name === name) || {}).note;
  /** one of the highlights: a record player seen from above with the record on it, and what it is */
  const favorite = ({ open, note }, i) => {
    const [kind, id] = open.split("/"), it = find(kind, id), name = C.title(it);
    return `<li class="rise" style="--i:${i}"><button class="fav" data-open="${open}" aria-label="${name}, ${note}"><span class="fav-deck"><span class="fav-disc">${C.picture(it)}</span><i class="fav-arm"></i></span><b>${name}</b><small>${note.replace(/\S+-\S+/g, "<i>$&</i>")}</small></button></li>`;
  };

  /** the music bubble: which record it is, and back, pause and on through all roles and projects */
  const bar = () => `<span class="pl-art"></span><span class="pl-text"><b></b><small></small></span>
    <button data-step="-1" aria-label="Previous record">${I.prev}</button><button data-step="0" aria-label="Pause" class="pl-toggle">${I.pause}</button><button data-step="1" aria-label="Next record">${I.next}</button>`;

  /** where else they are, as round buttons with the logos of those places, beside the light switch */
  const reach = () => `<nav class="reach" aria-label="Contact">${[
    ["LinkedIn", `href="${P.linkedin}"${ext(P.linkedin)}`, "0 0 24 24", '<path fill="#fff" d="M2.4 2.4h19.2v19.2H2.4z"/><path fill="#0a66c2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>'],
    ["GitHub", `href="${P.github}"${ext(P.github)}`, "0 0 16 16", '<path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>'],
    ["Resume", `href="${P.resume}" data-resume`, "0 0 24 24", '<path fill="var(--green)" d="M5.6 0h8.6L21 6.8v14.8a2.4 2.4 0 0 1-2.4 2.4h-13a2.4 2.4 0 0 1-2.4-2.4V2.4A2.4 2.4 0 0 1 5.6 0z"/><path fill="#0f7a37" d="M14.2 0 21 6.8h-5a1.8 1.8 0 0 1-1.8-1.8z"/><path fill="#fff" d="M9.3 6.2a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zM5.8 14.3c0-1.9 1.5-3 3.5-3s3.5 1.1 3.5 3zM6.6 16.7h11v1.5h-11zM6.6 19.5h8v1.5h-8z"/>'],
    ["Gmail", `href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=${P.email}" target="_blank" rel="noopener"`, "52 42 88 66", '<path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.690 6 6 6"/><path fill="#34a853" d="M120 108h14c3.320 0 6-2.690 6-6V59l-20 15"/><path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.420-8.470-11.650-14.4-7.200"/><path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/><path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.940-4.450-14.4-.220-14.4 7.200"/>'],
  ].map(([name, to, box, art], i) => `<a class="glass" data-glass="soft" style="--i:${i}" ${to} aria-label="${name}" data-tip="${name}"><svg viewBox="${box}" aria-hidden="true">${art}</svg></a>`).join("")}</nav>`;

  /* ---------- Pieces of the pages ---------- */
  const photo = `<img src="${P.photo}" width="820" height="820" alt="${P.name} beside a fountain at night">`;
  /** green curves round the photo: three rings of two, shorter and thinner outwards, like sound coming off it. Each ring turns by itself, the other way than the one next to it. The photo's radius is 80 */
  const curves = (() => {
    const at = (r, a) => `${(100 + r * Math.cos((a * Math.PI) / 180)).toFixed(2)} ${(100 + r * Math.sin((a * Math.PI) / 180)).toFixed(2)}`;
    const arc = (r, wide, mid, long, i) => `<path pathLength="1" style="--i:${i}" stroke-width="${wide}" d="M${at(r, mid - long / 2)}A${r} ${r} 0 ${long > 180 ? 1 : 0} 1 ${at(r, mid + long / 2)}"/>`;
    const ring = ([r, w, a, b, turn, back], i) => `<svg viewBox="0 0 200 200" style="--turn:${turn}s;--way:${back ? "reverse" : "normal"}">${i ? "" : '<circle cx="100" cy="100" r="82.6"/>'}${arc(r, w, -48, a, i)}${arc(r, w, 132, b, i + 1)}</svg>`;
    return `<div class="curves" aria-hidden="true">${[[87.4, 4, 172, 104, 34, false], [93, 3.1, 126, 72, 24, true], [97.8, 2.3, 88, 46, 17, false]].map(ring).join("")}</div>`;
  })();
  const side = ([kind, name]) => `<section class="side" data-side="${kind}" aria-labelledby="side-${kind}"><h3 id="side-${kind}">${name}</h3><ul>${LISTS[kind].map((it) => hung(kind, it)).join("")}</ul></section>`;
  const focusRow = (f, i) => {
    const [kind, id] = f.open.split("/"), it = find(kind, id);
    return `<li class="mz late"><button class="row" data-open="${f.open}">
      <span class="row-n">${String(i + 1).padStart(2, "0")}</span>
      <span class="row-t">${f.title}</span>
      <span class="row-d">${f.text}</span>
      <span class="row-f"><b>${f.figure}</b>${f.label}</span></button></li>`;
  };
  const block = (h, body) => `<section class="part"><i class="seam"></i><div class="wrap"><div class="block mz"><h2>${h}</h2><div>${body}</div></div></div></section>`;

  const home = () => `
    <div id="pg-home">
      <a class="skip" href="#favorites">Skip to highlights</a><a class="skip" href="#projects">Skip to projects and experience</a><a class="skip" href="#skills">Skip to skills</a>
      <section class="hero wrap" id="home">
        <div class="hero-copy">
          <h1 aria-label="${P.name}"><span class="line"><span>${P.first}</span></span><span class="line"><span>${P.last}</span></span></h1>
          <dl class="facts">
            <div><dt>Building as a</dt><dd class="roles" data-longest="${P.buildingAs.reduce((a, b) => (b.length > a.length ? b : a))}"><span class="role" role="img" aria-label="${P.buildingAs.join(", ")}"><span class="role-now" aria-hidden="true"></span><span class="role-eq" aria-hidden="true"></span></span></dd></div>
            <div><dt>Studying</dt><dd>Computer Science, Texas A&amp;M</dd></div>
            <div><dt>${P.location}</dt><dd class="time"></dd></div>
          </dl>
          <p class="links">
            <a href="${P.resume}" data-resume>Resume</a>
            <a href="${P.linkedin}"${ext(P.linkedin)}>LinkedIn</a>
            <a href="${P.github}"${ext(P.github)}>GitHub</a>
            <a href="mailto:${P.email}">Email</a>
          </p>
        </div>
        <figure class="me"><div class="me-ring"><a class="me-print" href="#/about" tabindex="-1" aria-hidden="true">${photo}</a>${curves}</div><figcaption><a class="me-link glass go" data-glass="soft" href="#/about">About me${I.arrow}</a></figcaption></figure>
      </section>

      <section class="hold" id="favorites" aria-labelledby="favs-title"><i class="seam"></i><div class="favs">
        <h2 class="rise" id="favs-title">Highlights</h2>
        <ul>${S.favorites.map(favorite).join("")}</ul>
      </div></section>

      <div class="walk" id="walk"><i class="seam"></i><div class="set">
        <section class="room" id="records" aria-label="Projects and experience">
          <canvas class="wall-light" aria-hidden="true"></canvas><canvas class="wall-liquid" aria-hidden="true"></canvas>
          <div class="hung">${SIDES.map(side).join("")}</div>
          <canvas class="plate" aria-hidden="true"></canvas>
          <button class="to-skills" aria-label="Skills: go down to the record player"><span aria-hidden="true">Skills${I.down}</span></button>
        </section>

        <!-- the record player under that wall: js/turntable.js draws it, scrolling flies there -->
        <section class="skills" id="skills" aria-labelledby="skills-title">
          <canvas class="sk-wall" aria-hidden="true"></canvas><canvas class="sk-view" aria-hidden="true"></canvas>
          <header><h2 id="skills-title">Skills</h2><p>Pick a track to play it.</p></header>
          <ol class="sk-tracks">${S.skillSets.map((c) => `<li><button data-skill="${c.id}">${c.name}</button></li>`).join("")}</ol>
          <div class="sk-card glass" data-glass="deep" role="region" aria-labelledby="sk-name" inert></div>
        </section>
      </div></div>
      <div class="ways"><button class="way glass" data-glass="soft" data-way="home">${I.arrow}Back to home</button><button class="way glass" data-glass="soft" data-way="on"><span data-to="favorites">Highlights</span><span data-to="room">Projects and experience</span><span data-to="skills">Skills</span>${I.arrow}</button></div>
    </div>`;

  /* ---------- Hobbies and travel ---------- */
  /** a picture in its frame, or what stands in for it until there is one */
  const frame = (src, alt, blank = "") => (src ? `<img src="${src}" alt="${alt}" loading="lazy" draggable="false">` : blank);
  /** the line below the last section of a tab */
  const last = `<div class="part last"><i class="seam"></i></div>`;
  const hobbies = () => `<ul class="prints wrap">${S.hobbies.map((h) => `
    <li class="print" style="--r:${h.shape}"><div class="pic mz${h.photo ? "" : " is-blank"}" data-as="levels">${frame(h.photo, h.title, `<svg class="sketch" viewBox="0 0 200 200" aria-hidden="true">${SKETCHES[h.id]}</svg>`)}</div><h2 class="mz">${h.title}</h2></li>`).join("")}</ul>${last}`;

  /** the outline of a country, for a slide without a photo */
  const outline = (id) => `<svg class="outline" viewBox="0 0 ${M.lands[id].size.join(" ")}" aria-hidden="true"><path d="${M.lands[id].near}"/></svg>`;

  /** what the label over a dot says: "Detroit, MI", "Doha, QAT" */
  const label = (c, [name, , , state]) => `${name}, ${state || c.short}`;
  /** the cities of some countries as dots over a map, those with a mark sparkle; `put` says where on it a latitude and longitude fall. js/app.js keeps them apart */
  const dots = (countries, put, [w, h]) => countries.flatMap((c) => c.cities.map((city) => {
    const [, lat, lon, , mark] = city, [x, y] = put(c.id, lat, lon), X = ((x / w) * 100).toFixed(3), Y = ((y / h) * 100).toFixed(3);
    return `class="city${mark ? " shines" : ""}" data-tip="${label(c, city)}" data-x="${X}" data-y="${Y}" style="--x:${X};--y:${Y}`;
  })).map((s, i) => `<i ${s};--i:${i}"></i>`).join("");
  /** where a photo was taken: "City, State, Country", or as much of it as is known */
  const where = (x, c) => [x.city, x.state, c.name].filter(Boolean).join(", ");
  const caption = (x, c) => `<p class="cap">${where(x, c)}</p>`;
  const travel = () => `
    <section class="atlas" aria-label="Globe with the cities I’ve been to">
      <div class="at-globe mz" data-as="spiral"><canvas aria-hidden="true"></canvas><i class="at-spot" aria-hidden="true"></i></div>
      <ul class="at-list wrap mz" aria-label="Countries I’ve been to">${S.travel.map((c) => `<li><button class="cap" data-land="${c.id}">${c.name}</button></li>`).join("")}</ul>
    </section>
    <section class="reel" aria-roledescription="carousel" aria-labelledby="reel-title"><i class="seam"></i>
      <div class="wrap"><h2 class="mz" id="reel-title">Highlights</h2></div>
      <div class="rl-track mz" data-as="beam"><ul class="rl-belt">${S.highlights.map((h) => { const c = find("travel", h.country); return `
        <li class="slide"><button class="pic${h.photo ? "" : " is-blank"}" data-land="${c.id}" aria-label="${where(h, c)}. Open ${c.name}">${frame(h.photo, "", outline(c.id))}</button>${caption(h, c)}</li>`; }).join("")}</ul></div>
      <div class="player glass" data-glass="soft" role="group" aria-label="Gallery">
        <button data-slide="-1" aria-label="Back">${I.prev}</button>
        <button data-slide="0" class="pl-toggle">${I.pause}</button>
        <button data-slide="1" aria-label="Forward">${I.next}</button>
      </div>
    </section>${last}`;

  /** the cities of a country: under the names of their states, both by the alphabet, or without states one after another. Those that sparkle have a star beside them. `data-city` is the number of the dot */
  const cityList = (c) => {
    const item = (city) => `<li data-city="${c.cities.indexOf(city)}">${city[0]}${city[4] ? `<i class="star" aria-hidden="true"></i>` : ""}</li>`, states = [...new Set(c.cities.map((x) => x[3]).filter(Boolean))].map((s) => [S.states[s] || s, s]).sort((a, b) => a[0].localeCompare(b[0]));
    if (!states.length) return `<ul class="land-cities">${c.cities.map(item).join("")}</ul>`;
    return `<div class="land-cities by-state">${states.map(([name, s]) => `<section><h3>${name}</h3><ul>${c.cities.filter((x) => x[3] === s).sort((a, b) => a[0].localeCompare(b[0])).map(item).join("")}</ul></section>`).join("")}</div>`;
  };

  /** a country off the map, as large as the screen allows, with the cities; under it the photos from there */
  function land(c) {
    const { near, size } = M.lands[c.id], [w, h] = size, own = [...S.highlights.filter((x) => x.photo && x.country === c.id), ...(c.photos || [])], none = !own.length;
    return `
      <div class="land-top${new Set(c.cities.map((x) => x[3])).size > 6 ? " many" : ""}">
        <div class="land-words"><h2 id="stage-title" tabindex="-1">${c.name}</h2>
          ${cityList(c)}
          <button class="land-go glass go" data-glass="soft" data-spot aria-label="See the photos"><span><i>See the </i>photos</span>${I.arrow}</button></div>
        <div class="land-piece" style="--ar:${(w / h).toFixed(4)}"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${near}"/></svg>
          <div class="cities" aria-hidden="true">${dots([c], M.near, size)}</div></div>
      </div>
      <section class="land-shots wrap"><h3>Photos</h3>${none ? `<p class="dim">Coming soon.</p>` : ""}
        <ul class="shots">${(none ? [{ r: 1.5 }, { r: 0.75 }, { r: 1.5 }] : own).map((x, i) => `<li style="--r:${x.r || 1.5}"><div class="pic${x.photo ? "" : " is-blank"}">${frame(x.photo, `${where(x, c)}, photo ${i + 1}`)}</div>${caption(x, c)}</li>`).join("")}</ul></section>`;
  }

  const about = () => {
    const E = S.education;
    const TABS = {
      background: ["Background", `
        <section class="ab-top wrap">
          <p class="statement mz">${P.about}</p>
          <figure class="me"><div class="me-ring"><div class="me-print mz" data-as="record">${photo}</div>${curves}</div></figure>
        </section>
        <section class="part"><i class="seam"></i><div class="wrap">
          <h2 class="sub mz late">Focused on</h2>
          <ul class="rows">${S.focus.map(focusRow).join("")}</ul></div></section>
        ${block("Education", `<p class="big">${E.school}</p><p>${E.degree}</p><p class="dim">${E.location}. ${E.dates}.</p>`)}
        ${block("Coursework", `<ul class="courses">${E.coursework.map((c) => `<li><span>${c.code}</span>${c.name}</li>`).join("")}</ul>`)}
        ${block("Organizations", `<ul class="courses">${E.organizations.map((o) => `<li>${o}</li>`).join("")}</ul>`)}
        ${last}`],
      hobbies: ["Hobbies", hobbies()],
      travel: ["Travel", travel()],
    };
    return `
    <div id="pg-about" hidden>
      <a class="back glass" data-glass="soft" href="#/">${I.arrow}Home</a>
      <header class="ab-head wrap">
        <h1 class="mz" id="about-title" tabindex="-1">About me</h1>
        <div class="tabs glass" data-glass="soft" role="tablist" aria-labelledby="about-title"><i aria-hidden="true"></i>${Object.entries(TABS).map(([id, [name]]) => `<button class="tab" role="tab" id="tab-${id}" data-tab="${id}" aria-controls="panel-${id}">${name}</button>`).join("")}</div>
      </header>
      ${Object.entries(TABS).map(([id, [, body]]) => `<div class="panel" role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}" hidden>${body}</div>`).join("")}
      <footer class="wrap"><div class="foot mz"><span>© ${new Date().getFullYear()} ${P.name}</span><a href="#/">Back to home</a></div></footer>
    </div>`;
  };

  window.Views = {
    find, deck, bar, reach, land, label, lists: LISTS, icons: I,
    page: () => home() + about(),

    /** the skills on track i of the record */
    track: (c, i, n) => `
      <header>
        <p class="sk-now"><i class="eq" aria-hidden="true"><u></u><u></u><u></u></i>Track ${i + 1} of ${n}</p>
        <h2 id="sk-name" tabindex="-1">${c.name}</h2>
        <p class="sk-line">${c.blurb}</p>
      </header>
      <ol class="sk-list">${c.skills.map((name, k) => `<li style="--i:${k}"><span>${name}${noteOf(name) ? `<small>${noteOf(name)}</small>` : ""}</span></li>`).join("")}</ol>
      <div class="player" role="group" aria-label="Tracks">
        <button data-track="-1" aria-label="Previous track: ${LISTS.skills[(i + n - 1) % n].name}">${I.prev}</button>
        <button data-hold class="pl-toggle" aria-label="Pause">${I.pause}</button>
        <button data-track="1" aria-label="Next track: ${LISTS.skills[(i + 1) % n].name}">${I.next}</button>
      </div>
      <button class="shut" data-lift aria-label="Close">${I.close}</button>`,

    /** the glass panel beside an opened record */
    liner(kind, it) {
      if (it.upcoming) return `<h2 class="ln-next" id="stage-title" tabindex="-1">${it.upcoming}</h2>`;
      const used = usedIn(it.id);
      const stack = STACK.map((id) => find("skills", id)).map((c) => ({ name: c.name, skills: c.skills.filter((k) => used.has(k)) })).filter((c) => c.skills.length);
      const isP = kind === "projects";
      return `
        <h2 id="stage-title" tabindex="-1">${isP ? it.name : it.role}</h2>
        <p class="ln-sub">${isP ? it.kicker : it.org}</p>
        ${isP ? "" : `<p class="ln-meta">${it.dates}<br>${it.location}</p>`}
        ${isP && it.github ? `<a class="ln-link" href="${it.github}" target="_blank" rel="noopener">View on GitHub</a>` : ""}
        <ul class="ln-list">${it.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
        ${it.stats ? `<dl class="ln-stats">${it.stats.map((s) => `<div><dd>${statText(s)}</dd><dt>${s.label}</dt></div>`).join("")}</dl>` : ""}
        ${stack.length ? `<h3>${isP ? "Tech stack" : "Skills used"}</h3><dl class="ln-stack">${stack.map((c) => `<div><dt>${c.name}</dt><dd>${c.skills.join(", ")}</dd></div>`).join("")}</dl>` : ""}`;
    },

    /** the resume, as a page held in glass */
    resume: () => `
      <div class="folder glass" data-glass="deep">
        <header>
          <h2 id="stage-title" tabindex="-1">Resume</h2>
          <button class="fo-btn" data-zoom aria-pressed="false">Zoom in</button>
          <a class="fo-btn" href="${P.resume}" download>Download<span> PDF</span></a>
          <button class="shut" aria-label="Close">${I.close}</button>
        </header>
        <div class="desk" tabindex="0" aria-label="Resume page"><div class="paper">
          <img src="${P.resumePage}" width="1700" height="2200" alt="${P.name}’s one-page resume: education, technical skills, experience and projects">
          ${P.resumeLinks.map(([href, x, w]) => `<a href="${href}"${ext(href)} aria-label="${href.replace(/^(mailto:|https:\/\/(www\.)?)/, "")}" style="left:${x}%;width:${w}%"></a>`).join("")}
        </div></div>
      </div>`,
  };
})();
