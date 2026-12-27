function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Pulpit w układzie obecnej apki: powitanie, szukanie, zadania, paski, kalendarz z dniem pod spodem i „Nadchodzące”.
   Pod spodem: Zaległe, Rozliczanie, Do zrobienia i Wolne. */
const WIDP = [["mies", "Miesiąc"], ["tydz", "Tydzień"], ["agenda", "Agenda"]];
function Zegar() {
  const [t, setT] = useState(teraz);
  useEffect(() => {
    const i = setInterval(() => setT(teraz()), 10000);
    return () => clearInterval(i);
  }, []);
  return /*#__PURE__*/React.createElement("time", {
    className: "pst-z"
  }, zGodz(Math.floor(t * 60) / 60));
}

/* zadania: rozwijane w miejscu, dopisuje się od razu nad listą */
function PZadania() {
  const {
      s,
      act,
      otworz
    } = useA(),
    zr = s.todos.filter(x => x.done).length,
    [ot, setOt] = useState(false),
    [t, setT] = useState(""),
    l = L.zrobicP(s),
    dodaj = e => {
      e.preventDefault();
      if (t.trim()) {
        act("zad", [t]);
        setT("");
      }
    };
  return /*#__PURE__*/React.createElement("section", {
    className: cx("pk", ot && "ot")
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "pk-g",
    "aria-expanded": ot,
    onClick: () => setOt(!ot)
  }, /*#__PURE__*/React.createElement("b", null, "Do zrobienia"), l.length > 0 ? /*#__PURE__*/React.createElement("em", null, l.length) : /*#__PURE__*/React.createElement("small", null, "wszystko zrobione"), /*#__PURE__*/React.createElement(Ik, {
    n: "dol"
  })), ot && /*#__PURE__*/React.createElement("div", {
    className: "pk-w"
  }, /*#__PURE__*/React.createElement("form", {
    className: "pasek",
    onSubmit: dodaj
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: t,
    set: setT,
    op: "Nowe zadanie",
    placeholder: "Nowe zadanie",
    enterKeyHint: "done"
  }), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "ikp gl",
    "aria-label": "Dodaj zadanie"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "plus"
  }))), /*#__PURE__*/React.createElement(ListaZad, {
    l: l
  }), zr > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    className: "lnk pk-x",
    onClick: e => otworz("zrobic", {}, e)
  }, "Zrobione, ", zr)));
}
function PPaski() {
  const {
      s,
      otworz,
      setTab
    } = useA(),
    u = L.wszUwagi(s).length,
    se = L.serwisP(s),
    z = L.zalegle(s),
    n = suma(z, x => x.poz.filter(p => p.po).length),
    po = suma(z, x => x.po);
  return /*#__PURE__*/React.createElement(React.Fragment, null, (u > 0 || se > 0) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "pk pk-s",
    onClick: () => setTab("magazyn")
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "klucz"
  }), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, "Sprz\u0119t"), /*#__PURE__*/React.createElement("small", null, [u && u + " " + odm(u, "uwaga", "uwagi", "uwag"), se && "serwis: " + se].filter(Boolean).join(", "))), /*#__PURE__*/React.createElement("i", null, "Magazyn"), /*#__PURE__*/React.createElement(Ik, {
    n: "p"
  })), z.length > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    className: cx("pk pk-z", !n && "spok"),
    onClick: e => otworz("zalegle", {}, e)
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "dzwonek"
  }), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, n ? "Zaległe opłaty" : "Do zapłaty"), /*#__PURE__*/React.createElement("small", null, n ? n + " po terminie" : "wszystko w terminie")), /*#__PURE__*/React.createElement("strong", null, F.zg(n ? po : suma(z, x => x.razem))), /*#__PURE__*/React.createElement(Ik, {
    n: "p"
  })));
}

/* jeden wpis dnia: godziny, kto, co, pełny adres, a po prawej pieniądze i stan */
function WpisD({
  x
}) {
  const {
      s,
      otworz
    } = useA(),
    r = x.r,
    v = x.v,
    adr = v ? (L.os(s, v.patientId) || {}).address : r && x.typ !== "oplata" ? L.adres(s, r) : x.e ? x.e.address : "",
    zak = r && r.status === "zakończone";
  const co = x.typ === "wizyta" ? Duza(x.op) : x.typ === "wyd" ? x.kr === "dz" ? "Zajęcia" + (x.op ? ", " + x.op : "") : x.op : Duza(x.op) + ", " + (r.equipment || "do ustalenia");
  const [kw, st, kl] = v ? [+v.price > 0 ? F.zg(+v.price) : "", v.status === "zakończona" ? "odbyta" : "zaplanowana", v.status === "zakończona" ? "dob" : ""] : !r ? ["", "", ""] : x.typ === "oplata" ? x.pod ? ["", "jeszcze nie dopisany", ""] : x.kw > 0 ? [F.zg(x.kw), x.d < T ? "po terminie" : "do zapłaty", x.d < T ? "zle" : ""] : ["", "opłacone", "dob"] : zak ? ["", x.typ === "odbior" ? "zwrócone" : "zakończone", "dob"] : (q => q > 0 ? [F.zg(q), "do zapłaty", x.typ === "odbior" ? "zle" : ""] : [r.renewable ? "" : F.zg(L.wplacone(r) + (r.transportPaid ? +r.transport || 0 : 0)), "opłacone", "dob"])(suma(L.pozycje(r), q => q.kw) + (x.typ === "dowoz" && r.renewable && !r.cycles.length ? +r.amount || 0 : 0));
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    className: cx("wpd", "k-" + x.kr, (x.zrob || x.pod) && "byl"),
    onClick: e => otworzWpis(x, otworz, e)
  }, /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("time", null, x.t ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("b", null, x.t), /*#__PURE__*/React.createElement("small", null, L.trwaDo(s, x))) : /*#__PURE__*/React.createElement("small", null, "ca\u0142y dzie\u0144")), /*#__PURE__*/React.createElement("span", {
    className: "wpd-t"
  }, /*#__PURE__*/React.createElement("b", null, x.kto), co && /*#__PURE__*/React.createElement("small", null, co), adr && /*#__PURE__*/React.createElement("small", {
    className: "wpd-a"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "pin"
  }), adr)), (kw || st) && /*#__PURE__*/React.createElement("span", {
    className: "wpd-p"
  }, kw && /*#__PURE__*/React.createElement("b", null, kw), /*#__PURE__*/React.createElement("small", {
    className: kl
  }, st)));
}
function PDzien({
  kal
}) {
  const {
      s,
      otworz,
      komp
    } = useA(),
    {
      sel,
      co,
      set
    } = kal,
    l = L.dzienP(s, sel, co),
    sw = swieto(sel),
    tr = objazd(L.dzien(s, sel, co), L.skad(s, sel), s);
  return /*#__PURE__*/React.createElement("section", {
    className: "pk pd",
    key: sel
  }, /*#__PURE__*/React.createElement("header", null, /*#__PURE__*/React.createElement("h2", null, Duza(F.pelna(sel)), sw && /*#__PURE__*/React.createElement("small", {
    className: "zle"
  }, sw)), tr && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk pd-m",
    onClick: () => set({
      rozw: !komp,
      sk: "dzien",
      prosto: true
    })
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "mapa"
  }), "Trasa")), l.length ? /*#__PURE__*/React.createElement("div", {
    className: "wpdl"
  }, l.map(x => /*#__PURE__*/React.createElement(WpisD, {
    key: x.k,
    x: x
  }))) : /*#__PURE__*/React.createElement("p", {
    className: "cicho pd-n"
  }, "Nic nie masz tego dnia"), /*#__PURE__*/React.createElement("div", {
    className: "trzy pd-d"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "k-w",
    onClick: e => otworz("nowaWizyta", {
      data: sel
    }, e)
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "plus"
  }), "Wizyta"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "k-s",
    onClick: e => otworz("nowe", {
      k: "cpm",
      start: sel
    }, e)
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "plus"
  }), "Sprz\u0119t"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "k-p",
    onClick: e => otworz("wydarzenie", {
      data: sel
    }, e)
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "plus"
  }), "Wpis")));
}

/* zachodzące na siebie wpisy stają obok siebie */
const pasy = l => {
  const o = [];
  let g = [],
    kon = -1;
  const kon1 = () => {
    const e = [];
    g.forEach(x => {
      let i = e.findIndex(y => y <= x.a);
      if (i < 0) {
        i = e.length;
        e.push(x.b);
      } else e[i] = x.b;
      x.i = i;
    });
    g.forEach(x => {
      x.n = e.length;
      o.push(x);
    });
    g = [];
  };
  l.sort((x, y) => x.a - y.a || y.b - x.b).forEach(x => {
    if (g.length && x.a >= kon) kon1();
    g.push(x);
    kon = Math.max(kon, x.b);
  });
  kon1();
  return o;
};
function PTydzien({
  dni,
  kal
}) {
  const {
      s,
      otworz
    } = useA(),
    W = 46,
    dane = dni.map(d => {
      const l = L.dzienP(s, d, kal.co);
      return {
        d,
        cd: l.filter(x => !x.t),
        g: pasy(l.filter(x => x.t).map(x => {
          const a = naGodz(x.t);
          return {
            x,
            a,
            b: Math.max(naGodz(L.trwaDo(s, x)), a + .4)
          };
        }))
      };
    });
  const h0 = Math.min(8, ...dane.flatMap(q => q.g.map(y => Math.floor(y.a)))),
    h1 = Math.max(20, ...dane.flatMap(q => q.g.map(y => Math.ceil(y.b)))),
    hs = Array.from({
      length: h1 - h0
    }, (_, i) => h0 + i),
    kol = {
      gridTemplateColumns: "26px repeat(" + dni.length + ",minmax(0,1fr))"
    };
  return /*#__PURE__*/React.createElement("div", {
    className: "pt"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pt-r",
    style: kol
  }, /*#__PURE__*/React.createElement("span", null), dni.map(d => /*#__PURE__*/React.createElement("button", {
    key: d,
    type: "button",
    className: cx("pt-d", d === kal.sel && "on", d === T && "dzi", dow(d) > 4 && "wk", swieto(d) && "sw"),
    onClick: () => kal.set({
      sel: d
    })
  }, /*#__PURE__*/React.createElement("small", null, DNI[dow(d)]), /*#__PURE__*/React.createElement("b", null, +d.slice(8))))), dane.some(q => q.cd.length) && /*#__PURE__*/React.createElement("div", {
    className: "pt-r pt-c",
    style: kol
  }, /*#__PURE__*/React.createElement("span", null), dane.map(q => /*#__PURE__*/React.createElement("div", {
    key: q.d
  }, q.cd.map(x => /*#__PURE__*/React.createElement("button", {
    key: x.k,
    type: "button",
    className: cx("pt-w", "k-" + x.kr, x.zrob && "byl"),
    onClick: e => otworzWpis(x, otworz, e)
  }, /*#__PURE__*/React.createElement("b", null, x.n)))))), /*#__PURE__*/React.createElement("div", {
    className: "pt-r pt-g",
    style: {
      ...kol,
      height: hs.length * W
    }
  }, /*#__PURE__*/React.createElement("div", null, hs.map((h, i) => /*#__PURE__*/React.createElement("small", {
    key: h,
    style: {
      top: i * W
    }
  }, h))), dane.map(q => /*#__PURE__*/React.createElement("div", {
    key: q.d,
    style: {
      backgroundSize: "100% " + W + "px"
    }
  }, q.d === T && teraz() > h0 && teraz() < h1 && /*#__PURE__*/React.createElement("i", {
    className: "pt-t",
    style: {
      top: (teraz() - h0) * W
    }
  }), q.g.map(y => /*#__PURE__*/React.createElement("button", {
    key: y.x.k,
    type: "button",
    className: cx("pt-w", "k-" + y.x.kr, y.x.zrob && "byl", y.b - y.a < .8 && "kr", y.n > 1 && "ob"),
    style: {
      top: (y.a - h0) * W,
      height: (y.b - y.a) * W - 2,
      left: y.i / y.n * 100 + "%",
      width: "calc(" + 100 / y.n + "% - 2px)"
    },
    onClick: e => otworzWpis(y.x, otworz, e)
  }, /*#__PURE__*/React.createElement("small", null, y.x.t), /*#__PURE__*/React.createElement("b", null, y.x.n)))))));
}
function PAgenda({
  od,
  kal
}) {
  const {
      s
    } = useA(),
    l = Array.from({
      length: 14
    }, (_, i) => dod(od, i)).map(d => ({
      d,
      w: L.dzienP(s, d, kal.co)
    })).filter(q => q.w.length || swieto(q.d));
  return /*#__PURE__*/React.createElement("div", {
    className: "pk pa"
  }, l.length ? l.map(q => /*#__PURE__*/React.createElement("section", {
    key: q.d
  }, /*#__PURE__*/React.createElement("h3", {
    className: cx(q.d === T && "dzi")
  }, Duza(F.pelna(q.d)), (q.d === T || q.d === dod(T, 1)) && /*#__PURE__*/React.createElement("em", null, F.dz(q.d)), swieto(q.d) && /*#__PURE__*/React.createElement("small", {
    className: "zle"
  }, swieto(q.d))), /*#__PURE__*/React.createElement("div", {
    className: "wpdl"
  }, q.w.map(x => /*#__PURE__*/React.createElement(WpisD, {
    key: x.k,
    x: x
  }))))) : /*#__PURE__*/React.createElement("p", {
    className: "cicho pd-n"
  }, "Nic nie masz w tych dniach"));
}
function PMiesiac({
  kal
}) {
  const {
      s
    } = useA(),
    {
      ym,
      sel,
      co,
      set
    } = kal,
    x0 = useRef(null),
    p0 = dod(ym + "-01", -dow(ym + "-01") - 7),
    n = Math.ceil((dow(ym + "-01") + dniW(ym)) / 7) + 2;
  const dni = useMemo(() => Array.from({
    length: n * 7
  }, (_, i) => {
    const d = dod(p0, i),
      l = L.dzienP(s, d, co),
      ile = (k, m) => l.filter(x => x.kr === k).slice(0, m);
    return {
      d,
      n: l.length,
      kr: ile("w", 2).concat(ile("s", 2), ile("p", 1), ile("dz", 1))
    };
  }), [s, p0, n, co]);
  return /*#__PURE__*/React.createElement("div", {
    className: "pk pm",
    onTouchStart: e => {
      x0.current = [e.touches[0].clientX, e.touches[0].clientY];
    },
    onTouchEnd: e => {
      const a = x0.current,
        b = e.changedTouches[0];
      x0.current = null;
      if (a && Math.abs(b.clientX - a[0]) > 60 && Math.abs(b.clientX - a[0]) > 1.6 * Math.abs(b.clientY - a[1])) kal.mies(b.clientX < a[0] ? 1 : -1);
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "pm-n"
  }, DNI.map((d, i) => /*#__PURE__*/React.createElement("span", {
    key: d,
    className: i > 4 ? "wk" : ""
  }, d))), /*#__PURE__*/React.createElement("div", {
    className: "pm-s"
  }, dni.map(q => /*#__PURE__*/React.createElement("button", {
    key: q.d,
    type: "button",
    "aria-label": F.pelna(q.d) + ", " + q.n + " " + odm(q.n, "wpis", "wpisy", "wpisów"),
    "aria-pressed": q.d === sel,
    className: cx("pm-d", q.d.slice(0, 7) !== ym && "obcy", dow(q.d) > 4 && "wk", swieto(q.d) && "sw", q.d === T && "dzi", q.d === sel && "on"),
    onClick: () => set({
      sel: q.d,
      ym
    })
  }, /*#__PURE__*/React.createElement("b", null, +q.d.slice(8)), /*#__PURE__*/React.createElement("span", null, q.kr.map(x => /*#__PURE__*/React.createElement("i", {
    key: x.k,
    className: "k-" + x.kr
  })))))), /*#__PURE__*/React.createElement("p", {
    className: "pm-l"
  }, co !== "Dzieci" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "k-w"
  }, /*#__PURE__*/React.createElement("i", null), "Wizyty"), /*#__PURE__*/React.createElement("span", {
    className: "k-s"
  }, /*#__PURE__*/React.createElement("i", null), "Sprz\u0119t"), /*#__PURE__*/React.createElement("span", {
    className: "k-p"
  }, /*#__PURE__*/React.createElement("i", null), "Wpisy")), co !== "Firma" && /*#__PURE__*/React.createElement("span", {
    className: "k-dz"
  }, /*#__PURE__*/React.createElement("i", null), "Dzieci")));
}
function PKalendarz({
  kal
}) {
  const {
      komp
    } = useA(),
    ref = useRef(null),
    [sz, setSz] = useState(360),
    [w, setW0] = useState(() => pam.get("widokP") || "mies"),
    [od, setOd] = useState(T),
    setW = x => {
      setW0(x);
      pam.set("widokP", x);
    };
  useLayoutEffect(() => {
    const e = ref.current,
      r = new ResizeObserver(() => setSz(e.clientWidth));
    r.observe(e);
    setSz(e.clientWidth);
    return () => r.disconnect();
  }, []);
  const mies = x => {
      const y = ymDod(kal.ym, x);
      kal.set({
        ym: y,
        sel: y === YM ? T : y + "-01"
      });
    },
    ile = w === "agenda" ? 14 : sz >= 560 ? 7 : 3,
    pon = ile === 7 ? dod(od, -dow(od)) : od,
    dni = Array.from({
      length: ile
    }, (_, i) => dod(pon, i)),
    idz = x => w === "mies" ? mies(x) : setOd(dod(od, x * ile));
  const dzis = () => {
      setOd(T);
      kal.set({
        sel: T,
        ym: YM
      });
    },
    tu = w === "mies" ? kal.ym === YM && kal.sel === T : od === T;
  return /*#__PURE__*/React.createElement("section", {
    className: "pkal",
    ref: ref
  }, /*#__PURE__*/React.createElement("header", null, /*#__PURE__*/React.createElement("h2", null, w === "mies" ? F.miesR(kal.ym) : zakres(dni[0], dni[dni.length - 1])), !tu && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: dzis
  }, "Dzi\u015B"), !komp && /*#__PURE__*/React.createElement(Ikp, {
    ik: "rozwin",
    op: "Kalendarz na ca\u0142y ekran",
    onClick: () => kal.set({
      rozw: true,
      sk: "miesiac",
      prosto: false
    })
  }), /*#__PURE__*/React.createElement(Ikp, {
    ik: "l",
    op: "Wcze\u015Bniej",
    onClick: () => idz(-1)
  }), /*#__PURE__*/React.createElement(Ikp, {
    ik: "p",
    op: "P\xF3\u017Aniej",
    onClick: () => idz(1)
  })), /*#__PURE__*/React.createElement(Seg, {
    v: w,
    set: setW,
    o: WIDP,
    op: "Widok kalendarza",
    kl: "seg-c"
  }), w === "mies" ? /*#__PURE__*/React.createElement(PMiesiac, {
    kal: {
      ...kal,
      mies
    }
  }) : w === "tydz" ? /*#__PURE__*/React.createElement(PTydzien, {
    dni: dni,
    kal: kal
  }) : /*#__PURE__*/React.createElement(PAgenda, {
    od: od,
    kal: kal
  }), w !== "agenda" && /*#__PURE__*/React.createElement(PDzien, {
    kal: kal
  }));
}

/* Nadchodzące: co, u kogo, kiedy i ile jeszcze do zapłaty */
function PNadch() {
  const {
      s,
      otworz
    } = useA(),
    q = L.nadchodzi(s),
    [wsz, setWsz] = useState(false),
    kon = wsz ? q.kon : q.kon.slice(0, 10);
  if (!q.rez.length && !q.uro.length && !q.kon.length && !q.wn.length) return null;
  const Za = ({
    d
  }) => {
    const n = roznica(T, d);
    return /*#__PURE__*/React.createElement("em", {
      className: cx("za", n < 0 ? "za-n" : n < 7 ? "za-b" : "za-o")
    }, n < 0 ? F.dni(-n) + " po" : F.za(d));
  };
  const W = ({
    x
  }) => /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    className: cx("nd", x.d && x.d < T && "nd-z"),
    onClick: e => otworz("wypozyczenie", {
      id: x.r.id
    }, e)
  }, /*#__PURE__*/React.createElement(Rysu, {
    k: L.rodz(x.r.equipment),
    stan: x.typ === "dowoz" ? "wolny" : "pacjent"
  }), /*#__PURE__*/React.createElement("span", {
    className: "nd-t"
  }, /*#__PURE__*/React.createElement("b", null, x.r.equipment || "Do ustalenia"), /*#__PURE__*/React.createElement("small", null, x.r.patientName), /*#__PURE__*/React.createElement("small", null, (x.typ === "dowoz" ? x.r.potw ? "do potwierdzenia" : "dowóz" : x.typ === "odbior" ? "odbiór" : x.typ === "cykl" ? "koniec miesiąca" : "koniec") + (x.d ? ", " + DNI[dow(x.d)] + " " + F.dm(x.d) : ""))), /*#__PURE__*/React.createElement("span", {
    className: "nd-p"
  }, x.d ? /*#__PURE__*/React.createElement(Za, {
    d: x.d
  }) : /*#__PURE__*/React.createElement("em", {
    className: "za za-b"
  }, "czeka"), x.typ !== "dowoz" && (x.kw > 0 ? /*#__PURE__*/React.createElement("b", {
    className: "zle"
  }, F.zg(x.kw)) : /*#__PURE__*/React.createElement("small", {
    className: "dob"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "ok"
  }), "op\u0142acone"))));
  const Z = ({
    x
  }) => /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    className: "nd",
    onClick: e => x.os ? otworz("pacjent", {
      id: x.os.id
    }, e) : otworz("nfz", {
      id: x.nfz.id
    }, e)
  }, /*#__PURE__*/React.createElement("span", {
    className: "ikc"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: x.ik
  })), /*#__PURE__*/React.createElement("span", {
    className: "nd-t"
  }, /*#__PURE__*/React.createElement("b", null, x.t), /*#__PURE__*/React.createElement("small", null, x.d)), /*#__PURE__*/React.createElement(Ik, {
    n: "p"
  }));
  return /*#__PURE__*/React.createElement("section", {
    className: "pn"
  }, /*#__PURE__*/React.createElement("h2", null, "Nadchodz\u0105ce"), q.rez.map(x => /*#__PURE__*/React.createElement(W, {
    key: x.k,
    x: x
  })), q.uro.map(x => /*#__PURE__*/React.createElement(Z, {
    key: x.k,
    x: x
  })), kon.map(x => /*#__PURE__*/React.createElement(W, {
    key: x.k,
    x: x
  })), q.kon.length > 10 && !wsz && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    onClick: () => setWsz(true)
  }, "Poka\u017C wszystkie, ", q.kon.length), q.wn.map(x => /*#__PURE__*/React.createElement(Z, {
    key: x.k,
    x: x
  })));
}
function Pulpit({
  kal
}) {
  const {
      komp,
      otworz
    } = useA(),
    firma = kal.co !== "Dzieci";
  if (kal.rozw && !komp) return /*#__PURE__*/React.createElement("div", {
    className: "pul rozw"
  }, /*#__PURE__*/React.createElement(Kalendarz, {
    kal: kal,
    wroc: () => kal.set({
      rozw: false,
      sk: "miesiac",
      prosto: false
    })
  }));
  return /*#__PURE__*/React.createElement("div", {
    className: "pst"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pst-w"
  }, !komp && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("header", {
    className: "pst-g"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("small", null, Duza(F.pelna(T))), /*#__PURE__*/React.createElement("h1", null, "Cze\u015B\u0107, Patryk")), /*#__PURE__*/React.createElement(Zegar, null)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "pst-s",
    onClick: e => otworz("szukaj", {}, e)
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "lupa"
  }), /*#__PURE__*/React.createElement("span", null, "Szukaj wizyt, sprz\u0119tu, pacjent\xF3w")), /*#__PURE__*/React.createElement(Seg, {
    v: kal.co,
    set: x => kal.set({
      co: x
    }),
    o: ["Firma", "Dzieci", "Razem"],
    op: "Co pokaza\u0107",
    kl: "seg-f"
  })), firma && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PZadania, null), /*#__PURE__*/React.createElement(PPaski, null)), komp ? kal.sk !== "dzien" && /*#__PURE__*/React.createElement(PDzien, {
    kal: kal
  }) : /*#__PURE__*/React.createElement(PKalendarz, {
    kal: kal
  }), firma && /*#__PURE__*/React.createElement(PNadch, null)));
}

/* Zaległe: kto, za co, ile; przy osobie Zadzwoń, SMS, Wpłacone */
const osZ = (s, z) => L.os(s, z.pid) || {
  name: z.kto,
  phone: z.r ? z.r.phone : ""
};
function OZalegle({
  o
}) {
  const {
      s,
      otworz
    } = useA(),
    l = L.zalegle(s),
    [ot, setOt] = useState(l[0] && l[0].k),
    po = suma(l, x => x.po);
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: "Zaleg\u0142e",
    stopka: l.length > 1 && /*#__PURE__*/React.createElement(Btn, {
      onClick: e => otworz("rozlicz", {}, e)
    }, "Rozlicz po kolei")
  }, l.length ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "wielka"
  }, /*#__PURE__*/React.createElement("b", null, F.zg(suma(l, x => x.razem))), po > 0 && /*#__PURE__*/React.createElement("small", {
    className: "zle"
  }, F.zg(po), " po terminie")), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, l.map((z, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: z.k
  }, (i === 0 || !z.po !== !l[i - 1].po) && /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, z.po ? "Po terminie" : "Jeszcze w terminie"), /*#__PURE__*/React.createElement("div", {
    "data-od": "",
    className: cx("zal", z.po > 0 && "zal-z", ot === z.k && "ot"),
    style: {
      "--i": i
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "zal-g",
    "aria-expanded": ot === z.k,
    onClick: () => setOt(ot === z.k ? "" : z.k)
  }, z.r ? /*#__PURE__*/React.createElement(Rysu, {
    k: L.rodz(z.r.equipment),
    stan: "pacjent",
    tlo: "p2"
  }) : /*#__PURE__*/React.createElement("span", {
    className: "ini"
  }, F.ini(z.kto)), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, z.kto), /*#__PURE__*/React.createElement("small", null, L.zaCo(s, z)), /*#__PURE__*/React.createElement("small", {
    className: z.po ? "zle" : ""
  }, z.po ? F.po(z.termin) : z.v ? "do zapłaty" : "koniec " + F.dz(z.termin))), /*#__PURE__*/React.createElement("em", null, F.zg(z.razem))), ot === z.k && /*#__PURE__*/React.createElement("div", {
    className: "trzy"
  }, /*#__PURE__*/React.createElement("a", {
    className: cx("btn dr", !osZ(s, z).phone && "wyl"),
    href: osZ(s, z).phone ? "tel:" + osZ(s, z).phone.replace(/\s/g, "") : undefined
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "tel"
  }), /*#__PURE__*/React.createElement("span", null, "Zadzwo\u0144")), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    ik: "sms",
    onClick: e => otworz("sms", {
      z,
      rodz: "zaplata"
    }, e)
  }, "SMS"), /*#__PURE__*/React.createElement(Btn, {
    ik: "ok",
    onClick: e => otworz("wplata", {
      k: z.k
    }, e)
  }, "Wp\u0142acone"))))))) : /*#__PURE__*/React.createElement(Koniec, null));
}
const Koniec = ({
  n
}) => /*#__PURE__*/React.createElement("div", {
  className: "koniec"
}, /*#__PURE__*/React.createElement(Rysu, {
  k: "cpm",
  zywy: true
}), /*#__PURE__*/React.createElement("h3", null, "Nikt Ci nie wisi"), n > 0 && /*#__PURE__*/React.createElement("p", null, "Wp\u0142yn\u0119\u0142o ", F.zl(n)));

/* Rozliczanie po kolei: jedna karta naraz */
function ORozlicz({
  o
}) {
  const {
      s,
      act,
      zamknij
    } = useA(),
    [kol] = useState(() => L.zalegle(s)),
    [i, setI] = useState(0),
    [ile, setIle] = useState(0),
    [dok, setDok] = useState("Paragon"),
    [jak, setJak] = useState(JAK0),
    ref = useRef(null),
    x0 = useRef(null),
    z = kol[i];
  const leci = useRef(false);
  const dalej = zapl => {
    if (leci.current) return;
    leci.current = true;
    const e = ref.current,
      n = () => {
        leci.current = false;
        if (zapl) {
          act("wplata", [z, z.poz, {
            jak,
            dok
          }]);
          setIle(ile + z.razem);
        }
        setI(i + 1);
      };
    if (!e || spokoj()) {
      n();
      return;
    }
    const a = e.animate([{
      transform: e.style.transform || "none",
      opacity: 1
    }, {
      transform: `translate(${zapl ? 120 : -120}%,-6%) rotate(${zapl ? 9 : -9}deg)`,
      opacity: 0
    }], {
      duration: 300,
      easing: PR.ruch.e,
      fill: "forwards"
    });
    a.onfinish = () => {
      a.cancel();
      e.style.transform = "";
      n();
    };
  };
  const zost = kol.slice(i),
    g = {
      onPointerDown: e => {
        if (e.target.closest("button,.rys")) return;
        x0.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove: e => {
        if (x0.current !== null) {
          const d = e.clientX - x0.current;
          ref.current.style.transform = `translateX(${d}px) rotate(${d / 30}deg)`;
        }
      },
      onPointerUp: e => {
        if (x0.current === null) return;
        const d = e.clientX - x0.current;
        x0.current = null;
        if (Math.abs(d) > 90) dalej(d > 0);else ref.current.style.transform = "";
      },
      onPointerCancel: () => {
        x0.current = null;
        ref.current.style.transform = "";
      }
    };
  const zal = L.zalegle(s);
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Do rozliczenia",
    prawo: /*#__PURE__*/React.createElement("span", {
      className: "ok-l"
    }, z ? i + 1 + " z " + kol.length : ""),
    stopka: z ? /*#__PURE__*/React.createElement("div", {
      className: "dwa"
    }, /*#__PURE__*/React.createElement(Btn, {
      dr: true,
      onClick: () => dalej(false)
    }, "Jeszcze nie"), /*#__PURE__*/React.createElement(Btn, {
      onClick: () => dalej(true)
    }, "Zap\u0142acone")) : /*#__PURE__*/React.createElement(Btn, {
      onClick: () => zamknij(o.id)
    }, "Gotowe")
  }, /*#__PURE__*/React.createElement("div", {
    className: "wielka"
  }, /*#__PURE__*/React.createElement("b", null, F.zl(ile)), /*#__PURE__*/React.createElement("small", null, "wp\u0142yn\u0119\u0142o teraz")), /*#__PURE__*/React.createElement("div", {
    className: "kroki"
  }, kol.map((_, j) => /*#__PURE__*/React.createElement("i", {
    key: j,
    className: j < i ? "on" : ""
  }))), z ? /*#__PURE__*/React.createElement("div", {
    className: "stos"
  }, zost.length > 2 && /*#__PURE__*/React.createElement("i", null), zost.length > 1 && /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("article", _extends({
    ref: ref,
    key: z.k,
    className: cx("kart", z.po && "kart-z")
  }, g), z.r ? /*#__PURE__*/React.createElement(Rysu, {
    k: L.rodz(z.r.equipment),
    stan: "wolny"
  }) : /*#__PURE__*/React.createElement("span", {
    className: "ini"
  }, F.ini(z.kto)), /*#__PURE__*/React.createElement("h3", null, z.kto), /*#__PURE__*/React.createElement("p", null, L.zaCo(s, z)), /*#__PURE__*/React.createElement("strong", null, F.zg(z.razem)), /*#__PURE__*/React.createElement("p", {
    className: z.po ? "zle" : ""
  }, z.po ? F.po(z.termin) : "termin " + F.dz(z.termin)), /*#__PURE__*/React.createElement(JakZ, {
    v: jak,
    set: setJak
  }), /*#__PURE__*/React.createElement(Seg, {
    v: dok,
    set: setDok,
    o: DOKW,
    op: "Paragon, faktura albo nic"
  }))) : zal.length ? /*#__PURE__*/React.createElement("div", {
    className: "koniec"
  }, /*#__PURE__*/React.createElement(Rysu, {
    k: "cpm"
  }), /*#__PURE__*/React.createElement("h3", null, "Zosta\u0142o ", F.zg(suma(zal, x => x.razem))), /*#__PURE__*/React.createElement("p", null, zal.map(x => x.kto).join(", "))) : /*#__PURE__*/React.createElement(Koniec, {
    n: ile
  }));
}

/* wiersze zadań: te same w oknie „Do zrobienia” i na Pulpicie */
function ListaZad({
  l
}) {
  const {
      s,
      act,
      otworz
    } = useA(),
    [zn, setZn] = useState([]),
    [ed, setEd] = useState(null);
  const zapE = () => {
    if (!ed) return;
    const x = s.todos.find(q => q.id === ed.id);
    if (x && ed.t.trim() && ed.t.trim() !== x.text) act("zadTxt", [ed.id, ed.t], "Zapisane");
    setEd(null);
  };
  const zrob = (x, e) => {
    if (x.serwis) {
      otworz("sztuka", {
        id: x.serwis.id,
        zak: "Serwis"
      }, e);
      return;
    }
    if (x.zam) {
      otworz("zamkniecie", {
        ym: x.zam
      }, e);
      return;
    }
    if (x.potw || x.mies) {
      otworz("wypozyczenie", {
        id: x.r.id
      }, e);
      return;
    }
    setZn(z => z.concat(x.k));
    setTimeout(() => {
      if (x.zad) act("zadOk", [x.zad.id]);else if (x.uwaga) act("uwagaOk", [x.m.type, x.uwaga.id], "Uwaga załatwiona");else act("odhacz", [x.k]);
      setZn(z => z.filter(k => k !== x.k));
    }, spokoj() ? 0 : 420);
  };
  const otw = (x, e) => x.r ? otworz("wypozyczenie", {
    id: x.r.id
  }, e) : x.m ? x.m.id && otworz("sztuka", {
    id: x.m.id,
    zak: "Serwis"
  }, e) : x.serwis ? otworz("sztuka", {
    id: x.serwis.id,
    zak: "Serwis"
  }, e) : x.os ? otworz("pacjent", {
    id: x.os.id
  }, e) : x.nfz ? otworz("nfz", {
    id: x.nfz.id
  }, e) : x.zam ? otworz("zamkniecie", {
    ym: x.zam
  }, e) : null;
  return /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, l.map((x, i) => /*#__PURE__*/React.createElement("div", {
    key: x.k,
    "data-od": "",
    className: cx("zro", zn.includes(x.k) && "zrobione"),
    style: {
      "--i": Math.min(i, 12)
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "kolko",
    "aria-label": "Zrobione: " + x.t,
    onClick: e => zrob(x, e)
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "ok"
  })), x.zad && ed && ed.id === x.zad.id ? /*#__PURE__*/React.createElement("form", {
    className: "zro-e",
    onSubmit: e => {
      e.preventDefault();
      zapE();
    }
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: ed.t,
    set: q => setEd({
      ...ed,
      t: q
    }),
    op: "Tre\u015B\u0107 zadania",
    autoFocus: true,
    enterKeyHint: "done",
    onBlur: zapE
  })) : React.createElement(x.m && !x.m.id ? "div" : "button", {
    className: "zro-t",
    ...(x.m && !x.m.id ? {} : {
      type: "button",
      onClick: e => x.zad ? setEd({
        id: x.zad.id,
        t: x.zad.text
      }) : otw(x, e)
    })
  }, /*#__PURE__*/React.createElement("b", null, x.t), x.d && /*#__PURE__*/React.createElement("small", {
    className: x.po ? "zle" : ""
  }, x.d)), x.tel ? /*#__PURE__*/React.createElement(Dzwon, {
    tel: x.tel,
    kto: x.r.patientName
  }) : x.ik ? /*#__PURE__*/React.createElement("span", {
    className: "ikc"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: x.ik
  })) : /*#__PURE__*/React.createElement(Ikp, {
    ik: "kosz",
    op: "Usuń: " + x.t,
    className: "cichy",
    onClick: () => act("zadUsun", [x.zad.id])
  }))));
}
/* Do zrobienia: jedna lista na wszystko */
function OZrobic({
  o
}) {
  const {
      s,
      act,
      pytaj
    } = useA(),
    l = L.zrobic(s),
    zro = s.todos.filter(x => x.done).reverse(),
    [t, setT] = useState(""),
    [pz, setPz] = useState(false);
  const dod1 = e => {
    e.preventDefault();
    if (t.trim()) {
      act("zad", [t]);
      setT("");
    }
  };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Do zrobienia",
    stopka: /*#__PURE__*/React.createElement("form", {
      className: "pasek",
      onSubmit: dod1
    }, /*#__PURE__*/React.createElement(Wpis, {
      v: t,
      set: setT,
      op: "Nowe zadanie",
      placeholder: "Nowe zadanie",
      enterKeyHint: "done"
    }), /*#__PURE__*/React.createElement(Btn, {
      onClick: dod1
    }, "Dodaj"))
  }, l.length ? /*#__PURE__*/React.createElement(ListaZad, {
    l: l
  }) : /*#__PURE__*/React.createElement(Pusto, {
    t: "Wszystko zrobione",
    k: "ambonka"
  }), zro.length > 0 && (pz ? /*#__PURE__*/React.createElement("section", {
    className: "zro-s"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Zrobione"), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, zro.map((x, i) => /*#__PURE__*/React.createElement("div", {
    key: x.id,
    className: "zro zrobione",
    style: {
      "--i": Math.min(i, 12)
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "kolko",
    "aria-label": "Cofnij: " + x.text,
    onClick: () => act("zadOk", [x.id])
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "ok"
  })), /*#__PURE__*/React.createElement("span", {
    className: "zro-t"
  }, /*#__PURE__*/React.createElement("b", null, x.text))))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć zrobione?",
      op: zro.length + " " + odm(zro.length, "zadanie", "zadania", "zadań"),
      fn: () => act("zadCzysc", [], "Usunięte")
    })
  }, "Usu\u0144 zrobione")) : /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    onClick: () => setPz(true)
  }, "Zrobione, ", zro.length)));
}

/* Wolne: co stoi na półce, kiedy da się dowieźć i za ile; pod spodem gotowe zdanie na telefon */
function OWolne({
  o
}) {
  const {
      s,
      zamien
    } = useA(),
    [k, setK] = useState(o.p.k || (L.ileWolnych(s, "cpm") ? "cpm" : RODZAJE.find(x => L.ileWolnych(s, x)) || "cpm")),
    [m, setM] = useState("Gliwice"),
    w = L.kiedyWolne(s, k, 14),
    l = L.ileSztuk(s, k),
    wol = L.wolne(s, k).map(x => x.code).concat(L.bezNr(s, k).filter(x => x.wolne).map(x => nazT(x.typ) + " bez numeru" + (x.wolne > 1 ? ", " + x.wolne : "")));
  const mia = useMemo(() => {
    const c = {};
    s.rentals.forEach(r => {
      const q = L.miasto(s, r);
      if (q) c[q] = (c[q] || 0) + 1;
    });
    return Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 8);
  }, [s.rentals]);
  const ost = s.rentals.find(r => L.miasto(s, r) === m && +r.transport),
    sp = SP[k];
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: "Wolne",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: () => zamien("nowe", {
        k,
        start: w && w.d,
        sztuka: w && (w.m ? w.m.id : "t:" + w.typ),
        miasto: m,
        transport: ost && ost.transport
      })
    }, "Dodaj wypo\u017Cyczenie")
  }, /*#__PURE__*/React.createElement("div", {
    className: "cztery"
  }, RODZAJE.map(x => {
    const n = L.ileWolnych(s, x);
    return /*#__PURE__*/React.createElement("button", {
      key: x,
      type: "button",
      "aria-pressed": x === k,
      className: cx("kaf", x === k && "on"),
      onClick: () => setK(x)
    }, /*#__PURE__*/React.createElement(Rysu, {
      k: x,
      stan: n ? "wolny" : "pacjent",
      tlo: "p2"
    }), /*#__PURE__*/React.createElement("b", null, SP[x].n), /*#__PURE__*/React.createElement("small", null, n, " z ", L.ileSztuk(s, x)));
  })), wol.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "cicho"
  }, "Na p\xF3\u0142ce: ", wol.join(", ")), mia.length > 0 && /*#__PURE__*/React.createElement(Plki, {
    v: m,
    set: setM,
    o: mia,
    op: "Dok\u0105d"
  }), /*#__PURE__*/React.createElement("div", {
    className: "powiedz"
  }, /*#__PURE__*/React.createElement("small", null, "Powiedz tak"), !l ? /*#__PURE__*/React.createElement("p", null, "Nie masz jeszcze w Magazynie ani jednej sztuki.") : w ? /*#__PURE__*/React.createElement("p", null, "Tak, mam ", k === "cpm" || k === "ambonka" ? "wolną" : "wolny", " ", sp.b, ". Przywioz\u0119 ", k === "cpm" || k === "ambonka" ? "ją" : "go", " ", /*#__PURE__*/React.createElement("b", null, WDNI[dow(w.d)], ", ", F.dm(w.d)), ", po pi\u0119tnastej. ", k === "cpm" ? /*#__PURE__*/React.createElement(React.Fragment, null, "Dwa tygodnie kosztuj\u0105 ", /*#__PURE__*/React.createElement("b", null, F.zl(450)), ", ka\u017Cdy nast\u0119pny tydzie\u0144 ", /*#__PURE__*/React.createElement("b", null, F.zl(200)), ".") : /*#__PURE__*/React.createElement(React.Fragment, null, "Miesi\u0105c kosztuje ", /*#__PURE__*/React.createElement("b", null, F.zl(CENA[k])), "."), " Dow\xF3z, ", m, ": ", /*#__PURE__*/React.createElement("b", null, F.zl(ost ? ost.transport : 60)), ". Kaucji nie bior\u0119.") : /*#__PURE__*/React.createElement("p", null, "Teraz nie mam wolnej sztuki. Oddzwoni\u0119, gdy co\u015B wr\xF3ci.")));
}
