/* Wymyślone osoby, kwoty i terminy, liczone od dzisiejszej daty. Zwykły tryb projektu ma zwykłe nazwiska,
   tryb demo zwierzęce (jak w obecnej apce), a „pusto” pokazuje apkę bez danych. „Losowanie” ma stały początek. */
const NAZWISKA = {
  zwykle: "Tadeusz Malec,Irena Nowicka,Jan Urban,Krystyna Duda,Ryszard Pawlik,Danuta Cieślak,Piotr Wolny,Halina Wrona,Stefan Rybak,Marek Banaś,Adam Dudek,Helena Zając,Zofia Kuś,Barbara Mazur,Jerzy Malik,Teresa Gajda,Renata Pająk,Władysław Sikora,Genowefa Adamska,Edward Stolarz,Janina Kania,Kazimierz Bielak,Paweł Klimek,Ewa Janik,Michał Sroka,Kamil Bury,Monika Lipska,Tomasz Kołacz,Joanna Zych,Robert Rogala,Magda Skiba,Łukasz Tkacz,Anna Olszak,Grzegorz Siwiec,Beata Flak,Rafał Gruszka,Halina Żurek,Zbigniew Perlik,Wanda Bąkowska,Henryk Chmiel,Maria Kozioł,Stanisław Wójtowicz,Jadwiga Sumera,Leszek Kępa",
  demo: "Tadeusz Lis,Irena Sowa,Jan Wrona,Krystyna Wilk,Ryszard Kos,Danuta Pliszka,Piotr Bocian,Alina Kot,Stefan Karp,Marek Bąk,Adam Zając,Helena Sikora,Zofia Gil,Barbara Dudek,Jerzy Kawka,Teresa Jeż,Renata Słowik,Władysław Kruk,Genowefa Łoś,Edward Okoń,Janina Czapla,Kazimierz Borsuk,Paweł Czyż,Ewa Kania,Michał Dzik,Kamil Szpak,Monika Ryś,Tomasz Żuk,Joanna Drozd,Robert Jeleń,Magda Zięba,Łukasz Gawron,Anna Skowronek,Grzegorz Sokół,Beata Motyl,Rafał Rak,Halina Kuna,Zbigniew Żuraw,Wanda Perkoz,Henryk Baran,Maria Chomik,Stanisław Koza,Jadwiga Trzmiel,Leszek Sum"
};
function dane(zestaw) {
  const D = n => dod(T, n), ym = n => ymDod(YM, n), pusto = zestaw === "pusto";
  let ziarno = zestaw === "demo" ? 20270122 : 20261226;
  const los = () => { ziarno = (ziarno * 16807) % 2147483647; return (ziarno - 1) / 2147483646; }, z = a => a[Math.floor(los() * a.length)];
  const ustawienia = { backupReminder: true, lastBackupAt: new Date(Date.now() - 1 * 864e5).toISOString(), monthClose: { lists: {}, done: {} }, promos: [], socialLinks: [], odhaczone: {}, miejsca: { praca: "Zabrze", dom: "Gliwice" }, podpis: "Patryk", jakZaplacic: "gotówką albo BLIK-iem na numer 100 200 300", opinia: "example.com/opinia", powiadomienie: true };
  if (pusto) return { visits: [], patients: [], rentals: [], finances: [], stock: { equipment: [], qty: {}, addedDate: {}, costs: {}, issues: {} }, nfz: [], todos: [], events: [], settings: { ...ustawienia, lastBackupAt: null }, budget: { incomeCategories: [], expenseCategories: [], months: {}, recurring: [] }, machines: [], wealth: { snapshots: [] } };

  const MIASTA = ["Gliwice", "Zabrze", "Gliwice", "Bytom", "Gliwice", "Knurów", "Ruda Śląska", "Mikołów", "Tarnowskie Góry", "Zabrze", "Katowice", "Chorzów"];
  const DOJAZD = { Gliwice: 50, Zabrze: 60, "Knurów": 70, Bytom: 80, "Ruda Śląska": 80, "Mikołów": 100, "Chorzów": 100, "Tarnowskie Góry": 100, Katowice: 100 };
  const ULICE = "Kwiatowa,Słoneczna,Leśna,Polna,Lipowa,Ogrodowa,Brzozowa,Łąkowa,Klonowa,Wiosenna,Akacjowa,Sosnowa,Wiśniowa,Cicha,Zielona,Krótka,Szkolna,Parkowa,Jasna,Spokojna,Topolowa,Jesionowa".split(",");
  const SZYNA = ["Rekonstrukcja ACL, kolano lewe", "Rekonstrukcja ACL, kolano prawe", "Endoproteza kolana prawego", "Endoproteza kolana lewego", "Artroskopia kolana, szycie łąkotki", "Złamanie rzepki, po operacji"];
  const CHOD = ["Złamanie szyjki kości udowej", "Stan po udarze", "Endoproteza biodra", "Niewydolność krążenia, krótki dystans chodu"];
  const WIZ = ["Stan po udarze, niedowład lewej strony", "Endoproteza biodra prawego", "Zespół bólowy kręgosłupa lędźwiowego", "Złamanie szyjki kości udowej", "Choroba Parkinsona", "Bark zamrożony", "Stwardnienie rozsiane"];
  const UWAGI = { 0: "Ćwiczenia przy balkoniku.", 3: "Najlepiej po 16:00.", 7: "Dzwonić po 15:00.", 11: "Wózek potrzebny też na wyjazdy do lekarza.", 14: "Kontakt przez córkę." };
  const DOJSC = { 0: "drugie piętro, winda działa", 1: "pies w domu, zadzwonić przed przyjazdem", 3: "kod 24K, trzecie piętro", 5: "klucz do bramy u sąsiadki z parteru", 7: "parking za blokiem, parter", 8: "domofon 12", 9: "czwarte piętro bez windy", 11: "brama od podwórka", 13: "drugi domek po lewej", 15: "kod 1180, winda" };
  const KTO = { 0: "żona", 3: "syn", 11: "córka", 13: "mąż", 14: "córka", 15: "wnuczka", 17: "syn", 18: "córka" };
  const ZR = ["reklama", "reklama", "reklama", "reklama", "reklama", "organicznie", "organicznie", "szpital", "szpital", "polecenie", "polecenie"];
  const tel = (i, x) => "100 " + (200 + i) + " " + (300 + (i * 37 + x) % 600);   // numery z „10” na początku nie są w Polsce przydzielone

  const patients = NAZWISKA[zestaw === "demo" ? "demo" : "zwykle"].split(",").map((name, i) => {
    const wiek = i < 7 ? 52 + (i * 7) % 34 : i < 11 || (i > 21 && i < 36) ? 24 + (i * 11) % 45 : 68 + (i * 5) % 22, ur = i < 3 ? D([2, 5, 12][i]) : D(-(20 + (i * 53) % 320));
    return { id: 1001 + i, name, phone: tel(i, 0), phones: KTO[i] ? [{ id: 1, number: tel(i, 211), label: KTO[i] }] : [], emails: [3, 11, 14, 18].includes(i) ? [{ id: 1, address: "kontakt" + (i + 1) + "@example.com", label: KTO[i] }] : [], archived: i === 40, address: "ul. " + ULICE[(i * 5) % ULICE.length] + " " + (1 + (i * 13) % 58) + (i % 4 === 1 ? "/" + (1 + i % 9) : "") + ", " + MIASTA[i % MIASTA.length],
      diagnosis: i < 7 ? WIZ[i] : i < 11 || (i > 21 && i < 36) ? SZYNA[i % SZYNA.length] : CHOD[i % CHOD.length], notes: UWAGI[i] || "", access: DOJSC[i] || "", defaultPrice: i < 7 ? (i === 5 ? "200" : "230") : "", birthday: ((+T.slice(0, 4) - wiek) + ur.slice(4)).replace("-02-29", "-02-28"), source: z(ZR) };
  });
  const kto = i => ({ patientId: patients[i].id, patientName: patients[i].name });
  const finances = []; let nr = 900000;
  const wplyw = (sourceId, date, category, amount, description, how) => finances.push({ id: ++nr, sourceId, date, type: "przychód", category, amount, description, how: how || z(["Gotówka", "Gotówka", "BLIK", "Przelew"]), doc: los() < .85 ? "Paragon" : "Faktura" });

  /* wizyty: stałe dni tygodnia, z przerwami */
  const PRZEBIEG = ["Ćwiczenia równoważne, chód przy balkoniku 40 m.", "Zgięcie 95 stopni, mobilizacja stawu.", "Mniejszy ból, zwiększone obciążenie.", "Ćwiczenia oporowe z taśmą, 3 serie.", "Instruktaż dla rodziny: przesiadanie z łóżka na krzesło.", "Chód po schodach z asekuracją, dalej chłodzenie.", ""];
  const visits = []; let vid = 500000;
  const wizyta = (i, dzien, time) => {
    const n = roznica(T, dzien), odw = n < 0 && los() < .04, v = { id: ++vid, date: dzien, time, type: i === 2 ? "Masaż leczniczy" : "Rehabilitacja domowa", price: patients[i].defaultPrice, status: odw ? "anulowana" : n < 0 ? "zakończona" : "zaplanowana", ...kto(i), notes: n < 0 && !odw ? z(PRZEBIEG) : "" };
    visits.push(v); if (n < 0 && !odw) wplyw("visit-" + v.id, dzien, "Wizyta", +v.price, "Wizyta – " + v.patientName);
  };
  const GRAFIK = [[0, 1, "16:00", -330, 24], [0, 4, "16:00", -120, 24], [1, 2, "15:45", -95, 24], [2, 3, "17:00", -215, -70], [2, 3, "17:00", -24, 24], [3, 5, "16:30", -160, 24], [4, 2, "18:00", -335, -185], [5, 1, "17:30", -62, 24], [6, 4, "18:15", -255, -110], [1, 5, "15:30", -300, -220], [4, 1, "16:00", -760, -560], [5, 3, "17:00", -700, -420], [6, 5, "16:15", -640, -470]];
  for (let n = -770; n <= 24; n++) {
    const d = D(n), wd = naDate(d).getDay();
    if (!swieto(d)) GRAFIK.forEach(([i, w, time, od, doo]) => { if (wd === w && n >= od && n <= doo && (n > -3 || los() < .88)) wizyta(i, d, time); });
  }
  [[0, 3, "16:30"], [1, 0, "17:15"]].forEach(([n, i, time]) => { if (!visits.some(v => v.date === D(n))) wizyta(i, D(n), time); });   // dziś i jutro zawsze coś jest

  /* sprzęt */
  const K1 = "Artromot K1 2025", K1A = "Artromot K1 I", KIN = "Kinetec Spectra", AMB = "Ambonka Paula", BAL = "Balkonik ortopedyczny", TIM = "Wózek inwalidzki Elite Tim", V500 = "Wózek Vermeiren V500", D200 = "Wózek Vermeiren D200";
  const szt = (id, type, code, serialNo, kup, price, r) => ({ id, type, code, serialNo, purchaseDate: D(kup), price, notes: "", lastServiceDate: "", servicePeriodDays: 365, serviceLog: [], archived: false, createdAt: D(kup), features: {}, ...r });
  const prz = (n, co, op, cost) => ({ id: -n, date: D(n), kind: co, type: co, desc: op, cost });
  const machines = [
    szt(1, K1, "S-01", "25-0417", -610, 6400, { lastServiceDate: D(-359), serviceLog: [prz(-359, "Przegląd", "Przegląd roczny", 180)] }),
    szt(2, K1, "S-02", "25-0533", -420, 6400, { lastServiceDate: D(-60), serviceLog: [prz(-60, "Przegląd", "Przegląd roczny", 180)] }),
    szt(3, KIN, "S-03", "SP-118", -820, 3800, { lastServiceDate: D(-96), serviceLog: [prz(-96, "Naprawa", "Wymiana przewodu pilota", 240)] }),
    szt(4, K1A, "S-04", "K1-072", -900, 4100, { lastServiceDate: D(-140), serviceLog: [prz(-140, "Przegląd", "Przegląd roczny", 160)] }),
    szt(5, KIN, "S-05", "SP-204", -230, 3600, { lastServiceDate: D(-9), serviceLog: [prz(-9, "Przegląd", "Przegląd po zwrocie", 120)] }),
    szt(6, TIM, "W-01", "ET-4471", -700, 620, { seatWidth: "46", totalWidth: "64", features: { brakes: true } }), szt(7, V500, "W-02", "VV-2207", -560, 980, { seatWidth: "43", totalWidth: "61", features: { brakes: true, antitip: true } }),
    szt(8, D200, "W-03", "VD-1180", -380, 1150, { seatWidth: "50", totalWidth: "69", features: { antitip: true } }), szt(9, D200, "W-04", "VD-1181", -380, 1150, { seatWidth: "48", totalWidth: "67" }), szt(10, TIM, "W-05", "ET-4520", -150, 650, { seatWidth: "44", totalWidth: "62", features: { brakes: true } }),
    szt(11, AMB, "A-01", "", -640, 420, {}), szt(12, AMB, "A-02", "", -640, 420, {}), szt(13, AMB, "A-03", "", -300, 450, {}),
    szt(14, BAL, "B-01", "", -500, 160, {}), szt(15, BAL, "B-02", "", -500, 160, {}), szt(16, BAL, "B-03", "", -260, 170, {}), szt(17, BAL, "B-04", "", -260, 170, {}),
    szt(18, BAL, "B-05", "", -500, 160, { archived: true, retired: true, retiredDate: D(-150), retiredReason: "Sprzedany", retiredSale: 60 })];
  const uw = (id, text, od, machineId, done) => ({ id, text, created: D(od), done: !!done, doneDate: done ? D(done) : "", machineId });
  const stock = { equipment: [[K1, "szyny"], [K1A, "szyny"], [KIN, "szyny"], [TIM, "wozki"], [V500, "wozki"], [D200, "wozki"], [AMB, "balkoniki"], [BAL, "balkoniki"]].map(([name, category]) => ({ name, category, hidden: false })), qty: { [BAL]: 5 }, addedDate: { [K1]: D(-610), [K1A]: D(-900), [KIN]: D(-820), [TIM]: D(-700), [V500]: D(-560), [D200]: D(-380), [AMB]: D(-640), [BAL]: D(-500) }, history: [{ eq: K1, qty: 2, prev: 1, from: D(-420) }, { eq: KIN, qty: 2, prev: 1, from: D(-230) }], costs: { [BAL]: { purchase: 160, repairs: [{ id: 640001, date: D(-70), amount: 45, kind: "Naprawa", notes: "Gumowe końcówki", desc: "Naprawa – Gumowe końcówki" }] } }, issues: { [KIN]: [uw(1, "Wymienić rzepy", -6, 3)], [D200]: [uw(1, "Dokręcić podnóżek", -4, 9)], [TIM]: [uw(1, "Dopompować koła", -90, 6, -84)] } };

  /* wypożyczenia */
  const rentals = []; let rid = 700000, pid = 800000;
  const wyp = (i, m, od, r) => { const p = patients[i], x = { id: ++rid, ...kto(i), phone: p.phone, address: p.address, equipment: machines[m - 1].type, machineId: m, startDate: D(od), startTime: z(["16:30", "17:00", "17:30", "18:00"]), startAllDay: false, endDate: "", endTime: "10:00", endAllDay: true, renewable: false, amount: 0, amountPaid: 0, transport: "", transportPaid: false, transportPaidDate: null, notes: "", source: p.source, payments: [], cycles: [], extensions: [], cpm: null, status: "zakończone", ...r }; if (!x.startAllDay && !x.startUntil) x.startUntil = doGodz("", "", x.startTime, 30); rentals.push(x); return x; };
  const opis = (co, r) => co + " – " + r.patientName + " (" + r.equipment + ")";
  const dowoz = (r, opl) => { r.transport = DOJAZD[F.miasto(r.address)] || 60; if (opl) { r.transportPaid = true; r.transportPaidDate = r.startDate; wplyw("transport-" + r.id, r.startDate, "Wypożyczalnia", r.transport, opis("Transport", r)); } };
  const zaplata = (r, ile, date) => { const id = ++pid, how = z(JAK); r.payments.push({ id, amount: ile, date, how, doc: "Paragon" }); r.amountPaid += ile; wplyw("payment-" + id, date, "Wypożyczalnia", ile, opis("Wypożyczenie", r), how); };
  const szyna = (i, m, od, dni, r) => { const x = wyp(i, m, od, { endDate: D(od + dni), amount: cenaSzyny(dni), ...r }); x.cpm = { brand: machines[m - 1].type.split(" ")[0], thigh: 38 + (i * 3) % 9, shank: 36 + (i * 5) % 8 }; return x; };
  const przedluz = (r, zapl) => { const id = ++pid, stary = r.endDate, nowy = dod(stary, 7); r.extensions.push({ id, prevEndDate: stary, newEndDate: nowy, endTime: "10:00", amountDue: 200, amountPaid: zapl ? 200 : 0, notes: "", date: stary, paidDate: zapl ? stary : null }); r.endDate = nowy; if (zapl) wplyw("extend-" + r.id + "-" + id, stary, "Wypożyczalnia", 200, opis("Przedłużenie", r)); };
  /* teraz: odbiór dziś, jedna w trakcie, jedna po terminie z niezapłaconym przedłużeniem, jedna zarezerwowana, jedna wolna */
  const A1 = { status: "aktywne" };
  let r = szyna(7, 1, -14, 14, { ...A1, endAllDay: false, endTime: "17:30", endUntil: "18:00" }); dowoz(r, true);
  r = szyna(8, 2, -9, 14, { ...A1 }); zaplata(r, 450, r.startDate); dowoz(r, true);
  r = szyna(9, 3, -23, 14, { ...A1, notes: "Odbiór po 18:00." }); zaplata(r, 450, r.startDate); dowoz(r, true); przedluz(r, false); Object.assign(r, { plannedReturn: D(1), plannedReturnAllDay: false, plannedReturnTime: "18:00", plannedReturnUntil: "18:30" });
  let jut = 2; while (!roboczy(D(jut))) jut++;
  r = szyna(10, 4, jut, 14, { ...A1, reserved: true, reservedAt: D(-2), startTime: "17:00", startUntil: "17:30" }); dowoz(r, false);
  /* dawniej: każda szyna wstecz do dnia zakupu, z przerwami między klientami */
  let k = 22; const kolej = () => { const i = k; k = k >= 35 ? 22 : k + 1; return i; };
  [[1, -14, -600], [2, -9, -415], [3, -23, -780], [4, -4, -780], [5, -12, -225]].forEach(([m, od, kres]) => {
    let kon = od - (2 + Math.floor(los() * 9));
    while (kon > kres) { const dni = z([14, 14, 14, 21, 21, 28]), ext = dni === 14 && los() < .3, st = kon - dni - (ext ? 7 : 0), x = szyna(kolej(), m, st, dni, {}); zaplata(x, x.amount, x.startDate); dowoz(x, true); if (ext) przedluz(x, true); x.returnDate = x.endDate; const lato = [6, 7, 8].includes(+D(st).slice(5, 7)); kon = st - (3 + Math.floor(los() * (m === 4 ? 26 : lato ? 24 : 12))); }
  });
  /* co miesiąc: okres = 30 dni */
  const comies = (i, m, od, ile, okr, bez, r) => {
    const x = wyp(i, m, od, { renewable: true, amount: ile, ...r });
    for (let n = 0; n < okr; n++) { const due = D(od + 30 * n), paid = n < okr - bez; x.cycles.push({ dueDate: due, month: due.slice(0, 7), amount: ile, paid, paidDate: paid ? due : null }); if (paid) wplyw("cycle-" + x.id + "-" + due, due, "Wypożyczalnia", ile, opis("Wypożyczenie", x) + " od " + F.dm(due)); }
    dowoz(x, true); if (x.status === "zakończone") x.endDate = x.returnDate = D(od + 30 * okr); return x;
  };
  const bezWplaty = (x, n, p) => { const c = x.cycles[n], i = finances.findIndex(f => f.sourceId === okrSrc(x.id, c.dueDate)); if (i >= 0) finances.splice(i, 1); Object.assign(c, p); };
  comies(11, 6, -124, 100, 5, 1, A1); bezWplaty(comies(12, 7, -70, 100, 3, 0, A1), 0, { amount: 0, note: "Pierwszy miesiąc z NFZ" }); comies(13, 8, -21, 100, 1, 0, A1); comies(14, 11, -50, 100, 2, 0, A1); comies(15, 12, -27, 100, 1, 0, A1);
  Object.assign(comies(16, 14, -56, 70, 2, 0, A1), { plannedReturn: D(4), plannedReturnAllDay: true }); bezWplaty(comies(17, 13, -92, 100, 4, 0, A1), 1, { paid: false, paidDate: null, cancelled: true, note: "Pobyt w szpitalu" });
  [[36, 6, -318, 100, 4], [37, 7, -300, 100, 6], [38, 8, -262, 100, 4], [39, 8, -128, 100, 3], [40, 11, -280, 100, 6], [41, 12, -310, 100, 3], [42, 12, -190, 100, 4], [43, 13, -240, 100, 4], [36, 14, -200, 70, 3], [38, 15, -150, 70, 3], [39, 6, -560, 100, 7], [40, 7, -520, 100, 5], [41, 11, -600, 100, 8], [43, 12, -590, 100, 6], [42, 10, -120, 100, 3], [37, 9, -330, 100, 5]].forEach(a => comies(a[0], a[1], a[2], a[3], a[4], 0, {}));

  /* wózki na NFZ */
  const rok = dod((+T.slice(0, 4) - 1) + T.slice(4).replace("-02-29", "-02-28"), 9);
  const nfz = [[18, D(-34), "Elite Tim", true, false, "Czeka na potwierdzenie z NFZ."], [19, D(-12), "Vermeiren D200", false, false, ""], [20, "", "", true, false, "Zbiera dokumenty, oddzwonić w przyszłym tygodniu."], [21, D(-75), "Elite Tim", true, true, ""], [12, D(-142), "Vermeiren V500", true, true, ""], [3, rok, "Vermeiren D200", true, true, ""], [17, D(-231), "Elite Tim", false, true, ""]].map(([i, od, model, orz, got, notes], n) => {
    const p = patients[i], c = { id: 600001 + n, ...kto(i), phone: p.phone, address: p.address, email: "", hasDisabilityCert: orz, wheelchairModel: model, orderDate: od, notes, source: i === 20 ? "" : p.source, realized: got };
    if (got) wplyw("wozek-" + c.id, c.orderDate, "Wózek", 300, "Wózek – " + c.patientName); return c;
  });
  [-290, -350, -410, -450, -505, -560, -640, -700].forEach((n, i) => wplyw("wozek-" + (600100 + i), D(n), "Wózek", 300, "Wózek"));
  wplyw("sprzedaz-18", D(-150), "Inne", 60, "Sprzedaż sprzętu – B-05 (" + BAL + ")"); wplyw("", D(-37), "Inne", 150, "Szkolenie dla opiekunów");

  /* kalendarz i zadania */
  const wyd = (id, title, date, time, endTime, r) => ({ id, title, date, allDay: !time, time: time || "10:00", endTime: endTime || "", notes: "", address: "", cat: "", repeat: null, skip: [], ...r });
  const events = [wyd(650001, "Ulotki do szpitala", D(1), "", "", {}), wyd(650002, "Przegląd samochodu", D(2), "08:30", "09:30", { notes: "Zabrać książkę serwisową", address: "ul. Warsztatowa 4, Gliwice" }), wyd(650003, "Szkolenie online", D(6), "18:00", "20:00", {}),
    wyd(650004, "Basen", D(-90), "16:30", "17:30", { cat: "dzieci", repeat: { days: [2], until: "" }, skip: [D(((2 - naDate(T).getDay() + 7) % 7) + 7)] }), wyd(650005, "Angielski", D(-90), "17:15", "18:00", { cat: "dzieci", repeat: { days: [4], until: "" } }), wyd(650006, "Judo", D(-90), "10:00", "11:00", { cat: "dzieci", repeat: { days: [6], until: "" } })];
  const todos = ["Oddzwonić w sprawie szyny na przyszły tydzień", "Zamówić rzepy do szyny S-03", "Wydrukować umowy", "Kupić baterie do pilotów"].map((text, n) => ({ id: 670001 + n, text, done: n === 3 }));

  /* budżet domowy i koszty firmy */
  const months = {}; let bid = 680000;
  const wpis = (m, cat, subcat, desc, amount, dd) => ({ id: ++bid, cat, subcat, desc, amount, date: m + "-" + dwa(dd) });
  for (let n = -25; n <= 0; n++) {
    const m = ym(n), ost = n === 0 ? +T.slice(8) : 28, x = (a, b) => Math.round((a + los() * (b - a)) / 5) * 5, dz = a => Math.min(ost, a), w = 1 + n / 60;
    months[m] = { income: n % 5 === -2 ? [wpis(m, "Inne", "", "Sprzedaż starego roweru", x(150, 400), dz(12))] : [],
      expenses: [wpis(m, "Firma", "Marketing szyny", "Google Ads, szyny", Math.round(x(300, 480) * w), dz(27)), wpis(m, "Firma", "Marketing wózki", "Google Ads, wózki", Math.round(x(90, 180) * w), dz(27)), wpis(m, "Firma", "Paliwo", "Paliwo", x(180, 260), dz(19)), wpis(m, "Firma", "Paliwo", "Paliwo", x(150, 240), dz(6)), wpis(m, "Firma", "Podatek", "Podatek", x(120, 260), dz(18)),
        wpis(m, "Jedzenie", "Zakupy", "Zakupy", x(480, 720), dz(7)), wpis(m, "Jedzenie", "Zakupy", "Zakupy", x(420, 690), dz(17)), wpis(m, "Jedzenie", "Na mieście", "Obiad na mieście", x(90, 260), dz(22)), wpis(m, "Dzieci", "Zajęcia", "Basen i angielski", 260, dz(5)), wpis(m, "Transport", "Paliwo", "Paliwo prywatnie", x(180, 320), dz(14)), wpis(m, "Inne", "", "Drobne", x(60, 380), dz(24))] };
  }
  months[ym(-1)].recurringOverrides = { 690003: { amount: 265, desc: "" } };
  const stale = (id, type, cat, subcat, desc, amount, dayOfMonth) => ({ id, type, cat, subcat, desc, amount, cycle: "monthly", dayOfMonth, startMonth: ym(-28) + "-01" });
  const budget = { incomeCategories: [{ name: "Wynagrodzenie", subs: ["Etat"] }, { name: "Inne", subs: [] }], expenseCategories: [{ name: "Dzieci", subs: ["Zajęcia"] }, { name: "Firma", subs: ["ZUS", "Podatek", "Marketing szyny", "Marketing wózki", "Marketing balkoniki", "Paliwo", "Księgowość"] }, { name: "Jedzenie", subs: ["Zakupy", "Na mieście"] }, { name: "Mieszkanie", subs: ["Czynsz", "Prąd", "Internet"] }, { name: "Transport", subs: ["Paliwo"] }, { name: "Inne", subs: [] }], months,
    recurring: [stale(690001, "income", "Wynagrodzenie", "Etat", "Etat", 5200, 10), stale(690002, "expense", "Mieszkanie", "Czynsz", "Czynsz", 780, 10), stale(690003, "expense", "Mieszkanie", "Prąd", "Prąd", 210, 15), stale(690004, "expense", "Mieszkanie", "Internet", "Internet", 65, 12), stale(690005, "expense", "Firma", "ZUS", "ZUS", 310, 20), stale(690006, "expense", "Firma", "Księgowość", "Księgowość", 150, 10)] };

  /* majątek */
  const wealth = { snapshots: Array.from({ length: 12 }, (_, n) => ({ id: 710001 + n, date: D(-3 - 30 * n), note: "", exchangeRates: { EUR: 4.3 }, assets: [["cash", "Konto osobiste", 14200 - 520 * n, "PLN"], ["cash", "Konto firmowe", 9800 - 380 * n, "PLN"], ["cash", "Oszczędności", 1500 - 60 * n, "EUR"], ["stocks", "Fundusz ETF", 18600 - 700 * n, "PLN"], ["realestate", "Mieszkanie", 410000, "PLN"], ["cars", "Samochód", 32000 + 250 * n, "PLN"], ["equipment", "Sprzęt do wypożyczeń", 27500, "PLN"]].map(([categoryId, name, amount, currency], j) => ({ id: 720000 + n * 20 + j, categoryId, name, amount, currency })), liabilities: [{ id: 730000 + n, categoryId: "mortgage", name: "Kredyt na mieszkanie", amount: 243000 + 980 * n }] })) };

  /* na końcu, żeby nie ruszać losowania: wypożyczenie do potwierdzenia i pomiar wpisany ręcznie */
  { const p = patients[20], jp = 4; rentals.push({ ...rentals[0], id: ++rid, ...kto(20), phone: p.phone, address: p.address, equipment: BAL, machineId: 15, startDate: D(jp), startTime: "17:00", startUntil: "17:30", startAllDay: false, endDate: "", endTime: "10:00", endUntil: "", endAllDay: true, renewable: true, amount: 70, amountPaid: 0, transport: 80, transportPaid: false, transportPaidDate: null, notes: "", source: p.source, payments: [], cycles: [], extensions: [], cpm: null, status: "aktywne", potw: true, reserved: true, reservedAt: D(-1) }); }
  patients[8].cpmLog = [{ id: 1, date: D(-46), brand: "Kinetec", thigh: 41, shank: 39 }];
  const zad = (id, text, done) => ({ id, text, done });
  const settings = { ...ustawienia, socialLinks: [{ id: 1, name: "Strona www", url: "https://example.com" }, { id: 2, name: "Wizytówka w Google", url: "https://example.com/mapa" }], monthClose: { lists: {}, done: { [ym(-1)]: { s1: T, s2: T, s3: T, s4: T, s5: T, s6: T, s7: T, s11: T, s12: T }, [ym(0)]: { s1: T } } }, promos: [{ id: "p1", name: "Konto w Banku Zielonym", months: { [ym(-1)]: [zad("q1", "Wpływ 1000 zł", D(-34)), zad("q2", "5 płatności kartą", D(-31))], [ym(0)]: [zad("q3", "Wpływ 1000 zł", D(-3)), zad("q4", "5 płatności kartą", null), zad("q5", "Płatność BLIK", null)] } }] };
  const poDacie = (a, b) => String(b.date || b.startDate).localeCompare(String(a.date || a.startDate));
  return A.dopisz({ visits: visits.sort(poDacie), patients, rentals: rentals.sort(poDacie), finances: finances.filter(f => f.date <= T).sort(poDacie), stock, nfz, todos, events, settings, budget, machines, wealth });
}
