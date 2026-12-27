function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Pacjenci i klienci na jednej liście, wizyty, wpisy w kalendarzu i wózki na NFZ. */
function Ekran({
  tyt,
  prawo,
  children,
  kl,
  bok
}) {
  const {
    otworz,
    komp
  } = useA();
  return /*#__PURE__*/React.createElement("div", {
    className: cx("ekr", kl)
  }, /*#__PURE__*/React.createElement("header", {
    className: "gora"
  }, /*#__PURE__*/React.createElement("h1", null, tyt), prawo, !komp && /*#__PURE__*/React.createElement(Ikp, {
    ik: "lupa",
    op: "Szukaj",
    onClick: e => otworz("szukaj", {}, e)
  })), /*#__PURE__*/React.createElement("div", {
    className: "ekr-t"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ekr-w"
  }, children)), bok);
}
function Pacjenci() {
  const {
      s,
      otworz
    } = useA(),
    ref = useRef(null),
    [arch, setArch] = useState(false),
    ar = s.patients.filter(p => p.archived).sort((a, b) => a.name.localeCompare(b.name, "pl")),
    zal = useMemo(() => {
      const o = {};
      L.zalegle(s).forEach(z => {
        if (z.po) o[z.pid] = (o[z.pid] || 0) + z.po;
      });
      return o;
    }, [s]);
  const l = useMemo(() => s.patients.filter(p => !p.archived).sort((a, b) => F.nazw(a.name).localeCompare(F.nazw(b.name), "pl") || a.name.localeCompare(b.name, "pl")), [s.patients]),
    gr = [];
  l.forEach(p => {
    const x = (F.nazw(p.name)[0] || "?").toUpperCase();
    if (!gr.length || gr[gr.length - 1][0] !== x) gr.push([x, []]);
    gr[gr.length - 1][1].push(p);
  });
  const akt = useMemo(() => {
    const o = {};
    L.aktywne(s).forEach(r => {
      o[r.patientId] = o[r.patientId] || r;
    });
    return o;
  }, [s.rentals]);
  const skok = x => {
    const e = ref.current.querySelector('[data-lit="' + x + '"]'),
      t = ref.current.closest(".ekr-t");
    if (e && t) t.scrollTo({
      top: e.offsetTop - 6,
      behavior: "auto"
    });
  };
  const po = e => {
    if (e.buttons || e.pointerType !== "mouse") {
      const q = document.elementFromPoint(e.clientX, e.clientY);
      if (q && q.dataset.l) skok(q.dataset.l);
    }
  };
  let i = 0;
  return /*#__PURE__*/React.createElement(Ekran, {
    tyt: "Pacjenci",
    bok: gr.length > 6 && /*#__PURE__*/React.createElement("nav", {
      className: "lit",
      "aria-label": "Litery",
      onPointerDown: e => {
        e.currentTarget.releasePointerCapture && e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId) && e.target.releasePointerCapture(e.pointerId);
      },
      onPointerMove: po
    }, gr.map(([x]) => /*#__PURE__*/React.createElement("button", {
      key: x,
      type: "button",
      "data-l": x,
      onClick: () => skok(x)
    }, x)))
  }, /*#__PURE__*/React.createElement("div", {
    ref: ref,
    className: "pac"
  }, l.length ? gr.map(([x, m]) => /*#__PURE__*/React.createElement("section", {
    key: x,
    "data-lit": x
  }, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, x), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, m.map(p => /*#__PURE__*/React.createElement(Wiersz, {
    key: p.id,
    i: i++,
    l: /*#__PURE__*/React.createElement(Znak, {
      p: p,
      r: akt[p.id]
    }),
    t: p.name,
    d: /*#__PURE__*/React.createElement(React.Fragment, null, zal[p.id] ? /*#__PURE__*/React.createElement("span", {
      className: "zle"
    }, F.zg(zal[p.id]), " po terminie, ") : null, F.miasto(p.address) || p.address || "bez adresu"),
    onClick: e => otworz("pacjent", {
      id: p.id
    }, e),
    akcja: /*#__PURE__*/React.createElement(Dzwon, {
      tel: p.phone,
      kto: p.name
    })
  }))))) : /*#__PURE__*/React.createElement(Pusto, {
    t: "Nie ma jeszcze nikogo",
    b: "Dodaj osob\u0119",
    fn: e => otworz("osoba", {}, e),
    k: "balkonik"
  }), ar.length > 0 && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Archiwum"), arch ? /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, ar.map((p, j) => /*#__PURE__*/React.createElement(Wiersz, {
    key: p.id,
    i: j,
    l: /*#__PURE__*/React.createElement(Znak, {
      p: p
    }),
    t: p.name,
    d: F.miasto(p.address) || p.address,
    onClick: e => otworz("pacjent", {
      id: p.id
    }, e)
  }))) : /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    onClick: () => setArch(true)
  }, "Poka\u017C, ", ar.length))));
}
const cpmO = c => [c.thigh ? "udo " + c.thigh : "", c.shank ? "podudzie " + c.shank : ""].filter(Boolean).join(", ") + " cm";
/* ustawienia szyny: z wypożyczeń i dopisane ręcznie */
function OSzynaU({
  o
}) {
  const {
      s,
      act,
      pytaj,
      say,
      otworz
    } = useA(),
    p = useRzecz(o, L.os(s, o.p.id)),
    l = p ? cpmEntries(p, s.rentals) : [],
    [v, setV] = useState({
      brand: (l[0] || {}).brand || "",
      thigh: "",
      shank: "",
      date: T
    }),
    set = q => setV({
      ...v,
      ...q
    });
  if (!p) return null;
  const zap = () => {
    const c = cpmPack(v, null);
    if (!c || !c.brand) {
      say(c ? "Wybierz markę" : "Wpisz udo albo podudzie", "dzwonek");
      return;
    }
    if (act("osoba", [{
      id: p.id,
      cpmLog: (Array.isArray(p.cpmLog) ? p.cpmLog : []).concat({
        id: nid(),
        date: v.date,
        ...c
      })
    }], "Zapisane")) set({
      thigh: "",
      shank: ""
    });
  };
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: "Ustawienia szyny, " + F.nazw(p.name),
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement(Seg, {
    v: v.brand,
    set: x => set({
      brand: x
    }),
    o: CPM_BRANDS,
    op: "Marka szyny"
  }), /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, [["thigh", "Udo"], ["shank", "Podudzie"]].map(([f, n]) => /*#__PURE__*/React.createElement("label", {
    key: f,
    className: "cm"
  }, /*#__PURE__*/React.createElement("span", null, n), /*#__PURE__*/React.createElement("input", {
    inputMode: "numeric",
    value: v[f],
    placeholder: "\u2014",
    "aria-label": n + " w centymetrach",
    onChange: e => set({
      [f]: cpmDigits(e.target.value)
    })
  }), /*#__PURE__*/React.createElement("small", null, "cm")))), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Dzie\u0144"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.date,
    set: x => set({
      date: x
    }),
    op: "pomiar"
  }))), l.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, l.map((x, i) => /*#__PURE__*/React.createElement(Wiersz, {
    key: x.key,
    i: i,
    t: cpmO(x),
    d: [x.brand, F.dm(x.date), x.src === "karta" ? "" : "wypożyczenie"].filter(Boolean).join(", "),
    onClick: x.rentalId ? e => otworz("wypozyczenie", {
      id: x.rentalId
    }, e) : undefined,
    akcja: x.src === "karta" ? /*#__PURE__*/React.createElement(Ikp, {
      ik: "kosz",
      className: "cichy",
      op: "Usuń, " + F.dm(x.date),
      onClick: () => pytaj({
        t: "Usunąć ten wpis?",
        op: cpmO(x) + ", " + F.dm(x.date),
        fn: () => act("osoba", [{
          id: p.id,
          cpmLog: p.cpmLog.filter(c => !c || c.id !== x.id)
        }], "Usunięte")
      })
    }) : /*#__PURE__*/React.createElement("span", {
      className: "ikp pusty"
    })
  }))));
}
function OPacjent({
  o
}) {
  const {
      s,
      act,
      otworz,
      pytaj,
      zamknij,
      say
    } = useA(),
    p = useRzecz(o, L.os(s, o.p.id)),
    [ile, setIle] = useState(4);
  if (!p) return null;
  const wiz = s.visits.filter(v => v.patientId === p.id).sort((a, b) => b.date.localeCompare(a.date)),
    byl = wiz.filter(v => v.status === "zakończona"),
    bed = wiz.filter(v => v.status === "zaplanowana").reverse().slice(0, 3),
    not = byl.find(v => v.notes),
    wyp = s.rentals.filter(r => r.patientId === p.id).sort((a, b) => b.startDate.localeCompare(a.startDate)),
    akt = wyp.filter(r => r.status === "aktywne"),
    cpm = CPM_BRANDS.map(b => cpmLast(cpmEntries(p, s.rentals), b)).filter(Boolean);
  const odK = byl.map(v => v.date).concat(wyp.map(r => r.startDate), s.nfz.filter(n => n.patientId === p.id).map(n => n.orderDate)).filter(d => d && d <= T).sort()[0],
    moje = new Set(wiz.map(v => "visit-" + v.id)),
    nf = s.nfz.filter(n => n.patientId === p.id),
    rucz = !byl.length && !wyp.length && !nf.length,
    zap = suma(s.finances, f => moje.has(f.sourceId) || (L.wypDla(s, f) || {}).patientId === p.id ? f.amount : 0),
    hist = byl.map(v => ({
      d: v.date,
      v
    })).concat(wyp.filter(r => r.status === "zakończone").map(r => ({
      d: r.startDate,
      r
    }))).sort((a, b) => b.d.localeCompare(a.d)),
    zal = L.zalegle(s).filter(z => z.pid === p.id),
    wiek = p.birthday && +T.slice(0, 4) - +p.birthday.slice(0, 4) - (T.slice(5) < p.birthday.slice(5) ? 1 : 0);
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: p.name,
    prawo: p.anonymized ? null : /*#__PURE__*/React.createElement(Ikp, {
      ik: "pioro",
      op: "Edytuj",
      onClick: e => otworz("osoba", {
        id: p.id
      }, e)
    }),
    stopka: p.anonymized ? null : /*#__PURE__*/React.createElement("div", {
      className: "akcje"
    }, /*#__PURE__*/React.createElement(Akc, _extends({
      ik: "tel",
      wyl: !p.phone
    }, p.phone ? {
      href: "tel:" + p.phone.replace(/\s/g, "")
    } : {
      onClick: () => say("Nie ma numeru")
    }), "Zadzwo\u0144"), /*#__PURE__*/React.createElement(Akc, {
      ik: "sms",
      onClick: e => otworz("sms", {
        os: p,
        z: zal[0],
        r: akt[0],
        rodz: zal[0] ? "zaplata" : akt[0] ? "odbior" : "zwykly"
      }, e)
    }, "SMS"), /*#__PURE__*/React.createElement(Akc, _extends({
      ik: "mapa",
      wyl: !p.address
    }, p.address ? {
      href: trasa(p.address),
      target: "_blank",
      rel: "noreferrer"
    } : {
      onClick: () => say("Nie ma adresu")
    }), "Trasa"), /*#__PURE__*/React.createElement(Akc, {
      ik: "kal",
      gl: true,
      onClick: e => otworz("nowaWizyta", {
        osoba: p.id
      }, e)
    }, "Nowa wizyta"))
  }, /*#__PURE__*/React.createElement("div", {
    className: "notg"
  }, not ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("small", null, F.pelna(not.date)), /*#__PURE__*/React.createElement("h1", null, not.notes)) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("small", null, F.miasto(p.address)), /*#__PURE__*/React.createElement("h1", null, p.notes || p.diagnosis || p.name))), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, zal.map(z => /*#__PURE__*/React.createElement("button", {
    key: z.k,
    type: "button",
    "data-od": "",
    className: "zalp",
    onClick: e => otworz("wplata", {
      k: z.k
    }, e)
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, "Zaleg\u0142e ", F.zg(z.razem)), /*#__PURE__*/React.createElement("small", null, L.zaCo(s, z), z.po ? ", " + F.po(z.termin) : "")), /*#__PURE__*/React.createElement(Ik, {
    n: "p"
  }))), (bed.length > 0 || akt.length > 0) && /*#__PURE__*/React.createElement("ol", {
    className: "os"
  }, akt.map(r => /*#__PURE__*/React.createElement("li", {
    key: r.id,
    className: "ok"
  }, /*#__PURE__*/React.createElement("time", null, F.dmk(r.reserved ? r.startDate : L.odbior(r))), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "os-t",
    onClick: e => otworz("wypozyczenie", {
      id: r.id
    }, e)
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, L.kod(s, r)), /*#__PURE__*/React.createElement("small", null, r.reserved ? "dowóz " + F.za(r.startDate) : r.renewable && !r.plannedReturn ? "miesiąc do " + F.dm(L.odbior(r)) : "odbiór " + F.za(L.odbior(r)))), /*#__PURE__*/React.createElement(Rysu, {
    k: L.rodz(r.equipment),
    stan: "pacjent"
  })))), bed.map(v => /*#__PURE__*/React.createElement("li", {
    key: v.id
  }, /*#__PURE__*/React.createElement("time", null, F.dmk(v.date)), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "os-t",
    onClick: e => otworz(v.date <= T ? "powizycie" : "wizytaK", {
      id: v.id
    }, e)
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, "Wizyta"), /*#__PURE__*/React.createElement("small", null, F.dz(v.date), ", ", wizG(v))), /*#__PURE__*/React.createElement("em", null, F.zg(v.price)))))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Dane"), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, p.diagnosis && /*#__PURE__*/React.createElement(Pole, {
    l: "Diagnoza"
  }, p.diagnosis), /*#__PURE__*/React.createElement(Pole, {
    l: "Jak doj\u015B\u0107"
  }, /*#__PURE__*/React.createElement(Notka, {
    v: p.access,
    set: v => act("osoba", [{
      id: p.id,
      access: v
    }]),
    op: "Jak doj\u015B\u0107"
  })), p.birthday && /*#__PURE__*/React.createElement(Pole, {
    l: "Urodziny"
  }, +p.birthday.slice(8), " ", MIESD[+p.birthday.slice(5, 7) - 1], ", ", wiek, " ", odm(wiek, "rok", "lata", "lat")), !p.anonymized && /*#__PURE__*/React.createElement(Pole, {
    l: "Ustawienia szyny"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lnk",
    "data-od": "",
    onClick: e => otworz("szynaU", {
      id: p.id
    }, e)
  }, cpm.length ? cpm.map(c => (cpm.length > 1 ? c.brand + ": " : "") + cpmO(c)).join("; ") : "dopisz")), /*#__PURE__*/React.createElement(Pole, {
    l: "Razem zap\u0142acone"
  }, /*#__PURE__*/React.createElement("b", null, F.zl(zap))), byl.length > 0 && /*#__PURE__*/React.createElement(Pole, {
    l: "Wizyty"
  }, byl.length, ", \u015Brednio ", F.zl(suma(byl, v => +v.price || 0) / byl.length)), odK && /*#__PURE__*/React.createElement(Pole, {
    l: "Klient od"
  }, F.miesR(odK.slice(0, 7)).toLowerCase()), /*#__PURE__*/React.createElement(Pole, {
    l: "Telefon"
  }, p.phone ? /*#__PURE__*/React.createElement("a", {
    href: "tel:" + p.phone.replace(/\s/g, "")
  }, p.phone) : "brak"), (p.phones || []).map(x => /*#__PURE__*/React.createElement(Pole, {
    key: x.id,
    l: Duza(x.label) || "Drugi numer"
  }, /*#__PURE__*/React.createElement("a", {
    href: "tel:" + x.number.replace(/\s/g, "")
  }, x.number))), (p.emails || []).map(x => /*#__PURE__*/React.createElement(Pole, {
    key: x.id,
    l: Duza(x.label) || "E-mail"
  }, /*#__PURE__*/React.createElement("a", {
    href: "mailto:" + x.address
  }, x.address))), /*#__PURE__*/React.createElement(Pole, {
    l: "Adres"
  }, p.address ? /*#__PURE__*/React.createElement("a", {
    href: trasa(p.address),
    target: "_blank",
    rel: "noreferrer"
  }, p.address) : "brak"), ZRODLA[p.source] && /*#__PURE__*/React.createElement(Pole, {
    l: "\u0179r\xF3d\u0142o"
  }, ZRODLA[p.source][0]), nf.map(n => /*#__PURE__*/React.createElement(Pole, {
    key: n.id,
    l: "W\xF3zek na NFZ"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lnk",
    onClick: e => otworz("nfz", {
      id: n.id
    }, e)
  }, n.orderDate ? F.dm(n.orderDate) : "bez daty"))), p.notes && /*#__PURE__*/React.createElement(Pole, {
    l: "Notatka"
  }, p.notes))), hist.length > 0 && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Historia"), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, hist.slice(0, ile).map((x, i) => x.v ? /*#__PURE__*/React.createElement(Wiersz, {
    key: "v" + x.v.id,
    i: i,
    t: F.dm(x.d),
    d: x.v.notes || "wizyta",
    p: F.zg(x.v.price),
    onClick: e => otworz("wizytaK", {
      id: x.v.id
    }, e)
  }) : /*#__PURE__*/React.createElement(Wiersz, {
    key: "r" + x.r.id,
    i: i,
    t: L.kod(s, x.r),
    d: F.dm(x.r.startDate) + " – " + F.dm(L.koniec(x.r)),
    p: F.zg(L.wplacone(x.r)),
    onClick: e => otworz("wypozyczenie", {
      id: x.r.id
    }, e)
  }))), hist.length > ile && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    onClick: () => setIle(ile + 10)
  }, "Poka\u017C wi\u0119cej, ", hist.length - ile)), !p.anonymized && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: p.archived ? "cofnij" : "pudlo",
    onClick: () => {
      if (!p.archived && (akt.length || bed.length)) {
        say(akt.length ? "Ma teraz wypożyczony sprzęt" : "Ma zaplanowane wizyty", "dzwonek");
        return;
      }
      act("osobaArch", [p.id, !p.archived], p.archived ? "Wraca na listę" : "W archiwum");
      if (!p.archived) zamknij(o.id);
    }
  }, p.archived ? "Przywróć na listę" : "Do archiwum"), !p.anonymized && !rucz && !akt.length && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć dane osobowe?",
      op: p.name + ": zniknie nazwisko, telefon, adres i notatki. Daty i kwoty zostaną. Tego nie da się cofnąć.",
      fn: () => {
        zamknij(o.id);
        act("osobaAnon", [p.id], "Dane osobowe usunięte");
      }
    })
  }, "Usu\u0144 dane osobowe"), rucz && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć pacjenta?",
      op: p.name + (akt.length ? " ma teraz wypożyczony sprzęt." : bed.length ? " ma zaplanowane wizyty, też znikną." : ". Zapłacone kwoty zostaną w Finansach."),
      fn: () => {
        zamknij(o.id);
        act("osobaUsun", [p.id], "Pacjent usunięty");
      }
    })
  }, "Usu\u0144 pacjenta")));
}
/* lista numerów albo e-maili z podpisem */
function Kontakty({
  l,
  k,
  set,
  n,
  ph,
  r
}) {
  return /*#__PURE__*/React.createElement(Pole, {
    l: n,
    kl: "pole-w"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kont"
  }, l.map((x, i) => /*#__PURE__*/React.createElement("div", {
    key: x.id
  }, /*#__PURE__*/React.createElement(Wpis, _extends({
    v: x[k],
    set: t => set(l.map((q, j) => j === i ? {
      ...q,
      [k]: t
    } : q)),
    op: ph + " " + (i + 1),
    placeholder: ph
  }, r)), /*#__PURE__*/React.createElement(Wpis, {
    v: x.label || "",
    set: t => set(l.map((q, j) => j === i ? {
      ...q,
      label: t
    } : q)),
    op: "Czyj, " + ph + " " + (i + 1),
    placeholder: "czyj"
  }), /*#__PURE__*/React.createElement(Ikp, {
    ik: "x",
    op: "Usuń " + ph + " " + (i + 1),
    onClick: () => set(l.filter((_, j) => j !== i))
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => set(l.concat({
      id: nid(),
      [k]: "",
      label: ""
    }))
  }, "Dodaj")));
}
function OOsoba({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say,
      otworz
    } = useA(),
    p = L.os(s, o.p.id),
    [v, setV] = useState(() => {
      const a = p && F.rozbij(p.address);
      return p ? {
        ...p,
        street: a.ulica,
        city: a.miasto,
        phones: p.phones || [],
        emails: p.emails || []
      } : {
        name: o.p.imie || "",
        phone: "",
        phones: [],
        emails: [],
        street: "",
        city: "",
        diagnosis: "",
        access: "",
        birthday: "",
        defaultPrice: "",
        notes: "",
        source: ""
      };
    }),
    set = q => setV(x => ({
      ...x,
      ...q
    })),
    P = (k, l, r) => /*#__PURE__*/React.createElement(Pole, {
      l: l
    }, r ? /*#__PURE__*/React.createElement(Wpis, _extends({
      v: v[k] || "",
      set: x => set({
        [k]: x
      }),
      op: l,
      placeholder: "dopisz"
    }, r)) : /*#__PURE__*/React.createElement(Rosnie, {
      v: v[k] || "",
      set: x => set({
        [k]: x
      }),
      op: l,
      ph: "dopisz"
    }));
  const st = useMemo(() => L.stat(s).zr, [s]);
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: p ? "Dane osoby" : "Nowa osoba",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: () => {
        if (v.name.trim().length < 3) {
          say("Wpisz imię i nazwisko", "dzwonek");
          return;
        }
        const n = act("osoba", [v], "Zapisane");
        if (n) {
          zamknij(o.id);
          if (!p) otworz("pacjent", {
            id: n._ost
          });
        }
      }
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "gorne"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.name,
    set: x => set({
      name: x
    }),
    op: "Imi\u0119 i nazwisko",
    placeholder: "Imi\u0119 i nazwisko",
    autoCapitalize: "words",
    className: "duzy"
  })), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, !p && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Zrodla, {
    v: v.source,
    set: x => set({
      source: x
    })
  }), st.some(x => x.v) && /*#__PURE__*/React.createElement(Kolko, {
    d: st
  })), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, P("phone", "Telefon", {
    inputMode: "tel"
  }), /*#__PURE__*/React.createElement(Kontakty, {
    l: v.phones,
    k: "number",
    set: x => set({
      phones: x
    }),
    n: "Inne numery",
    ph: "numer",
    r: {
      inputMode: "tel"
    }
  }), P("street", "Ulica i numer"), P("city", "Miejscowość"), P("access", "Jak dojść"), P("diagnosis", "Diagnoza"), /*#__PURE__*/React.createElement(Pole, {
    l: "Urodziny"
  }, /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "wpis",
    value: v.birthday || "",
    "aria-label": "Urodziny",
    onChange: e => set({
      birthday: e.target.value
    })
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Cena wizyty"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.defaultPrice,
    set: x => set({
      defaultPrice: x
    }),
    op: "Cena wizyty",
    ph: String(CENA.wizyta)
  })), /*#__PURE__*/React.createElement(Kontakty, {
    l: v.emails,
    k: "address",
    set: x => set({
      emails: x
    }),
    n: "E-mail",
    ph: "e-mail",
    r: {
      inputMode: "email",
      autoCapitalize: "none"
    }
  }), P("notes", "Notatka")), p && /*#__PURE__*/React.createElement(Zrodla, {
    v: v.source,
    set: x => set({
      source: x
    })
  })));
}
/* skąd przychodzą klienci: kółko z podpisami przy danych */
function Kolko({
  d
}) {
  const r = suma(d, x => x.v) || 1,
    R = 42,
    O = 2 * Math.PI * R;
  let a = 0;
  return /*#__PURE__*/React.createElement("div", {
    className: "kolo"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("span", null, "Ostatnie 12 miesi\u0119cy"), /*#__PURE__*/React.createElement("b", null, r, " ", odm(r, "osoba", "osoby", "osób"))), /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 120 120",
    role: "img",
    "aria-label": d.map(x => x.n + " " + x.v).join(", ")
  }, d.map((x, i) => {
    const l = x.v / r * O,
      e = /*#__PURE__*/React.createElement("circle", {
        key: x.k,
        className: "c-" + ZRODLA[x.k][2],
        cx: "60",
        cy: "60",
        r: R,
        strokeDasharray: Math.max(0, l - 3) + " " + O,
        style: {
          "--o": -a,
          "--i": i
        }
      });
    a += l;
    return x.v ? e : null;
  })), /*#__PURE__*/React.createElement("ul", null, d.map(x => /*#__PURE__*/React.createElement("li", {
    key: x.k
  }, /*#__PURE__*/React.createElement("i", {
    className: "c-" + ZRODLA[x.k][2]
  }), /*#__PURE__*/React.createElement("span", null, x.n), /*#__PURE__*/React.createElement("b", null, x.v)))));
}

/* wizyty */
const GodzW = ({
  v,
  set
}) => {
  const {
      s
    } = useA(),
    dl = L.dlugo(s, "visit");
  return /*#__PURE__*/React.createElement(GodzOdDo, {
    a: v.allDay ? "" : v.time,
    b: v.allDay ? "" : v.endTime,
    pusta: true,
    min: dl,
    set: (a, b) => set(a ? {
      allDay: false,
      time: a,
      endTime: b || doGodz("", "", a, dl)
    } : {
      allDay: true,
      time: "",
      endTime: ""
    })
  });
};
const RodzW = ({
  v,
  set
}) => /*#__PURE__*/React.createElement(Pole, {
  l: "Rodzaj"
}, /*#__PURE__*/React.createElement("span", {
  className: "wyb-m"
}, /*#__PURE__*/React.createElement("select", {
  className: "wpis",
  value: v,
  "aria-label": "Rodzaj wizyty",
  onChange: e => set(e.target.value)
}, (VISIT_TYPES.includes(v) ? [] : [v]).concat(VISIT_TYPES).map(x => /*#__PURE__*/React.createElement("option", {
  key: x,
  value: x
}, x))), /*#__PURE__*/React.createElement(Ik, {
  n: "dol"
})));
const wizG = v => v.allDay || !v.time ? "cały dzień" : v.time;
function OPoWizycie({
  o
}) {
  const {
      s,
      act,
      zamknij,
      pytaj,
      otworz
    } = useA(),
    v = useRzecz(o, s.visits.find(x => x.id === o.p.id)),
    [n, setN] = useState(v && v.notes || ""),
    [wp, setWp] = useState(true),
    [jak, setJak] = useState(JAK0),
    nd = v && dod(v.date, 7),
    jest = v && s.visits.find(x => x.patientId === v.patientId && x.date > v.date && x.status === "zaplanowana"),
    [nas, setNas] = useState(true),
    b = useRef(null);
  if (!v) return null;
  const p = L.os(s, v.patientId),
    zap = () => {
      const od = b.current && wzgl(b.current);
      if (act("poWizycie", [v.id, {
        notatka: n.trim(),
        wplata: wp,
        jak,
        nast: nas && !jest ? nd : null
      }], "Zapisane")) {
        if (wp) lec(od, +v.price);
        zamknij(o.id);
      }
    };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Po wizycie",
    prawo: /*#__PURE__*/React.createElement(Dzwon, {
      tel: (p || {}).phone,
      kto: v.patientName
    }),
    stopka: /*#__PURE__*/React.createElement("div", {
      ref: b
    }, /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz"))
  }, /*#__PURE__*/React.createElement("div", {
    className: "notg"
  }, /*#__PURE__*/React.createElement("h1", null, v.patientName), /*#__PURE__*/React.createElement("small", null, F.dz(v.date), ", ", v.time, p ? ", " + F.miasto(p.address) : "")), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement(Rosnie, {
    kl: "nota",
    v: n,
    set: setN,
    op: "Notatka z wizyty",
    ph: "Notatka z wizyty",
    min: 170
  }), /*#__PURE__*/React.createElement(Ptak, {
    v: wp,
    set: setWp
  }, "Wp\u0142ata ", F.zg(v.price)), wp && /*#__PURE__*/React.createElement(JakZ, {
    v: jak,
    set: setJak
  }), jest ? /*#__PURE__*/React.createElement("p", {
    className: "cicho"
  }, "Nast\u0119pna wizyta ", F.dz(jest.date), ", ", jest.time) : /*#__PURE__*/React.createElement(Ptak, {
    v: nas,
    set: setNas,
    p: F.dz(nd) + ", " + v.time
  }, "Nast\u0119pna wizyta"), /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: e => otworz("wizytaK", {
      id: v.id
    }, e)
  }, "Zmie\u0144 termin"), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: () => pytaj({
      t: "Wizyta się nie odbyła?",
      op: v.patientName + ", " + F.dz(v.date),
      tak: "Odwołaj",
      fn: () => {
        act("wizyta", [v.id, {
          status: "anulowana"
        }], "Wizyta odwołana");
        zamknij(o.id);
      }
    })
  }, "Nie odby\u0142a si\u0119"))));
}
function OWizyta({
  o
}) {
  const {
      s,
      act,
      zamknij,
      pytaj,
      otworz,
      zamien
    } = useA(),
    v = useRzecz(o, s.visits.find(x => x.id === o.p.id)),
    [f, setF] = useState(v && {
      date: v.date,
      time: v.time,
      endTime: v.endTime || (v.allDay ? "" : doGodz("", "", v.time, L.dlugo(s, "visit"))),
      allDay: !!v.allDay,
      type: v.type,
      price: String(v.price),
      notes: v.notes || ""
    }),
    set = q => setF(x => ({
      ...x,
      ...q
    }));
  if (!v) return null;
  const p = L.os(s, v.patientId),
    f0 = useRef(f),
    zm = Object.keys(f).some(k => f[k] !== f0.current[k]),
    dal = s.visits.filter(x => x.patientId === v.patientId && x.status === "zaplanowana" && x.date > v.date).length,
    us = d => {
      act("wizytaUsun", [v.id, d], d ? "Wizyty usunięte" : "Wizyta usunięta");
      zamknij(o.id);
    };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Wizyta",
    prawo: /*#__PURE__*/React.createElement(Dzwon, {
      tel: (p || {}).phone,
      kto: v.patientName
    }),
    stopka: /*#__PURE__*/React.createElement(Btn, {
      disabled: !zm,
      onClick: () => {
        const c = {};
        Object.keys(f).forEach(k => {
          if (f[k] !== f0.current[k]) c[k] = f[k];
        });
        if (act("wizyta", [v.id, c], "Zapisane")) zamknij(o.id);
      }
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "notg"
  }, /*#__PURE__*/React.createElement("h1", null, v.patientName), /*#__PURE__*/React.createElement("small", null, v.status === "zakończona" ? "odbyła się " : "", F.termin(v.date), p ? ", " + F.miasto(p.address) : "")), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Dzie\u0144"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: f.date,
    set: x => set({
      date: x
    }),
    op: "wizyta"
  })), /*#__PURE__*/React.createElement(GodzW, {
    v: f,
    set: set
  }), /*#__PURE__*/React.createElement(RodzW, {
    v: f.type,
    set: x => set({
      type: x
    })
  }), /*#__PURE__*/React.createElement(Pole, {
    l: "Cena"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: f.price,
    set: x => set({
      price: x
    }),
    op: "Cena"
  })), p && /*#__PURE__*/React.createElement(Pole, {
    l: "Adres"
  }, /*#__PURE__*/React.createElement("a", {
    href: trasa(p.address),
    target: "_blank",
    rel: "noreferrer"
  }, p.address)), p && p.access && /*#__PURE__*/React.createElement(Pole, {
    l: "Jak doj\u015B\u0107"
  }, p.access)), /*#__PURE__*/React.createElement(Rosnie, {
    kl: "nota",
    v: f.notes,
    set: x => set({
      notes: x
    }),
    op: "Notatka",
    ph: "Notatka",
    min: 96
  }), /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, p && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    ik: "ludzie",
    onClick: e => otworz("pacjent", {
      id: p.id
    }, e)
  }, "Karta pacjenta"), p && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    ik: "kopiuj",
    onClick: () => zamien("nowaWizyta", {
      osoba: p.id,
      data: T,
      godz: v.time,
      cena: String(v.price),
      typ: v.type,
      caly: !!v.allDay,
      dlugo: v.endTime && v.time ? [v.time, v.endTime] : null
    })
  }, "Powiel"), v.status === "zaplanowana" && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    ik: "ok",
    onClick: e => otworz("powizycie", {
      id: v.id
    }, e)
  }, "Po wizycie")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj(dal ? {
      t: "Usunąć wizytę?",
      op: "Są jeszcze następne wizyty: " + dal,
      opcje: [["Tylko tę", () => us(false)], ["Tę i wszystkie następne", () => us(true)]]
    } : {
      t: "Usunąć wizytę?",
      op: v.patientName + ", " + F.dz(v.date),
      fn: () => us(false)
    })
  }, "Usu\u0144 wizyt\u0119")));
}
function ONowaWizyta({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say,
      ref
    } = useA(),
    p0 = L.os(s, o.p.osoba),
    [v, setV] = useState({
      osoba: o.p.osoba || 0,
      imie: "",
      tel: "",
      ulica: "",
      miasto: "",
      zrodlo: "",
      data: o.p.data || dod(T, 1),
      time: o.p.caly ? "" : o.p.godz || "16:00",
      endTime: o.p.caly ? "" : o.p.dlugo ? doGodz(o.p.dlugo[0], o.p.dlugo[1], o.p.godz, 60) : doGodz("", "", o.p.godz || "16:00", L.dlugo(s, "visit")),
      allDay: !!o.p.caly,
      typ: o.p.typ || VISIT_TYPES[0],
      notatka: "",
      cena: o.p.cena || p0 && p0.defaultPrice || "",
      ile: 1
    }),
    [bl, setBl] = useState(false),
    set = q => {
      setV(x => ({
        ...x,
        ...q
      }));
      setBl(false);
    },
    p = L.os(s, v.osoba),
    cena = v.cena || p && p.defaultPrice || String(CENA.wizyta),
    tego = L.dojazdy(L.dzien(s, v.data, "Firma"));
  const zap = () => {
    if (!v.osoba && v.imie.trim().length < 3) {
      setBl(true);
      say("Wybierz osobę", "dzwonek");
      return;
    }
    let id = v.osoba;
    if (!id) {
      const n = act("osoba", [{
        name: v.imie,
        phone: v.tel,
        street: v.ulica,
        city: v.miasto,
        source: v.zrodlo
      }]);
      if (!n) return;
      id = n._ost;
    }
    if (act("wizyty", [{
      osoba: id,
      tel: v.tel,
      ulica: v.ulica,
      miasto: v.miasto,
      data: v.data,
      godz: v.time,
      do: v.endTime === doGodz("", "", v.time, L.dlugo(s, "visit")) ? "" : v.endTime,
      caly: v.allDay,
      typ: v.typ,
      notatka: v.notatka,
      cena,
      ile: v.ile
    }], v.ile > 1 ? v.ile + " " + odm(v.ile, "wizyta", "wizyty", "wizyt") + ", od " + F.dz(v.data) : "Wizyta " + F.dz(v.data) + ", " + (v.allDay ? "cały dzień" : v.time))) zamknij(o.id);
  };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Nowa wizyta",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw sam"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(WybOs, {
    v: v,
    set: set,
    blad: bl
  }), /*#__PURE__*/React.createElement(Pole, {
    l: "Dzie\u0144"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.data,
    set: x => set({
      data: x
    }),
    op: "wizyta"
  })), tego.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "cicho"
  }, "Tego dnia: ", tego.map(x => F.nazw(x.kto) + (x.t ? " " + x.t : "")).join(", ")), /*#__PURE__*/React.createElement(GodzW, {
    v: v,
    set: set
  }), /*#__PURE__*/React.createElement(RodzW, {
    v: v.typ,
    set: x => set({
      typ: x
    })
  }), /*#__PURE__*/React.createElement(Pole, {
    l: "Cena"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.cena,
    set: x => set({
      cena: x
    }),
    op: "Cena",
    ph: cena
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Co tydzie\u0144"
  }, /*#__PURE__*/React.createElement(Krok, {
    v: v.ile,
    set: x => set({
      ile: Math.min(20, x)
    }),
    k: 1,
    min: 1,
    fmt: n => n === 1 ? "jedna wizyta" : n + " " + odm(n, "wizyta", "wizyty", "wizyt"),
    op: "liczba wizyt"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Notatka"
  }, /*#__PURE__*/React.createElement(Rosnie, {
    v: v.notatka,
    set: x => set({
      notatka: x
    }),
    op: "Notatka",
    ph: "dopisz"
  })))));
}
function OWydarzenie({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say,
      pytaj
    } = useA(),
    e0 = o.p.id ? useRzecz(o, s.events.find(x => x.id === o.p.id)) : null,
    [v, setV] = useState(() => e0 ? {
      ...e0
    } : {
      title: "",
      date: o.p.data || T,
      allDay: false,
      time: "17:00",
      endTime: "",
      notes: "",
      address: "",
      cat: "",
      repeat: null
    }),
    set = q => setV(x => ({
      ...x,
      ...q
    })),
    dn = v.repeat ? v.repeat.days : [],
    us = d => {
      act("wydUsun", [e0.id, d], "Usunięte");
      zamknij(o.id);
    },
    til = v.repeat && v.repeat.until,
    zle = !!til && til < v.date;
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: e0 ? "Wpis w kalendarzu" : "Nowy wpis",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: () => {
        if (!v.title.trim()) {
          say("Wpisz, co to jest", "dzwonek");
          return;
        }
        if (zle) {
          say("Koniec jest przed początkiem", "dzwonek");
          return;
        }
        if (act("wyd", [{
          ...v,
          title: v.title.trim(),
          ...(e0 ? {
            skip: e0.skip || []
          } : {})
        }], "Zapisane")) zamknij(o.id);
      }
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "gorne"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.title,
    set: x => set({
      title: x
    }),
    op: "Co to jest",
    placeholder: "Co to jest",
    className: "duzy"
  })), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement(Seg, {
    v: v.cat === "dzieci" ? "dzieci" : "",
    set: x => set({
      cat: x
    }),
    o: [["", "Moje"], ["dzieci", "Dzieci"]],
    op: "Czyje"
  }), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: v.repeat ? "Od dnia" : "Dzień"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.date,
    set: x => set({
      date: x
    }),
    op: "dzie\u0144"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Pocz\u0105tek"
  }, /*#__PURE__*/React.createElement(Godz, {
    v: v.allDay ? "" : v.time,
    set: x => set({
      allDay: !x,
      time: x || v.time
    }),
    pusta: true
  })), !v.allDay && /*#__PURE__*/React.createElement(Pole, {
    l: "Koniec"
  }, /*#__PURE__*/React.createElement("input", {
    type: "time",
    className: "wpis",
    value: v.endTime,
    "aria-label": "Koniec",
    onChange: e => set({
      endTime: e.target.value
    })
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Co tydzie\u0144",
    kl: "pole-w"
  }, /*#__PURE__*/React.createElement("div", {
    className: "plki"
  }, [1, 2, 3, 4, 5, 6, 0].map((d, i) => /*#__PURE__*/React.createElement("button", {
    key: d,
    type: "button",
    "aria-pressed": dn.includes(d),
    className: cx("plk", dn.includes(d) && "on"),
    onClick: () => {
      const n = dn.includes(d) ? dn.filter(x => x !== d) : dn.concat(d);
      set({
        repeat: n.length ? {
          days: n,
          until: til || ""
        } : null
      });
    }
  }, DNI[i])))), v.repeat && /*#__PURE__*/React.createElement(Pole, {
    l: "Do dnia",
    kl: zle && "blad"
  }, /*#__PURE__*/React.createElement("span", {
    className: "godz"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: cx("plk", !til && "on"),
    onClick: () => set({
      repeat: {
        ...v.repeat,
        until: ""
      }
    })
  }, "bez ko\u0144ca"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "wpis",
    value: til || "",
    min: v.date,
    "aria-label": "Do dnia",
    onChange: e => set({
      repeat: {
        ...v.repeat,
        until: e.target.value
      }
    })
  }))), e0 && v.repeat && (e0.skip || []).slice().sort().map(d => /*#__PURE__*/React.createElement(Pole, {
    key: d,
    l: "Pominięte, " + F.dz(d)
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => act("wydPrzywroc", [e0.id, d], "Przywrócone")
  }, "Przywr\xF3\u0107"))), /*#__PURE__*/React.createElement(Pole, {
    l: "Miejsce"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.address,
    set: x => set({
      address: x
    }),
    op: "Miejsce",
    placeholder: "dopisz"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Notatka"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.notes,
    set: x => set({
      notes: x
    }),
    op: "Notatka",
    placeholder: "dopisz"
  }))), e0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj(e0.repeat ? {
      t: "Usunąć „" + e0.title + "”?",
      op: "To powtarza się co tydzień.",
      opcje: [["Tylko " + F.dz(o.p.d || T), () => us(o.p.d || T)], ["Całą serię", () => us(null)]]
    } : {
      t: "Usunąć „" + e0.title + "”?",
      fn: () => us(null)
    })
  }, "Usu\u0144")));
}

/* wózki na NFZ: lista z datą, jak dziś; zrealizowany pyta o kwotę, a cofnięcie zabiera ją z Finansów */
const nfzZmien = ({
  s,
  act,
  pytaj,
  otworz
}, n, e) => {
  if (!n.realized) {
    otworz("nfzKwota", {
      id: n.id
    }, e);
    return;
  }
  const f = s.finances.find(x => x.sourceId === "wozek-" + n.id);
  pytaj({
    t: "Cofnąć realizację?",
    op: n.patientName + (f ? ". Z Finansów zniknie " + F.zg(f.amount) + "." : ""),
    tak: "Cofnij",
    fn: () => act("nfzOk", [n.id], "Wraca do otwartych")
  });
};
function Wozki() {
  const {
      s,
      otworz,
      act,
      pytaj
    } = useA(),
    [kol, setKol] = useState("Najnowsze"),
    nas = n => n.orderDate ? L.nastWniosek({
      ...n,
      realized: true
    }) : "",
    l = s.nfz.slice().sort((a, b) => kol === "Następny wniosek" ? (nas(a) || "9").localeCompare(nas(b) || "9") : (b.orderDate || "9").localeCompare(a.orderDate || "9"));
  let i = 0;
  const W = n => /*#__PURE__*/React.createElement(Wiersz, {
    key: n.id,
    i: i++,
    l: /*#__PURE__*/React.createElement(Rysu, {
      k: "wozek",
      stan: n.realized ? "pacjent" : "wolny"
    }),
    t: n.patientName,
    d: /*#__PURE__*/React.createElement(React.Fragment, null, n.orderDate ? F.dm(n.orderDate) + (n.wheelchairModel ? ", " + n.wheelchairModel : "") : n.notes || "bez daty", n.hasDisabilityCert ? ", orzeczenie" : "", nas(n) ? /*#__PURE__*/React.createElement("span", {
      className: nas(n) <= dod(T, 14) ? "nas bl" : "nas"
    }, "nast\u0119pny wniosek ", F.dm(nas(n))) : null),
    onClick: e => otworz("nfz", {
      id: n.id
    }, e),
    akcja: /*#__PURE__*/React.createElement("button", {
      type: "button",
      role: "checkbox",
      "aria-checked": n.realized,
      "aria-label": "Zrealizowany, " + n.patientName,
      className: "kwad",
      onClick: e => nfzZmien({
        s,
        act,
        pytaj,
        otworz
      }, n, e)
    }, n.realized && /*#__PURE__*/React.createElement(Ik, {
      n: "ok"
    }))
  });
  return /*#__PURE__*/React.createElement(Ekran, {
    tyt: "W\xF3zki"
  }, l.length > 3 && /*#__PURE__*/React.createElement(Seg, {
    v: kol,
    set: setKol,
    o: ["Najnowsze", "Następny wniosek"],
    op: "Kolejno\u015B\u0107"
  }), l.length ? [["Otwarte", l.filter(n => !n.realized)], ["Zrealizowane", l.filter(n => n.realized)]].map(([g, m]) => m.length ? /*#__PURE__*/React.createElement("section", {
    key: g
  }, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, g), /*#__PURE__*/React.createElement("div", {
    className: "lista"
  }, m.map(W))) : null) : /*#__PURE__*/React.createElement(Pusto, {
    t: "Nie ma wniosk\xF3w",
    b: "Dodaj w\xF3zek",
    fn: e => otworz("nfz", {}, e),
    k: "wozek"
  }), l.length > 0 && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "plus",
    onClick: e => otworz("nfz", {}, e)
  }, "Dodaj w\xF3zek"));
}
function ONfz({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say,
      pytaj,
      otworz
    } = useA(),
    n = o.p.id ? useRzecz(o, s.nfz.find(x => x.id === o.p.id)) : null,
    [v, setV] = useState(() => n ? {
      ...n
    } : {
      patientName: "",
      phone: "",
      address: "",
      wheelchairModel: "",
      orderDate: "",
      hasDisabilityCert: false,
      email: "",
      source: "",
      notes: ""
    }),
    set = q => setV(x => ({
      ...x,
      ...q
    })),
    P = (k, l, r) => /*#__PURE__*/React.createElement(Pole, {
      l: l
    }, r ? /*#__PURE__*/React.createElement(Wpis, _extends({
      v: v[k] || "",
      set: x => set({
        [k]: x
      }),
      op: l,
      placeholder: "dopisz"
    }, r)) : /*#__PURE__*/React.createElement(Rosnie, {
      v: v[k] || "",
      set: x => set({
        [k]: x
      }),
      op: l,
      ph: "dopisz"
    })),
    nast = L.nastWniosek({
      ...v,
      realized: true
    });
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: n ? "Wózek na NFZ" : "Nowy wózek",
    prawo: n && v.phone ? /*#__PURE__*/React.createElement(Dzwon, {
      tel: v.phone,
      kto: v.patientName
    }) : null,
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: () => {
        if (v.patientName.trim().length < 3) {
          say("Wpisz imię i nazwisko", "dzwonek");
          return;
        }
        if (act("nfz", [n ? {
          ...v,
          realized: n.realized
        } : v], "Zapisane")) zamknij(o.id);
      }
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "gorne z-rys"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.patientName,
    set: x => set({
      patientName: x
    }),
    op: "Imi\u0119 i nazwisko",
    placeholder: "Imi\u0119 i nazwisko",
    className: "duzy"
  }), /*#__PURE__*/React.createElement(Rysu, {
    k: "wozek",
    stan: v.realized ? "pacjent" : "wolny",
    tlo: "t"
  })), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Data wniosku"
  }, /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "wpis",
    value: v.orderDate,
    "aria-label": "Data wniosku",
    onChange: e => set({
      orderDate: e.target.value
    })
  })), P("wheelchairModel", "Model"), /*#__PURE__*/React.createElement(Pole, {
    l: "Orzeczenie"
  }, /*#__PURE__*/React.createElement(Przel, {
    v: v.hasDisabilityCert,
    set: x => set({
      hasDisabilityCert: x
    }),
    op: "Orzeczenie o niepe\u0142nosprawno\u015Bci"
  })), v.orderDate && /*#__PURE__*/React.createElement(Pole, {
    l: "Nast\u0119pny wniosek"
  }, F.dm(nast)), P("phone", "Telefon", {
    inputMode: "tel"
  }), P("address", "Adres"), P("email", "E-mail", {
    inputMode: "email",
    autoCapitalize: "none"
  }), P("notes", "Notatka")), /*#__PURE__*/React.createElement(Zrodla, {
    v: v.source,
    set: x => set({
      source: x
    })
  }), n && /*#__PURE__*/React.createElement("div", {
    className: L.os(s, n.patientId) ? "dwa" : ""
  }, L.os(s, n.patientId) && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    ik: "ludzie",
    onClick: e => otworz("pacjent", {
      id: n.patientId
    }, e)
  }, "Karta pacjenta"), /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: !L.os(s, n.patientId),
    ik: n.realized ? "cofnij" : "ok",
    onClick: e => nfzZmien({
      s,
      act,
      pytaj,
      otworz
    }, n, e)
  }, n.realized ? "Cofnij realizację" : "Zrealizowany")), n && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć wózek?",
      op: n.patientName + (n.realized ? ". Zniknie też kwota z Finansów." : ""),
      fn: () => {
        act("nfzUsun", [n.id], "Usunięte");
        zamknij(o.id);
      }
    })
  }, "Usu\u0144")));
}
