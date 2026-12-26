/* Miejscowość z adresu, zasady jak w obecnej apce: ok = rozpoznana, domysl = do sprawdzenia, pusta = nie ma. */
const MIASTA0 = "Katowice,Sosnowiec,Gliwice,Zabrze,Bytom,Bielsko-Biała,Rybnik,Ruda Śląska,Tychy,Dąbrowa Górnicza,Chorzów,Jaworzno,Jastrzębie-Zdrój,Mysłowice,Siemianowice Śląskie,Tarnowskie Góry,Piekary Śląskie,Świętochłowice,Knurów,Racibórz,Żory,Mikołów,Czeladź,Będzin,Zawiercie,Cieszyn,Częstochowa,Lubliniec,Pszczyna,Wodzisław Śląski,Czechowice-Dziedzice,Żywiec,Bieruń,Łaziska Górne,Orzesze,Radzionków,Rydułtowy,Pyskowice,Wojkowice,Siewierz,Czerwionka-Leszczyny,Imielin,Kobiór,Ożarowice,Psary,Bobrowniki,Sławków,Szczyrk,Wisła,Ustroń,Skoczów,Strumień,Pawłowice,Suszec,Chybie,Radlin,Pszów,Gierałtowice,Sośnicowice,Kuźnia Raciborska,Gaszowice,Mszana,Godów,Gorzyce,Tworóg,Kalety,Koszęcin,Miasteczko Śląskie,Zbrosławice,Świerklaniec,Kochanowice,Blachownia,Myszków,Kłobuck,Łazy,Poręba,Oświęcim,Brzeszcze,Libiąż,Chrzanów,Trzebinia,Olkusz,Bukowno,Kęty,Wadowice,Bochnia,Kraków,Warszawa,Łódź,Wrocław,Poznań,Gdańsk,Gdynia,Sopot,Szczecin,Bydgoszcz,Lublin,Białystok,Opole,Kielce,Rzeszów,Toruń,Olsztyn,Radom,Płock,Kalisz,Legnica,Wałbrzych,Zakopane,Nowy Sącz,Tarnów,Nysa,Kędzierzyn-Koźle,Strzelce Opolskie,Toszek,Pilchowice,Rudziniec,Wielowieś,Wyry,Lędziny,Paniówki,Przyszowice".split(",");
const bezOg = s => String(s == null ? "" : s).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\- ]/g, " ").replace(/\s+/g, " ").trim();
const miastoZ = (() => {
  const zna = new Map(MIASTA0.map(m => [bezOg(m), m])), pam = new Map(), KOD = /\b\d{2}-\d{3}\b/g;
  const tytul = s => s === s.toUpperCase() || s === s.toLowerCase() ? s.toLowerCase().replace(/(^|[ \-])(\S)/g, (m, a, b) => a + b.toUpperCase()) : s;
  /* znane miasto na końcu fragmentu; „Katowice-Ligota” daje Katowice */
  const zFragmentu = f => {
    const t = bezOg(f.replace(KOD, " ")).split(" ").filter(Boolean);
    for (let w = Math.min(3, t.length); w >= 1; w--) for (let k = t.length; k >= w; k--) { const p = t.slice(k - w, k).join(" "); if (zna.has(p)) return zna.get(p); if (w === 1 && p.includes("-") && zna.has(p.split("-")[0])) return zna.get(p.split("-")[0]); }
    return "";
  };
  /* odrzuca coś, co wygląda na ulicę albo numer */
  const czyste = f => { const c = f.replace(KOD, " ").replace(/\s+/g, " ").trim(); return !c || c.length > 40 || /\d/.test(c) || /(^|\s)(ul|ulica|al|aleja|os|osiedle|pl|plac|m|lok|lokal|bl|blok)\.?(\s|$)/i.test(c) || c.split(" ").length > 3 ? "" : tytul(c); };
  const licz = a => {
    const c = String(a == null ? "" : a).replace(/[\r\n]+/g, ", ").trim(); if (!c) return { m: "", p: "" };
    const f = c.split(/[,;]/).map(x => x.trim()).filter(Boolean).reverse();
    for (const x of f) { const m = zFragmentu(x); if (m) return { m, p: "ok" }; }
    for (const x of f) { const q = /\b\d{2}-\d{3}\b\s*(.+)$/.exec(x), m = q && czyste(q[1]); if (m) return { m, p: "ok" }; }
    if (f.length > 1 && !/\d/.test(f[0])) { const m = czyste(f[0]); if (m) return { m, p: "domysl" }; }
    const s = c.split(/\s+/); let k = -1; s.forEach((w, i) => { if (/\d/.test(w)) k = i; });
    const m = k >= 0 && k < s.length - 1 ? czyste(s.slice(k + 1).join(" ")) : ""; return m ? { m, p: "domysl" } : { m: "", p: "" };
  };
  return a => { let x = pam.get(a); if (!x) { x = licz(a); pam.set(a, x); } return x; };
})();
F.miasto = a => miastoZ(a).m;
/* pola „Ulica i numer” i „Miejscowość”: złożone z powrotem dają dokładnie ten sam adres */
F.rozbij = a => { const c = (a || "").trim(), q = c.split(","), k = q[q.length - 1].trim(); return q.length > 1 && miastoZ(k).m && !/\d(?![\d-]*\s)/.test(k.replace(/\b\d{2}-\d{3}\b/, "")) ? { ulica: q.slice(0, -1).join(",").trim(), miasto: k } : q.length === 1 && miastoZ(c).p === "ok" && bezOg(c) === bezOg(miastoZ(c).m) ? { ulica: "", miasto: c } : { ulica: c, miasto: "" }; };
F.ulica = a => F.rozbij(a).ulica;
