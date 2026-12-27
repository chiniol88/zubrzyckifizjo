/* Magazyn: półka z rysunkami. W kolorze stoi to, co wolne; u pacjenta zostaje sam obrys. */
function Magazyn() {
  const {
      s,
      act,
      say,
      otworz,
      komp
    } = useA(),
    ref = useRef(null),
    [wyc, setWyc] = useState(false),
    wy = L.wycofane(s),
    skok = k => {
      const e = ref.current.querySelector('[data-k="' + k + '"]'),
        t = ref.current.closest(".ekr-t");
      if (e && t) t.scrollTo({
        top: e.offsetTop - 60,
        behavior: spokoj() ? "auto" : "smooth"
      });
    };
  let i = 0;
  if (!s.machines.filter(m => !m.archived).length && !RODZAJE.some(k => L.bezNr(s, k).length) && !wy.length) return /*#__PURE__*/React.createElement(Ekran, {
    tyt: "Magazyn"
  }, /*#__PURE__*/React.createElement(Pusto, {
    t: "Magazyn jest pusty",
    b: "Dodaj sztuk\u0119",
    fn: e => otworz("nowaSztuka", {}, e),
    k: "wozek"
  }));
  return /*#__PURE__*/React.createElement(Ekran, {
    tyt: "Magazyn",
    kl: "mag"
  }, /*#__PURE__*/React.createElement("div", {
    ref: ref
  }, !komp && /*#__PURE__*/React.createElement("div", {
    className: "cztery mag-c"
  }, RODZAJE.map(k => /*#__PURE__*/React.createElement("button", {
    key: k,
    type: "button",
    className: "plk",
    onClick: () => skok(k)
  }, SP[k].mn))), /*#__PURE__*/React.createElement("div", {
    className: "pol-w"
  }, RODZAJE.map(k => {
    const l = L.sztuki(s, k),
      bn = L.bezNr(s, k);
    return l.length || bn.length ? /*#__PURE__*/React.createElement("section", {
      key: k,
      "data-k": k,
      className: "pol pol-" + k
    }, /*#__PURE__*/React.createElement("h3", {
      className: "gr"
    }, SP[k].mn, /*#__PURE__*/React.createElement("small", null, L.ileWolnych(s, k), " z ", L.ileSztuk(s, k), " na p\xF3\u0142ce")), l.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "pol-s"
    }, l.map(m => {
      const {
          r,
          z,
          stan
        } = L.stan(s, m),
        uw = L.uwagi(s, m).length,
        pr = L.przeglad(m),
        q = r || z;
      return /*#__PURE__*/React.createElement("button", {
        key: m.id,
        type: "button",
        "data-od": "",
        className: "szt",
        style: {
          "--i": Math.min(i++, 14)
        },
        onClick: e => otworz("sztuka", {
          id: m.id
        }, e),
        "aria-label": m.code + ", " + (m.type ? nazT(m.type) + ", " : "") + (r ? r.patientName : "na półce") + (uw ? ", uwaga" : "")
      }, /*#__PURE__*/React.createElement(Rysu, {
        k: k,
        stan: uw && !r ? "serwis" : stan,
        tlo: "p"
      }), (uw > 0 || pr !== null && pr < 0) && /*#__PURE__*/React.createElement("i", {
        className: "kropa"
      }), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, m.code), m.type && /*#__PURE__*/React.createElement("em", null, nazT(m.type)), /*#__PURE__*/React.createElement("small", null, q ? F.nazw(q.patientName) : SP[k].wolny), /*#__PURE__*/React.createElement("small", null, r ? r.renewable && !r.plannedReturn ? "co miesiąc" : L.odbior(r) < T ? F.za(L.odbior(r)) : "do " + (L.odbior(r) === T ? "dziś" : F.dmk(L.odbior(r))) : z ? "od " + F.dmk(z.startDate) : "")));
    })), bn.map(b => /*#__PURE__*/React.createElement("div", {
      key: b.typ,
      className: "bn"
    }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, nazT(b.typ)), /*#__PURE__*/React.createElement("small", null, "bez numeru, ", b.wolne, " na p\xF3\u0142ce")), /*#__PURE__*/React.createElement(Krok, {
      v: b.n,
      set: x => act("ileSzt", [b.typ, x > b.n ? 1 : -1]),
      k: 1,
      op: "sztuka bez numeru, " + b.typ
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "plk",
      onClick: e => otworz("nowaSztuka", {
        k,
        typ: b.typ,
        nadaj: true
      }, e)
    }, "Nadaj numer")))) : null;
  })), /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    ik: "plus",
    onClick: e => otworz("nowaSztuka", {}, e)
  }, "Dodaj sztuk\u0119"), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    ik: "lista",
    onClick: e => otworz("modele", {}, e)
  }, "Modele")), wy.length > 0 && /*#__PURE__*/React.createElement("section", {
    className: "wyc"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Wycofane"), wyc ? /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, wy.map((m, j) => /*#__PURE__*/React.createElement(Wiersz, {
    key: m.id,
    i: j,
    t: SP[L.rodz(m.type)].n + " " + m.code,
    d: [m.retiredReason, F.dm(m.retiredDate)].filter(Boolean).join(", "),
    p: +m.retiredSale ? F.zg(m.retiredSale) : "",
    onClick: e => otworz("sztuka", {
      id: m.id
    }, e)
  }))) : /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    onClick: () => setWyc(true)
  }, "Poka\u017C, ", wy.length))));
}
/* modele: kolejność taka sama jak przy wyborze sprzętu, a pod spodem archiwum */
function OModele({
  o
}) {
  const {
      s,
      act,
      otworz
    } = useA(),
    wid = s.stock.equipment.filter(e => !e.hidden),
    arch = s.stock.equipment.filter(e => e.hidden && !e.deleted),
    ile = e => {
      const n = L.ile(s, e.name),
        b = n - L.karty(s, e.name);
      return n + " " + odm(n, "sztuka", "sztuki", "sztuk") + (b > 0 ? ", " + b + " bez numeru" : "");
    };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Modele"
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam"
  }, Object.keys(GRUPY).map(g => {
    const l = wid.filter(e => L.grupa(e.name) === g);
    return l.length > 0 && /*#__PURE__*/React.createElement("section", {
      key: g
    }, /*#__PURE__*/React.createElement("h3", {
      className: "gr"
    }, g === "balkoniki" ? "Balkoniki i ambonki" : GRUPY[g]), /*#__PURE__*/React.createElement("div", {
      className: "lista"
    }, l.map((e, i) => /*#__PURE__*/React.createElement("div", {
      key: e.name,
      className: "kol-w",
      "data-od": ""
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "zro-t",
      onClick: q => otworz("model", {
        typ: e.name
      }, q)
    }, /*#__PURE__*/React.createElement("b", null, nazT(e.name)), /*#__PURE__*/React.createElement("small", null, ile(e))), l.length > 1 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Ikp, {
      ik: "dol",
      className: "obr cichy",
      op: "Wyżej, " + nazT(e.name),
      disabled: !i,
      onClick: () => act("typKolej", [g, e.name, -1])
    }), /*#__PURE__*/React.createElement(Ikp, {
      ik: "dol",
      className: "cichy",
      op: "Niżej, " + nazT(e.name),
      disabled: i === l.length - 1,
      onClick: () => act("typKolej", [g, e.name, 1])
    }))))));
  }), arch.length > 0 && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Archiwum"), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, arch.map((e, i) => /*#__PURE__*/React.createElement(Wiersz, {
    key: e.name,
    i: i,
    t: nazT(e.name),
    kl: "lk",
    onClick: q => otworz("model", {
      typ: e.name
    }, q)
  }))))));
}
function OModel({
  o
}) {
  const {
      s,
      act,
      otworz,
      pytaj,
      zamknij
    } = useA(),
    typ = o.p.typ,
    e = useRzecz(o, s.stock.equipment.find(x => x.name === typ && !x.deleted)),
    [f, setF] = useState(null),
    [uw, setUw] = useState("");
  if (!e) return null;
  const k = L.rodz(typ),
    c = (s.stock.costs || {})[typ] || {},
    nap = (c.repairs || []).map((x, i) => ({
      x,
      i
    })).sort((a, b) => (b.x.date || "").localeCompare(a.x.date || "")),
    n = L.ile(s, typ),
    kart = s.machines.filter(m => !m.archived && m.type === typ),
    uwagi = (s.stock.issues[typ] || []).filter(u => !u.done && !u.machineId),
    zaj = L.aktywne(s).filter(r => r.equipment === typ).length,
    m = L.modele(s).find(x => x.typ === typ);
  const zapN = () => {
      if (act(f.i === undefined ? "typSerwis" : "typSerwisZm", f.i === undefined ? [typ, f] : [typ, f.i, f], "Zapisane")) setF(null);
    },
    dodU = q => {
      q.preventDefault();
      if (uw.trim() && act("uwaga", [{
        id: null,
        type: typ
      }, uw])) setUw("");
    };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: SP[k].n
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", null, nazT(typ)), /*#__PURE__*/React.createElement("p", null, e.hidden ? "w archiwum" : n + " " + odm(n, "sztuka", "sztuki", "sztuk") + (n > kart.length ? ", " + (n - kart.length) + " bez numeru" : ""))), /*#__PURE__*/React.createElement(Rysu, {
    k: k,
    stan: "wolny",
    tlo: "t"
  })), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, m && /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Zarobione"
  }, /*#__PURE__*/React.createElement("b", null, F.zl(m.zar))), m.koszt > 0 && /*#__PURE__*/React.createElement(Pole, {
    l: "Zakup i naprawy"
  }, F.zl(m.koszt), m.zwrot !== null ? ", zwrot " + m.zwrot + "%" : "")), kart.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, kart.map((q, i) => /*#__PURE__*/React.createElement(Wiersz, {
    key: q.id,
    i: i,
    t: q.code,
    d: (L.stan(s, q).r || {}).patientName || "na półce",
    kl: "lk",
    onClick: w => otworz("sztuka", {
      id: q.id
    }, w)
  }))), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Cena sztuki bez ceny w karcie"
  }, /*#__PURE__*/React.createElement(KwotaZ, {
    v: c.purchase,
    set: x => act("typKoszt", [typ, x], "Zapisane"),
    op: "Cena sztuki bez ceny w karcie"
  }))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Uwagi bez wskazania sztuki"), uwagi.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, uwagi.map(u => /*#__PURE__*/React.createElement("div", {
    key: u.id,
    className: "zro"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "kolko",
    "aria-label": "Zrobione: " + u.text,
    onClick: () => act("uwagaOk", [typ, u.id], "Uwaga załatwiona")
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "ok"
  })), /*#__PURE__*/React.createElement("div", {
    className: "zro-t"
  }, /*#__PURE__*/React.createElement("b", null, u.text), /*#__PURE__*/React.createElement("small", null, F.dm(u.created)))))), /*#__PURE__*/React.createElement("form", {
    className: "pasek",
    onSubmit: dodU
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: uw,
    set: setUw,
    op: "Uwaga",
    placeholder: "Uwaga",
    enterKeyHint: "done"
  }), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: dodU
  }, "Dodaj"))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Serwis bez wskazania sztuki"), nap.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, nap.map(({
    x,
    i
  }, j) => /*#__PURE__*/React.createElement(Wiersz, {
    key: x.id,
    i: j,
    t: x.notes || x.desc || x.kind || "Naprawa",
    d: [x.date ? F.dm(x.date) : "", x.notes && x.kind ? x.kind.toLowerCase() : ""].filter(Boolean).join(", "),
    p: +x.amount ? F.zg(x.amount) : "",
    onClick: () => setF({
      i,
      rodz: x.kind || "Naprawa",
      opis: x.notes !== undefined && x.notes !== null ? x.notes : x.desc || "",
      koszt: +x.amount ? String(x.amount) : "",
      data: x.date || T
    })
  }))), f ? /*#__PURE__*/React.createElement("div", {
    className: "ramka"
  }, /*#__PURE__*/React.createElement(PolaSerwisu, {
    key: f.i,
    v: f,
    set: q => setF({
      ...f,
      ...q
    })
  }), /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, f.i === undefined ? /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: () => setF(null)
  }, "Zostaw") : /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: () => pytaj({
      t: "Usunąć wpis?",
      fn: () => {
        act("typSerwisZm", [typ, f.i, null], "Usunięte");
        setF(null);
      }
    })
  }, "Usu\u0144"), /*#__PURE__*/React.createElement(Btn, {
    onClick: zapN
  }, "Zapisz"))) : /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "klucz",
    onClick: () => setF({
      rodz: "Naprawa",
      opis: "",
      koszt: "",
      data: T
    })
  }, "Dodaj serwis")), e.hidden ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "cofnij",
    onClick: () => act("typArch", [typ, false], "Wraca do Magazynu")
  }, "Przywr\xF3\u0107"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć model na stałe?",
      op: "Znikną jego karty, uwagi, ceny i serwis. Wypożyczenia i wpłaty zostaną. Tego nie da się cofnąć.",
      fn: () => {
        if (act("typUsun", [typ], "Model usunięty")) zamknij(o.id);
      }
    })
  }, "Usu\u0144 na sta\u0142e")) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Przenieść do archiwum?",
      op: nazT(typ) + " zniknie z Magazynu i z wyboru sprzętu." + (zaj ? " Teraz " + zaj + " " + odm(zaj, "sztuka jest", "sztuki są", "sztuk jest") + " u klientów." : "") + " Możesz go potem przywrócić.",
      tak: "Do archiwum",
      fn: () => act("typArch", [typ, true], "W archiwum")
    })
  }, "Do archiwum")));
}
/* kwota zapisywana po wyjściu z pola */
function KwotaZ({
  v,
  set,
  op
}) {
  const [t, setT] = useState(+v ? String(v) : "");
  useEffect(() => setT(+v ? String(v) : ""), [v]);
  return /*#__PURE__*/React.createElement("span", {
    onBlur: () => (+t || 0) !== (+v || 0) && set(+t || 0)
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: t,
    set: setT,
    op: op,
    ph: "0"
  }));
}
const CECHY = [["brakes", "Hamulce dla prowadzącego"], ["antitip", "Kółka antywywrotne"]];
function OSztuka({
  o
}) {
  const {
      s,
      act,
      otworz,
      zamien,
      say,
      pytaj,
      zamknij
    } = useA(),
    m = useRzecz(o, L.szt(s, o.p.id)),
    [zak, setZak] = useState(o.p.zak || "Dane"),
    [uw, setUw] = useState(""),
    [f, setF] = useState(null);
  if (!m) return null;
  const k = L.rodz(m.type),
    {
      r,
      z,
      stan
    } = L.stan(s, m),
    uwagi = L.uwagi(s, m),
    pr = L.przeglad(m),
    hist = s.rentals.filter(x => x.machineId === m.id).sort((a, b) => b.startDate.localeCompare(a.startDate)),
    zar = L.zarobil(s, m),
    proc = m.price ? Math.min(100, m.price / Math.max(zar, m.price) * 100) : 0;
  const wyc = m.archived,
    przyw = () => {
      if (L.kodZajety(s, m.code, m.id)) {
        say("Ten numer ma już inna sztuka", "dzwonek");
        return;
      }
      act("przywroc", [m.id], m.code + " wraca na półkę");
    };
  const kiedy = useMemo(() => {
    let n = 0;
    const p = s.finances.filter(x => {
      const q = L.wypDla(s, x);
      return q && q.machineId === m.id && !zrod(x).startsWith("transport");
    }).sort((a, b) => a.date.localeCompare(b.date));
    for (const x of p) {
      n += x.amount;
      if (n >= m.price) return x.date.slice(0, 7);
    }
    return "";
  }, [s, m]);
  const usK = () => {
    if (act("kartaUsun", [m.id], "Karta usunięta")) zamknij(o.id);
  };
  const zapS = () => {
      if (act("serwis", [m.id, f], "Zapisane")) setF(null);
    },
    dodU = e => {
      e.preventDefault();
      if (uw.trim() && act("uwaga", [m, uw])) setUw("");
    };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: SP[k].n + " " + m.code,
    prawo: /*#__PURE__*/React.createElement(Ikp, {
      ik: "etyk",
      op: "Generuj etykiet\u0119",
      onClick: () => say("Etykieta czeka na wybór wzoru", "etyk")
    }),
    stopka: wyc ? /*#__PURE__*/React.createElement(Btn, {
      ik: "cofnij",
      onClick: przyw
    }, "Przywr\xF3\u0107 na p\xF3\u0142k\u0119") : !r && !z ? /*#__PURE__*/React.createElement(Btn, {
      onClick: () => zamien("nowe", {
        k,
        sztuka: m.id
      })
    }, uwagi.length ? "Wypożycz mimo to" : "Wypożycz") : /*#__PURE__*/React.createElement(Btn, {
      dr: true,
      onClick: e => otworz("wypozyczenie", {
        id: (r || z).id
      }, e)
    }, (r || z).patientName, ", ", r ? r.renewable && !r.plannedReturn ? "co miesiąc" : "do " + F.dz(L.odbior(r)) : "od " + F.dz(z.startDate))
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", null, m.code), /*#__PURE__*/React.createElement("p", null, m.type.replace(/^Wózek (inwalidzki )?/, "")), /*#__PURE__*/React.createElement("p", null, wyc ? ["wycofan" + (SP[k].wolny === "wolna" ? "a" : "y") + " " + F.dm(m.retiredDate), m.retiredReason].filter(Boolean).join(", ") : r ? "u pacjenta" : z ? "zarezerwowan" + (SP[k].wolny === "wolna" ? "a" : "y") : SP[k].wolny + ", na półce")), /*#__PURE__*/React.createElement(Rysu, {
    k: k,
    stan: uwagi.length && !r ? "serwis" : stan,
    tlo: "t"
  })), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement(Seg, {
    v: zak,
    set: setZak,
    o: ["Dane", "Kto miał", "Serwis"],
    op: "Zak\u0142adki"
  }), zak === "Dane" && /*#__PURE__*/React.createElement("div", {
    key: "d",
    className: "wjazd"
  }, k === "wozek" && CECHY.map(([c, n]) => /*#__PURE__*/React.createElement(Ptak, {
    key: c,
    v: (m.features || {})[c],
    set: x => act("sztuka", [{
      id: m.id,
      features: {
        ...(m.features || {}),
        [c]: x
      }
    }])
  }, n)), /*#__PURE__*/React.createElement("div", {
    className: "zwr"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("span", null, "Zarobi\u0142", SP[k].wolny === "wolna" ? "a" : ""), /*#__PURE__*/React.createElement("b", null, F.zl(zar))), /*#__PURE__*/React.createElement("i", null, /*#__PURE__*/React.createElement("i", {
    style: {
      width: (m.price ? Math.min(100, zar / Math.max(zar, m.price) * 100) : 100) + "%"
    }
  }), m.price > 0 && zar > m.price && /*#__PURE__*/React.createElement("u", {
    style: {
      left: proc + "%"
    }
  })), /*#__PURE__*/React.createElement("small", null, !m.price ? "" : zar >= m.price ? (SP[k].wolny === "wolna" ? "zwróciła się " : "zwrócił się ") + (kiedy ? F.wm(kiedy) + (kiedy.slice(0, 4) !== T.slice(0, 4) ? " " + kiedy.slice(0, 4) : "") : "") : "do zwrotu brakuje " + F.zl(m.price - zar))), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Kupion" + (SP[k].wolny === "wolna" ? "a" : "y")
  }, /*#__PURE__*/React.createElement("span", {
    className: "pr"
  }, /*#__PURE__*/React.createElement("b", null, m.price ? F.zg(m.price) : "—"), /*#__PURE__*/React.createElement("small", null, F.dm(m.purchaseDate)))), k === "wozek" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Pole, {
    l: "Szeroko\u015B\u0107 siedziska"
  }, /*#__PURE__*/React.createElement("label", {
    className: "cm"
  }, /*#__PURE__*/React.createElement("input", {
    inputMode: "numeric",
    value: m.seatWidth || "",
    placeholder: "\u2014",
    "aria-label": "Szeroko\u015B\u0107 siedziska",
    onChange: e => act("sztuka", [{
      id: m.id,
      seatWidth: e.target.value.replace(/\D/g, "").slice(0, 2)
    }])
  }), /*#__PURE__*/React.createElement("small", null, "cm"))), /*#__PURE__*/React.createElement(Pole, {
    l: "Szeroko\u015B\u0107 ca\u0142kowita"
  }, /*#__PURE__*/React.createElement("label", {
    className: "cm"
  }, /*#__PURE__*/React.createElement("input", {
    inputMode: "numeric",
    value: m.totalWidth || "",
    placeholder: "\u2014",
    "aria-label": "Szeroko\u015B\u0107 ca\u0142kowita",
    onChange: e => act("sztuka", [{
      id: m.id,
      totalWidth: e.target.value.replace(/\D/g, "").slice(0, 2)
    }])
  }), /*#__PURE__*/React.createElement("small", null, "cm")))), /*#__PURE__*/React.createElement(Pole, {
    l: "Numer fabryczny"
  }, /*#__PURE__*/React.createElement(Notka, {
    v: m.serialNo,
    set: x => act("sztuka", [{
      id: m.id,
      serialNo: x
    }]),
    op: "Numer fabryczny"
  })), m.notes && /*#__PURE__*/React.createElement(Pole, {
    l: "Notatka"
  }, m.notes)), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "pioro",
    onClick: e => otworz("sztukaPopraw", {
      id: m.id
    }, e)
  }, "Popraw dane"), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "etyk",
    onClick: () => say("Etykieta czeka na wybór wzoru", "etyk")
  }, "Generuj etykiet\u0119"), !r && !z && !wyc && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: e => otworz("wycofaj", {
      id: m.id
    }, e)
  }, "Wycofaj z magazynu"), (wyc || !hist.length && !m.serviceLog.length) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj(wyc ? {
      t: "Usunąć kartę na stałe?",
      op: "Znikną jej dane i historia serwisu. Cena zakupu i koszty zostaną w Finansach. Tego nie da się cofnąć.",
      fn: usK
    } : {
      t: "Usunąć kartę " + m.code + "?",
      op: "Sztuka zostaje w Magazynie, tylko bez numeru.",
      fn: usK
    })
  }, wyc ? "Usuń na stałe" : "Usuń kartę")), zak === "Kto miał" && /*#__PURE__*/React.createElement("div", {
    key: "k",
    className: "wjazd lista"
  }, hist.length ? hist.map((x, i) => /*#__PURE__*/React.createElement(Wiersz, {
    key: x.id,
    i: i,
    t: x.patientName,
    d: F.dmk(x.startDate) + " – " + (x.status === "aktywne" ? "teraz" : F.dm(L.koniec(x))),
    p: F.zg(L.wplacone(x)),
    onClick: e => otworz("wypozyczenie", {
      id: x.id
    }, e)
  })) : /*#__PURE__*/React.createElement(Pusto, {
    t: "Jeszcze nikt"
  })), zak === "Serwis" && /*#__PURE__*/React.createElement("div", {
    key: "s",
    className: "wjazd"
  }, /*#__PURE__*/React.createElement("form", {
    className: "pasek",
    onSubmit: dodU
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: uw,
    set: setUw,
    op: "Uwaga",
    placeholder: "Uwaga, np. dokr\u0119ci\u0107 podn\xF3\u017Cek",
    enterKeyHint: "done"
  }), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: dodU
  }, "Dodaj")), uwagi.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, uwagi.map(u => /*#__PURE__*/React.createElement("div", {
    key: u.id,
    className: "zro"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "kolko",
    "aria-label": "Zrobione: " + u.text,
    onClick: () => act("uwagaOk", [m.type, u.id], "Uwaga załatwiona")
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "ok"
  })), /*#__PURE__*/React.createElement("div", {
    className: "zro-t"
  }, /*#__PURE__*/React.createElement("b", null, u.text), /*#__PURE__*/React.createElement("small", null, F.dm(u.created))), /*#__PURE__*/React.createElement("span", {
    className: "ikc zle"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "dzwonek"
  }))))), pr !== null && /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Nast\u0119pny przegl\u0105d"
  }, /*#__PURE__*/React.createElement("span", {
    className: cx("pr", pr < 0 && "zle")
  }, /*#__PURE__*/React.createElement("b", null, F.dm(dod(T, pr))), /*#__PURE__*/React.createElement("small", null, pr < 0 ? F.dni(-pr) + " po terminie" : "za " + F.dni(pr))))), f ? /*#__PURE__*/React.createElement("div", {
    className: "ramka"
  }, /*#__PURE__*/React.createElement(PolaSerwisu, {
    v: f,
    set: q => setF({
      ...f,
      ...q
    })
  }), /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: () => setF(null)
  }, "Zostaw"), /*#__PURE__*/React.createElement(Btn, {
    onClick: zapS
  }, "Zapisz"))) : /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "klucz",
    onClick: () => setF({
      rodz: k === "cpm" ? "Przegląd" : "Naprawa",
      opis: "",
      koszt: "",
      data: T
    })
  }, "Dodaj serwis"), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, m.serviceLog.map((x, i) => /*#__PURE__*/React.createElement(Wiersz, {
    key: x.id,
    i: i,
    t: x.desc || x.type,
    d: [F.dm(x.date), x.type && x.type !== x.desc ? x.type.toLowerCase() : ""].filter(Boolean).join(", "),
    p: +x.cost ? F.zg(x.cost) : "",
    onClick: e => otworz("serwisPopraw", {
      id: m.id,
      sid: x.id
    }, e)
  }))))));
}
function ONowaSztuka({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say
    } = useA(),
    [k, setK] = useState(o.p.k || "cpm"),
    typy = s.stock.equipment.filter(e => !e.hidden && L.rodz(e.name) === k).map(e => e.name),
    [v, setV] = useState({
      typ: o.p.typ || "",
      kod: null,
      cena: "",
      nr: "",
      data: o.p.nadaj ? "" : T,
      bez: false
    }),
    [bl, setBl] = useState(false),
    set = q => {
      setV(x => ({
        ...x,
        ...q
      }));
      setBl(false);
    },
    nadaj = !!o.p.nadaj,
    kod = v.kod === null ? L.kodNowy(s, k) : v.kod,
    typ = v.typ || typy[0] || "";
  const zap = () => {
    if (!typ.trim()) {
      say("Wpisz model", "dzwonek");
      return;
    }
    const t = L.rodz(typ) === k ? typ : (k === "wozek" ? "Wózek " : SP[k].n + " ") + typ;
    if (!v.bez && (!kod.trim() || L.kodZajety(s, kod))) {
      setBl(true);
      say(kod.trim() ? "Ten numer ma już inna sztuka" : "Wpisz numer", "dzwonek");
      return;
    }
    if (act("sztukaNowa", [k, {
      type: t,
      code: kod.trim(),
      serialNo: v.nr.trim(),
      price: +v.cena || 0,
      purchaseDate: v.data,
      createdAt: T,
      ...(v.bez ? {
        bez: true
      } : {})
    }, nadaj], v.bez ? "Dodane bez numeru" : kod.trim() + " na półce")) zamknij(o.id);
  };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: nadaj ? "Nadaj numer" : "Nowa sztuka",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz", v.bez ? "" : " " + kod)
  }, nadaj ? /*#__PURE__*/React.createElement("div", {
    className: "notg"
  }, /*#__PURE__*/React.createElement("h1", null, nazT(typ))) : /*#__PURE__*/React.createElement("div", {
    className: "cztery wk"
  }, RODZAJE.map(x => /*#__PURE__*/React.createElement("button", {
    key: x,
    type: "button",
    "aria-pressed": x === k,
    className: cx("kaf", x === k && "on"),
    onClick: () => {
      setK(x);
      set({
        typ: "",
        kod: null
      });
    }
  }, /*#__PURE__*/React.createElement(Rysu, {
    k: x,
    tlo: "p"
  }), /*#__PURE__*/React.createElement("b", null, SP[x].n)))), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, !nadaj && typy.length > 0 && /*#__PURE__*/React.createElement(Pole, {
    l: "Model",
    kl: "pole-w"
  }, /*#__PURE__*/React.createElement(Plki, {
    v: typ,
    set: x => set({
      typ: x
    }),
    o: typy.map(t => [t, nazT(t)]),
    op: "Model"
  })), !nadaj && /*#__PURE__*/React.createElement(Pole, {
    l: typy.length ? "Inny model" : "Model"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: typy.includes(v.typ) ? "" : v.typ,
    set: x => set({
      typ: x
    }),
    op: "Nazwa modelu",
    placeholder: "wpisz"
  })), !nadaj && /*#__PURE__*/React.createElement(Pole, {
    l: "Bez numeru"
  }, /*#__PURE__*/React.createElement(Przel, {
    v: v.bez,
    set: x => set({
      bez: x
    }),
    op: "Bez numeru"
  })), !v.bez && /*#__PURE__*/React.createElement(Pole, {
    l: "Numer",
    kl: bl && "blad"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: kod,
    set: x => set({
      kod: x
    }),
    op: "Numer",
    autoCapitalize: "characters"
  })), !v.bez && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Pole, {
    l: "Cena zakupu"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.cena,
    set: x => set({
      cena: x
    }),
    op: "Cena zakupu"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Numer fabryczny"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.nr,
    set: x => set({
      nr: x
    }),
    op: "Numer fabryczny",
    placeholder: "dopisz"
  }))), /*#__PURE__*/React.createElement(DataPole, {
    l: "Kupiono",
    v: v.data,
    set: x => set({
      data: x
    })
  }))));
}
