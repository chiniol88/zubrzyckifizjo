/* Cienki pasek nad całą apką i uwagi do niej: pisze się je na ekranie, którego dotyczą, a potem kopiuje wszystkie naraz. */
const NAZO = {
  zalegle: "Zaległe",
  rozlicz: "Do rozliczenia",
  zrobic: "Do zrobienia",
  przedlPopraw: "poprawka przedłużenia",
  historia: "zapłacone miesiące",
  promocja: "promocja bankowa",
  modele: "Modele",
  model: "model sprzętu",
  majKat: "rodzaje w majątku",
  szynaU: "ustawienia szyny",
  wolne: "Wolne",
  wypozyczenie: "karta wypożyczenia",
  popraw: "popraw dane wypożyczenia",
  wplata: "wpłata",
  przedluz: "przedłuż",
  termin: "termin dowozu albo odbioru",
  zwrot: "zwrot",
  sms: "SMS",
  nowe: "nowe wypożyczenie",
  zdanie: "nowy wpis zdaniem",
  pacjent: "karta pacjenta",
  osoba: "dane osoby",
  powizycie: "po wizycie",
  wizytaK: "wizyta",
  nowaWizyta: "nowa wizyta",
  wydarzenie: "wpis w kalendarzu",
  nfz: "wózek na NFZ",
  nfzKwota: "kwota za wózek",
  sztuka: "karta sztuki",
  sztukaPopraw: "popraw dane sztuki",
  nowaSztuka: "nowa sztuka",
  wycofaj: "wycofanie sztuki",
  serwisPopraw: "wpis serwisowy",
  wplywy: "Wpłaty",
  wplataPopraw: "jedna wpłata",
  koszty: "Koszty",
  kosztPopraw: "jeden wpis w budżecie",
  stale: "Stałe",
  staly: "stała pozycja",
  kategorie: "Kategorie",
  kategoria: "jedna kategoria",
  statystyki: "Statystyki",
  zamkniecie: "Zamknięcie miesiąca",
  kontrola: "Kontrola danych",
  majatek: "Majątek",
  stany: "dawne zapisy majątku",
  okres: "miesiąc wypożyczenia",
  miasta: "Miejscowości",
  link: "link",
  szukaj: "Szukaj",
  dodaj: "Dodaj",
  pytanie: "pytanie"
};
/* gdzie jesteś: zakładka, otwarte okna i wybrane przełączniki, bez nazwisk */
const gdzieJestem = a => {
  const w = a.okna.filter(o => !o.zam),
    k = uchwyt.kal,
    R = uchwyt.root,
    box = R && ([...R.querySelectorAll(".okno")].pop() || R.querySelector(".prawa")),
    seg = box ? [...box.querySelectorAll(".seg button.on")].map(e => e.innerText.trim()).filter(Boolean).slice(0, 3) : [];
  return [ZAKL.find(z => z[0] === a.tab)[1] + (a.tab === "pulpit" && k && (k.rozw || a.komp) && !w.length ? ", kalendarz, " + SKN[k.sk] : "")].concat(w.map(o => NAZO[o.typ] || o.typ)).join(" › ") + (seg.length ? " (" + seg.join(", ") + ")" : "");
};
const MSC = [[".menu", "dolne menu"], [".plus", "duży plus"], [".gora", "góra ekranu"], [".ok-g", "pasek z tytułem"], [".akcje,.ok-s", "przyciski na dole"], [".tabl", "tabliczka z numerem"], [".czas", "pasek czasu"], [".os", "oś z datami"], [".dn,.dz,.kb", "kalendarz"], [".mapa", "mapa"], [".rys", "rysunek"], [".hero", "góra karty"], [".wielka,.duza", "duża kwota"], [".mies .mi", "miesiące"], [".lista", "lista"], [".pola", "dane"]];
const opisMiejsca = e => {
  if (!e || !e.closest) return "";
  const t = x => x ? x.innerText.replace(/\s+/g, " ").trim().slice(0, 40) : "",
    p = e.closest(".pole"),
    k = e.closest(".kst,.kaf,.kaf-u,.akc,.wskz>*,.kat>*"),
    s0 = e.closest("section"),
    s = s0 && !s0.matches(".okno") ? s0 : null,
    g = (MSC.find(x => e.closest(x[0])) || [])[1],
    b = e.closest("button,a,label,input,textarea,.wr,.pole,.lista,.rys") || e;
  const o = [t(s && s.querySelector("h3")), t(p && p.firstElementChild), t(k && k.querySelector("span,b")), g].filter((x, i, a) => x && a.indexOf(x) === i);
  return o.join(", ") + " [" + (b.tagName || "").toLowerCase() + "." + String((b.className && b.className.baseVal === undefined ? b.className : "") || "").trim().split(/\s+/).slice(0, 3).join(".") + "]";
};
const kopiujTekst = async t => {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch (e) {}
  try {
    const a = document.createElement("textarea");
    a.value = t;
    a.style.cssText = "position:fixed;left:0;top:0;opacity:0";
    document.body.appendChild(a);
    a.select();
    a.setSelectionRange(0, t.length);
    const ok = document.execCommand("copy");
    a.remove();
    return ok;
  } catch (e) {
    return false;
  }
};
const dataG = d => {
  const x = new Date(d);
  return x.getDate() + "." + dwa(x.getMonth() + 1) + " " + dwa(x.getHours()) + ":" + dwa(x.getMinutes());
};
/* nazwiska czyści według danych na ekranie, a w wersji na kopii także według prawdziwych, nawet gdy włączone jest demo */
const tekstUwag = (s, l) => {
  const c1 = bezNazwisk(s),
    pr = KOPIA && KOPIA.stan(),
    c2 = pr && pr !== s ? bezNazwisk(pr) : x => x,
    cz = t => c2(c1(t));
  return "UWAGI DO NOWEJ APKI, " + l.length + "\n\n" + l.map((x, i) => i + 1 + ". " + cz(x.t).trim() + "\n   [" + [x.e, x.m && "miejsce: " + cz(x.m), x.u, x.w && "wersja " + x.w, dataG(x.d)].filter(Boolean).join(" | ") + "]" + (x.b ? "\n   [błąd: " + cz(x.b) + "]" : "")).join("\n\n") + "\n";
};
function GorPas() {
  const {
      u,
      ust,
      pytaj,
      uwagi,
      uwO,
      setUwO,
      pok,
      kop,
      ekran,
      laduje,
      komp
    } = useA(),
    n = uwagi.filter(x => !x.kop).length;
  if (uwO && uwO.co === "wskaz") return /*#__PURE__*/React.createElement("div", {
    className: "gpas gp-wsk"
  }, /*#__PURE__*/React.createElement("span", null, "Dotknij miejsca, o kt\xF3re chodzi"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setUwO({
      ...uwO,
      co: "pisz"
    })
  }, "Zostaw"));
  return /*#__PURE__*/React.createElement("div", {
    className: cx("gpas", u.demo && "p-demo", kop && kop.zle && !u.demo && "gp-zle", (pok.start || pok.login || pok.ikona || pok.powiad || ekran || laduje) && "niew")
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "gp-s",
    onClick: () => setUwO({
      co: "stan"
    })
  }, /*#__PURE__*/React.createElement(Ik, {
    n: u.demo ? "tarcza" : kop ? kop.ik : "siatka"
  }), /*#__PURE__*/React.createElement("span", null, u.demo ? komp ? "Tryb demo, wymyślone dane" : "Tryb demo" : kop ? kop.t : "Wymyślone dane")), u.demo && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "gp-w",
    onClick: () => pytaj({
      t: "Wyłączyć tryb demo?",
      op: "Wrócą zwykłe dane.",
      tak: "Wyłącz",
      zwykle: true,
      fn: () => ust({
        demo: false
      })
    })
  }, "Wy\u0142\u0105cz"), uwagi.length > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "gp-l",
    "aria-label": "Lista uwag, nowych " + n,
    onClick: () => setUwO({
      co: "lista"
    })
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "lista"
  }), n > 0 && /*#__PURE__*/React.createElement("em", null, n)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "gp-u",
    onClick: () => setUwO({
      co: "pisz"
    })
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "pioro"
  }), /*#__PURE__*/React.createElement("span", null, "Uwaga")));
}
/* arkusz niezależny od okien apki: uwagę pisze się, nie zamykając tego, co jest pod spodem */
function UwArk({
  tyt,
  prawo,
  stopka,
  children
}) {
  const {
      komp,
      setUwO
    } = useA(),
    ref = useRef(null),
    zam = () => setUwO(null);
  useLayoutEffect(() => {
    const e = ref.current;
    if (!e.contains(document.activeElement)) e.focus({
      preventScroll: true
    });
    if (!spokoj()) e.animate(komp ? [{
      opacity: 0,
      transform: "scale(.96)"
    }, {
      opacity: 1,
      transform: "none"
    }] : [{
      transform: "translateY(100%)"
    }, {
      transform: "none"
    }], {
      duration: 300,
      easing: PR.ruch.e
    });
  }, []);
  return /*#__PURE__*/React.createElement("div", {
    className: "zas zas-arkusz uw-z",
    onClick: zam
  }, /*#__PURE__*/React.createElement("section", {
    ref: ref,
    tabIndex: -1,
    role: "dialog",
    "aria-modal": "true",
    "aria-label": tyt,
    className: "okno ok-arkusz uw-o",
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("div", {
    className: "ok-w"
  }, !komp && /*#__PURE__*/React.createElement("div", {
    className: "ok-uch"
  }, /*#__PURE__*/React.createElement("i", null)), /*#__PURE__*/React.createElement("header", {
    className: "ok-g"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "ikp",
    onClick: zam,
    "aria-label": "Zamknij"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "x"
  })), /*#__PURE__*/React.createElement("h2", null, tyt), prawo || /*#__PURE__*/React.createElement("span", {
    className: "ikp pusty"
  })), /*#__PURE__*/React.createElement("div", {
    className: "ok-t"
  }, children), stopka && /*#__PURE__*/React.createElement("footer", {
    className: "ok-s"
  }, stopka))));
}
function UwPisz() {
  const a = useA(),
    {
      uwagi,
      setUwagi,
      uwO,
      setUwO,
      say,
      komp,
      naz
    } = a,
    st = uwO.id && uwagi.find(x => x.id === uwO.id),
    sz = szkic.get() || {},
    [t, setT0] = useState(uwO.t !== undefined ? uwO.t : st ? st.t : sz.t || ""),
    e = st ? st.e : uwO.e || gdzieJestem(a),
    m = uwO.m !== undefined ? uwO.m : st ? st.m : "",
    R = uchwyt.root;
  const setT = x => {
    setT0(x);
    if (!st) szkic.set(x.trim() ? {
      t: x
    } : null);
  };
  const zap = () => {
    if (!t.trim()) {
      say("Napisz, o co chodzi", "dzwonek");
      return;
    }
    const d = new Date().toISOString();
    setUwagi(l => st ? l.map(x => x.id === st.id ? {
      ...x,
      t: t.trim(),
      m,
      kop: null,
      zm: d
    } : x) : l.concat({
      id: nid(),
      t: t.trim(),
      e,
      m,
      u: (komp ? "komputer " : "telefon ") + (R ? R.offsetWidth + "×" + R.offsetHeight : "") + ", " + naz,
      w: WERSJA,
      d,
      kop: null,
      zm: d,
      ...(Date.now() - ostBlad.d < 6e5 ? {
        b: ostBlad.t
      } : {})
    }));
    szkic.set(null);
    setUwO(null);
    say("Uwaga zapisana");
  };
  return /*#__PURE__*/React.createElement(UwArk, {
    tyt: st ? "Popraw uwagę" : "Uwaga",
    prawo: !st && uwagi.length > 0 ? /*#__PURE__*/React.createElement(Ikp, {
      ik: "lista",
      op: "Lista uwag",
      onClick: () => setUwO({
        co: "lista"
      })
    }) : null,
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz uwag\u0119")
  }, /*#__PURE__*/React.createElement("p", {
    className: "uw-e"
  }, e.replace(/ \(.*\)$/, "")), /*#__PURE__*/React.createElement(Rosnie, {
    kl: "nota",
    autoFocus: true,
    v: t,
    set: setT,
    op: "Tre\u015B\u0107 uwagi",
    ph: "Co zmieni\u0107, doda\u0107 albo naprawi\u0107",
    min: 150
  }), m ? /*#__PURE__*/React.createElement("div", {
    className: "uw-m"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "pinez"
  }), /*#__PURE__*/React.createElement("span", null, m.replace(/ ?\[.*\]$/, "") || "wskazane miejsce"), /*#__PURE__*/React.createElement(Ikp, {
    ik: "x",
    op: "Bez wskazanego miejsca",
    onClick: () => setUwO({
      ...uwO,
      co: "pisz",
      e,
      t,
      m: ""
    })
  })) : !st && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "pinez",
    onClick: () => setUwO({
      co: "wskaz",
      e,
      t
    })
  }, "Wska\u017C miejsce"));
}
function UwLista() {
  const {
      s,
      uwagi,
      setUwagi,
      setUwO
    } = useA(),
    nowe = uwagi.filter(x => !x.kop),
    stare = uwagi.filter(x => x.kop),
    [got, setGot] = useState(0),
    [ot, setOt] = useState(false),
    [recz, setRecz] = useState("");
  const kop = async l => {
    const t = tekstUwag(s, l),
      ok = await kopiujTekst(t);
    if (!ok) {
      setRecz(t);
      return;
    }
    setRecz("");
    setGot(l.length);
    const d = new Date().toISOString(),
      id = new Set(l.map(x => x.id));
    setUwagi(q => q.map(x => id.has(x.id) ? {
      ...x,
      kop: x.kop || d,
      zm: d
    } : x));
  };
  const W = (x, i) => /*#__PURE__*/React.createElement("div", {
    key: x.id,
    className: "uw-w",
    style: {
      "--i": Math.min(i, 10)
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setUwO({
      co: "pisz",
      id: x.id
    })
  }, /*#__PURE__*/React.createElement("span", null, x.t), /*#__PURE__*/React.createElement("small", null, x.e.replace(/ \(.*\)$/, ""), ", ", dataG(x.d))), /*#__PURE__*/React.createElement(Ikp, {
    ik: "kosz",
    className: "cichy",
    op: "Usuń uwagę " + (i + 1),
    onClick: () => setUwagi(l => l.filter(q => q.id !== x.id))
  }));
  return /*#__PURE__*/React.createElement(UwArk, {
    tyt: "Uwagi do apki",
    prawo: /*#__PURE__*/React.createElement(Ikp, {
      ik: "plus",
      op: "Nowa uwaga",
      className: "gl",
      onClick: () => setUwO({
        co: "pisz"
      })
    }),
    stopka: nowe.length > 0 ? /*#__PURE__*/React.createElement(Btn, {
      ik: "kopiuj",
      onClick: () => kop(nowe)
    }, nowe.length === 1 ? "Kopiuj uwagę" : "Kopiuj wszystkie, " + nowe.length) : null
  }, got > 0 && !nowe.length && /*#__PURE__*/React.createElement("div", {
    className: "uw-ok"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "ok"
  }), /*#__PURE__*/React.createElement("b", null, "Skopiowane, ", got, " ", odm(got, "uwaga", "uwagi", "uwag")), /*#__PURE__*/React.createElement("span", null, "Wklej w czacie z Claude.")), recz && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "cicho"
  }, "Zaznacz ca\u0142o\u015B\u0107 i skopiuj."), /*#__PURE__*/React.createElement("textarea", {
    className: "wpis uw-r",
    readOnly: true,
    rows: 8,
    value: recz,
    "aria-label": "Uwagi do skopiowania",
    onFocus: e => e.currentTarget.select()
  }), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    onClick: () => {
      const d = new Date().toISOString();
      setUwagi(q => q.map(x => x.kop ? x : {
        ...x,
        kop: d,
        zm: d
      }));
      setRecz("");
    }
  }, "Mam, skopiowane")), nowe.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "uw-l"
  }, nowe.map(W)), !uwagi.length && /*#__PURE__*/React.createElement(Pusto, {
    t: "Nie ma jeszcze uwag"
  }), stare.length > 0 && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr gr-p"
  }, "Skopiowane, ", stare.length, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => setOt(!ot)
  }, ot ? "Zwiń" : "Pokaż")), ot && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "uw-l"
  }, stare.map(W)), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "kopiuj",
    onClick: () => kop(stare)
  }, "Kopiuj jeszcze raz"))));
}
function UwStan() {
  const {
      u,
      ust,
      od0,
      setUwO,
      uwagi,
      kop,
      KopStan
    } = useA(),
    n = uwagi.filter(x => !x.kop).length;
  return /*#__PURE__*/React.createElement(UwArk, {
    tyt: "Dane w tej apce"
  }, u.demo ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "uw-p"
  }, "Tryb demo: wszystkie osoby i kwoty s\u0105 wymy\u015Blone."), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    onClick: () => {
      ust({
        demo: false
      });
      setUwO(null);
    }
  }, "Wy\u0142\u0105cz tryb demo")) : kop ? /*#__PURE__*/React.createElement(KopStan, null) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "uw-p"
  }, "Wszystkie osoby i kwoty s\u0105 wymy\u015Blone."), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "cofnij",
    onClick: () => {
      od0();
      setUwO(null);
    }
  }, "Zacznij od nowa")), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, /*#__PURE__*/React.createElement(Wiersz, {
    l: /*#__PURE__*/React.createElement("span", {
      className: "ikc"
    }, /*#__PURE__*/React.createElement(Ik, {
      n: "lista"
    })),
    t: "Uwagi do apki",
    p: n || "",
    kl: "lk",
    onClick: () => setUwO({
      co: "lista"
    })
  })));
}
/* wskazywanie: jedno dotknięcie, potem wraca pisanie */
function Wskaz() {
  const {
    uwO,
    setUwO
  } = useA();
  return /*#__PURE__*/React.createElement("div", {
    className: "uw-wsk",
    role: "button",
    "aria-label": "Dotknij miejsca, o kt\xF3re chodzi",
    onClick: e => {
      const x = e.currentTarget;
      x.style.display = "none";
      const el = document.elementFromPoint(e.clientX, e.clientY);
      setUwO({
        ...uwO,
        co: "pisz",
        m: opisMiejsca(el)
      });
    }
  });
}
const Uwagi = () => {
  const {
    uwO
  } = useA();
  return !uwO ? null : uwO.co === "pisz" ? /*#__PURE__*/React.createElement(UwPisz, {
    key: (uwO.id || 0) + "|" + (uwO.m || "")
  }) : uwO.co === "lista" ? /*#__PURE__*/React.createElement(UwLista, null) : uwO.co === "stan" ? /*#__PURE__*/React.createElement(UwStan, null) : null;
};
