/* ==========================================================================
   TURNTABLE — the record player on its cabinet under the wall of records,
   drawn live in 3D (WebGL). Scrolling flies the camera from where the wall is
   seen straight on to right above the record, whose six tracks are the six
   sections of skills. wall() bends the page's own drawing of the wall along
   on the way. At night the glowing clips on the wall (js/lamps.js) shine on it.
   Lengths are metres. x runs along the front of the player to the right,
   y up, z towards whoever stands at it. 0 is the cabinet top under it.
   ========================================================================== */
(function () {
  const { PI, sin, cos, sqrt, acos, atan2, min, max, abs, hypot, exp, log, floor } = Math;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = (t) => t * t * (3 - 2 * t), softer = (t) => t * t * t * (t * (t * 6 - 15) + 10);

  /* ---------- Measurements ---------- */
  const ROOM = { y: 0.4, z: 0.25 }; // the player stands in the middle of the room, this high and this far off the wall
  const SEEN = { foot: -0.33, eye: 1.42, dist: 3.5 }; // where the wall is seen from; foot: the height on the wall that is at the lower edge then
  const REC = { x: -0.04, y: 0.141, r: 0.1505, label: 0.0503, from: 0.1475, to: 0.0565 }; // the record; its tracks run from the rim inwards
  const ARM = { x: 0.168, y: 0.168, z: -0.118, reach: 0.253, rest: 0.82 }; // the tonearm's pivot, how far away its needle is, the angle it is parked at
  const AWAY = hypot(ARM.x - REC.x, ARM.z), LINE = atan2(REC.x - ARM.x, -ARM.z); // pivot to spindle: distance and direction
  const BOX = { wide: 1.72, high: 0.3, back: -0.23, front: 0.23, r: 0.045, thick: 0.02 }; // the cabinet's frame
  const NEAR = 1.35; // how close the camera comes
  const track = (i, n) => REC.from - ((REC.from - REC.to) * i) / n; // outer edge of track i
  const angleAt = (r) => acos((ARM.reach ** 2 + AWAY ** 2 - r * r) / (2 * ARM.reach * AWAY)); // the arm's angle when its needle is r from the spindle

  /* ---------- Shapes: lists of triangles [x,y,z]×3, smoothed afterwards ---------- */
  const quads = (rows, out = []) => { // rows of points, joined up
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < rows[i].length; j++) { const a = rows[i][j], b = rows[i + 1][j], c = rows[i + 1][j + 1], d = rows[i][j + 1]; out.push(a, b, c, a, c, d); }
    return out;
  };
  /** a profile of [radius, height] turned about the upright axis, from the bottom up and in */
  const lathe = (prof, seg = 72, x = 0, z = 0) => quads(prof.map(([r, y]) => Array.from({ length: seg + 1 }, (_, i) => { const a = (-i / seg) * 2 * PI; return [x + r * cos(a), y, z + r * sin(a)]; })));
  const ringOf = (w, d, r, k = 7) => { // a rectangle with round corners
    const o = [];
    for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, 1.5 * PI]]) for (let i = 0; i <= k; i++) { const a = a0 + (i / k) * (PI / 2); o.push([sx * (w / 2 - r) + r * cos(a), sz * (d / 2 - r) + r * sin(a)]); }
    return [...o, o[0]];
  };
  /** a block with round corners and softened edges */
  function block(w, h, d, { r = 0.002, e = 0.0008, x = 0, y = 0, z = 0, k = 7 } = {}) {
    const rows = [], put = (inset, up) => rows.push(ringOf(w - 2 * inset, d - 2 * inset, max(r - inset, 0.0002), k).map(([a, b]) => [x + a, y + up, z + b]).reverse());
    for (let i = 0; i <= 4; i++) { const a = (i / 4) * (PI / 2); put(e * (1 - sin(a)), e * (1 - cos(a))); }
    for (let i = 0; i <= 4; i++) { const a = (i / 4) * (PI / 2); put(e * (1 - cos(a)), h - e * (1 - sin(a))); }
    const cap = (row, up) => { const c = [x, y + up, z]; for (let i = 0; i + 1 < row.length; i++) up ? out.push(c, row[i], row[i + 1]) : out.push(c, row[i + 1], row[i]); }, out = quads(rows);
    cap(rows[0], 0); cap(rows[rows.length - 1], h);
    return out;
  }
  const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  /** a pipe along a path; `prof`: [distance along, radius] instead of one radius */
  function pipe(path, rad, seg = 16) {
    const rows = path.map((p, i) => {
      const t = unit(minus(path[min(i + 1, path.length - 1)], path[max(i - 1, 0)])), n = unit(cross(abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], t)), b = cross(t, n), r = Array.isArray(rad) ? rad[i] : rad;
      return Array.from({ length: seg + 1 }, (_, j) => { const a = (j / seg) * 2 * PI; return plus(plus(p, n, r * cos(a)), b, r * sin(a)); });
    });
    const out = quads(rows), end = (row, c, way) => { for (let j = 0; j < seg; j++) way ? out.push(c, row[j], row[j + 1]) : out.push(c, row[j + 1], row[j]); };
    end(rows[0], path[0], false); end(rows[rows.length - 1], path[path.length - 1], true);
    return out;
  }
  /** something turned on a lathe, lying along a direction */
  const lying = (from, dir, prof, seg = 40) => pipe(prof.map(([, t]) => plus(from, dir, t)).map((p, i) => plus(p, dir, i * 1e-7)), prof.map(([r]) => r), seg);
  const curve = (pts, n) => { // a smooth line through points
    const at = (i) => pts[clamp(i, 0, pts.length - 1)], out = [];
    for (let i = 0; i + 1 < pts.length; i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
    return [...out, pts[pts.length - 1]];
  };
  /** points with normals: faces that meet at less than `crease` are shaded as one surface */
  function smoothed(tri, crease = 0.8) {
    const n = tri.length, face = [], near = new Map(), out = new Float32Array(n * 6), key = (p) => `${Math.round(p[0] * 2e5)},${Math.round(p[1] * 2e5)},${Math.round(p[2] * 2e5)}`, keys = tri.map(key);
    for (let i = 0; i < n; i += 3) { const c = cross(minus(tri[i + 1], tri[i]), minus(tri[i + 2], tri[i])), l = hypot(...c); face.push({ n: l ? c.map((v) => v / l) : [0, 0, 0], a: l }); }
    for (let i = 0; i < n; i++) { if (!near.has(keys[i])) near.set(keys[i], []); near.get(keys[i]).push(face[floor(i / 3)]); }
    let k = 0;
    for (let i = 0; i < n; i += 3) {
      const f = face[i / 3]; if (f.a < 1e-13) continue;
      for (let j = 0; j < 3; j++) { let s = [0, 0, 0]; for (const g of near.get(keys[i + j])) if (dot(g.n, f.n) > crease) s = plus(s, g.n, g.a); out.set([...tri[i + j], ...unit(s)], k); k += 6; }
    }
    return out.subarray(0, k);
  }

  /* ---------- The player, and what it stands on ----------
     [what it is made of, what it moves with, triangles]. Made of: see PAINT and the shader. */
  function parts() {
    const P = [], add = (mat, tri, move = "") => P.push([mat, move, tri]);
    const wall = (a, b, c, d) => [a, b, c, a, c, d];
    // the room: floor, wall, skirting board
    const F = -ROOM.y, B = -ROOM.z, W = 12;
    add("floor", wall([-W, F, SEEN.dist - ROOM.z - 0.1], [W, F, SEEN.dist - ROOM.z - 0.1], [W, F, B], [-W, F, B]));
    add("wall", wall([-W, F, B], [W, F, B], [W, 4.6, B], [-W, 4.6, B]));
    add("skirt", [...wall([-W, F, B + 0.014], [W, F, B + 0.014], [W, F + 0.056, B + 0.014], [-W, F + 0.056, B + 0.014]), ...wall([-W, F + 0.056, B + 0.014], [W, F + 0.056, B + 0.014], [W, F + 0.06, B], [-W, F + 0.06, B])]);
    // the cabinet: one board bent round into a frame, open to the front
    const { wide, high, back, front, r, thick } = BOX, ring = (inset, z) => ringOf(wide - 2 * inset, high - 2 * inset, r - inset, 12).map(([a, b]) => [a, b - high / 2, z]), e = 0.0016;
    add("frame", quads([ring(0, back), ring(0, front - e), ring(e * 0.3, front - e * 0.3), ring(e, front), ring(thick - e, front), ring(thick - e * 0.3, front - e * 0.3), ring(thick, front - e), ring(thick, front - 0.05)]));
    add("gap", wall([-wide / 2 + thick, thick - high, front - 0.03], [wide / 2 - thick, thick - high, front - 0.03], [wide / 2 - thick, -thick, front - 0.03], [-wide / 2 + thick, -thick, front - 0.03])); // what is dark behind the doors
    // in it two drawers, four doors under them, and between the two a long steel grip
    const across = wide - 2 * thick, face = (n, i, top, foot) => { const w = across / n, q = 0.0017; add("front", block(w - 2 * q, top - foot, 0.02, { r: 0.0008, e: 0.0014, x: -across / 2 + (i + 0.5) * w, y: foot, z: front - 0.018, k: 2 })); };
    for (let i = 0; i < 2; i++) face(2, i, -0.0222, -0.0975);
    for (let i = 0; i < 4; i++) face(4, i, -0.1205, high * -1 + 0.0222);
    const grip = [[-0.0982, 0.2195], [-0.1002, 0.2205], [-0.1022, 0.219], [-0.1105, 0.2085], [-0.1165, 0.206], [-0.1198, 0.2065]], gx = across / 2 - 0.0012;
    add("steel", quads(grip.map(([y, z]) => [[-gx, y, z], [gx, y, z]])));
    // two runners of steel under it
    for (const x of [-0.6, 0.6]) { add("steel", block(0.036, 0.008, 0.36, { r: 0.0015, e: 0.0012, x, y: F })); for (const z of [-0.176, 0.176]) add("steel", block(0.036, ROOM.y - high - 0.008, 0.008, { r: 0.001, e: 0.0008, x, y: F + 0.008, z })); }
    // the body: a slim foot, then the lacquered block
    add("satin", block(0.448, 0.02, 0.356, { r: 0.018, e: 0.002, y: 0.0255 }));
    add("lacquer", block(0.456, 0.0685, 0.364, { r: 0.022, e: 0.0045, y: 0.0455, k: 10 }));
    for (const x of [-0.175, 0.175]) for (const z of [-0.135, 0.135]) { add("satin", lathe([[0, 0], [0.024, 0], [0.026, 0.002], [0.026, 0.016]], 48, x, z)); add("steel", lathe([[0.026, 0.016], [0.0272, 0.0165], [0.0272, 0.0215], [0.026, 0.022], [0.02, 0.0265]], 48, x, z)); }
    // platter, slipmat, record, spindle
    const at = [REC.x, 0];
    add("satin", lathe([[0.05, 0.1135], [0.05, 0.1172]], 48, ...at));
    add("platter", lathe([[0.02, 0.1165], [0.1575, 0.1165], [0.16, 0.1185], [0.16, 0.1292], [0.1593, 0.1304], [0.1562, 0.1354], [0.1552, 0.1362], [0.15, 0.1364]], 160, ...at));
    add("felt", lathe([[0.1535, 0.1362], [0.1535, 0.1379], [0.1528, 0.1386], [0.14, 0.1388]], 160, ...at));
    add("record", lathe([[0.1497, 0.1388], [0.1505, 0.1394], [0.1505, 0.1404], [0.1498, 0.141], [0.0034, 0.141]], 160, ...at), "spin");
    add("steel", lathe([[0.0035, 0.138], [0.0035, 0.1495], [0.0031, 0.1512], [0.0019, 0.1524], [0, 0.1528]], 28, ...at), "spin");
    // start and stop, the two speeds, the pilot lamp, the adapter for singles in its corner
    add("satin", block(0.035, 0.0022, 0.035, { r: 0.003, x: -0.2, y: 0.1138, z: 0.153 }));
    add("steel", block(0.031, 0.0052, 0.031, { r: 0.0022, e: 0.0007, x: -0.2, y: 0.1138, z: 0.153 }));
    for (const x of [-0.166, -0.148]) add("steel", block(0.0145, 0.0034, 0.0095, { r: 0.0014, e: 0.0006, x, y: 0.1138, z: 0.1655 }));
    add("steel", lathe([[0.0118, 0.1138], [0.0118, 0.1155], [0.0096, 0.1165], [0.0096, 0.1262], [0.0088, 0.1275], [0, 0.128]], 40, -0.2, 0.108));
    add("lamp", block(0.0012, 0.0052, 0.0082, { r: 0.0004, e: 0.0003, x: -0.1912, y: 0.119, z: 0.1045, k: 2 }));
    add("steel", lathe([[0.0195, 0.1138], [0.0195, 0.1185], [0.0188, 0.1192], [0.0075, 0.1196], [0.0068, 0.119], [0.0042, 0.119], [0.0042, 0.1142], [0, 0.1142]], 56, -0.2, -0.152));
    // speed slider
    add("gap", block(0.0024, 0.0004, 0.106, { r: 0.001, e: 0.0001, x: 0.2015, y: 0.1139, z: 0.088, k: 3 }));
    add("steel", block(0.0165, 0.0086, 0.0125, { r: 0.0016, e: 0.0014, x: 0.2015, y: 0.1143, z: 0.088 }));
    add("lamp", block(0.0128, 0.0003, 0.0011, { r: 0.0003, e: 0.0001, x: 0.2015, y: 0.1229, z: 0.088, k: 1 }));
    // the tonearm's base: plate, height ring, collar, post; the lift and its lever; the rest
    const [px, py, pz] = [ARM.x, ARM.y, ARM.z];
    add("satin", lathe([[0.0385, 0.1138], [0.0385, 0.1158], [0.0378, 0.1165], [0.0318, 0.1167]], 88, px, pz));
    add("knurl", lathe([[0.0312, 0.1165], [0.0312, 0.1322], [0.0304, 0.1332], [0.0268, 0.1334]], 120, px, pz));
    add("steel", lathe([[0.0262, 0.1332], [0.0262, 0.1368], [0.0255, 0.1376], [0.018, 0.1378]], 80, px, pz));
    add("satin", lathe([[0.0152, 0.1376], [0.0152, 0.1468], [0.0142, 0.1478], [0, 0.148]], 56, px, pz));
    add("steel", lathe([[0.0062, 0.1138], [0.0062, 0.1196], [0.0055, 0.1203], [0, 0.1205]], 36, 0.2125, -0.0745));
    add("steel", pipe(curve([[0.1995, 0.128, -0.099], [0.2075, 0.1312, -0.0905], [0.2115, 0.1318, -0.0705], [0.2125, 0.1312, -0.056]], 6), 0.0016, 10)); add("satin", pipe([[0.2125, 0.1312, -0.0565], [0.2128, 0.131, -0.047]], 0.0026, 12));
    const rest = ARM.rest - 0, rd = [sin(LINE + rest), 0, cos(LINE + rest)], side = [-rd[2], 0, rd[0]], rp = [px + rd[0] * 0.0925 - side[0] * 0.004, 0, pz + rd[2] * 0.0925 - side[2] * 0.004];
    add("satin", lathe([[0.0062, 0.1138], [0.0062, 0.1155], [0.0036, 0.1168], [0.0036, 0.1566], [0, 0.1572]], 32, rp[0], rp[2]));
    add("satin", pipe(curve([plus([rp[0], 0.1672, rp[2]], side, -0.0068), plus([rp[0], 0.1602, rp[2]], side, -0.0066), plus([rp[0], 0.1568, rp[2]], side, -0.002), plus([rp[0], 0.1568, rp[2]], side, 0.002), plus([rp[0], 0.1602, rp[2]], side, 0.0066), plus([rp[0], 0.1652, rp[2]], side, 0.0068)], 5), 0.0016, 10));
    // the arm itself, drawn as if it pointed along +x from its pivot at 0; y is still height, z to its right
    const a = "arm", h = py;
    for (const z of [-0.0135, 0.0135]) { add("satin", block(0.0165, 0.0285, 0.0042, { r: 0.0018, e: 0.0006, y: 0.1478, z }), a); add("steel", lying([0, h, z + Math.sign(z) * 0.002], [0, 0, Math.sign(z)], [[0.0042, 0], [0.0042, 0.0016], [0.0034, 0.0022], [0, 0.0023]], 24), a); }
    add("satin", block(0.0165, 0.004, 0.0308, { r: 0.0018, e: 0.0006, y: 0.1474 }), a);
    add("steel", lying([-0.012, h, 0], [1, 0, 0], [[0, 0], [0.0072, 0.0004], [0.0078, 0.001], [0.0078, 0.0228], [0.007, 0.0238], [0.0047, 0.024]], 36), a);
    const line = curve([[0.008, h, 0], [0.05, h, 0], [0.09, h, -0.0022], [0.132, h - 0.0012, -0.0136], [0.166, h - 0.0042, -0.0215], [0.19, h - 0.0074, -0.0212], [0.2085, h - 0.0098, -0.0163]], 9);
    add("steel", pipe(line, 0.0046, 22), a);
    const ha = 0.35, hd = [cos(ha), 0, sin(ha)], hs = [-sin(ha), 0, cos(ha)], tip = [ARM.reach, 0, 0], head = (f, s, y) => [tip[0] + hd[0] * f + hs[0] * s, y, tip[2] + hd[2] * f + hs[2] * s]; // headshell: turned to follow the groove
    const turned = (tri) => tri.map(([x, y, z]) => head(x, z, y));
    add("satin", lying(line[line.length - 1], unit(minus(line[line.length - 1], line[line.length - 4])), [[0.0047, -0.003], [0.0061, -0.0024], [0.0061, 0.0066], [0.005, 0.0074], [0, 0.0075]], 30), a);
    add("satin", turned(block(0.0385, 0.0026, 0.0182, { r: 0.0042, e: 0.0008, x: -0.0112, y: 0.1558 })), a);
    add("satin", turned(block(0.0105, 0.0042, 0.0098, { r: 0.0024, e: 0.001, x: -0.0345, y: 0.1552 })), a);
    add("steel", pipe(curve([head(-0.004, -0.0088, 0.1572), head(-0.001, -0.0142, 0.1574), head(0.0036, -0.0196, 0.1592), head(0.0084, -0.0216, 0.1626)], 6), 0.00105, 10), a);
    add("green", turned(block(0.0245, 0.0112, 0.0158, { r: 0.0022, e: 0.0009, x: -0.0078, y: 0.1448 })), a);
    add("satin", turned(block(0.0128, 0.0048, 0.0112, { r: 0.0016, e: 0.0006, x: -0.0018, y: 0.1436 })), a);
    add("steel", pipe([head(-0.0052, 0, 0.1456), head(0, 0, 0.1424), head(0.0001, 0, REC.y + 0.0001)], [0.0007, 0.0005, 0.0001], 8), a);
    for (const x of [-0.0158, 0.0002]) for (const z of [-0.0056, 0.0056]) add("steel", turned(lathe([[0.0016, 0.1582], [0.0016, 0.1592], [0, 0.1594]], 16, x, z)), a);
    // behind the pivot: the weight that balances it
    add("steel", lying([-0.01, h, 0], [-1, 0, 0], [[0.0052, 0], [0.0052, 0.062], [0.0044, 0.063], [0, 0.0631]], 28), a);
    add("dial", lying([-0.0255, h, 0], [-1, 0, 0], [[0.0055, 0], [0.0172, 0.0003], [0.018, 0.0011], [0.018, 0.0062], [0.0175, 0.0066]], 64), a);
    add("satin", lying([-0.0325, h, 0], [-1, 0, 0], [[0.0175, 0], [0.0196, 0.0004], [0.0204, 0.0014], [0.0204, 0.0205], [0.0194, 0.0216], [0.0125, 0.0218], [0.0118, 0.0212], [0.0055, 0.0212]], 72), a);
    return P;
  }

  /* ---------- What things look like: [by day, at night, roughness, metal] ---------- */
  const PAINT = {
    floor: ["#d9d7d3", "#161718", 1, 0], wall: ["#f7f7f8", "#121212", 1, 0], skirt: ["#f4f4f4", "#1a1a1b", 1, 0], frame: ["#8a5a3a", "#1a120c", 0.5, 0], front: ["#f1f0ed", "#1c1d1e", 0.32, 0], gap: ["#17120e", "#020202", 1, 0],
    lacquer: ["#0d0d0d", "#0a0a0a", 0.06, 0], satin: ["#161616", "#141414", 0.38, 0], knurl: ["#191919", "#171717", 0.34, 0], steel: ["#d2d2d2", "#bdbdbd", 0.2, 1], platter: ["#cfcfcf", "#b4b4b4", 0.26, 1], dial: ["#d8d8d8", "#c4c4c4", 0.3, 1],
    felt: ["#1ed760", "#1cc558", 1, 0], green: ["#1ed760", "#1cc558", 0.3, 0], lamp: ["#1ed760", "#1ed760", 1, 0], record: ["#0b0b0b", "#0a0a0a", 0.1, 0],
  };
  const KINDS = ["floor", "wall", "skirt", "frame", "gap", "lacquer", "satin", "knurl", "steel", "platter", "dial", "felt", "green", "lamp", "record", "front"];
  const linear = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

  const VERTEX = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n;
  uniform mat4 view, move; out vec3 P, N, Q;
  void main() { vec4 w = move * vec4(p, 1.); P = w.xyz; N = mat3(move) * n; Q = p; gl_Position = view * w; }`;

  const FRAGMENT = `#version 300 es
  precision highp float; precision highp int;
  in vec3 P, N, Q; out vec4 o;
  uniform vec3 eye, col; uniform vec2 look; uniform int kind;
  uniform float night, turn, ink, shown, count, solo; uniform float glow[8];
  uniform vec4 bar[4]; // the arm, as thick lines, for its shadow: ends, and the radius in w
  uniform sampler2D names, label, print;
  ${Lamps.GLSL}
  const vec3 KEY = vec3(-.4082, .8165, .4082);
  const vec2 MID = vec2(${REC.x}, 0.);
  float sat(float x) { return clamp(x, 0., 1.); }
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  float hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float cloud(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), f.x), mix(hash2(i + vec2(0., 1.)), hash2(i + 1.), f.x), f.y); }
  /* a board: q.x along its grain, q.y across from its middle, in metres. It is cut a little beside the heart of the log, so the year rings come up as long flames; fine pores run along it.
     Walnut, and the same walnut at night. The result's w: how much light it throws back */
  vec4 wood(vec2 q, float id, float broad) {
    float x = q.x + hash(id) * 23., heart = (hash(id + 9.) - .5) * broad * .9, bow = (cloud(vec2(x * .9, q.y * 3. + id)) - .5) * .05 + (cloud(vec2(x * 3.1, q.y * 17. + id)) - .5) * .009;
    float deep = .016 + .08 * cloud(vec2(x * .55, id * 3.7)), off = length(vec2(q.y - heart + bow, deep)), ring = 11. * pow(off * 9., .72) + 2.6 * cloud(vec2(x * .35, off * 26. + id)), f = fract(ring), w = fwidth(ring); // years are not all alike: wide ones and narrow ones
    float late = mix(smoothstep(.12, .88, f) * (1. - smoothstep(.93, 1., f)), .38, sat(w * 1.6 - .2)) * (.35 + .65 * cloud(vec2(x * 1.1 + 5., ring * .8)));
    float wp = fwidth(q.y) * 1300., pores = smoothstep(.60, .86, cloud(vec2(x * 38., q.y * 1300.))) * sat(1.3 - wp) * (1. - .75 * late), fine = (cloud(vec2(x * 5., q.y * 330.)) - .5) * sat(1.4 - wp * .25) + (cloud(vec2(x * 1.3, q.y * 60.)) - .5) * .9;
    float tone = 1. + (hash(id + 5.) - .5) * .13 + fine * .13;
    vec3 day = mix(vec3(.350, .176, .086), vec3(.150, .062, .027), late * .85) * tone;
    return vec4(mix(day, day * vec3(.052, .058, .066), night) * (1. - pores * mix(.34, .5, night)), 1. - .5 * pores - .25 * late);
  }
  float noise(float x) { float i = floor(x), f = x - i; return mix(hash(i), hash(i + 1.), f * f * (3. - 2. * f)); }

  /* the light a surface sees in direction d: a plain room, a long lamp overhead, the window far in front */
  float plain = 1., lamp = 1.; // how much of the room and of its lamps shows in what is being drawn
  float lights(vec3 p, vec3 d, float b) {
    float e = plain * mix(mix(.30, .62, smoothstep(-.7, .9, d.y)), mix(.008, .05, smoothstep(-.5, 1., d.y)), night);
    if (d.y > .03) {
      vec2 q = p.xz + d.xz * ((1.75 - p.y) / d.y); float w = .035 + b * 1.75 / d.y; vec2 a = abs(q - vec2(-1.05, -.72)) - vec2(.62, .30);
      e += lamp * mix(1.35, 1.0, night) * smoothstep(w, -w, a.x) * smoothstep(w, -w, a.y);
      a = abs(q - vec2(1.5, -.1)) - vec2(.36, .8); e += lamp * mix(.42, .20, night) * smoothstep(w * 1.6, -w * 1.6, a.x) * smoothstep(w * 1.6, -w * 1.6, a.y);
    }
    if (d.z > .03) {
      vec3 q = p + d * ((4.885 - p.z) / d.z); float w = .03 + b * 5.; vec2 a = abs(q.xy - vec2(1.44, .97)) - vec2(1.66, 1.46);
      e += lamp * mix(.75, .10, night) * smoothstep(w, -w, a.x) * smoothstep(w, -w, a.y);
    }
    return e;
  }
  /* how much of the lamp a thick line lets through, softer the further away it is */
  float past(vec3 p, vec3 a, vec3 b, float r, float k) {
    vec3 ba = b - a, oa = p - a; float oad = dot(oa, KEY), dba = dot(KEY, ba), baba = dot(ba, ba), oaba = dot(oa, ba);
    float t = clamp((-oad * baba + dba * oaba) / (baba - dba * dba), 0., 1.), h = clamp((oaba + t * dba) / baba, 0., 1.);
    float d = length(a + ba * h - p - KEY * t) - r; return smoothstep(-.5, .5, k * d / max(t, 1e-3));
  }
  float under(vec3 p, vec3 a, vec3 b, float r) { // ...and of the light from all around
    vec3 ba = b - a; float h = clamp(dot(p - a, ba) / dot(ba, ba), 0., 1.); vec3 v = a + ba * h - p; return 1. - .8 * sat(max(v.y, 0.) * r / dot(v, v));
  }
  float beside(float d, float h) { return .5 * (1. - d / sqrt(d * d + h * h)); } // the share of the sky a wall of height h hides, d away from its foot
  float slab(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }

  void main() {
    vec3 V = normalize(eye - P), n = normalize(N); if (!gl_FrontFacing) n = -n;
    vec3 a = col; float rough = look.x, metal = look.y, open = 1., key = 1., spec = 1.;

    vec3 room = P + vec3(0., ${ROOM.y}, ${ROOM.z}); // the same place, measured from the floor and the wall
    if (kind == 0) { // under the cabinet it is dark, and a little around it; towards the wall too
      vec2 d = max(vec2(abs(P.x) - .86, abs(P.z) - .23), 0.); float far = length(d), deep = max(0., min(.86 - abs(P.x), .23 - abs(P.z)));
      open = far > 0. ? 1. - .92 * beside(far, .10) - .42 * beside(far, .40) : .32 * exp(-deep * 13.) + .01;
      open *= 1. - .35 * beside(room.z, .12);
      for (int i = 0; i < 4; i++) { vec2 q = vec2(i < 2 ? -.6 : .6, i == 0 || i == 2 ? .176 : -.176); open *= 1. - .5 * beside(slab(P.xz - q, vec2(.018, .008), .001), .014); }
    }
    if (kind == 1 || kind == 2) open -= .42 * exp(-length(vec2(max(abs(P.x) - .86, 0.), max(max(-.30 - P.y, P.y), 0.))) * 9.);
    if (kind == 1) { o = vec4(0., 0., 0., shown * (1. - pow(sat(open), 1. / 2.4))); return; } // the page draws the wall itself, with the liquid on it; here is only its shade
    if (kind == 3) { // the frame: its grain runs along the board, round the corners
      vec2 c = vec2(abs(P.x) - .815, abs(P.y + .15) - .105); float s = c.x <= 0. ? abs(P.x) : c.y <= 0. ? .815 + .0707 + .105 - abs(P.y + .15) : .815 + .045 * atan(c.x, c.y);
      s *= P.x < 0. ? -1. : 1.; if (P.y < -.15 && c.x < 0.) s += 4.;
      vec4 board = n.z > .5 ? wood(vec2(s, P.y * .5 + .11), 23., .2) : wood(vec2(s, P.z), 14., .46); a = board.rgb; if (n.z > .5) a *= .86; rough = .42; spec = .8 * board.w;
      if (n.y < -.5 && P.y > -.15 || n.y > .5 && P.y < -.15 || abs(n.x) > .5 && abs(P.x) < .846) open *= .4; // its inside
    }
    if (kind == 3 && n.y > .7 && P.y > -.01) { // the player stands here
      float d = slab(P.xz, vec2(.224, .178), .018), far = max(d, 0.);
      float deep = far + .36; open -= .5 * (deep / sqrt(deep * deep + .0007) - far / sqrt(far * far + .013)) + (d < 0. ? .45 * smoothstep(0., -.03, d) : 0.);
      for (int i = 0; i < 4; i++) { vec2 f = vec2(i < 2 ? -.175 : .175, i % 2 < 1 ? -.135 : .135); float q = max(length(P.xz - f) - .027, 0.); open -= .5 * beside(q, .027); }
      key *= smoothstep(-.030, .045, slab(P.xz - vec2(.034, -.034), vec2(.224, .178), .03));
    }
    if (kind == 8 && P.y < -.302) open *= .42; // the runners stand in the shadow of the cabinet
    if (kind == 15) { // the fronts: darker towards their gaps and under the frame, whose edge throws a thin shadow
      float w = P.y > -.11 ? .84 : .42, s = P.x / w + (P.y > -.11 ? 1. : 2.), e = min(fract(s), 1. - fract(s)) * w;
      open -= .20 * exp(-e * 300.) + .30 * exp(-min(.84 - abs(P.x), min(-.02 - P.y, P.y + .28)) * 70.); if (P.y < -.11) open -= .16 * exp((P.y + .1205) * 120.);
    }
    if (kind == 5 && n.y > .7) {
      float d = max(length(P.xz - MID) - .16, 0.); open -= beside(d, .022); key *= smoothstep(-.004, .010, length(P.xz - MID - vec2(.010, -.010)) - .160);
      d = max(length(P.xz - vec2(${ARM.x}, ${ARM.z})) - .0385, 0.); open -= .7 * beside(d, .02); key *= smoothstep(-.004, .012, length(P.xz - vec2(${ARM.x} + .008, ${ARM.z} - .008)) - .034);
      d = max(slab(P.xz - vec2(-.2, .153), vec2(.0175), .003), 0.); open -= .6 * beside(d, .005); d = max(length(P.xz - vec2(-.2, .108)) - .0118, 0.); open -= .5 * beside(d, .012); d = max(length(P.xz - vec2(-.2, -.152)) - .0195, 0.); open -= .5 * beside(d, .005);
      d = max(slab(P.xz - vec2(-.157, .1655), vec2(.0163, .0048), .001), 0.); open -= .4 * beside(d, .0035);
    }
    if (P.y > .1136 && P.y < .1425 && n.y > .5) { // the arm's shadow falls on the record and on the body
      for (int i = 0; i < 3; i++) { key *= past(P + n * .0004, bar[i].xyz, bar[i + 1].xyz, bar[i].w, 7.); open *= under(P, bar[i].xyz, bar[i + 1].xyz, bar[i].w); }
    }
    if (kind == 7) { float t = atan(N.z, N.x); if (abs(N.y) > .8) t = 0.; vec3 c = abs(N.y) < .35 ? vec3(-sin(t), 0., cos(t)) : vec3(0.); float w = fwidth(t * 90. / 6.2832); n = normalize(n + c * .55 * sin(t * 90.) * sat(1.4 - w * 2.2)); }
    if (kind == 9 && abs(n.y) < .4) { // strobe dots round the platter: four rows
      vec2 q = P.xz - MID; float t = (atan(q.y, q.x) + turn) / 6.2832, y = (P.y - .1189) / .0101 * 4., row = clamp(floor(y), 0., 3.), k = 120. + row * 8.; vec2 c = vec2((fract(t * k) - .5) * 1.0053 / k, (y - row - .5) * .0101 / 4.);
      float w = fwidth(P.y) + .00015, m = 1. - smoothstep(.00082 - w, .00082 + w, length(c)); m = mix(m, .30, sat(fwidth(t * k) * 1.6 - .3)); a = mix(a * .42, a * 1.1, m); rough = .34;
    }
    if (kind == 9 && n.y > .3) { float r = length(P.xz - MID); n = normalize(n + vec3((P.xz - MID) / r, 0.).xzy * (noise(r * 9000.) - .5) * .12); }
    if (kind == 10) { vec3 c = Q - vec3(0., ${ARM.y}, 0.); float t = atan(c.y, c.z) / 6.2832 * 40., w = fwidth(t); if (length(c.yz) > .0172) a = mix(a, vec3(.01), (1. - smoothstep(.10 - w, .10 + w, abs(fract(t) - .5))) * step(-.0305, Q.x) * sat(1.5 - w * 2.)); }

    float up = n.y * .5 + .5, face = max(dot(n, KEY), 0.);
    vec3 E = vec3(mix(mix(.60, .74, up), mix(.42, .64, up), night) * sat(open) + mix(.26, .36, night) * face / KEY.y * key);
    if (kind < 3) E = vec3(open) * mix(vec3(.80, .805, .815), vec3(.95, .97, 1.), night);
    if (kind == 15 || kind == 3) E *= mix(vec3(kind == 15 ? 1.13 : 1.04), vec3(1.05, 1.08, 1.12), night);
    if (night > .5 && lit > 0.) { // the glowing clips on the wall above (js/lamps.js), as one soft light
      float e = beam(room, n), take = kind == 0 ? 4. : kind < 3 ? 0. : kind == 3 ? 9. : kind == 14 || kind == 11 || kind == 12 ? .3 : 2.5;
      E += lit * WARM * (min(e, 1.) * take + (kind == 15 ? .75 + .7 * smoothstep(-.30, -.02, P.y) : kind == 3 ? .7 : .1)) * sat(open);
    }
    if (kind == 14 && n.y > .7) { // the record
      vec2 q = P.xz - MID; float r = length(q), w = fwidth(r) * .75; vec3 out_ = vec3(q.x / r, 0., q.y / r);
      float step_ = (${REC.from} - ${REC.to}) / count, t = (${REC.from} - r) / step_, i = floor(t), f = (t - i) * step_, in_ = step(0., t) * step(t, count);
      float gap = min(f, step_ - f), groove = in_ * smoothstep(.00042 - w, .00042 + w, gap); // smooth between tracks, at the rim and round the label
      float fine = sat(1.6 - w * 2600.), c1 = noise(r * 5200.) - .5, c2 = noise(r * 1150. + 7.) - .5, c3 = noise(r * 260. + 3.) - .5, live = 1. + (c1 * .8 * fine + c2 * .55 + c3 * .4) * groove;
      plain = mix(.42, 1., night); lamp = mix(1.9, 1.7, night);
      float s = 0., sum = 0.; // every groove is a small valley: it mirrors the room from side to side, never along
      for (int k = -4; k <= 4; k++) { float th = float(k) * mix(.012, .125, groove) + c2 * .05 * groove, wt = exp(-float(k * k) * .075); vec3 h = normalize(vec3(0., 1., 0.) + out_ * th), d = reflect(-V, h); float fr = .045 + .955 * pow(1. - max(dot(V, h), 0.), 5.); s += wt * fr * lights(P, d, .06); sum += wt; }
      s = s / sum * mix(1., 1.55, groove) * live * mix(.35, 1., key) * sat(open);
      vec3 c = a * E * (.8 + .5 * groove) + s;
      c *= 1. - .55 * in_ * (1. - smoothstep(.00016, .00016 + w * 2., abs(gap - .00046)));
      if (r < ${REC.label}) { // the paper label turns with it
        float g = sin(turn), h = cos(turn); vec2 u = mat2(h, g, -g, h) * q; vec3 paper = texture(label, u / ${(REC.label * 2).toFixed(4)} + .5, -.8).rgb;
        float press = smoothstep(.0008, 0., abs(r - .0166)) + smoothstep(.0008, 0., abs(r - .0455)) * .6;
        c = paper * E * (1. - .16 * press) + .012 * lights(P, reflect(-V, n), .3);
        c = mix(c, vec3(.01), 1. - smoothstep(.0036 - w, .0036 + w, r)); c = mix(c, a * E, smoothstep(.0498 - w, .0498 + w, r));
      }
      float on = 0., lead = 0.; int m = int(i);
      if (in_ > .5) { // a track that is pointed at or playing fills with green, from its name round both ways
        float v = glow[m], g = abs(atan(q.x, -q.y)) / 3.14159; on = smoothstep(.00034 - w, .00034 + w, gap) * smoothstep(0., .035, v * 1.04 - g); lead = v;
      }
      float text = texture(names, q / ${(REC.r * 2).toFixed(4)} + .5, -.8).r, show = sat(ink * (count + 2.) - max(i, 0.)) ;
      vec3 green = vec3(.0130, .6795, .1170);
      c = mix(c, green * mix(.90, .86, night) * (.93 + .16 * c2 + .10 * c1 * fine) * mix(.80, 1., key) * mix(.9, 1., sat(open)) + s * .8, on);
      c = mix(c, mix(vec3(.90) * mix(1., .42, solo * (1. - lead)), vec3(.0), on), text * show);
      o = vec4(c, 1.);
    } else {
      vec3 R = reflect(-V, n); float c = max(dot(n, V), 0.), f = pow(1. - c, 5.), b = rough * rough * .55 + .004, s = lights(P, R, b);
      if (kind == 5) { plain = mix(.45, 1., night); lamp = mix(.8, 1.5, night); s = lights(P, R, b); }
      float shade = kind < 3 ? 0. : 1.; vec3 lit;
      if (metal > .5) { plain = mix(.8, 1.6, night); lamp = 1.25; s = lights(P, R, b); float d = lights(P, normalize(R + vec3(0., .35, 0.)), .5); lit = (a + (1. - a) * f) * mix(s, d, .25) * mix(1.1, 1.6, night) * mix(.55, 1., sat(open)); lit += a * mix(.16, .10, night) * E; }
      else lit = a * E + shade * spec * (.04 + .96 * f * (1. - rough)) * s * mix(1., .35, rough) * mix(.4, 1., sat(open));
      if (kind == 5 && n.y > .7) lit = mix(lit, vec3(mix(.62, .5, night)) * E, texture(print, P.xz / vec2(.456, .364) + .5, -.8).r);
      if (kind == 13) lit = a * 1.25;
      o = vec4(lit, 1.);
    }
    vec3 c = clamp(o.rgb, 0., 1.); c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; // a little grain, against banding
    o = vec4(clamp(c, 0., 1.), 1.);
  }`;

  /* ---------- What is printed: names round the tracks, the label, the marks on the body ---------- */
  const TITLE = '"Righteous", "Outfit", Arial, sans-serif', FACE = '"Outfit", "Helvetica Neue", Arial, sans-serif';
  const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c.getContext("2d"); };
  function namesPrint(names, size) {
    const g = sheet(size, size), k = size / 2 / REC.r, step = (REC.from - REC.to) / names.length; g.fillStyle = "#000"; g.fillRect(0, 0, size, size); g.fillStyle = "#fff"; g.textBaseline = "alphabetic"; g.translate(size / 2, size / 2);
    names.forEach((name, i) => {
      const fs = step * 0.64 * k, r = (track(i, names.length) - step / 2) * k - fs * 0.355; g.font = `400 ${fs}px ${TITLE}`;
      const gap = fs * 0.012, at = (n) => g.measureText(name.slice(0, n)).width + n * gap, wide = at(name.length), mid = r + fs * 0.35;
      [...name].forEach((ch, n) => { const x = (at(n) + at(n + 1) - gap) / 2 - wide / 2; g.save(); g.rotate(x / mid); g.fillText(ch, -g.measureText(ch).width / 2, -r); g.restore(); });
    });
    return g.canvas;
  }
  function labelPrint(size) {
    const g = sheet(size, size), s = size / 100; g.fillStyle = "#1ed760"; g.fillRect(0, 0, size, size); g.fillStyle = "#04140a"; g.textAlign = "center"; g.scale(s, s);
    g.font = `400 18px ${TITLE}`; g.fillText("Skills", 50, 34);
    g.fillRect(20, 49.7, 24, 0.6); g.fillRect(56, 49.7, 24, 0.6);
    g.font = `600 5.2px ${FACE}`; g.fillText("Side A", 50, 66); g.fillText("33⅓ rpm", 50, 73.5);
    g.font = `600 4.3px ${FACE}`; g.fillText("Six tracks", 50, 80.5);
    return g.canvas;
  }
  function bodyPrint(size) {
    const g = sheet(size, Math.round(size * 0.364 / 0.456)), k = size / 0.456; g.fillStyle = "#000"; g.fillRect(0, 0, size, size); g.scale(k, k); g.translate(0.228, 0.182); g.fillStyle = "#fff"; g.textAlign = "center";
    const say = (t, x, z, mm, al = "center") => { g.save(); g.translate(x, z); g.scale(0.001, 0.001); g.textAlign = al; g.font = `600 ${mm}px ${FACE}`; g.fillText(t, 0, 0); g.restore(); };
    say("start · stop", -0.2, 0.1765, 3.6); say("33", -0.166, 0.1765, 3.6); say("45", -0.148, 0.1765, 3.6);
    for (let i = -8; i <= 8; i++) { const z = 0.088 - (i / 8) * 0.048, w = i % 4 ? 0.0022 : 0.0042; g.fillRect(0.1875 - w, z - 0.00018, w, 0.00036); if (i % 4 === 0) say(i > 0 ? "+" + i : i < 0 ? "−" + -i : "0", 0.182, z + 0.0012, 3.4, "right"); }
    say("speed", 0.2015, 0.1595, 3.6);
    return g.canvas;
  }

  /* ---------- Matrices, column by column ---------- */
  const times = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const STILL = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

  class Turntable {
    /** `names`: what is written on the tracks, from the rim inwards */
    constructor(canvas, names, { still = false } = {}) {
      Object.assign(this, { canvas, names, still, p: 0, open: 0, wants: { open: 0, hover: -1, play: -1 }, paused: false, glow: names.map(() => 0), arm: ARM.rest, swing: 0, lift: 0, spin: 0, rate: 0, ink: 0, solo: 0, creep: 0, night: 0, lit: 0, hint: 0 });
      const gl = (this.gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" }));
      if (!gl) throw new Error("no WebGL");
      this.build();
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener("webglcontextrestored", () => { this.lost = false; this.build(); this.size && this.draw(); });
    }
    build() {
      const gl = this.gl, sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }, prog = (this.prog = gl.createProgram()), vs = sh(gl.VERTEX_SHADER, VERTEX), fs = sh(gl.FRAGMENT_SHADER, FRAGMENT);
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("turntable: " + (gl.getShaderInfoLog(fs) || gl.getShaderInfoLog(vs) || gl.getProgramInfoLog(prog)));
      gl.useProgram(prog);
      this.at = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (o[k] = gl.getUniformLocation(prog, k))) });
      // one list of points, sorted by what they are made of and what they move with
      const groups = new Map(); for (const [mat, move, tri] of (this.shapes ||= parts())) { const k = mat + "|" + move; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(this.shaped?.get(tri) || smoothed(tri)); }
      this.runs = []; let total = 0; for (const list of groups.values()) for (const f of list) total += f.length;
      const all = new Float32Array(total); let o = 0;
      for (const [k, list] of groups) { const [mat, move] = k.split("|"), from = o / 6; for (const f of list) { all.set(f, o); o += f.length; } this.runs.push({ mat, move, from, n: o / 6 - from }); }

      gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
      this.print();
    }
    /** draws the lettering; again once the typeface has arrived */
    print() {
      const gl = this.gl, big = min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)), aniso = gl.getExtension("EXT_texture_filter_anisotropic");
      [["names", namesPrint(this.names, big), gl.R8, gl.RED], ["label", labelPrint(big / 2), gl.RGBA8, gl.RGBA], ["print", bodyPrint(big), gl.R8, gl.RED]].forEach(([name, pic, inner, format], i) => {
        gl.activeTexture(gl.TEXTURE0 + i); const t = ((this.tex ||= {})[name] ||= gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t);
        if (name === "label") gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, format, gl.UNSIGNED_BYTE, pic); else gl.texImage2D(gl.TEXTURE_2D, 0, inner, format, gl.UNSIGNED_BYTE, pic);
        gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        gl.uniform1i(this.at[name], i);
      });
    }

    /** `w` × `h`: the canvas, whose lower edge is the room's own. `scale`: pixels in a metre of the wall. `rows`: the lit records on the wall (js/lamps.js).
        `rest`, `side`: where the record goes, { m: pixels per metre, x, y: its middle, up: the angle it is seen from } — with nothing open, and beside an open section */
    fit({ w, h, scale, rows, rest, side, sharp }) {
      this.size = { w, h }; this.goal = { rest, side }; this.k = scale; this.rows = rows;
      this.crisp(sharp);
    }
    /** how many pixels it is drawn with for each one of the page, and how many altogether at most. Has to be drawn again after this */
    crisp(sharp, most = 9e6) {
      const { w, h } = this.size, q = min(sharp, sqrt(most / (w * h))), W = Math.round(w * q), H = Math.round(h * q);
      if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    }

    /** where the camera is, p of the way in */
    camera() {
      const { w, h } = this.size, { rest, side } = this.goal, o = this.open, p = this.p, K = this.k, T = [REC.x, REC.y, 0], end = {}; for (const k of ["m", "x", "y", "up"]) end[k] = k === "m" ? exp(mix(log(rest.m), log(side.m), o)) : mix(rest[k], side[k], o);
      const home = [0, SEEN.eye - ROOM.y, SEEN.dist - ROOM.z], off = minus(home, T), far = hypot(...off), az0 = atan2(off[0], off[2]), up0 = Math.asin(off[1] / far);
      const t = softer(clamp((p - Turntable.TURN) / (1 - Turntable.TURN))), d = exp(mix(log(far), log(NEAR), t)), az = az0 * (1 - t), up = mix(up0, end.up, t);
      const C = plus(T, [sin(az) * cos(up), sin(up), cos(az) * cos(up)], d);
      const f = unit([0, 1, 2].map((i) => mix([0, 0, -1][i], (T[i] - C[i]) / d, soft(clamp(t * 1.6))))), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), see = (q) => { const v = minus(q, C); return [dot(r, v), dot(u, v), dot(f, v)]; }, e = see(T);
      // zooming in: the scale grows evenly to the eye, and the spot the lens closes in on stays put
      const F0 = K * SEEN.dist, e0 = [T[0] - home[0], T[1] - home[1], home[2] - T[2]], m0 = F0 / e0[2], x0 = w / 2 + (F0 * e0[0]) / e0[2], y0 = h - (SEEN.eye - SEEN.foot) * K - (F0 * e0[1]) / e0[2];
      const z = mix(p, soft(p), 0.8), S = end.m / m0, s = S ** z, left = S === 1 ? 0 : ((1 / s - 1 / S) / (1 - 1 / S)) * s * (1 - soft(clamp(p / 0.62))), F = m0 * s * e[2], tx = end.x + (x0 - end.x) * left, ty = end.y + (y0 - end.y) * left;
      return { C, f, r, u, F, see, cx: tx - (F * e[0]) / e[2], cy: ty + (F * e[1]) / e[2], t, near: max(0.08, e[2] * 0.25) };
    }
    /** a point on the canvas for a point in the room */
    spotAt(q, c = this.cam) { const e = c.see(q); return [c.cx + (c.F * e[0]) / e[2], c.cy - (c.F * e[1]) / e[2]]; }
    /** the middle of track i's name, and how wide its track is there */
    spot(i) { const n = this.names.length, a = track(i, n), b = track(i + 1, n), [x, y] = this.spotAt([REC.x, REC.y, -(a + b) / 2]), y1 = this.spotAt([REC.x, REC.y, -a])[1], y2 = this.spotAt([REC.x, REC.y, -b])[1]; return { x, y, h: y2 - y1 }; }
    /** the track at a point on the canvas; -1 for none, -2 for the start and stop button */
    pick(x, y) {
      const { C, f, r, u, F, cx, cy } = this.cam, d = plus(plus(f, r, (x - cx) / F), u, (cy - y) / F), t = (REC.y - C[1]) / d[1]; if (!(t > 0)) return -1;
      const b = plus(C, d, (0.119 - C[1]) / d[1]); if (abs(b[0] + 0.2) < 0.0185 && abs(b[2] - 0.153) < 0.0185) return -2;
      const q = plus(C, d, t), R = hypot(q[0] - REC.x, q[2]), i = floor(((REC.from - R) / (REC.from - REC.to)) * this.names.length); return R <= REC.r && R > REC.label ? clamp(i, 0, this.names.length - 1) : -1;
    }
    /** the transform for a flat drawing of the wall that is `w` × `h`, as wide as the canvas and with the same lower edge, as the camera sees it now */
    wall(w, h) {
      const { C, f, r, u, F, cx, cy } = this.cam, K = this.k, base = [-w / 2 / K, h / K + SEEN.foot - ROOM.y, -ROOM.z], O = minus(base, C), X = [1 / K, 0, 0], Y = [0, -1 / K, 0], row = (v) => { const e = [dot(r, v), dot(u, v), dot(f, v)]; return [F * e[0] + cx * e[2], -F * e[1] + (cy + h - this.size.h) * e[2], e[2]]; };
      const a = row(X), b = row(Y), c = row(O), n = c[2], q = (v) => (v / n).toFixed(9);
      return `matrix3d(${q(a[0])},${q(a[1])},0,${q(a[2])},${q(b[0])},${q(b[1])},0,${q(b[2])},0,0,1,0,${q(c[0])},${q(c[1])},0,1)`;
    }

    /** how much of the plain wall is there: the one with the records gives way to it once the camera looks down on the player */
    shown() { return this.still ? this.p : soft(clamp((this.p - 0.72) / 0.18)); }

    /** one step of everything that moves by itself. Says whether anything still does */
    step(dt) {
      const { wants, still } = this, to = (k, goal, speed) => { const v = this[k]; this[k] = still || abs(goal - v) < 4e-4 ? goal : v + (goal - v) * (1 - exp(-dt * speed)); return this[k] !== v; };
      let busy = to("open", wants.open, 4.6), playing = wants.play >= 0; busy = to("solo", playing ? 1 : 0, 5) || busy;
      this.glow.forEach((v, i) => { const goal = i === wants.play || i === wants.hover || (this.hint > 0 && abs(this.hint - 0.32 - i * 0.17) < 0.16) ? 1 : 0; if (still) this.glow[i] = goal; else if (v !== goal) { this.glow[i] = goal ? min(1, v + dt * mix(1.6, 3.4, 1 - v)) : max(0, v - dt * 3.6); busy = true; } });
      const ready = this.p > 0.86 ? 1 : 0; if (still) this.ink = 1; else if (this.ink !== ready) { this.ink = clamp(this.ink + (ready ? dt / 0.95 : -dt / 0.3)); busy = true; }
      if (!still && this.ink === 1 && this.hint >= 0) { this.hint = playing || wants.hover !== -1 || this.hint > 0.6 + this.names.length * 0.17 ? -1 : this.hint + dt; busy = true; }
      // the arm: up, across, down
      const n = this.names.length, start = playing ? track(wants.play, n) - 0.0022 : 0, long = (REC.from - REC.to) / n - 0.0044; this.creep = playing && !this.paused && this.down ? min(1, this.creep + dt / 150) : this.creep;
      const goal = playing ? angleAt(start - long * this.creep) : ARM.rest, gap = goal - this.arm;
      if (still) { this.arm = goal; this.lift = 0; this.down = playing; }
      else {
        const far = abs(gap) > 0.012 || abs(this.swing) > 0.05, before = this.lift; this.lift = clamp(this.lift + (far ? dt / 0.24 : -dt / 0.42)); if (this.lift !== before) busy = true;
        if (far || !this.down) { const free = far ? soft(clamp((this.lift - 0.55) / 0.45)) : 1; this.swing += (gap * 30 - this.swing * 10.4) * dt * free; if (!free) this.swing = 0; this.arm += this.swing * dt; if (abs(gap) < 5e-4 && abs(this.swing) < 0.002) { this.arm = goal; this.swing = 0; } busy = true; }
        else this.arm = goal;
        this.down = !far && this.lift === 0;
      }
      const rate = playing && !this.paused && !still ? 3.4907 : 0; this.rate += (rate - this.rate) * (1 - exp(-dt * 2.6)); if (rate === 0 && abs(this.rate) < 0.004) this.rate = 0; this.spin = (this.spin + this.rate * dt) % (2 * PI);
      return busy || this.rate > 0 || (playing && !this.paused && !still);
    }

    draw() {
      if (this.lost) return; const gl = this.gl, { w, h } = this.size, A = this.at, c = (this.cam = this.camera()), { C, f, r, u, F, cx, cy, near } = c, zf = 14, kz = (zf + near) / (zf - near), k0 = (-2 * zf * near) / (zf - near);
      const rows = [r.map((v, i) => (2 * F * v) / w + ((2 * cx) / w - 1) * f[i]), u.map((v, i) => (2 * F * v) / h + (1 - (2 * cy) / h) * f[i]), f.map((v) => v * kz), f], view = new Float32Array(16);
      rows.forEach((v, j) => { for (let i = 0; i < 3; i++) view[i * 4 + j] = v[i]; view[12 + j] = -dot(v, C) + (j === 2 ? k0 : 0); });
      const a = LINE + this.arm, tilt = this.lift * 0.062, fx = sin(a), fz = cos(a); // the arm points along (fx, fz), its right is (-fz, fx)
      const yaw = [fx, 0, fz, 0, 0, 1, 0, 0, -fz, 0, fx, 0, ARM.x, 0, ARM.z, 1], nod = [cos(tilt), sin(tilt), 0, 0, -sin(tilt), cos(tilt), 0, 0, 0, 0, 1, 0, sin(tilt) * ARM.y, ARM.y * (1 - cos(tilt)), 0, 1], arm = times(yaw, nod), moved = (q) => [0, 1, 2].map((i) => arm[i] * q[0] + arm[4 + i] * q[1] + arm[8 + i] * q[2] + arm[12 + i]);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(this.prog);
      gl.uniformMatrix4fv(A.view, false, view); gl.uniform3fv(A.eye, C); gl.uniform1f(A.night, this.night); gl.uniform1f(A.turn, -this.spin); gl.uniform1f(A.ink, this.ink); gl.uniform1f(A.count, this.names.length); gl.uniform1f(A.solo, this.solo);
      gl.uniform1fv(A.glow, Float32Array.from({ length: 8 }, (_, i) => soft(this.glow[i] || 0)));
      gl.uniform1f(A.shown, this.shown()); gl.uniform4fv(A.rows, this.rows); gl.uniform1f(A.lit, Lamps.eased(this.lit));
      gl.uniform4fv(A.bar, [[...moved([0.03, ARM.y, 0]), 0.0046], [...moved([0.132, ARM.y - 0.0012, -0.0136]), 0.0046], [...moved([0.2085, ARM.y - 0.0098, -0.0163]), 0.0085], [...moved([0.258, 0.1555, 0.0018]), 0]].flat());
      for (const run of this.runs) {
        const [day, dark, rough, metal] = PAINT[run.mat], a1 = linear(day), b1 = linear(dark);
        gl.uniform1i(A.kind, KINDS.indexOf(run.mat)); gl.uniform3fv(A.col, a1.map((v, i) => mix(v, b1[i], this.night))); gl.uniform2f(A.look, rough, metal); gl.uniformMatrix4fv(A.move, false, run.move === "arm" ? arm : STILL);
        gl.drawArrays(gl.TRIANGLES, run.from, run.n);
      }
    }
  }
  /** how far the player ("body") or its platter ("disc") reaches from the middle of the record on the screen, seen from the angle `up`: left, top, right, bottom, for one pixel per metre */
  Turntable.reach = (what, up) => {
    const s = sin(up), c = cos(up), box = [0, 0, 0, 0], put = (x, y, z) => { const e = NEAR - (y * s + z * c), X = (x * NEAR) / e, Y = ((z * s - y * c) * NEAR) / e; box[0] = min(box[0], X); box[1] = min(box[1], Y); box[2] = max(box[2], X); box[3] = max(box[3], Y); };
    if (what === "disc") for (let i = 0; i < 48; i++) put(0.16 * cos((i / 24) * PI), 0.129 - REC.y, 0.16 * sin((i / 24) * PI));
    else { for (const a of [ARM.rest, angleAt(0.1)]) put(ARM.x - sin(LINE + a) * 0.074 - REC.x, 0.19 - REC.y, ARM.z - cos(LINE + a) * 0.074); for (const x of [-0.228, 0.228]) for (const z of [-0.182, 0.182]) for (const y of [0.026, 0.114]) put(x - REC.x, y - REC.y, z); }
    return box;
  };
  Turntable.TURN = 0.12; // up to here the lens only closes in; from here on the camera moves
  Turntable.REC = REC; Turntable.SEEN = SEEN;
  window.Turntable = Turntable;
})();
