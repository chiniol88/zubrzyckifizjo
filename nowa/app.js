/* Ustawienia, szukanie, dodawanie, start, logowanie i cała apka w jednym miejscu. */
function Ustawienia() {
  const {
      s,
      u,
      ust,
      act,
      pytaj,
      jasna,
      naz,
      say,
      pok,
      setPok,
      od0,
      otworz,
      kop: kopia,
      setUwO
    } = useA(),
    z = s.settings,
    set = p => act("ust", [p]);
  const kop = z.lastBackupAt ? roznica(zDaty(new Date(z.lastBackupAt)), T) : null;
  const K = ({
    ik,
    n,
    v,
    set,
    d
  }) => /*#__PURE__*/React.createElement("button", {
    type: "button",
    role: "switch",
    "aria-checked": !!v,
    className: cx("kaf-u", v && "on"),
    onClick: () => set(!v)
  }, /*#__PURE__*/React.createElement(Ik, {
    n: ik
  }), /*#__PURE__*/React.createElement("span", {
    className: "przel",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("i", null)), /*#__PURE__*/React.createElement("b", null, n), d && /*#__PURE__*/React.createElement("small", null, d));
  return /*#__PURE__*/React.createElement(Ekran, {
    tyt: "Ustawienia",
    kl: "ustw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kaf-s"
  }, /*#__PURE__*/React.createElement(K, {
    ik: "ksiezyc",
    n: "Ciemna",
    v: !jasna,
    set: v => ust({
      motyw: v ? "ciemna" : "jasna"
    })
  }), /*#__PURE__*/React.createElement(K, {
    ik: "paleta",
    n: jasna ? PR.jasna2 : PR.ciemna2,
    v: u.drugi,
    set: v => ust({
      drugi: v
    }),
    d: "drugi zestaw"
  }), /*#__PURE__*/React.createElement(K, {
    ik: u.ukryj ? "okoz" : "oko",
    n: "Ukryj kwoty",
    v: u.ukryj,
    set: v => ust({
      ukryj: v
    })
  }), /*#__PURE__*/React.createElement(K, {
    ik: "tarcza",
    n: "Tryb demo",
    v: u.demo,
    set: v => v ? ust({
      demo: true
    }) : pytaj({
      t: "Wyłączyć tryb demo?",
      op: "Wrócą zwykłe dane.",
      tak: "Wyłącz",
      zwykle: true,
      fn: () => ust({
        demo: false
      })
    }),
    d: u.demo ? "" : "wymyślone osoby"
  }), KOPIA ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "kaf-u szer",
    onClick: () => setUwO({
      co: "stan"
    })
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "dysk"
  }), /*#__PURE__*/React.createElement("b", null, "Dane w tej apce"), /*#__PURE__*/React.createElement("small", null, u.demo ? "wymyślone" : kopia.t)) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "kaf-u szer",
    onClick: () => act("ust", [{
      lastBackupAt: new Date().toISOString()
    }], "Kopia zrobiona")
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "dysk"
  }), /*#__PURE__*/React.createElement("b", null, "Kopia zapasowa"), /*#__PURE__*/React.createElement("small", null, kop === null ? "jeszcze nie było" : kop === 0 ? "dziś" : kop === 1 ? "wczoraj" : F.dni(kop) + " temu"))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Sk\u0105d ruszam"), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, [["praca", "Praca"], ["dom", "Dom"]].map(([k, n]) => /*#__PURE__*/React.createElement(Pole, {
    key: k,
    l: n
  }, /*#__PURE__*/React.createElement("label", {
    className: "wyb-m"
  }, /*#__PURE__*/React.createElement("select", {
    className: "wpis",
    "aria-label": n,
    value: (z.miejsca || {})[k] || (k === "praca" ? "Zabrze" : "Gliwice"),
    onChange: e => set({
      miejsca: {
        ...z.miejsca,
        [k]: e.target.value
      }
    })
  }, MIASTAF.map(m => /*#__PURE__*/React.createElement("option", {
    key: m[0]
  }, m[0]))), /*#__PURE__*/React.createElement(Ik, {
    n: "dol"
  })))))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr gr-p"
  }, "Ile trwa", Object.keys(DL0).some(k => L.dlugo(s, k) !== DL0[k]) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => set({
      durations: {
        ...DL0
      }
    })
  }, "Zwyk\u0142e")), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, [["visit", "Wizyta"], ["delivery", "Dowóz"], ["pickup", "Odbiór"], ["event", "Wpis w kalendarzu"]].map(([k, n]) => /*#__PURE__*/React.createElement(Pole, {
    key: k,
    l: n
  }, /*#__PURE__*/React.createElement(Krok, {
    v: L.dlugo(s, k),
    set: x => set({
      durations: {
        ...DL0,
        ...z.durations,
        [k]: Math.min(480, Math.max(5, x))
      }
    }),
    k: 5,
    min: 5,
    fmt: x => x + NB + "min",
    op: "ile trwa, " + n
  }))))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "W wiadomo\u015Bciach SMS"), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Podpis"
  }, /*#__PURE__*/React.createElement(Notka, {
    v: z.podpis,
    set: v => set({
      podpis: v
    }),
    op: "Podpis"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Jak zap\u0142aci\u0107",
    kl: "pole-n"
  }, /*#__PURE__*/React.createElement(Notka, {
    v: z.jakZaplacic,
    set: v => set({
      jakZaplacic: v
    }),
    op: "Jak zap\u0142aci\u0107"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Link do opinii"
  }, /*#__PURE__*/React.createElement(Notka, {
    v: z.opinia,
    set: v => set({
      opinia: v
    }),
    op: "Link do opinii"
  })))), !KOPIA && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Powiadomienie"), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Plan dnia, 14:30"
  }, /*#__PURE__*/React.createElement(Przel, {
    v: z.powiadomienie,
    set: v => set({
      powiadomienie: v
    }),
    op: "Powiadomienie o 14:30"
  })))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Linki"), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, (z.socialLinks || []).map((x, i) => /*#__PURE__*/React.createElement("div", {
    key: x.id,
    className: "wr",
    style: {
      "--i": i
    }
  }, /*#__PURE__*/React.createElement("a", {
    className: "wr-g",
    href: adrUrl(x.url) || undefined,
    target: "_blank",
    rel: "noreferrer"
  }, /*#__PURE__*/React.createElement("span", {
    className: "wr-l"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ikc"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "link"
  }))), /*#__PURE__*/React.createElement("span", {
    className: "wr-t"
  }, /*#__PURE__*/React.createElement("b", null, x.name), /*#__PURE__*/React.createElement("small", null, adrUrl(x.url).replace(/^https?:\/\/(www\.)?/, "").split("/")[0]))), /*#__PURE__*/React.createElement(Ikp, {
    ik: "pioro",
    className: "cichy",
    op: "Popraw link, " + x.name,
    onClick: e => otworz("link", {
      id: x.id
    }, e)
  })))), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "plus",
    onClick: e => otworz("link", {}, e)
  }, "Dodaj link")), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Porz\u0105dek"), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, [["miasta", "mapa", "Miejscowości", ""], ["kontrola", "tarcza", "Kontrola danych", L.kontrola(s).n || ""]].map(([k, ik, n, v], i) => /*#__PURE__*/React.createElement(Wiersz, {
    key: k,
    i: i,
    l: /*#__PURE__*/React.createElement("span", {
      className: "ikc"
    }, /*#__PURE__*/React.createElement(Ik, {
      n: ik
    })),
    t: n,
    p: v,
    kl: "lk",
    onClick: e => otworz(k, {}, e)
  })))), !KOPIA && /*#__PURE__*/React.createElement("section", {
    className: "podg"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Podgl\u0105d projektu"), /*#__PURE__*/React.createElement(Podglad, {
    wewn: true
  })), KOPIA && !u.demo && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "wyjdz",
    onClick: () => pytaj({
      t: "Wylogować?",
      op: "",
      tak: "Wyloguj",
      zwykle: true,
      fn: () => KOPIA.wyloguj()
    })
  }, "Wyloguj"));
}
/* rzeczy, których na co dzień nie widać: tylko do obejrzenia w projekcie */
function Podglad({
  wewn,
  po
}) {
  const {
      pok,
      setPok,
      od0,
      pytaj,
      komp
    } = useA(),
    b = (n, ik, fn, on) => /*#__PURE__*/React.createElement(Btn, {
      key: n,
      dr: true,
      sz: true,
      ik: ik,
      className: on ? "on" : "",
      onClick: () => {
        fn();
        po && po();
      }
    }, n);
  return /*#__PURE__*/React.createElement("div", {
    className: "podg-s"
  }, [b("Start apki", "szyna", () => setPok({
    ...pok,
    [komp ? "start" : "ikona"]: true
  })), b("Logowanie", "klodka", () => setPok({
    ...pok,
    login: true
  })), b("Powiadomienie 14:30", "dzwonek", () => setPok({
    ...pok,
    powiad: true
  })), b(pok.siec ? "Brak internetu" : "Internet wrócił", pok.siec ? "wifiz" : "wifi", () => setPok({
    ...pok,
    siec: !pok.siec
  }), !pok.siec), b(pok.pusto ? "Wróć do danych" : "Pusta apka", "siatka", () => setPok({
    ...pok,
    pusto: !pok.pusto
  }), pok.pusto), b("Zacznij od nowa", "cofnij", () => pytaj({
    t: "Zacząć od nowa?",
    op: "Znikną zmiany, które tu wpisałeś.",
    tak: "Zacznij",
    fn: od0
  }))]);
}
function OSzukaj({
  o
}) {
  const {
      s,
      otworz,
      zamknij
    } = useA(),
    [q, setQ] = useState(o.p.q || ""),
    w = L.szukaj(s, q),
    ref = useRef(null);
  useEffect(() => {
    ref.current && ref.current.focus();
  }, []);
  const ro = x => [...x].map(c => bezOg(c) || c).join(""),
    zn = t => {
      const i = ro(t).indexOf(ro(q.trim()));
      return i < 0 || !q.trim() ? t : /*#__PURE__*/React.createElement(React.Fragment, null, t.slice(0, i), /*#__PURE__*/React.createElement("mark", null, t.slice(i, i + q.trim().length)), t.slice(i + q.trim().length));
    },
    nic = w && !w.os.length && !w.wyp.length && !w.szt.length && !w.kal.length && !w.wn.length;
  const G = ({
    t,
    l,
    f
  }) => l.length ? /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, t), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, l.map(f))) : null;
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: null,
    kl: "szuk"
  }, /*#__PURE__*/React.createElement("div", {
    className: "szuk-g"
  }, /*#__PURE__*/React.createElement("label", null, /*#__PURE__*/React.createElement(Ik, {
    n: "lupa"
  }), /*#__PURE__*/React.createElement("input", {
    ref: ref,
    value: q,
    placeholder: "Osoba, sprz\u0119t, miejscowo\u015B\u0107",
    "aria-label": "Szukaj",
    enterKeyHint: "search",
    onChange: e => setQ(e.target.value)
  }), q && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": "Wyczy\u015B\u0107",
    onClick: () => setQ("")
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "x"
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => zamknij(o.id)
  }, "Zamknij")), !w ? /*#__PURE__*/React.createElement("div", {
    className: "szuk-p"
  }, /*#__PURE__*/React.createElement(Rysu, {
    k: "balkonik",
    stan: "pacjent",
    tlo: "t"
  })) : nic ? /*#__PURE__*/React.createElement(Pusto, {
    t: "Nie ma „" + q.trim() + "”",
    b: "Dodaj osob\u0119",
    fn: e => otworz("osoba", {
      imie: q.trim()
    }, e)
  }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(G, {
    t: "Ludzie",
    l: w.os,
    f: (p, i) => /*#__PURE__*/React.createElement(Wiersz, {
      key: p.id,
      i: i,
      l: /*#__PURE__*/React.createElement(Znak, {
        p: p
      }),
      t: zn(p.name),
      d: F.miasto(p.address),
      onClick: e => otworz("pacjent", {
        id: p.id
      }, e),
      akcja: /*#__PURE__*/React.createElement(Dzwon, {
        tel: p.phone,
        kto: p.name
      })
    })
  }), /*#__PURE__*/React.createElement(G, {
    t: "Wypo\u017Cyczenia",
    l: w.wyp,
    f: (r, i) => /*#__PURE__*/React.createElement(Wiersz, {
      key: r.id,
      i: i,
      l: /*#__PURE__*/React.createElement(Znak, {
        r: r,
        tlo: "t"
      }),
      t: zn(L.kod(s, r)),
      d: r.patientName + ", " + (r.status === "zakończone" ? "zakończone " + F.dm(L.koniec(r)) : wierszWyp(s, r).pd),
      onClick: e => otworz("wypozyczenie", {
        id: r.id
      }, e)
    })
  }), /*#__PURE__*/React.createElement(G, {
    t: "Sprz\u0119t",
    l: w.szt,
    f: (m, i) => /*#__PURE__*/React.createElement(Wiersz, {
      key: m.id,
      i: i,
      l: /*#__PURE__*/React.createElement(Rysu, {
        k: L.rodz(m.type),
        stan: L.stan(s, m).stan,
        tlo: "t"
      }),
      t: zn(SP[L.rodz(m.type)].n + " " + m.code),
      d: m.type,
      onClick: e => otworz("sztuka", {
        id: m.id
      }, e)
    })
  }), /*#__PURE__*/React.createElement(G, {
    t: "Kalendarz",
    l: w.kal,
    f: (x, i) => /*#__PURE__*/React.createElement(Wiersz, {
      key: x.k,
      i: i,
      l: /*#__PURE__*/React.createElement("span", {
        className: "ikc"
      }, /*#__PURE__*/React.createElement(Ik, {
        n: "kal"
      })),
      t: zn(x.kto),
      d: [x.op, F.dz(x.d), x.t].filter(Boolean).join(", "),
      onClick: e => otworzWpis(x, otworz, e)
    })
  }), /*#__PURE__*/React.createElement(G, {
    t: "Wizyty i wpisy",
    l: w.wn,
    f: (x, i) => /*#__PURE__*/React.createElement(Wiersz, {
      key: x.k,
      i: i,
      l: /*#__PURE__*/React.createElement("span", {
        className: "ikc"
      }, /*#__PURE__*/React.createElement(Ik, {
        n: "kal"
      })),
      t: zn(x.kto),
      d: /*#__PURE__*/React.createElement(React.Fragment, null, F.dm(x.d), x.t ? ", " + x.t : "", x.op ? /*#__PURE__*/React.createElement(React.Fragment, null, ", ", zn(x.op)) : null),
      onClick: e => otworzWpis(x, otworz, e)
    })
  })));
}
function ODodaj({
  o
}) {
  const {
      zamien
    } = useA(),
    k = [["nowe", {
      k: "cpm"
    }, "Szyna", "cpm"], ["nowe", {
      k: "wozek"
    }, "Wózek", "wozek"], ["nowe", {
      k: "balkonik"
    }, "Balkonik", "balkonik"], ["nowe", {
      k: "ambonka"
    }, "Ambonka", "ambonka"], ["nowaWizyta", {
      data: o.p.data
    }, "Wizyta", 0, "kal"], ["wydarzenie", {
      data: o.p.data
    }, "Wpis", 0, "pioro"], ["osoba", {}, "Osoba", 0, "ludzie"], ["koszty", {
      nowy: true
    }, "Koszt", 0, "paliwo"], ["zrobic", {}, "Zadanie", 0, "ok"]];
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: null,
    kl: "dod"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "dod-z",
    onClick: () => zamien("zdanie", {})
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "pioro"
  }), /*#__PURE__*/React.createElement("span", null, "szyna Adam Dudek od poniedzia\u0142ku\u2026")), /*#__PURE__*/React.createElement("div", {
    className: "trzy-s"
  }, k.map(([t, p, n, r, ik], i) => /*#__PURE__*/React.createElement("button", {
    key: n,
    type: "button",
    className: "kaf",
    style: {
      "--i": i
    },
    onClick: () => zamien(t, p)
  }, r ? /*#__PURE__*/React.createElement(Rysu, {
    k: r,
    tlo: "p2"
  }) : /*#__PURE__*/React.createElement("span", {
    className: "kaf-ik"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: ik
  })), /*#__PURE__*/React.createElement("b", null, n)))));
}
const OKNA = {
  pytanie: Pytanie,
  zalegle: OZalegle,
  rozlicz: ORozlicz,
  zrobic: OZrobic,
  wolne: OWolne,
  wypozyczenie: OWyp,
  popraw: OPopraw,
  wplata: OWplata,
  przedluz: OPrzedluz,
  przedlPopraw: OPrzedlPopraw,
  historia: OHistoria,
  promocja: OPromocja,
  modele: OModele,
  model: OModel,
  majKat: OMajKat,
  szynaU: OSzynaU,
  termin: OTermin,
  zwrot: OZwrot,
  sms: OSms,
  nowe: ONowe,
  zdanie: OZdanie,
  pacjent: OPacjent,
  osoba: OOsoba,
  powizycie: OPoWizycie,
  wizytaK: OWizyta,
  nowaWizyta: ONowaWizyta,
  wydarzenie: OWydarzenie,
  nfz: ONfz,
  sztuka: OSztuka,
  nowaSztuka: ONowaSztuka,
  wplywy: OWplywy,
  koszty: OKoszty,
  statystyki: OStat,
  zamkniecie: OZam,
  majatek: OMajatek,
  szukaj: OSzukaj,
  dodaj: ODodaj,
  okres: OOkres,
  wplataPopraw: OWplataPopraw,
  serwisPopraw: OSerwis,
  sztukaPopraw: OSztukaPopraw,
  wycofaj: OWycofaj,
  kosztPopraw: OKosztPopraw,
  stale: OStale,
  staly: OStaly,
  kategorie: OKategorie,
  kategoria: OKategoria,
  stany: OStany,
  kontrola: OKontrola,
  nfzKwota: ONfzKwota,
  miasta: OMiasta,
  link: OLink
};
const ZAKL = [["pulpit", "Pulpit", "kal"], ["pacjenci", "Pacjenci", "ludzie"], ["sprzet", "Sprzęt", "szyna"], ["wozki", "Wózki", "wozek"], ["finanse", "Finanse", "wykres"], ["magazyn", "Magazyn", "pudlo"], ["ustawienia", "Ustawienia", "suwaki"]];

/* start: szyna pracuje, aż się wczyta, i zamienia się w kalendarz */
function Start() {
  const {
      setPok,
      komp,
      laduje
    } = useA(),
    ref = useRef(null),
    [f, setF] = useState(0),
    [min, setMin] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMin(true), KOPIA ? 900 : 1500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!min || laduje) return;
    setF(1);
    const t2 = setTimeout(() => setF(2), 60),
      t3 = setTimeout(() => setPok(p => ({
        ...p,
        start: false
      })), 950);
    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [min, laduje]);
  return /*#__PURE__*/React.createElement("div", {
    className: cx("start", f > 0 && "start-k"),
    ref: ref,
    "aria-label": "Wczytywanie"
  }, /*#__PURE__*/React.createElement("div", {
    className: "st-r"
  }, /*#__PURE__*/React.createElement(Rysu, {
    k: "cpm",
    tlo: "t",
    zywy: true
  })), /*#__PURE__*/React.createElement("i", {
    className: "st-p"
  }, /*#__PURE__*/React.createElement("i", null)), /*#__PURE__*/React.createElement("div", {
    className: "st-s"
  }, Array.from({
    length: 14
  }, (_, i) => /*#__PURE__*/React.createElement("i", {
    key: i,
    style: {
      "--x": i % 7 - 3,
      "--y": Math.floor(i / 7),
      "--i": i
    }
  }))));
}
/* ekran telefonu z ikoną: dotknięcie uruchamia apkę */
function EkranIkon() {
  const {
      pok,
      setPok
    } = useA(),
    p = n => Array.from({
      length: n
    }, (_, i) => /*#__PURE__*/React.createElement("i", {
      key: n + "-" + i
    }));
  return /*#__PURE__*/React.createElement("div", {
    className: "pow eki"
  }, /*#__PURE__*/React.createElement("div", null, p(9), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setPok({
      ...pok,
      ikona: false,
      start: !spokoj()
    })
  }, /*#__PURE__*/React.createElement("span", {
    className: "ap"
  }, /*#__PURE__*/React.createElement(Logo, null)), /*#__PURE__*/React.createElement("small", null, "ZubrzyckiFizjo")), p(6)));
}
/* logowanie: półka ze sprzętem. W projekcie pola są tylko na pokaz, nic się w nie nie wpisuje */
function Login() {
  const {
    setPok,
    pok
  } = useA();
  return /*#__PURE__*/React.createElement("div", {
    className: "login"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lo-p"
  }, RODZAJE.map(k => /*#__PURE__*/React.createElement(Rysu, {
    key: k,
    k: k,
    tlo: "t"
  }))), /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      setPok({
        ...pok,
        login: false,
        start: !spokoj()
      });
    }
  }, /*#__PURE__*/React.createElement("h1", null, /*#__PURE__*/React.createElement(Logo, null), "ZubrzyckiFizjo"), /*#__PURE__*/React.createElement("input", {
    readOnly: true,
    value: "patryk@example.com",
    "aria-label": "E-mail",
    className: "wpis"
  }), /*#__PURE__*/React.createElement("input", {
    readOnly: true,
    value: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022",
    "aria-label": "Has\u0142o",
    className: "wpis"
  }), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn"
  }, /*#__PURE__*/React.createElement("span", null, "Zaloguj"))));
}
function Powiad() {
  const {
      s,
      setPok,
      pok,
      setTab
    } = useA(),
    o = objazd(L.dzien(s, T, "Firma"), L.skad(s, T), s),
    n = o ? o.p.length : 0,
    p1 = o && o.p.find(x => x.t),
    zam = () => setPok({
      ...pok,
      powiad: false
    });
  return /*#__PURE__*/React.createElement("div", {
    className: "pow",
    onClick: zam
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "klodka"
  }), /*#__PURE__*/React.createElement("b", null, "14:30"), /*#__PURE__*/React.createElement("p", null, F.pelna(T)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "pow-k",
    onClick: e => {
      e.stopPropagation();
      zam();
      setTab("pulpit");
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "ap"
  }, /*#__PURE__*/React.createElement(Logo, null)), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, n ? "Dziś " + n + " " + odm(n, "dojazd", "dojazdy", "dojazdów") : "Dziś nic nie masz"), /*#__PURE__*/React.createElement("small", null, o && o.wyj ? "wyjdź o " + o.wyj + ", pierwszy o " + p1.t : "wolne popołudnie")), /*#__PURE__*/React.createElement("small", null, "teraz")));
}

/* gdy coś się wywróci, znika tylko ten ekran albo okno, a nie cała apka */
class Zapora extends React.Component {
  constructor(p) {
    super(p);
    this.state = {
      e: null
    };
  }
  static getDerivedStateFromError(e) {
    return {
      e
    };
  }
  componentDidCatch(e) {
    zapamBlad(e, "ekran");
  }
  render() {
    return this.state.e ? /*#__PURE__*/React.createElement(ZapBlad, {
      o: this.props.o
    }) : this.props.children;
  }
}
function ZapBlad({
  o
}) {
  const {
      setUwO,
      zamknij
    } = useA(),
    t = /*#__PURE__*/React.createElement(Pusto, {
      t: o ? "To okno się nie otworzyło" : "Ten ekran się nie otworzył",
      b: "Dodaj uwag\u0119",
      fn: () => {
        o && zamknij(o.id);
        setUwO({
          co: "pisz"
        });
      }
    });
  return o ? /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Co\u015B posz\u0142o nie tak"
  }, t) : t;
}
function Apka() {
  const a = useA(),
    {
      s,
      tab,
      setTab,
      okna,
      otworz,
      zamknij,
      dym,
      komp,
      q,
      u,
      pok,
      uwO,
      setUwO,
      ekran,
      laduje
    } = a,
    root = useRef(null),
    kal = useKal(),
    [wj, setWj] = useState(0);
  useLayoutEffect(() => {
    uchwyt.root = root.current;
  }, []);
  uchwyt.kal = kal;
  /* za apką na telefonie ten sam kolor, żeby przy górnym pasku nie było obcego tła */
  useLayoutEffect(() => {
    const sama = root.current.closest(".sama");
    document.body.style.background = sama ? q.t : "";
  }, [q.t]);
  useEffect(() => {
    const h = e => {
      if (e.key !== "Escape") return;
      if (uwO) {
        e.preventDefault();
        setUwO(null);
      } else if (okna.some(o => !o.zam)) {
        e.preventDefault();
        zamknij();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });
  const zn = useMemo(() => {
    const lp = f => {
      try {
        return f();
      } catch (e) {
        zapamBlad(e, "liczby w menu");
        return 0;
      }
    };
    return {
      pulpit: lp(() => L.zrobicP(s).length),
      sprzet: lp(() => L.aktywne(s).filter(r => !r.reserved && (!r.renewable || r.plannedReturn) && L.odbior(r) === T).length),
      finanse: lp(() => L.zalegle(s).filter(z => z.po).length),
      magazyn: lp(() => L.wszUwagi(s).length)
    };
  }, [s]);
  const NAZ = {
      pulpit: "do zrobienia",
      sprzet: "wraca dziś",
      finanse: "po terminie",
      magazyn: "uwagi"
    },
    i = ZAKL.findIndex(z => z[0] === tab),
    akt = okna.some(o => !o.zam);
  const zm = t => {
      if (t === "pulpit" && tab === "pulpit") kal.set({
        rozw: false,
        sk: "miesiac",
        sel: T,
        ym: YM
      });
      if (t !== tab) {
        setTab(t);
        setWj(wj + 1);
      }
    },
    dodaj = e => otworz("dodaj", {
      data: tab === "pulpit" && !komp && kal.sel >= T || kal.sk === "dzien" && (komp || kal.rozw) ? kal.sel : undefined
    }, e);
  const styl = {};
  Object.keys(q).forEach(k => {
    if (k !== "m") styl["--" + k] = q[k];
  });
  const ks = PR.ksztalt;
  Object.assign(styl, {
    "--f": ks.f + ",'DM Sans',system-ui,-apple-system,sans-serif",
    "--fw": ks.fw,
    "--r1": ks.r1 + "px",
    "--r2": ks.r2 + "px",
    "--r3": ks.r3 + "px",
    "--rt": ks.rt + "px",
    "--ru": PR.ruch.d + "ms",
    "--kro": PR.ruch.krok + "ms",
    "--e": PR.ruch.e,
    colorScheme: q.m === "c" ? "dark" : "light"
  });
  const E = {
      pacjenci: Pacjenci,
      sprzet: Sprzet,
      wozki: Wozki,
      finanse: Finanse,
      magazyn: Magazyn,
      ustawienia: Ustawienia
    }[tab],
    zKal = komp && ["pulpit", "pacjenci", "sprzet", "wozki"].includes(tab);
  return /*#__PURE__*/React.createElement("div", {
    className: cx("apka", komp ? "komp" : "tele", q.m === "c" ? "ciemna" : "jasna", u.demo && "demo"),
    style: styl
  }, /*#__PURE__*/React.createElement(GorPas, null), !pok.siec && !ekran && !laduje && /*#__PURE__*/React.createElement("div", {
    className: "p-siec"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "wifiz"
  }), /*#__PURE__*/React.createElement("span", null, "Brak internetu, sam podgl\u0105d")), /*#__PURE__*/React.createElement("div", {
    ref: root,
    className: "wnet",
    inert: uwO && uwO.co !== "wskaz" ? "" : undefined
  }, /*#__PURE__*/React.createElement("div", {
    className: "uklad",
    inert: akt || pok.login || pok.powiad || pok.ikona || ekran || laduje ? "" : undefined
  }, /*#__PURE__*/React.createElement("nav", {
    className: "menu",
    "aria-label": "Zak\u0142adki"
  }, /*#__PURE__*/React.createElement("i", {
    className: "menu-t",
    style: {
      "--p": i
    }
  }), ZAKL.map(([k, n, ik]) => /*#__PURE__*/React.createElement("button", {
    key: k,
    type: "button",
    "data-tab": k,
    "aria-current": k === tab ? "page" : undefined,
    className: k === tab ? "on" : "",
    onClick: () => zm(k)
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Ik, {
    n: ik
  }), zn[k] > 0 && /*#__PURE__*/React.createElement("em", {
    key: zn[k],
    "aria-label": zn[k] + " " + NAZ[k]
  }, zn[k])), /*#__PURE__*/React.createElement("small", null, n))), komp && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "menu-o"
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "ikp",
    "aria-label": "Szukaj",
    onClick: e => otworz("szukaj", {}, e)
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "lupa"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plus",
    "aria-label": "Dodaj",
    onClick: dodaj
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "plus"
  })))), /*#__PURE__*/React.createElement("main", {
    className: cx("tresc", zKal && "z-kal"),
    key: komp ? "k" : "t"
  }, zKal && /*#__PURE__*/React.createElement("section", {
    className: "lewa"
  }, /*#__PURE__*/React.createElement(Zapora, null, /*#__PURE__*/React.createElement(Kalendarz, {
    kal: kal
  }))), /*#__PURE__*/React.createElement("section", {
    className: "prawa",
    key: tab + wj
  }, /*#__PURE__*/React.createElement(Zapora, null, tab === "pulpit" ? /*#__PURE__*/React.createElement(Pulpit, {
    kal: kal
  }) : /*#__PURE__*/React.createElement(E, null)))), !komp && tab !== "ustawienia" && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plus",
    "aria-label": "Dodaj",
    onClick: dodaj
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "plus"
  }))), okna.map(o => /*#__PURE__*/React.createElement(Zapora, {
    key: o.id,
    o: o
  }, React.createElement(OKNA[o.typ], {
    o
  }))), dym && /*#__PURE__*/React.createElement("div", {
    key: dym.n,
    className: "dym",
    role: "status"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: dym.ik
  }), /*#__PURE__*/React.createElement("span", null, dym.t)), pok.powiad && /*#__PURE__*/React.createElement(Powiad, null), pok.ikona && /*#__PURE__*/React.createElement(EkranIkon, null), pok.login && /*#__PURE__*/React.createElement(Login, null), (pok.start || laduje) && !pok.login && !ekran && /*#__PURE__*/React.createElement(Start, null), ekran && /*#__PURE__*/React.createElement(KopEkran, null), uwO && uwO.co === "wskaz" && /*#__PURE__*/React.createElement(Wskaz, null)), /*#__PURE__*/React.createElement(Uwagi, null));
}

/* strona pokazowa: na komputerze cienki pasek poza apką, na telefonie sama apka */
function Pokaz() {
  const [w, setW] = useState(() => innerWidth),
    [tr, setTr] = useState(() => pam.get("tryb") || "komp"),
    [ot, setOt] = useState(false);
  useEffect(() => {
    const f = () => setW(innerWidth);
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  const szer = w >= 900,
    ramka = w >= 560,
    komp = szer && tr === "komp";
  return /*#__PURE__*/React.createElement(Prov, {
    komp: komp
  }, /*#__PURE__*/React.createElement(Pasek, {
    szer,
    ramka,
    tr: szer ? tr : "tele",
    setTr: x => {
      setTr(x);
      pam.set("tryb", x);
    },
    ot,
    setOt
  }));
}
function Pasek({
  szer,
  ramka,
  tr,
  setTr,
  ot,
  setOt
}) {
  if (!ramka) return /*#__PURE__*/React.createElement("div", {
    className: "scena sama"
  }, /*#__PURE__*/React.createElement(Apka, null));
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "pasek-g"
  }, /*#__PURE__*/React.createElement("b", null, PR.nazwa), szer && /*#__PURE__*/React.createElement("div", {
    className: "pg-s",
    role: "radiogroup",
    "aria-label": "Na czym ogl\u0105dasz"
  }, [["tele", "Telefon", "telefon"], ["komp", "Komputer", "ekran"]].map(([k, n, ik]) => /*#__PURE__*/React.createElement("button", {
    key: k,
    type: "button",
    role: "radio",
    "aria-checked": tr === k,
    className: tr === k ? "on" : "",
    onClick: () => setTr(k)
  }, /*#__PURE__*/React.createElement(Ik, {
    n: ik
  }), n))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "pg-p",
    "aria-expanded": ot,
    onClick: () => setOt(!ot)
  }, "Podgl\u0105d", /*#__PURE__*/React.createElement(Ik, {
    n: "dol"
  })), ot && /*#__PURE__*/React.createElement("div", {
    className: "pg-m"
  }, /*#__PURE__*/React.createElement(Podglad, {
    po: () => setOt(false)
  }))), /*#__PURE__*/React.createElement("div", {
    className: cx("scena", tr),
    onClick: () => ot && setOt(false)
  }, /*#__PURE__*/React.createElement(Apka, {
    key: tr
  })));
}
ReactDOM.createRoot(document.getElementById("root")).render(KOPIA ? /*#__PURE__*/React.createElement(Wejscie, null) : /*#__PURE__*/React.createElement(Pokaz, null));
