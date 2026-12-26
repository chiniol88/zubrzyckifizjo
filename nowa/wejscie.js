/* Wejście do apki na kopii danych: logowanie, hasło do danych, błąd wczytania i panel o kopii. */
function KopEkran() {
  const {
      kop,
      ust
    } = useA(),
    [awar, setAwar] = useState(false),
    [trwa, setTrwa] = useState(false),
    [zle, setZle] = useState(""),
    [got, setGot] = useState(false),
    zyje = useRef(true),
    e = kop.ekran;
  useEffect(() => {
    zyje.current = true;
    return () => {
      zyje.current = false;
    };
  }, []);
  useEffect(() => {
    setZle("");
    setAwar(false);
    setTrwa(false);
  }, [e]);
  const rob = async f => {
    if (trwa) return;
    setTrwa(true);
    setZle("");
    try {
      await f();
    } catch (x) {
      if (zyje.current) setZle(x.rodz ? x.message : "Nie udało się, spróbuj ponownie");
    }
    if (zyje.current) setTrwa(false);
  };
  const pole = (f, n) => String(new FormData(f).get(n) || ""),
    demo = /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "lo-d",
      onClick: () => ust({
        demo: true
      })
    }, "Tryb demo"),
    polka = /*#__PURE__*/React.createElement("div", {
      className: "lo-p"
    }, RODZAJE.map(k => /*#__PURE__*/React.createElement(Rysu, {
      key: k,
      k: k,
      tlo: "t"
    }))),
    blad = zle && /*#__PURE__*/React.createElement("p", {
      className: "lo-z",
      role: "alert"
    }, zle),
    znak = /*#__PURE__*/React.createElement("h1", null, /*#__PURE__*/React.createElement(Logo, null), "ZubrzyckiFizjo");
  if (e === "login") return /*#__PURE__*/React.createElement("div", {
    className: "login"
  }, polka, /*#__PURE__*/React.createElement("form", {
    onSubmit: x => {
      x.preventDefault();
      const f = x.currentTarget,
        m = pole(f, "email").trim(),
        h = pole(f, "password");
      if (!m || !h) {
        setZle("Wpisz e-mail i hasło");
        return;
      }
      rob(() => KOPIA.zaloguj(m, h));
    }
  }, znak, /*#__PURE__*/React.createElement("input", {
    className: "wpis",
    type: "email",
    name: "email",
    autoComplete: "username",
    autoCapitalize: "none",
    autoCorrect: "off",
    spellCheck: false,
    placeholder: "E-mail",
    "aria-label": "E-mail"
  }), /*#__PURE__*/React.createElement("input", {
    className: "wpis",
    type: "password",
    name: "password",
    autoComplete: "current-password",
    placeholder: "Has\u0142o",
    "aria-label": "Has\u0142o"
  }), blad, /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn",
    disabled: trwa
  }, /*#__PURE__*/React.createElement("span", null, trwa ? "Loguję" : "Zaloguj")), demo));
  if (e === "haslo") return /*#__PURE__*/React.createElement("div", {
    className: "login"
  }, polka, /*#__PURE__*/React.createElement("form", {
    onSubmit: x => {
      x.preventDefault();
      const f = x.currentTarget,
        h = pole(f, "klucz");
      if (!h.trim()) {
        setZle(awar ? "Wpisz klucz awaryjny" : "Wpisz hasło szyfrowania");
        return;
      }
      rob(() => KOPIA.odblokuj(h, awar, !!f.elements.pamietaj.checked));
    }
  }, /*#__PURE__*/React.createElement("h1", null, /*#__PURE__*/React.createElement(Ik, {
    n: "klodka"
  }), "Dane s\u0105 zaszyfrowane"), /*#__PURE__*/React.createElement("input", {
    key: awar ? "a" : "h",
    className: "wpis",
    type: awar ? "text" : "password",
    name: "klucz",
    autoComplete: "off",
    autoCapitalize: "none",
    autoCorrect: "off",
    spellCheck: false,
    placeholder: awar ? "Klucz awaryjny (XXXX-XXXX-…)" : "Hasło szyfrowania",
    "aria-label": awar ? "Klucz awaryjny" : "Hasło szyfrowania"
  }), blad, /*#__PURE__*/React.createElement("label", {
    className: "lo-c"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    name: "pamietaj",
    defaultChecked: true
  }), /*#__PURE__*/React.createElement("span", null, "Zapami\u0119taj na tym urz\u0105dzeniu")), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn",
    disabled: trwa
  }, /*#__PURE__*/React.createElement("span", null, trwa ? "Otwieram" : "Odblokuj")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lo-d",
    onClick: () => {
      setAwar(!awar);
      setZle("");
    }
  }, awar ? "Mam hasło" : "Nie pamiętam hasła, mam klucz awaryjny"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lo-d",
    onClick: () => KOPIA.wyloguj()
  }, "Wyloguj")));
  if (e === "blad") return /*#__PURE__*/React.createElement("div", {
    className: "login"
  }, polka, /*#__PURE__*/React.createElement("form", {
    onSubmit: x => {
      x.preventDefault();
      KOPIA.otworz();
    }
  }, /*#__PURE__*/React.createElement("h1", null, kop.blad), blad, /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn"
  }, /*#__PURE__*/React.createElement("span", null, "Spr\xF3buj ponownie")), kop.niepelna && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn dr",
    disabled: trwa,
    onClick: () => rob(() => KOPIA.swieze(true))
  }, /*#__PURE__*/React.createElement("span", null, "Pobierz \u015Bwie\u017Ce dane")), kop.szczegoly && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lo-d",
    onClick: async () => setGot(await kopiujTekst("BŁĄD NOWEJ APKI, wersja " + WERSJA + "\n" + kop.szczegoly + "\n"))
  }, got ? "Skopiowane, wklej w czacie z Claude" : "Kopiuj szczegóły błędu"), demo, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lo-d",
    onClick: () => KOPIA.wyloguj()
  }, "Wyloguj")));
  return null;
}
/* co to za dane, ile tu zmienione i powrót do świeżych ze starej apki */
function KopStan() {
  const {
      kop,
      pytaj,
      setUwO,
      say
    } = useA(),
    [trwa, setTrwa] = useState(false),
    [got, setGot] = useState(false);
  const rob = async () => {
    setTrwa(true);
    try {
      await KOPIA.swieze();
      setUwO(null);
      say("Dane są świeże");
    } catch (e) {
      setTrwa(false);
      say(e.rodz === "siec" ? "Bez internetu się nie uda" : e.rodz ? e.message : "Nie udało się pobrać", "dzwonek");
    }
  };
  const klik = () => {
    if (!kop.zmieniona) return rob();
    setUwO(null);
    pytaj({
      t: "Pobrać świeże dane?",
      op: "Znikną zmiany wpisane w tej kopii.",
      tak: "Pobierz",
      fn: () => {
        rob();
      }
    });
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Kopia ze starej apki"
  }, kop.zmieniona ? kop.od : kop.pobrano), /*#__PURE__*/React.createElement(Pole, {
    l: "Zmiany wpisane tutaj"
  }, kop.zmieniona ? kop.n : "brak"), kop.nowsze && /*#__PURE__*/React.createElement(Pole, {
    l: "W starej s\u0105 nowsze"
  }, kop.nowsze), kop.brudne && /*#__PURE__*/React.createElement(Pole, {
    l: "Zapisywanie"
  }, kop.zle ? "czeka" : "trwa"), kop.pominiete > 0 && /*#__PURE__*/React.createElement(Pole, {
    l: "Pomini\u0119te wpisy"
  }, kop.pominiete), /*#__PURE__*/React.createElement(Pole, {
    l: "Wersja apki"
  }, WERSJA || "próbna")), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "cofnij",
    disabled: trwa || !kop.siec,
    onClick: klik
  }, trwa ? "Pobieram" : "Pobierz świeże dane"), kop.szczegoly && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "kopiuj",
    onClick: async () => setGot(await kopiujTekst("BŁĄD NOWEJ APKI, wersja " + WERSJA + "\n" + kop.szczegoly + "\n"))
  }, got ? "Skopiowane" : "Kopiuj szczegóły błędu"));
}
/* kolor paska telefonu i tła strony taki jak w apce */
function Barwa() {
  const {
    q
  } = useA();
  useLayoutEffect(() => {
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = q.p2;
    document.documentElement.style.background = q.t;
  }, [q]);
  return null;
}
/* ostatnia deska: gdy wywróci się cała apka, zamiast pustego ekranu jest co kliknąć */
class Calosc extends React.Component {
  constructor(p) {
    super(p);
    this.state = {
      e: null,
      got: false,
      pewny: false,
      zle: ""
    };
  }
  static getDerivedStateFromError(e) {
    return {
      e
    };
  }
  componentDidCatch(e) {
    zapamBlad(e, "całość");
  }
  render() {
    const {
      e,
      got,
      pewny,
      zle
    } = this.state;
    if (!e) return this.props.children;
    const swieze = async () => {
      if (!pewny) {
        this.setState({
          pewny: true
        });
        return;
      }
      try {
        await KOPIA.swieze(true);
        location.reload();
      } catch (x) {
        this.setState({
          pewny: false,
          zle: x.rodz ? x.message : "Nie udało się pobrać"
        });
      }
    };
    return /*#__PURE__*/React.createElement("div", {
      className: "cal"
    }, /*#__PURE__*/React.createElement("h1", null, "Co\u015B posz\u0142o nie tak"), zle && /*#__PURE__*/React.createElement("p", {
      role: "alert"
    }, zle), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => location.reload()
    }, "Wczytaj ponownie"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: async () => this.setState({
        got: await kopiujTekst("BŁĄD NOWEJ APKI, wersja " + WERSJA + "\n" + ostBlad.t + "\n")
      })
    }, got ? "Skopiowane, wklej w czacie z Claude" : "Kopiuj szczegóły błędu"), KOPIA.widok().zmieniona && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: swieze
    }, pewny ? "Znikną zmiany z kopii, pobierz" : "Pobierz świeże dane"));
  }
}
function Wejscie() {
  const [w, setW] = useState(() => innerWidth),
    komp = w >= 900;
  useEffect(() => {
    const f = () => setW(innerWidth);
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return /*#__PURE__*/React.createElement(Calosc, null, /*#__PURE__*/React.createElement(Prov, {
    komp: komp
  }, /*#__PURE__*/React.createElement(Barwa, null), /*#__PURE__*/React.createElement("div", {
    className: "scena sama"
  }, /*#__PURE__*/React.createElement(Apka, {
    key: komp ? "k" : "t"
  }))));
}
