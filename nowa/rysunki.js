/* Rysunki sprzętu. Każdy sprzęt to mały model 3D (centymetry), rzutowany na płaszczyznę i rysowany jako wektor.
   Ten sam model daje trzy style: "plaski" (Taśma), "kontur" (Mapa), "tusz" (Zeszyt). */
const Rys = (() => {
  const h = React.createElement;
  const lerp = (a, b, t) => a + (b - a) * t;
  const L3 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  // łamana z zaokrąglonymi narożnikami (promień w cm)
  const bend = (pts, r) => {
    const o = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1], la = dist(a, b), lc = dist(b, c), k = Math.min(r, la / 2, lc / 2);
      const p = L3(b, a, k / la), q = L3(b, c, k / lc);
      for (let j = 0; j <= 6; j++) { const t = j / 6; o.push(L3(L3(p, b, t), L3(b, q, t), t)); }
    }
    o.push(pts[pts.length - 1]); return o;
  };
  const tube = (pts, r, c, x) => Object.assign({ t: "tube", p: x && x.bend === 0 ? pts : bend(pts, (x && x.bend) || 5), r, c }, x || {});
  // klocek: środek, wymiary, pochylenie w płaszczyźnie x–z (stopnie)
  const box = (c, s, deg, col, x) => {
    const a = (deg || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), o = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) { const u = i * s[0] / 2, w = k * s[2] / 2; o.push([c[0] + u * ca - w * sa, c[1] + j * s[1] / 2, c[2] + u * sa + w * ca]); }
    return Object.assign({ t: "box", p: o, c: col }, x || {});
  };
  const wheel = (c, r, w, x) => Object.assign({ t: "wheel", o: c, r, w }, x || {});
  const disc = (c, r, col, x) => Object.assign({ t: "disc", o: c, r, c: col }, x || {});

  // ── modele ──────────────────────────────────────────────────────────────
  const cpm = g => {
    const fl = Math.max(4, Math.min(118, g.kat == null ? 62 : g.kat)), a = 47, b = 47, z = 17, x0 = -52;
    const d = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos((180 - fl) * Math.PI / 180)), xf = x0 + d, xk = x0 + d / 2, zk = z + Math.sqrt(Math.max(0, a * a - d * d / 4));
    const at = Math.atan2(zk - z, xk - x0) * 180 / Math.PI, ac = -Math.atan2(zk - z, xf - xk) * 180 / Math.PI, o = [];
    const on = (p, q, t, dn, ang) => { const m = L3(p, q, t), r = ang * Math.PI / 180; return [m[0] + Math.sin(r) * dn, m[1], m[2] - Math.cos(r) * dn]; };
    o.push(tube([[-60, -15, 4], [50, -15, 4], [50, 15, 4], [-60, 15, 4], [-60, -15, 4]], 1.7, "m", { bend: 6, k: 60 }));
    o.push(box([-60, 0, 2], [7, 38, 4], 0, "d", { k: 58 }), box([50, 0, 2], [7, 38, 4], 0, "d", { k: 58 }));
    o.push(tube([[-60, 0, 5], [50, 0, 5]], 2.6, "m", { k: 50 }));
    o.push(box([xf, 0, 9], [20, 20, 9], 0, "b", { k: 4 }));
    for (const y of [15, -15]) {
      o.push(tube([[x0, y, 4], [x0, y, z]], 1.8, "m"));
      o.push(tube([[x0, y, z], [xk, y, zk]], 1.9, "m"), tube([[xk, y, zk], [xf, y, z]], 1.9, "m"), tube([[xf, y, z], [xf, y * .5, 10]], 1.7, "m", { bend: 2 }));
      o.push(disc([xk, y * 1.12, zk], 4.6, "a", { k: y < 0 ? -26 : 26 }), disc([x0, y * 1.12, z], 2.6, "d", { k: y < 0 ? -25 : 25 }), disc([xf, y * 1.12, z], 2.6, "d", { k: y < 0 ? -25 : 25 }));
    }
    const H = [x0, 0, z], K = [xk, 0, zk], F = [xf, 0, z];
    [[H, K, .34, at], [H, K, .74, at], [K, F, .28, ac], [K, F, .68, ac]].forEach(s => o.push(box(on(s[0], s[1], s[2], 3.4, s[3]), [13, 27, 4], s[3], "a", { k: 0 })));
    const fr = (ac + 82) * Math.PI / 180, fc = [xf + 7, 0, z + 9];
    o.push(box([fc[0] + Math.cos(fr) * 4, 0, fc[2] + Math.sin(fr) * 4], [28, 17, 3], ac + 82, "a", { k: -2 }));
    if (g.noga) {
      const up = (q, ang, v) => [q[0] - Math.sin(ang * Math.PI / 180) * v, 0, q[2] + Math.cos(ang * Math.PI / 180) * v], T1 = up(L3(H, K, -.34), at, 7), KN = [xk, 0, zk + 7.5], AN = up(L3(K, F, .93), ac, 6.5);
      const cosF = Math.cos(fr), sinF = Math.sin(fr), base = [fc[0] - 6.5, 0, fc[2] - 4];
      o.push(tube([T1, KN], 10, "leg", { bend: 0, k: 9 }), tube([KN, L3(KN, AN, .42)], 9, "leg", { bend: 0, k: 8.9 }), tube([L3(KN, AN, .3), AN], 6.8, "leg", { bend: 0, k: 8.8 }));
      o.push(tube([[AN[0], 0, AN[2]], [base[0] + cosF * 21, 0, base[2] + sinF * 21]], 4.6, "leg", { bend: 0, k: 8.7 }));
      const q1 = L3(KN, T1, .3), q2 = L3(KN, AN, .34);
      o.push(tube([up(q1, at, 7.6), [xk + .5, 0, zk + 17], up(q2, ac, 6.6)], 2.7, "tape", { bend: 9, k: 8.5 }));
    }
    if (!g.bezPilota) o.push(tube([[20, -13, 6], [22, -24, 3], [12, -30, 1.5], [2, -34, 1.5]], .7, "d", { bend: 9, k: -40 }), box([-6, -35, 2.4], [17, 8, 4], 0, "b", { k: -42 }), box([-10, -35, 4.8], [5, 4, 1], 0, "a", { k: -43 }));
    return { items: o, knee: [xk, 0, zk], hip: H, foot: F };
  };
  const wozek = () => {
    const o = [];
    for (const y of [24, -24]) {
      const s = y > 0 ? 1 : -1, n = s < 0;
      o.push(wheel([0, 29 * s, 30], 30, 3.4, { rim: 25, k: n ? -29 : 29 }));
      o.push(wheel([45, 22 * s, 9.5], 9.5, 3, { small: 1, k: n ? -23 : 23 }));
      o.push(tube([[45, 22 * s, 9.5], [43, 22 * s, 24]], 1.5, "m", { k: n ? -21 : 21 }));
      o.push(tube([[-2, y, 22], [-2, y, 52], [-8, y, 92], [-21, y, 95]], 1.5, "m", { bend: 7, k: n ? -20 : 20 }));
      o.push(tube([[-13, y, 93.2], [-23, y, 95.4]], 2.3, "d", { k: n ? -20.5 : 19.5 }));
      o.push(tube([[-2, y, 24], [43, y, 24], [43, y, 49]], 1.4, "m", { k: n ? -19 : 19 }));
      o.push(tube([[-2, y, 50], [40, y, 50], [47, y * .9, 44], [57, y * .75, 13]], 1.6, "m", { bend: 8, k: n ? -19.5 : 19.5 }));
      o.push(box([63, y * .48, 12], [15, 15, 1.8], -8, "d", { k: n ? -12 : 12 }));
      o.push(tube([[-5, y, 72], [30, y, 72], [35, y, 51]], 1.3, "m", { bend: 8, k: n ? -19 : 19 }));
      o.push(box([13, y, 74.6], [28, 6, 3], 0, "d", { k: n ? -21 : 21 }));
      o.push(box([14, y * .97, 61], [27, 1, 15], 0, "a2", { k: n ? -18 : 18 }));
    }
    o.push(tube([[22, -21, 25], [22, 21, 48]], 1.3, "m", { k: 3 }), tube([[22, 21, 25], [22, -21, 48]], 1.3, "m", { k: 4 }));
    o.push(box([20, 0, 53], [43, 42, 5], 0, "a", { k: -1 }));
    o.push(box([-5.4, 0, 74], [35, 42, 3.4], 98.5, "a", { k: 6 }));
    return { items: o };
  };
  const balkonik = () => {
    const o = [];
    for (const s of [1, -1]) {
      const n = s < 0;
      o.push(tube([[-25, 31 * s, 2], [-14, 26 * s, 84], [15, 26 * s, 84], [24, 30 * s, 2]], 1.6, "m", { bend: 9, k: n ? -28 : 28 }));
      o.push(tube([[-9, 26 * s, 84], [9, 26 * s, 84]], 2.5, "d", { k: n ? -29 : 27 }));
      o.push(tube([[-20.6, 29 * s, 35], [20.4, 28.6 * s, 35]], 1.2, "m", { k: n ? -27 : 28.5 }));
      o.push(tube([[-25, 31 * s, 0], [-24.4, 30.8 * s, 6]], 2.3, "d", { k: n ? -30 : 30 }), tube([[24, 30 * s, 0], [23.4, 29.8 * s, 6]], 2.3, "d", { k: n ? -30 : 30 }));
    }
    o.push(tube([[17.4, 27 * 1, 66], [23, 14, 66], [23, -14, 66], [17.4, -27, 66]], 1.5, "m", { bend: 9, k: 0 }));
    o.push(tube([[19.6, 28, 44], [25, 14, 44], [25, -14, 44], [19.6, -28, 44]], 1.5, "m", { bend: 9, k: 1 }));
    o.push(box([23.8, 0, 55], [3.4, 9, 17], -4, "a", { k: -3 }));
    return { items: o };
  };
  const ambonka = () => {
    const o = [];
    for (const s of [1, -1]) {
      const n = s < 0, k = n ? -27 : 27;
      o.push(tube([[-33, 31 * s, 12], [30, 25 * s, 12]], 1.7, "m", { k }));
      o.push(tube([[-6, 28 * s, 12], [2, 24 * s, 102]], 1.7, "m", { k: k * .96 }), tube([[24, 25.6 * s, 12], [8, 24 * s, 80]], 1.3, "m", { k: k * .95 }));
      o.push(wheel([-33, 31 * s, 6], 6, 2.6, { small: 1, k: k * 1.1 }), wheel([30, 25 * s, 6], 6, 2.6, { small: 1, k: k * 1.1 }));
      o.push(tube([[20, 9 * s, 106], [23, 9 * s, 113], [24, 9 * s, 124]], 1.9, "d", { bend: 3, k: n ? -12 : -6 }));
    }
    o.push(tube([[30, 25, 12], [30, -25, 12]], 1.7, "m", { k: 0 }), tube([[-1, 26, 56], [-1, -26, 56]], 1.4, "m", { k: 0 }));
    o.push(tube([[-30, 21, 106], [16, 21, 106], [27, 12, 106], [27, -12, 106], [16, -21, 106], [-30, -21, 106]], 4.6, "a", { bend: 12, k: -8 }));
    return { items: o };
  };
  const MOD = { cpm, wozek, balkonik, ambonka };
  const CAM = { bok: [0, 0], izo: [-34, 26], trzy: [-28, 14] };

  // ── rzut i rysowanie ────────────────────────────────────────────────────
  const n1 = v => Math.round(v * 10) / 10;
  function Rysunek(p) {
    const st = p.styl || "plaski", cam = p.cam || (st === "plaski" ? CAM.bok : st === "kontur" ? CAM.izo : CAM.trzy);
    const ya = cam[0] * Math.PI / 180, pi = cam[1] * Math.PI / 180, cy = Math.cos(ya), sy = Math.sin(ya), cp = Math.cos(pi), sp = Math.sin(pi);
    const pr = q => { const x = q[0] * cy - q[1] * sy, y = q[0] * sy + q[1] * cy; return [x, -(q[2] * cp + y * sp), y * cp - q[2] * sp]; };
    const M = (MOD[p.kind] || cpm)({ kat: p.kat, bezPilota: p.bezPilota, noga: p.noga });
    const lw = p.lw || (st === "tusz" ? 1 : 1.3), c = Object.assign({ line: "#1d1d22", m: "#fff", a: "#86c5e0", a2: "#86c5e0", d: "#1d1d22", b: "#fff", tire: "#1d1d22", leg: "#ecc9a5", tape: "#f19ab2" }, p.kol || {});
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const box2 = (q, r) => { if (q[0] - r < x0) x0 = q[0] - r; if (q[0] + r > x1) x1 = q[0] + r; if (q[1] - r < y0) y0 = q[1] - r; if (q[1] + r > y1) y1 = q[1] + r; };
    const path = (a, z) => a.map((q, i) => (i ? "L" : "M") + n1(q[0]) + " " + n1(q[1])).join("") + (z ? "Z" : "");
    const circ = (o, r, dy) => { const a = []; for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2; a.push(pr([o[0] + Math.cos(t) * r, o[1] + (dy || 0), o[2] + Math.sin(t) * r])); } return a; };
    const el = [];
    const flat = st === "plaski", ink = st === "tusz";
    M.items.forEach((it, i) => {
      let key = i, g = [], dep;
      if (it.t === "tube") {
        const a = it.p.map(pr); a.forEach(q => box2(q, it.r + lw)); dep = it.k != null ? it.k : a.reduce((s, q) => s + q[2], 0) / a.length;
        const d = path(a), col = it.c === "m" ? c.m : c[it.c], cm = { d, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" };
        if (flat) g.push(h("path", Object.assign({ key: 1, stroke: it.c === "m" ? c.line : col, strokeWidth: it.r * 2 }, cm)));
        else g.push(h("path", Object.assign({ key: 1, stroke: c.line, strokeWidth: it.r * 2 + lw * 2 }, cm)), h("path", Object.assign({ key: 2, stroke: it.c === "d" && ink ? c.line : col, strokeWidth: it.r * 2 }, cm)));
      } else if (it.t === "box") {
        const v = it.p.map(pr); v.forEach(q => box2(q, lw)); dep = it.k != null ? it.k : v.reduce((s, q) => s + q[2], 0) / 8;
        // ściany (indeksy wierzchołków), widoczne gdy skierowane do patrzącego
        const F = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
        const col = it.c === "a2" ? c.a2 : c[it.c] || c.a, vis = [];
        F.forEach((fc, j) => { const q = fc.map(k => v[k]); let ar = 0; for (let k = 0; k < 4; k++) { const n = q[(k + 1) % 4]; ar += q[k][0] * n[1] - n[0] * q[k][1]; } if (ar > .4) vis.push([j, q]); });
        const cx = v.reduce((s, q) => s + q[0], 0) / 8, hull = convex(v);
        if (flat) g.push(h("path", { key: 9, d: path(hull, 1), fill: col, stroke: col, strokeWidth: 2.4, strokeLinejoin: "round" }));
        else {
          g.push(h("path", { key: 8, d: path(hull, 1), fill: ink && it.c === "d" ? c.line : col, stroke: c.line, strokeWidth: lw * 2, strokeLinejoin: "round" }));
          vis.forEach(([j, q]) => g.push(h("path", { key: j, d: path(q, 1), fill: j === 5 ? (ink ? "none" : "rgba(255,255,255,.38)") : j === 4 ? "none" : ink ? "none" : "rgba(10,20,30,.09)", stroke: c.line, strokeOpacity: ink ? .55 : .3, strokeWidth: lw * .6, strokeLinejoin: "round" })));
        }
      } else if (it.t === "disc") {
        const a = circ(it.o, it.r); a.forEach(q => box2(q, lw)); dep = it.k != null ? it.k : pr(it.o)[2];
        g.push(h("path", { key: 1, d: path(a, 1), fill: c[it.c], stroke: flat ? c.line : c.line, strokeWidth: flat ? 1.8 : lw }));
        if (it.c === "a") g.push(h("path", { key: 2, d: path(circ(it.o, 1.3), 1), fill: c.line }));
      } else if (it.t === "wheel") {
        const near = it.o[1] < 0 ? -it.w / 2 : it.w / 2, a = circ(it.o, it.r - it.w * .5, near), b = circ(it.o, it.r - it.w * .5, -near); dep = it.k;
        circ(it.o, it.r, near).forEach(q => box2(q, lw));
        const sw = it.small ? it.w * 1.15 : it.w;
        if (!flat && !ink) g.push(h("path", { key: 0, d: path(b, 1), fill: "none", stroke: c.tire, strokeWidth: sw }));
        if (it.small) g.push(h("path", { key: 1, d: path(a, 1), fill: ink ? c.m : flat ? c.a : c.m, stroke: c.tire, strokeWidth: sw * (ink ? .7 : 1) }), h("path", { key: 2, d: path(circ(it.o, 1.4, near), 1), fill: c.tire }));
        else {
          g.push(h("path", { key: 1, d: path(a, 1), fill: "none", stroke: c.tire, strokeWidth: ink ? lw * 1.1 : sw }));
          if (ink) g.push(h("path", { key: 11, d: path(circ(it.o, it.r - it.w * 1.5, near), 1), fill: "none", stroke: c.tire, strokeWidth: lw * .8 }));
          const ho = pr([it.o[0], it.o[1] + near, it.o[2]]), sp1 = [];
          for (let k = 0; k < 14; k++) { const t = k / 14 * Math.PI * 2; const e = pr([it.o[0] + Math.cos(t) * (it.r - it.w), it.o[1] + near, it.o[2] + Math.sin(t) * (it.r - it.w)]); sp1.push("M" + n1(ho[0]) + " " + n1(ho[1]) + "L" + n1(e[0]) + " " + n1(e[1])); }
          g.push(h("path", { key: 2, d: sp1.join(""), stroke: c.line, strokeWidth: flat ? .7 : lw * .5, strokeOpacity: flat ? .75 : .7, fill: "none" }));
          g.push(h("path", { key: 3, d: path(circ(it.o, it.rim, near * 2.4), 1), fill: "none", stroke: flat ? c.a : c.line, strokeWidth: flat ? 1.5 : lw * .8 }));
          g.push(h("path", { key: 4, d: path(circ(it.o, 3, near), 1), fill: flat ? c.line : c.a, stroke: c.line, strokeWidth: lw * .8 }));
        }
      }
      el.push([dep, i, h("g", { key }, g)]);
    });
    el.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    const ex = [];
    if (p.kind === "cpm" && p.luk) {   // łuk kąta zgięcia w kolanie
      const k = pr(M.knee), hh = pr(M.hip), ff = pr(M.foot), an = q => Math.atan2(q[1] - k[1], q[0] - k[0]), a2 = an(ff), R = 25; let a1 = an(hh) + Math.PI; while (a1 > a2) a1 -= Math.PI * 2; while (a2 - a1 > Math.PI * 2) a1 += Math.PI * 2;
      const s = [k[0] + Math.cos(a1) * R, k[1] + Math.sin(a1) * R], e = [k[0] + Math.cos(a2) * R, k[1] + Math.sin(a2) * R], ext = [k[0] + Math.cos(a1) * (R + 9), k[1] + Math.sin(a1) * (R + 9)];
      ex.push(h("path", { key: "l0", d: "M" + n1(k[0]) + " " + n1(k[1]) + "L" + n1(ext[0]) + " " + n1(ext[1]), stroke: p.luk, strokeWidth: 1.1, strokeDasharray: "2.5 2.5", fill: "none" }), h("path", { key: "l1", d: "M" + n1(s[0]) + " " + n1(s[1]) + "A" + R + " " + R + " 0 0 1 " + n1(e[0]) + " " + n1(e[1]), stroke: p.luk, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" }));
      const am = (a1 + a2) / 2; ex.push(h("text", { key: "l2", x: n1(k[0] + Math.cos(am) * (R + 6)), y: n1(k[1] + Math.sin(am) * (R + 6) + 3), fontSize: 11, fontWeight: 600, fill: p.luk, style: { fontVariantNumeric: "tabular-nums" } }, Math.round(p.kat) + "°")); box2(ext, 4); box2([k[0] + R + 22, k[1]], 2);
    }
    const pd = p.pad == null ? 3 : p.pad; let vb = p.vb || [x0 - pd, y0 - pd, x1 - x0 + pd * 2, y1 - y0 + pd * 2];
    return h("svg", { viewBox: vb.map(n1).join(" "), width: p.w || "100%", height: p.h, className: p.className, style: p.style, role: "img", "aria-label": p.opis || "", preserveAspectRatio: p.par || "xMidYMax meet" }, el.map(x => x[2]), ex);
  }
  function convex(v) {
    const a = v.map(q => [q[0], q[1]]).sort((p, q) => p[0] - q[0] || p[1] - q[1]), cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]), lo = [], up = [];
    a.forEach(p => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    a.slice().reverse().forEach(p => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  return { Rysunek, CAM };
})();
window.Rys = Rys;
