/* Finanse: Firma i Dom na jednym przełączniku, do tego koszty, statystyki, zamknięcie miesiąca i majątek. */
const KATF = {
  szyny: ["Szyny", "szyna", "b"],
  wizyty: ["Wizyty", "ludzie", "kw"],
  miesiac: ["Co miesiąc", "przedl", "s4"],
  nfz: ["Wózki NFZ", "wozek", "s3"],
  inne: ["Inne", "paragon", "x2"]
};
const IKK = x => /Paliwo/.test(x.subcat) ? "paliwo" : /Marketing|Reklama/.test(x.subcat) ? "mega" : /Serwis|Części/.test(x.subcat) ? "klucz" : /ZUS|Podatek|Księg/.test(x.subcat) ? "bank" : x.cat === "Dzieci" ? "ludzie" : x.cat === "Mieszkanie" ? "dom" : "paragon";
const procent = (a, b) => b ? (a >= b ? "+" : "−") + Math.abs(Math.round((a - b) / b * 100)) + "%" : "";
function Miesiac({
  ym,
  set,
  od,
  doo
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "mies-n"
  }, /*#__PURE__*/React.createElement(Ikp, {
    ik: "l",
    op: "Poprzedni miesi\u0105c",
    disabled: !!od && ym <= od,
    onClick: () => set(ymDod(ym, -1))
  }), /*#__PURE__*/React.createElement("b", null, F.miesR(ym)), /*#__PURE__*/React.createElement(Ikp, {
    ik: "p",
    op: "Nast\u0119pny miesi\u0105c",
    disabled: ym >= (doo || YM),
    onClick: () => set(ymDod(ym, 1))
  }));
}
/* słupki: 12 miesięcy, wybrany w kolorze i z kwotą */
function Slupki({
  d,
  v,
  set,
  op
}) {
  const mx = Math.max(1, ...d.map(x => Math.abs(x.v)));
  return /*#__PURE__*/React.createElement("div", {
    className: "slup",
    role: "group",
    "aria-label": op
  }, d.map((x, i) => /*#__PURE__*/React.createElement("button", {
    key: x.ym,
    type: "button",
    style: {
      "--h": Math.max(2, Math.abs(x.v) / mx * 100) + "%",
      "--i": i
    },
    className: cx(x.ym === v && "on", x.v < 0 && "ujem"),
    "aria-pressed": x.ym === v,
    "aria-label": F.miesR(x.ym) + ", " + F.zl(x.v),
    title: F.miesR(x.ym) + ", " + F.zl(x.v),
    onClick: () => set(x.ym)
  }, /*#__PURE__*/React.createElement("i", null), x.ym === v && /*#__PURE__*/React.createElement("em", null, F.zl(x.v)), /*#__PURE__*/React.createElement("small", null, MIESK[+x.ym.slice(5) - 1]))));
}
const okno12 = ym => {
  const k = roznica(ym + "-15", YM + "-15") > 340 ? ymDod(ym, 0) : YM;
  return Array.from({
    length: 12
  }, (_, i) => ymDod(k, i - 11));
};
function Finanse() {
  const {
      s,
      otworz,
      komp
    } = useA(),
    [dom, setDom] = useState("Firma"),
    [ym, setYm] = useState(YM);
  return /*#__PURE__*/React.createElement(Ekran, {
    tyt: "Finanse",
    kl: "fin"
  }, /*#__PURE__*/React.createElement("div", {
    className: "fin-g"
  }, /*#__PURE__*/React.createElement(Seg, {
    v: dom,
    set: setDom,
    o: ["Firma", "Dom"],
    op: "Firma albo Dom"
  }), komp && /*#__PURE__*/React.createElement(Miesiac, {
    ym: ym,
    set: setYm
  })), dom === "Firma" ? /*#__PURE__*/React.createElement(Firma, {
    key: "f",
    ym: ym,
    setYm: setYm
  }) : /*#__PURE__*/React.createElement(Dom, {
    key: "d",
    ym: ym,
    setYm: setYm
  }));
}
function Firma({
  ym,
  setYm
}) {
  const {
      s,
      otworz,
      komp
    } = useA(),
    w = L.wplynelo(s, ym),
    dz = ym === YM ? +T.slice(8) : 0,
    rok = L.wplynelo(s, ymDod(ym, -12), dz),
    wpl = L.wplywy(s, ym),
    kat = Object.keys(KATF).map(k => ({
      k,
      v: suma(wpl.filter(f => L.katF(s, f) === k), f => f.amount)
    })).filter(x => x.v || x.k !== "inne").sort((a, b) => b.v - a.v),
    kon = useMemo(() => L.kontrola(s).n, [s]),
    ko = suma(L.koszty(s, ym), x => x.amount),
    pas = L.pasywny(s, ym),
    zal = L.zalegle(s),
    po = suma(zal, z => z.po),
    slup = useMemo(() => okno12(ym).map(m => ({
      ym: m,
      v: L.wplynelo(s, m)
    })), [s, ym]),
    mx = Math.max(1, kat[0].v),
    zmc = L.doZam(ym),
    zam = L.zamkniete(s, zmc);
  const st = useMemo(() => L.stat(s), [s]);
  return /*#__PURE__*/React.createElement("div", {
    className: "fin-w"
  }, /*#__PURE__*/React.createElement("div", {
    className: "fin-l"
  }, /*#__PURE__*/React.createElement("div", {
    className: "duza"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("b", {
    "data-zarobek": ""
  }, F.zl(w)), /*#__PURE__*/React.createElement("small", null, "wp\u0142yn\u0119\u0142o ", F.wm(ym))), rok > 0 && /*#__PURE__*/React.createElement("div", {
    className: "duza-r"
  }, /*#__PURE__*/React.createElement("b", {
    className: w >= rok ? "dob" : ""
  }, procent(w, rok)), /*#__PURE__*/React.createElement("small", null, "rok temu", dz ? " o tej porze" : "", " ", F.zl(rok)))), /*#__PURE__*/React.createElement(Slupki, {
    d: slup,
    v: ym,
    set: setYm,
    op: "Wp\u0142ywy z 12 miesi\u0119cy"
  }), !komp && /*#__PURE__*/React.createElement(Miesiac, {
    ym: ym,
    set: setYm
  }), /*#__PURE__*/React.createElement("div", {
    className: "kat"
  }, kat.map((x, i) => /*#__PURE__*/React.createElement("button", {
    key: x.k,
    type: "button",
    "data-od": "",
    style: {
      "--i": i
    },
    onClick: e => otworz("wplywy", {
      ym,
      k: x.k
    }, e)
  }, /*#__PURE__*/React.createElement(Ik, {
    n: KATF[x.k][1]
  }), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, KATF[x.k][0]), /*#__PURE__*/React.createElement("b", null, F.zl(x.v)), /*#__PURE__*/React.createElement("i", null, /*#__PURE__*/React.createElement("i", {
    className: "c-" + KATF[x.k][2],
    style: {
      width: x.v / mx * 100 + "%"
    }
  }))), /*#__PURE__*/React.createElement("small", null, w ? Math.round(x.v / w * 100) : 0, "%"))))), /*#__PURE__*/React.createElement("div", {
    className: "fin-p"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wskz"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    onClick: e => otworz("koszty", {
      ym
    }, e)
  }, /*#__PURE__*/React.createElement("span", null, "Zostaje po kosztach"), /*#__PURE__*/React.createElement("b", null, F.zl(w - ko)), /*#__PURE__*/React.createElement("small", null, "koszty ", F.zl(ko))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "Doch\xF3d pasywny"), /*#__PURE__*/React.createElement("b", null, F.zl(pas)), /*#__PURE__*/React.createElement("small", null, w ? Math.round(pas / w * 100) : 0, "% miesi\u0105ca")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    onClick: e => otworz("zalegle", {}, e)
  }, /*#__PURE__*/React.createElement("span", null, "Zaleg\u0142e"), /*#__PURE__*/React.createElement("b", {
    className: po ? "zle" : ""
  }, F.zl(suma(zal, z => z.razem))), /*#__PURE__*/React.createElement("small", null, po ? F.zg(po) + " po terminie" : "nic po terminie"))), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, [["koszty", "minus", "Koszty", F.zl(ko)], ["wplywy", "plus", "Wpłaty", wpl.length], ["statystyki", "wykres", "Statystyki", st.proc + "% szyn zajętych"], ["zamkniecie", "lista", "Zamknięcie, " + F.mies(zmc), zam + " z " + L.zam(s, zmc).length], ["kontrola", "tarcza", "Kontrola danych", kon || /*#__PURE__*/React.createElement(Ik, {
    n: "ok"
  })]].map(([k, ik, n, v], i) => /*#__PURE__*/React.createElement(Wiersz, {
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
    onClick: e => otworz(k, {
      ym
    }, e)
  })))));
}
function OWplywy({
  o
}) {
  const {
      s,
      act,
      pytaj,
      otworz
    } = useA(),
    [okr, setOkr] = useState(() => okr0(o.p.ym)),
    [k, setK] = useState(o.p.k || ""),
    [ile, setIle] = useState(60),
    [wid, setWid] = useState("w"),
    [a, b] = okrDni(okr),
    w = useMemo(() => L.wOkresie(s, a, b).sort((x, y) => y.date.localeCompare(x.date)), [s, a, b]),
    l = k ? w.filter(f => L.katF(s, f) === k) : w,
    kat = Object.keys(KATF).filter(x => x !== "inne" || k === x || w.some(f => L.katF(s, f) === x)),
    op = f => f.description || f.category || "Wpływ";
  const os = useMemo(() => {
    const m = new Map();
    l.forEach(f => {
      const n = / – /.test(op(f)) ? op(f).split(" – ")[1].replace(/ \(.*/, "").trim() : "";
      if (!n) return;
      const q = m.get(n) || {
        n,
        kw: 0,
        ile: 0
      };
      q.kw += f.amount;
      q.ile++;
      m.set(n, q);
    });
    return [...m.values()].sort((x, y) => y.kw - x.kw);
  }, [l.length, k, a, b, s]);
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Wp\u0142aty",
    prawo: /*#__PURE__*/React.createElement(Ikp, {
      ik: "plus",
      op: "Dodaj wp\u0142yw",
      className: "gl",
      onClick: e => otworz("wplataPopraw", {}, e)
    })
  }, /*#__PURE__*/React.createElement("div", {
    className: "wielka"
  }, /*#__PURE__*/React.createElement("b", null, F.zl(suma(l, f => f.amount))), /*#__PURE__*/React.createElement("small", null, l.length, " ", odm(l.length, "wpłata", "wpłaty", "wpłat"))), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement(Okres, {
    o: okr,
    set: x => {
      setOkr(x);
      setIle(60);
    }
  }), /*#__PURE__*/React.createElement(Plki, {
    v: k,
    set: setK,
    o: [["", "Wszystkie"]].concat(kat.map(x => [x, KATF[x][0]])),
    op: "Kategoria"
  }), /*#__PURE__*/React.createElement(Seg, {
    v: wid,
    set: setWid,
    o: [["w", "Wpłaty"], ["o", "Osoby"]],
    op: "Wp\u0142aty albo osoby"
  }), wid === "o" && /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, os.length ? os.slice(0, ile).map((x, i) => {
    const p = s.patients.find(q => q.name === x.n);
    return /*#__PURE__*/React.createElement(Wiersz, {
      key: x.n,
      i: i,
      t: x.n,
      d: x.ile + " " + odm(x.ile, "wpłata", "wpłaty", "wpłat"),
      p: F.zg(x.kw),
      onClick: p ? e => otworz("pacjent", {
        id: p.id
      }, e) : undefined
    });
  }) : /*#__PURE__*/React.createElement(Pusto, {
    t: "Nic tu nie ma"
  })), wid === "w" && /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, l.length ? l.slice(0, ile).map((f, i) => /*#__PURE__*/React.createElement(Wiersz, {
    key: f.id,
    i: i,
    t: op(f).replace(/^.*? – /, "").replace(/ \(.*/, ""),
    d: [/ – /.test(op(f)) ? op(f).split(" – ")[0].toLowerCase() : "", F.dm(f.date), (f.how || "").toLowerCase()].filter(Boolean).join(", "),
    p: F.zg(f.amount),
    onClick: e => otworz("wplataPopraw", {
      id: f.id
    }, e),
    akcja: /*#__PURE__*/React.createElement(Ikp, {
      ik: "kosz",
      className: "cichy",
      op: "Usu\u0144 wp\u0142at\u0119",
      onClick: () => pytaj({
        t: "Usunąć wpłatę?",
        op: F.zg(f.amount) + ", " + F.dm(f.date),
        fn: () => act("wplataUsun", [f.id], "Wpłata usunięta")
      })
    })
  })) : /*#__PURE__*/React.createElement(Pusto, {
    t: "Nic tu nie ma"
  })), (wid === "w" ? l : os).length > ile && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    onClick: () => setIle(ile + 100)
  }, "Poka\u017C wi\u0119cej, ", (wid === "w" ? l : os).length - ile)));
}
function OKoszty({
  o
}) {
  const {
      s,
      act,
      pytaj,
      otworz
    } = useA(),
    [ym, setYm] = useState(o.p.ym || YM),
    [now, setNow] = useState(!!o.p.nowy),
    l = L.koszty(s, ym),
    wlas = x => !x.stale && !x.serwis && !x.typ;
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Koszty",
    prawo: /*#__PURE__*/React.createElement(Ikp, {
      ik: "plus",
      op: "Dodaj koszt",
      className: "gl",
      onClick: () => setNow(true)
    })
  }, /*#__PURE__*/React.createElement("div", {
    className: "wielka"
  }, /*#__PURE__*/React.createElement("b", null, F.zl(suma(l, x => x.amount))), /*#__PURE__*/React.createElement("small", null, "koszty ", F.wm(ym))), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement(Miesiac, {
    ym: ym,
    set: setYm
  }), now && /*#__PURE__*/React.createElement(NowyKoszt, {
    ym: ym,
    firma: true,
    typ: "expense",
    zostaw: () => setNow(false),
    zapisz: f => {
      if (act("koszt", [f], "Zapisane")) {
        setNow(false);
        setYm(f.date.slice(0, 7));
      }
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, l.length ? l.map((x, i) => /*#__PURE__*/React.createElement(Wiersz, {
    key: x.id,
    i: i,
    l: /*#__PURE__*/React.createElement("span", {
      className: "ikc"
    }, /*#__PURE__*/React.createElement(Ik, {
      n: IKK(x)
    })),
    t: x.desc || x.subcat || x.cat,
    d: [x.stale ? x.zm ? "stałe, zmienione" : "stałe" : x.desc && x.subcat && x.subcat !== x.desc ? x.subcat.toLowerCase() : "", F.dm(x.date)].filter(Boolean).join(", "),
    p: F.zg(x.amount),
    onClick: x.typ ? undefined : e => x.serwis ? otworz("sztuka", {
      id: x.serwis,
      zak: "Serwis"
    }, e) : otworz("kosztPopraw", {
      ym,
      id: x.id
    }, e),
    akcja: wlas(x) ? /*#__PURE__*/React.createElement(Ikp, {
      ik: "kosz",
      className: "cichy",
      op: "Usuń koszt, " + (x.desc || x.subcat),
      onClick: () => pytaj({
        t: "Usunąć koszt?",
        op: (x.desc || x.subcat) + ", " + F.zg(x.amount),
        fn: () => act("kosztUsun", [ym, x.id], "Koszt usunięty")
      })
    }) : /*#__PURE__*/React.createElement("span", {
      className: "ikp pusty"
    })
  })) : /*#__PURE__*/React.createElement(Pusto, {
    t: "Nie ma koszt\xF3w",
    b: "Dodaj koszt",
    fn: () => setNow(true)
  })), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, /*#__PURE__*/React.createElement(Wiersz, {
    l: /*#__PURE__*/React.createElement("span", {
      className: "ikc"
    }, /*#__PURE__*/React.createElement(Ik, {
      n: "przedl"
    })),
    t: "Sta\u0142e",
    p: F.zl(suma(s.budget.recurring.filter(r => r.type === "expense" && jestFirma(r) && trwaSt(r)), naMies)),
    kl: "lk",
    onClick: e => otworz("stale", {}, e)
  }))));
}

/* statystyki: rok szyn w kratkach i sześć liczb */
function OStat({
  o
}) {
  const {
      s
    } = useA(),
    [zak, setZak] = useState(o.p.zak || "Ogólnie"),
    st = useMemo(() => L.stat(s), [s]),
    [wy, setWy] = useState(null),
    mies = useMemo(() => {
      const g = {};
      st.dni.forEach(x => {
        (g[x.d.slice(0, 7)] = g[x.d.slice(0, 7)] || []).push(x);
      });
      return Object.keys(g).sort().slice(-12).map(k => [k, g[k]]);
    }, [st]),
    mx = Math.max(1, ...st.dni.map(x => x.ile)),
    rz = st.zar / Math.max(1, st.kup);
  if (!s.rentals.length) return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Statystyki"
  }, /*#__PURE__*/React.createElement(Pusto, {
    t: "Jeszcze nie ma czego liczy\u0107",
    k: "cpm"
  }));
  const K = Kst,
    seg = /*#__PURE__*/React.createElement(Seg, {
      v: zak,
      set: setZak,
      o: ["Ogólnie", "Sprzęt", "Reklama", "Rok"],
      op: "Kt\xF3re statystyki"
    });
  if (zak !== "Ogólnie") return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Statystyki",
    kl: "szer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam stat"
  }, seg, zak === "Sprzęt" ? /*#__PURE__*/React.createElement(StSprzet, null) : zak === "Reklama" ? /*#__PURE__*/React.createElement(StReklama, null) : /*#__PURE__*/React.createElement(StRok, null)));
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Statystyki",
    kl: "szer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam stat"
  }, seg), /*#__PURE__*/React.createElement("div", {
    className: "wielka"
  }, /*#__PURE__*/React.createElement("b", null, st.proc, "%"), /*#__PURE__*/React.createElement("small", null, "dni szyny by\u0142y u pacjent\xF3w, ostatnie 12 miesi\u0119cy")), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kratki"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kr-s"
  }, mies.map(([k, d], i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: k
  }, /*#__PURE__*/React.createElement("small", null, MIESK[+k.slice(5) - 1]), /*#__PURE__*/React.createElement("div", {
    style: {
      "--i": i
    }
  }, Array.from({
    length: 31
  }, (_, j) => {
    const x = d.find(q => +q.d.slice(8) === j + 1);
    return x ? /*#__PURE__*/React.createElement("button", {
      key: j,
      type: "button",
      "aria-label": F.dm(x.d) + ", " + x.v + " z " + x.ile,
      className: cx(wy === x.d && "on"),
      style: {
        "--a": x.v / mx
      },
      onClick: () => setWy(wy === x.d ? null : x.d)
    }) : /*#__PURE__*/React.createElement("i", {
      key: j
    });
  }))))), /*#__PURE__*/React.createElement("p", {
    className: "kr-l"
  }, wy ? /*#__PURE__*/React.createElement("b", null, F.dm(wy), ": ", (st.dni.find(x => x.d === wy) || {}).v, " z ", (st.dni.find(x => x.d === wy) || {}).ile, " szyn u pacjent\xF3w") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", null, "0"), Array.from({
    length: mx + 1
  }, (_, i) => /*#__PURE__*/React.createElement("i", {
    key: i,
    style: {
      "--a": i / mx
    }
  })), /*#__PURE__*/React.createElement("span", null, mx, " szyn u pacjent\xF3w")))), /*#__PURE__*/React.createElement("div", {
    className: "kst-s"
  }, /*#__PURE__*/React.createElement(K, {
    t: "Klient z reklamy",
    v: F.zl(st.klient),
    d: st.zRekl + " " + odm(st.zRekl, "osoba", "osoby", "osób") + " za " + F.zl(st.kRekl)
  }), /*#__PURE__*/React.createElement(K, {
    t: "Sprz\u0119t zwr\xF3ci\u0142 si\u0119",
    v: rz.toFixed(1).replace(".", ",") + " raza",
    d: F.zl(st.zar) + " z " + F.zl(st.kup)
  }), /*#__PURE__*/React.createElement(K, {
    t: "Dzie\u0144 szyny",
    v: F.zl(st.stawka),
    d: F.licz(st.puste) + " pustych dni"
  }), /*#__PURE__*/React.createElement(K, {
    t: "Najlepszy: " + MIES[+st.naj.ym.slice(5) - 1],
    v: F.zl(st.naj.v),
    d: "najsłabszy " + MIES[+st.najg.ym.slice(5) - 1] + ", " + F.zl(st.najg.v)
  }), /*#__PURE__*/React.createElement(K, {
    t: "Najmocniej: " + st.pory[0].n.toLowerCase(),
    v: F.zl(st.pory[0].v),
    d: "średnio w miesiącu, " + st.pory[3].n.toLowerCase() + " " + F.zl(st.pory[3].v)
  }), /*#__PURE__*/React.createElement(K, {
    t: Duza(MIES[+T.slice(5, 7) - 1]) + " do dziś",
    v: st.rok ? procent(st.ten, st.rok) : "—",
    d: F.zl(st.ten) + ", rok temu " + F.zl(st.rok)
  })), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Sk\u0105d przychodz\u0105"), /*#__PURE__*/React.createElement(Kolko, {
    d: st.zr
  }))));
}
function PunktE({
  x,
  i,
  n,
  ym
}) {
  const {
      act,
      pytaj
    } = useA(),
    zm = p => act("zamZmien", [ym, x.id, p], "Zapisane");
  return /*#__PURE__*/React.createElement("div", {
    className: "pkt"
  }, /*#__PURE__*/React.createElement(Notka, {
    v: x.t,
    set: v => v.trim() && zm({
      text: v.trim()
    }),
    op: "Tre\u015B\u0107 punktu"
  }), /*#__PURE__*/React.createElement(Notka, {
    v: x.n,
    set: v => zm({
      note: v.trim()
    }),
    op: "Notatka do punktu",
    ph: "notatka"
  }), /*#__PURE__*/React.createElement("div", {
    className: "pkt-r"
  }, /*#__PURE__*/React.createElement(Ikp, {
    ik: "dol",
    className: "obr",
    op: "Wyżej, " + x.t,
    disabled: !i,
    onClick: () => act("zamRuch", [ym, x.id, -1])
  }), /*#__PURE__*/React.createElement(Ikp, {
    ik: "dol",
    op: "Niżej, " + x.t,
    disabled: i === n - 1,
    onClick: () => act("zamRuch", [ym, x.id, 1])
  }), /*#__PURE__*/React.createElement(Ikp, {
    ik: "kosz",
    className: "cichy",
    op: "Usuń punkt, " + x.t,
    onClick: () => pytaj({
      t: "Usunąć punkt?",
      op: "Tylko z tego miesiąca, inne zostają bez zmian.",
      fn: () => act("zamPunkt", [ym, x.id, null], "Punkt usunięty")
    })
  })));
}
function OZam({
  o
}) {
  const {
      s,
      act,
      otworz
    } = useA(),
    [ym, setYm] = useState(L.doZam(o.p.ym || YM)),
    [np, setNp] = useState(""),
    [ed, setEd] = useState(false),
    l = L.zam(s, ym),
    n = l.filter(x => x.ok).length,
    dodP = e => {
      e.preventDefault();
      if (np.trim() && act("zamPunkt", [ym, 0, np], "Dodane")) setNp("");
    },
    gdzie = {
      s8: ["zalegle"],
      s9: ["zrobic"],
      s1: ["koszty", {
        ym
      }],
      s2: ["koszty", {
        ym
      }],
      s11: ["majatek"],
      s12: ["statystyki"]
    };
  const hist = Object.keys(s.settings.monthClose.done).filter(m => m >= L.MC_OD && m !== ym && L.zamkniete(s, m)).sort().reverse().slice(0, 12);
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Zamknięcie, " + F.mies(ym)
  }, /*#__PURE__*/React.createElement("div", {
    className: "wielka"
  }, /*#__PURE__*/React.createElement("b", null, n, " z ", l.length), /*#__PURE__*/React.createElement("small", null, !l.length ? "lista jest pusta" : n === l.length ? "miesiąc zamknięty" : "zostało " + (l.length - n))), /*#__PURE__*/React.createElement("div", {
    className: "kroki"
  }, l.map((x, i) => /*#__PURE__*/React.createElement("i", {
    key: i,
    className: i < n ? "on" : ""
  }))), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement(Miesiac, {
    ym: ym,
    set: m => {
      setYm(m);
      setEd(false);
    },
    od: L.MC_OD,
    doo: ymDod(YM, 1)
  }), ed ? /*#__PURE__*/React.createElement("div", {
    className: "pkty"
  }, l.map((x, i) => /*#__PURE__*/React.createElement(PunktE, {
    key: ym + x.id,
    x: x,
    i: i,
    n: l.length,
    ym: ym
  }))) : /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, l.map((x, i) => {
    const w = gdzie[x.id],
      klik = () => act("zamOk", [ym, x.id]);
    return /*#__PURE__*/React.createElement("div", {
      key: x.id,
      "data-od": "",
      className: cx("zmk", x.ok && "ok", x.auto && "auto"),
      style: {
        "--i": Math.min(i, 12)
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      role: "checkbox",
      "aria-checked": x.ok,
      "aria-label": x.t,
      disabled: x.auto,
      className: "kwad",
      onClick: klik
    }, x.ok && /*#__PURE__*/React.createElement(Ik, {
      n: "ok"
    })), React.createElement(w || !x.auto ? "button" : "div", {
      className: "zmk-t",
      ...(w ? {
        type: "button",
        onClick: e => otworz(w[0], w[1] || {}, e)
      } : x.auto ? {} : {
        type: "button",
        tabIndex: -1,
        onClick: klik
      })
    }, /*#__PURE__*/React.createElement("b", null, x.t), x.d && /*#__PURE__*/React.createElement("small", {
      className: cx(x.zle && !x.ok && "zle")
    }, x.d)), w ? /*#__PURE__*/React.createElement(Ik, {
      n: "p"
    }) : null);
  })), /*#__PURE__*/React.createElement("form", {
    className: "pasek",
    onSubmit: dodP
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: np,
    set: setNp,
    op: "Nowy punkt",
    placeholder: "Nowy punkt",
    enterKeyHint: "done"
  }), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: dodP
  }, "Dodaj")), l.length > 0 && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: ed ? "ok" : "pioro",
    onClick: () => setEd(!ed)
  }, ed ? "Gotowe" : "Popraw listę"), hist.length > 0 && !ed && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Poprzednie zamkni\u0119cia"), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, hist.map((m, i) => {
    const w = L.zam(s, m),
      q = L.zamkniete(s, m);
    return /*#__PURE__*/React.createElement(Wiersz, {
      key: m,
      i: i,
      t: F.miesR(m),
      p: q === w.length ? /*#__PURE__*/React.createElement(Ik, {
        n: "ok"
      }) : q + " z " + w.length,
      kl: "lk",
      onClick: () => setYm(m)
    });
  })))));
}

/* promocja bankowa: miesiące, a w nich zadania */
function OPromocja({
  o
}) {
  const {
      s,
      act,
      pytaj,
      zamknij
    } = useA(),
    p = useRzecz(o, s.settings.promos.find(x => x.id === o.p.id)),
    [nt, setNt] = useState({}),
    [ed, setEd] = useState(null);
  if (!p) return null;
  const msc = Object.keys(p.months).sort().reverse(),
    wsz = msc.flatMap(m => p.months[m]),
    zr = l => l.filter(q => q.done).length,
    zapE = () => {
      if (ed && ed.t.trim()) act("promoZadZm", [p.id, ed.ym, ed.id, ed.t]);
      setEd(null);
    },
    dod1 = (e, m) => {
      e.preventDefault();
      if ((nt[m] || "").trim() && act("promoZad", [p.id, m, nt[m]])) setNt({
        ...nt,
        [m]: ""
      });
    };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Promocja",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      dr: true,
      ik: "plus",
      onClick: () => act("promoMies", [p.id], "Miesiąc dodany")
    }, "Dodaj miesi\u0105c")
  }, /*#__PURE__*/React.createElement("div", {
    className: "gorne"
  }, /*#__PURE__*/React.createElement(Notka, {
    v: p.name,
    set: v => v.trim() && act("promoNazwa", [p.id, v], "Zapisane"),
    op: "Nazwa promocji"
  }), /*#__PURE__*/React.createElement("small", null, zr(wsz), " z ", wsz.length, " zrobione")), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, msc.map(m => {
    const l = p.months[m],
      nast = F.mies(ymDod(m, 1));
    return /*#__PURE__*/React.createElement("section", {
      key: m
    }, /*#__PURE__*/React.createElement("h3", {
      className: "gr gr-p"
    }, F.miesR(m), l.length > 0 && /*#__PURE__*/React.createElement("span", null, zr(l), " z ", l.length), /*#__PURE__*/React.createElement(Ikp, {
      ik: "kosz",
      className: "cichy",
      op: "Usuń miesiąc, " + F.miesR(m),
      onClick: () => pytaj({
        t: "Usunąć " + F.mies(m) + "?",
        op: l.length ? "Znikną też zadania z tego miesiąca." : "",
        fn: () => act("promoMiesUsun", [p.id, m], "Miesiąc usunięty")
      })
    })), /*#__PURE__*/React.createElement("div", {
      className: "lista"
    }, l.map(q => /*#__PURE__*/React.createElement("div", {
      key: q.id,
      className: cx("zro", q.done && "zrobione")
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "kolko",
      "aria-label": (q.done ? "Cofnij: " : "Zrobione: ") + q.text,
      onClick: () => act("promo", [p.id, m, q.id])
    }, /*#__PURE__*/React.createElement(Ik, {
      n: "ok"
    })), ed && ed.id === q.id && ed.ym === m ? /*#__PURE__*/React.createElement("form", {
      className: "zro-e",
      onSubmit: e => {
        e.preventDefault();
        zapE();
      }
    }, /*#__PURE__*/React.createElement(Wpis, {
      v: ed.t,
      set: t => setEd({
        ...ed,
        t
      }),
      op: "Tre\u015B\u0107 zadania",
      autoFocus: true,
      enterKeyHint: "done",
      onBlur: zapE
    })) : /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "zro-t",
      onClick: () => setEd({
        ym: m,
        id: q.id,
        t: q.text
      })
    }, /*#__PURE__*/React.createElement("b", null, q.text), /^\d{4}-\d\d-\d\d/.test(q.done || "") && /*#__PURE__*/React.createElement("small", null, F.dm(q.done))), /*#__PURE__*/React.createElement(Ikp, {
      ik: "kosz",
      className: "cichy",
      op: "Usuń: " + q.text,
      onClick: () => act("promoZadZm", [p.id, m, q.id, null], "Usunięte")
    })))), /*#__PURE__*/React.createElement("form", {
      className: "pasek",
      onSubmit: e => dod1(e, m)
    }, /*#__PURE__*/React.createElement(Wpis, {
      v: nt[m] || "",
      set: t => setNt({
        ...nt,
        [m]: t
      }),
      op: "Nowe zadanie, " + F.miesR(m),
      placeholder: "Nowe zadanie",
      enterKeyHint: "done"
    }), /*#__PURE__*/React.createElement(Btn, {
      dr: true,
      onClick: e => dod1(e, m)
    }, "Dodaj")), l.some(q => !(p.months[ymDod(m, 1)] || []).some(h => h.text === q.text)) && /*#__PURE__*/React.createElement(Btn, {
      dr: true,
      sz: true,
      ik: "kopiuj",
      onClick: () => act("promoKopia", [p.id, m], "Zadania na " + nast)
    }, "Te same zadania na ", nast));
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć promocję?",
      op: p.name + ", razem ze wszystkimi miesiącami i zadaniami.",
      fn: () => {
        act("promoUsun", [p.id], "Promocja usunięta");
        zamknij(o.id);
      }
    })
  }, "Usu\u0144 promocj\u0119")));
}

/* Dom: budżet, majątek, promocje */
function Dom({
  ym,
  setYm
}) {
  const {
      s,
      act,
      pytaj,
      otworz,
      komp
    } = useA(),
    [now, setNow] = useState(""),
    [wyb, setWyb] = useState(""),
    [cale, setCale] = useState(false),
    [np, setNp] = useState(""),
    wy = L.wydatki(s, ym).filter(x => !jestFirma(x)),
    pr = ((s.budget.months[ym] || {}).income || []).concat(L.stale(s, ym, "income")),
    zarF = L.wplynelo(s, ym) - suma(L.koszty(s, ym), x => x.amount),
    doch = suma(pr, x => x.amount) + zarF,
    wyd = suma(wy, x => x.amount),
    kat = {};
  wy.forEach(x => {
    kat[x.cat] = (kat[x.cat] || 0) + x.amount;
  });
  const kl = Object.keys(kat).map(k => ({
      k,
      v: kat[k]
    })).sort((a, b) => b.v - a.v),
    mx = Math.max(1, ...kl.map(x => x.v)),
    sn = s.wealth.snapshots,
    maj = sn[0] ? L.majatek(sn[0]) : 0,
    poj = sn[1] ? maj - L.majatek(sn[1]) : 0,
    wk = kat[wyb] ? wyb : "",
    poD = l => l.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "")),
    lw = poD(wk ? wy.filter(x => x.cat === wk) : wy),
    N = cale || wk ? 1e3 : 8;
  const W = (x, i, zn) => /*#__PURE__*/React.createElement(Wiersz, {
    key: x.id,
    i: i,
    t: x.desc || x.subcat || x.cat,
    d: [x.cat, F.dm(x.date), x.stale ? x.zm ? "stałe, zmienione" : "stałe" : ""].filter(Boolean).join(", "),
    p: F.zg(x.amount),
    onClick: e => otworz("kosztPopraw", {
      ym,
      id: x.id
    }, e),
    akcja: x.stale ? /*#__PURE__*/React.createElement("span", {
      className: "ikp pusty"
    }) : /*#__PURE__*/React.createElement(Ikp, {
      ik: "kosz",
      className: "cichy",
      op: "Usuń, " + (x.desc || x.cat),
      onClick: () => pytaj({
        t: zn,
        op: (x.desc || x.cat) + ", " + F.zg(x.amount),
        fn: () => act("kosztUsun", [ym, x.id], "Usunięte")
      })
    })
  });
  const nowaP = e => {
    e.preventDefault();
    if (!np.trim()) return;
    const n = act("promoNowa", [np], "Dodane");
    if (n) {
      setNp("");
      otworz("promocja", {
        id: n._ost
      });
    }
  };
  const nowy = typ => now === typ ? /*#__PURE__*/React.createElement(NowyKoszt, {
    key: typ,
    ym: ym,
    typ: typ,
    firma: false,
    zostaw: () => setNow(""),
    zapisz: f => {
      if (act("koszt", [f], "Zapisane")) {
        setNow("");
        setYm(f.date.slice(0, 7) > YM ? YM : f.date.slice(0, 7));
      }
    }
  }) : /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "plus",
    onClick: () => setNow(typ)
  }, typ === "income" ? "Dodaj przychód" : "Dodaj wydatek");
  return /*#__PURE__*/React.createElement("div", {
    className: "fin-w"
  }, /*#__PURE__*/React.createElement("div", {
    className: "fin-l"
  }, /*#__PURE__*/React.createElement("div", {
    className: "duza"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("b", {
    className: doch - wyd < 0 ? "zle" : ""
  }, F.zl(doch - wyd)), /*#__PURE__*/React.createElement("small", null, "zostaje w domu ", F.wm(ym)))), !komp && /*#__PURE__*/React.createElement(Miesiac, {
    ym: ym,
    set: setYm
  }), /*#__PURE__*/React.createElement("div", {
    className: "wskz w3"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "Etat i inne"), /*#__PURE__*/React.createElement("b", null, F.zl(suma(pr, x => x.amount)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "Z firmy"), /*#__PURE__*/React.createElement("b", null, F.zl(zarF))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "Wydatki"), /*#__PURE__*/React.createElement("b", null, F.zl(wyd)))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Na co posz\u0142o"), /*#__PURE__*/React.createElement("div", {
    className: "kat dom"
  }, kl.map((x, i) => /*#__PURE__*/React.createElement("button", {
    key: x.k,
    type: "button",
    "aria-pressed": wk === x.k,
    className: cx(wk === x.k && "on"),
    style: {
      "--i": i
    },
    onClick: () => setWyb(wk === x.k ? "" : x.k)
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, x.k), /*#__PURE__*/React.createElement("b", null, F.zl(x.v)), /*#__PURE__*/React.createElement("i", null, /*#__PURE__*/React.createElement("i", {
    className: "c-kw",
    style: {
      width: x.v / mx * 100 + "%"
    }
  })))))), nowy("expense"), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, lw.slice(0, N).map((x, i) => W(x, i, "Usunąć wydatek?"))), lw.length > N && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    onClick: () => setCale(true)
  }, "Poka\u017C wszystkie, ", lw.length)), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Przychody"), pr.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, poD(pr).map((x, i) => W(x, i, "Usunąć przychód?"))), nowy("income"))), /*#__PURE__*/React.createElement("div", {
    className: "fin-p"
  }, /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Maj\u0105tek"), sn.length ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    className: "maj",
    onClick: e => otworz("majatek", {}, e)
  }, /*#__PURE__*/React.createElement("b", null, F.zl(maj)), /*#__PURE__*/React.createElement("small", null, poj ? (poj > 0 ? "+" : "−") + F.zl(Math.abs(poj)).replace("−", "") + " od " + F.dm(sn[1].date) : F.dm(sn[0].date)), /*#__PURE__*/React.createElement(Linia, {
    d: sn.slice(0, 12).reverse().map(x => ({
      d: x.date,
      v: L.majatek(x)
    })),
    op: "Maj\u0105tek w czasie"
  })) : /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "plus",
    onClick: e => otworz("majatek", {}, e)
  }, "Zapisz pierwszy stan")), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Promocje bankowe"), s.settings.promos.map(p => {
    const z = p.months[ym];
    const w = Object.values(p.months).flat();
    return /*#__PURE__*/React.createElement("div", {
      key: p.id,
      className: "ramka",
      "data-od": ""
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "ram-t",
      onClick: e => otworz("promocja", {
        id: p.id
      }, e)
    }, /*#__PURE__*/React.createElement("b", null, p.name), /*#__PURE__*/React.createElement("small", null, w.filter(t => t.done).length, " z ", w.length), /*#__PURE__*/React.createElement(Ik, {
      n: "p"
    })), z && z.length ? z.map(t => /*#__PURE__*/React.createElement(Ptak, {
      key: t.id,
      v: t.done,
      set: () => act("promo", [p.id, ym, t.id]),
      p: t.done ? /^\d{4}-\d\d-\d\d/.test(t.done) ? F.dmk(t.done) : "" : ""
    }, t.text)) : /*#__PURE__*/React.createElement("small", null, "w tym miesi\u0105cu bez zada\u0144"));
  }), /*#__PURE__*/React.createElement("form", {
    className: "pasek",
    onSubmit: nowaP
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: np,
    set: setNp,
    op: "Nowa promocja",
    placeholder: "Nowa promocja"
  }), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: nowaP
  }, "Dodaj"))), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, [["stale", "przedl", "Stałe", s.budget.recurring.filter(trwaSt).length], ["kategorie", "siatka", "Kategorie", L.katy(s, "expense").length + L.katy(s, "income").length], ["zamkniecie", "lista", "Zamknięcie, " + F.mies(L.doZam(ym)), L.zamkniete(s, L.doZam(ym)) + " z " + L.zam(s, L.doZam(ym)).length]].map(([k, ik, n, v], i) => /*#__PURE__*/React.createElement(Wiersz, {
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
    onClick: e => otworz(k, {
      ym
    }, e)
  })))));
}
function Linia({
  d,
  op
}) {
  const a = Math.min(...d.map(x => x.v)),
    b = Math.max(...d.map(x => x.v)),
    r = b - a || 1,
    p = d.map((x, i) => [i / Math.max(1, d.length - 1) * 300, 74 - (x.v - a) / r * 62]),
    l = p.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join("");
  return /*#__PURE__*/React.createElement("span", {
    className: "linia"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 300 84",
    preserveAspectRatio: "none",
    role: "img",
    "aria-label": op
  }, /*#__PURE__*/React.createElement("path", {
    className: "li-p",
    d: l + "L300 84L0 84Z"
  }), /*#__PURE__*/React.createElement("path", {
    className: "li-l",
    d: l,
    vectorEffect: "non-scaling-stroke"
  })), /*#__PURE__*/React.createElement("small", null, F.dmk(d[0].d)), /*#__PURE__*/React.createElement("small", null, F.dmk(d[d.length - 1].d)));
}
