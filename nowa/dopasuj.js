/* Dane ze starej apki → układ nowej. Działa tylko w pamięci, niczego nie zapisuje.
   Jeden zły wpis nie może wywrócić apki: uszkodzone są naprawiane albo pomijane, a liczby trafiają do raportu (bez danych osobowych).
   Gdy cały zbiór ma nieznany układ, nie zgaduje, tylko zgłasza błąd wczytania. */
const STARE_TYPY = ["Artromot K1 2025", "Artromot K1 I", "Kinetec Spectra", "Kinetec Spectra SZ", "Optiflex", "OrthoRehab", "Ambonka Paula", "Balkonik ortopedyczny", "Wózek inwalidzki Elite Tim", "Wózek Vermeiren V500"];
const naNowe = (sur, dawne) => {
  const rap = { pominiete: {}, poprawione: {}, ile: {} }, li1 = (o, k, n) => { o[k] = (o[k] || 0) + (n || 1); }, pomin = (k, n) => li1(rap.pominiete, k, n), popr = k => li1(rap.poprawione, k);
  const rek = x => !!x && typeof x === "object" && !Array.isArray(x), ob = x => rek(x) ? x : {}, tx = v => v === null || v === undefined || typeof v === "object" ? "" : String(v);
  const li = v => { if (typeof v === "number") return isFinite(v) ? v : 0; const m = /-?\d+(\.\d+)?/.exec(tx(v).replace(/[\s\u00a0]/g, "").replace(",", ".")); return m ? +m[0] : 0; };
  const da = v => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(tx(v)); return m && +m[2] > 0 && +m[2] < 13 && +m[3] > 0 && +m[3] < 32 && +m[1] > 1899 && +m[1] < 2200 ? m[0] : ""; }, my = v => { const m = /^(\d{4})-(\d\d)/.exec(tx(v)); return m && +m[2] > 0 && +m[2] < 13 ? m[0] : ""; };
  const go = v => { const m = /^(\d{1,2}):(\d\d)/.exec(tx(v)); return m && +m[1] < 24 && +m[2] < 60 ? dwa(+m[1]) + ":" + m[2] : ""; };
  const lis = (k, v) => { if (v === null || v === undefined) return []; if (!Array.isArray(v)) throw new Siec.Blad("dane", "Nieznany układ zbioru: " + k); const l = v.filter(x => rek(x) && Object.keys(x).length); if (l.length !== v.length) pomin(k, v.length - l.length); rap.ile[k] = l.length; return l; };
  const wew = v => Array.isArray(v) ? v.filter(x => rek(x) && Object.keys(x).length) : [];
  /* każdy wpis ma własny numer; powtórzony dostaje nowy, wynikający ze starego */
  const numery = (l, k) => { const byl = new Set(); let n = 0; return l.map(x => { let id = x.id; if (id === null || id === undefined || id === "" || typeof id === "object" || byl.has(id)) { id = isFinite(+id) && +id || 9e14 + ++n; while (byl.has(id)) id = id + 1 / 1024 > id ? id + 1 / 1024 : 9e14 + ++n; popr(k); } byl.add(id); return id === x.id ? x : { ...x, id }; }); };
  const DOKS = { receipt: "Paragon", invoice: "Faktura", Paragon: "Paragon", Faktura: "Faktura" }, dok = v => DOKS[v] || "", zr = v => { const x = tx(v).toLowerCase(); return x === "slawek" || x === "sławek" ? "polecenie" : ZRODLA[x] ? x : ""; }, cyf = t => tx(t).replace(/\D/g, "").slice(-9);

  /* ludzie: główny numer osobno, reszta na liście */
  const patients = numery(lis("patients", sur.patients), "patients").map(p => {
    const w = wew(p.phones).map((x, i) => ({ id: x.id || i + 1, number: tx(x.number).trim(), label: tx(x.label).trim() })).filter(x => x.number), gl = tx(p.phone).trim() || (w[0] || {}).number || "", og = w.find(x => cyf(x.number) === cyf(gl)), adr = tx(p.address).trim(), city = tx(p.city).trim();
    const em = wew(p.emails).map((x, i) => ({ id: x.id || i + 1, address: tx(x.address).trim(), label: tx(x.label).trim() })).filter(x => x.address), e1 = tx(p.email).trim();
    return { ...p, name: tx(p.name).trim() || "Bez nazwiska", phone: gl, phoneLabel: (og && og.label) || "", phones: w.filter(x => x !== og && cyf(x.number) !== cyf(gl)), emails: em.length || !e1 ? em : [{ id: 1, address: e1, label: "" }], address: city && !F.miasto(adr) ? [adr, city].filter(Boolean).join(", ") : adr, diagnosis: tx(p.diagnosis), notes: tx(p.notes), access: tx(p.access), defaultPrice: li(p.defaultPrice) ? String(li(p.defaultPrice)) : "", birthday: da(p.birthday) || (/^\d\d-\d\d$/.test(tx(p.birthday)) ? "0000-" + p.birthday : ""), archived: !!p.archived, source: zr(p.source) };
  });
  const poId = new Map(patients.map(p => [p.id, p])), klN = t => bezOg(t) || tx(t).trim().toLowerCase(), poNaz = new Map(), dopN = p => { const k = klN(p.name); poNaz.set(k, (poNaz.get(k) || []).concat(p)); }; patients.forEach(dopN);
  const tenSam = (p, x) => { const t = cyf(x.phone), a = bezOg(tx(x.address)); return !!t && [p.phone].concat(p.phones.map(q => q.number)).some(n => cyf(n) === t) || !!a && a === bezOg(p.address); };
  const zNaz = (n, x) => { const l = poNaz.get(klN(n)) || []; return l.length < 2 ? l[0] : l.find(p => tenSam(p, x)); };   // imiennicy: samo nazwisko nie wystarcza
  /* wpis bez karty osoby (dawne wypożyczenia): łączy po nazwisku, a gdy karty nie ma wcale, zakłada ją w archiwum */
  const nrN = n => { let h = 5381; for (const c of klN(n)) h = (h * 33 + c.charCodeAt(0)) % 9e13; let id = 8e14 + h; while (poId.has(id)) id++; return id; }, czyj = (x, czynny, k) => {
    if (dawne && k) dawne[k].set(x.id, x.patientId); let p = poId.get(x.patientId); const n = tx(x.patientName).trim() || (/^ac-/.test(tx(x.patientId)) ? tx(x.patientId).slice(3).trim() : ""); 
    /* numer karty potrafi wskazywać poprzedniego klienta (błąd obecnej apki sprzed 23.12.2026): wtedy rządzi nazwisko wpisane w samym wpisie, tak jak pokazuje je obecna apka */
    if (p && n && klN(p.name) !== klN(n)) { const q = zNaz(n, x); if (q || !tenSam(p, x) && (tx(x.phone).trim() || tx(x.address).trim())) { p = q; popr("inna osoba"); } }
    if (!p && n) p = zNaz(n, x);
    if (!p && n && !poNaz.has(klN(n))) { p = { id: nrN(n), zast: true, name: n, phone: tx(x.phone).trim(), phoneLabel: "", phones: [], emails: [], address: tx(x.address).trim(), diagnosis: "", notes: "", access: "", defaultPrice: "", birthday: "", archived: true, source: zr(x.source) }; patients.push(p); poId.set(p.id, p); dopN(p); popr("bez karty osoby"); }
    if (p && czynny && p.archived && p.zast) p.archived = false; return p ? { patientId: p.id, patientName: n && klN(n) !== klN(p.name) ? n : p.name } : { patientId: 0, patientName: n || "Bez nazwiska" };
  };

  /* wizyty: bez daty nie da się pokazać; miniona zaplanowana liczy się jak odbyta */
  const visits = numery(lis("visits", sur.visits), "visits").map(v => ({ ...v, date: da(v.date) })).filter(v => v.date || (pomin("visits"), false)).map(v => ({ ...v, ...czyj(v, true, "visits"), time: v.allDay ? "" : go(v.time) || "00:00", endTime: v.allDay ? "" : go(v.endTime), type: tx(v.type) || "Rehabilitacja domowa", price: String(li(v.price)), notes: tx(v.notes), status: ["zakończona", "anulowana"].includes(v.status) ? v.status : v.date < T ? "zakończona" : "zaplanowana" }));

  /* sprzęt: karty, typy, liczby sztuk */
  const machines = numery(lis("machines", sur.machines), "machines").map(m => ({ ...m, type: tx(m.type).trim(), code: tx(m.code).trim(), serialNo: tx(m.serialNo), purchaseDate: da(m.purchaseDate), price: li(m.price), notes: tx(m.notes), lastServiceDate: da(m.lastServiceDate), servicePeriodDays: li(m.servicePeriodDays) || 365, seatWidth: tx(m.seatWidth), totalWidth: tx(m.totalWidth), features: ob(m.features), archived: !!m.archived, retired: !!m.retired, retiredDate: da(m.retiredDate), retiredReason: tx(m.retiredReason), retiredSale: li(m.retiredSale), createdAt: da(m.createdAt),
    serviceLog: numery(wew(m.serviceLog), "machines").map(x => ({ ...x, date: da(x.date), kind: tx(x.type || x.kind) || "Serwis", type: tx(x.type || x.kind) || "Serwis", desc: tx(x.desc) || tx(x.notes) || tx(x.type) || tx(x.kind) || "Serwis", cost: li(x.cost) })).sort((a, b) => b.date.localeCompare(a.date)) }));
  /* karta bez typu nic nie znaczy w Magazynie: zostaje, ale w archiwum */
  machines.forEach(m => { if (!m.type) { m.archived = true; popr("machines"); } if (!m.code) { m.code = "bez numeru"; } });
  const st = ob(sur.stock), kas = new Set((Array.isArray(st.equipment) ? st.equipment : []).filter(e => rek(e) && e.deleted).map(e => tx(e.name).trim())), eq = new Map(), KATE = { cpm: "szyny", wozek: "wozki" }, dodT = (n, c, h) => { const k = tx(n).trim(); if (!k) return; const b = eq.get(k), kat = GRUPY[c] ? c : b ? b.category : KATE[_rodz0(k)] || "balkoniki"; eq.set(k, { name: k, category: kat, hidden: b ? b.hidden : !!h }); };
  (Array.isArray(st.equipment) ? st.equipment : []).forEach(e => typeof e === "string" ? dodT(e) : rek(e) && dodT(e.name, e.category, e.hidden)); STARE_TYPY.forEach(t => { if (!eq.has(t)) dodT(t); }); machines.forEach(m => { if (m.type && !m.archived && !eq.has(m.type)) dodT(m.type); });
  const kol = Array.isArray(st.order) ? st.order.map(tx) : Object.values(ob(st.order)).flatMap(l => Array.isArray(l) ? l.map(tx) : []), poz = n => { const i = kol.indexOf(n); return i < 0 ? 999 : i; }, equipment = [...eq.values()].map((e, i) => [e, i]).sort((a, b) => poz(a[0].name) - poz(b[0].name) || a[1] - b[1]).map(x => kas.has(x[0].name) ? { ...x[0], hidden: true, deleted: true } : x[0]);
  const mapa = (o, f) => Object.fromEntries(Object.entries(ob(o)).map(([k, v]) => [k, f(v, k)]).filter(x => x[1] !== undefined));
  const stock = { equipment, qty: mapa(st.qty, v => v === null || v === "" ? undefined : Math.max(0, Math.round(li(v)))), addedDate: mapa(st.addedDate, v => da(v) || undefined), history: wew(st.history).filter(h => h.eq && da(h.from)).map(h => ({ ...h, qty: li(h.qty), ...(h.prev === null || h.prev === undefined ? {} : { prev: li(h.prev) }), from: da(h.from) })),
    costs: mapa(st.costs, c => ({ ...ob(c), purchase: li(ob(c).purchase), repairs: numery(wew(ob(c).repairs), "stock").map(r => ({ ...r, date: da(r.date), amount: li(r.amount), desc: tx(r.desc) || tx(r.notes) })) })), issues: mapa(st.issues, l => numery(wew(l), "stock").map(u => ({ ...u, text: tx(u.text).trim() || "Uwaga", created: da(u.created), done: !!u.done, doneDate: da(u.doneDate) }))), healthMuted: { types: ob(ob(st.healthMuted).types), items: {} } };
  const szt = new Map(machines.map(m => [m.id, m]));

  /* wypożyczenia */
  const fin0 = lis("finances", sur.finances).filter(f => f.type === "przychód" || f.type === undefined), zmSrc = new Map(), doFin = [];
  const rentals = numery(lis("rentals", sur.rentals), "rentals").map(r => {
    const akt = r.status !== "zakończone", kto = czyj(r, akt, "rentals"), m = szt.get(r.machineId), typ = tx(r.equipment).trim() || (m ? m.type : "") || (SP[r.rodzaj] || {}).n || "", start = da(r.startDate) || wew(r.cycles).map(c => da(c.dueDate) || (my(c.month) && my(c.month) + "-01")).filter(Boolean).sort()[0] || wew(r.payments).map(p => da(p.date)).filter(Boolean).sort()[0] || da(r.endDate);
    if (!start) { pomin("rentals"); return null; } if (!da(r.startDate)) popr("rentals");
    const co = !!r.renewable || akt && ["Wózek inwalidzki Elite Tim", "Wózek Vermeiren V500"].includes(typ), kon = da(r.endDate), pl = da(r.plannedReturn), cal = (v, d) => v === undefined || v === null ? d : !!v;
    const n = { ...r, ...kto, phone: tx(r.phone).trim(), address: tx(r.address).trim(), equipment: typ, machineId: m ? m.id : null, startDate: start, startTime: go(r.startTime), startUntil: go(r.startUntil), startAllDay: cal(r.startAllDay, !!r.allDay) || !go(r.startTime), endDate: kon, endTime: go(r.endTime), endUntil: go(r.endUntil), endAllDay: cal(r.endAllDay, !!r.allDay) || !go(r.endTime), renewable: co, amount: li(r.amount), amountPaid: li(r.amountPaid), transport: li(r.transport) || "", transportPaid: !!r.transportPaid, transportPaidDate: da(r.transportPaidDate) || null, transportDoc: dok(r.transportDoc) || undefined, notes: tx(r.notes), source: zr(r.source), cpm: rek(r.cpm) ? r.cpm : null, status: akt ? "aktywne" : "zakończone", potw: akt && !!r.reserved, reserved: akt && (!!r.reserved || start > T), reservedAt: tx(r.reservedAt) || null, plannedReturn: akt ? pl : "", plannedReturnAllDay: cal(r.plannedReturnAllDay, true) || !go(r.plannedReturnTime), plannedReturnTime: go(r.plannedReturnTime), plannedReturnUntil: go(r.plannedReturnUntil) };
    n.payments = numery(wew(r.payments), "rentals").map(p => ({ ...p, amount: li(p.amount), date: da(p.date) || start, doc: dok(p.doc) || undefined }));
    const cy = new Map(); wew(r.cycles).forEach(c => { const d = da(c.dueDate) || (my(c.month) ? my(c.month) + "-01" : ""); if (!d) { pomin("rentals"); return; } let k = d; while (cy.has(k)) { k = dod(k, 1); popr("rentals"); } if (k !== tx(c.dueDate)) zmSrc.set("cycle-" + r.id + "-" + (tx(c.dueDate) || tx(c.month)), okrSrc(n.id, k)); cy.set(k, { ...c, dueDate: k, month: k.slice(0, 7), amount: li(c.amount), paid: !!c.paid, paidDate: c.paid ? da(c.paidDate) || k : null, cancelled: !!c.cancelled, note: tx(c.note), doc: dok(c.doc) || undefined }); });
    n.cycles = [...cy.values()].sort(poTerm);
    n.extensions = numery(wew(r.extensions), "rentals").map(e => ({ ...e, prevEndDate: da(e.prevEndDate) || kon, newEndDate: da(e.newEndDate) || kon, endTime: go(e.endTime) || "10:00", amountDue: li(e.amountDue) || li(e.amount), doc: dok(e.doc) || undefined, amountPaid: e.amountPaid === undefined || e.amountPaid === null ? (e.paid === true ? li(e.amount) : li(e.paid)) : li(e.amountPaid), notes: tx(e.notes), date: da(e.date) || da(e.prevEndDate) || start, paidDate: da(e.paidDate) || null }));
    /* najstarsze wypożyczenia miały samą kwotę wpłaty, bez listy */
    if (n.amountPaid > 0 && !n.payments.length && !n.cycles.length) { if (co) n.cycles = [{ dueDate: start, month: start.slice(0, 7), amount: n.amountPaid, paid: true, paidDate: start, cancelled: false, note: "" }]; else n.payments = [{ id: 7e14 + n.id, amount: n.amountPaid, date: start }]; popr("sama kwota wpłaty"); }
    if (n.payments.length) n.amountPaid = suma(n.payments, p => p.amount);
    if (akt) { if (!co && !kon) { n.endDate = pl || (start > T ? start : T); popr("rentals"); } if (co && kon && !pl) n.plannedReturn = ""; }
    else { n.returnDate = co ? kon || pl || (n.cycles.length ? n.cycles[n.cycles.length - 1].dueDate : start) : pl || kon || start; if (co && !kon) n.endDate = n.returnDate; n.cycles = n.cycles.map(c => !c.paid && !c.cancelled ? { ...c, stary: true } : c); }
    n.payments.forEach(p => doFin.push(["payment-" + p.id, p.date, p.amount, opisWyp("Wypożyczenie", n), p.doc])); n.cycles.forEach(c => { if (c.paid && !c.cancelled) doFin.push([okrSrc(n.id, c.dueDate), c.paidDate, c.amount, opisWyp("Wypożyczenie", n, c.dueDate), c.doc]); });
    return n;
  }).filter(Boolean);

  /* Finanse: wiersze wizyt odtwarza się z wizyt (tak liczy stara apka), reszta zostaje, bez powtórzeń */
  const dokW = new Map(), widz = new Set(), finances = [], wizO = new Map(); fin0.forEach(f => { if (/^visit-/.test(tx(f.sourceId))) wizO.set(tx(f.sourceId), f); }); rentals.forEach(r => { r.payments.forEach(p => { if (p.doc) dokW.set("payment-" + p.id, p.doc); }); r.cycles.forEach(c => { if (c.doc) dokW.set(okrSrc(r.id, c.dueDate), c.doc); }); r.extensions.forEach(e => { if (e.doc) dokW.set("extend-" + r.id + "-" + e.id, e.doc); }); const dt = r.transportDoc || (r.payments.concat(r.extensions, r.cycles).find(x => x.doc) || {}).doc; if (dt) dokW.set("transport-" + r.id, dt); });
  fin0.forEach(f => {
    let src = tx(f.sourceId); if (/^visit-/.test(src)) return; if (zmSrc.has(src)) src = zmSrc.get(src); const d = da(f.date), kw = li(f.amount); if (!d) { pomin("finances"); return; }
    if (src) { const k = src + "|" + tx(f.category) + "|" + kw; if (widz.has(k)) { popr("finances"); return; } widz.add(k); widz.add(src); }
    const x = { ...f, date: d, type: "przychód", category: tx(f.category) || "Inne", amount: kw, description: tx(f.description), how: JAK.includes(f.how) ? f.how : "", doc: dokW.get(src) || (/^(payment|cycle|extend|transport)-/.test(src) ? "" : dok(f.doc)) }; if (src) x.sourceId = src; else delete x.sourceId; finances.push(x);
  });
  doFin.forEach(([sourceId, date, amount, description, doc]) => { if (!widz.has(sourceId) && amount) { widz.add(sourceId); finances.push({ id: "d" + sourceId, sourceId, date, type: "przychód", category: "Wypożyczalnia", amount, description, how: "", doc: doc || "" }); } });
  visits.forEach(v => { if (v.status !== "zakończona" || v.skipFinance || !(+v.price > 0) || v.date > T) return; const s = "visit-" + v.id, f = ob(wizO.get(s)); finances.push({ id: f.id || "d" + s, sourceId: s, date: v.date, type: "przychód", category: "Wizyta", amount: +v.price, description: "Wizyta – " + v.patientName, how: JAK.includes(f.how) ? f.how : "", doc: dok(f.doc) }); });

  const nfz = numery(lis("nfz", sur.nfz), "nfz").map(n => ({ ...n, ...czyj(n, !n.realized, "nfz"), phone: tx(n.phone).trim(), address: tx(n.address).trim(), email: tx(n.email).trim(), hasDisabilityCert: !!n.hasDisabilityCert, wheelchairModel: tx(n.wheelchairModel), orderDate: da(n.orderDate), notes: tx(n.notes), source: zr(n.source), realized: !!n.realized }));
  const todos = numery(lis("todos", sur.todos), "todos").map(t => ({ ...t, text: tx(t.text).trim(), done: !!t.done })).filter(t => t.text);
  const events = numery(lis("events", sur.events), "events").map(e => { const p = rek(e.repeat) && Array.isArray(e.repeat.days) ? e.repeat.days.map(Number).filter(d => d >= 0 && d < 7) : []; return { ...e, title: tx(e.title).trim() || "Wpis", date: da(e.date), allDay: !!e.allDay || !go(e.time), time: e.allDay ? "" : go(e.time), endTime: e.allDay ? "" : go(e.endTime), notes: tx(e.notes), address: tx(e.address), cat: e.cat === "dzieci" ? "dzieci" : "", repeat: p.length ? { ...e.repeat, days: p, until: da(e.repeat.until) } : null, skip: Array.isArray(e.skip) ? e.skip.map(da).filter(Boolean) : [] }; }).filter(e => e.date || (pomin("events"), false));

  /* budżet i majątek */
  const b = ob(sur.budget), katg = l => { const o = new Map(); (Array.isArray(l) ? l : []).forEach(c => { const n = tx(rek(c) ? c.name : c).trim(); if (!n) return; const s = o.get(n) || []; (rek(c) && Array.isArray(c.subs) ? c.subs : []).map(x => tx(rek(x) ? x.name : x).trim()).forEach(x => { if (x && !s.includes(x)) s.push(x); }); o.set(n, s); }); return [...o].map(([name, subs]) => ({ name, subs })); };
  const wpisB = (l, m) => numery(wew(l), "budget").map(x => ({ ...x, cat: tx(x.cat) || "Inne", subcat: tx(x.subcat), desc: tx(x.desc) || tx(x.subcat) || tx(x.cat), amount: li(x.amount), date: da(x.date) || m + "-01" }));
  const budget = { ...b, incomeCategories: katg(b.incomeCategories), expenseCategories: katg(b.expenseCategories), months: Object.fromEntries(Object.entries(ob(b.months)).filter(([m]) => /^\d{4}-\d\d$/.test(m)).map(([m, x]) => [m, { ...ob(x), income: wpisB(ob(x).income, m), expenses: wpisB(ob(x).expenses, m), recurringOverrides: mapa(ob(x).recurringOverrides, o => rek(o) ? { ...o, amount: li(o.amount), desc: tx(o.desc) } : undefined) }])),
    recurring: numery(wew(b.recurring), "budget").map(r => ({ ...r, type: r.type === "income" ? "income" : "expense", cat: tx(r.cat) || "Inne", subcat: tx(r.subcat), desc: tx(r.desc) || tx(r.subcat) || tx(r.cat), amount: li(r.amount), cycle: r.cycle === "weekly" ? "weekly" : "monthly", dayOfMonth: Math.min(31, Math.max(1, Math.round(li(r.dayOfMonth)) || 1)), startMonth: my(r.startMonth) || "0000-00", endMonth: my(r.endMonth) })) };
  const w = ob(sur.wealth), kwo = l => numery(wew(l), "wealth").map(a => ({ ...a, categoryId: tx(a.categoryId), name: tx(a.name), amount: li(a.amount), currency: tx(a.currency) || "PLN", note: tx(a.note) })), kn = l => wew(l).map(c => ({ id: tx(c.id), name: tx(c.name) })).filter(c => c.id);
  const wealth = { ...w, categories: { assets: kn(ob(w.categories).assets), liabilities: kn(ob(w.categories).liabilities) }, snapshots: numery(wew(w.snapshots), "wealth").map(x => ({ ...x, date: da(x.date), note: tx(x.note), exchangeRates: mapa(x.exchangeRates, v => li(v) || undefined), assets: kwo(x.assets), liabilities: kwo(x.liabilities) })).filter(x => x.date).sort((a, c) => c.date.localeCompare(a.date)) };
  if (!wealth.categories.assets.length && !wealth.categories.liabilities.length) delete wealth.categories;

  /* ustawienia: tylko znane pola, więc klucze i hasła nigdy tu nie wchodzą */
  const u = ob(sur.settings), mc = ob(u.monthClose), pkt = l => (Array.isArray(l) ? l : []).filter(rek).map((x, i) => ({ id: tx(x.id) || "i" + i, text: tx(x.text), note: tx(x.note) })), listy = mapa(mc.lists, l => Array.isArray(l) ? pkt(l) : undefined);
  const dl = mapa(u.durations, v => li(v) || undefined), settings = { backupReminder: u.backupReminder !== false, lastBackupAt: isNaN(new Date(tx(u.lastBackupAt) || NaN)) ? null : new Date(u.lastBackupAt).toISOString(), monthClose: { lists: listy, ...(Array.isArray(mc.items) && mc.items.length ? { items: pkt(mc.items) } : {}), done: mapa(mc.done, x => rek(x) ? x : undefined) }, promos: wew(u.promos).map((p, i) => ({ id: tx(p.id) || "p" + i, name: tx(p.name), months: mapa(p.months, l => Array.isArray(l) ? wew(l).map((q, j) => ({ id: tx(q.id) || "q" + j, text: tx(q.text), done: q.done || null })) : undefined) })), socialLinks: wew(u.socialLinks).map((x, i) => ({ id: x.id || i + 1, name: tx(x.name), url: tx(x.url).trim() })).filter(x => x.name || x.url), ...(Object.keys(dl).length ? { durations: dl } : {}), odhaczone: {}, miejsca: {}, skad: {}, podpis: "", jakZaplacic: "", opinia: (/https?:\/\/\S+/.exec(tx(u.reviewTemplate)) || [""])[0], powiadomienie: false };

  /* ukryte ostrzeżenia Kontroli danych: te same przedrostki co w starej apce */
  Object.entries(ob(ob(st.healthMuted).items)).forEach(([k, v]) => { if (v) stock.healthMuted.items[k.replace(/^nosrc:[nc](?=\d)/, "nosrc:w")] = true; });
  const poD = (a, c) => (c.date || c.startDate).localeCompare(a.date || a.startDate);
  return { s: { visits: visits.sort(poD), patients, rentals: rentals.sort(poD), finances: finances.sort(poD), stock, nfz, todos, events, settings, budget, machines, wealth }, rap };
};
/* kopia zapisana wersją sprzed 29.12.2026: część wpisów wisiała pod kartą cudzej osoby. Bierze osobę z danych obecnej apki, a wpisów zmienionych od tamtej pory tutaj nie rusza */
const naprawOsoby = (s, sur) => {
  const dawne = { visits: new Map(), rentals: new Map(), nfz: new Map() }, q = naNowe(sur, dawne).s, os = new Map(q.patients.map(p => [p.id, p])), tu = new Map(s.patients.map(p => [p.id, p])), nowe = new Map(), n = {}, zm = { visits: new Map(), rentals: new Map(), nfz: new Map() };
  Object.keys(dawne).forEach(k => {
    const w = new Map(q[k].map(x => [x.id, x])), l = s[k].map(x => {
      const y = w.get(x.id), p = y && tu.get(x.patientId); if (!p || x.patientName !== p.name) return x;
      const inna = y.patientId !== x.patientId && (x.patientId === dawne[k].get(x.id) || p.zast), wlasne = y.patientId === x.patientId && y.patientName !== p.name && (os.get(p.id) || {}).name === p.name; if (!inna && !wlasne) return x;
      if (!tu.has(y.patientId) && os.has(y.patientId)) nowe.set(y.patientId, os.get(y.patientId)); zm[k].set(String(x.id), [x.patientName, y.patientName]); return { ...x, patientId: y.patientId, patientName: y.patientName };
    }); if (zm[k].size) n[k] = l;
  });
  if (nowe.size) n.patients = s.patients.concat([...nowe.values()]);
  if (zm.visits.size || zm.rentals.size) n.finances = s.finances.map(f => { const z = /^visit-/.test(f.sourceId || "") ? zm.visits.get(f.sourceId.slice(6)) : zm.rentals.get(String((L.wypDla(s, f) || {}).id)); return z && (f.description || "").includes(z[0]) ? { ...f, description: f.description.split(z[0]).join(z[1]) } : f; });
  return { ...s, ...n };
};
/* kopia zapisana wcześniejszą wersją tej apki: dokłada pola, których wtedy nie było, a niczego nie zmienia */
const dopelnij = s => {
  const mc = s.settings.monthClose || { lists: {}, done: {} }, st = (mc.lists || {})["2026-10"];
  return { ...s, rentals: s.rentals.map(r => {
    if (r.potw !== undefined) return r;
    /* „do potwierdzenia” były tylko te przeniesione ze starej (jej numery to Date.now(), tutejsze są sto razy większe); wpisane w tej apce z późniejszą datą to zwykłe umówione dowozy */
    const akt = r.status === "aktywne", poz = r.startDate > T;
    return { ...r, potw: akt && !!r.reserved && !(+r.id > 1e14) && !!(r.reservedAt || !poz), reserved: akt && (!!r.reserved || poz) };
  }), settings: st && !mc.items ? { ...s.settings, monthClose: { ...mc, items: st } } : s.settings };
};
