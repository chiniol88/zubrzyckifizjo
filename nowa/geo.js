const Z={CITY:{    "Gliwice": [18.672, 50.294], "Zabrze": [18.786, 50.325], "Bytom": [18.915, 50.348], "Ruda Śląska": [18.856, 50.256],     "Świętochłowice": [18.917, 50.292], "Chorzów": [18.955, 50.299], "Katowice": [19.022, 50.259], "Siemianowice Śl.": [19.029, 50.327],     "Sosnowiec": [19.104, 50.286], "Będzin": [19.129, 50.327], "Dąbrowa Górnicza": [19.194, 50.334], "Mysłowice": [19.166, 50.208],     "Tychy": [18.998, 50.124], "Mikołów": [18.904, 50.171], "Knurów": [18.670, 50.219], "Piekary Śląskie": [18.945, 50.381], "Tarnowskie Góry": [18.861, 50.445], "Pyskowice": [18.633, 50.399], "Jaworzno": [19.275, 50.205] }};
/* okoliczne miejscowości: tylko do liczenia drogi, bez napisu na mapie */
Z.INNE = { "Siemianowice Śląskie": [19.029, 50.327], "Toszek": [18.521, 50.455], "Sośnicowice": [18.53, 50.272], "Pilchowice": [18.556, 50.216], "Gierałtowice": [18.726, 50.223], "Przyszowice": [18.739, 50.25], "Paniówki": [18.757, 50.232], "Czerwionka-Leszczyny": [18.677, 50.15], "Rybnik": [18.546, 50.097], "Żory": [18.7, 50.045], "Orzesze": [18.776, 50.151], "Łaziska Górne": [18.842, 50.149], "Wyry": [18.897, 50.13], "Zbrosławice": [18.751, 50.417], "Radzionków": [18.897, 50.396], "Bobrowniki": [18.993, 50.382], "Świerklaniec": [18.945, 50.433], "Miasteczko Śląskie": [18.939, 50.499], "Tworóg": [18.713, 50.533], "Wielowieś": [18.61, 50.51], "Rudziniec": [18.404, 50.364], "Wojkowice": [19.038, 50.366], "Psary": [19.133, 50.376], "Siewierz": [19.23, 50.466], "Czeladź": [19.078, 50.315], "Lędziny": [19.131, 50.143], "Bieruń": [19.093, 50.09], "Imielin": [19.183, 50.148], "Kobiór": [18.935, 50.064], "Pszczyna": [18.955, 49.98], "Suszec": [18.793, 50.04], "Oświęcim": [19.221, 50.034], "Chrzanów": [19.402, 50.136], "Zawiercie": [19.416, 50.487], "Lubliniec": [18.684, 50.669], "Strzelce Opolskie": [18.303, 50.51], "Kędzierzyn-Koźle": [18.206, 50.349], "Racibórz": [18.219, 50.092], "Wodzisław Śląski": [18.462, 50.003], "Jastrzębie-Zdrój": [18.597, 49.951], "Częstochowa": [19.12, 50.811], "Bielsko-Biała": [19.046, 49.822] };
/* Schemat Śląska do projektu "Mapa": miasta, drogi, rzeki, jeziora i lasy w uproszczonych współrzędnych.
   Trasy liczą się po tym schemacie w przeglądarce, żadne adresy nigdzie nie są wysyłane. Kilometry i minuty są orientacyjne. */
const Geo = (() => {
  const KX = 71.2, KY = 111.2, LO = 18.3, LA = 50.6;
  const pr = (lo, la) => [(lo - LO) * KX, (LA - la) * KY];
  const odw = q => [LO + q[0] / KX, LA - q[1] / KY];
  const dl = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  // węzły dróg
  const W = {
    W0: [18.2, 50.45], KL: [18.52, 50.325], GO: [18.59, 50.281], GB: [18.665, 50.262], SO: [18.738, 50.261], RU4: [18.86, 50.247], CH4: [18.945, 50.262], KA4: [18.992, 50.247], KM: [19.048, 50.245], MY4: [19.135, 50.222], BR: [19.172, 50.199], JA4: [19.262, 50.172], E0: [19.75, 50.11],
    N0: [19.1, 50.72], PY: [19.07, 50.478], PI1: [18.95, 50.408], BY1: [18.855, 50.384], ZP: [18.79, 50.362], MA: [18.746, 50.318], KN1: [18.69, 50.212], DE: [18.685, 50.165], RY: [18.61, 50.095], S0: [18.55, 49.9],
    GL: [18.672, 50.294], GN: [18.69, 50.319], ZA: [18.786, 50.325], ZD: [18.79, 50.301], RD: [18.862, 50.296], SW: [18.917, 50.288], CD: [18.955, 50.284], KA: [19.022, 50.262], CH: [18.955, 50.299], BYT: [18.915, 50.348], PIE: [18.945, 50.381], TG: [18.861, 50.445], PYS: [18.633, 50.399],
    SIE: [19.029, 50.327], SOS: [19.104, 50.286], BE: [19.129, 50.327], DG: [19.194, 50.334], S1A: [19.19, 50.262], S1B: [19.222, 50.325], S1C: [19.17, 50.42], MYS: [19.158, 50.21], JAW: [19.275, 50.205],
    MU: [19.025, 50.188], TYE: [19.018, 50.126], TY: [18.985, 50.122], TS: [18.965, 49.95], MI: [18.904, 50.171], M1: [18.94, 50.2], OR: [18.79, 50.115], ZO: [18.68, 50.04], KNU: [18.67, 50.219], G44: [18.765, 50.218], LE: [19.09, 50.128], OS: [19.3, 50.03], RSL: [18.856, 50.262], T1: [18.752, 50.386], T2: [18.892, 50.4], G1: [18.6, 50.335], TN: [18.99, 50.462], NW: [18.45, 50.44]
  };
  const DROGI = [
    ["l", "PIE PI1"], ["l", "ZA ZD"], ["l", "ZA MA"], ["l", "ZD SO"], ["l", "ZA BYT"], ["l", "RSL RU4"], ["l", "RSL RD"], ["l", "RD BYT"], ["l", "CH CD"], ["l", "CH BYT"], ["l", "CH SIE"], ["l", "SIE KA"], ["l", "SOS MYS"], ["l", "MYS MY4"], ["l", "MYS BR"], ["l", "KNU KN1"], ["l", "KNU GB"], ["l", "GL GB"], ["l", "JAW JA4"], ["l", "DG S1B"], ["l", "RSL MI"], ["l", "KA KA4"],
    ["d", "PYS T1 ZP BYT SIE BE DG"], ["d", "G1 GN MA ZA"], ["d", "KL G1"], ["d", "NW PYS GN GL"], ["d", "PYS TG TN PY"], ["d", "BYT PIE T2 TG"], ["d", "GL GB G44 MI TYE LE OS"], ["d", "TY TYE"], ["d", "KA4 M1 MI OR ZO"], ["d", "JAW BR"], ["d", "TG BY1"],
    ["e", "GL ZD RD SW CD KA SOS BE"], ["e", "KM MU TYE TS"], ["e", "BR S1A S1B S1C PY"], ["e", "BR LE TS"], ["e", "KA KM"],
    ["a", "W0 KL GO GB SO RU4 CH4 KA4 KM MY4 BR JA4 E0"], ["a", "N0 PY PI1 BY1 ZP MA SO KN1 DE RY S0"]
  ];
  // krzywa przez punkty (Catmull-Rom); zwraca odcinki, żeby trasa szła dokładnie po narysowanej drodze
  const krzywa = (p, zam, n) => {
    const N = p.length, at = i => zam ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))], o = [];
    for (let i = 0; i < (zam ? N : N - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), s = [];
      for (let j = 0; j <= n; j++) { const t = j / n, u = t * t, v = u * t; s.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v))); }
      o.push(s);
    }
    return o;
  };
  const sciezka = (p, z) => p.map((q, i) => (i ? "L" : "M") + q[0].toFixed(2) + " " + q[1].toFixed(2)).join("") + (z ? "Z" : "");
  const Pn = {}; Object.keys(W).forEach(k => Pn[k] = pr(W[k][0], W[k][1]));
  const kr = {}; Object.keys(W).forEach(k => kr[k] = []);
  const V = { a: 106, e: 76, d: 52, l: 40 };
  const drogi = DROGI.map(([k, t]) => {
    const n = t.split(" "), seg = krzywa(n.map(q => Pn[q]), false, 10);
    seg.forEach((s, i) => { let km = 0; for (let j = 1; j < s.length; j++) km += dl(s[j - 1], s[j]); const mi = km / V[k] * 60 + (k === "l" ? .6 : .2); kr[n[i]].push({ to: n[i + 1], km, mi, s }); kr[n[i + 1]].push({ to: n[i], km, mi, s: s.slice().reverse() }); });
    return { k, d: sciezka(seg.reduce((a, s, i) => a.concat(i ? s.slice(1) : s), [])) };
  });

  // miejsce osoby: miasto i stałe przesunięcie w górną połowę, bo nazwa miasta stoi pod spodem
  const wsp = n => Z.CITY[n] || Z.INNE[n], numer = x => typeof x === "number" ? Math.abs(Math.round(x)) % 1e9 : [...String(x || 1)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 1e9, 7);
  const poz = p => { const c = wsp(p.city), nr = numer(p.id); if (!c) return pr(18.672, 50.294); const q = pr(c[0], c[1]), a = (200 + (nr * 67) % 141) * Math.PI / 180, r = .9 + (nr * 37 % 11) / 10; return [q[0] + Math.cos(a) * r * 1.25, q[1] + Math.sin(a) * r]; };
  const baza = pr(18.652, 50.2885), praca = pr(18.79, 50.302);   // wymyślone miejsca: dom w Gliwicach, praca w Zabrzu
  const zna = n => !!wsp(n), miasto = n => { const c = wsp(n); return c ? pr(c[0], c[1]) : baza; };

  // najszybsza droga (Dijkstra po schemacie)
  const pam = {};
  const droga = (a, b) => {
    const key = a.concat(b).map(x => x.toFixed(2)).join(","); if (pam[key]) return pam[key];
    const dj = q => Object.keys(Pn).map(k => [k, dl(q, Pn[k])]).sort((x, y) => x[1] - y[1]).filter((x, i) => i < 2 || x[1] < 3.4).slice(0, 4), A = dj(a), B = dj(b), lok = d => d * 1.1;
    const D = {}, P = {}, Q = new Set(Object.keys(Pn)); Object.keys(Pn).forEach(k => D[k] = 1e9);
    A.forEach(([k, d]) => { D[k] = lok(d) / 38 * 60; P[k] = null; });
    while (Q.size) { let u = null; Q.forEach(k => { if (u === null || D[k] < D[u]) u = k; }); if (D[u] > 1e8) break; Q.delete(u); kr[u].forEach(e => { const n = D[u] + e.mi; if (n < D[e.to] - 1e-6) { D[e.to] = n; P[e.to] = [u, e]; } }); }
    let best = null; B.forEach(([k, d]) => { const t = D[k] + lok(d) / 38 * 60; if (!best || t < best.t) best = { t, k, d }; });
    const w = dl(a, b) * 1.22, pros = w / 34 * 60; let r;
    if (w < 6 && pros <= best.t) { const m = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * .14, (a[1] + b[1]) / 2 - (b[0] - a[0]) * .14]; r = { km: w, min: pros + 1.5, pts: krzywa([a, m, b], false, 8).reduce((x, s, i) => x.concat(i ? s.slice(1) : s), []) }; }
    else { const es = []; let k = best.k; while (P[k]) { es.unshift(P[k][1]); k = P[k][0]; } const km = lok(dl(a, Pn[k])) + lok(best.d) + es.reduce((x, e) => x + e.km, 0); r = { km, min: best.t + 1, pts: [a].concat(es.length ? es.reduce((x, e, i) => x.concat(i ? e.s.slice(1) : e.s), []) : [Pn[k]], [b]) }; }
    return pam[key] = r;
  };

  // plan dnia: postoje po kolei, dojazdy, spóźnienia; postoje dodane przez Ciebie wchodzą tam, gdzie najmniej nadkładają drogi
  const licz = st => {
    let at = baza, t = null, km = 0, jazda = 0, zle = 0; const o = st.map(x => {
      const leg = droga(at, x.p); km += leg.km; jazda += leg.min; const przy = t === null ? (x.t === null ? 15 * 60 + 45 : x.t) : t + leg.min, od = x.t === null ? przy : Math.max(x.t, przy), sp = x.t !== null && t !== null ? Math.round(przy - x.t) : 0;
      if (sp > 0) zle += sp; const wyj = t === null ? od - leg.min : t; t = od + x.dl; at = x.p; return Object.assign({}, x, { leg, od, sp: Math.max(0, sp), wyj });
    });
    const dom = st.length ? droga(at, baza) : null; return { st: o, dom, km: km + (dom ? dom.km : 0), min: jazda + (dom ? dom.min : 0), zle, kon: dom ? t + dom.min : null };
  };
  const wstaw = (st, x) => { let b = null; for (let i = 0; i <= st.length; i++) { const p = licz(st.slice(0, i).concat(x, st.slice(i))); if (st.length && i === 0 && st[0].t !== null && p.st[1] && p.st[1].sp > 0) continue; const c = p.km + Math.max(0, p.zle - licz(st).zle - 4) * 4; if (!b || c < b.c - .05) b = { c, p, i }; } return b; };
  const postoj = (s, a) => ({ id: a.id, a, p: a.person ? poz(Z.L.person(s, a.person)) : miasto(a.city), t: a.time ? Z.min(a.time) : null, dl: a.time && a.end ? Z.min(a.end) - Z.min(a.time) : 20 });
  const plan = (s, d) => {
    const ag = Z.L.agenda(s, d).filter(a => a.kind !== "opłata" && a.kind !== "dzieci" && a.city), tm = ag.filter(a => a.time).map(a => postoj(s, a)), bez = ag.filter(a => !a.time).map(a => postoj(s, a));
    let p = licz(tm); bez.forEach(x => { p = wstaw(p.st, x).p; });
    if (d === Z.TODAY) s.route.forEach(id => { const r = s.rentals.find(q => q.id === id); if (r && r.status === "aktywne" && !ag.some(a => a.r && a.r.id === id)) p = wstaw(p.st, dodatek(s, r)).p; });
    return p;
  };
  const dodatek = (s, r) => ({ id: "d" + r.id, dod: true, p: poz(Z.L.person(s, r.person)), t: null, dl: 15, a: { id: "d" + r.id, kind: "odbiór", time: "", person: r.person, city: Z.L.person(s, r.person).city, sum: Z.L.left(r), r } });
  // co można zabrać po drodze: sprzęt po terminie bez umówionego odbioru
  const objazd = s => {
    const p = plan(s, Z.TODAY), k = Z.L.active(s).filter(r => r.kind === "raz" && Z.L.state(r).k === "late" && !s.route.includes(r.id));
    return k.map(r => { const w = wstaw(p.st, dodatek(s, r)); return { r, ile: w.p.km - p.km, min: w.p.min - p.min, po: w.i ? w.p.st[w.i - 1] : null, od: w.p.st[w.i].od, zle: w.p.zle > p.zle }; }).sort((a, b) => a.ile - b.ile)[0] || null;
  };

  // teren
  const blob = (c, r, z) => { const o = []; for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2, q = r * (.8 + ((i * 7919 + z * 104729) % 100) / 240); o.push([c[0] + Math.cos(a) * q * 1.18, c[1] + Math.sin(a) * q]); } return sciezka(krzywa(o, true, 7).flat(), true); };
  const R = { "Gliwice": 3.5, "Zabrze": 3.1, "Bytom": 3, "Ruda Śląska": 2.9, "Świętochłowice": 1.8, "Chorzów": 2.5, "Katowice": 4.1, "Siemianowice Śl.": 1.9, "Sosnowiec": 3.4, "Będzin": 2.2, "Dąbrowa Górnicza": 3.2, "Mysłowice": 2.4, "Tychy": 3.1, "Mikołów": 1.9, "Knurów": 1.6, "Piekary Śląskie": 1.8, "Tarnowskie Góry": 2.6, "Pyskowice": 1.5, "Jaworzno": 2.7 };
  const miasta = Object.keys(Z.CITY).map((n, i) => ({ n, c: miasto(n), d: blob(miasto(n), R[n] || 2, i + 3) }));
  const pol = (t, z) => { const p = t.map(q => pr(q[0], q[1])); return z ? sciezka(krzywa(p, true, 8).flat(), true) : sciezka(krzywa(p, false, 10).flat()); };
  const lasy = [
    [[18.87, 50.232], [18.93, 50.243], [18.985, 50.232], [19.03, 50.22], [19.1, 50.21], [19.12, 50.18], [19.07, 50.155], [19.04, 50.165], [18.99, 50.19], [18.95, 50.17], [18.93, 50.21], [18.88, 50.2]],
    [[18.38, 50.26], [18.47, 50.285], [18.55, 50.245], [18.6, 50.2], [18.61, 50.15], [18.56, 50.11], [18.45, 50.12], [18.36, 50.17]],
    [[18.84, 50.085], [18.91, 50.1], [18.97, 50.085], [19.04, 50.07], [19.03, 50.02], [18.93, 50], [18.83, 50.03]],
    [[18.68, 50.43], [18.74, 50.44], [18.8, 50.415], [18.82, 50.395], [18.77, 50.37], [18.71, 50.375], [18.68, 50.4]],
    [[18.7, 50.52], [18.82, 50.5], [18.95, 50.515], [19.03, 50.5], [19.02, 50.56], [18.85, 50.62], [18.66, 50.6]],
    [[19.25, 50.42], [19.34, 50.41], [19.43, 50.36], [19.44, 50.29], [19.36, 50.27], [19.3, 50.31], [19.27, 50.36]],
    [[19.2, 50.165], [19.27, 50.155], [19.36, 50.16], [19.4, 50.2], [19.35, 50.225], [19.31, 50.19], [19.24, 50.185]], [[18.52, 50.42], [18.58, 50.43], [18.6, 50.46], [18.53, 50.49], [18.46, 50.47]]
  ].map(t => pol(t, 1));
  const jeziora = [
    [[18.525, 50.372], [18.56, 50.382], [18.6, 50.378], [18.605, 50.368], [18.57, 50.36], [18.535, 50.362]], [[18.975, 50.415], [18.995, 50.432], [19.02, 50.43], [19.022, 50.415], [19, 50.405]], [[19.19, 50.362], [19.205, 50.378], [19.23, 50.376], [19.232, 50.36], [19.21, 50.352]],
    [[18.975, 50.092], [18.99, 50.098], [19.006, 50.09], [18.998, 50.08], [18.98, 50.082]], [[19.205, 50.135], [19.23, 50.142], [19.252, 50.13], [19.24, 50.118], [19.21, 50.12]], [[19.175, 50.45], [19.19, 50.462], [19.21, 50.455], [19.2, 50.438], [19.18, 50.435]], [[18.44, 50.392], [18.47, 50.4], [18.485, 50.39], [18.465, 50.38]]
  ].map(t => pol(t, 1));
  const rzeki = [
    [[18.99, 50.225], [18.93, 50.226], [18.88, 50.232], [18.82, 50.255], [18.76, 50.278], [18.71, 50.284], [18.672, 50.302], [18.63, 50.318], [18.59, 50.34], [18.53, 50.362], [18.44, 50.372], [18.2, 50.36]],
    [[18.98, 50.52], [18.99, 50.46], [18.985, 50.4], [19.04, 50.35], [19.075, 50.31], [19.11, 50.265], [19.143, 50.244]], [[19.3, 50.5], [19.2, 50.44], [19.21, 50.36], [19.15, 50.335], [19.125, 50.3], [19.143, 50.244], [19.18, 50.215], [19.215, 50.16], [19.235, 50.09], [19.24, 49.98]]
  ].map(t => pol(t));
  const tarcze = [["A4", 18.622, 50.2705], ["A4", 19.212, 50.187], ["A1", 18.712, 50.2355], ["A1", 18.9, 50.398], ["DTŚ", 18.828, 50.2985], ["S1", 19.202, 50.291], ["81", 18.846, 50.142], ["86", 19.0225, 50.155]].map(a => ({ t: a[0], p: pr(a[1], a[2]) }));
  return { zna, pr, odw, poz, baza, praca, miasto, miasta, droga, plan, objazd, drogi, lasy, jeziora, rzeki, tarcze, sciezka, dl };
})();
window.Geo = Geo;
