/* Kopia prawdziwych danych. Czyta dane starej apki, a wszystko, co się tu zmieni, zapisuje osobno (wiersze nowa-…).
   Dopóki nic nie zmienisz, przy każdym otwarciu bierze świeże dane. Pierwsza zmiana zamraża kopię, żeby próby nie znikały;
   „Pobierz świeże dane” wraca do danych ze starej apki. Prawdziwe dane są tylko w pamięci, nigdy jawnie na urządzeniu. */
const Kopia = (() => {
  const ZB = Siec.ZBIORY, OF = ZB.map(k => "fizjo-" + k), MOJE = ZB.map(k => Siec.PRZED + k), MALE = ["stan", "ustawienia", "uwagi"].map(k => Siec.PRZED + k);
  /* ustawienia samej nowej apki: nie zamrażają kopii i zostają po „Pobierz świeże dane” */
  const WLASNE = ["miejsca", "podpis", "jakZaplacic", "opinia", "skad", "odhaczone", "powiadomienie", "durations"];
  const stan0 = () => ({ v: 1, zmieniona: false, od: null, baza: {}, n: 0 }), teraz = () => new Date().toISOString();
  let s = null, rap = null, stan = stan0(), wlasne = {}, wBazie = {}, czas = {}, pobrano = null, nowsze = 0;
  let faza = Siec.jest() ? "wczytuje" : "login", blad = "", szcz = "", niepelna = false, siec = navigator.onLine !== false, sesja = true, zly = false, pracuje = null, wysyla = null, zegar = 0;
  let brudD = false, brudW = {}, brudU = false, kol = [], uw = [], szk = null, gotUw = false;
  const sl = new Set(), slD = new Set(), slU = new Set(); let mig = null;
  const powiedz = () => { mig = null; sl.forEach(f => f()); }, dajDane = () => slD.forEach(f => f(s)), dajUw = () => slU.forEach(f => f(widoczne()));
  const brudne = () => brudD || brudU || Object.keys(brudW).length > 0, kiedyT = x => { const d = new Date(x), z = zDaty(d), r = roznica(z, T); return (r === 0 ? "dziś " : r === 1 ? "wczoraj " : F.dm(z) + " ") + dwa(d.getHours()) + ":" + dwa(d.getMinutes()); };
  const widok = () => mig || (mig = {
    faza, blad, siec, szczegoly: szcz, niepelna, ekran: !sesja ? "login" : faza === "gotowe" || faza === "wczytuje" ? null : faza, gotowe: faza === "gotowe", zmieniona: stan.zmieniona, n: stan.n, od: stan.od && kiedyT(stan.od), pobrano: pobrano && kiedyT(pobrano), nowsze: nowsze ? kiedyT(nowsze) : "", brudne: brudne(),
    pominiete: rap ? Object.values(rap.pominiete).reduce((a, b) => a + b, 0) : 0, zle: (brudD && (!siec || zly)) || !sesja, ik: !sesja ? "klodka" : brudD && (!siec || zly) ? "dzwonek" : "dysk",
    t: !sesja ? "Zaloguj się ponownie" : brudD && !siec ? "Niezapisane, czekam na internet" : brudD && zly ? "Niezapisane, próbuję dalej" : stan.zmieniona ? "Kopia ze zmianami" : pobrano ? "Kopia danych, " + kiedyT(pobrano) : "Kopia danych"
  });

  /* ---- wczytywanie ---- */
  async function pobierz(st) {
    const nazwy = st.zmieniona ? MOJE : OF, stara = st.zmieniona && !st.osoby, w = await Siec.wiersze(stara ? nazwy.concat(OF) : nazwy), brak = nazwy.filter(k => !w[k]);
    if (nazwy.some(k => w[k] && w[k].zamkn)) throw new Siec.Blad("klucz", "Dane są zamknięte, a brakuje klucza");
    if (st.zmieniona ? brak.length : brak.length === nazwy.length) throw new Siec.Blad(st.zmieniona ? "kopia" : "dane", st.zmieniona ? "Kopia jest niepełna" : "Nie udało się wczytać danych");
    const d = {}; ZB.forEach((k, i) => { if (w[nazwy[i]]) d[k] = w[nazwy[i]].d; }); const z = {}; if (stara) ZB.forEach((k, i) => { const x = w[OF[i]]; if (x && !x.zamkn) z[k] = x.d; }); return { st, d, ...(z.rentals && z.patients ? { stara: z } : {}), ts: Object.fromEntries(nazwy.map(k => [k, w[k] ? w[k].ts : 0])) };
  }
  /* z pobranych wierszy robi stan apki; gdy coś jest nie tak, zgłasza błąd, zanim cokolwiek podmieni */
  const napraw = (s, w) => { if (!w.stara) return s; try { const n = naprawOsoby(s, w.stara); w.st = { ...w.st, osoby: 1 }; return n; } catch (e) { return s; } };
  const zloz = w => { const q = w.st.zmieniona ? { s: napraw(dopelnij(w.d), w), rap: null } : naNowe(w.d), n = { ...q.s, settings: { ...q.s.settings, ...wlasne } }; return { s: A.dopisz(L.ustTypy(n)), rap: q.rap }; };
  const przyjmij = (w, z) => { stan = w.st; wBazie = w.st.zmieniona ? { ...w.d } : {}; rap = z.rap; s = z.s; Object.assign(czas, w.ts); if (!w.st.zmieniona) pobrano = teraz(); };
  const zMalych = m => { const st = m["nowa-stan"], us = m["nowa-ustawienia"]; czas["nowa-stan"] = st ? st.ts : 0; czas["nowa-ustawienia"] = us ? us.ts : 0; wlasne = { ...((us && us.d) || {}), ...brudW }; return st && st.d && st.d.v ? { ...stan0(), ...st.d } : stan0(); };
  function otworz() {
    if (pracuje) return pracuje; blad = szcz = ""; niepelna = false; if (faza !== "gotowe") faza = "wczytuje"; powiedz();
    return pracuje = (async () => {
      try {
        const m = await Siec.wiersze(["fizjo-crypto"].concat(MALE)); siec = true; if (Siec.K.stan === "zamkniete") { faza = "haslo"; return; }
        if (m["nowa-stan"] && m["nowa-stan"].zamkn) throw new Siec.Blad("kopia", "Tej kopii nie da się już otworzyć");   // np. po zmianie szyfrowania w starej apce
        const st = zMalych(m), w = await pobierz(st), z = zloz(w); przyjmij(w, z); await uwZBazy(m["nowa-uwagi"]); faza = "gotowe"; sesja = true; dajDane(); if (st.zmieniona) sprawdz();
      } catch (e) { zleWczytanie(e); } finally { pracuje = null; powiedz(); }
    })();
  }
  /* szczegóły dla mnie: rodzaj błędu i miejsce w kodzie, bez danych */
  const opisz = e => { if (e.rodz === "siec") return; szcz = String(e.rodz || e.name || "błąd") + ": " + (e.name === "SyntaxError" ? "" : String(e.message || "").slice(0, 200)) + "\n" + String(e.stack || "").split("\n").slice(0, 6).map(x => x.replace(/https?:\/\/[^/]+/, "")).join("\n"); if (window.console) console.error(e); };
  const zleWczytanie = e => {
    if (e.rodz === "sesja") { Siec.wyloguj(); if (s) sesja = false; else faza = "login"; return; } if (e.rodz === "siec") siec = false; if (s) return;
    faza = "blad"; blad = e.rodz === "siec" ? "Brak internetu" : e.rodz === "kopia" || e.rodz === "klucz" ? e.message : "Nie udało się wczytać danych"; niepelna = e.rodz === "kopia"; opisz(e);
  };

  /* ---- zmiany i zapis ---- */
  const reszta = u => { const o = { ...u }; WLASNE.forEach(k => delete o[k]); return JSON.stringify(o); };
  function zmiana(przed, po, n, args) {
    const zm = ZB.filter(k => przed[k] !== po[k]); s = po; if (!zm.length) return;
    WLASNE.forEach(k => { if (przed.settings[k] !== po.settings[k]) { wlasne = { ...wlasne, [k]: po.settings[k] }; brudW = { ...brudW, [k]: po.settings[k] }; } });
    if (zm.length > 1 || zm[0] !== "settings" || reszta(przed.settings) !== reszta(po.settings)) { zamroz(); stan = { ...stan, n: stan.n + 1 }; brudD = true; kol.push([n, args || []]); }
    zaraz(stan.n === 1 ? 0 : 500); powiedz();
  }
  const zamroz = () => { if (!stan.zmieniona) { stan = { ...stan0(), zmieniona: true, osoby: 1, od: teraz(), baza: Object.fromEntries(OF.map(k => [k, czas[k] || 0])) }; wBazie = {}; } };
  const zaraz = ms => { clearTimeout(zegar); zegar = setTimeout(() => wyslij(), ms); };
  function wyslij(krotki) {
    clearTimeout(zegar); if (wysyla) return wysyla; if (!brudne() || !s && !brudU || faza !== "gotowe" || !sesja) return Promise.resolve(false);
    return wysyla = (async () => {
      let k = [], bw = {}, d = false; try {
        if (!krotki) await inneUrzadzenie(); k = kol; kol = []; bw = brudW; brudW = {}; d = brudD; brudD = false; const co = {}, ref = {};
        if (d) { ZB.forEach(x => { if (s[x] !== wBazie[x]) co[x] = ref[x] = s[x]; }); co.stan = stan; } if (Object.keys(bw).length) co.ustawienia = wlasne;
        if (Object.keys(co).length) { const ts = await Siec.zapisz(co, krotki); Object.assign(wBazie, ref); Object.keys(co).forEach(x => { czas[Siec.PRZED + x] = ts; }); }
        siec = true; zly = false; szcz = ""; if (brudU) await uwDoBazy(krotki); return true;
      } catch (e) { kol = k.concat(kol); brudW = { ...bw, ...brudW }; brudD = brudD || d; zlyZapis(e); return false; } finally { wysyla = null; powiedz(); if (brudne() && sesja) zaraz(siec && !zly ? 300 : 5000); }
    })();
  }
  const zlyZapis = e => { if (e.rodz === "sesja") { Siec.wyloguj(); sesja = false; } else if (e.rodz === "siec") siec = false; else { zly = true; opisz(e); } };
  /* coś zapisało inne urządzenie: bierze jego wersję i jeszcze raz wykonuje na niej niezapisane kroki stąd */
  async function inneUrzadzenie() {
    const c = await Siec.czasy(MALE.slice(0, 2)), inne = x => (c[x] || 0) !== (czas[x] || 0); if (!inne("nowa-stan") && !inne("nowa-ustawienia")) return;
    const m = await Siec.wiersze(MALE.slice(0, 2)), pop = { ...czas }, st = zMalych(m); let w, z; try { w = await pobierz(st); z = zloz(w); } catch (e) { czas = pop; throw e; }
    const kroki = kol; przyjmij(w, z); kol = []; brudD = false;
    kroki.forEach(([n, a]) => { let po; try { po = A[n](s, ...a); } catch (e) { return; } if (ZB.some(x => x !== "settings" && po[x] !== s[x]) || reszta(po.settings) !== reszta(s.settings)) { zamroz(); stan = { ...stan, n: stan.n + 1 }; brudD = true; kol.push([n, a]); } s = { ...po, settings: { ...po.settings, ...wlasne } }; });
    dajDane();
  }
  /* „Pobierz świeże dane”: najpierw musi się udać wczytanie, dopiero potem kopia wraca do danych ze starej apki */
  async function swieze(zawsze) {
    if (wysyla) await wysyla; const st = stan0(), w = await pobierz(st), z = zloz(w);
    if (stan.zmieniona || zawsze) { const ts = await Siec.zapisz({ stan: st }); czas["nowa-stan"] = ts; } faza = "gotowe"; niepelna = false; kol = []; brudD = false; nowsze = 0; przyjmij(w, z); siec = true; zly = false; dajDane(); powiedz();
  }

  /* ---- odświeżanie: po powrocie do apki i co dwie minuty, same czasy zapisu ---- */
  let zajete = () => false; const testData = /[?&]dzis=/.test(location.search);
  async function sprawdz(powrot) {
    if (!testData && zDaty(new Date()) !== T && !brudne() && (powrot || !zajete())) { location.reload(); return; }   // nowy dzień
    if (faza !== "gotowe" || !sesja || pracuje || wysyla) return;
    try {
      const c = await Siec.czasy(OF.concat(MALE)), inne = k => (c[k] || 0) !== (czas[k] || 0), bylo = siec; siec = true; if (wysyla || pracuje || faza !== "gotowe") return;
      if (inne("nowa-uwagi")) { const m = await Siec.wiersze(["nowa-uwagi"]); await uwZBazy(m["nowa-uwagi"]); }
      if (brudne()) { if (!bylo) zaraz(0); }
      else if (!zajete()) {
        if (inne("nowa-stan") || inne("nowa-ustawienia")) { const w = await pobierz(zMalych(await Siec.wiersze(MALE.slice(0, 2)))), z = zloz(w); if (!brudne()) { przyjmij(w, z); dajDane(); } }
        else if (!stan.zmieniona && OF.some(inne)) { const w = await pobierz(stan), z = zloz(w); if (!brudne()) { przyjmij(w, z); dajDane(); } }
        else if (!stan.zmieniona) pobrano = teraz();
      }
      nowsze = stan.zmieniona ? Math.max(0, ...OF.filter(k => (c[k] || 0) !== (stan.baza[k] || 0)).map(k => c[k] || 0)) : 0;
    } catch (e) { if (e.rodz === "siec") siec = false; else if (e.rodz === "sesja") { Siec.wyloguj(); sesja = false; } } finally { powiedz(); }
  }

  /* ---- uwagi: w bazie, a zaszyfrowany zapas na urządzeniu; w demo bez logowania zwykła lista ---- */
  const zw = { get: k => { try { return JSON.parse(localStorage.getItem("fz-n-" + k)); } catch (e) { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem("fz-n-" + k) : localStorage.setItem("fz-n-" + k, JSON.stringify(v)); } catch (e) { } } };
  const widoczne = () => uw.filter(x => !x.us), chwila = x => x.us || x.zm || x.d || "", scal = (a, b) => { const m = new Map(); a.concat(b).forEach(x => { if (!x || !x.id) return; const y = m.get(x.id); if (!y || chwila(x) > chwila(y)) m.set(x.id, x); }); return [...m.values()].sort((x, y) => (x.d || "") < (y.d || "") ? -1 : 1); };
  const schowaj = () => { if (Siec.K.dek) return Siec.skrytka.set("uwagi", uw); if (Siec.K.stan === "nieznany") zw.set("d-uwagi", uw.length ? uw : null); return Promise.resolve(); };
  const uwIn = uw = zw.get("d-uwagi") || []; szk = zw.get("d-szkic"); if (uwIn.length) brudU = true;
  async function uwZBazy(w) {
    const przed = JSON.stringify(uw), b = (w && w.d && w.d.l) || []; czas["nowa-uwagi"] = w ? w.ts : 0;
    if (!gotUw) { uw = scal(uw, (await Siec.skrytka.get("uwagi")) || []); szk = szk || await Siec.skrytka.get("szkic"); gotUw = true; if (szk) Siec.skrytka.set("szkic", szk); if (Siec.K.dek || Siec.K.stan === "brak") { zw.set("d-uwagi", null); zw.set("d-szkic", null); } }
    uw = scal(b, uw); brudU = JSON.stringify(uw) !== JSON.stringify(scal(b, [])); await schowaj(); if (JSON.stringify(uw) !== przed) dajUw(); if (brudU) zaraz(300);
  }
  async function uwDoBazy(krotki) {
    if (!krotki) { const c = await Siec.czasy(["nowa-uwagi"]); if ((c["nowa-uwagi"] || 0) !== (czas["nowa-uwagi"] || 0)) { const m = await Siec.wiersze(["nowa-uwagi"]); await uwZBazy(m["nowa-uwagi"]); if (!brudU) return; } }
    const l = uw; brudU = false; try { czas["nowa-uwagi"] = await Siec.zapisz({ uwagi: { v: 1, l } }, krotki); } catch (e) { brudU = true; throw e; }
  }
  function uwagi(l) { const id = new Set(l.map(x => x.id)), d = teraz(); uw = l.concat(uw.filter(x => !id.has(x.id)).map(x => x.us ? x : { id: x.id, d: x.d, us: d })); brudU = true; schowaj(); if (faza === "gotowe") zaraz(400); powiedz(); }
  const szkic = { get: () => szk, set: v => { szk = v; if (Siec.K.dek) Siec.skrytka.set("szkic", v); else if (Siec.K.stan === "nieznany") zw.set("d-szkic", v); } };

  /* ---- logowanie ---- */
  async function zaloguj(e, h) { try { await Siec.zaloguj(e, h); } catch (x) { if (x.rodz === "siec") throw new Siec.Blad("siec", "Brak internetu"); throw x; } sesja = true; siec = true; if (s) { powiedz(); await wyslij(); sprawdz(); } else otworz(); }
  async function wyloguj() { if (brudne() && sesja) await wyslij(); Siec.wyloguj(); location.reload(); }

  window.addEventListener("online", () => { siec = true; powiedz(); if (faza === "blad" && blad === "Brak internetu") { otworz(); return; } if (brudne()) zaraz(0); else sprawdz(); }); window.addEventListener("offline", () => { siec = false; powiedz(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sprawdz(true); else if (brudne()) wyslij(true); }); window.addEventListener("pagehide", () => { if (brudne()) wyslij(true); });
  window.addEventListener("beforeunload", e => { if (brudD && s) { wyslij(true); e.preventDefault(); e.returnValue = ""; } });
  setInterval(() => { if (document.visibilityState !== "hidden") sprawdz(); }, 120000); setInterval(() => { if (!siec && navigator.onLine !== false) brudne() ? zaraz(0) : sprawdz(); }, 8000);
  Siec.sluchaj(co => { if (co === "sesja" && s) { sesja = false; powiedz(); } });
  return {
    otworz, zmiana, wyslij, swieze, sprawdz, zaloguj, wyloguj, uwagi, szkic, wejdz: () => { if (!s && faza === "wczytuje") otworz(); }, odblokuj: async (t, aw, pam) => { await Siec.odblokuj(t, aw, pam); await otworz(); }, stan: () => s, uwagi0: widoczne, rap: () => rap, widok, wlasneKlucze: WLASNE,
    useStan: () => React.useSyncExternalStore(f => { sl.add(f); return () => sl.delete(f); }, widok), naDane: f => { slD.add(f); return () => slD.delete(f); }, naUwagi: f => { slU.add(f); return () => slU.delete(f); }, zajete: f => { zajete = f; },
    get KopStan() { return KopStan; }, get Ekran() { return KopEkran; }
  };
})();
window.KopiaDanych = Kopia;
