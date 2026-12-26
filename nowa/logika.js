/* Daty, kwoty, obliczenia i zapisy. Układ danych i zasady liczenia takie jak w obecnej apce. */
const NB = "\u00a0";
const dwa = n => String(n).padStart(2, "0");
const naDate = d => { const a = d.split("-").map(Number); return new Date(a[0], a[1] - 1, a[2], 12); };
const zDaty = x => x.getFullYear() + "-" + dwa(x.getMonth() + 1) + "-" + dwa(x.getDate());
const T = (() => { const q = new URLSearchParams(location.search).get("dzis"); return /^\d{4}-\d\d-\d\d$/.test(q || "") ? q : zDaty(new Date()); })();
const dod = (d, n) => { const x = naDate(d); x.setDate(x.getDate() + n); return zDaty(x); };
const roznica = (a, b) => Math.round((naDate(b) - naDate(a)) / 864e5);
const ymDod = (ym, n) => { const a = ym.split("-").map(Number), m = a[0] * 12 + a[1] - 1 + n; return Math.floor(m / 12) + "-" + dwa(m % 12 + 1); };
const dniW = ym => { const a = ym.split("-").map(Number); return new Date(a[0], a[1], 0).getDate(); };
const dow = d => (naDate(d).getDay() + 6) % 7;
const YM = T.slice(0, 7);
const teraz = () => { const x = new Date(); return x.getHours() + x.getMinutes() / 60; };
const naGodz = t => { if (!t) return null; const a = t.split(":").map(Number); return a[0] + (a[1] || 0) / 60; };
const zGodz = g => { const m = Math.round(g * 60); return dwa(Math.floor(m / 60) % 24) + ":" + dwa(m % 60); };
/* godziny od–do: gdy zmienia się początek, koniec idzie za nim */
const odDo = (a, b) => a ? a + (b && b > a ? "–" + b : "") : "";
const doGodz = (a, b, n, min) => !n ? "" : zGodz(Math.min(23.98, naGodz(n) + (a && b && b > a ? naGodz(b) - naGodz(a) : min / 60)));
const suma = (a, f) => a.reduce((s, x) => s + (+f(x) || 0), 0);

const DNI = ["pn", "wt", "śr", "cz", "pt", "so", "nd"];
const DNIP = ["poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota", "niedziela"];
const WDNI = ["w poniedziałek", "we wtorek", "w środę", "w czwartek", "w piątek", "w sobotę", "w niedzielę"];
const MIES = ["styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec", "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień"];
const MIESD = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
const MIESW = ["w styczniu", "w lutym", "w marcu", "w kwietniu", "w maju", "w czerwcu", "w lipcu", "w sierpniu", "we wrześniu", "w październiku", "w listopadzie", "w grudniu"];
const MIESK = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const Duza = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const odm = (n, a, b, c) => { n = Math.abs(n); return n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c; };

/* święta w Polsce, razem z Wielkanocą i Bożym Ciałem */
const _sw = {};
const swieto = d => {
  const r = d.slice(0, 4);
  if (!_sw[r]) {
    const y = +r, a = y % 19, b = Math.floor(y / 100), c = y % 100, e = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, g = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - e - c % 4) % 7, h = Math.floor((a + 11 * e + 22 * g) / 451), m = e + g - 7 * h + 114;
    const w = r + "-" + dwa(Math.floor(m / 31)) + "-" + dwa(m % 31 + 1);
    _sw[r] = { [r + "-01-01"]: "Nowy Rok", [r + "-01-06"]: "Trzech Króli", [w]: "Wielkanoc", [dod(w, 1)]: "Poniedziałek Wielkanocny", [r + "-05-01"]: "Święto Pracy", [r + "-05-03"]: "Święto Konstytucji", [dod(w, 60)]: "Boże Ciało", [r + "-08-15"]: "Wniebowzięcie", [r + "-11-01"]: "Wszystkich Świętych", [r + "-11-11"]: "Święto Niepodległości", [r + "-12-24"]: "Wigilia", [r + "-12-25"]: "Boże Narodzenie", [r + "-12-26"]: "Drugi dzień świąt" };
  }
  return _sw[r][d] || "";
};
const roboczy = d => dow(d) < 5 && !swieto(d);

/* wyświetlanie */
const F = {
  ukryj: false,
  licz: n => String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, NB).replace(/^/, n < -0.5 ? "−" : ""),
  zl: n => (F.ukryj ? "•••" : F.licz(n)) + NB + "zł",   // sumy: pełne złote
  lg: n => { const g = Math.round(Math.abs(n) * 100), z = F.licz(Math.floor(g / 100)); return (n < 0 && g ? "−" : "") + z + (g % 100 ? "," + dwa(g % 100) : ""); },
  zg: n => (F.ukryj ? "•••" : F.lg(+n || 0)) + NB + "zł",   // jedna kwota: z groszami, gdy są
  dm: d => !d ? "" : +d.slice(8) + " " + MIESD[+d.slice(5, 7) - 1] + (Math.abs(roznica(T, d)) > 300 ? " " + d.slice(0, 4) : ""),
  dmk: d => !d ? "" : +d.slice(8) + NB + MIESK[+d.slice(5, 7) - 1],
  dz: d => !d ? "" : d === T ? "dziś" : d === dod(T, 1) ? "jutro" : DNI[dow(d)] + " " + F.dm(d),
  dzk: d => !d ? "" : d === T ? "dziś" : d === dod(T, 1) ? "jutro" : DNI[dow(d)] + NB + (Math.abs(roznica(T, d)) < 25 ? +d.slice(8) : F.dmk(d)),
  pelna: d => !d ? "" : DNIP[dow(d)] + ", " + F.dm(d),
  za: d => { if (!d) return ""; const n = roznica(T, d); return n === 0 ? "dziś" : n === 1 ? "jutro" : n === -1 ? "wczoraj" : n > 0 ? "za " + F.dni(n) : F.dni(-n) + " temu"; },
  dni: n => n + NB + odm(n, "dzień", "dni", "dni"),
  termin: d => { if (!d) return ""; const n = roznica(T, d); return n === 0 || n === 1 ? F.za(d) : DNI[dow(d)] + " " + F.dm(d) + ", " + F.za(d); },
  po: d => F.dni(Math.max(1, roznica(d, T))) + " po terminie",
  mies: ym => MIES[+ym.slice(5) - 1] + (ym.slice(0, 4) === YM.slice(0, 4) ? "" : " " + ym.slice(0, 4)),
  miesR: ym => Duza(MIES[+ym.slice(5) - 1]) + " " + ym.slice(0, 4),
  wm: ym => MIESW[+ym.slice(5) - 1],
  nazw: n => (n || "").trim().split(" ").pop(),
  ini: n => (n || "?").trim().split(/\s+/).slice(0, 2).map(x => x[0]).join("").toUpperCase(),
  miasto: a => (a || "").split(",").pop().trim(),
  ulica: a => { const q = (a || "").split(","); return q.length > 1 ? q.slice(0, -1).join(",").trim() : ""; }
};

/* rodzaje sprzętu w odmianie */
const SP = {
  cpm: { n: "Szyna", d: "szyny", b: "szynę", ndm: "szyn", mn: "Szyny", wolny: "wolna", lit: "S" },
  wozek: { n: "Wózek", d: "wózka", b: "wózek", ndm: "wózków", mn: "Wózki", wolny: "wolny", lit: "W" },
  balkonik: { n: "Balkonik", d: "balkonika", b: "balkonik", ndm: "balkoników", mn: "Balkoniki", wolny: "wolny", lit: "B" },
  ambonka: { n: "Ambonka", d: "ambonki", b: "ambonkę", ndm: "ambonek", mn: "Ambonki", wolny: "wolna", lit: "A" }
};
const RODZAJE = ["cpm", "wozek", "balkonik", "ambonka"];
const KAUCJA = 0, CENA = { wozek: 100, balkonik: 70, ambonka: 100, wizyta: 230 };
const cenaSzyny = dni => 450 + Math.ceil(Math.max(0, dni - 14) / 7) * 200;
const ZRODLA = { reklama: ["Reklama", "mega", "b"], organicznie: ["Internet", "glob", "s4"], szpital: ["Szpital", "krzyz", "s3"], polecenie: ["Polecenie", "uscisk", "kw"] };
const JAK = ["Gotówka", "Przelew", "BLIK"], DOK = ["Paragon", "Faktura"];
const NIEZMIENNE_OD = "2026-11-09";   // od tego dnia transport jest osobną pozycją

const L = {
  rodz: typ => /ambonk/i.test(typ) ? "ambonka" : /balkonik/i.test(typ) ? "balkonik" : /w[oó]zek|vermeiren|elite/i.test(typ) ? "wozek" : "cpm",
  szt: (s, id) => s.machines.find(m => m.id === id) || null,
  os: (s, id) => s.patients.find(p => p.id === id) || null,
  wyp: (s, id) => s.rentals.find(r => r.id === id) || null,
  koniec: r => r.returnDate || r.endDate || r.startDate,
  aktywne: s => s.rentals.filter(r => r.status === "aktywne"),
  nastepny: r => { const c = r.cycles.filter(x => !x.cancelled); let d = c.length ? c[c.length - 1].dueDate : r.startDate; while (d < T) d = dod(d, 30); return d; },
  /* odbiór: termin ustalony z klientem, inaczej koniec okresu */
  odbior: r => r.plannedReturn || (r.renewable ? L.nastepny(r) : r.endDate),
  /* skąd rusza trasa: w tygodniu z pracy, w weekend i święto z domu; na dany dzień można zmienić */
  skad: (s, d) => (s.settings.skad || {})[d] || (dow(d) < 5 && !swieto(d) ? "praca" : "dom"),
  odbiorGodz: r => r.plannedReturn ? (r.plannedReturnAllDay ? "" : r.plannedReturnTime || "") : r.renewable || r.endAllDay ? "" : r.endTime || "",
  odbiorDo: r => r.plannedReturn ? (r.plannedReturnAllDay ? "" : r.plannedReturnUntil || "") : r.renewable || r.endAllDay ? "" : r.endUntil || "",
  /* dom i praca z Ustawień, tylko miejscowość */
  miejsce: (s, co) => { const n = ((s || { settings: {} }).settings.miejsca || {})[co]; return !n || n === (co === "praca" ? "Zabrze" : "Gliwice") ? Geo[co === "praca" ? "praca" : "baza"] : Geo.poz({ city: n, id: 3 }); },
  transportDo: r => { const k = +r.transport || 0; return !k || r.transportPaid || (r.startDate < NIEZMIENNE_OD) ? 0 : k; },
  wplacone: r => r.renewable ? suma(r.cycles, c => c.paid ? c.amount : 0) : (r.payments.length ? suma(r.payments, p => p.amount) : +r.amountPaid || 0) + suma(r.extensions, e => e.amountPaid),
  /* co jeszcze zostało do zapłaty za jedno wypożyczenie */
  pozycje: r => {
    const o = [], zak = r.status === "zakończone";
    if (r.renewable) r.cycles.forEach(c => { if (!c.paid && !c.cancelled && !c.stary && +c.amount > 0) o.push({ typ: "cykl", klucz: c.dueDate, kw: +c.amount, termin: c.dueDate, po: c.dueDate < T || zak, t: "Miesiąc od " + F.dm(c.dueDate) }); });
    else {
      const g = (+r.amount || 0) - (r.payments.length ? suma(r.payments, p => p.amount) : +r.amountPaid || 0), dni = roznica(r.startDate, r.extensions.length ? r.extensions[0].prevEndDate : r.endDate), po = zak || r.endDate < T;
      if (g > 0) o.push({ typ: "glowna", klucz: "g", kw: g, termin: r.endDate, po, t: "Wypożyczenie", d: "za " + F.dni(dni) });
      r.extensions.forEach(e => { const x = (+e.amountDue || 0) - (+e.amountPaid || 0); if (x > 0) o.push({ typ: "przedl", klucz: e.id, kw: x, termin: r.endDate, po, t: "Przedłużenie", d: "do " + F.dm(e.newEndDate) }); });
    }
    const tr = L.transportDo(r);
    if (tr) o.push({ typ: "transport", klucz: "t", kw: tr, termin: r.startDate, po: zak || r.startDate < T, t: "Transport", d: "dowóz i odbiór" });
    return o;
  },
  zalegle: s => {
    const o = [];
    s.rentals.forEach(r => { if (r.reserved) return; const p = L.pozycje(r).filter(x => x.typ !== "cykl" || x.po || roznica(T, x.termin) <= 3); if (p.length) o.push({ k: "r" + r.id, r, kto: r.patientName, pid: r.patientId, poz: p, razem: suma(p, x => x.kw), po: suma(p, x => x.po ? x.kw : 0), termin: p.map(x => x.termin).sort()[0] }); });
    s.visits.forEach(v => { if (v.status === "zakończona" && v.paid === false) o.push({ k: "v" + v.id, v, kto: v.patientName, pid: v.patientId, poz: [{ typ: "wizyta", klucz: v.id, kw: +v.price, termin: v.date, po: v.date < T, t: "Wizyta", d: F.dm(v.date) }], razem: +v.price, po: v.date < T ? +v.price : 0, termin: v.date }); });
    return o.filter(x => x.po || x.v || roznica(T, x.termin) <= 3).sort((a, b) => (b.po > 0) - (a.po > 0) || a.termin.localeCompare(b.termin));
  },
  zaCo: (s, z) => z.v ? "wizyta " + F.dm(z.v.date) : L.kod(s, z.r) + (z.poz.length === 1 && z.poz[0].typ === "transport" ? ", transport" : z.r.renewable ? ", opłata za miesiąc" : z.poz.length === 1 && z.poz[0].typ === "przedl" ? ", przedłużenie" : ""),
  doOdbioru: s => L.aktywne(s).filter(r => !r.reserved).map(r => ({ r, d: L.odbior(r) })).sort((a, b) => a.d.localeCompare(b.d) || (a.r.renewable && !a.r.plannedReturn) - (b.r.renewable && !b.r.plannedReturn)),
  /* stan sztuki: wolny, pacjent (u kogoś), rezerw, serwis */
  stan: (s, m) => {
    const r = s.rentals.find(x => x.machineId === m.id && x.status === "aktywne" && !x.reserved), z = s.rentals.find(x => x.machineId === m.id && x.status === "aktywne" && x.reserved);
    return { r, z, stan: r ? "pacjent" : L.uwagi(s, m).some(u => u.blok) ? "serwis" : z ? "rezerw" : "wolny" };
  },
  wolna: (s, m, od, doo) => !s.rentals.some(r => r.machineId === m.id && r.status === "aktywne" && r.startDate <= (doo || "9999") && (r.renewable && !r.plannedReturn ? "9999" : L.odbior(r)) >= od),
  uwagi: (s, m) => (s.stock.issues[m.type] || []).filter(u => u.machineId === m.id && !u.done),
  wszUwagi: s => s.machines.filter(m => !m.archived).flatMap(m => L.uwagi(s, m).map(u => ({ m, u }))).concat(Object.keys(s.stock.issues).flatMap(t => s.stock.issues[t].filter(u => !u.done && !u.machineId).map(u => ({ m: { id: null, type: t, code: t }, u })))),
  zarobil: (s, m) => suma(s.rentals.filter(r => r.machineId === m.id), L.wplacone),
  sztuki: (s, k) => s.machines.filter(m => !m.archived && L.rodz(m.type) === k),
  wolne: (s, k) => L.sztuki(s, k).filter(m => L.stan(s, m).stan === "wolny"),
  /* najbliższy dzień, kiedy da się przywieźć: po pracy, od poniedziałku do piątku, gdy jest wolna sztuka */
  kiedyWolne: (s, k, dni) => { for (let i = 1; i < 90; i++) { const d = dod(T, i); if (!roboczy(d)) continue; const m = L.sztuki(s, k).find(x => L.stan(s, x).stan !== "serwis" && L.wolna(s, x, d, k === "cpm" ? dod(d, dni || 14) : null)); if (m) return { d, m }; const b = L.bezNr(s, k).find(x => x.wolne); if (b) return { d, m: null, typ: b.typ }; } return null; },

  /* wszystko, co jest w kalendarzu jednego dnia */
  dzien: (s, d, co) => {
    const o = [], idx = L.idx(s), dz = naDate(d).getDay();
    (idx.wiz[d] || []).forEach(v => o.push({ k: "w" + v.id, typ: "wizyta", kr: "w", t: v.time, kto: v.patientName, n: F.nazw(v.patientName), td: v.endTime || "", op: v.type && /masa/i.test(v.type) ? "masaż" : "wizyta", m: F.miasto((L.os(s, v.patientId) || {}).address), kw: v.status === "zaplanowana" ? +v.price || 0 : 0, zrob: v.status === "zakończona", v }));
    (idx.start[d] || []).forEach(r => { const k = L.rodz(r.equipment); o.push({ k: "d" + r.id, typ: "dowoz", kr: "s", t: r.startAllDay ? "" : r.startTime, td: r.startAllDay ? "" : r.startUntil, kto: r.patientName, n: F.nazw(r.patientName), op: "dowóz " + SP[k].d, m: L.miasto(s, r), kw: r.reserved ? (+r.amount || 0) + (+r.transport || 0) : 0, sp: k, stan: "wolny", zrob: !r.reserved && d < T, r }); });
    (idx.kon[d] || []).forEach(r => { const k = L.rodz(r.equipment); o.push({ k: "o" + r.id, typ: "odbior", kr: "s", t: r.status === "zakończone" ? "" : L.odbiorGodz(r), td: r.status === "zakończone" ? "" : L.odbiorDo(r), kto: r.patientName, n: F.nazw(r.patientName), op: "odbiór " + SP[k].d, m: L.miasto(s, r), kw: r.status === "aktywne" ? suma(L.pozycje(r), x => x.kw) : 0, sp: k, stan: "pacjent", zrob: r.status === "zakończone", r }); });
    s.events.forEach(e => { if (e.repeat ? d >= e.date && e.repeat.days.includes(dz) && (!e.repeat.until || d <= e.repeat.until) && !(e.skip || []).includes(d) : e.date === d) o.push({ k: "e" + e.id + d, typ: "wyd", kr: e.cat === "dzieci" ? "dz" : "p", t: e.allDay ? "" : e.time, td: e.allDay ? "" : e.endTime, kto: e.title, n: e.title.split(" ")[0].length > 3 ? e.title.split(" ")[0] : e.title, op: e.notes || "", m: F.miasto(e.address), kw: 0, e, d }); });
    return o.filter(x => !co || co === "Razem" || (co === "Dzieci" ? x.kr === "dz" : x.kr !== "dz")).map(x => Object.assign(x, { d })).sort((a, b) => (a.t || "0") < (b.t || "0") ? -1 : (a.t || "0") > (b.t || "0") ? 1 : 0);
  },
  _i: new WeakMap(),
  idx: s => {
    let x = L._i.get(s.rentals); if (x && x.v === s.visits) return x;
    x = { v: s.visits, wiz: {}, start: {}, kon: {}, zapl: {}, nr: {} }; const w = (o, k, v) => { if (k) (o[k] = o[k] || []).push(v); };
    s.visits.forEach(v => { if (v.status !== "anulowana") w(x.wiz, v.date, v); });
    s.rentals.forEach(r => { x.nr[r.id] = r; w(x.start, r.startDate, r); if (!r.renewable || r.plannedReturn || r.status === "zakończone") w(x.kon, r.status === "zakończone" ? L.koniec(r) : L.odbior(r), r); r.payments.forEach(p => { x.zapl[p.id] = r; }); });
    L._i.set(s.rentals, x); return x;
  },
  dojazdy: l => l.filter(x => x.typ !== "wyd" && !x.zrob),

  /* jedna lista „Do zrobienia” */
  zrobic: s => {
    const o = [], od = (s.settings.odhaczone || {});
    const dalej = roboczy(dod(T, 1)) || dow(T) !== 4 ? [dod(T, 1)] : [dod(T, 1), dod(T, 2), dod(T, 3)];
    L.aktywne(s).forEach(r => { const d = r.reserved ? r.startDate : L.odbior(r); if ((!r.renewable || r.plannedReturn || r.reserved) && dalej.includes(d)) o.push({ k: "tel" + r.id + d, t: "Zadzwoń: " + r.patientName, d: (d === dod(T, 1) ? "jutro" : WDNI[dow(d)]) + " " + (r.reserved ? "dowóz " : "odbiór ") + SP[L.rodz(r.equipment)].d, ik: "tel", tel: r.phone, r }); });
    s.todos.filter(t => !t.done).forEach(t => o.push({ k: "zad" + t.id, t: t.text, zad: t }));
    L.wszUwagi(s).forEach(({ m, u }) => o.push({ k: "uwa" + m.type + u.id, t: u.text, d: SP[L.rodz(m.type)].n.toLowerCase() + " " + m.code, ik: "klucz", uwaga: u, m }));
    s.machines.filter(m => !m.archived).forEach(m => { const n = L.przeglad(m); if (n !== null && n <= 14) o.push({ k: "ser" + m.id + (m.lastServiceDate || ""), t: "Przegląd szyny " + m.code, d: n < 0 ? F.dni(-n) + " po terminie" : n === 0 ? "dziś" : "za " + F.dni(n), po: n < 0, ik: "klucz", serwis: m }); });
    s.patients.forEach(p => { if (!p.birthday || p.archived) return; for (let i = 0; i <= 7; i++) { const d = dod(T, i); if (p.birthday.slice(5) === d.slice(5)) { const w = +d.slice(0, 4) - +p.birthday.slice(0, 4); o.push({ k: "uro" + p.id + d.slice(0, 4), t: p.name + ", " + w + " " + odm(w, "rok", "lata", "lat"), d: i === 0 ? "urodziny dziś" : i === 1 ? "urodziny jutro" : "urodziny " + WDNI[dow(d)], ik: "tort", os: p }); } } });
    s.nfz.forEach(n => { const d = L.nastWniosek(n); if (d && roznica(T, d) <= 14 && roznica(T, d) > -60) o.push({ k: "nfz" + n.id + d, t: "Wniosek: " + n.patientName, d: d <= T ? "można już złożyć" : "można złożyć od " + F.dm(d), ik: "wozek", nfz: n }); });
    const ym = +T.slice(8) <= 12 ? ymDod(YM, -1) : YM, zr = L.zamkniete(s, ym), zl = L.zam(s, ym).length, kon = roznica(T, ym + "-" + dwa(dniW(ym)));
    if (zr < zl && (kon < 0 || kon <= 6)) o.push({ k: "zam" + ym, t: "Zamknij " + MIES[+ym.slice(5) - 1], d: zr + " z " + zl, ik: "wykres", zam: ym });
    return o.filter(x => !od[x.k]);
  },
  nastWniosek: n => n.realized && n.orderDate ? (n.hasDisabilityCert ? (+n.orderDate.slice(0, 4) + 1) : (+n.orderDate.slice(0, 4) + 4)) + n.orderDate.slice(4).replace("-02-29", "-02-28") : "",

  /* pieniądze */
  wplywy: (s, ym) => s.finances.filter(f => f.date.startsWith(ym)),
  wplynelo: (s, ym, doDnia) => suma(s.finances, f => f.date.startsWith(ym) && (!doDnia || +f.date.slice(8) <= doDnia) ? f.amount : 0),
  wydatki: (s, ym) => ((s.budget.months[ym] || {}).expenses || []).concat(L.stale(s, ym, "expense")),
  pasywny: (s, ym) => suma(s.rentals, r => r.renewable ? suma(r.cycles.slice(1), c => !c.cancelled && c.dueDate.startsWith(ym) ? c.amount : 0) : 0),
  zamkniete: (s, ym) => L.zam(s, ym).filter(x => x.ok).length,
  /* lista punktów miesiąca: własna, a gdy jej nie ma, kopia ostatniej wcześniejszej */
  zamLista: (s, ym) => { const l = s.settings.monthClose.lists || {}, k = Object.keys(l).filter(x => x <= ym).sort().pop(); return k ? l[k] : L.ZAM.map(id => ({ id, text: "", note: "" })); },
  ZAM: ["s8", "s9", "s10", "s13", "s1", "s2", "s4", "s3", "s6", "s5", "s7", "s11", "s12"],
  zam: (s, ym) => {
    const g = s.settings.monthClose.done[ym] || {}, z = L.zalegle(s).filter(x => x.po), uw = L.wszUwagi(s), prz = s.machines.filter(m => !m.archived && L.przeglad(m) !== null && L.przeglad(m) < 0), bez = L.aktywne(s).filter(r => !r.reserved && !r.renewable && L.odbior(r) < T), kop = s.settings.lastBackupAt ? roznica(zDaty(new Date(s.settings.lastBackupAt)), T) : 999, nm = ymDod(ym, 1), rekl = suma(L.koszty(s, ym).filter(x => /Marketing|Reklama/.test(x.subcat)), x => x.amount), fir = L.stale(s, ym, "expense").filter(x => x.cat === "Firma");
    const p = (id, t, d, auto, zle) => ({ id, t, d, auto: auto !== undefined, zle, ok: auto !== undefined ? auto : !!g[id] });
    const lis = L.zamLista(s, ym); return [
      p("s8", "Nieopłacone wypożyczenia", z.length ? z.length + " " + odm(z.length, "osoba", "osoby", "osób") + " po terminie, " + F.zl(suma(z, x => x.po)) : "wszystko zapłacone", !z.length, true),
      p("s9", "Przeglądy i uwagi", uw.length || prz.length ? [uw.length ? uw.length + " " + odm(uw.length, "uwaga", "uwagi", "uwag") : "", prz.length ? "przegląd " + prz.map(m => m.code).join(", ") : ""].filter(Boolean).join(", ") : "nic nie czeka", !uw.length && !prz.length, true),
      p("s10", "Terminy odbioru szyn", bez.length ? bez.length + " " + odm(bez.length, "szyna", "szyny", "szyn") + " bez nowego terminu" : "ustalone", !bez.length, true),
      p("s13", "Kopia zapasowa", kop > 400 ? "jeszcze nie było" : kop === 0 ? "zrobiona dziś" : "zrobiona " + (kop === 1 ? "wczoraj" : F.dni(kop) + " temu"), kop <= 7, true),
      p("s1", "Koszty reklamy", "w apce " + F.zl(rekl) + ", porównaj z Google Ads"), p("s2", "Faktury kosztowe", "paliwo, serwis, zakupy"),
      p("s4", "Raport z kasy", "w apce " + F.zl(L.wplynelo(s, ym)) + ", porównaj z raportem"), p("s3", "Opłacić zobowiązania", fir.length ? fir.map(x => x.desc).join(", ") : "stałe koszty"),
      p("s6", "ZUS i podatek", "do 20 " + MIESD[+nm.slice(5) - 1]), p("s5", "VAT-9M", "za usługi Google, do 25 " + MIESD[+nm.slice(5) - 1]), p("s7", "Dokumenty do księgowej", "faktury i raport z kasy"),
      p("s11", "Majątek", "zapisz stan na koniec miesiąca"), p("s12", "Statystyki", "rzut oka na miesiąc")].filter(x => lis.some(y => y.id === x.id)).concat(lis.filter(y => !L.ZAM.includes(y.id)).map(y => ({ ...p(y.id, y.text, y.note || ""), wlasny: true })));
  },

  /* statystyki za ostatnie 12 miesięcy */
  stat: s => {
    const od = dod(T, -364), dni = L.zajete(s, od, T), wyn = suma(dni, x => x.v), moz = suma(dni, x => x.ile), msc = Array.from({ length: 12 }, (_, i) => ymDod(YM, i - 12)).map(ym => ({ ym, v: L.wplynelo(s, ym) })), po = msc.slice().sort((a, b) => b.v - a.v);
    const nowe = s.rentals.filter(r => r.startDate >= od && !r.reserved), rekl = new Set(nowe.filter(r => r.source === "reklama").map(r => r.patientId)), kRekl = suma(msc.concat({ ym: YM }), x => suma(L.koszty(s, x.ym).filter(k => /Marketing|Reklama/.test(k.subcat) && k.date >= od && k.date <= T), k => k.amount));
    const kup = suma(s.machines.filter(m => !m.archived), m => m.price), zar = suma(s.machines.filter(m => !m.archived), m => L.zarobil(s, m)), szy = suma(s.rentals.filter(r => L.rodz(r.equipment) === "cpm" && r.startDate >= od), L.wplacone);
    const pory = [["Zima", [12, 1, 2]], ["Wiosna", [3, 4, 5]], ["Lato", [6, 7, 8]], ["Jesień", [9, 10, 11]]].map(([n, m]) => { const x = msc.filter(q => m.includes(+q.ym.slice(5))); return { n, v: x.length ? suma(x, q => q.v) / x.length : 0 }; }).sort((a, b) => b.v - a.v);
    const zr = Object.keys(ZRODLA).map(k => ({ k, n: ZRODLA[k][0], v: new Set(nowe.filter(r => r.source === k).map(r => r.patientId)).size }));
    const dz = +T.slice(8), rok = L.wplynelo(s, ymDod(YM, -12), dz), ten = L.wplynelo(s, YM);
    return { dni, proc: moz ? Math.round(wyn / moz * 100) : 0, puste: moz - wyn, stawka: wyn ? szy / wyn : 0, msc, naj: po[0], najg: po[11], klient: rekl.size ? kRekl / rekl.size : 0, zRekl: rekl.size, kRekl, kup, zar, pory, zr, rok, ten };
  },
  kurs: (w, k) => !k || k === "PLN" ? 1 : (w.exchangeRates || {})[k] || 1,
  majatek: w => suma(w.assets, a => a.amount * L.kurs(w, a.currency)) - suma(w.liabilities, a => a.amount * L.kurs(w, a.currency)),

  szukaj: (s, q) => {
    const b = x => (x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l"), w = b(q.trim()), cyf = q.replace(/\D/g, ""), ma = x => b(x).split(/[\s,-]+/).some((_, i, a) => a.slice(i).join(" ").startsWith(w)) || b(x).includes(w);
    if (w.length < 1) return null;
    const os = s.patients.filter(p => ma(p.name) || ma(F.miasto(p.address)) && w.length > 2 || cyf.length > 2 && [p.phone].concat((p.phones || []).map(x => x.number)).some(n => (n || "").replace(/\D/g, "").includes(cyf))).sort((a, b) => !!a.archived - !!b.archived).slice(0, 6), id = new Set(os.map(p => p.id));
    const kal = []; for (let i = 0; i < 45 && kal.length < 4; i++) L.dzien(s, dod(T, i)).forEach(x => { if (kal.length < 4 && (ma(x.kto) || ma(x.op) && w.length > 3)) kal.push(x); });
    return { os, wyp: s.rentals.filter(r => r.status === "aktywne" && (id.has(r.patientId) || ma(L.kod(s, r)) || ma(r.equipment))).slice(0, 5), szt: s.machines.filter(m => (!m.archived || m.retired) && (ma(m.code) || ma(m.type) || b(m.code).replace("-", "").includes(w.replace("-", "")))).slice(0, 5), kal };
  }
};

/* ── zapisy: każdy zwraca nowy stan ── */
let _nr = Date.now() * 100;
const nid = () => ++_nr;
const zmienW = (l, id, f) => l.map(x => x.id === id ? Object.assign({}, x, typeof f === "function" ? f(x) : f) : x);
/* pozycja już zapłacona: druga taka sama wpłata niczego nie dopisuje */
const oplacone = (r, p) => {
  if (p.typ === "glowna") return (+r.amountPaid || 0) >= (+r.amount || 0);
  if (p.typ === "transport") return !!r.transportPaid;
  if (p.typ === "przedl") { const e = r.extensions.find(x => x.id === p.klucz); return !e || (+e.amountPaid || 0) >= (+e.amountDue || 0); }
  const c = r.cycles.find(x => x.dueDate === p.klucz); return !c || c.paid;
};
const A = {
  ust: (s, p) => ({ ...s, settings: { ...s.settings, ...p } }),
  skad: (s, d) => A.ust(s, { skad: { ...(s.settings.skad || {}), [d]: L.skad(s, d) === "praca" ? "dom" : "praca" } }),
  odhacz: (s, k) => A.ust(s, { odhaczone: { ...(s.settings.odhaczone || {}), [k]: T } }),
  wplata: (s, z, poz, x) => {
    const d = (x && x.data) || T, jak = (x && x.jak) || "Gotówka", dok = (x && x.dok) || "Paragon", fin = [], wpis = (src, kat, kw, op) => fin.push({ id: nid(), sourceId: src, date: d, type: "przychód", category: kat, amount: kw, description: op, how: jak, doc: dok });
    if (z.v) { if ((s.visits.find(v => v.id === z.v.id) || { paid: true }).paid) return s; wpis("visit-" + z.v.id, "Wizyta", poz[0].kw, "Wizyta – " + z.kto); return { ...s, visits: zmienW(s.visits, z.v.id, { paid: true }), finances: fin.concat(s.finances) }; }
    const rentals = zmienW(s.rentals, z.r.id, r => {
      let n = { ...r }; const op = co => co + " – " + r.patientName + " (" + r.equipment + ")";
      poz.forEach(p => {
        if (!(p.kw > 0) || oplacone(n, p)) return;
        if (p.typ === "glowna") { const id = nid(); n.payments = n.payments.concat({ id, amount: p.kw, date: d, how: jak, doc: dok }); n.amountPaid = (+n.amountPaid || 0) + p.kw; wpis("payment-" + id, "Wypożyczalnia", p.kw, op("Wypożyczenie")); }
        if (p.typ === "przedl") { n.extensions = zmienW(n.extensions, p.klucz, e => ({ amountPaid: (+e.amountPaid || 0) + p.kw, paidDate: d })); wpis("extend-" + r.id + "-" + p.klucz, "Wypożyczalnia", p.kw, op("Przedłużenie")); }
        if (p.typ === "transport") { n.transportPaid = true; n.transportPaidDate = d; wpis("transport-" + r.id, "Wypożyczalnia", p.kw, op("Transport")); }
        if (p.typ === "cykl") { n.cycles = n.cycles.map(c => c.dueDate === p.klucz ? { ...c, paid: true, paidDate: d, how: jak } : c); wpis("cycle-" + r.id + "-" + p.klucz, "Wypożyczalnia", p.kw, op("Wypożyczenie") + " od " + F.dm(p.klucz)); }
      });
      return n;
    });
    return { ...s, rentals, finances: fin.concat(s.finances) };
  },
  osobaUsun: (s, id) => ({ ...s, patients: s.patients.filter(p => p.id !== id), visits: s.visits.filter(v => !(v.patientId === id && v.status === "zaplanowana")) }),
  noweWyp: (s, f) => {
    let n = s, pid = f.osoba; if (!pid) { n = A.osoba(s, { name: f.imie, phone: f.tel, street: f.ulica, city: f.miasto, source: f.zrodlo }); pid = n._ost; } else n = A.uzupelnij(n, pid, f);
    const p = L.os(n, pid), m = L.szt(n, f.sztuka), mies = !f.koniec, id = nid(), rez = f.start > T;
    const r = { id, patientId: pid, patientName: p.name, phone: p.phone, address: f.adres || p.address, equipment: m ? m.type : f.typ || SP[f.k].n, machineId: m ? m.id : null, startDate: f.start, startTime: f.godz || "17:00", startUntil: f.godz && f.godzDo || "", startAllDay: !f.godz, endDate: mies ? "" : f.koniec, endTime: "10:00", endAllDay: true, renewable: mies, amount: +f.kwota || 0, amountPaid: 0, transport: +f.transport || "", transportPaid: false, transportPaidDate: null, notes: f.notatka || "", source: f.zrodlo || p.source || "", payments: [], cycles: mies ? [{ dueDate: f.start, month: f.start.slice(0, 7), amount: +f.kwota || 0, paid: false, paidDate: null }] : [], extensions: [], cpm: null, status: "aktywne", reserved: rez, reservedAt: rez ? T : null };
    return { ...n, rentals: [r].concat(n.rentals), _ost: id };
  },
  wyp: (s, id, p) => ({ ...s, rentals: zmienW(s.rentals, id, p) }),
  wypUsun: (s, id) => { const r = L.wyp(s, id), pl = new Set((r ? r.payments : []).map(p => "payment-" + p.id)); return { ...s, rentals: s.rentals.filter(x => x.id !== id), finances: s.finances.filter(f => !pl.has(f.sourceId) && !new RegExp("^(transport|extend|cycle)-" + id + "(-|$)").test(f.sourceId)) }; },
  dowiezione: (s, id) => { const st = L.wyp(s, id).startDate, d = st > T ? T : st; return A.wyp(okresyNa(s, id, c => c.dueDate === st ? d : c.dueDate), id, { reserved: false, startDate: d }); },
  przedluz: (s, id, d, kw) => A.wyp(s, id, r => ({ endDate: d, plannedReturn: "", extensions: r.extensions.concat({ id: nid(), prevEndDate: r.endDate, newEndDate: d, endTime: "10:00", amountDue: +kw || 0, amountPaid: 0, notes: "", date: T, paidDate: null }) })),
  termin: (s, id, d, t, u) => A.wyp(s, id, { plannedReturn: d, plannedReturnAllDay: !t, plannedReturnTime: t || "", plannedReturnUntil: t && u || "" }),
  /* cofnięte przedłużenie: tylko ostatnie, razem z wpłatą */
  przedluzUsun: (s, id, eid) => ({ ...A.wyp(s, id, r => { const e = r.extensions.find(x => x.id === eid); return { extensions: r.extensions.filter(x => x.id !== eid), endDate: e && e.newEndDate === r.endDate ? e.prevEndDate : r.endDate }; }), finances: s.finances.filter(f => f.sourceId !== "extend-" + id + "-" + eid) }),
  /* poprawka tego, co wpisane przy dodawaniu; zapłacone miesiące i wpłaty zostają */
  popraw: (s, id, f) => {
    const r = L.wyp(s, id); if (!r) return s;
    const m = L.szt(s, f.sztuka), typ = m ? m.type : f.typ || r.equipment, kw = +f.kwota || 0, prz = r.extensions.length, ile = roznica(r.startDate, f.start), zadna = !r.cycles.some(c => c.paid), prz1 = d => ({ dueDate: dod(d, ile), month: dod(d, ile).slice(0, 7) });
    const n = A.wyp(s, id, { machineId: m ? m.id : f.typ ? null : r.machineId, equipment: typ, startDate: f.start, startAllDay: !f.godz, startTime: f.godz || r.startTime, startUntil: f.godz && f.godzDo || "", amount: kw, transport: r.transportPaid ? r.transport : +f.transport || "", address: f.adres.trim(), source: f.zrodlo, reserved: r.status === "aktywne" && f.start > T || r.reserved,
      ...(r.renewable ? { cycles: r.cycles.map(c => c.paid ? c : { ...c, amount: kw, ...(zadna ? prz1(c.dueDate) : {}) }) } : { endDate: f.koniec, extensions: r.extensions.map((e, i) => i === prz - 1 ? { ...e, newEndDate: f.koniec } : e) }),
      ...(r.status === "zakończone" ? { returnDate: f.zwrot, ...(r.renewable ? { endDate: f.zwrot } : {}) } : {}) });
    return typ === r.equipment ? n : { ...n, finances: n.finances.map(x => (L.wypDla(s, x) || {}).id === id ? { ...x, description: x.description.replace("(" + (r.equipment || "Do ustalenia") + ")", "(" + typ + ")") } : x) };
  },
  cofnijZwrot: (s, id) => A.wyp(s, id, r => ({ status: "aktywne", returnDate: null, ...(r.renewable ? { endDate: "" } : {}) })),
  /* dopisuje do karty osoby tylko to, czego w niej brakuje; wybrana osoba wychodzi z archiwum */
  uzupelnij: (s, id, f) => { const p = L.os(s, id); if (!p) return s; const adr = [f.ulica, f.miasto].map(x => (x || "").trim()).filter(Boolean).join(", "), q = {}; if (!p.phone && (f.tel || "").trim()) q.phone = f.tel.trim(); if (!p.address && adr) q.address = adr; if (p.archived && !p.anonymized) q.archived = false; return Object.keys(q).length ? { ...s, patients: zmienW(s.patients, id, q) } : s; },
  wizyty: (s0, f) => { const s = A.uzupelnij(s0, f.osoba, f), p = L.os(s, f.osoba), o = []; if (!p) return s; for (let i = 0; i < (f.ile || 1); i++) o.push({ id: nid(), date: dod(f.data, i * 7), time: f.godz, type: "Rehabilitacja domowa", price: String(f.cena), status: "zaplanowana", patientId: p.id, patientName: p.name, notes: "", seria: (f.ile || 1) > 1 ? f.data : "" }); return { ...s, visits: s.visits.concat(o) }; },
  wizytaUsun: (s, id, dalsze) => { const v = s.visits.find(x => x.id === id); return !v ? s : { ...s, visits: s.visits.filter(x => x.id !== id && !(dalsze && x.patientId === v.patientId && x.status === "zaplanowana" && x.date > v.date)) }; },
  poWizycie: (s, id, f) => {
    const v = s.visits.find(x => x.id === id); if (!v) return s; let n = A.wizyta(s, id, { notes: f.notatka, status: "zakończona", paid: !!f.wplata });
    if (f.wplata && !s.finances.some(x => x.sourceId === "visit-" + id)) n = { ...n, finances: [{ id: nid(), sourceId: "visit-" + id, date: T < v.date ? T : v.date, type: "przychód", category: "Wizyta", amount: +v.price, description: "Wizyta – " + v.patientName, how: f.jak || "Gotówka", doc: "Paragon" }].concat(n.finances) };
    if (f.nast && !n.visits.some(x => x.patientId === v.patientId && x.date === f.nast)) n = { ...n, visits: n.visits.concat({ ...v, id: nid(), date: f.nast, status: "zaplanowana", notes: "", paid: undefined }) };
    return n;
  },
  wyd: (s, f) => ({ ...s, events: f.id ? zmienW(s.events, f.id, f) : s.events.concat({ endTime: "", notes: "", address: "", cat: "", repeat: null, skip: [], ...f, id: nid() }) }),
  wydUsun: (s, id, d) => ({ ...s, events: d ? zmienW(s.events, id, e => ({ skip: (e.skip || []).concat(d) })) : s.events.filter(e => e.id !== id) }),
  przeloz: (s, w, d) => w.typ === "wizyta" ? A.wizyta(s, w.v.id, { date: d })
    : w.typ === "dowoz" ? (n => A.wyp(okresyNa(s, w.r.id, c => dod(c.dueDate, n)), w.r.id, r => ({ startDate: d, endDate: r.endDate ? dod(r.endDate, n) : r.endDate })))(roznica(w.r.startDate, d))
      : w.typ === "odbior" ? A.termin(s, w.r.id, d, L.odbiorGodz(w.r), L.odbiorDo(w.r))
        : w.e.repeat ? A.wyd(A.wydUsun(s, w.e.id, w.d), { ...w.e, id: undefined, date: d, repeat: null, skip: [] }) : A.wyd(s, { ...w.e, date: d }),
  zad: (s, t) => ({ ...s, todos: s.todos.concat({ id: nid(), text: t.trim(), done: false }) }),
  zadOk: (s, id) => ({ ...s, todos: zmienW(s.todos, id, t => ({ done: !t.done })) }),
  zadUsun: (s, id) => ({ ...s, todos: s.todos.filter(t => t.id !== id) }),
  uwaga: (s, m, t) => ({ ...s, stock: { ...s.stock, issues: { ...s.stock.issues, [m.type]: (s.stock.issues[m.type] || []).concat({ id: nid(), text: t.trim(), created: T, done: false, doneDate: "", machineId: m.id }) } } }),
  uwagaOk: (s, typ, id) => ({ ...s, stock: { ...s.stock, issues: { ...s.stock.issues, [typ]: zmienW(s.stock.issues[typ] || [], id, { done: true, doneDate: T }) } } }),
  serwis: (s, id, f) => ({ ...s, machines: zmienW(s.machines, id, m => ({ lastServiceDate: f.rodz === "Przegląd" ? f.data : m.lastServiceDate, serviceLog: [{ id: nid(), date: f.data, kind: f.rodz, type: f.rodz, desc: f.opis || f.rodz, cost: +f.koszt || 0 }].concat(m.serviceLog) })) }),
  sztuka: (s, f) => ({ ...s, machines: f.id ? zmienW(s.machines, f.id, f) : s.machines.concat({ serialNo: "", purchaseDate: T, price: 0, notes: "", lastServiceDate: "", servicePeriodDays: 365, serviceLog: [], archived: false, createdAt: T, ...f, id: nid() }) }),
  nfz: (s, f) => ({ ...s, nfz: f.id ? zmienW(s.nfz, f.id, f) : [{ patientId: 0, phone: "", address: "", email: "", hasDisabilityCert: false, wheelchairModel: "", orderDate: "", notes: "", source: "organicznie", realized: false, ...f, id: nid() }].concat(s.nfz) }),
  zamOk: (s, ym, id) => { const c = s.settings.monthClose, g = { ...(c.done[ym] || {}) }; if (g[id]) delete g[id]; else g[id] = T; return A.ust(s, { monthClose: { ...c, done: { ...c.done, [ym]: g } } }); },
  promo: (s, id, ym, tid) => A.ust(s, { promos: zmienW(s.settings.promos, id, p => ({ months: { ...p.months, [ym]: zmienW(p.months[ym], tid, t => ({ done: t.done ? null : T })) } })) }),
  promoNowa: (s, n) => A.ust(s, { promos: s.settings.promos.concat({ id: "p" + nid(), name: n, months: { [YM]: ["Wpływ na konto", "5 płatności kartą", "Płatność BLIK"].map(t => ({ id: "q" + nid(), text: t, done: null })) } }) }),
  /* następny miesiąc dopisuje się sam, w dniu, w którym się zaczyna; wizyta z minionego dnia liczy się jak odbyta */
  dopisz: s => {
    let zm = false;
    const rentals = s.rentals.map(r => {
      if (!r.renewable || r.status !== "aktywne" || r.reserved || !(r.cycles.length || r.bezDo)) return r;
      const c = r.cycles.slice(), o = c.length ? c[c.length - 1].dueDate : ""; let d = dod(r.bezDo && r.bezDo > o ? r.bezDo : o, 30), g = 0;
      while (d <= T && (!r.plannedReturn || d < r.plannedReturn) && g++ < 40) { c.push({ dueDate: d, month: d.slice(0, 7), amount: r.amount, paid: false, paidDate: null }); d = dod(d, 30); zm = true; }
      return c.length === r.cycles.length ? r : { ...r, cycles: c };
    });
    const min = s.visits.filter(v => v.status === "zaplanowana" && v.date && v.date < T); if (!min.length) return zm ? { ...s, rentals } : s;
    const ma = new Set(s.finances.map(zrod)), id = new Set(min.map(v => v.id));
    return { ...s, rentals, visits: s.visits.map(v => id.has(v.id) ? { ...v, status: "zakończona" } : v), finances: min.filter(v => !v.skipFinance && +v.price > 0 && !ma.has("visit-" + v.id)).map(v => ({ id: nid(), sourceId: "visit-" + v.id, date: v.date, type: "przychód", category: "Wizyta", amount: +v.price, description: "Wizyta – " + v.patientName, how: "", doc: "" })).concat(s.finances) };
  }
};

/* „szyna Adam Dudek od poniedziałku, 450, transport 100” → wypełniona karta */
const MIASTAF = [["Gliwice", /gliwic/], ["Zabrze", /zabrz/], ["Bytom", /bytom/], ["Ruda Śląska", /rud[aęyz]/], ["Knurów", /knur/], ["Mikołów", /miko[lł]/], ["Chorzów", /chorz/], ["Katowice", /katow/], ["Tychy", /tych/], ["Tarnowskie Góry", /tarnow/], ["Pyskowice", /pyskow/], ["Piekary Śląskie", /piekar/], ["Świętochłowice", /[sś]wi[eę]toch/], ["Sosnowiec", /sosnow/]];
const zdanie = (s, txt) => {
  const o = {}, t = " " + txt.toLowerCase().replace(/\s+/g, " ") + " "; let r = t, m;
  o.rodz = /szyn|artromot|kinetec|cpm/.test(t) ? "cpm" : /w[oó]z(ek|ka|ki)/.test(t) ? "wozek" : /balkoni/.test(t) ? "balkonik" : /ambon/.test(t) ? "ambonka" : /wizyt|rehab|masa[zż]/.test(t) ? "wizyta" : "";
  const zab = re => { const x = r.match(re); if (x) r = r.replace(x[0], " "); return x; };
  if ((m = zab(/(?:transport|dow[oó]z|dojazd)\w*\s*(?:za\s*)?(\d{2,3})/))) o.transport = +m[1];
  if ((m = zab(/\s(?:o|na|godz\.?|godzin\w*)\s(\d{1,2})[:.](\d\d)(?!\d)/)) || (m = zab(/\s(?:o|godz\.?|godzin\w*)\s(\d{1,2})(?!\s*(?:dni|zł|tyg)|\d)/))) { if (+m[1] >= 6 && +m[1] < 23) o.godz = dwa(+m[1]) + ":" + (m[2] || "00"); } else if ((m = zab(/\s(\d{1,2}):(\d\d)/))) o.godz = dwa(+m[1]) + ":" + m[2];
  if ((m = zab(/(\d{1,3})\s*dni/))) o.dni = +m[1]; else if ((m = zab(/(\d)\s*tyg/))) o.dni = +m[1] * 7; else if ((m = zab(/(dwa|trzy|cztery)\s*tyg/))) o.dni = { dwa: 14, trzy: 21, cztery: 28 }[m[1]];
  if (zab(/pojutrze/)) o.start = dod(T, 2); else if (zab(/jutr[ao]/)) o.start = dod(T, 1); else if (zab(/dzi[sś](?:iaj)?/)) o.start = T;
  else if ((m = zab(/(\d{1,2})\s*(stycz|lut|mar|kwie|maj|czerw|lip|sier|wrze|pa[zź]dz|list|grud)\w*/))) { const i = ["stycz", "lut", "mar", "kwie", "maj", "czerw", "lip", "sier", "wrze", "paź", "list", "grud"].findIndex(q => m[2].slice(0, 3).replace("z", "ź") === q.slice(0, 3).replace("z", "ź")); if (i >= 0) { let d = T.slice(0, 4) + "-" + dwa(i + 1) + "-" + dwa(Math.min(+m[1], 28 + (i === 1 ? 0 : 2))); if (d < dod(T, -30)) d = (+T.slice(0, 4) + 1) + d.slice(4); o.start = d; } }
  else if ((m = zab(/(\d{1,2})\.(\d{1,2})(?!\d)/)) && +m[2] > 0 && +m[2] < 13) { let d = T.slice(0, 4) + "-" + dwa(+m[2]) + "-" + dwa(Math.min(+m[1], 28)); if (d < dod(T, -30)) d = (+T.slice(0, 4) + 1) + d.slice(4); o.start = d; }
  else { const i = [/ponie/, /wtor/, /[sś]rod|[sś]rod[eę]/, /czwart/, /pi[aą]t/, /sobo/, /niedz/].findIndex(q => q.test(r)); if (i >= 0) { r = r.replace(/\s(?:w|we|od)?\s*(ponie|wtor|[sś]rod|czwart|pi[aą]t|sobo|niedz)\S*/, " "); let d = dod(T, 1); while (dow(d) !== i) d = dod(d, 1); o.start = d; } }
  if ((m = zab(/(\d{2,4})\s*(?:zł|zl)?/)) && +m[1] >= 40) o.kwota = +m[1];
  const mi = MIASTAF.find(q => q[1].test(r)); if (mi) { o.miasto = mi[0]; r = r.replace(new RegExp("\\S*" + mi[1].source + "\\S*"), " "); }
  const bo = x => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l"), sl = bo(r).split(/[\s,.]+/).filter(x => x.length > 2);
  const kto = s.patients.map(p => ({ p, n: suma(bo(p.name).split(" "), c => sl.some(x => x === c || (x.length > 3 && c.length > 3 && x.slice(0, Math.min(c.length - 1, 6)) === c.slice(0, Math.min(c.length - 1, 6)))) ? 1 : 0) })).sort((a, b) => b.n - a.n)[0];
  if (kto && kto.n > 1) o.osoba = kto.p.id;
  else { const im = (txt.match(/(?:^|\s)([A-ZŁŚŻŹĆ][a-ząćęłńóśźż]+\s+[A-ZŁŚŻŹĆ][a-ząćęłńóśźż-]+)/g) || []).map(x => x.trim()).find(x => !/szyn|wóz|balk|ambon|wizyt/i.test(x) && !MIASTAF.some(q => q[1].test(x.toLowerCase()))); if (im) { o.imie = im; } else if (kto && kto.n === 1 && s.patients.filter(p => bo(p.name).split(" ").pop() === bo(kto.p.name).split(" ").pop() && sl.includes(bo(p.name).split(" ").pop())).length === 1) o.osoba = kto.p.id; }
  return o;
};

/* teksty SMS: uprzejmie, z godziną, kwotą, sposobem płatności i podpisem */
const SMSY = {
  odbior: (s, r) => { const d = L.odbior(r), t = L.odbiorGodz(r), u = L.odbiorDo(r), k = suma(L.pozycje(r), x => x.kw), sp = SP[L.rodz(r.equipment)]; return "Dzień dobry, " + (d === dod(T, 1) ? "jutro" : d === T ? "dziś" : WDNI[dow(d)] + " " + F.dm(d)) + " kończy się wypożyczenie " + sp.d + ". " + (t ? "Przyjadę " + (u > t ? "między " + t + " a " + u : "około " + t) + "." : "Przyjadę po południu, godzinę potwierdzę.") + (k ? " Do zapłaty zostało " + F.lg(k) + NB + "zł, " + s.settings.jakZaplacic + "." : "") + " Pozdrawiam, " + s.settings.podpis; },
  zaplata: (s, z) => "Dzień dobry, przypominam o płatności " + F.lg(z.razem) + NB + "zł (" + (z.v ? "wizyta " + F.dm(z.v.date) : L.zaCo(s, z).toLowerCase().replace(/ ([swab]-\d)/, x => x.toUpperCase())) + "). Można zapłacić " + s.settings.jakZaplacic + ". Dziękuję i pozdrawiam, " + s.settings.podpis,
  opinia: s => "Dzień dobry, dziękuję za zaufanie. Jeśli wszystko było w porządku, będę wdzięczny za krótką opinię w Google: " + (s.settings.opinia || "") + (s.settings.opinia ? ". " : "") + "Pozdrawiam, " + s.settings.podpis,
  zwykly: s => "Dzień dobry, " + "\n\nPozdrawiam, " + s.settings.podpis
};
