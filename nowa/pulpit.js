function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Pulpit: kalendarz i jedna płachta z klockami w wybranej kolejności, a do tego Zaległe, Rozliczanie, Do zrobienia i Wolne. */
const KLOCKI = {
  zalegle: () => {
    const {
        s,
        otworz
      } = useA(),
      l = L.zalegle(s),
      po = suma(l, x => x.po);
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-od": "",
      className: "kl kl-r",
      onClick: e => otworz("zalegle", {}, e)
    }, /*#__PURE__*/React.createElement("span", null, "Zaleg\u0142e"), l.length ? /*#__PURE__*/React.createElement(React.Fragment, null, po > 0 && /*#__PURE__*/React.createElement("small", {
      className: "zle"
    }, F.zg(po), " po terminie"), /*#__PURE__*/React.createElement("b", null, F.zg(suma(l, x => x.razem)))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("small", null, "nikt Ci nie wisi"), /*#__PURE__*/React.createElement(Ik, {
      n: "ok"
    })));
  },
  odbior: () => {
    const {
        s,
        otworz,
        komp
      } = useA(),
      l = L.doOdbioru(s).slice(0, komp ? 8 : 4);
    return /*#__PURE__*/React.createElement("div", {
      className: "kl kl-o"
    }, /*#__PURE__*/React.createElement("h3", null, "Do odbioru"), l.length ? /*#__PURE__*/React.createElement("div", {
      className: "kl-ry"
    }, l.map(({
      r,
      d
    }) => /*#__PURE__*/React.createElement("button", {
      key: r.id,
      type: "button",
      "data-od": "",
      onClick: e => otworz("wypozyczenie", {
        id: r.id
      }, e)
    }, /*#__PURE__*/React.createElement(Rysu, {
      k: L.rodz(r.equipment),
      stan: "pacjent"
    }), /*#__PURE__*/React.createElement("b", {
      className: cx(d < T && "zle")
    }, d < T ? F.za(d) : F.dzk(d)), /*#__PURE__*/React.createElement("small", null, F.nazw(r.patientName))))) : /*#__PURE__*/React.createElement("p", {
      className: "cicho"
    }, "Nic nie wraca w najbli\u017Cszym czasie."));
  },
  najblizsze: () => {
    const {
      s,
      otworz
    } = useA();
    let x = null;
    for (let i = 0; i < 15 && !x; i++) x = L.dzien(s, dod(T, i)).find(q => q.typ !== "wyd" && !q.zrob && (i || !q.t || naGodz(q.t) > teraz() - .5));
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-od": "",
      className: "kl kl-p",
      onClick: e => x ? otworzWpis(x, otworz, e) : otworz("nowaWizyta", {}, e)
    }, /*#__PURE__*/React.createElement("h3", null, "Najbli\u017Csze"), x ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("strong", null, x.t || "cały dzień"), /*#__PURE__*/React.createElement("b", null, x.kto), /*#__PURE__*/React.createElement("small", null, [x.d !== T && F.dzk(x.d), x.op, x.m].filter(Boolean).join(", "))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("strong", null, "\u2014"), /*#__PURE__*/React.createElement("b", null, "Nic nie masz"), /*#__PURE__*/React.createElement("small", null, "dodaj wizyt\u0119")));
  },
  zrobic: () => {
    const {
        s,
        otworz
      } = useA(),
      l = L.zrobic(s);
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-od": "",
      className: "kl kl-p",
      onClick: e => otworz("zrobic", {}, e)
    }, /*#__PURE__*/React.createElement("h3", null, "Do zrobienia"), /*#__PURE__*/React.createElement("strong", null, l.length), l[0] ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("b", null, l[0].t), /*#__PURE__*/React.createElement("small", null, l[0].d || "zadanie")) : /*#__PURE__*/React.createElement("b", null, "Wszystko zrobione"));
  },
  wolne: () => {
    const {
      s,
      otworz
    } = useA();
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-od": "",
      className: "kl kl-w",
      onClick: e => otworz("wolne", {}, e)
    }, /*#__PURE__*/React.createElement("span", null, "Wolne"), RODZAJE.map(k => {
      const n = L.ileWolnych(s, k);
      return /*#__PURE__*/React.createElement("span", {
        key: k,
        className: "kl-wn"
      }, /*#__PURE__*/React.createElement(Rysu, {
        k: k,
        stan: n ? "wolny" : "pacjent"
      }), /*#__PURE__*/React.createElement("b", null, n));
    }));
  }
};
function Klocki() {
  const o = [];
  PR.klocki.forEach(k => {
    const m = k === "najblizsze" || k === "zrobic",
      p = o[o.length - 1];
    if (m && Array.isArray(p) && p.length < 2) p.push(k);else o.push(m ? [k] : k);
  });
  return /*#__PURE__*/React.createElement("div", {
    className: "klocki"
  }, o.map((k, i) => Array.isArray(k) ? /*#__PURE__*/React.createElement("div", {
    key: i,
    className: cx("kl-2", k.length < 2 && "jeden")
  }, k.map(x => React.createElement(KLOCKI[x], {
    key: x
  }))) : React.createElement(KLOCKI[k], {
    key: k
  })));
}
function Pulpit({
  kal
}) {
  const {
    komp,
    otworz
  } = useA();
  if (komp) return /*#__PURE__*/React.createElement(Klocki, null);
  return /*#__PURE__*/React.createElement("div", {
    className: cx("pul", kal.rozw && "rozw")
  }, !kal.rozw && /*#__PURE__*/React.createElement("header", {
    className: "gora"
  }, /*#__PURE__*/React.createElement("h1", null, Duza(F.pelna(T))), /*#__PURE__*/React.createElement(Ikp, {
    ik: "lupa",
    op: "Szukaj",
    onClick: e => otworz("szukaj", {}, e)
  })), /*#__PURE__*/React.createElement(Kalendarz, {
    kal: kal,
    maly: !kal.rozw,
    wroc: x => kal.set(x ? {
      rozw: true,
      sk: "miesiac",
      sel: T,
      ym: YM
    } : {
      rozw: false,
      sk: "miesiac"
    })
  }), /*#__PURE__*/React.createElement("div", {
    className: "plachta",
    "aria-hidden": kal.rozw || undefined,
    inert: kal.rozw ? "" : undefined
  }, /*#__PURE__*/React.createElement(Klocki, null)));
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
  }, l.map((z, i) => /*#__PURE__*/React.createElement("div", {
    key: z.k,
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
  }, "Wp\u0142acone")))))) : /*#__PURE__*/React.createElement(Koniec, null));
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
    o: DOK,
    op: "Paragon albo faktura"
  }))) : zal.length ? /*#__PURE__*/React.createElement("div", {
    className: "koniec"
  }, /*#__PURE__*/React.createElement(Rysu, {
    k: "cpm"
  }), /*#__PURE__*/React.createElement("h3", null, "Zosta\u0142o ", F.zg(suma(zal, x => x.razem))), /*#__PURE__*/React.createElement("p", null, zal.map(x => x.kto).join(", "))) : /*#__PURE__*/React.createElement(Koniec, {
    n: ile
  }));
}

/* Do zrobienia: jedna lista na wszystko */
function OZrobic({
  o
}) {
  const {
      s,
      act,
      otworz,
      pytaj
    } = useA(),
    l = L.zrobic(s),
    zro = s.todos.filter(x => x.done).reverse(),
    [t, setT] = useState(""),
    [zn, setZn] = useState([]),
    [ed, setEd] = useState(null),
    [pz, setPz] = useState(false);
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
  }, l.length ? /*#__PURE__*/React.createElement("div", {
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
  })))) : /*#__PURE__*/React.createElement(Pusto, {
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
