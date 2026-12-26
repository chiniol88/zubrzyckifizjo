/* Baza: logowanie, odszyfrowanie, odczyt prawdziwych danych i zapis kopii.
   ZASADA: prawdziwe wiersze („fizjo-…”) tylko się czyta. Zapisać wolno wyłącznie wiersze „nowa-…”.
   Pilnują tego dwa miejsca: zapisz() sam dokleja przedrostek, a zapytanie() odrzuca każdy inny zapis, zanim wyjdzie z apki. */
const Siec = (() => {
  const B = window.BAZA, PRZED = "nowa-", TOKEN = "fz-n-token", ODSW = "fz-n-odsw";
  const ZBIORY = ["visits", "patients", "rentals", "finances", "stock", "nfz", "todos", "events", "settings", "budget", "machines", "wealth"];
  const sesja = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { } } };
  class Blad extends Error { constructor(rodz, t) { super(t || rodz); this.rodz = rodz; } }   // rodz: siec, sesja, zapis, dane, klucz
  let token = sesja.get(TOKEN), kiedy = 0, odn = null; const nasl = new Set(), powiedz = co => nasl.forEach(f => f(co));

  /* jedyne wyjście do internetu */
  const wolnoZapisac = (sc, body) => {
    if (sc !== "/rest/v1/app_data") return false; let w; try { w = JSON.parse(body); } catch (e) { return false; }
    return Array.isArray(w) && w.length > 0 && w.every(x => x && Object.keys(x).length === 2 && /^nowa-[a-z]+$/.test(x.key) && x.value && typeof x.value === "object");
  };
  function zapytanie(sc, o) {
    const m = String((o && o.method) || "GET").toUpperCase(), baza = sc.startsWith("/rest/v1/app_data");
    if (!(m === "GET" && baza && /^\/rest\/v1\/app_data\?/.test(sc)) && !(m === "POST" && /^\/auth\/v1\/token\?grant_type=(password|refresh_token)$/.test(sc)) && !(m === "POST" && wolnoZapisac(sc, o.body))) return Promise.reject(new Blad("zapis", "Zablokowane: to nie jest kopia"));
    const h = { apikey: B.klucz, "Content-Type": "application/json", ...((o && o.headers) || {}) }; if (baza && token) h.Authorization = "Bearer " + token;
    return fetch(B.url + sc, { ...o, headers: h, cache: "no-store" }).catch(() => { throw new Blad("siec", "Brak internetu"); });
  }
  const przyjmij = d => { token = d.access_token; kiedy = Date.now(); sesja.set(TOKEN, d.access_token); sesja.set(ODSW, d.refresh_token); };
  async function zaloguj(email, password) {
    const r = await zapytanie("/auth/v1/token?grant_type=password", { method: "POST", body: JSON.stringify({ email, password }) }), d = await r.json().catch(() => ({}));
    if (d.access_token) { przyjmij(d); return; }
    throw new Blad("sesja", r.status === 429 ? "Za dużo prób, odczekaj chwilę" : r.status >= 500 ? "Baza nie odpowiada, spróbuj za chwilę" : "Zły e-mail albo hasło");
  }
  /* przepustka do odnowienia jest jednorazowa, więc naraz idzie tylko jedno odnowienie */
  function odnow() {
    if (!odn) odn = (async () => {
      const rt = sesja.get(ODSW); if (!rt) return false; let r;
      try { r = await zapytanie("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: rt }) }); } catch (e) { return false; }
      const d = await r.json().catch(() => ({})); if (d.access_token) { przyjmij(d); return true; }
      if (r.status >= 400 && r.status < 500 && r.status !== 429) { wyloguj(); powiedz("sesja"); } return false;
    })().finally(() => { odn = null; });
    return odn;
  }
  const wyloguj = () => { token = null; sesja.set(TOKEN, null); sesja.set(ODSW, null); };
  async function pytaj(sc, o) {
    if (!token && !(await odnow())) throw new Blad(sesja.get(ODSW) ? "siec" : "sesja");
    let r = await zapytanie(sc, o); if (r.status === 401) { if (!(await odnow())) throw new Blad(sesja.get(ODSW) ? "siec" : "sesja"); r = await zapytanie(sc, o); }
    if (!r.ok) throw new Blad(r.status === 401 ? "sesja" : "dane", "Baza odpowiedziała: " + r.status); return r;
  }
  const pilnuj = () => { if (token && Date.now() - kiedy > 40 * 60000) odnow(); };
  setInterval(pilnuj, 5 * 60000); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pilnuj(); });

  /* szyfrowanie takie samo jak w starej apce, tym samym kluczem */
  const koduj = new TextEncoder(), dekoduj = new TextDecoder(), K = { meta: null, dek: null, stan: "nieznany" };   // stan: nieznany, brak (dane jawne), zamkniete, otwarte
  const b64e = u => { let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  const b64d = t => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }, norm = s => String(s || "").normalize("NFKC"), GCM = { name: "AES-GCM" };
  const zHasla = async (h, m) => crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: b64d(m.kdf.salt), iterations: m.kdf.iter }, await crypto.subtle.importKey("raw", koduj.encode(norm(h)), "PBKDF2", false, ["deriveKey"]), { ...GCM, length: 256 }, false, ["wrapKey", "unwrapKey"]);
  const zAwaryjnego = async k => crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", koduj.encode("fizjo-recovery:" + norm(k).toUpperCase().replace(/[^A-Z2-7]/g, ""))), GCM, false, ["wrapKey", "unwrapKey"]);
  const rozpakuj = (e, kek) => crypto.subtle.unwrapKey("raw", b64d(e.ct), kek, { ...GCM, iv: b64d(e.iv) }, GCM, false, ["encrypt", "decrypt"]);
  const szyfruj = async (nazwa, w, dek) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return { v: 1, iv: b64e(iv), ct: b64e(new Uint8Array(await crypto.subtle.encrypt({ ...GCM, iv, additionalData: koduj.encode(nazwa) }, dek || K.dek, koduj.encode(JSON.stringify(w))))) }; };
  const odszyfruj = async (nazwa, e, dek) => JSON.parse(dekoduj.decode(await crypto.subtle.decrypt({ ...GCM, iv: b64d(e.iv), additionalData: koduj.encode(nazwa) }, dek || K.dek, b64d(e.ct))));
  const dobry = async (m, dek) => { try { return (await odszyfruj("fizjo-crypto-check", m.check, dek)) === "ok"; } catch (e) { return false; } };
  /* klucz zapamiętany na tym urządzeniu, w tym samym miejscu co w starej apce */
  const szafka = (tryb, f) => new Promise((ok, zle) => { const r = indexedDB.open("fizjo-sec", 1); r.onupgradeneeded = () => r.result.createObjectStore("keys"); r.onerror = () => zle(r.error); r.onsuccess = () => { try { const t = r.result.transaction("keys", tryb), q = f(t.objectStore("keys")); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = () => zle(t.error); } catch (e) { r.result.close(); zle(e); } }; });
  async function klucz(meta) {
    K.meta = meta && !meta.disabled && meta.wrapPass ? meta : null; if (!K.meta) { K.dek = null; K.stan = "brak"; return; }
    const d = await szafka("readonly", s => s.get(K.meta.id)).catch(() => null); if (d && await dobry(K.meta, d)) { K.dek = d; K.stan = "otwarte"; } else if (K.dek && await dobry(K.meta, K.dek)) K.stan = "otwarte"; else { K.dek = null; K.stan = "zamkniete"; }
  }
  async function odblokuj(tekst, awaryjny, zapamietaj) {
    const m = K.meta; let d; if (!m) throw new Blad("klucz", "Brak danych do odblokowania");
    try { d = await rozpakuj(awaryjny ? m.wrapRec : m.wrapPass, await (awaryjny ? zAwaryjnego(tekst) : zHasla(tekst, m))); } catch (e) { throw new Blad("klucz", awaryjny ? "Zły klucz awaryjny" : "Złe hasło"); }
    if (!(await dobry(m, d))) throw new Blad("klucz", awaryjny ? "Zły klucz awaryjny" : "Złe hasło");
    K.dek = d; K.stan = "otwarte"; if (zapamietaj !== false) await szafka("readwrite", s => s.put(d, m.id)).catch(() => 0);
  }

  /* odczyt kilku wierszy jednym pytaniem, więc wszystkie są z tej samej chwili: {nazwa: {d, ts}} */
  async function wiersze(nazwy) {
    const l = await (await pytaj("/rest/v1/app_data?key=in.(" + nazwy.join(",") + ")&select=key,value")).json(), o = {}; if (!Array.isArray(l)) throw new Blad("dane", "Baza odpowiedziała inaczej niż zwykle");
    if (nazwy.includes("fizjo-crypto")) await klucz((l.find(w => w.key === "fizjo-crypto") || {}).value);   // najpierw klucz, potem reszta
    await Promise.all(l.map(async w => {
      const v = w.value; if (w.key === "fizjo-crypto") { o[w.key] = { d: v, ts: 0 }; return; }
      if (v && typeof v === "object" && v._e) { if (!K.dek) { o[w.key] = { zamkn: true, ts: +v._ts || 0 }; return; } try { o[w.key] = { d: await odszyfruj(w.key, v._e), ts: +v._ts || 0 }; } catch (e) { if (!w.key.startsWith(PRZED)) throw new Blad("klucz", "Nie udało się odszyfrować danych"); o[w.key] = { zamkn: true, ts: +v._ts || 0 }; } }
      else o[w.key] = v && typeof v === "object" && "_ts" in v ? { d: v._d, ts: +v._ts || 0 } : { d: v, ts: 0 };
    })); return o;
  }
  /* same czasy zapisu, bez treści */
  const czasy = async nazwy => { const l = await (await pytaj("/rest/v1/app_data?key=in.(" + nazwy.join(",") + ")&select=key,ts:value->>_ts")).json(), o = {}; (Array.isArray(l) ? l : []).forEach(w => { o[w.key] = +w.ts || 0; }); return o; };
  /* zapis kopii: {stan: …, visits: …} idzie do wierszy nowa-stan, nowa-visits…, zawsze zaszyfrowany, gdy stara apka szyfruje */
  async function zapisz(co, krotki) {
    if (K.stan !== "otwarte" && K.stan !== "brak") throw new Blad("klucz", "Dane są zamknięte"); const ts = Date.now();
    const l = await Promise.all(Object.keys(co).map(async k => ({ key: PRZED + k, value: K.stan === "otwarte" ? { _e: await szyfruj(PRZED + k, co[k]), _ts: ts } : { _d: co[k], _ts: ts } }))), body = JSON.stringify(l);
    await pytaj("/rest/v1/app_data", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body, keepalive: !!krotki && body.length < 60000 }); return ts;
  }
  /* mała skrytka na tym urządzeniu: tylko zaszyfrowane rzeczy */
  const skrytka = {
    set: async (n, w) => { try { if (w === null) localStorage.removeItem("fz-n-s-" + n); else if (K.dek) localStorage.setItem("fz-n-s-" + n, JSON.stringify(await szyfruj(PRZED + "lok-" + n, w))); } catch (e) { } },
    get: async n => { try { const t = localStorage.getItem("fz-n-s-" + n); return t && K.dek ? await odszyfruj(PRZED + "lok-" + n, JSON.parse(t)) : null; } catch (e) { return null; } }
  };
  return { ZBIORY, PRZED, Blad, K, zaloguj, wyloguj, odnow, klucz, odblokuj, wiersze, czasy, zapisz, skrytka, zapytanie, wolnoZapisac, jest: () => !!(token || sesja.get(ODSW)), sluchaj: f => { nasl.add(f); return () => nasl.delete(f); } };
})();
