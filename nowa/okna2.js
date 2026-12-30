/* Okna przeniesione z obecnej apki: miesiąc, wpłata, sztuka, stałe opłaty, kategorie, majątek, kontrola danych, miejscowości i linki. */
const DataPole = ({
  l,
  v,
  set,
  kl
}) => /*#__PURE__*/React.createElement(Pole, {
  l: l,
  kl: kl
}, /*#__PURE__*/React.createElement("input", {
  type: "date",
  className: "wpis",
  value: v || "",
  "aria-label": l,
  onChange: e => set(e.target.value)
}));
const Kst = ({
  t,
  v,
  d,
  zle
}) => /*#__PURE__*/React.createElement("div", {
  className: "kst"
}, /*#__PURE__*/React.createElement("span", null, t), /*#__PURE__*/React.createElement("b", {
  className: cx(zle && "zle")
}, v), /*#__PURE__*/React.createElement("small", null, d));
const jestFirma = c => (c.name || c.cat || "").trim().toLowerCase() === "firma";
const nazFirmy = s => (L.katy(s, "expense").find(jestFirma) || {
  name: "Firma"
}).name;

/* okres do wyboru: tydzień, miesiąc, rok albo własny zakres */
const OKR = [["t", "Tydzień"], ["m", "Miesiąc"], ["r", "Rok"], ["z", "Zakres"]];
const okr0 = ym => ({
  t: "m",
  d: !ym || ym === YM ? T : ym + "-01",
  od: (ym || YM) + "-01",
  doo: T
});
const okrDni = o => o.t === "t" ? [dod(o.d, -dow(o.d)), dod(o.d, 6 - dow(o.d))] : o.t === "m" ? [o.d.slice(0, 7) + "-01", o.d.slice(0, 7) + "-" + dwa(dniW(o.d.slice(0, 7)))] : o.t === "r" ? [o.d.slice(0, 4) + "-01-01", o.d.slice(0, 4) + "-12-31"] : [o.od || "0000-00-00", o.doo || "9999-12-31"];
const odDoD = (a, b) => (a.slice(0, 7) === b.slice(0, 7) ? String(+a.slice(8)) : F.dm(a)) + " – " + F.dm(b);
const okrNaz = o => {
  const [a, b] = okrDni(o);
  return o.t === "m" ? F.miesR(a.slice(0, 7)) : o.t === "r" ? a.slice(0, 4) : o.t === "t" ? odDoD(a, b) : "";
};
function Okres({
  o,
  set
}) {
  const [, b] = okrDni(o),
    krok = n => {
      const d = o.t === "t" ? dod(o.d, 7 * n) : o.t === "m" ? ymDod(o.d.slice(0, 7), n) + "-01" : +o.d.slice(0, 4) + n + "-01-01";
      set({
        ...o,
        d: d.slice(0, 7) === YM && o.t !== "t" ? T : d
      });
    },
    naz = {
      t: "tydzień",
      m: "miesiąc",
      r: "rok"
    }[o.t];
  return /*#__PURE__*/React.createElement("div", {
    className: "okr"
  }, /*#__PURE__*/React.createElement(Seg, {
    v: o.t,
    set: t => set({
      ...o,
      t,
      d: t === "t" && o.t !== "t" ? T : o.d
    }),
    o: OKR,
    op: "Okres"
  }), o.t === "z" ? /*#__PURE__*/React.createElement("div", {
    className: "okr-z"
  }, /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "wpis",
    value: o.od,
    "aria-label": "Od dnia",
    onChange: e => set({
      ...o,
      od: e.target.value
    })
  }), /*#__PURE__*/React.createElement("span", null, "\u2013"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "wpis",
    value: o.doo,
    "aria-label": "Do dnia",
    onChange: e => set({
      ...o,
      doo: e.target.value
    })
  })) : /*#__PURE__*/React.createElement("div", {
    className: "mies-n"
  }, /*#__PURE__*/React.createElement(Ikp, {
    ik: "l",
    op: "Poprzedni " + naz,
    onClick: () => krok(-1)
  }), /*#__PURE__*/React.createElement("b", null, okrNaz(o)), /*#__PURE__*/React.createElement(Ikp, {
    ik: "p",
    op: "Następny " + naz,
    disabled: b >= T,
    onClick: () => krok(1)
  })));
}

/* jeden miesiąc wypożyczenia „co miesiąc” */
function OOkres({
  o
}) {
  const {
      s,
      act,
      zamknij,
      otworz,
      pytaj,
      say
    } = useA(),
    r = L.wyp(s, o.p.id),
    c = useRzecz(o, r && r.cycles.find(x => x.dueDate === o.p.k)),
    [v, setV] = useState(() => c && {
      kw: String(c.amount),
      od: c.dueDate,
      note: c.note || "",
      data: c.paidDate || c.dueDate,
      how: c.how || (s.finances.find(f => f.sourceId === okrSrc(o.p.id, o.p.k)) || {}).how || "",
      doc: c.doc || (s.finances.find(f => f.sourceId === okrSrc(o.p.id, o.p.k)) || {}).doc || ""
    }),
    v0 = useRef(v),
    [bl, setBl] = useState(""),
    set = q => {
      setV(x => ({
        ...x,
        ...q
      }));
      setBl("");
    };
  if (!c || !r) return null;
  const zm = JSON.stringify(v) !== JSON.stringify(v0.current),
    zero = c.paid && !+c.amount,
    id = r.id,
    k = c.dueDate,
    zam = () => zamknij(o.id);
  const zap = () => {
    if (!zero && !(+v.kw > 0)) {
      setBl("kw");
      say("Wpisz kwotę", "dzwonek");
      return;
    }
    if (v.od !== k && r.cycles.some(x => x !== c && x.dueDate === v.od)) {
      setBl("od");
      say("Od tego dnia jest już inny miesiąc", "dzwonek");
      return;
    }
    if (act("okres", [id, k, {
      amount: +v.kw || 0,
      dueDate: v.od,
      note: v.note.trim(),
      ...(c.paid && !zero ? {
        paidDate: v.data,
        how: v.how,
        doc: v.doc
      } : {})
    }], "Zapisane")) zam();
  };
  const st = zm ? /*#__PURE__*/React.createElement(Btn, {
    onClick: zap
  }, "Zapisz") : c.cancelled ? /*#__PURE__*/React.createElement(Btn, {
    onClick: () => act("okres", [id, k, {
      cancelled: false
    }], "Miesiąc wraca") && zam()
  }, "Przywr\xF3\u0107 miesi\u0105c") : zero ? /*#__PURE__*/React.createElement(Btn, {
    onClick: () => act("okresZero", [id, k, false], "Miesiąc do zapłaty") && zam()
  }, "Przywr\xF3\u0107 op\u0142at\u0119") : c.stary ? /*#__PURE__*/React.createElement(Btn, {
    onClick: () => act("okres", [id, k, {
      stary: false
    }], "Miesiąc do zapłaty") && zam()
  }, "Jednak do zap\u0142aty") : c.paid ? null : /*#__PURE__*/React.createElement(Btn, {
    ik: "ok",
    onClick: e => {
      zam();
      otworz("wplata", {
        rid: id,
        tylko: k
      }, e);
    }
  }, "Wp\u0142acone, ", F.zg(c.amount));
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: L.kod(s, r),
    stopka: st
  }, /*#__PURE__*/React.createElement("div", {
    className: "notg"
  }, /*#__PURE__*/React.createElement("h1", null, F.dm(v.od), " \u2013 ", F.dm(dod(v.od, 30))), /*#__PURE__*/React.createElement("small", null, r.patientName, c.cancelled ? ", miesiąc pominięty" : zero ? ", bez opłaty" : c.stary ? ", niezapłacony" : c.paid ? ", zapłacone " + F.dm(c.paidDate || k) : k < T ? ", " + F.po(k) : "")), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, c.paid && !zero && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(JakZ, {
    v: v.how,
    set: x => set({
      how: x
    })
  }), /*#__PURE__*/React.createElement(Seg, {
    v: v.doc,
    set: x => set({
      doc: x
    }),
    o: DOKW,
    op: "Paragon, faktura albo nic"
  })), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, !zero && /*#__PURE__*/React.createElement(Pole, {
    l: "Kwota",
    kl: bl === "kw" && "blad"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.kw,
    set: x => set({
      kw: x
    }),
    op: "Kwota za miesi\u0105c"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Od dnia",
    kl: bl === "od" && "blad"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.od,
    set: x => set({
      od: x
    }),
    op: "pocz\u0105tek miesi\u0105ca"
  })), c.paid && !zero && /*#__PURE__*/React.createElement(Pole, {
    l: "Data wp\u0142aty"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.data,
    set: x => set({
      data: x
    }),
    op: "data wp\u0142aty"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Notatka",
    kl: "pole-n"
  }, /*#__PURE__*/React.createElement(Rosnie, {
    v: v.note,
    set: x => set({
      note: x
    }),
    op: "Notatka do miesi\u0105ca",
    ph: "dopisz"
  }))), !c.paid && !c.cancelled && !c.stary && /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: () => act("okres", [id, k, {
      cancelled: true
    }], "Miesiąc pominięty") && zam()
  }, "Pomi\u0144 miesi\u0105c"), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: () => act("okresZero", [id, k, true], "Bez opłaty") && zam()
  }, "Bez op\u0142aty, NFZ")), c.paid && !zero && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "cofnij",
    onClick: () => {
      const f = s.finances.find(x => x.sourceId === okrSrc(id, k));
      pytaj({
        t: "Cofnąć wpłatę?",
        op: F.zg(c.amount) + " wróci do zapłaty.",
        tak: "Cofnij",
        fn: () => {
          act(f ? "wplataUsun" : "okres", f ? [f.id] : [id, k, {
            paid: false,
            paidDate: null
          }], "Wpłata cofnięta");
          zam();
        }
      });
    }
  }, "Cofnij wp\u0142at\u0119"), r.cycles.length > 1 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć miesiąc?",
      op: F.dm(k) + " – " + F.dm(dod(k, 30)) + (c.paid && !zero ? ". Zniknie też wpłata " + F.zg(c.amount) + "." : ""),
      fn: () => {
        act("okresUsun", [id, k], "Miesiąc usunięty");
        zam();
      }
    })
  }, "Usu\u0144 miesi\u0105c")));
}

/* jedna wpłata: poprawka albo wpis dodany ręcznie */
const KATR = [["Wypożyczalnia", "Wypożyczenie"], ["Wizyta", "Wizyta"], ["Wózek", "Wózek NFZ"], ["Inne", "Inne"]];
function OWplataPopraw({
  o
}) {
  const {
      s,
      act,
      zamknij,
      otworz,
      pytaj,
      say
    } = useA(),
    f = o.p.id ? useRzecz(o, s.finances.find(x => x.id === o.p.id)) : null,
    [v, setV] = useState(() => f ? {
      kw: String(f.amount),
      date: f.date,
      how: f.how || "",
      doc: f.doc || "",
      description: f.description || "",
      category: f.category || "Inne"
    } : {
      kw: "",
      date: o.p.date || T,
      how: JAK0,
      doc: "Paragon",
      description: "",
      category: "Inne"
    }),
    [bl, setBl] = useState(false),
    set = q => {
      setV(x => ({
        ...x,
        ...q
      }));
      setBl(false);
    };
  if (o.p.id && !f) return null;
  const src = zrod(f),
    recz = !src,
    r = f && L.wypDla(s, f),
    w = src.startsWith("visit-") && s.visits.find(x => "visit-" + x.id === src),
    n = src.startsWith("wozek-") && s.nfz.find(x => "wozek-" + x.id === src),
    m = src.startsWith("sprzedaz-") && s.machines.find(x => "sprzedaz-" + x.id === src),
    cel = r ? ["wypozyczenie", r.id, r.patientName, L.kod(s, r)] : w ? ["wizytaK", w.id, w.patientName, "wizyta " + F.dm(w.date)] : n ? ["nfz", n.id, n.patientName, "wózek na NFZ"] : m ? ["sztuka", m.id, "Sprzedaż sprzętu", L.szN(m)] : null;
  const zap = () => {
    if (!(+v.kw > 0)) {
      setBl(true);
      say("Wpisz kwotę", "dzwonek");
      return;
    }
    const p = {
      amount: +v.kw,
      date: v.date,
      how: v.how,
      doc: v.doc,
      ...(recz ? {
        description: v.description.trim() || (KATR.find(x => x[0] === v.category) || [0, "Wpływ"])[1],
        category: v.category
      } : {})
    };
    if (act(f ? "wplataZmien" : "wplywReczny", f ? [f.id, p] : [p], f ? "Zapisane" : "Dodane, " + F.zg(+v.kw))) zamknij(o.id);
  };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: f ? "Wpłata" : "Nowy wpływ",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam"
  }, cel && /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, cel[0] === "sztuka" ? /*#__PURE__*/React.createElement(Wiersz, {
    t: cel[2],
    d: cel[3]
  }) : /*#__PURE__*/React.createElement(Wiersz, {
    t: cel[2],
    d: cel[3],
    kl: "lk",
    onClick: e => otworz(cel[0], {
      id: cel[1]
    }, e)
  })), /*#__PURE__*/React.createElement("div", {
    className: cx("ram-k", bl && "blad")
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.kw,
    set: x => set({
      kw: x
    }),
    op: "Kwota",
    ph: "0"
  })), recz && /*#__PURE__*/React.createElement(Plki, {
    v: v.category,
    set: x => set({
      category: x
    }),
    o: KATR.some(x => x[0] === v.category) ? KATR : KATR.concat([[v.category, v.category]]),
    op: "Za co"
  }), /*#__PURE__*/React.createElement(JakZ, {
    v: v.how,
    set: x => set({
      how: x
    })
  }), /*#__PURE__*/React.createElement(Seg, {
    v: v.doc,
    set: x => set({
      doc: x
    }),
    o: DOKW,
    op: "Paragon, faktura albo nic"
  }), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Dzie\u0144"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.date,
    set: x => set({
      date: x
    }),
    op: "wp\u0142ata"
  })), recz && /*#__PURE__*/React.createElement(Pole, {
    l: "Opis"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.description,
    set: x => set({
      description: x
    }),
    op: "Opis",
    placeholder: "dopisz"
  }))), f && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć wpłatę?",
      op: F.zg(f.amount) + ", " + F.dm(f.date) + (r || w ? ". Wróci do zapłaty." : n ? ". Wózek wróci do otwartych." : ""),
      fn: () => act("wplataUsun", [f.id], "Wpłata usunięta")
    })
  }, "Usu\u0144 wp\u0142at\u0119")));
}

/* sztuka: poprawka, wycofanie i wpis serwisowy */
const RODZS = ["Przegląd", "Naprawa", "Wymiana części", "Kalibracja", "Czyszczenie", "Inne"];
function PolaSerwisu({
  v,
  set
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Plki, {
    v: v.rodz,
    set: x => set({
      rodz: x
    }),
    o: RODZS.includes(v.rodz) ? RODZS : RODZS.concat(v.rodz),
    op: "Rodzaj"
  }), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Co zrobione"
  }, /*#__PURE__*/React.createElement(Rosnie, {
    v: v.opis,
    set: x => set({
      opis: x
    }),
    op: "Co zrobione",
    ph: "dopisz"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Koszt"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.koszt,
    set: x => set({
      koszt: x
    }),
    op: "Koszt",
    ph: "0"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Dzie\u0144"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.data,
    set: x => set({
      data: x
    }),
    op: "serwis"
  }))));
}
function OSerwis({
  o
}) {
  const {
      s,
      act,
      zamknij,
      pytaj
    } = useA(),
    m = L.szt(s, o.p.id),
    x = useRzecz(o, m && m.serviceLog.find(q => q.id === o.p.sid)),
    [v, setV] = useState(() => x && {
      rodz: x.kind || x.type || "Inne",
      opis: x.desc && x.desc !== (x.kind || x.type) ? x.desc : x.notes || "",
      koszt: +x.cost ? String(x.cost) : "",
      data: x.date || T
    });
  if (!m || !x) return null;
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Serwis",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: () => {
        if (act("serwisZmien", [m.id, x.id, v], "Zapisane")) zamknij(o.id);
      }
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "notg"
  }, /*#__PURE__*/React.createElement("h1", null, nazT(m.type)), /*#__PURE__*/React.createElement("small", null, m.code)), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement(PolaSerwisu, {
    v: v,
    set: q => setV({
      ...v,
      ...q
    })
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć wpis serwisowy?",
      op: (x.desc || x.type) + ", " + F.dm(x.date),
      fn: () => {
        act("serwisZmien", [m.id, x.id, null], "Usunięte");
        zamknij(o.id);
      }
    })
  }, "Usu\u0144 wpis")));
}
function OSztukaPopraw({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say
    } = useA(),
    m = useRzecz(o, L.szt(s, o.p.id)),
    [v, setV] = useState(() => m && {
      code: m.code || "",
      serialNo: m.serialNo || "",
      purchaseDate: m.purchaseDate || "",
      price: +m.price ? String(m.price) : "",
      lastServiceDate: m.lastServiceDate || "",
      co: m.servicePeriodDays || 365,
      notes: m.notes || ""
    }),
    [bl, setBl] = useState(false),
    set = q => {
      setV(x => ({
        ...x,
        ...q
      }));
      setBl(false);
    };
  if (!m) return null;
  const k = L.rodz(m.type),
    zap = () => {
      if (!v.code.trim() || L.kodZajety(s, v.code, m.id)) {
        setBl(true);
        say(v.code.trim() ? "Ten numer ma już inna sztuka" : "Wpisz numer", "dzwonek");
        return;
      }
      if (act("sztuka", [{
        id: m.id,
        code: v.code.trim(),
        serialNo: v.serialNo.trim(),
        purchaseDate: v.purchaseDate,
        price: +v.price || 0,
        notes: v.notes.trim(),
        ...(k === "cpm" ? {
          lastServiceDate: v.lastServiceDate,
          servicePeriodDays: +v.co || 365
        } : {})
      }], "Zapisane")) zamknij(o.id);
    };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Popraw dane",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "notg"
  }, /*#__PURE__*/React.createElement("h1", null, SP[k].n, " ", m.code), /*#__PURE__*/React.createElement("small", null, nazT(m.type))), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Numer",
    kl: bl && "blad"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.code,
    set: x => set({
      code: x
    }),
    op: "Numer",
    autoCapitalize: "characters"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Numer fabryczny"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.serialNo,
    set: x => set({
      serialNo: x
    }),
    op: "Numer fabryczny",
    placeholder: "dopisz"
  })), /*#__PURE__*/React.createElement(DataPole, {
    l: "Kupiono",
    v: v.purchaseDate,
    set: x => set({
      purchaseDate: x
    })
  }), /*#__PURE__*/React.createElement(Pole, {
    l: "Cena zakupu"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.price,
    set: x => set({
      price: x
    }),
    op: "Cena zakupu"
  })), k === "cpm" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(DataPole, {
    l: "Ostatni przegl\u0105d",
    v: v.lastServiceDate,
    set: x => set({
      lastServiceDate: x
    })
  }), /*#__PURE__*/React.createElement(Pole, {
    l: "Przegl\u0105d co"
  }, /*#__PURE__*/React.createElement("label", {
    className: "cm cm-3"
  }, /*#__PURE__*/React.createElement("input", {
    inputMode: "numeric",
    value: v.co,
    "aria-label": "Przegl\u0105d co ile dni",
    onChange: e => set({
      co: e.target.value.replace(/\D/g, "").slice(0, 4)
    })
  }), /*#__PURE__*/React.createElement("small", null, "dni")))), /*#__PURE__*/React.createElement(Pole, {
    l: "Notatka",
    kl: "pole-n"
  }, /*#__PURE__*/React.createElement(Rosnie, {
    v: v.notes,
    set: x => set({
      notes: x
    }),
    op: "Notatka do sztuki",
    ph: "dopisz"
  })))));
}
const POWODY = ["sprzedane", "zepsute", "zgubione", "oddane"];
function OWycofaj({
  o
}) {
  const {
      s,
      act,
      zamknij,
      okna
    } = useA(),
    m = useRzecz(o, L.szt(s, o.p.id)),
    [v, setV] = useState({
      data: T,
      powod: "",
      cena: "",
      jak: JAK0
    }),
    set = q => setV({
      ...v,
      ...q
    });
  if (!m) return null;
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: "Wycofaj z magazynu",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: () => {
        if (act("wycofaj", [m.id, v], m.code + " wycofane")) okna.filter(x => x.id === o.id || x.typ === "sztuka").forEach(x => zamknij(x.id));
      }
    }, "Wycofaj")
  }, /*#__PURE__*/React.createElement(Plki, {
    v: v.powod,
    set: x => set({
      powod: x === v.powod ? "" : x
    }),
    o: POWODY,
    op: "Pow\xF3d"
  }), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Sztuka"
  }, L.szN(m)), /*#__PURE__*/React.createElement(Pole, {
    l: "Dzie\u0144"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.data,
    set: x => set({
      data: x
    }),
    op: "wycofanie"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Pow\xF3d"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.powod,
    set: x => set({
      powod: x
    }),
    op: "Pow\xF3d",
    placeholder: "dopisz"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Sprzedane za"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.cena,
    set: x => set({
      cena: x
    }),
    op: "Cena sprzeda\u017Cy",
    ph: "0"
  }))), +v.cena > 0 && /*#__PURE__*/React.createElement(JakZ, {
    v: v.jak,
    set: x => set({
      jak: x
    }),
    op: "Jak zap\u0142acone"
  }));
}

/* za co: kategoria, a pod nią podkategoria; firma = same koszty firmy */
function ZaCo({
  typ,
  firma,
  v,
  set
}) {
  const {
      s
    } = useA(),
    l = L.katy(s, typ),
    k = firma === false ? l.filter(c => !jestFirma(c)) : l,
    c = firma ? l.find(jestFirma) : l.find(x => x.name === v.cat),
    dol = (a, x) => x && !a.includes(x) ? a.concat(x) : a,
    subs = dol(c ? c.subs : firma ? ["Paliwo", "Marketing szyny", "Części", "Podatek", "ZUS", "Inne"] : [], v.subcat);
  return /*#__PURE__*/React.createElement(React.Fragment, null, !firma && /*#__PURE__*/React.createElement(Plki, {
    v: v.cat,
    set: x => set({
      cat: x,
      subcat: ""
    }),
    o: dol(k.map(x => x.name), v.cat),
    op: "Za co"
  }), subs.length > 0 && /*#__PURE__*/React.createElement(Plki, {
    v: v.subcat,
    set: x => set({
      subcat: x === v.subcat && !firma ? "" : x
    }),
    o: subs,
    op: firma ? "Za co" : "Dokładniej"
  }));
}
const Vat = ({
  v,
  set
}) => {
  const [byl, setByl] = useState(""),
    n = +v.kw;
  return !/Marketing|Reklama/i.test(v.subcat) ? null : byl && +v.kw === Math.round(+byl * 123) / 100 ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk vat on",
    onClick: () => {
      set({
        kw: byl
      });
      setByl("");
    }
  }, "Z VAT 23%, cofnij") : /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk vat",
    disabled: !(n > 0),
    onClick: () => {
      setByl(String(v.kw));
      set({
        kw: String(Math.round(n * 123) / 100)
      });
    }
  }, "Dodaj VAT 23%");
};
function NowyKoszt({
  typ,
  firma,
  zapisz,
  zostaw,
  ym
}) {
  const {
      s,
      say
    } = useA(),
    [v, setV] = useState({
      kw: "",
      cat: firma ? nazFirmy(s) : "",
      subcat: "",
      op: "",
      data: ym === YM ? T : ym + "-" + dwa(dniW(ym))
    }),
    set = q => setV(x => ({
      ...x,
      ...q
    }));
  return /*#__PURE__*/React.createElement("div", {
    className: "ramka"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ram-k"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.kw,
    set: x => set({
      kw: x
    }),
    op: "Kwota",
    ph: "0"
  })), /*#__PURE__*/React.createElement(ZaCo, {
    typ: typ,
    firma: firma,
    v: v,
    set: set
  }), /*#__PURE__*/React.createElement(Vat, {
    v: v,
    set: set
  }), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Opis"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.op,
    set: x => set({
      op: x
    }),
    op: "Opis",
    placeholder: "dopisz"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Dzie\u0144"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.data,
    set: x => set({
      data: x
    }),
    op: "koszt"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: zostaw
  }, "Zostaw"), /*#__PURE__*/React.createElement(Btn, {
    onClick: () => {
      const brak = firma ? !v.subcat : !v.cat;
      if (!+v.kw || brak) {
        say(!+v.kw ? "Wpisz kwotę" : "Wybierz, za co", "dzwonek");
        return;
      }
      zapisz({
        typ,
        cat: v.cat,
        subcat: v.subcat,
        desc: v.op.trim() || v.subcat || v.cat,
        amount: +v.kw,
        date: v.data
      });
    }
  }, "Zapisz")));
}
/* wpis z budżetu; przy stałej opłacie zmiana dotyczy tylko tego miesiąca */
function OKosztPopraw({
  o
}) {
  const {
      s,
      act,
      zamknij,
      otworz,
      pytaj,
      say
    } = useA(),
    {
      ym,
      id
    } = o.p,
    w = ["expense", "income"].flatMap(t => ((s.budget.months[ym] || {})[t === "income" ? "income" : "expenses"] || []).concat(L.stale(s, ym, t)).map(x => ({
      x,
      t
    }))).find(q => q.x.id === id),
    z = useRzecz(o, w),
    [v, setV] = useState(() => z && {
      kw: String(Math.round(z.x.amount * 100) / 100),
      cat: z.x.cat,
      subcat: z.x.subcat || "",
      op: z.x.desc || "",
      data: z.x.date
    }),
    set = q => setV(x => ({
      ...x,
      ...q
    }));
  if (!z) return null;
  const {
      x,
      t
    } = z,
    fir = jestFirma(x),
    zam = () => zamknij(o.id),
    rec = x.stale && s.budget.recurring.find(r => r.id === x.rid),
    tyg = rec && rec.cycle === "weekly";
  const zap = () => {
    if (!+v.kw && !x.stale) {
      say("Wpisz kwotę", "dzwonek");
      return;
    }
    if (x.stale ? act("stalyMies", [ym, x.rid, {
      amount: tyg ? +v.kw * 12 / 52 : +v.kw || 0,
      desc: v.op.trim()
    }], "Zmienione " + F.wm(ym)) : act("kosztZmien", [ym, id, {
      typ: t,
      cat: v.cat,
      subcat: v.subcat,
      desc: v.op.trim(),
      amount: +v.kw,
      date: v.data
    }], "Zapisane")) zam();
  };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: x.stale ? "Tylko " + F.mies(ym) : t === "income" ? "Przychód" : fir ? "Koszt" : "Wydatek",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ram-k"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.kw,
    set: q => set({
      kw: q
    }),
    op: "Kwota",
    ph: "0"
  })), !x.stale && /*#__PURE__*/React.createElement(ZaCo, {
    typ: t,
    firma: fir,
    v: v,
    set: set
  }), t === "expense" && /*#__PURE__*/React.createElement(Vat, {
    v: v,
    set: set
  }), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Opis"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.op,
    set: q => set({
      op: q
    }),
    op: "Opis",
    placeholder: "dopisz"
  })), x.stale ? /*#__PURE__*/React.createElement(Pole, {
    l: "Zwykle"
  }, rec ? F.zg(tyg ? rec.amount * 52 / 12 : rec.amount) : "") : /*#__PURE__*/React.createElement(Pole, {
    l: "Dzie\u0144"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.data,
    set: q => set({
      data: q
    }),
    op: "koszt"
  }))), x.stale && /*#__PURE__*/React.createElement("div", {
    className: x.zm ? "dwa" : ""
  }, x.zm && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    ik: "cofnij",
    onClick: () => act("stalyMies", [ym, x.rid, null], "Wraca zwykła kwota") && zam()
  }, "Zwyk\u0142a kwota"), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: !x.zm,
    ik: "przedl",
    onClick: () => {
      zam();
      otworz("staly", {
        id: x.rid
      });
    }
  }, "Zmie\u0144 na sta\u0142e")), !x.stale && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: t === "income" ? "Usunąć przychód?" : fir ? "Usunąć koszt?" : "Usunąć wydatek?",
      op: (x.desc || x.cat) + ", " + F.zg(x.amount),
      fn: () => {
        act("kosztUsun", [ym, id], "Usunięte");
        zam();
      }
    })
  }, "Usu\u0144")));
}

/* stałe opłaty i wpływy: dopisują się same */
const naMies = r => (+r.amount || 0) * (r.cycle === "weekly" ? 52 / 12 : 1);
const trwaSt = r => !r.endMonth || r.endMonth.slice(0, 7) >= YM;
function OStale({
  o
}) {
  const {
      s,
      otworz
    } = useA(),
    [typ, setTyp] = useState(o.p.typ || "expense"),
    l = s.budget.recurring.filter(r => r.type === typ).sort((a, b) => trwaSt(b) - trwaSt(a) || (a.dayOfMonth || 1) - (b.dayOfMonth || 1)),
    W = (r, i) => /*#__PURE__*/React.createElement(Wiersz, {
      key: r.id,
      i: i,
      t: r.desc || r.subcat || r.cat,
      d: [r.cat, r.cycle === "weekly" ? "co tydzień" : (r.dayOfMonth || 1) + ". dnia", !trwaSt(r) ? "do " + F.mies(r.endMonth.slice(0, 7)) : (r.startMonth || "") > YM ? "od " + F.mies(r.startMonth.slice(0, 7)) : r.endMonth ? "do " + F.mies(r.endMonth.slice(0, 7)) : ""].filter(Boolean).join(", "),
      p: F.zg(r.amount),
      onClick: e => otworz("staly", {
        id: r.id
      }, e)
    }),
    a = l.filter(trwaSt),
    b = l.filter(r => !trwaSt(r)),
    n = e => otworz("staly", {
      typ
    }, e);
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Sta\u0142e",
    prawo: /*#__PURE__*/React.createElement(Ikp, {
      ik: "plus",
      op: "Dodaj sta\u0142\u0105 pozycj\u0119",
      className: "gl",
      onClick: n
    })
  }, /*#__PURE__*/React.createElement("div", {
    className: "wielka"
  }, /*#__PURE__*/React.createElement("b", null, F.zl(suma(a.filter(r => (r.startMonth || "") <= YM), naMies))), /*#__PURE__*/React.createElement("small", null, typ === "income" ? "wpływa" : "schodzi", " co miesi\u0105c")), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement(Seg, {
    v: typ,
    set: setTyp,
    o: [["expense", "Opłaty"], ["income", "Wpływy"]],
    op: "Op\u0142aty albo wp\u0142ywy"
  }), l.length ? /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, a.map(W)) : /*#__PURE__*/React.createElement(Pusto, {
    t: "Nic tu nie ma",
    b: "Dodaj",
    fn: n
  }), b.length > 0 && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Zako\u0144czone"), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, b.map(W)))));
}
const KrokM = ({
  v,
  set,
  min,
  op
}) => /*#__PURE__*/React.createElement("div", {
  className: "krok"
}, /*#__PURE__*/React.createElement(Ikp, {
  ik: "l",
  op: "Miesiąc wcześniej, " + op,
  disabled: !!min && v <= min,
  onClick: () => set(ymDod(v, -1))
}), /*#__PURE__*/React.createElement("b", null, F.mies(v)), /*#__PURE__*/React.createElement(Ikp, {
  ik: "p",
  op: "Miesiąc później, " + op,
  onClick: () => set(ymDod(v, 1))
}));
function OStaly({
  o
}) {
  const {
      s,
      act,
      zamknij,
      pytaj,
      say
    } = useA(),
    r = o.p.id ? useRzecz(o, s.budget.recurring.find(x => x.id === o.p.id)) : null,
    [v, setV] = useState(() => r ? {
      typ: r.type,
      kw: String(r.amount),
      cat: r.cat,
      subcat: r.subcat || "",
      op: r.desc || "",
      cykl: r.cycle === "weekly" ? "weekly" : "monthly",
      dz: r.dayOfMonth || 1,
      od: (r.startMonth || "").slice(0, 7) > "2000" ? r.startMonth.slice(0, 7) : "",
      doo: (r.endMonth || "").slice(0, 7)
    } : {
      typ: o.p.typ || "expense",
      kw: "",
      cat: "",
      subcat: "",
      op: "",
      cykl: "monthly",
      dz: 10,
      od: YM,
      doo: ""
    }),
    [bl, setBl] = useState(false),
    set = q => {
      setV(x => ({
        ...x,
        ...q
      }));
      setBl(false);
    };
  if (o.p.id && !r) return null;
  const zam = () => zamknij(o.id);
  const zap = () => {
    if (!+v.kw || !v.cat) {
      setBl(!+v.kw);
      say(!+v.kw ? "Wpisz kwotę" : "Wybierz, za co", "dzwonek");
      return;
    }
    if (act("staly", [{
      ...(r ? {
        id: r.id
      } : {}),
      type: v.typ,
      amount: +v.kw,
      cat: v.cat,
      subcat: v.subcat,
      desc: v.op.trim() || v.subcat || v.cat,
      cycle: v.cykl,
      dayOfMonth: v.dz,
      startMonth: v.od || (r ? r.startMonth || "0000-00" : YM),
      endMonth: v.doo
    }], "Zapisane")) zam();
  };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: r ? "Stała pozycja" : "Nowa stała pozycja",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam"
  }, !r && /*#__PURE__*/React.createElement(Seg, {
    v: v.typ,
    set: x => set({
      typ: x,
      cat: "",
      subcat: ""
    }),
    o: [["expense", "Opłata"], ["income", "Wpływ"]],
    op: "Op\u0142ata albo wp\u0142yw"
  }), /*#__PURE__*/React.createElement("div", {
    className: cx("ram-k", bl && "blad")
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.kw,
    set: x => set({
      kw: x
    }),
    op: "Kwota",
    ph: "0"
  })), /*#__PURE__*/React.createElement(ZaCo, {
    typ: v.typ,
    v: v,
    set: set
  }), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Opis"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.op,
    set: x => set({
      op: x
    }),
    op: "Opis",
    placeholder: "dopisz"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Jak cz\u0119sto"
  }, /*#__PURE__*/React.createElement(Plki, {
    v: v.cykl,
    set: x => set({
      cykl: x
    }),
    o: [["monthly", "co miesiąc"], ["weekly", "co tydzień"]],
    op: "Jak cz\u0119sto"
  })), v.cykl === "monthly" && /*#__PURE__*/React.createElement(Pole, {
    l: "Dzie\u0144 miesi\u0105ca"
  }, /*#__PURE__*/React.createElement(Krok, {
    v: v.dz,
    set: x => set({
      dz: Math.min(28, x)
    }),
    k: 1,
    min: 1,
    op: "dzie\u0144 miesi\u0105ca"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Od"
  }, v.od ? /*#__PURE__*/React.createElement(KrokM, {
    v: v.od,
    set: x => set({
      od: x,
      doo: v.doo && v.doo < x ? x : v.doo
    }),
    op: "pocz\u0105tek"
  }) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => set({
      od: YM
    })
  }, "od pocz\u0105tku")), /*#__PURE__*/React.createElement(Pole, {
    l: "Do"
  }, v.doo ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(KrokM, {
    v: v.doo,
    min: v.od,
    set: x => set({
      doo: x
    }),
    op: "koniec"
  }), /*#__PURE__*/React.createElement(Ikp, {
    ik: "x",
    op: "Bez ko\u0144ca",
    onClick: () => set({
      doo: ""
    })
  })) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => set({
      doo: v.od > YM ? v.od : YM
    })
  }, "bez ko\u0144ca"))), r && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć „" + (r.desc || r.cat) + "”?",
      opcje: [["Od tego miesiąca", () => {
        if ((r.startMonth || "").slice(0, 7) >= YM) act("stalyUsun", [r.id], "Usunięte");else act("staly", [{
          id: r.id,
          endMonth: ymDod(YM, -1)
        }], "Kończy się na " + F.mies(ymDod(YM, -1)));
        zam();
      }], ["Całkiem, też z minionych miesięcy", () => {
        act("stalyUsun", [r.id], "Usunięte");
        zam();
      }]]
    })
  }, "Usu\u0144")));
}

/* kategorie i podkategorie budżetu */
function OKategorie({
  o
}) {
  const {
      s,
      otworz
    } = useA(),
    [typ, setTyp] = useState(o.p.typ || "expense"),
    n = e => otworz("kategoria", {
      typ
    }, e);
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Kategorie",
    prawo: /*#__PURE__*/React.createElement(Ikp, {
      ik: "plus",
      op: "Dodaj kategori\u0119",
      className: "gl",
      onClick: n
    })
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam"
  }, /*#__PURE__*/React.createElement(Seg, {
    v: typ,
    set: setTyp,
    o: [["expense", "Wydatki"], ["income", "Przychody"]],
    op: "Wydatki albo przychody"
  }), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, L.katy(s, typ).map((c, i) => /*#__PURE__*/React.createElement(Wiersz, {
    key: c.name,
    i: i,
    t: c.name,
    d: c.subs.join(", "),
    kl: "lk",
    onClick: e => otworz("kategoria", {
      typ,
      n: c.name
    }, e)
  })))));
}
function OKategoria({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say,
      pytaj
    } = useA(),
    {
      typ,
      n
    } = o.p,
    l = L.katy(s, typ),
    c = n ? useRzecz(o, l.find(x => x.name === n)) : null,
    [v, setV] = useState(() => ({
      name: c ? c.name : "",
      subs: c ? c.subs.map(x => [x, x]) : []
    }));
  if (n && !c) return null;
  const fir = c && typ === "expense" && jestFirma(c),
    inne = l.filter(x => x.name !== n),
    zam = () => zamknij(o.id),
    ile = suma(Object.values(s.budget.months), m => (m[typ === "income" ? "income" : "expenses"] || []).filter(x => x.cat === n).length) + s.budget.recurring.filter(r => r.type === typ && r.cat === n).length;
  const zap = () => {
    const nz = v.name.trim();
    if (!nz || inne.some(x => x.name.toLowerCase() === nz.toLowerCase())) {
      say(nz ? "Taka kategoria już jest" : "Wpisz nazwę", "dzwonek");
      return;
    }
    if (act("katZapisz", [typ, n || "", v], "Zapisane")) zam();
  };
  const us = d => {
    act("katUsun", [typ, n, d], "Kategoria usunięta");
    zam();
  };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: n ? "Kategoria" : "Nowa kategoria",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "gorne"
  }, fir ? /*#__PURE__*/React.createElement("h1", {
    className: "duzy"
  }, c.name) : /*#__PURE__*/React.createElement(Wpis, {
    v: v.name,
    set: x => setV({
      ...v,
      name: x
    }),
    op: "Nazwa kategorii",
    placeholder: "Nazwa",
    className: "duzy"
  })), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Podkategorie"), /*#__PURE__*/React.createElement("div", {
    className: "kont jeden"
  }, v.subs.map(([a, b], i) => /*#__PURE__*/React.createElement("div", {
    key: i
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: b,
    set: x => setV({
      ...v,
      subs: v.subs.map((q, j) => j === i ? [a, x] : q)
    }),
    op: "Podkategoria " + (i + 1),
    placeholder: "nazwa"
  }), /*#__PURE__*/React.createElement(Ikp, {
    ik: "x",
    op: "Usuń podkategorię " + (i + 1),
    onClick: () => setV({
      ...v,
      subs: v.subs.filter((_, j) => j !== i)
    })
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => setV({
      ...v,
      subs: v.subs.concat([["", ""]])
    })
  }, "Dodaj")), n && !fir && inne.length > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj(ile ? {
      t: "Usunąć „" + n + "”?",
      op: ile + " " + odm(ile, "wpis", "wpisy", "wpisów") + ". Dokąd " + (ile === 1 ? "go" : "je") + " przenieść?",
      opcje: inne.filter(x => !jestFirma(x)).slice(0, 8).map(x => [x.name, () => us(x.name)])
    } : {
      t: "Usunąć „" + n + "”?",
      fn: () => us(inne[0].name)
    })
  }, "Usu\u0144 kategori\u0119")));
}

/* majątek: stan na dziś albo dawny zapis */
const KATM = KATM0;
const WAL = {
  PLN: "zł",
  EUR: "€",
  USD: "$",
  GBP: "£",
  CHF: "CHF"
};
const katM = (s, k) => {
  const c = (s.wealth.categories || {})[k];
  return c && c.length ? c.map(x => [x.id, x.name]) : KATM[k];
};
function OMajKat({
  o
}) {
  const {
      s,
      act,
      pytaj
    } = useA(),
    [n, setN] = useState({}),
    lis = k => katM(s, k).map(x => ({
      id: x[0],
      name: x[1]
    })),
    uz = (k, id) => suma(s.wealth.snapshots, w => (w[k] || []).filter(a => a.categoryId === id).length),
    dod1 = (e, k) => {
      e.preventDefault();
      if ((n[k] || "").trim() && act("majKat", [k, lis(k).concat({
        id: "c" + nid(),
        name: n[k].trim()
      })], "Dodane")) setN({
        ...n,
        [k]: ""
      });
    };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Rodzaje w maj\u0105tku"
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam"
  }, [["assets", "Co mam"], ["liabilities", "Do spłaty"]].map(([k, t]) => {
    const l = lis(k);
    return /*#__PURE__*/React.createElement("section", {
      key: k
    }, /*#__PURE__*/React.createElement("h3", {
      className: "gr"
    }, t), /*#__PURE__*/React.createElement("div", {
      className: "lista"
    }, l.map((c, i) => /*#__PURE__*/React.createElement("div", {
      key: c.id,
      className: "kol-w"
    }, /*#__PURE__*/React.createElement(Notka, {
      v: c.name,
      set: v => v.trim() && act("majKat", [k, l.map(x => x.id === c.id ? {
        ...x,
        name: v.trim()
      } : x)], "Zapisane"),
      op: "Nazwa, " + c.name
    }), /*#__PURE__*/React.createElement(Ikp, {
      ik: "dol",
      className: "obr cichy",
      op: "Wyżej, " + c.name,
      disabled: !i,
      onClick: () => act("majKat", [k, przesun(l, i, -1)])
    }), /*#__PURE__*/React.createElement(Ikp, {
      ik: "dol",
      className: "cichy",
      op: "Niżej, " + c.name,
      disabled: i === l.length - 1,
      onClick: () => act("majKat", [k, przesun(l, i, 1)])
    }), /*#__PURE__*/React.createElement(Ikp, {
      ik: "kosz",
      className: "cichy",
      op: "Usuń, " + c.name,
      disabled: l.length < 2,
      onClick: () => pytaj({
        t: "Usunąć „" + c.name + "”?",
        op: uz(k, c.id) ? "Jest w zapisach, " + uz(k, c.id) + " " + odm(uz(k, c.id), "raz", "razy", "razy") + ". Pozycje zostaną, tylko bez rodzaju." : "",
        fn: () => act("majKat", [k, l.filter(x => x.id !== c.id)], "Usunięte")
      })
    })))), /*#__PURE__*/React.createElement("form", {
      className: "pasek",
      onSubmit: e => dod1(e, k)
    }, /*#__PURE__*/React.createElement(Wpis, {
      v: n[k] || "",
      set: v => setN({
        ...n,
        [k]: v
      }),
      op: "Nowy rodzaj, " + t.toLowerCase(),
      placeholder: "Nowy rodzaj",
      enterKeyHint: "done"
    }), /*#__PURE__*/React.createElement(Btn, {
      dr: true,
      onClick: e => dod1(e, k)
    }, "Dodaj")));
  })));
}
function OMajatek({
  o
}) {
  const {
      s,
      act,
      zamknij,
      pytaj,
      otworz,
      say
    } = useA(),
    sn = s.wealth.snapshots,
    st = o.p.id ? useRzecz(o, sn.find(x => x.id === o.p.id)) : sn[0],
    [w, setW] = useState(() => st ? {
      ...st,
      id: o.p.id || nid(),
      date: o.p.id ? st.date : T,
      note: o.p.id ? st.note : ""
    } : {
      id: nid(),
      date: T,
      note: "",
      exchangeRates: {},
      assets: [],
      liabilities: []
    }),
    [e, setE] = useState(null);
  if (o.p.id && !st) return null;
  const kto = (k, id, q) => setW(x => ({
      ...x,
      [k]: x[k].map(a => a.id === id ? {
        ...a,
        ...q
      } : a)
    })),
    obce = [...new Set(w.assets.concat(w.liabilities).map(a => a.currency || "PLN"))].filter(x => x !== "PLN");
  const zapE = () => {
    if (!e.name.trim()) {
      say("Wpisz nazwę", "dzwonek");
      return;
    }
    const n = {
      id: e.id || nid(),
      categoryId: e.categoryId,
      name: e.name.trim(),
      amount: +e.amount || 0,
      currency: e.currency,
      note: e.note || ""
    };
    setW({
      ...w,
      [e.k]: e.id ? w[e.k].map(a => a.id === e.id ? {
        ...a,
        ...n
      } : a) : w[e.k].concat(n)
    });
    setE(null);
  };
  const lista = k => /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, w[k].map(a => /*#__PURE__*/React.createElement(Pole, {
    key: a.id,
    l: /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "lnk",
      onClick: () => setE({
        ...a,
        k,
        amount: String(a.amount),
        currency: a.currency || "PLN"
      })
    }, a.name)
  }, /*#__PURE__*/React.createElement("label", {
    className: "kwota duz"
  }, /*#__PURE__*/React.createElement("input", {
    inputMode: "numeric",
    "aria-label": a.name,
    value: F.ukryj ? "•••" : a.amount === "" ? "" : F.licz(a.amount),
    onChange: q => kto(k, a.id, {
      amount: q.target.value.replace(/\D/g, "")
    })
  }), /*#__PURE__*/React.createElement("span", null, WAL[a.currency || "PLN"] || a.currency))))), e && e.k === k ? /*#__PURE__*/React.createElement("div", {
    className: "ramka"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: e.name,
    set: x => setE({
      ...e,
      name: x
    }),
    op: "Nazwa pozycji",
    placeholder: "Nazwa"
  }), /*#__PURE__*/React.createElement(Plki, {
    v: e.categoryId,
    set: x => setE({
      ...e,
      categoryId: x
    }),
    o: katM(s, k),
    op: "Rodzaj"
  }), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Kwota"
  }, /*#__PURE__*/React.createElement("label", {
    className: "kwota duz"
  }, /*#__PURE__*/React.createElement("input", {
    inputMode: "numeric",
    value: e.amount,
    placeholder: "0",
    "aria-label": "Kwota pozycji",
    onChange: x => setE({
      ...e,
      amount: x.target.value.replace(/\D/g, "")
    })
  }), /*#__PURE__*/React.createElement("span", null, WAL[e.currency] || e.currency))), /*#__PURE__*/React.createElement(Pole, {
    l: "Waluta",
    kl: "pole-w"
  }, /*#__PURE__*/React.createElement(Plki, {
    v: e.currency,
    set: x => setE({
      ...e,
      currency: x
    }),
    o: Object.keys(WAL),
    op: "Waluta"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, e.id ? /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: () => {
      setW({
        ...w,
        [k]: w[k].filter(a => a.id !== e.id)
      });
      setE(null);
    }
  }, "Usu\u0144") : /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: () => setE(null)
  }, "Zostaw"), /*#__PURE__*/React.createElement(Btn, {
    onClick: zapE
  }, "Gotowe"))) : /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "plus",
    onClick: () => setE({
      k,
      id: 0,
      name: "",
      categoryId: katM(s, k)[0][0],
      amount: "",
      currency: "PLN"
    })
  }, "Dodaj pozycj\u0119"));
  const cz = l => l.map(a => ({
      ...a,
      amount: +a.amount || 0
    })),
    got = {
      ...w,
      assets: cz(w.assets),
      liabilities: cz(w.liabilities)
    };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Maj\u0105tek",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: () => {
        if (act("majatekStan", [got], "Stan zapisany, " + F.dm(w.date))) zamknij(o.id);
      }
    }, o.p.id ? "Zapisz" : "Zapisz stan na dziś")
  }, /*#__PURE__*/React.createElement("div", {
    className: "wielka"
  }, /*#__PURE__*/React.createElement("b", null, F.zl(L.majatek(got))), /*#__PURE__*/React.createElement("small", null, o.p.id ? "stan z " + F.dm(st.date) : sn[0] ? "ostatni zapis " + F.dm(sn[0].date) : "pierwszy zapis")), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, lista("assets"), /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Do sp\u0142aty"), lista("liabilities"), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, obce.map(x => /*#__PURE__*/React.createElement(Pole, {
    key: x,
    l: "Kurs " + x
  }, /*#__PURE__*/React.createElement("label", {
    className: "kwota"
  }, /*#__PURE__*/React.createElement("input", {
    inputMode: "decimal",
    value: String((w.exchangeRates || {})[x] || "").replace(".", ","),
    placeholder: "1",
    "aria-label": "Kurs " + x,
    onChange: q => setW({
      ...w,
      exchangeRates: {
        ...(w.exchangeRates || {}),
        [x]: naKw(q.target.value)
      }
    })
  }), /*#__PURE__*/React.createElement("span", null, "z\u0142")))), o.p.id && /*#__PURE__*/React.createElement(DataPole, {
    l: "Dzie\u0144",
    v: w.date,
    set: x => x && setW({
      ...w,
      date: x
    })
  }), /*#__PURE__*/React.createElement(Pole, {
    l: "Notatka",
    kl: "pole-n"
  }, /*#__PURE__*/React.createElement(Rosnie, {
    v: w.note || "",
    set: x => setW({
      ...w,
      note: x
    }),
    op: "Notatka do stanu",
    ph: "dopisz"
  }))), !o.p.id && /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, sn.length > 0 && /*#__PURE__*/React.createElement(Wiersz, {
    t: "Dawne zapisy",
    p: sn.length,
    kl: "lk",
    onClick: q => otworz("stany", {}, q)
  }), /*#__PURE__*/React.createElement(Wiersz, {
    t: "Rodzaje",
    p: katM(s, "assets").length + katM(s, "liabilities").length,
    kl: "lk",
    onClick: q => otworz("majKat", {}, q)
  })), o.p.id && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć ten zapis?",
      op: F.dm(st.date) + ", " + F.zl(L.majatek(st)),
      fn: () => {
        act("majatekUsun", [st.id], "Zapis usunięty");
        zamknij(o.id);
      }
    })
  }, "Usu\u0144 zapis")));
}
function OStany({
  o
}) {
  const {
      s,
      otworz
    } = useA(),
    l = s.wealth.snapshots;
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Dawne zapisy"
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, l.length ? l.map((x, i) => {
    const v = L.majatek(x),
      d = l[i + 1] ? v - L.majatek(l[i + 1]) : 0;
    return /*#__PURE__*/React.createElement(Wiersz, {
      key: x.id,
      i: i,
      t: F.dm(x.date) + (x.date.slice(0, 4) !== T.slice(0, 4) && !F.dm(x.date).includes(x.date.slice(0, 4)) ? " " + x.date.slice(0, 4) : ""),
      d: x.note,
      p: F.zl(v),
      pd: d ? (d > 0 ? "+" : "") + F.zl(d) : undefined,
      onClick: e => otworz("majatek", {
        id: x.id
      }, e)
    });
  }) : /*#__PURE__*/React.createElement(Pusto, {
    t: "Nic tu nie ma"
  }))));
}

/* braki w danych: każdy wiersz prowadzi do miejsca, gdzie się to poprawia */
function OKontrola({
  o
}) {
  const {
      s,
      act,
      otworz
    } = useA(),
    k = useMemo(() => L.kontrola(s), [s]),
    otw = (g, w, e) => w.n ? otworz("nfz", {
      id: w.n.id
    }, e) : w.m ? otworz("sztukaPopraw", {
      id: w.m.id
    }, e) : otworz(g === "oldres" ? "wypozyczenie" : "popraw", {
      id: w.r.id
    }, e);
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Kontrola danych"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wielka"
  }, /*#__PURE__*/React.createElement("b", null, k.n), /*#__PURE__*/React.createElement("small", null, odm(k.n, "rzecz", "rzeczy", "rzeczy"), " do uzupe\u0142nienia")), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, k.l.map(g => /*#__PURE__*/React.createElement("section", {
    key: g.k
  }, /*#__PURE__*/React.createElement("h3", {
    className: "gr gr-p"
  }, g.t, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => act("cisza", [g.k], "Ukryte")
  }, "Ukryj wszystkie")), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, g.w.slice(0, 40).map((w, i) => /*#__PURE__*/React.createElement(Wiersz, {
    key: w.id,
    i: i,
    t: w.r ? w.r.patientName : w.n ? w.n.patientName : L.szN(w.m),
    d: w.r ? L.kod(s, w.r) + ", " + F.dm(w.r.startDate) : w.n ? "wózek na NFZ" + (w.n.orderDate ? ", " + F.dm(w.n.orderDate) : "") : nazT(w.m.type),
    onClick: e => otw(g.k, w, e),
    akcja: /*#__PURE__*/React.createElement(Ikp, {
      ik: "okoz",
      className: "cichy",
      op: "Ukryj, " + (w.r || w.n || {
        patientName: w.m && w.m.code
      }).patientName,
      onClick: () => act("cisza", [g.k, w.id])
    })
  }))), g.w.length > 40 && /*#__PURE__*/React.createElement("p", {
    className: "cicho"
  }, "i jeszcze ", g.w.length - 40))), !k.n && /*#__PURE__*/React.createElement(Pusto, {
    t: "Wszystko uzupe\u0142nione"
  }), k.ukr > 0 && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "oko",
    onClick: () => act("ciszaCofnij", [], "Widać wszystkie")
  }, "Poka\u017C ukryte, ", k.ukr)));
}

/* wózek zrealizowany: za ile */
function ONfzKwota({
  o
}) {
  const {
      s,
      act,
      zamknij
    } = useA(),
    n = useRzecz(o, s.nfz.find(x => x.id === o.p.id)),
    [kw, setKw] = useState(""),
    b = useRef(null);
  if (!n) return null;
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: n.patientName,
    stopka: /*#__PURE__*/React.createElement("div", {
      ref: b
    }, /*#__PURE__*/React.createElement(Btn, {
      onClick: () => {
        const od = b.current && wzgl(b.current);
        if (act("nfzOk", [n.id, kw], "Zrealizowany")) {
          if (+kw) lec(od, +kw);
          zamknij(o.id);
        }
      }
    }, +kw ? "Zrealizowany, " + F.zg(+kw) : "Zrealizowany, bez kwoty"))
  }, /*#__PURE__*/React.createElement("div", {
    className: "ram-k"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: kw,
    set: setKw,
    op: "Kwota",
    ph: "0"
  })));
}

/* miejscowości rozpoznane z adresów */
function OMiasta({
  o
}) {
  const {
      s,
      otworz
    } = useA(),
    g = useMemo(() => {
      const b = [],
        d = [],
        ok = {};
      s.patients.filter(p => !p.archived).forEach(p => {
        const x = miastoZ(p.address || "");
        if (!x.m) b.push(p);else if (x.p === "domysl") d.push([p, x.m]);else ok[x.m] = (ok[x.m] || 0) + 1;
      });
      return {
        b,
        d,
        ok: Object.entries(ok).sort((a, c) => c[1] - a[1])
      };
    }, [s.patients]),
    W = (p, d, i) => /*#__PURE__*/React.createElement(Wiersz, {
      key: p.id,
      i: i,
      t: p.name,
      d: d,
      onClick: e => otworz("osoba", {
        id: p.id
      }, e)
    });
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Miejscowo\u015Bci"
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam"
  }, g.b.length > 0 && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Bez miejscowo\u015Bci, ", g.b.length), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, g.b.map((p, i) => W(p, p.address || "bez adresu", i)))), g.d.length > 0 && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Do sprawdzenia, ", g.d.length), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, g.d.map(([p, m], i) => W(p, m + ", z adresu: " + p.address, i)))), g.ok.length > 0 && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Rozpoznane"), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, g.ok.map(([m, n]) => /*#__PURE__*/React.createElement(Pole, {
    key: m,
    l: m
  }, n, " ", odm(n, "osoba", "osoby", "osób"))))), !g.b.length && !g.d.length && !g.ok.length && /*#__PURE__*/React.createElement(Pusto, {
    t: "Nie ma jeszcze nikogo"
  })));
}
/* linki: tylko strony, bez niczego, co mogłoby się uruchomić */
const adrUrl = u => {
  const t = (u || "").trim();
  return !t ? "" : /^https?:\/\//i.test(t) ? t : /^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[^/:]+\.[a-z]{2,}:\d/i.test(t) ? "" : "https://" + t;
};
function OLink({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say,
      pytaj
    } = useA(),
    l = s.settings.socialLinks || [],
    x = o.p.id ? useRzecz(o, l.find(q => q.id === o.p.id)) : null,
    [v, setV] = useState(() => x ? {
      ...x
    } : {
      name: "",
      url: ""
    });
  if (o.p.id && !x) return null;
  const zap = () => {
    const url = adrUrl(v.url);
    if (!v.name.trim() || !url) {
      say(v.name.trim() ? "Wpisz adres strony" : "Wpisz nazwę", "dzwonek");
      return;
    }
    const n = {
      ...v,
      name: v.name.trim(),
      url
    };
    if (act("ust", [{
      socialLinks: x ? l.map(q => q.id === x.id ? n : q) : l.concat({
        ...n,
        id: nid()
      })
    }], "Zapisane")) zamknij(o.id);
  };
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: x ? "Link" : "Nowy link",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Nazwa"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.name,
    set: q => setV({
      ...v,
      name: q
    }),
    op: "Nazwa linku",
    placeholder: "wpisz"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Adres"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.url,
    set: q => setV({
      ...v,
      url: q
    }),
    op: "Adres strony",
    placeholder: "wklej",
    inputMode: "url",
    autoCapitalize: "none"
  }))), x && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć link?",
      op: x.name,
      fn: () => {
        act("ust", [{
          socialLinks: l.filter(q => q.id !== x.id)
        }], "Link usunięty");
        zamknij(o.id);
      }
    })
  }, "Usu\u0144 link"));
}

/* statystyki: reklama */
const razy = (a, b) => b ? (a / b).toFixed(1).replace(".", ",") + " razy" : "—";
function StSprzet() {
  const {
      s,
      otworz
    } = useA(),
    l = useMemo(() => L.modele(s), [s]),
    zar = suma(l, x => x.zar),
    ko = suma(l, x => x.koszt);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "kst-s"
  }, /*#__PURE__*/React.createElement(Kst, {
    t: "Zarobione",
    v: F.zl(zar),
    d: "bez transportu"
  }), /*#__PURE__*/React.createElement(Kst, {
    t: "Zakup i naprawy",
    v: F.zl(ko),
    d: F.zl(suma(l, x => x.nap)) + " to naprawy"
  }), /*#__PURE__*/React.createElement(Kst, {
    t: "Wynik",
    v: F.zl(zar - ko),
    zle: zar < ko,
    d: ko ? "zwrot " + Math.round(zar / ko * 100) + "%" : ""
  })), /*#__PURE__*/React.createElement("div", {
    className: "lista mod"
  }, l.map((x, i) => /*#__PURE__*/React.createElement("button", {
    key: x.typ,
    type: "button",
    "data-od": "",
    className: "mod-w",
    style: {
      "--i": Math.min(i, 12)
    },
    onClick: e => otworz("model", {
      typ: x.typ
    }, e)
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("b", null, nazT(x.typ)), /*#__PURE__*/React.createElement("b", {
    className: cx(x.koszt > x.zar && "zle")
  }, F.zl(x.zar - x.koszt))), /*#__PURE__*/React.createElement("i", null, /*#__PURE__*/React.createElement("i", {
    style: {
      width: (x.koszt ? Math.min(100, x.zar / Math.max(x.zar, x.koszt) * 100) : 100) + "%"
    }
  }), x.koszt > 0 && x.zar > x.koszt && /*#__PURE__*/React.createElement("u", {
    style: {
      left: x.koszt / x.zar * 100 + "%"
    }
  })), /*#__PURE__*/React.createElement("small", null, F.zl(x.zar), " z ", F.zl(x.koszt), x.zwrot !== null ? ", zwrot " + x.zwrot + "%" : ", bez ceny zakupu", x.zostalo ? ", jeszcze ok. " + x.zostalo + " " + odm(x.zostalo, "miesiąc", "miesiące", "miesięcy") : "")))));
}
function StReklama() {
  const {
      s
    } = useA(),
    y = +T.slice(0, 4),
    [okr, setOkr] = useState("12"),
    [g, setG] = useState(""),
    pocz = useMemo(() => [Object.keys(s.budget.months).sort()[0], (s.rentals.map(r => r.startDate).filter(Boolean).sort()[0] || T).slice(0, 7)].filter(Boolean).sort()[0] || YM, [s]);
  const [od, doo] = okr === "12" ? [ymDod(YM, -11) + "-01", T] : okr === "w" ? [pocz + "-01", T] : [okr + "-01-01", +okr < y ? okr + "-12-31" : T];
  const msc = useMemo(() => {
    const o = [];
    for (let m = od.slice(0, 7); m <= doo.slice(0, 7); m = ymDod(m, 1)) o.push({
      ym: m,
      r: L.reklama(s, m + "-01", m + "-" + dwa(dniW(m)))
    });
    return o;
  }, [s, od, doo]);
  const z = (r, k) => g ? r[g][k] : suma(Object.keys(GRUPY), x => r[x][k]),
    sum = k => suma(msc, x => z(x.r, k)),
    wyd = sum("wyd"),
    nowi = sum("nowi"),
    prz = sum("prz"),
    og = suma(msc, x => x.r.ogolne.wyd),
    ost = msc.slice(-12),
    [wy, setWy] = useState(YM);
  let nar = 0;
  const lin = msc.map(x => ({
      d: x.ym + "-01",
      v: nar += z(x.r, "prz") - z(x.r, "wyd")
    })),
    sl = ost.map(x => ({
      ym: x.ym,
      v: z(x.r, "nowi") ? z(x.r, "wyd") / z(x.r, "nowi") : 0
    })),
    wm = ost.find(x => x.ym === wy) || ost[ost.length - 1];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Plki, {
    v: okr,
    set: setOkr,
    o: [["12", "12 miesięcy"], [String(y), String(y)], [String(y - 1), String(y - 1)], ["w", "Od początku"]],
    op: "Okres"
  }), /*#__PURE__*/React.createElement(Plki, {
    v: g,
    set: setG,
    o: [["", "Razem"]].concat(Object.entries(GRUPY)),
    op: "Rodzaj sprz\u0119tu"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kst-s"
  }, /*#__PURE__*/React.createElement(Kst, {
    t: "Wydane",
    v: F.zl(wyd),
    d: "na reklam\u0119"
  }), /*#__PURE__*/React.createElement(Kst, {
    t: "Nowi klienci",
    v: nowi,
    d: "z reklamy"
  }), /*#__PURE__*/React.createElement(Kst, {
    t: "Jeden klient",
    v: nowi ? F.zl(wyd / nowi) : "—",
    d: "tyle kosztowa\u0142"
  }), /*#__PURE__*/React.createElement(Kst, {
    t: "Przych\xF3d",
    v: F.zl(prz),
    d: "od klient\xF3w z reklamy"
  }), /*#__PURE__*/React.createElement(Kst, {
    t: "Zwrot",
    v: razy(prz, wyd),
    d: "tyle wr\xF3ci\u0142o"
  }), /*#__PURE__*/React.createElement(Kst, {
    t: "Zysk",
    v: F.zl(prz - wyd),
    zle: prz < wyd,
    d: "przych\xF3d bez reklamy"
  })), lin.length > 1 && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Zysk z reklamy, narastaj\u0105co"), /*#__PURE__*/React.createElement("div", {
    className: "maj"
  }, /*#__PURE__*/React.createElement("b", null, F.zl(lin[lin.length - 1].v)), /*#__PURE__*/React.createElement(Linia, {
    d: lin,
    op: "Zysk z reklamy narastaj\u0105co"
  }))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Ile kosztowa\u0142 jeden klient"), /*#__PURE__*/React.createElement(Slupki, {
    d: sl,
    v: wm.ym,
    set: setWy,
    op: "Koszt jednego klienta w miesi\u0105cach"
  }), /*#__PURE__*/React.createElement("p", {
    className: "kr-l"
  }, /*#__PURE__*/React.createElement("b", null, F.miesR(wm.ym), ": ", z(wm.r, "nowi") ? F.zl(z(wm.r, "wyd") / z(wm.r, "nowi")) + " za klienta" : "bez nowych klientów", ", wydane ", F.zl(z(wm.r, "wyd"))))), og > 0 && !g && /*#__PURE__*/React.createElement("p", {
    className: "cicho"
  }, "Poza tym ", F.zl(og), " wpisane jako reklama bez podzia\u0142u na sprz\u0119t."));
}
/* statystyki: rok do roku */
function StRok() {
  const {
      s
    } = useA(),
    [g, setG] = useState(""),
    x = useMemo(() => L.rok(s, g), [s, g]),
    [mi, setMi] = useState(YM.slice(5)),
    [rk, setRk] = useState(+T.slice(0, 4)),
    ob = useMemo(() => L.oblozenie(s, rk), [s, rk]),
    mx = Math.max(1, ...x.msc.flatMap(q => [q.v || 0, q.p])),
    w = x.msc.find(q => q.ym.slice(5) === mi),
    nz = q => Duza(MIES[+q.ym.slice(5) - 1]),
    r = x.ten - x.tam;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Plki, {
    v: g,
    set: setG,
    o: [["", "Wszystko"]].concat(Object.entries(GRUPY)),
    op: "Rodzaj sprz\u0119tu"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kst-s"
  }, /*#__PURE__*/React.createElement(Kst, {
    t: x.y + ", do dziś",
    v: F.zl(x.ten),
    d: "ze sprz\u0119tu"
  }), /*#__PURE__*/React.createElement(Kst, {
    t: x.p + ", do " + F.dmk(x.do0),
    v: F.zl(x.tam),
    d: x.tam ? (r >= 0 ? "teraz więcej o " : "teraz mniej o ") + F.zl(Math.abs(r)) + ", " + procent(x.ten, x.tam) : "nic nie było"
  }), /*#__PURE__*/React.createElement(Kst, {
    t: "Ca\u0142y rok",
    v: x.tempo ? F.zl(x.tempo) : "—",
    d: "w tym tempie"
  }), /*#__PURE__*/React.createElement(Kst, {
    t: x.naj ? "Najlepszy: " + nz(x.naj).toLowerCase() : "Najlepszy miesiąc",
    v: x.naj ? F.zl(x.naj.v) : "—",
    d: x.najg ? "najsłabszy " + nz(x.najg).toLowerCase() + ", " + F.zl(x.najg.v) : ""
  })), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Miesi\u0105c po miesi\u0105cu"), /*#__PURE__*/React.createElement("div", {
    className: "sez",
    role: "group",
    "aria-label": "Miesi\u0105ce obu lat"
  }, x.msc.map((q, i) => /*#__PURE__*/React.createElement("button", {
    key: q.ym,
    type: "button",
    "aria-pressed": q.ym.slice(5) === mi,
    className: cx(q.ym.slice(5) === mi && "on"),
    style: {
      "--i": i
    },
    "aria-label": nz(q) + ", " + x.y + " " + F.zl(q.v || 0) + ", " + x.p + " " + F.zl(q.p),
    onClick: () => setMi(q.ym.slice(5))
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", {
    style: {
      height: Math.max(1, q.p / mx * 100) + "%"
    }
  }), /*#__PURE__*/React.createElement("i", {
    className: "ten",
    style: {
      height: q.v ? Math.max(1, q.v / mx * 100) + "%" : 0
    }
  })), /*#__PURE__*/React.createElement("small", null, MIESK[i])))), /*#__PURE__*/React.createElement("p", {
    className: "leg"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", {
    className: "ten"
  }), x.y, w ? ", " + (w.v === null ? "jeszcze przed Tobą" : F.zl(w.v)) : ""), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", null), x.p, w ? ", " + F.zl(w.p) : ""))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr gr-p"
  }, "Ob\u0142o\u017Cenie szyn", /*#__PURE__*/React.createElement(Seg, {
    kl: "seg-m",
    v: rk,
    set: setRk,
    o: [[+T.slice(0, 4) - 1, String(+T.slice(0, 4) - 1)], [+T.slice(0, 4), T.slice(0, 4)]],
    op: "Rok"
  })), ob.length ? /*#__PURE__*/React.createElement("div", {
    className: "obl"
  }, ob.map(t => /*#__PURE__*/React.createElement("div", {
    key: t.n
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("b", null, t.n), /*#__PURE__*/React.createElement("span", null, t.sr, "%")), /*#__PURE__*/React.createElement("div", null, t.msc.map((v, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: cx(v !== null && v >= 60 && "moc"),
    style: {
      "--a": v === null ? 0 : v / 100
    },
    "aria-label": MIES[i] + ", " + (v === null ? "brak" : v + "%")
  }, v === null ? "" : v, /*#__PURE__*/React.createElement("small", null, MIESK[i]))))))) : /*#__PURE__*/React.createElement("p", {
    className: "cicho"
  }, "W tym roku jeszcze nic.")));
}
