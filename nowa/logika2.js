/* Rzeczy przeniesione z obecnej apki (dziewięć grup z etapu 13). Zasady liczenia takie jak tam. */
const naprT = f => { const o = (f.opis || "").trim(); return { date: f.data, amount: +f.koszt || 0, kind: f.rodz, notes: o, desc: f.rodz + (o ? " – " + o : "") }; };
const przesun = (l, i, d) => { const j = i + d; if (i < 0 || j < 0 || j >= l.length) return l; const n = l.slice(); [n[i], n[j]] = [n[j], n[i]]; return n; };
const KATM0 = { assets: [["cash", "Gotówka i konta"], ["stocks", "Inwestycje"], ["crypto", "Kryptowaluty"], ["realestate", "Nieruchomości"], ["cars", "Samochody"], ["equipment", "Sprzęt"], ["other", "Inne"]], liabilities: [["mortgage", "Kredyt na mieszkanie"], ["loan", "Pożyczka"], ["creditcard", "Karta kredytowa"], ["otherliab", "Inne"]] };
const DL0 = { visit: 60, delivery: 30, pickup: 10, event: 60 };
const GRUPY = { szyny: "Szyny", wozki: "Wózki", balkoniki: "Balkoniki" };
/* sama nazwa modelu, bez „Wózek” na początku */
const nazT = t => { const n = (t || "").replace(/^Wózek (inwalidzki )?/, ""); return /^[a-ząćęłńóśźż]/.test(n) ? t : n; };
const zrod = f => (f && f.sourceId) || "", okrSrc = (id, k) => "cycle-" + id + "-" + k;
const wybr = (o, k) => Object.fromEntries(k.filter(x => o[x] !== undefined).map(x => [x, o[x]]));
const szt0 = x => x === undefined || x === null || x === "" ? 1 : Math.max(0, +x || 0);
const poTerm = (a, b) => a.dueDate.localeCompare(b.dueDate);
/* rodzaj reklamy po nazwie kategorii i podkategorii */
const mktTyp = x => { const c = (x.cat || "").toLowerCase(), p = (x.subcat || "").toLowerCase(); return !/marketing|reklam/.test(c + " " + p) ? "" : /szyn/.test(p) ? "szyny" : /w[oó]z(k|ek)/.test(p) ? "wozki" : /balkon/.test(p) ? "balkoniki" : "ogolne"; };
const _rodz0 = L.rodz;

Object.assign(L, {
  /* typ sprzętu → rodzaj z kategorii w Magazynie; ustTypy przy każdym wczytaniu i po dodaniu nowego typu */
  typy: {},
  ustTypy: s => { const o = {}; s.stock.equipment.forEach(e => { if (e && e.name) o[e.name] = e.category === "szyny" ? "cpm" : e.category === "wozki" ? "wozek" : e.category === "balkoniki" ? (/ambon/i.test(e.name) ? "ambonka" : "balkonik") : _rodz0(e.name); }); L.typy = o; return s; },
  rodz: t => L.typy[t] || _rodz0(t || ""),
  grupa: t => ({ cpm: "szyny", wozek: "wozki" })[L.rodz(t)] || "balkoniki",
  /* sztuka po ludzku: najpierw model, numer tylko jako dodatek */
  szN: m => m.type ? nazT(m.type) + (m.code ? ", " + m.code : "") : m.code,
  kod: (s, r) => { const m = L.szt(s, r.machineId); return m ? L.szN({ ...m, type: m.type || r.equipment }) : L.doUstalenia(r) ? SP[L.rodz(r.equipment)].n + " do ustalenia" : nazT(r.equipment); },
  /* krótko, do dymków i szukania: „Szyna S-03” */
  kodK: (s, r) => { const m = L.szt(s, r.machineId), k = L.rodz(r.equipment || (m && m.type)); return SP[k].n + (m ? " " + m.code : ""); },
  /* sprzęt jeszcze niewybrany: w obecnej apce pusta nazwa, tutaj sama nazwa rodzaju */
  doUstalenia: r => !r.machineId && (!r.equipment || RODZAJE.some(k => SP[k].n === r.equipment)),
  /* telefon wpisany przy wypożyczeniu ma pierwszeństwo przed kartą osoby, jak w obecnej apce */
  tel: (s, r) => r.phone || (L.os(s, r.patientId) || {}).phone || "",
  adres: (s, r) => r.address || (L.os(s, r.patientId) || {}).address || "",
  miasto: (s, r) => F.miasto(r.address) || F.miasto((L.os(s, r.patientId) || {}).address),
  /* Pulpit w układzie obecnej apki: opłaty miesięczne w kalendarzu, a uwagi, serwis, urodziny i wnioski poza „Do zrobienia” */
  _op: new WeakMap(),
  oplaty: s => {
    let m = L._op.get(s.rentals); if (m) return m; m = {}; const w = (d, r, c) => (m[d] = m[d] || []).push({ k: "m" + r.id + d, typ: "oplata", kr: "s", t: "", td: "", kto: r.patientName, n: F.nazw(r.patientName), op: c ? "opłata za miesiąc" : "następny miesiąc", m: "", kw: c && !c.paid && !c.stary ? +c.amount || 0 : 0, zrob: !!(c && c.paid), pod: !c, r, d });
    s.rentals.forEach(r => { if (!r.renewable) return; const c = r.cycles.filter(x => !x.cancelled); c.forEach(x => { if (x.dueDate !== r.startDate) w(x.dueDate, r, x); });
      if (r.status === "aktywne" && !r.reserved && !r.plannedReturn) { const n = dod(c.length ? c[c.length - 1].dueDate : r.startDate, 30); if (!c.some(x => x.dueDate === n)) w(n, r, null); } });
    L._op.set(s.rentals, m); return m;
  },
  dzienP: (s, d, co) => { const o = co === "Dzieci" ? null : L.oplaty(s)[d]; return o ? L.dzien(s, d, co).concat(o).sort((a, b) => (a.t || "0") < (b.t || "0") ? -1 : (a.t || "0") > (b.t || "0") ? 1 : 0) : L.dzien(s, d, co); },
  trwaDo: (s, x) => !x.t ? "" : x.td > x.t ? x.td : zGodz(Math.min(23.98, naGodz(x.t) + L.dlugo(s, { wizyta: "visit", dowoz: "delivery", odbior: "pickup" }[x.typ] || "event") / 60)),
  zrobicP: s => L.zrobic(s).filter(x => !x.uwaga && !x.serwis && !x.os && !x.nfz),
  serwisP: s => L.karty1(s).filter(m => { const n = L.przeglad(m); return n !== null && n < 30; }).length,
  /* Nadchodzące: rezerwacje, urodziny, końce i odbiory, wnioski, w tej kolejności co dotąd */
  nadchodzi: s => {
    const a = L.aktywne(s), od = s.settings.odhaczone || {}, w = (r, typ, d) => ({ k: typ + r.id, typ, r, d, kw: suma(L.pozycje(r), x => x.kw) });
    const k = a.filter(r => !r.reserved && (r.plannedReturn || r.renewable || r.endDate)).map(r => r.plannedReturn ? w(r, "odbior", r.plannedReturn) : r.renewable ? w(r, "cykl", L.nastepny(r)) : w(r, "koniec", r.endDate)).sort((x, y) => x.d.localeCompare(y.d));
    return { rez: a.filter(r => r.reserved).sort((x, y) => (x.startDate || "9999").localeCompare(y.startDate || "9999")).map(r => w(r, "dowoz", r.startDate)), uro: L.zrobic(s).filter(x => x.os), kon: k, wn: L.zrobic(s).filter(x => x.nfz) };
  },
  dlugo: (s, co) => +((s.settings.durations || {})[co]) || DL0[co],
  bezSzyny: r => r.status === "aktywne" && !r.machineId,

  /* sztuki bez karty: liczba sztuk typu minus karty */
  karty: (s, t) => s.machines.filter(m => !m.archived && m.type === t).length,
  ile: (s, t) => Math.max(L.karty(s, t), szt0((s.stock.qty || {})[t])),
  bezNr: (s, k) => s.stock.equipment.filter(e => !e.hidden && L.rodz(e.name) === k).map(e => { const n = L.ile(s, e.name) - L.karty(s, e.name); return { typ: e.name, n, wolne: Math.max(0, n - s.rentals.filter(r => L.bezSzyny(r) && r.equipment === e.name).length) }; }).filter(x => x.n > 0),
  ileWolnych: (s, k) => L.wolne(s, k).length + suma(L.bezNr(s, k), x => x.wolne),
  ileSztuk: (s, k) => L.sztuki(s, k).length + suma(L.bezNr(s, k), x => x.n),
  wycofane: s => s.machines.filter(m => m.archived && m.retired).sort((a, b) => (b.retiredDate || "").localeCompare(a.retiredDate || "")),
  kodZajety: (s, kod, bez) => !!kod.trim() && s.machines.some(m => m.id !== bez && m.code && bezOg(m.code) === bezOg(kod)),
  kodNowy: (s, k) => { const l = SP[k].lit, re = new RegExp("^" + l + "[\\s-]?(\\d+)$", "i"); return l + "-" + dwa(1 + Math.max(0, ...s.machines.map(m => +(re.exec((m.code || "").trim()) || [0, 0])[1]))); },
  przeglad: m => m.type && L.rodz(m.type) === "cpm" && m.lastServiceDate ? (+m.servicePeriodDays || 365) - roznica(m.lastServiceDate, T) : null,

  /* pieniądze: wpis bez sourceId to wpis dodany ręcznie */
  wypDla: (s, f) => { const a = zrod(f).split("-"), x = L.idx(s); return a[0] === "payment" ? x.zapl[a.slice(1).join("-")] || null : ["transport", "extend", "cycle"].includes(a[0]) ? x.nr[a[1]] || null : null; },
  katF: (s, f) => { const a = zrod(f).split("-")[0]; if (a === "visit") return "wizyty"; if (a === "wozek") return "nfz"; if (a === "cycle") return "miesiac"; const r = L.wypDla(s, f); if (r) return r.renewable ? "miesiac" : "szyny"; const c = (f.category || "").toLowerCase(); return c === "wizyta" ? "wizyty" : c === "wózek" ? "nfz" : c === "wypożyczalnia" ? "szyny" : "inne"; },
  /* jaki procent kwoty okresu to dochód pasywny; miesiące wynajmu zapłacone kiedy indziej albo wcale też wchodzą do podstawy, jak w obecnej apce */
  pasProc: (l, w, od, doo) => { const v = suma(l, x => x.amount), p = w + suma(l.filter(x => !(x.wpl && x.wpl >= od && x.wpl <= doo)), x => x.amount); return p > 0 ? Math.min(100, v / p * 100) : 0; },
  /* dochód pasywny: drugi i kolejne miesiące wynajmu, według dnia, w którym się zaczynają */
  pasywne: (s, od, doo) => s.rentals.flatMap(r => r.reserved ? [] : r.cycles.filter(c => !c.cancelled).slice(1).filter(c => +c.amount > 0 && c.dueDate >= od && c.dueDate <= doo).map(c => ({ k: r.id + "-" + c.dueDate, r, date: c.dueDate, amount: +c.amount, wpl: c.paid ? c.paidDate || c.dueDate : "" }))).sort((x, y) => y.date.localeCompare(x.date)),
  wOkresie: (s, od, doo) => s.finances.filter(f => f.date >= od && f.date <= doo),
  katy: (s, typ) => (s.budget[typ === "income" ? "incomeCategories" : "expenseCategories"] || []).map(c => typeof c === "string" ? { name: c, subs: [] } : { name: c.name, subs: c.subs || [] }),
  /* stałe opłaty: cały miesiąc od razu; kwotę można zmienić w jednym miesiącu */
  stale: (s, ym, typ) => ym > YM ? [] : s.budget.recurring.filter(r => r.type === typ && (r.startMonth || "0000-00").slice(0, 7) <= ym && (r.endMonth || "9999-99").slice(0, 7) >= ym).map(r => { const o = ((s.budget.months[ym] || {}).recurringOverrides || {})[r.id], kw = o ? +o.amount || 0 : +r.amount || 0; return { id: "st" + r.id, rid: r.id, cat: r.cat, subcat: r.subcat || "", desc: (o && o.desc) || r.desc, amount: r.cycle === "weekly" ? kw * 52 / 12 : kw, date: ym + "-" + dwa(Math.min(r.dayOfMonth || 1, dniW(ym))), stale: true, zm: !!o }; }),
  serwisy: (s, ym) => s.machines.flatMap(m => m.serviceLog.filter(x => (x.date || "").startsWith(ym) && +x.cost).map(x => ({ id: "sl" + m.id + "-" + x.id, cat: "Firma", subcat: "Serwis", desc: L.szN(m) + ", " + (x.desc || x.type || "serwis").toLowerCase(), amount: +x.cost, date: x.date, serwis: m.id }))).concat(Object.keys(s.stock.costs || {}).flatMap(t => ((s.stock.costs[t] || {}).repairs || []).filter(x => (x.date || "").startsWith(ym) && +x.amount).map(x => ({ id: "nt" + x.id, cat: "Firma", subcat: "Serwis", desc: x.desc || x.notes || x.kind || "Naprawa", amount: +x.amount, date: x.date, typ: t })))),
  koszty: (s, ym) => L.wydatki(s, ym).filter(x => (x.cat || "").trim().toLowerCase() === "firma").concat(L.serwisy(s, ym)).sort((a, b) => (b.date || "").localeCompare(a.date || "")),

  /* obłożenie szyn: typ po typie, od dodania albo pierwszego wypożyczenia, do końca wypożyczenia (nie do odbioru) */
  okresy: r => { const c = r.cycles.filter(x => !x.cancelled); if (!r.renewable || !c.length) return [[r.startDate, r.endDate || (r.status === "aktywne" ? T : r.startDate)]]; return c.map(x => { const k = dod(x.dueDate, 30); return [x.dueDate, r.status !== "aktywne" && r.endDate && k > r.endDate ? r.endDate : k]; }); },
  pojemnosc: (s, t) => { const h = (s.stock.history || []).filter(x => x.eq === t && x.from).sort((a, b) => a.from.localeCompare(b.from)), ter = L.ile(s, t); return d => { let q = null; h.forEach(x => { if (x.from <= d) q = szt0(x.qty); }); return q !== null ? q : h.length ? szt0(h[0].prev != null ? h[0].prev : h[0].qty) : ter; }; },
  /* zakup modelu: ceny z kart, reszta sztuk po cenie modelu, a wycofane liczą się dalej */
  zakup: (s, typ) => { const c = (s.stock.costs || {})[typ] || {}, j = +c.purchase || 0, k = s.machines.filter(m => m.type === typ), c1 = k.filter(m => !m.archived && +m.price > 0); return Math.max(0, L.ile(s, typ) - c1.length) * j + suma(c1, m => +m.price) + suma(k.filter(m => m.archived && m.retired), m => +m.price > 0 ? +m.price : j) + (+c.retiredPurchase || 0); },
  /* model: ile zarobił (bez transportu), ile kosztował z naprawami i kiedy się zwróci przy tempie z ostatnich 3 miesięcy */
  modele: s => {
    const w = {}; s.finances.forEach(f => { if (zrod(f).startsWith("transport")) return; const r = L.wypDla(s, f); if (r && r.equipment) (w[r.equipment] = w[r.equipment] || []).push(f); });
    const od3 = ymDod(YM, -3) + T.slice(7);
    return s.stock.equipment.filter(e => !e.deleted).map(e => {
      const l = w[e.name] || [], zar = suma(l, f => f.amount), kup = L.zakup(s, e.name), nap = suma(((s.stock.costs || {})[e.name] || {}).repairs || [], x => +x.amount || 0) + suma(s.machines.filter(m => m.type === e.name), m => suma(m.serviceLog, x => +x.cost || 0));
      const pier = l.map(f => f.date).sort()[0], od = pier && pier > od3 ? pier : od3, tem = l.length ? suma(l.filter(f => f.date >= od3), f => f.amount) / Math.min(3, Math.max(1, roznica(od, T) / 30.4)) : 0, brak = kup + nap - zar;
      return { typ: e.name, k: L.rodz(e.name), zar, kup, nap, koszt: kup + nap, zwrot: kup + nap ? Math.round(zar / (kup + nap) * 100) : null, zostalo: brak > 0 && tem > 0 ? Math.ceil(brak / tem) : 0 };
    }).filter(x => x.zar || x.koszt).sort((a, b) => RODZAJE.indexOf(a.k) - RODZAJE.indexOf(b.k) || b.zar - a.zar);
  },
  typySzyn: s => s.stock.equipment.filter(e => !e.hidden && L.rodz(e.name) === "cpm").map(e => e.name),
  zajete: (s, od, doo, typ) => {
    const n = roznica(od, doo) + 1, a = new Array(n).fill(0), c = new Array(n).fill(0);
    L.typySzyn(s).filter(t => !typ || t === typ).forEach(t => {
      const rs = s.rentals.filter(r => r.equipment === t && r.startDate && !r.reserved), st = [(s.stock.addedDate || {})[t]].concat(rs.map(r => r.startDate)).filter(Boolean).sort()[0]; if (!st) return;
      const b = new Array(n).fill(0), po = L.pojemnosc(s, t);
      rs.forEach(r => { const z = new Set(); L.okresy(r).forEach(([x, y]) => { for (let i = Math.max(0, roznica(od, x)), e = Math.min(n - 1, roznica(od, y)); i <= e; i++) z.add(i); }); z.forEach(i => { b[i]++; }); });
      for (let i = Math.max(0, roznica(od, st)); i < n; i++) { const q = po(dod(od, i)); c[i] += q; a[i] += Math.min(b[i], q); }
    });
    return a.map((v, i) => ({ d: dod(od, i), v, ile: c[i] }));
  },
  oblozenie: (s, rok) => {
    const od = rok + "-01-01", doo = rok + "-12-31" < T ? rok + "-12-31" : T; if (od > T) return [];
    const w = (typ, n) => { const g = Array.from({ length: 12 }, () => [0, 0]); L.zajete(s, od, doo, typ).forEach(x => { const q = g[+x.d.slice(5, 7) - 1]; q[0] += x.v; q[1] += x.ile; }); const a = suma(g, q => q[0]), b = suma(g, q => q[1]); return { n, msc: g.map(q => q[1] ? Math.round(q[0] / q[1] * 100) : null), sr: b ? Math.round(a / b * 100) : null }; };
    const l = L.typySzyn(s).map(t => w(t, t)).filter(x => x.sr !== null); return l.length > 1 ? l.concat({ ...w("", "Razem"), razem: true }) : l;
  },

  /* przychód ze sprzętu, reklama, rok do roku */
  rodzF: (s, f) => { if (zrod(f).startsWith("wozek-")) return "wozki"; const r = L.wypDla(s, f); return r ? L.grupa(r.equipment) : ""; },
  zeSprzetu: (s, od, doo, g) => suma(L.wOkresie(s, od, doo), f => { const x = L.rodzF(s, f); return x && (!g || x === g) ? f.amount : 0; }),
  reklama: (s, od, doo) => {
    const g = {}; Object.keys(GRUPY).concat("ogolne").forEach(k => { g[k] = { wyd: 0, nowi: 0, prz: 0 }; });
    for (let m = od.slice(0, 7); m <= doo.slice(0, 7); m = ymDod(m, 1)) L.wydatki(s, m).forEach(x => { const t = mktTyp(x); if (t) g[t].wyd += +x.amount || 0; });
    s.rentals.forEach(r => { if (r.source === "reklama" && !r.reserved && r.startDate >= od && r.startDate <= doo) g[L.grupa(r.equipment)].nowi++; });
    const nf = {}; s.nfz.forEach(n => { nf["wozek-" + n.id] = n; if (n.source === "reklama" && n.orderDate >= od && n.orderDate <= doo) g.wozki.nowi++; });
    L.wOkresie(s, od, doo).forEach(f => { const x = zrod(f); if (x.startsWith("wozek-")) { if ((nf[x] || {}).source === "reklama") g.wozki.prz += +f.amount || 0; return; } const r = L.wypDla(s, f); if (r && r.source === "reklama") g[L.grupa(r.equipment)].prz += +f.amount || 0; });
    return g;   // koszt klienta = wyd / nowi, zwrot = prz / wyd, zysk = prz - wyd; „ogolne” (dawny Marketing bez podziału) nie wchodzi do sum
  },
  rok: (s, g) => {
    const y = +T.slice(0, 4), p = y - 1, do0 = p + (T.slice(5) === "02-29" ? "-02-28" : T.slice(4)), ten = L.zeSprzetu(s, y + "-01-01", T, g), tam = L.zeSprzetu(s, p + "-01-01", do0, g), dn = roznica(y + "-01-01", T) + 1;
    const msc = Array.from({ length: 12 }, (_, i) => { const m = "-" + dwa(i + 1); return { ym: y + m, v: y + m > YM ? null : L.zeSprzetu(s, y + m + "-01", y + m + "-31", g), p: L.zeSprzetu(s, p + m + "-01", p + m + "-31", g) }; });
    const i0 = msc.findIndex(x => x.v > 0), so = msc.filter((x, i) => x.v !== null && x.ym < YM && i0 >= 0 && i >= i0).sort((a, b) => b.v - a.v);
    return { y, p, ten, tam, do0, tempo: dn >= 30 ? Math.round(ten / dn * (y % 4 ? 365 : 366)) : null, msc, naj: so[0] || null, najg: so.length > 1 ? so[so.length - 1] : null };
  },
  /* braki w danych, przez które statystyki mogą się mylić */
  kontrola: s => {
    const mu = s.stock.healthMuted || {}, mt = mu.types || {}, mi = mu.items || {}, od = s.stock.addedDate || {}, g = [
      ["nosrc", "Nie wiadomo, skąd klient", s.rentals.filter(r => !r.reserved && !r.source).map(r => ({ id: "r" + r.id, r })).concat(s.nfz.filter(n => !n.source).map(n => ({ id: "w" + n.id, n })))],
      ["noadded", "Szyna bez daty zakupu", L.sztuki(s, "cpm").filter(m => !m.purchaseDate && !od[m.type]).map(m => ({ id: "m" + m.id, m }))],
      ["noend", "Zakończone bez daty końca", s.rentals.filter(r => r.status === "zakończone" && !r.renewable && !r.endDate).map(r => ({ id: "r" + r.id, r }))],
      ["oldres", "Rezerwacja czeka ponad 14 dni", s.rentals.filter(r => r.reserved && r.status === "aktywne" && r.reservedAt && roznica(r.reservedAt.slice(0, 10), T) > 14).map(r => ({ id: "r" + r.id, r }))]];
    let ukr = 0; const l = g.map(([k, t, w]) => { if (mt[k]) { ukr += w.length; return null; } const q = w.filter(x => { const u = mi[k + ":" + x.id]; if (u) ukr++; return !u; }); return q.length ? { k, t, w: q } : null; }).filter(Boolean);
    return { l, n: suma(l, x => x.w.length), ukr };
  }
});

/* okresy z nowymi terminami; wpłaty w Finansach idą za nimi */
const okresyNa = (s, id, na) => { const r = L.wyp(s, id), m = {}; r.cycles.forEach(c => { m[okrSrc(id, c.dueDate)] = okrSrc(id, na(c)); }); return { ...s, rentals: zmienW(s.rentals, id, { cycles: r.cycles.map(c => ({ ...c, dueDate: na(c), month: na(c).slice(0, 7) })) }), finances: s.finances.map(f => m[f.sourceId] ? { ...f, sourceId: m[f.sourceId] } : f) }; };
const przeniesKat = (b, typ, fn) => { const k = typ === "income" ? "income" : "expenses"; return { ...b, months: Object.fromEntries(Object.entries(b.months).map(([ym, m]) => [ym, { ...m, [k]: (m[k] || []).map(fn) }])), recurring: b.recurring.map(r => r.type === typ ? fn(r) : r) }; };
const wMies = (s, ym, fn) => ({ ...s, budget: { ...s.budget, months: { ...s.budget.months, [ym]: fn({ income: [], expenses: [], ...(s.budget.months[ym] || {}) }) } } });
/* usuwa z tekstu nazwisko, telefony, adresy i e-maile jednej osoby */
const czyscik = (nazw, tele, adr, mail, na) => {
  const es = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), l = [], z = (w, n) => w.filter(Boolean).forEach(x => l.push([new RegExp("(^|[^\\p{L}\\p{N}])" + x + "(?![\\p{L}\\p{N}])", "giu"), "$1" + n]));
  z((nazw || "").trim().length > 4 ? [es(nazw.trim())] : [], na); z([...new Set(tele.map(t => { const d = String(t || "").replace(/\D/g, ""); return d.length >= 9 && d.length <= 12 ? d.slice(-9) : ""; }))].filter(Boolean).map(t => "(?:\\+?48[\\s.-]?)?" + t.split("").join("[\\s.\\-]?")), "(numer usunięty)");
  z([...new Set(adr.map(a => (a || "").trim()))].filter(a => a.length > 7).map(es), "(adres usunięty)"); z(mail.filter(m => (m || "").includes("@")).map(m => es(m.trim())), "(e-mail usunięty)");
  return t => typeof t === "string" ? l.reduce((a, [re, n]) => a.replace(re, n), t) : t;
};
const wGlab = (v, f) => typeof v === "string" ? f(v) : Array.isArray(v) ? v.map(x => wGlab(x, f)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, wGlab(x, f)])) : v;

Object.assign(A, {
  /* jeden miesiąc wypożyczenia „co miesiąc” */
  okres: (s, id, klucz, p) => {
    const r = L.wyp(s, id), c = r && r.cycles.find(x => x.dueDate === klucz); if (!c) return s; const n = { ...c, ...p }; n.month = n.dueDate.slice(0, 7);
    return { ...s, rentals: zmienW(s.rentals, id, { cycles: r.cycles.map(x => x === c ? n : x).sort(poTerm) }), finances: s.finances.map(f => f.sourceId === okrSrc(id, klucz) ? { ...f, sourceId: okrSrc(id, n.dueDate), amount: +n.amount || 0, date: n.paidDate || f.date, doc: n.doc === undefined ? f.doc : n.doc, how: n.how || f.how, description: opisWyp("Wypożyczenie", r, n.dueDate) } : f) };
  },
  okresZero: (s, id, klucz, tak) => { const r = L.wyp(s, id), n = A.okres(s, id, klucz, tak ? { amount: 0, paid: true, paidDate: T, cancelled: false } : { amount: +r.amount || 0, paid: false, paidDate: null }); return { ...n, finances: n.finances.filter(f => f.sourceId !== okrSrc(id, klucz)) }; },
  /* usunięty ostatni miesiąc nie wraca sam: bezDo pamięta, do kiedy już było */
  okresUsun: (s, id, klucz) => ({ ...s, rentals: zmienW(s.rentals, id, r => ({ cycles: r.cycles.filter(c => c.dueDate !== klucz), bezDo: !r.bezDo || klucz > r.bezDo ? klucz : r.bezDo })), finances: s.finances.filter(f => f.sourceId !== okrSrc(id, klucz)) }),
  okresNowy: (s, id) => A.wyp(s, id, r => { const o = r.cycles.length ? r.cycles[r.cycles.length - 1].dueDate : "", b = r.bezDo && r.bezDo > o ? r.bezDo : o, d = b ? dod(b, 30) : r.startDate; return { cycles: r.cycles.concat({ dueDate: d, month: d.slice(0, 7), amount: +r.amount || 0, paid: false, paidDate: null }) }; }),
  /* zwrot: niezapłacone okresy z miesięcy po zwrocie znikają */
  zwrot: (s, id, d) => A.wyp(s, id, r => ({ status: "zakończone", returnDate: d || T, endDate: r.renewable ? d || T : r.endDate, plannedReturn: "", cycles: r.renewable ? r.cycles.filter(c => c.paid || c.cancelled || c.month <= (d || T).slice(0, 7)) : r.cycles })),

  /* osoba: zmiana nazwiska idzie wszędzie, telefon i adres tylko tam, gdzie były puste albo takie same */
  osoba: (s, f) => {
    const st = f.id ? L.os(s, f.id) : null, id = st ? st.id : nid(), name = (f.name || (st && st.name) || "").trim(), address = f.street === undefined && f.city === undefined ? (st ? st.address : "") : [f.street, f.city].map(x => (x || "").trim()).filter(Boolean).join(", ");
    const p = { phone: "", phones: [], emails: [], diagnosis: "", notes: "", access: "", defaultPrice: "", birthday: "", source: "", ...(st || {}), ...wybr(f, ["diagnosis", "notes", "access", "defaultPrice", "birthday", "source", "cpmLog"]), id, name, address };
    if (f.phone !== undefined) p.phone = f.phone.trim(); if (f.phones) p.phones = f.phones.filter(x => (x.number || "").trim()); if (f.emails) p.emails = f.emails.filter(x => (x.address || "").trim());
    const n = { ...s, patients: st ? s.patients.map(x => x.id === id ? p : x) : s.patients.concat(p), _ost: id }; if (!st) return n;
    const im = st.name !== name; if (!im && st.phone === p.phone && st.address === p.address) return n;
    const moje = x => x.patientId === id, cz = (a, b, c) => !a || a === b ? c : a, kon = x => ({ ...x, patientName: name, phone: cz(x.phone, st.phone, p.phone), address: cz(x.address, st.address, p.address) });
    n.rentals = s.rentals.map(r => moje(r) ? kon(r) : r); n.nfz = s.nfz.map(c => moje(c) ? kon(c) : c);
    if (im) { const src = new Set(s.visits.filter(moje).map(v => "visit-" + v.id).concat(s.nfz.filter(moje).map(c => "wozek-" + c.id))); n.visits = s.visits.map(v => moje(v) ? { ...v, patientName: name } : v); n.finances = s.finances.map(x => { const r = L.wypDla(s, x), jr = r && r.patientId === id; return src.has(x.sourceId) || jr ? { ...x, description: (jr && r.patientName ? (x.description || "").split(r.patientName).join(name) : x.description || "").split(st.name).join(name) } : x; }); }
    return n;
  },
  osobaArch: (s, id, tak) => ({ ...s, patients: zmienW(s.patients, id, { archived: tak }) }),
  /* dane osobowe znikają wszędzie, daty i kwoty zostają */
  osobaAnon: (s, id) => {
    const p = L.os(s, id); if (!p) return s; const moje = x => x.patientId === id, rs = s.rentals.filter(moje), nf = s.nfz.filter(moje), an = "Pacjent usunięty " + (1 + Math.max(0, ...s.patients.map(x => +((x.name || "").match(/^Pacjent usunięty (\d+)$/) || [0, 0])[1])));
    const inne = [...new Set(rs.concat(nf, s.visits.filter(moje)).map(x => x.patientName))].filter(n => n && n !== p.name).map(n => czyscik(n, [], [], [], an)), q0 = czyscik(p.name, [p.phone].concat((p.phones || []).map(x => x.number), rs.concat(nf).map(x => x.phone)), [p.address].concat(rs.concat(nf).map(x => x.address)), (p.emails || []).map(x => x.address), an), q = x => inne.reduce((a, f) => f(a), q0(x)), t = (l, k) => l.map(x => typeof x[k] === "string" ? { ...x, [k]: q(x[k]) } : x), cz = x => ({ ...x, patientName: an, phone: "", address: "", notes: "" });
    return { ...s, patients: t(s.patients, "notes").map(x => x.id === id ? { id, name: an, archived: true, anonymized: true, phone: "", phones: [], emails: [], address: "", diagnosis: "", notes: "", access: "", birthday: "", defaultPrice: "", source: x.source || "" } : x), visits: t(s.visits, "notes").map(v => moje(v) ? { ...v, patientName: an, notes: "" } : v), rentals: t(s.rentals, "notes").map(r => moje(r) ? { ...cz(r), cpm: null } : r), nfz: t(s.nfz, "notes").map(n => moje(n) ? { ...cz(n), email: "" } : n), finances: t(s.finances, "description"), todos: t(s.todos, "text"), events: s.events.map(e => ({ ...e, title: q(e.title), notes: q(e.notes), address: q(e.address) })), stock: { ...s.stock, issues: wGlab(s.stock.issues, q) }, machines: s.machines.map(m => ({ ...m, notes: q(m.notes), serviceLog: wGlab(m.serviceLog, q) })), budget: { ...s.budget, months: wGlab(s.budget.months, q) } };
  },

  /* sprzęt: liczba sztuk z datą zmiany, jak w obecnej apce */
  ileSzt: (s, typ, d, od) => {
    const st = s.stock, od1 = od && od <= T ? od : T, ter = L.ile(s, typ), przed = L.pojemnosc(s, typ)(od1), pl = x => Math.max(0, szt0(x) + d);
    let h = (st.history || []).map(x => x.eq !== typ || !x.from || x.from <= od1 ? x : { ...x, qty: pl(x.qty), ...(x.prev != null ? { prev: pl(x.prev) } : {}) }); const i = h.findIndex(x => x.eq === typ && x.from === od1 && x.prev != null);
    if (i >= 0) { const q = pl(h[i].qty); h = q === szt0(h[i].prev) ? h.filter((_, j) => j !== i) : h.map((x, j) => j === i ? { ...x, qty: q } : x); } else h = h.concat({ eq: typ, qty: Math.max(0, przed + d), prev: przed, from: od1 });
    return { ...s, stock: { ...st, qty: { ...(st.qty || {}), [typ]: Math.max(0, ter + d) }, history: h } };
  },
  /* nadaj = karta dla sztuki, która już jest policzona */
  sztukaNowa: (s, k, f, nadaj) => {
    const jest = s.stock.equipment.some(e => e.name === f.type), od = f.purchaseDate && f.purchaseDate <= T ? f.purchaseDate : T;
    const n = !jest ? { ...s, stock: { ...s.stock, equipment: s.stock.equipment.concat({ name: f.type, category: { cpm: "szyny", wozek: "wozki" }[k] || "balkoniki", hidden: false }), qty: { ...(s.stock.qty || {}), [f.type]: 1 }, addedDate: { ...(s.stock.addedDate || {}), [f.type]: od } } } : nadaj ? s : A.ileSzt({ ...s, stock: { ...s.stock, equipment: s.stock.equipment.map(e => e.name === f.type && e.hidden ? { ...e, hidden: false, deleted: false } : e) } }, f.type, 1, od);
    return L.ustTypy(f.bez ? n : A.sztuka(n, f));   // f.bez = sztuka bez numeru, sama liczba
  },
  wycofaj: (s, id, f) => { const m = L.szt(s, id), kw = Math.max(0, +f.cena || 0), n = A.ileSzt(s, m.type, -1, f.data); return { ...n, machines: zmienW(n.machines, id, { archived: true, retired: true, retiredDate: f.data, retiredReason: f.powod || "", retiredSale: kw }), finances: kw ? [{ id: nid(), sourceId: "sprzedaz-" + id, eq: m.type, date: f.data, type: "przychód", category: "Inne", amount: kw, description: "Sprzedaż sprzętu – " + m.code + " · " + m.type, how: f.jak || "", doc: "" }].concat(n.finances) : n.finances }; },
  przywroc: (s, id) => { const m = L.szt(s, id), n = A.ileSzt(s, m.type, 1); return { ...n, machines: zmienW(n.machines, id, { archived: false, retired: false, retiredDate: "", retiredReason: "", retiredSale: 0 }), finances: n.finances.filter(f => f.sourceId !== "sprzedaz-" + id) }; },
  serwisZmien: (s, id, sid, f) => ({ ...s, machines: zmienW(s.machines, id, m => { const log = f ? zmienW(m.serviceLog, sid, { date: f.data, kind: f.rodz, type: f.rodz, desc: f.opis || f.rodz, notes: f.opis || "", cost: +f.koszt || 0 }) : m.serviceLog.filter(x => x.id !== sid), l = log.map(x => x.date || "").sort(); return { serviceLog: log.sort((a, b) => (b.date || "").localeCompare(a.date || "")), lastServiceDate: l[l.length - 1] || "" }; }) }),   // f = null usuwa wpis

  /* wizyta: data i cena w Finansach idą za wizytą, odwołana znika z Finansów */
  wizyta: (s, id, p) => ({ ...s, visits: zmienW(s.visits, id, p), finances: p.date === undefined && p.price === undefined && p.status === undefined ? s.finances : s.finances.filter(f => f.sourceId !== "visit-" + id || !p.status || p.status === "zakończona").map(f => f.sourceId === "visit-" + id ? { ...f, date: p.date || f.date, amount: p.price === undefined ? f.amount : +p.price || 0 } : f) }),
  wplataZmien: (s, id, p) => {
    const f = s.finances.find(x => x.id === id); if (!f) return s; const a = zrod(f).split("-")[0], kw = +p.amount || 0, d = p.date, n = { ...s, finances: zmienW(s.finances, id, { ...wybr(p, ["date", "how", "doc", "description", "category"]), amount: kw }) };
    if (a === "visit") n.visits = s.visits.map(v => "visit-" + v.id === f.sourceId ? { ...v, price: String(kw), date: d } : v); if (a === "sprzedaz") n.machines = s.machines.map(m => "sprzedaz-" + m.id === f.sourceId ? { ...m, retiredSale: kw } : m);
    const r = L.wypDla(s, f); if (!r) return n;
    n.rentals = zmienW(s.rentals, r.id, q => {
      if (a === "payment") { const w = q.payments.map(x => "payment-" + x.id === f.sourceId ? { ...x, amount: kw, date: d, how: p.how || x.how, doc: p.doc === undefined ? x.doc : p.doc } : x); return { payments: w, amountPaid: suma(w, x => x.amount) }; }
      if (a === "transport") return { transport: kw, transportPaidDate: d, transportDoc: p.doc === undefined ? q.transportDoc : p.doc };
      if (a === "extend") return { extensions: q.extensions.map(e => "extend-" + q.id + "-" + e.id === f.sourceId ? { ...e, amountPaid: kw, paidDate: d, doc: p.doc === undefined ? e.doc : p.doc } : e) };
      return { cycles: q.cycles.map(c => okrSrc(q.id, c.dueDate) === f.sourceId ? { ...c, amount: kw, paidDate: d, how: p.how || c.how, doc: p.doc === undefined ? c.doc : p.doc } : c) };
    }); return n;
  },
  wplataUsun: (s, id) => {
    const f = s.finances.find(x => x.id === id); if (!f) return s; const a = zrod(f).split("-")[0], src = f.sourceId, n = { ...s, finances: s.finances.filter(x => x.id !== id) };
    if (a === "visit") n.visits = s.visits.map(v => "visit-" + v.id === src ? { ...v, skipFinance: true, paid: false } : v); if (a === "sprzedaz") n.machines = s.machines.map(m => "sprzedaz-" + m.id === src ? { ...m, retiredSale: 0 } : m); if (a === "wozek") n.nfz = s.nfz.map(c => "wozek-" + c.id === src ? { ...c, realized: false } : c);
    const r = L.wypDla(s, f); if (!r) return n;
    n.rentals = zmienW(s.rentals, r.id, q => a === "payment" ? { payments: q.payments.filter(p => "payment-" + p.id !== src), amountPaid: Math.max(0, (+q.amountPaid || 0) - f.amount) } : a === "transport" ? { transportPaid: false, transportPaidDate: null } : a === "extend" ? { extensions: q.extensions.map(e => "extend-" + q.id + "-" + e.id === src ? { ...e, amountPaid: Math.max(0, (+e.amountPaid || 0) - f.amount), paidDate: null } : e) } : { cycles: q.cycles.map(c => okrSrc(q.id, c.dueDate) === src ? { ...c, paid: false, paidDate: null } : c) });
    return n;
  },
  wplywReczny: (s, f) => ({ ...s, finances: [{ id: nid(), date: f.date, type: "przychód", category: f.category || "Inne", amount: +f.amount || 0, description: f.description || "", how: f.how || "", doc: f.doc || "" }].concat(s.finances) }),

  /* budżet: wpisy, stałe opłaty, kategorie */
  koszt: (s, f) => wMies(s, f.date.slice(0, 7), m => { const k = f.typ === "income" ? "income" : "expenses"; return { ...m, [k]: m[k].concat({ id: nid(), cat: f.cat, subcat: f.subcat || "", desc: f.desc || "", amount: +f.amount || 0, date: f.date }) }; }),
  kosztUsun: (s, ym, id) => s.budget.months[ym] ? wMies(s, ym, m => ({ ...m, income: m.income.filter(x => x.id !== id), expenses: m.expenses.filter(x => x.id !== id) })) : s,
  kosztZmien: (s, ym, id, f) => f.date.slice(0, 7) !== ym ? A.koszt(A.kosztUsun(s, ym, id), f) : wMies(s, ym, m => { const k = f.typ === "income" ? "income" : "expenses"; return { ...m, [k]: zmienW(m[k], id, { cat: f.cat, subcat: f.subcat || "", desc: f.desc || "", amount: +f.amount || 0, date: f.date }) }; }),
  staly: (s, f) => ({ ...s, budget: { ...s.budget, recurring: f.id ? zmienW(s.budget.recurring, f.id, f) : s.budget.recurring.concat({ cycle: "monthly", subcat: "", endMonth: "", dayOfMonth: 1, ...f, id: nid() }) } }),
  stalyUsun: (s, id) => ({ ...s, budget: { ...s.budget, recurring: s.budget.recurring.filter(r => r.id !== id) } }),
  stalyMies: (s, ym, id, p) => wMies(s, ym, m => { const o = { ...(m.recurringOverrides || {}) }; if (p) o[id] = { amount: +p.amount || 0, desc: p.desc || "" }; else delete o[id]; return { ...m, recurringOverrides: o }; }),
  /* f.subs = [[stara nazwa albo "", nowa nazwa]]; wpisy idą za zmianą nazwy */
  katZapisz: (s, typ, stara, f) => {
    const k = typ === "income" ? "incomeCategories" : "expenseCategories", l = L.katy(s, typ), name = f.name.trim(), sub = f.subs.map(([a, b]) => [a, b.trim()]).filter(x => x[1]), n = { name, subs: sub.map(x => x[1]) }, m = Object.fromEntries(sub.filter(x => x[0]).map(x => [x[0], x[1]])), byly = stara ? (l.find(c => c.name === stara) || { subs: [] }).subs : [];
    const b = { ...s.budget, [k]: stara ? l.map(c => c.name === stara ? n : c) : l.concat(n) };
    return { ...s, budget: stara ? przeniesKat(b, typ, x => x.cat !== stara ? x : { ...x, cat: name, subcat: byly.includes(x.subcat) ? m[x.subcat] || "" : x.subcat || "" }) : b };
  },
  katUsun: (s, typ, nazwa, dokad) => { const k = typ === "income" ? "incomeCategories" : "expenseCategories"; return { ...s, budget: przeniesKat({ ...s.budget, [k]: L.katy(s, typ).filter(c => c.name !== nazwa) }, typ, x => x.cat === nazwa ? { ...x, cat: dokad, subcat: "" } : x) }; },
  majatekStan: (s, w) => ({ ...s, wealth: { ...s.wealth, snapshots: [w].concat(s.wealth.snapshots.filter(x => x.id !== w.id && x.date !== w.date)).sort((a, b) => b.date.localeCompare(a.date)) } }),
  majatekUsun: (s, id) => ({ ...s, wealth: { ...s.wealth, snapshots: s.wealth.snapshots.filter(x => x.id !== id) } }),

  /* reszta */
  wydPrzywroc: (s, id, d) => ({ ...s, events: zmienW(s.events, id, e => ({ skip: (e.skip || []).filter(x => x !== d) })) }),
  nfzOk: (s, id, kw) => { const n = s.nfz.find(x => x.id === id), src = "wozek-" + id, bez = s.finances.filter(f => f.sourceId !== src), g = !n.realized, d = n.orderDate && n.orderDate <= T ? n.orderDate : T; return { ...s, nfz: zmienW(s.nfz, id, { realized: g, orderDate: n.orderDate || T }), finances: g && +kw ? [{ id: nid(), sourceId: src, date: d, type: "przychód", category: "Wózek", amount: +kw, description: "Wózek – " + n.patientName, how: "", doc: "" }].concat(bez) : bez }; },
  nfzUsun: (s, id) => ({ ...s, nfz: s.nfz.filter(n => n.id !== id), finances: s.finances.filter(f => f.sourceId !== "wozek-" + id) }),
  cisza: (s, k, id) => { const m = s.stock.healthMuted || {}; return { ...s, stock: { ...s.stock, healthMuted: id === undefined ? { ...m, types: { ...(m.types || {}), [k]: true } } : { ...m, items: { ...(m.items || {}), [k + ":" + id]: true } } } }; },
  ciszaCofnij: s => ({ ...s, stock: { ...s.stock, healthMuted: { types: {}, items: {} } } }),
  zamListaZ: (s, ym, f) => { const c = s.settings.monthClose; return A.ust(s, { monthClose: { ...c, lists: { ...(c.lists || {}), [ym]: f(L.zamLista(s, ym)) } } }); },
  zamPunkt: (s, ym, id, t) => {
    const n = A.zamListaZ(s, ym, l => t === null ? l.filter(x => x.id !== id) : l.concat({ id: "i" + nid(), text: t.trim(), note: "" })), c = n.settings.monthClose, d = { ...(c.done[ym] || {}) };
    if (t !== null || !d[id]) return n; delete d[id]; return A.ust(n, { monthClose: { ...c, done: { ...c.done, [ym]: d } } });
  },
  zamZmien: (s, ym, id, p) => A.zamListaZ(s, ym, l => l.map(x => x.id === id ? { ...x, ...p } : x)),
  zamRuch: (s, ym, id, d) => A.zamListaZ(s, ym, l => przesun(l, l.findIndex(x => x.id === id), d)),

  /* modele sprzętu: kolejność, archiwum, cena i naprawy bez wskazania sztuki */
  typZm: (s, typ, p) => ({ ...s, stock: { ...s.stock, equipment: s.stock.equipment.map(e => e.name === typ ? { ...e, ...p } : e) } }),
  typKoszty: (s, typ, f) => { const c = (s.stock.costs || {})[typ] || { purchase: 0, repairs: [] }; return { ...s, stock: { ...s.stock, costs: { ...(s.stock.costs || {}), [typ]: { ...c, repairs: c.repairs || [], ...f({ ...c, repairs: c.repairs || [] }) } } } }; },
  typKolej: (s, g, typ, d) => { const l = s.stock.equipment.slice(), w = l.filter(e => !e.hidden && L.grupa(e.name) === g), i = w.findIndex(e => e.name === typ), x = w[i], y = w[i + d]; if (!x || !y) return s; const a = l.indexOf(x), b = l.indexOf(y); l[a] = y; l[b] = x; return { ...s, stock: { ...s.stock, equipment: l } }; },
  typArch: (s, typ, tak) => A.typZm(s, typ, { hidden: tak }),
  typUsun: (s, typ) => {
    if (s.rentals.some(r => r.equipment === typ && r.status === "aktywne")) nieDa("Ten sprzęt jest teraz u klienta");
    const n = A.typZm(s, typ, { hidden: true, deleted: true }), st = { ...n.stock, history: (n.stock.history || []).filter(h => h.eq !== typ) }; ["qty", "addedDate", "costs", "issues"].forEach(k => { st[k] = { ...(st[k] || {}) }; delete st[k][typ]; });
    return { ...n, stock: st, machines: s.machines.filter(m => m.type !== typ) };
  },
  typKoszt: (s, typ, kw) => A.typKoszty(s, typ, () => ({ purchase: +kw || 0 })),
  typSerwis: (s, typ, f) => A.typKoszty(s, typ, c => ({ repairs: c.repairs.concat({ id: nid(), ...naprT(f) }) })),
  typSerwisZm: (s, typ, i, f) => A.typKoszty(s, typ, c => ({ repairs: f ? c.repairs.map((x, j) => j === i ? { ...x, ...naprT(f) } : x) : c.repairs.filter((x, j) => j !== i) })),   // f = null usuwa wpis
  /* karta bez historii znika całkiem; wycofana też, ale jej koszty zostają przy modelu */
  kartaUsun: (s, id) => {
    const m = L.szt(s, id); if (!m) return s; const bez = x => ({ ...x, machines: x.machines.filter(q => q.id !== id) });
    if (!m.archived) { if (m.serviceLog.length || s.rentals.some(r => r.machineId === id)) nieDa("Ta sztuka ma historię, można ją tylko wycofać"); return bez(s); }
    const nap = m.serviceLog.filter(x => +x.cost > 0).map(x => ({ id: m.id + "-" + x.id, date: x.date, amount: +x.cost, kind: x.type || "Serwis", notes: x.notes || "", desc: (x.desc || x.type || "Serwis") + " (" + (m.code || m.type) + ")" }));
    return bez(A.typKoszty(s, m.type, c => ({ repairs: c.repairs.concat(nap), ...(m.retired ? { retiredPurchase: (+c.retiredPurchase || 0) + (+m.price > 0 ? +m.price : +c.purchase || 0) } : {}) })));
  },
  majKat: (s, k, l) => { const c = s.wealth.categories || {}, dom = q => c[q] && c[q].length ? c[q] : KATM0[q].map(x => ({ id: x[0], name: x[1] })); return { ...s, wealth: { ...s.wealth, categories: { assets: dom("assets"), liabilities: dom("liabilities"), [k]: l } } }; }
});

/* uwagi do apki czyta Claude, więc przy kopiowaniu nazwiska, numery i adresy z bazy zamieniają się na „pacjent”, „(numer)” i „(adres)” */
const SLOWA = new Set("maly duzy nowy stary bialy czarny zielony czerwony niebieski szary zloty dlugi krotki wysoki niski gruby cienki poniedzialek wtorek sroda czwartek piatek sobota niedziela styczen luty marzec kwiecien maj czerwiec lipiec sierpien wrzesien pazdziernik listopad grudzien zima lato jesien wiosna gora dol prawy lewy pierwszy ostatni jasny ciemny szybki wolny dobry zly rano wieczor klucz krok koniec okno pasek".split(" "));
const bezNazwisk = s => {
  const es = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), L4 = "\\p{Ll}{0,4}", W = "(^|[^\\p{L}\\p{N}])", K = "(?![\\p{L}\\p{N}])";
  const odmN = n => /[sc]ki$|dzki$/i.test(n) ? es(n.slice(0, -1)) + L4 : /[sc]ka$|dzka$/i.test(n) ? es(n.slice(0, -1)) + L4 : /iec$/i.test(n) ? es(n.slice(0, -3)) + "(?:iec|c" + L4 + ")" : /ec$/i.test(n) ? es(n.slice(0, -2)) + "(?:ec|c" + L4 + ")" : /ek$/i.test(n) ? es(n.slice(0, -2)) + "(?:ek|k" + L4 + ")" : /e[lł]$/i.test(n) ? es(n.slice(0, -2)) + "e?[lł]" + L4 : /[aoyie]$/i.test(n) ? es(n.slice(0, -1)) + "\\p{Ll}{1,4}" : es(n) + "(?:a|owi|em|iem|u|ie|ów|om|ami|ach|owie|owa|owej|ową)?";
  const reg = [], byly = new Set(), adr = new Set(), adN = (nazw) => {
    const c = String(nazw || "").replace(/\([^)]*\)/g, " ").trim().split(/\s+/).filter(x => x.replace(/[^\p{L}]/gu, "").length > 1), k = c.join(" ").toLowerCase(); if (c.length < 2 || byly.has(k) || /^pacjent usunięty/i.test(nazw)) return; byly.add(k);
    const im = c.slice(0, -1).map(odmN).join("|"), nz = c[c.length - 1], cz = nz.split("-").filter(x => x.length > 2).map(odmN), N = cz.length > 1 ? "(?:" + cz.join("(?:\\s*-\\s*") + ")?".repeat(cz.length - 1) + "|" + cz.slice(1).join("|") + ")" : cz[0]; if (!N) return;
    reg.push([new RegExp(W + "(?:(?:" + im + ")\\s+)+" + N + K, "giu"), "$1pacjent"], [new RegExp(W + N + "\\s+(?:" + im + ")" + K, "giu"), "$1pacjent"]);
    if (nz.length > 3 && !SLOWA.has(bezOg(nz))) reg.push([new RegExp(W + N + K, nz.length > 5 ? "giu" : "gu"), "$1pacjent"]);
  };
  [s.patients.map(p => p.name), s.rentals.map(r => r.patientName), s.nfz.map(n => n.patientName), s.visits.map(v => v.patientName)].forEach(l => l.forEach(adN));
  s.patients.concat(s.rentals, s.nfz).forEach(p => { const a = (p.address || "").trim(), u = F.ulica(a); if (a.length > 6) adr.add(a); if (u.length > 6 && /\d/.test(u)) adr.add(u); });
  const adresy = [...adr].sort((a, b) => b.length - a.length).map(a => new RegExp(es(a), "gi"));
  return t => { let x = String(t || "").normalize("NFC").replace(/[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi, "(e-mail)"); adresy.forEach(r => { x = x.replace(r, "(adres)"); }); x = x.replace(/(?:\+?48[\s.-]?)?\d(?:[\s.-]?\d){8,}/g, "(numer)"); reg.forEach(([r, n]) => { x = x.replace(r, n); }); return x; };
};
