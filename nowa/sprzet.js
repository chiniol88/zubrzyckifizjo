/* Sprzęt: lista od najpilniejszych i wszystko, co robi się z wypożyczeniem. */
/* wybór sztuki: model, a numer obok jako dodatek; na końcu „do ustalenia” */
const NazK = ({
  t,
  k
}) => /*#__PURE__*/React.createElement(React.Fragment, null, t, k && /*#__PURE__*/React.createElement("small", null, k));
const opSzt = (karty, bn) => karty.slice().sort((a, b) => nazT(a.type).localeCompare(nazT(b.type), "pl")).map(m => [m.id, m.type ? /*#__PURE__*/React.createElement(NazK, {
  t: nazT(m.type),
  k: m.code
}) : m.code]).concat(bn.map(x => ["t:" + x.typ, /*#__PURE__*/React.createElement(NazK, {
  t: nazT(x.typ),
  k: "bez numeru"
})]), [["", "do ustalenia"]]);
const zeSzt = (w, k) => typeof w === "string" ? {
  sztuka: 0,
  typ: w.slice(2) || SP[k].n
} : {
  sztuka: w,
  typ: ""
};
function wierszWyp(s, r) {
  const d = r.reserved ? r.startDate : L.odbior(r),
    p = L.pozycje(r),
    po = suma(p, x => x.po ? x.kw : 0),
    kw = suma(p, x => x.kw),
    g = L.odbiorGodz(r),
    sp = !r.reserved && !(r.renewable && !r.plannedReturn) && d < T;
  const st = r.renewable ? dod(L.nastepny(r), L.nastepny(r) === T ? 0 : -30) : r.startDate,
    ca = Math.max(1, roznica(st, d)),
    pr = r.reserved ? 0 : po || sp ? 100 : Math.round(Math.max(3, roznica(st, T)) / ca * 100);
  return {
    r,
    d,
    po,
    kw,
    sp,
    pas: pr,
    gr: po || sp ? "Po terminie" : d === T ? "Dziś" : roznica(T, d) <= 7 ? "Najbliższe dni" : "Później",
    pd: po ? F.po(p.filter(x => x.po).map(x => x.termin).sort()[0]) : r.reserved ? "dowóz " + F.za(d) : r.renewable && !r.plannedReturn ? "miesiąc do " + F.dmk(d) : (d <= dod(T, 1) ? "odbiór " : "") + (d < T ? F.za(d) : F.za(d) + (g && d <= dod(T, 1) ? ", " + g : ""))
  };
}
/* podział listy jak w obecnej apce: jednorazowe, odnawialne, oczekujące i zakończone */
const DZW = [["szyny", "Szyny CPM"], ["odn", "Odnawialne"], ["ocz", "Oczekujące"], ["zak", "Zakończone"]];
const dzialW = r => r.status === "zakończone" ? "zak" : r.reserved ? "ocz" : r.renewable ? "odn" : "szyny";
const listaW = (s, dz, pod) => s.rentals.filter(r => (r.status === "aktywne" || r.status === "zakończone") && dzialW(r) === dz && (dz !== "zak" || !pod || pod === "cykl" === !!r.renewable)).sort((a, b) => dz === "zak" ? L.koniec(b).localeCompare(L.koniec(a)) : dz === "ocz" ? (a.startDate || "9999").localeCompare(b.startDate || "9999") : (L.odbior(a) || "9999").localeCompare(L.odbior(b) || "9999") || a.patientName.localeCompare(b.patientName, "pl"));
const ZaD = ({
  d
}) => {
  const n = roznica(T, d);
  return /*#__PURE__*/React.createElement("em", {
    className: cx("za", n < 0 ? "za-n" : n < 7 ? "za-b" : "za-o")
  }, n < 0 ? F.dni(-n) + " po" : F.za(d));
};
/* karta na liście: wszystko, co trzeba wiedzieć bez otwierania */
function KartaW({
  r,
  i
}) {
  const {
      s,
      otworz
    } = useA(),
    m = L.szt(s, r.machineId),
    dz = dzialW(r),
    zak = dz === "zak",
    od = zak ? L.koniec(r) : L.odbior(r),
    kw = suma(L.pozycje(r), x => x.kw),
    nie = r.cycles.filter(c => !c.paid && !c.cancelled && !c.stary).length,
    tr = r.startDate < NIEZMIENNE_OD ? 0 : +r.transport || 0,
    cena = (+r.amount || 0) + (r.renewable ? 0 : suma(r.extensions, e => +e.amountDue || 0)),
    adr = L.adres(s, r),
    g = L.odbiorGodz(r),
    g0 = r.startAllDay ? "" : r.startTime || "";
  const dok = [...new Set(r.payments.concat(r.extensions, r.cycles).map(x => x.doc).concat(r.transportDoc).filter(Boolean))],
    dd = r.renewable && od ? roznica(T, od) : 99;
  const rog = zak ? null : dz === "ocz" ? r.startDate ? /*#__PURE__*/React.createElement(ZaD, {
    d: r.startDate
  }) : /*#__PURE__*/React.createElement("em", {
    className: "za za-b"
  }, "czeka") : r.renewable ? /*#__PURE__*/React.createElement("em", {
    className: cx("za", nie ? "za-n" : "za-o")
  }, nie ? nie + " " + odm(nie, "nieopłacony", "nieopłacone", "nieopłaconych") : "opłacone") : od ? /*#__PURE__*/React.createElement(ZaD, {
    d: od
  }) : /*#__PURE__*/React.createElement("em", {
    className: "za"
  }, "bez terminu");
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    "data-w": r.id,
    className: "kwy",
    style: {
      "--i": Math.min(i, 12)
    },
    onClick: e => otworz("wypozyczenie", {
      id: r.id
    }, e)
  }, /*#__PURE__*/React.createElement("span", {
    className: "kwy-g"
  }, /*#__PURE__*/React.createElement(Rysu, {
    k: L.rodz(r.equipment),
    stan: zak || r.reserved ? "wolny" : "pacjent"
  }), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, r.equipment || "Do ustalenia", m && m.code && /*#__PURE__*/React.createElement("em", null, m.code)), /*#__PURE__*/React.createElement("span", null, r.patientName)), rog), /*#__PURE__*/React.createElement("span", {
    className: "kwy-d"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Ik, {
    n: "kal"
  }), /*#__PURE__*/React.createElement("span", null, dz === "ocz" ? "dowóz " + F.dz(r.startDate) + (g0 ? ", " + g0 : "") : /*#__PURE__*/React.createElement(React.Fragment, null, r.renewable && !zak ? "od " + F.dm(r.startDate) : F.dm(r.startDate) + " – " + (r.plannedReturn && !zak ? "odbiór " : "") + (od ? F.dm(od) : "bez terminu") + (g && !zak ? ", " + g : "")))), r.renewable && dz === "odn" && od && /*#__PURE__*/React.createElement("span", {
    className: dd <= 3 ? "zle" : dd <= 7 ? "uw" : ""
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "przedl"
  }), /*#__PURE__*/React.createElement("span", null, (r.plannedReturn ? "odbiór " : "koniec okresu ") + F.dm(od) + ", " + F.za(od))), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Ik, {
    n: "paragon"
  }), /*#__PURE__*/React.createElement("span", null, F.zg(cena), r.renewable ? " / miesiąc" : "", tr > 0 && " + transport " + F.zg(tr)), kw > 0 ? /*#__PURE__*/React.createElement("b", {
    className: "zle"
  }, "do zap\u0142aty ", F.zg(kw)) : dz === "szyny" || zak || !r.renewable && cena <= L.wplacone(r) ? /*#__PURE__*/React.createElement("b", {
    className: "dob"
  }, "op\u0142acone") : null), adr && /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Ik, {
    n: "pin"
  }), /*#__PURE__*/React.createElement("span", null, adr)), r.notes && /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Ik, {
    n: "pioro"
  }), /*#__PURE__*/React.createElement("span", {
    className: "kwy-n"
  }, r.notes))), dok.length > 0 && /*#__PURE__*/React.createElement("span", {
    className: "kwy-s"
  }, dok.map(x => /*#__PURE__*/React.createElement("em", {
    key: x,
    className: x === "Faktura" ? "fv" : ""
  }, /*#__PURE__*/React.createElement(Ik, {
    n: x === "Faktura" ? "lista" : "paragon"
  }), x))));
}
function Sprzet() {
  const {
      s,
      otworz
    } = useA(),
    [dz, setDz0] = useState(() => pam.get("dzialW") || "szyny"),
    [pod, setPod] = useState(""),
    [ile, setIle] = useState(20),
    setDz = x => {
      setDz0(x);
      pam.set("dzialW", x);
      setIle(20);
    },
    l = listaW(s, dz, pod);
  return /*#__PURE__*/React.createElement(Ekran, {
    tyt: "Sprz\u0119t",
    kl: "ekk"
  }, /*#__PURE__*/React.createElement("div", {
    className: "dzw",
    role: "radiogroup",
    "aria-label": "Kt\xF3re wypo\u017Cyczenia"
  }, DZW.map(([k, n]) => /*#__PURE__*/React.createElement("button", {
    key: k,
    type: "button",
    role: "radio",
    "aria-checked": dz === k,
    className: dz === k ? "on" : "",
    onClick: () => setDz(k)
  }, /*#__PURE__*/React.createElement("span", null, n), /*#__PURE__*/React.createElement("b", null, listaW(s, k).length)))), dz === "zak" && /*#__PURE__*/React.createElement(Seg, {
    v: pod,
    set: x => {
      setPod(x);
      setIle(20);
    },
    o: [["", "Wszystkie"], ["okr", "Okresowe"], ["cykl", "Cykliczne"]],
    op: "Kt\xF3re zako\u0144czone"
  }), l.length ? /*#__PURE__*/React.createElement("div", {
    className: "kwyl"
  }, l.slice(0, ile).map((r, i) => /*#__PURE__*/React.createElement(KartaW, {
    key: r.id,
    r: r,
    i: i
  }))) : /*#__PURE__*/React.createElement(Pusto, {
    t: {
      szyny: "Nic nie jest wypożyczone",
      odn: "Nic nie jest wynajęte co miesiąc",
      ocz: "Nikt nie czeka",
      zak: "Nic tu jeszcze nie ma"
    }[dz],
    b: dz === "zak" ? "" : "Dodaj wypożyczenie",
    fn: e => otworz("nowe", {}, e)
  }), l.length > ile && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    onClick: () => setIle(ile + 20)
  }, "Poka\u017C nast\u0119pne, ", l.length - ile));
}

/* karta wypożyczenia: czas na górze, pod spodem oś zdarzeń */
function osWyp(s, r) {
  const o = [],
    sp = SP[L.rodz(r.equipment)],
    jak = x => (x || "").toLowerCase(),
    fin = src => s.finances.find(f => f.sourceId === src),
    ps = L.pozycje(r);
  o.push({
    d: r.startDate,
    t: r.reserved ? "Dowóz" : r.startDate > T ? "Dowóz" : "Dowiezione",
    op: [r.startAllDay ? "" : odDo(r.startTime, r.startUntil), L.miasto(s, r)].filter(Boolean).join(", "),
    ok: !r.reserved
  });
  if (r.transportPaid && +r.transport) o.push({
    d: r.transportPaidDate || r.startDate,
    t: "Transport zapłacony",
    op: jak((fin("transport-" + r.id) || {}).how),
    kw: +r.transport,
    ok: true,
    src: "transport-" + r.id
  });
  r.payments.forEach(p => o.push({
    d: p.date,
    t: "Zapłacone",
    op: jak(p.how),
    kw: p.amount,
    ok: true,
    src: "payment-" + p.id
  }));
  r.extensions.forEach(e => {
    o.push({
      d: e.date,
      t: "Przedłużone do " + F.dm(e.newEndDate),
      op: [e.amountPaid && e.amountPaid >= e.amountDue ? "zapłacone" : e.amountPaid ? "zapłacone z " + F.zg(e.amountDue) : "", e.notes].filter(Boolean).join(", "),
      kw: e.amountPaid || undefined,
      ok: true,
      ext: e.id
    });
  });
  if (!r.renewable) ps.forEach(p => o.push({
    d: p.typ === "transport" ? r.startDate : p.termin,
    t: p.typ === "transport" ? "Transport" : p.typ === "przedl" ? "Dopłata" : "Do zapłaty",
    op: p.d,
    kw: p.kw,
    zle: p.po
  }));else ps.filter(p => p.typ === "transport").forEach(p => o.push({
    d: r.startDate,
    t: "Transport",
    op: p.d,
    kw: p.kw,
    zle: p.po
  }));
  if (r.status === "zakończone") o.push({
    d: L.koniec(r),
    t: "Zwrócone",
    op: sp.n.toLowerCase() + " wróciła na półkę".replace("wróciła", sp.wolny === "wolny" ? "wrócił" : "wróciła"),
    ok: true
  });else if (!r.renewable || r.plannedReturn) o.push({
    d: L.odbior(r),
    t: "Odbiór",
    op: odDo(L.odbiorGodz(r), L.odbiorDo(r)) || "cały dzień",
    ter: true
  });
  return o.map((x, i) => ({
    ...x,
    i
  })).sort((a, b) => a.d.localeCompare(b.d) || a.i - b.i);
}
/* tabliczka znamionowa: numer sztuki, to, co wybił producent, a przy wózku wymiary; dotknięcie otwiera kartę sztuki */
function Tablica({
  m,
  k,
  otw
}) {
  const c = [["Numer", m.code], ["Nr fabryczny", m.serialNo], ["Siedzisko", k === "wozek" && m.seatWidth ? m.seatWidth + " cm" : ""], ["Całość", k === "wozek" && m.totalWidth ? m.totalWidth + " cm" : ""]].filter(x => x[1]);
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    className: "tabl",
    onClick: otw,
    "aria-label": "Karta sztuki " + m.code
  }, /*#__PURE__*/React.createElement("span", null, c.map(([n, v]) => /*#__PURE__*/React.createElement("span", {
    key: n
  }, /*#__PURE__*/React.createElement("small", null, n), /*#__PURE__*/React.createElement("b", null, v)))), /*#__PURE__*/React.createElement(Ik, {
    n: "p"
  }));
}
/* termin dowozu i odbioru od razu na karcie; dotknięcie otwiera wybór dnia i godziny */
const Ter = ({
  t,
  b,
  d,
  on
}) => /*#__PURE__*/React.createElement("button", {
  type: "button",
  className: "tmn-k",
  onClick: on
}, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("small", null, t), /*#__PURE__*/React.createElement("b", null, b), d && /*#__PURE__*/React.createElement("em", null, d)), /*#__PURE__*/React.createElement(Ik, {
  n: "pioro"
}));
function OWyp({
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
    r = useRzecz(o, L.wyp(s, o.p.id));
  if (!r) return null;
  const k = L.rodz(r.equipment),
    sp = SP[k],
    p = L.os(s, r.patientId),
    x = wierszWyp(s, r),
    kon = r.status === "zakończone",
    ps = L.pozycje(r),
    razem = suma(ps, q => q.kw),
    tel = L.tel(s, r),
    kd = L.odbior(r),
    ke = r.renewable ? kd : r.endDate || kd,
    bezT = r.renewable && !r.plannedReturn,
    m = L.szt(s, r.machineId),
    od = r.renewable && !r.reserved ? dod(L.nastepny(r), L.nastepny(r) === T ? 0 : -30) : r.startDate;
  const cof = () => {
    const z = s.rentals.find(q => q.id !== r.id && q.machineId === r.machineId && q.status === "aktywne" && !q.reserved),
      fn = () => act("cofnijZwrot", [r.id], "Zwrot cofnięty");
    if (z) pytaj({
      t: "Cofnąć zwrot?",
      op: L.kod(s, r) + " ma teraz " + z.patientName + ".",
      tak: "Cofnij",
      zwykle: true,
      fn
    });else fn();
  };
  const ostC = L.os(s, r.patientId) ? cpmLast(cpmEntries(L.os(s, r.patientId), s.rentals, r.id), cpmBrandOf(r.equipment)) : null;
  const wpl = L.wplacone(r) + (r.transportPaid ? +r.transport || 0 : 0),
    cal = (+r.amount || 0) + suma(r.extensions, e => +e.amountDue || 0) + (+r.transport || 0),
    ileM = r.cycles.filter(c => c.paid).length;
  const wplOtw = (src, e) => {
    const f = s.finances.find(q => q.sourceId === src);
    if (f) otworz("wplataPopraw", {
      id: f.id
    }, e);
  };
  const st = kon ? razem ? /*#__PURE__*/React.createElement(Btn, {
    ik: "ok",
    onClick: e => otworz("wplata", {
      rid: r.id
    }, e)
  }, "Wp\u0142acone") : null : /*#__PURE__*/React.createElement("div", {
    className: "akcje"
  }, r.reserved ? /*#__PURE__*/React.createElement(Akc, {
    ik: "ok",
    gl: true,
    onClick: () => act("dowiezione", [r.id], sp.n + " u pacjenta")
  }, "Dowiezione") : /*#__PURE__*/React.createElement(Akc, {
    ik: "ok",
    gl: razem > 0,
    wyl: !razem,
    onClick: e => razem ? otworz("wplata", {
      rid: r.id
    }, e) : say("Wszystko zapłacone")
  }, "Wp\u0142acone"), !r.reserved && !r.renewable && /*#__PURE__*/React.createElement(Akc, {
    ik: "przedl",
    onClick: e => otworz("przedluz", {
      id: r.id
    }, e)
  }, "Przed\u0142u\u017C"), !r.reserved && /*#__PURE__*/React.createElement(Akc, {
    ik: "pudlo",
    onClick: e => otworz("zwrot", {
      id: r.id
    }, e)
  }, "Zwr\xF3cone"), /*#__PURE__*/React.createElement(Akc, {
    ik: "sms",
    onClick: e => otworz("sms", {
      r,
      rodz: "odbior"
    }, e)
  }, "SMS"));
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: L.kod(s, r),
    prawo: /*#__PURE__*/React.createElement(Dzwon, {
      tel: tel,
      kto: r.patientName
    }),
    stopka: st
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", null, r.patientName), /*#__PURE__*/React.createElement("p", null, L.miasto(s, r))), /*#__PURE__*/React.createElement(Rysu, {
    k: k,
    stan: r.reserved ? "wolny" : "pacjent",
    tlo: "t"
  })), m && /*#__PURE__*/React.createElement(Tablica, {
    m: m,
    k: k,
    otw: e => otworz("sztuka", {
      id: m.id
    }, e)
  }), !m && !kon && /*#__PURE__*/React.createElement("div", {
    className: "tabl-b"
  }, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "etyk",
    onClick: e => otworz("popraw", {
      id: r.id
    }, e)
  }, "Wybierz sztuk\u0119")), /*#__PURE__*/React.createElement("div", {
    className: "czas"
  }, /*#__PURE__*/React.createElement("i", null, /*#__PURE__*/React.createElement("i", {
    className: cx((x.po > 0 || x.sp) && "zle"),
    style: {
      width: (kon ? 100 : Math.min(100, x.pas)) + "%"
    }
  })), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("small", null, F.dz(od)), /*#__PURE__*/React.createElement("small", {
    className: cx((x.sp || x.po > 0) && !kon && "zle")
  }, kon ? "zakończone " + F.dm(L.koniec(r)) : r.reserved ? "dowóz " + F.za(r.startDate) : x.po ? x.pd : r.renewable && !r.plannedReturn ? "miesiąc do " + F.dm(kd) : ke === T ? "koniec dziś" : "koniec " + F.dz(ke) + (ke > dod(T, 1) ? ", " + F.za(ke) : "")))), !kon && /*#__PURE__*/React.createElement("div", {
    className: "tmn"
  }, r.reserved && /*#__PURE__*/React.createElement(Ter, {
    t: "Dow\xF3z",
    b: r.startDate ? F.dz(r.startDate) : "Ustal termin",
    d: r.startDate && (r.startAllDay ? "cały dzień" : odDo(r.startTime, r.startUntil)),
    on: e => otworz("termin", {
      id: r.id,
      start: true
    }, e)
  }), /*#__PURE__*/React.createElement(Ter, {
    t: "Odbi\xF3r",
    b: bezT || !kd ? "Ustal termin" : F.dz(kd),
    d: bezT || !kd ? "" : odDo(L.odbiorGodz(r), L.odbiorDo(r)) || "cały dzień",
    on: e => otworz("termin", {
      id: r.id
    }, e)
  })), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("ol", {
    className: "os"
  }, osWyp(s, r).map((q, i) => /*#__PURE__*/React.createElement("li", {
    key: i,
    className: cx(q.ok && "ok", q.zle && "zle")
  }, /*#__PURE__*/React.createElement("time", null, F.dmk(q.d)), /*#__PURE__*/React.createElement("i", null), React.createElement(q.src || q.ext ? "button" : "div", {
    className: "os-t",
    ...(q.src ? {
      type: "button",
      "data-od": "",
      onClick: e => wplOtw(q.src, e),
      "aria-label": q.t + ", " + F.zg(q.kw) + ", popraw wpłatę"
    } : q.ext ? {
      type: "button",
      "data-od": "",
      onClick: e => otworz("przedlPopraw", {
        id: r.id,
        e: q.ext
      }, e)
    } : {})
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, q.t), q.op && /*#__PURE__*/React.createElement("small", null, q.op)), q.kw ? /*#__PURE__*/React.createElement("em", null, F.zg(q.kw)) : q.ext ? /*#__PURE__*/React.createElement(Ik, {
    n: "pioro"
  }) : null)))), r.renewable && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Miesi\u0105ce"), /*#__PURE__*/React.createElement("div", {
    className: "lista mies"
  }, r.cycles.slice().reverse().map(c => {
    const zo = c.paid || c.cancelled || c.stary,
      po = !zo && c.dueDate < T;
    return /*#__PURE__*/React.createElement("button", {
      key: c.dueDate,
      type: "button",
      "data-od": "",
      className: cx("mi", po && "zle", c.cancelled && "pom"),
      onClick: e => otworz("okres", {
        id: r.id,
        k: c.dueDate
      }, e)
    }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, F.dmk(c.dueDate), " \u2013 ", F.dmk(dod(c.dueDate, 30))), /*#__PURE__*/React.createElement("small", null, [c.cancelled ? "pominięty" : c.paid ? +c.amount ? "zapłacone " + F.dm(c.paidDate || c.dueDate) : "bez opłaty" : c.stary ? "niezapłacony" : po ? F.po(c.dueDate) : "do zapłaty", c.note].filter(Boolean).join(", "))), c.paid && /*#__PURE__*/React.createElement(Ik, {
      n: "ok"
    }), /*#__PURE__*/React.createElement("em", null, c.cancelled ? "" : F.zg(c.amount)));
  })), !r.cycles.length && !r.potw && r.startDate.slice(0, 7) < YM && /*#__PURE__*/React.createElement(Btn, {
    sz: true,
    ik: "lista",
    onClick: e => otworz("historia", {
      id: r.id
    }, e)
  }, "Uzupe\u0142nij zap\u0142acone miesi\u0105ce"), !kon && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: true,
    ik: "plus",
    onClick: e => {
      const n = act("okresNowy", [r.id], "Miesiąc dodany");
      if (n) otworz("okres", {
        id: r.id,
        k: L.wyp(n, r.id).cycles.slice(-1)[0].dueDate
      }, e);
    }
  }, "Dodaj miesi\u0105c")), cpmBrandOf(r.equipment) && /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr gr-p"
  }, "Ustawienia szyny", !cpmHas(r.cpm) && ostC && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => act("wyp", [r.id, {
      cpm: {
        brand: ostC.brand,
        thigh: ostC.thigh,
        shank: ostC.shank
      }
    }], "Zapisane")
  }, "Jak ostatnio, ", [ostC.thigh, ostC.shank].filter(Boolean).join(" i "))), /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, [["thigh", "Udo"], ["shank", "Podudzie"]].map(([f, n]) => /*#__PURE__*/React.createElement("label", {
    key: f,
    className: "cm"
  }, /*#__PURE__*/React.createElement("span", null, n), /*#__PURE__*/React.createElement("input", {
    inputMode: "numeric",
    value: (r.cpm || {})[f] || "",
    placeholder: "\u2014",
    "aria-label": n + " w centymetrach",
    onChange: e => act("wyp", [r.id, {
      cpm: cpmPack({
        ...(r.cpm || {}),
        [f]: cpmDigits(e.target.value)
      }, r.equipment)
    }])
  }), /*#__PURE__*/React.createElement("small", null, "cm"))))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Dane"), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, !kon && /*#__PURE__*/React.createElement(Pole, {
    l: "Do potwierdzenia" + (r.potw && r.reservedAt && r.reservedAt.slice(0, 10) < T ? ", czeka " + F.dni(roznica(r.reservedAt.slice(0, 10), T)) : "")
  }, /*#__PURE__*/React.createElement(Przel, {
    v: r.potw,
    set: v => act("potwierdz", [r.id, v], v ? "Do potwierdzenia" : "Potwierdzone"),
    op: "Do potwierdzenia"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Zap\u0142acone"
  }, /*#__PURE__*/React.createElement("b", null, F.zg(wpl)), !r.renewable && cal > wpl ? " z " + F.zg(cal) : "", r.renewable && ileM > 0 ? ", " + ileM + " " + odm(ileM, "miesiąc", "miesiące", "miesięcy") : ""), /*#__PURE__*/React.createElement(Pole, {
    l: "Pacjent"
  }, p ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lnk",
    onClick: e => otworz("pacjent", {
      id: p.id
    }, e)
  }, p.name) : r.patientName), /*#__PURE__*/React.createElement(Pole, {
    l: "Telefon"
  }, tel ? /*#__PURE__*/React.createElement("a", {
    href: "tel:" + tel.replace(/\s/g, "")
  }, tel) : "brak"), /*#__PURE__*/React.createElement(Pole, {
    l: "Adres"
  }, L.adres(s, r) ? /*#__PURE__*/React.createElement("a", {
    href: trasa(L.adres(s, r)),
    target: "_blank",
    rel: "noreferrer"
  }, L.adres(s, r)) : "brak"), p && p.access && /*#__PURE__*/React.createElement(Pole, {
    l: "Jak doj\u015B\u0107"
  }, p.access), /*#__PURE__*/React.createElement(Pole, {
    l: "\u0179r\xF3d\u0142o"
  }, (ZRODLA[r.source] || ["brak"])[0]), /*#__PURE__*/React.createElement(Pole, {
    l: "Notatka",
    kl: "pole-n"
  }, /*#__PURE__*/React.createElement(Notka, {
    v: r.notes,
    set: v => act("wyp", [r.id, {
      notes: v
    }]),
    op: "Notatka do wypo\u017Cyczenia"
  })))), /*#__PURE__*/React.createElement("div", {
    className: kon ? "dwa" : ""
  }, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    sz: !kon,
    ik: "pioro",
    onClick: e => otworz("popraw", {
      id: r.id
    }, e)
  }, "Popraw dane"), kon && /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    ik: "cofnij",
    onClick: cof
  }, "Cofnij zwrot")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć wypożyczenie?",
      op: r.patientName + ", " + L.kod(s, r) + ". Znikną też jego wpłaty.",
      fn: () => {
        zamknij(o.id);
        act("wypUsun", [r.id], "Wypożyczenie usunięte");
      }
    })
  }, "Usu\u0144 wypo\u017Cyczenie")));
}
const Akc = ({
  ik,
  gl,
  wyl,
  children,
  ...p
}) => React.createElement(p.href ? "a" : "button", {
  ...(p.href ? {} : {
    type: "button"
  }),
  ...p,
  className: cx("akc", gl && "gl", wyl && "wyl")
}, /*#__PURE__*/React.createElement(Ik, {
  n: ik
}), /*#__PURE__*/React.createElement("span", null, children));
function Notka({
  v,
  set,
  op,
  ph
}) {
  const [t, setT] = useState(v || "");
  useEffect(() => setT(v || ""), [v]);
  return /*#__PURE__*/React.createElement(Rosnie, {
    v: t,
    set: setT,
    op: op,
    ph: ph || "dopisz",
    onBlur: () => t !== (v || "") && set(t)
  });
}

/* poprawka: wszystko, co wpisuje się przy dodawaniu, a przy zakończonym też dzień zwrotu */
function OPopraw({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say
    } = useA(),
    r = useRzecz(o, L.wyp(s, o.p.id)),
    [v, setV] = useState(() => r && {
      k: L.rodz(r.equipment),
      osoba: r.patientId,
      imie: "",
      tel: "",
      ulica: "",
      miasto: "",
      mies: r.renewable,
      sztuka: r.machineId || (L.doUstalenia(r) ? "" : "t:" + r.equipment),
      start: r.startDate,
      godz: r.startAllDay ? "" : r.startTime || "",
      godzDo: r.startAllDay ? "" : r.startUntil || doGodz("", "", r.startTime, L.dlugo(s, "delivery")),
      koniec: r.endDate || L.koniec(r) || dod(r.startDate, 14),
      kwota: String(r.amount || ""),
      transport: +r.transport || 0,
      adres: r.address || "",
      zrodlo: r.source || "",
      zwrot: L.koniec(r),
      odb: r.renewable || r.plannedReturn !== r.endDate ? r.plannedReturn || "" : "",
      og: L.odbiorGodz(r),
      ogd: L.odbiorDo(r)
    }),
    [bl, setBl] = useState({}),
    set = q => {
      setV(x => ({
        ...x,
        ...q
      }));
      setBl({});
    };
  if (!r) return null;
  const k = v.k,
    kon = r.status === "zakończone",
    bez = {
      ...s,
      rentals: s.rentals.filter(x => x.id !== r.id)
    },
    m1 = L.szt(s, r.machineId),
    m0 = m1 && L.rodz(m1.type) === k ? m1 : null,
    l = L.sztuki(s, k).filter(m => m === m0 || kon || L.wolna(bez, m, v.start, v.mies ? null : v.koniec)),
    szt = m0 && !l.includes(m0) ? [m0].concat(l) : l,
    zaw = ZAWSZE_MIES.includes((L.szt(s, v.sztuka) || {}).type || (typeof v.sztuka === "string" ? v.sztuka.slice(2) : "")),
    op = opSzt(szt, L.bezNr(bez, k).filter(x => x.wolne || kon));
  if (typeof v.sztuka === "string" && !op.some(x => x[0] === v.sztuka)) op.unshift([v.sztuka, /*#__PURE__*/React.createElement(NazK, {
    t: nazT(v.sztuka.slice(2)),
    k: "bez numeru"
  })]);
  const co = v.mies || zaw,
    zap = () => {
      const b = {
        kto: !v.osoba && v.imie.trim().length < 3,
        koniec: !v.mies && v.koniec < v.start,
        odb: !kon && !!v.odb && v.odb < v.start,
        zwrot: kon && v.zwrot < v.start,
        kwota: !(+v.kwota > 0)
      };
      if (b.kto || b.koniec || b.odb || b.zwrot || b.kwota) {
        setBl(b);
        say(b.kto ? "Wybierz osobę" : b.koniec ? "Koniec jest przed dowozem" : b.odb ? "Odbiór jest przed dowozem" : b.zwrot ? "Zwrot jest przed dowozem" : "Wpisz kwotę", "dzwonek");
        return;
      }
      if (act("popraw", [r.id, {
        ...v,
        mies: zaw || v.mies,
        ...zeSzt(v.sztuka, k)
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
  }, /*#__PURE__*/React.createElement("h1", null, r.patientName), /*#__PURE__*/React.createElement("small", null, L.kod(s, r))), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(WybOs, {
    v: v,
    set: set,
    blad: bl.kto
  }), /*#__PURE__*/React.createElement(Pole, {
    l: "Sprz\u0119t",
    kl: "pole-w"
  }, /*#__PURE__*/React.createElement(Plki, {
    v: k,
    set: x => x !== k && set({
      k: x,
      sztuka: x === L.rodz(r.equipment) ? r.machineId || (L.doUstalenia(r) ? "" : "t:" + r.equipment) : ""
    }),
    o: RODZAJE.map(x => [x, SP[x].n]),
    op: "Sprz\u0119t"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Sztuka",
    kl: "pole-w"
  }, /*#__PURE__*/React.createElement(Plki, {
    v: v.sztuka,
    set: x => set({
      sztuka: x
    }),
    o: op,
    op: "Sztuka"
  })), !zaw && /*#__PURE__*/React.createElement(Seg, {
    v: v.mies ? "m" : "j",
    set: x => set({
      mies: x === "m"
    }),
    o: [["j", "Na określony czas"], ["m", "Co miesiąc"]],
    op: "Rodzaj wypo\u017Cyczenia"
  }), /*#__PURE__*/React.createElement(Pole, {
    l: "Dow\xF3z"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.start,
    set: x => set({
      start: x
    }),
    op: "dow\xF3z"
  })), /*#__PURE__*/React.createElement(GodzOdDo, {
    co: "dowozu",
    a: v.godz,
    b: v.godzDo,
    min: L.dlugo(s, "delivery"),
    pusta: true,
    set: (a, b) => set({
      godz: a,
      godzDo: b
    })
  }), !v.mies && !zaw && /*#__PURE__*/React.createElement(Pole, {
    l: "Koniec",
    kl: bl.koniec && "blad"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.koniec,
    set: x => set({
      koniec: x
    }),
    op: "koniec"
  })), !kon && co && /*#__PURE__*/React.createElement(Pole, {
    l: "Termin odbioru"
  }, /*#__PURE__*/React.createElement(Przel, {
    v: !!v.odb,
    set: x => set({
      odb: x ? L.odbior(r) > T ? L.odbior(r) : T : ""
    }),
    op: "Termin odbioru"
  })), !kon && (!co || v.odb) && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Pole, {
    l: "Odbi\xF3r",
    kl: bl.odb && "blad"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.odb || v.koniec,
    set: x => set({
      odb: !co && x === v.koniec ? "" : x
    }),
    op: "odbi\xF3r"
  })), /*#__PURE__*/React.createElement(GodzOdDo, {
    co: "odbioru",
    a: v.og,
    b: v.ogd,
    min: L.dlugo(s, "pickup"),
    pusta: true,
    set: (a, b) => set({
      og: a,
      ogd: b
    })
  })), kon && /*#__PURE__*/React.createElement(Pole, {
    l: "Zwr\xF3cone",
    kl: bl.zwrot && "blad"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.zwrot,
    set: x => set({
      zwrot: x
    }),
    op: "zwrot"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: v.mies || zaw ? "Kwota za miesiąc" : "Kwota",
    kl: bl.kwota && "blad"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.kwota,
    set: x => set({
      kwota: x
    }),
    op: "Kwota"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Transport"
  }, r.transportPaid ? F.zg(+r.transport) + ", zapłacony" : /*#__PURE__*/React.createElement(Krok, {
    v: v.transport,
    set: x => set({
      transport: x
    }),
    k: 10,
    fmt: F.zl,
    op: "transport"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Adres"
  }, /*#__PURE__*/React.createElement(Rosnie, {
    v: v.adres,
    set: x => set({
      adres: x
    }),
    op: "Adres",
    ph: "dopisz"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "\u0179r\xF3d\u0142o",
    kl: "pole-w"
  }, /*#__PURE__*/React.createElement(Plki, {
    v: v.zrodlo,
    set: x => set({
      zrodlo: x
    }),
    o: Object.keys(ZRODLA).map(x => [x, ZRODLA[x][0]]).concat([["", "nie wiem"]]),
    op: "\u0179r\xF3d\u0142o"
  })))));
}

/* wpłata: rachunek z pozycjami */
function OWplata({
  o
}) {
  const {
      s,
      act,
      zamknij,
      ref
    } = useA(),
    z0 = useRef(null),
    b = useRef(null);
  if (!z0.current) z0.current = o.p.k ? L.zalegle(s).find(x => x.k === o.p.k) : (r => ({
    k: "r" + r.id,
    r,
    kto: r.patientName,
    poz: L.pozycje(r)
  }))(L.wyp(s, o.p.rid));
  const z = z0.current,
    [wyb, setWyb] = useState(() => (z ? z.poz : []).filter(p => !o.p.tylko || p.klucz === o.p.tylko || p.typ === "transport").map(p => p.typ + p.klucz)),
    [jak, setJak] = useState(JAK0),
    [dok, setDok] = useState("Paragon"),
    [data, setData] = useState(T),
    [mniej, setMniej] = useState("");
  if (!z) return null;
  const poz = z.poz.filter(p => wyb.includes(p.typ + p.klucz)),
    pelna = suma(poz, p => p.kw),
    dziel = poz.some(p => p.typ === "glowna" || p.typ === "przedl"),
    kw = mniej && +mniej < pelna ? +mniej : pelna;
  const zapisz = () => {
    const l = naPoz(poz, kw);
    if (!l.length) return;
    const od = b.current && wzgl(b.current);
    if (act("wplata", [z, l, {
      data,
      jak,
      dok
    }], "Wpłacone " + F.zg(suma(l, p => p.kw)))) {
      lec(od, suma(l, p => p.kw));
      zamknij(o.id);
    }
  };
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: z.kto,
    stopka: /*#__PURE__*/React.createElement("div", {
      ref: b
    }, /*#__PURE__*/React.createElement(Btn, {
      disabled: !kw,
      onClick: zapisz
    }, mniej && kw < pelna ? "Wpłacone " : "Wszystko wpłacone, ", F.zg(kw)))
  }, /*#__PURE__*/React.createElement("div", {
    className: "wielka sr"
  }, /*#__PURE__*/React.createElement("b", null, F.zg(kw)), /*#__PURE__*/React.createElement("small", null, kw < pelna ? "zostanie " + F.zg(pelna - kw) : "do zapłaty")), /*#__PURE__*/React.createElement("div", {
    className: "rach"
  }, z.poz.map(p => {
    const i = p.typ + p.klucz;
    return /*#__PURE__*/React.createElement(Ptak, {
      key: i,
      v: wyb.includes(i),
      set: v => setWyb(v ? wyb.concat(i) : wyb.filter(q => q !== i)),
      p: F.zg(p.kw)
    }, /*#__PURE__*/React.createElement("b", null, p.t), p.d && /*#__PURE__*/React.createElement("small", null, p.d));
  }), /*#__PURE__*/React.createElement("div", {
    className: "rach-r"
  }, /*#__PURE__*/React.createElement("b", null, "Razem"), /*#__PURE__*/React.createElement("b", null, F.zg(kw)))), /*#__PURE__*/React.createElement(JakZ, {
    v: jak,
    set: setJak
  }), /*#__PURE__*/React.createElement(Seg, {
    v: dok,
    set: setDok,
    o: DOKW,
    op: "Paragon, faktura albo nic"
  }), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Data wp\u0142aty"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: data,
    set: setData,
    op: "data wp\u0142aty"
  })), dziel && /*#__PURE__*/React.createElement(Pole, {
    l: "Wp\u0142aci\u0142 mniej"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: mniej,
    set: setMniej,
    op: "Wp\u0142aci\u0142 mniej",
    ph: String(Math.round(pelna / 100) * 50 || 50)
  }))));
}

/* przedłużenie: dzień w kalendarzu, dopłata liczy się sama i można ją zmienić */
function OPrzedluz({
  o
}) {
  const {
      s,
      act,
      zamknij,
      otworz
    } = useA(),
    r = useRzecz(o, L.wyp(s, o.p.id)),
    [d, setD] = useState(() => dod(r.endDate < T ? T : r.endDate, 7)),
    [wl, setWl] = useState(null),
    [z, setZ] = useState({
      note: "",
      wplacone: false,
      dok: "Paragon"
    });
  if (!r) return null;
  const sp = SP[L.rodz(r.equipment)],
    kr = L.rodz(r.equipment),
    kw = wl === null ? kr === "cpm" ? Math.max(1, Math.ceil(roznica(r.endDate, d) / 7)) * 200 : Math.max(1, Math.ceil(roznica(r.endDate, d) / 30)) * CENA[kr] : +wl,
    rez = s.rentals.find(x => x.machineId === r.machineId && x.id !== r.id && x.status === "aktywne" && x.startDate <= d);
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: "Przedłuż, " + r.patientName,
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: () => {
        if (act("przedluz", [r.id, d, kw, z], sp.n + " do " + F.dm(d))) zamknij(o.id);
      }
    }, "Przed\u0142u\u017C, dop\u0142ata ", F.zg(kw))
  }, /*#__PURE__*/React.createElement("div", {
    className: "wielka sr"
  }, /*#__PURE__*/React.createElement("b", null, F.zl((+r.amount || 0) + suma(r.extensions, e => e.amountDue) + kw)), /*#__PURE__*/React.createElement("small", null, "razem, ", sp.n.toLowerCase(), " do ", F.dm(d))), /*#__PURE__*/React.createElement(MiniKal, {
    v: d,
    set: setD,
    od: r.endDate,
    min: dod(r.endDate, 1),
    znaki: x => L.dojazdy(L.dzien(s, x, "Firma")).length
  }), rez && /*#__PURE__*/React.createElement("p", {
    className: "uwg"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "dzwonek"
  }), "Od ", F.dm(rez.startDate), " ta sztuka jest zarezerwowana: ", rez.patientName), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Dop\u0142ata"
  }, /*#__PURE__*/React.createElement(Krok, {
    v: kw,
    set: setWl,
    k: 50,
    fmt: F.zl,
    op: "dop\u0142ata"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Odbi\xF3r"
  }, F.dz(d), ", ca\u0142y dzie\u0144"), kw > 0 && /*#__PURE__*/React.createElement(Pole, {
    l: "Zap\u0142acone od razu"
  }, /*#__PURE__*/React.createElement(Przel, {
    v: z.wplacone,
    set: x => setZ({
      ...z,
      wplacone: x
    }),
    op: "Zap\u0142acone od razu"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Notatka"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: z.note,
    set: x => setZ({
      ...z,
      note: x
    }),
    op: "Notatka",
    placeholder: "dopisz"
  }))), z.wplacone && kw > 0 && /*#__PURE__*/React.createElement(Seg, {
    v: z.dok,
    set: x => setZ({
      ...z,
      dok: x
    }),
    o: DOKW,
    op: "Paragon, faktura albo nic"
  }));
}
function OPrzedlPopraw({
  o
}) {
  const {
      s,
      act,
      zamknij,
      pytaj,
      say
    } = useA(),
    r = L.wyp(s, o.p.id),
    e = useRzecz(o, r && r.extensions.find(x => x.id === o.p.e)),
    [v, setV] = useState(() => e && {
      koniec: e.newEndDate,
      due: String(e.amountDue || ""),
      wpl: String(e.amountPaid || ""),
      data: e.paidDate || T,
      dok: e.doc || (+e.amountPaid ? "" : "Paragon"),
      note: e.notes || ""
    }),
    set = q => setV(x => ({
      ...x,
      ...q
    }));
  if (!e || !r) return null;
  const zam = () => zamknij(o.id),
    zle = v.koniec <= r.startDate;
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Przed\u0142u\u017Cenie",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: () => {
        if (zle) {
          say("Koniec jest przed dowozem", "dzwonek");
          return;
        }
        if (+v.due && +v.wpl > +v.due) {
          say("Wpłata jest większa niż dopłata", "dzwonek");
          return;
        }
        if (act("przedluzPopraw", [r.id, e.id, v], "Zapisane")) zam();
      }
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "notg"
  }, /*#__PURE__*/React.createElement("h1", null, r.patientName), /*#__PURE__*/React.createElement("small", null, L.kod(s, r), ", dopisane ", F.dm(e.date), ", wcze\u015Bniej koniec ", F.dm(e.prevEndDate))), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Koniec",
    kl: zle && "blad"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.koniec,
    set: x => set({
      koniec: x
    }),
    op: "koniec"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Dop\u0142ata"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.due,
    set: x => set({
      due: x
    }),
    op: "Dop\u0142ata",
    ph: "0"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Zap\u0142acone"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.wpl,
    set: x => set({
      wpl: x
    }),
    op: "Zap\u0142acone",
    ph: "0"
  })), +v.wpl > 0 && /*#__PURE__*/React.createElement(Pole, {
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
    op: "Notatka",
    ph: "dopisz"
  }))), +v.wpl > 0 && /*#__PURE__*/React.createElement(Seg, {
    v: v.dok,
    set: x => set({
      dok: x
    }),
    o: DOKW,
    op: "Paragon, faktura albo nic"
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => pytaj({
      t: "Usunąć przedłużenie?",
      op: (e.newEndDate === r.endDate ? "Koniec wróci na " + F.dm(e.prevEndDate) + "." : "") + (e.amountPaid ? " Zniknie też wpłata " + F.zg(e.amountPaid) + "." : ""),
      fn: () => {
        act("przedluzUsun", [r.id, e.id], "Przedłużenie usunięte");
        zam();
      }
    })
  }, "Usu\u0144 przed\u0142u\u017Cenie")));
}
/* wypożyczenie co miesiąc wpisane po czasie: odhacza się miesiące już zapłacone */
function OHistoria({
  o
}) {
  const {
      s,
      act,
      zamknij
    } = useA(),
    r = useRzecz(o, L.wyp(s, o.p.id)),
    [l, setL] = useState(() => {
      const w = [],
        dz = +r.startDate.slice(8);
      for (let m = r.startDate.slice(0, 7); m <= YM && w.length < 600; m = ymDod(m, 1)) {
        const [y, q] = m.split("-").map(Number);
        w.push({
          d: m + "-" + dwa(Math.min(dz, new Date(y, q, 0).getDate())),
          ok: true,
          kw: String(r.amount || "")
        });
      }
      return w;
    });
  if (!r) return null;
  const zap = l.filter(x => x.ok),
    zm = (i, q) => setL(l.map((x, j) => j === i ? {
      ...x,
      ...q
    } : x));
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Zap\u0142acone miesi\u0105ce",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: () => {
        if (act("historia", [r.id, l], "Zapisane")) zamknij(o.id);
      }
    }, "Zapisz, ", F.zl(suma(zap, x => +x.kw || 0)))
  }, /*#__PURE__*/React.createElement("div", {
    className: "notg"
  }, /*#__PURE__*/React.createElement("h1", null, r.patientName), /*#__PURE__*/React.createElement("small", null, zap.length, " z ", l.length, " ", odm(l.length, "miesiąca", "miesięcy", "miesięcy"), " zap\u0142acone")), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola his"
  }, l.map((x, i) => /*#__PURE__*/React.createElement("div", {
    key: x.d,
    className: "his-w"
  }, /*#__PURE__*/React.createElement(Ptak, {
    v: x.ok,
    set: v => zm(i, {
      ok: v
    })
  }, /*#__PURE__*/React.createElement("b", null, F.miesR(x.d.slice(0, 7))), /*#__PURE__*/React.createElement("small", null, F.dm(x.d))), /*#__PURE__*/React.createElement(Kwota, {
    v: x.kw,
    set: v => zm(i, {
      kw: v
    }),
    op: "Kwota, " + F.miesR(x.d.slice(0, 7))
  }))))));
}

/* termin dowozu albo odbioru */
function OTermin({
  o
}) {
  const {
      s,
      act,
      zamknij
    } = useA(),
    r = useRzecz(o, L.wyp(s, o.p.id)),
    st = o.p.start,
    [d, setD] = useState(st ? r.startDate : L.odbior(r) < T ? T : L.odbior(r)),
    [[g, gd], setG] = useState(() => st ? r.startAllDay ? ["", ""] : [r.startTime, r.startUntil || doGodz("", "", r.startTime, L.dlugo(s, "delivery"))] : [L.odbiorGodz(r), L.odbiorDo(r) || doGodz("", "", L.odbiorGodz(r), L.dlugo(s, "pickup"))]);
  if (!r) return null;
  const z = () => {
    if (st ? act("przeloz", [{
      typ: "dowoz",
      r
    }, d]) && act("wyp", [r.id, {
      startTime: g || "17:00",
      startUntil: g && gd || "",
      startAllDay: !g
    }], "Dowóz " + F.dz(d)) : act("termin", [r.id, d, g, gd], "Odbiór " + F.dz(d) + (g ? ", " + odDo(g, gd) : ""))) zamknij(o.id);
  };
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: (st ? "Dowóz, " : "Odbiór, ") + r.patientName,
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: z
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "wielka sr"
  }, /*#__PURE__*/React.createElement("b", {
    className: "mn"
  }, F.dz(d)), /*#__PURE__*/React.createElement("small", null, odDo(g, gd) || "cały dzień", L.dojazdy(L.dzien(s, d, "Firma")).filter(x => !x.r || x.r.id !== r.id).length ? ", tego dnia masz też: " + L.dojazdy(L.dzien(s, d, "Firma")).filter(x => !x.r || x.r.id !== r.id).map(x => F.nazw(x.kto) + (x.t ? " " + x.t : "")).join(", ") : "")), /*#__PURE__*/React.createElement(MiniKal, {
    v: d,
    set: setD,
    min: T,
    znaki: x => L.dojazdy(L.dzien(s, x, "Firma")).length
  }), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(GodzOdDo, {
    co: st ? "dowozu" : "odbioru",
    a: g,
    b: gd,
    min: L.dlugo(s, st ? "delivery" : "pickup"),
    pusta: true,
    set: (a, b) => setG([a, b])
  })), !st && r.plannedReturn && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "usun",
    onClick: () => {
      if (act("wyp", [r.id, {
        plannedReturn: ""
      }], r.renewable ? "Bez terminu odbioru" : "Odbiór w dniu końca")) zamknij(o.id);
    }
  }, r.renewable ? "Usuń termin odbioru" : "Odbiór w dniu końca, " + F.dm(r.endDate)));
}

/* zwrot: krótka lista, a potem sprzęt wraca na półkę */
function OZwrot({
  o
}) {
  const {
      s,
      act,
      zamknij,
      otworz,
      okna
    } = useA(),
    r = useRzecz(o, L.wyp(s, o.p.id)),
    [d, setD] = useState(T),
    [got, setGot] = useState(false);
  if (!r) return null;
  const k = L.rodz(r.equipment),
    sp = SP[k],
    zo = suma(L.pozycje(r), x => x.kw),
    m = L.szt(s, r.machineId),
    pr = m && L.przeglad(m),
    uw = m ? L.uwagi(s, m) : [];
  const zap = () => {
    if (!act("zwrot", [r.id, d], L.kodK(s, r) + " " + sp.wolny)) return;
    setGot(true);
    setTimeout(() => okna.filter(x => x.typ === "wypozyczenie" || x.id === o.id).forEach(x => zamknij(x.id)), spokoj() ? 0 : 1100);
  };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: L.kod(s, r),
    prawo: /*#__PURE__*/React.createElement(Dzwon, {
      tel: L.tel(s, r),
      kto: r.patientName
    }),
    stopka: /*#__PURE__*/React.createElement(Btn, {
      disabled: got,
      onClick: zap
    }, got ? "Na półce" : "Zwrócone, wraca na półkę")
  }, /*#__PURE__*/React.createElement("div", {
    className: cx("zw", got && "got")
  }, /*#__PURE__*/React.createElement(Rysu, {
    k: k,
    stan: got ? "wolny" : "pacjent",
    tlo: "t"
  }), /*#__PURE__*/React.createElement("i", null)), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("h2", null, r.patientName), /*#__PURE__*/React.createElement("div", {
    className: "pola pola-d"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Ik, {
      n: "paragon"
    }), zo ? "Zostało " + F.zg(zo) : "Wszystko zapłacone")
  }, zo ? /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: e => otworz("wplata", {
      rid: r.id
    }, e)
  }, "Wp\u0142acone") : /*#__PURE__*/React.createElement(Ik, {
    n: "ok"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Ik, {
      n: "gwiazda"
    }), "SMS z pro\u015Bb\u0105 o opini\u0119")
  }, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: e => otworz("sms", {
      r,
      rodz: "opinia"
    }, e)
  }, "Napisz")), pr !== null && pr <= 30 && /*#__PURE__*/React.createElement(Pole, {
    l: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Ik, {
      n: "klucz"
    }), "Przegl\u0105d ", pr < 0 ? F.dni(-pr) + " po terminie" : "za " + F.dni(pr))
  }, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: e => otworz("sztuka", {
      id: m.id,
      zak: "Serwis"
    }, e)
  }, "Zapisz")), uw.map(u => /*#__PURE__*/React.createElement(Pole, {
    key: u.id,
    l: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Ik, {
      n: "dzwonek"
    }), u.text)
  }, /*#__PURE__*/React.createElement(Btn, {
    dr: true,
    onClick: () => act("uwagaOk", [m.type, u.id])
  }, "Zrobione"))), /*#__PURE__*/React.createElement(Pole, {
    l: "Data zwrotu"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: d,
    set: setD,
    op: "data zwrotu"
  })))));
}

/* SMS: gotowy tekst do poprawienia, wysyła telefon */
function OSms({
  o
}) {
  const {
      s,
      say,
      zamknij
    } = useA(),
    {
      r,
      z,
      os
    } = o.p,
    w = z ? z.r || null : r,
    kto = os || (z ? {
      name: z.kto,
      phone: osZ(s, z).phone
    } : {
      name: r.patientName,
      phone: L.tel(s, r)
    }),
    zal = z || w && L.zalegle(s).find(x => x.r && x.r.id === w.id);
  const sz = [w && w.status === "aktywne" && !w.reserved && ["odbior", "Odbiór", () => SMSY.odbior(s, w)], zal && ["zaplata", "Zapłata", () => SMSY.zaplata(s, zal)], ["opinia", "Opinia", () => SMSY.opinia(s)], ["zwykly", "Własny", () => SMSY.zwykly(s)]].filter(Boolean),
    p0 = sz.find(x => x[0] === o.p.rodz) || sz[0],
    [k, setK] = useState(p0[0]),
    [t, setT] = useState(p0[2]),
    nr = (kto.phone || "").replace(/\s/g, "");
  const kop = () => {
    try {
      navigator.clipboard.writeText(t).then(() => say("Skopiowane"), () => say("Nie udało się skopiować", "x"));
    } catch (e) {
      say("Nie udało się skopiować", "x");
    }
  };
  return /*#__PURE__*/React.createElement(Arkusz, {
    o: o,
    tyt: kto.name,
    prawo: /*#__PURE__*/React.createElement(Dzwon, {
      tel: kto.phone,
      kto: kto.name
    }),
    stopka: /*#__PURE__*/React.createElement("div", {
      className: "dwa"
    }, /*#__PURE__*/React.createElement(Btn, {
      dr: true,
      ik: "kopiuj",
      onClick: kop
    }, "Kopiuj"), /*#__PURE__*/React.createElement("a", {
      className: "btn",
      href: "sms:" + nr + "?&body=" + encodeURIComponent(t),
      onClick: () => setTimeout(() => zamknij(o.id), 200)
    }, /*#__PURE__*/React.createElement(Ik, {
      n: "wyslij"
    }), /*#__PURE__*/React.createElement("span", null, "Otw\xF3rz w SMS")))
  }, /*#__PURE__*/React.createElement(Plki, {
    v: k,
    set: x => {
      setK(x);
      setT(sz.find(q => q[0] === x)[2]());
    },
    o: sz.map(x => [x[0], x[1]]),
    op: "Rodzaj wiadomo\u015Bci"
  }), /*#__PURE__*/React.createElement("div", {
    className: "dymek"
  }, /*#__PURE__*/React.createElement(Rosnie, {
    v: t,
    set: setT,
    op: "Tre\u015B\u0107 wiadomo\u015Bci",
    min: 110
  })));
}

/* wybór osoby: szukanie albo nowa */
function WybOs({
  v,
  set,
  blad
}) {
  const {
      s
    } = useA(),
    [q, setQ] = useState(v.imie || ""),
    p = L.os(s, v.osoba),
    w = q.trim().length > 1 ? L.szukaj(s, q).os.filter(x => !x.anonymized).slice(0, 4) : [];
  if (p) return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Pole, {
    l: "Kto"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lnk wyb-o",
    onClick: () => {
      setQ("");
      set({
        osoba: 0
      });
    }
  }, /*#__PURE__*/React.createElement("b", null, p.name), /*#__PURE__*/React.createElement("small", null, F.miasto(p.address)), /*#__PURE__*/React.createElement(Ik, {
    n: "x"
  }))), (!p.phone || !p.address) && /*#__PURE__*/React.createElement("div", {
    className: "wo"
  }, !p.phone && /*#__PURE__*/React.createElement(Wpis, {
    v: v.tel || "",
    set: x => set({
      tel: x
    }),
    op: "Telefon",
    placeholder: "Telefon",
    inputMode: "tel"
  }), !p.address && /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.ulica || "",
    set: x => set({
      ulica: x
    }),
    op: "Ulica i numer",
    placeholder: "Ulica i numer"
  }), /*#__PURE__*/React.createElement(Wpis, {
    v: v.miasto || "",
    set: x => set({
      miasto: x
    }),
    op: "Miejscowo\u015B\u0107",
    placeholder: "Miejscowo\u015B\u0107"
  }))));
  return /*#__PURE__*/React.createElement("div", {
    className: cx("wo", blad && "blad")
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: q,
    set: x => {
      setQ(x);
      set({
        imie: x
      });
    },
    op: "Kto",
    placeholder: "Kto, imi\u0119 i nazwisko",
    autoCapitalize: "words"
  }), w.map(x => /*#__PURE__*/React.createElement("button", {
    key: x.id,
    type: "button",
    className: "wo-p",
    onClick: () => set({
      osoba: x.id,
      imie: ""
    })
  }, /*#__PURE__*/React.createElement("b", null, x.name), /*#__PURE__*/React.createElement("small", null, F.miasto(x.address)))), q.trim().length > 2 && !w.some(x => x.name.toLowerCase() === q.trim().toLowerCase()) && /*#__PURE__*/React.createElement("div", {
    className: "wo-n"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.tel,
    set: x => set({
      tel: x
    }),
    op: "Telefon",
    placeholder: "Telefon",
    inputMode: "tel"
  }), /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.ulica,
    set: x => set({
      ulica: x
    }),
    op: "Ulica i numer",
    placeholder: "Ulica i numer"
  }), /*#__PURE__*/React.createElement(Wpis, {
    v: v.miasto,
    set: x => set({
      miasto: x
    }),
    op: "Miejscowo\u015B\u0107",
    placeholder: "Miejscowo\u015B\u0107"
  })), /*#__PURE__*/React.createElement(Zrodla, {
    v: v.zrodlo,
    set: x => set({
      zrodlo: x
    })
  })));
}
const Zrodla = ({
  v,
  set
}) => /*#__PURE__*/React.createElement("div", {
  className: "zrd"
}, /*#__PURE__*/React.createElement("small", null, "Sk\u0105d o Tobie wie?"), /*#__PURE__*/React.createElement("div", {
  className: "cztery",
  role: "radiogroup",
  "aria-label": "Sk\u0105d o Tobie wie"
}, Object.keys(ZRODLA).map(k => /*#__PURE__*/React.createElement("button", {
  key: k,
  type: "button",
  role: "radio",
  "aria-checked": v === k,
  className: cx("kaf kaf-i", v === k && "on"),
  onClick: () => set(v === k ? "" : k)
}, /*#__PURE__*/React.createElement(Ik, {
  n: ZRODLA[k][1],
  k: "c-" + ZRODLA[k][2]
}), /*#__PURE__*/React.createElement("b", null, ZRODLA[k][0])))));

/* nowe wypożyczenie: jedna karta */
function ONowe({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say,
      otworz
    } = useA(),
    p = o.p,
    [v, setV0] = useState(() => ({
      k: p.k || "cpm",
      sztuka: p.sztuka || null,
      osoba: p.osoba || 0,
      imie: p.imie || "",
      tel: "",
      ulica: "",
      miasto: p.miasto || "",
      zrodlo: "",
      start: p.start || (roboczy(dod(T, 1)) ? dod(T, 1) : (L.kiedyWolne(s, p.k || "cpm", 14) || {
        d: dod(T, 1)
      }).d),
      godz: p.godz || "17:00",
      godzDo: doGodz("", "", p.godz || "17:00", L.dlugo(s, "delivery")),
      dni: p.dni || ((p.k || "cpm") === "cpm" ? 14 : "m"),
      kwota: p.kwota ? String(p.kwota) : "",
      transport: p.transport || 0,
      notatka: "",
      potw: false,
      zapl: false,
      wpl: "",
      dok: "Paragon",
      og: "",
      ogd: ""
    })),
    [bl, setBl] = useState({}),
    set = q => {
      setV0(x => ({
        ...x,
        ...q
      }));
      setBl({});
    };
  const mies = v.dni === "m",
    kon = mies ? "" : dod(v.start, +v.dni || 14),
    l = L.sztuki(s, v.k).map(m => ({
      m,
      ok: L.wolna(s, m, v.start, kon || null) && L.stan(s, m).stan !== "serwis"
    })),
    wol = l.filter(x => x.ok),
    bn = L.bezNr(s, v.k).filter(x => x.wolne),
    op = opSzt(wol.map(x => x.m), bn),
    wy = v.sztuka !== null && op.some(x => x[0] === v.sztuka) ? v.sztuka : op.length > 1 ? op[0][0] : null,
    m = L.szt(s, wy),
    uw = m ? L.uwagi(s, m) : [];
  const zap = () => {
    const b = {
      kto: !v.osoba && v.imie.trim().length < 3,
      kwota: !(+v.kwota > 0),
      sztuka: wy === null
    };
    if (b.kto || b.kwota || b.sztuka) {
      setBl(b);
      say(b.sztuka ? "Wtedy nie ma wolnej sztuki" : b.kto ? "Wybierz osobę" : "Wpisz kwotę", "dzwonek");
      return;
    }
    const n = act("noweWyp", [{
      ...v,
      ...zeSzt(wy, v.k),
      koniec: kon,
      wplacone: v.zapl && !v.potw ? +v.wpl || +v.kwota + +v.transport : 0
    }], "Zapisane, dowóz " + F.dz(v.start));
    if (n) zamknij(o.id);
  };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Nowe wypo\u017Cyczenie",
    prawo: /*#__PURE__*/React.createElement(Ikp, {
      ik: "pioro",
      op: "Napisz zdaniem",
      onClick: e => otworz("zdanie", {
        zam: o.id
      }, e)
    }),
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz", +v.kwota ? ", razem " + F.zg(+v.kwota + +v.transport) : "")
  }, /*#__PURE__*/React.createElement("div", {
    className: "cztery wk"
  }, RODZAJE.map(x => {
    const n = L.sztuki(s, x).filter(q => L.wolna(s, q, v.start, x === v.k ? kon || null : x === "cpm" ? dod(v.start, 14) : null)).length + suma(L.bezNr(s, x), q => q.wolne);
    return /*#__PURE__*/React.createElement("button", {
      key: x,
      type: "button",
      "aria-pressed": x === v.k,
      className: cx("kaf", x === v.k && "on"),
      onClick: () => x !== v.k && set({
        k: x,
        sztuka: null,
        dni: x === "cpm" ? 14 : "m"
      })
    }, /*#__PURE__*/React.createElement(Rysu, {
      k: x,
      stan: n ? "wolny" : "pacjent",
      tlo: "p"
    }), /*#__PURE__*/React.createElement("b", null, SP[x].n), /*#__PURE__*/React.createElement("small", null, n ? n + " " + odm(n, SP[x].wolny, "wolne", "wolnych") : "zajęte"));
  })), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(WybOs, {
    v: v,
    set: set,
    blad: bl.kto
  }), /*#__PURE__*/React.createElement(Pole, {
    l: wy === null ? "Sztuka, wszystkie zajęte" : "Sztuka",
    kl: cx("pole-w", bl.sztuka && "blad")
  }, /*#__PURE__*/React.createElement(Plki, {
    v: wy,
    set: x => set({
      sztuka: x
    }),
    o: op,
    op: "Sztuka"
  })), uw.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "uwg"
  }, /*#__PURE__*/React.createElement(Ik, {
    n: "dzwonek"
  }), uw.map(u => u.text).join(", ")), /*#__PURE__*/React.createElement(Pole, {
    l: "Dow\xF3z"
  }, /*#__PURE__*/React.createElement(WybDat, {
    v: v.start,
    set: x => set({
      start: x
    }),
    op: "dow\xF3z"
  })), /*#__PURE__*/React.createElement(GodzOdDo, {
    co: "dowozu",
    a: v.godz,
    b: v.godzDo,
    min: L.dlugo(s, "delivery"),
    pusta: true,
    set: (a, b) => set({
      godz: a,
      godzDo: b
    })
  }), /*#__PURE__*/React.createElement("div", {
    className: "dnis"
  }, /*#__PURE__*/React.createElement(Plki, {
    v: mies ? "m" : +v.dni,
    set: x => set({
      dni: x
    }),
    o: v.k === "cpm" ? [[14, "14 dni"], [21, "21 dni"], [28, "28 dni"], ["m", "co miesiąc"]] : [["m", "co miesiąc"], [14, "14 dni"], [28, "28 dni"]],
    op: "Na ile"
  }), !mies && /*#__PURE__*/React.createElement("label", {
    className: "cm"
  }, /*#__PURE__*/React.createElement("input", {
    inputMode: "numeric",
    value: v.dni,
    "aria-label": "Liczba dni",
    onChange: e => set({
      dni: e.target.value.replace(/\D/g, "").slice(0, 3)
    })
  }), /*#__PURE__*/React.createElement("small", null, "dni"))), /*#__PURE__*/React.createElement(Pole, {
    l: mies ? "Co miesiąc" : "Odbiór"
  }, mies ? "następna wpłata " + F.dm(dod(v.start, 30)) : F.dz(kon)), !mies && /*#__PURE__*/React.createElement(GodzOdDo, {
    co: "odbioru",
    a: v.og,
    b: v.ogd,
    min: L.dlugo(s, "pickup"),
    pusta: true,
    set: (a, b) => set({
      og: a,
      ogd: b
    })
  }), /*#__PURE__*/React.createElement(Pole, {
    l: mies ? "Kwota za miesiąc" : "Kwota",
    kl: bl.kwota && "blad"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.kwota,
    set: x => set({
      kwota: x
    }),
    op: "Kwota",
    ph: "wpisz"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Transport"
  }, /*#__PURE__*/React.createElement(Krok, {
    v: v.transport,
    set: x => set({
      transport: x
    }),
    k: 10,
    fmt: F.zl,
    op: "transport"
  })), !v.potw && +v.kwota > 0 && /*#__PURE__*/React.createElement(Pole, {
    l: "Zap\u0142acone od razu"
  }, /*#__PURE__*/React.createElement(Przel, {
    v: v.zapl,
    set: x => set({
      zapl: x
    }),
    op: "Zap\u0142acone od razu"
  })), !v.potw && v.zapl && +v.kwota > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Pole, {
    l: "Wp\u0142acone"
  }, /*#__PURE__*/React.createElement(Kwota, {
    v: v.wpl,
    set: x => set({
      wpl: x
    }),
    op: "Wp\u0142acone",
    ph: String(+v.kwota + +v.transport)
  })), /*#__PURE__*/React.createElement(Seg, {
    v: v.dok,
    set: x => set({
      dok: x
    }),
    o: DOKW,
    op: "Paragon, faktura albo nic"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Do potwierdzenia"
  }, /*#__PURE__*/React.createElement(Przel, {
    v: v.potw,
    set: x => set({
      potw: x
    }),
    op: "Do potwierdzenia"
  })), v.osoba > 0 && !(L.os(s, v.osoba) || {}).source && /*#__PURE__*/React.createElement(Zrodla, {
    v: v.zrodlo,
    set: x => set({
      zrodlo: x
    })
  }), /*#__PURE__*/React.createElement(Pole, {
    l: "Notatka",
    kl: "pole-n"
  }, /*#__PURE__*/React.createElement(Notka, {
    v: v.notatka,
    set: x => set({
      notatka: x
    }),
    op: "Notatka"
  })))));
}

/* dodawanie zdaniem */
function OZdanie({
  o
}) {
  const {
      s,
      act,
      zamien,
      say,
      zamknij
    } = useA(),
    [t, setT] = useState(o.p.t || ""),
    z = useMemo(() => zdanie(s, t), [s, t]),
    k = z.rodz || (z.osoba || z.imie ? "cpm" : ""),
    wiz = k === "wizyta",
    p = L.os(s, z.osoba),
    dni = z.dni || 14,
    jed = k === "cpm" || !!z.dni,
    st = z.start || "",
    m = k && !wiz && st ? L.sztuki(s, k).find(x => L.wolna(s, x, st, jed ? dod(st, dni) : null)) : null;
  const pel = wiz ? p && st && z.godz : (p || z.imie) && st && z.kwota && m,
    dane1 = {
      k,
      osoba: z.osoba,
      imie: z.imie,
      start: st || undefined,
      godz: z.godz,
      godzDo: z.godz ? doGodz("", "", z.godz, L.dlugo(s, "delivery")) : "",
      dni: jed ? dni : "m",
      kwota: z.kwota,
      transport: z.transport,
      miasto: z.miasto
    };
  const zap = () => {
    if (o.p.zam) zamknij(o.p.zam);
    if (!pel) {
      if (wiz) zamien("nowaWizyta", {
        osoba: z.osoba,
        data: st,
        godz: z.godz
      });else zamien("nowe", dane1);
      return;
    }
    if (wiz ? act("wizyty", [{
      osoba: z.osoba,
      data: st,
      godz: z.godz,
      cena: p.defaultPrice || CENA.wizyta
    }], "Wizyta " + F.dz(st)) : act("noweWyp", [{
      ...dane1,
      sztuka: m.id,
      koniec: jed ? dod(st, dni) : "",
      zrodlo: ""
    }], "Zapisane, dowóz " + F.dz(st))) zamknij(o.id);
  };
  const W = ({
    l,
    v
  }) => /*#__PURE__*/React.createElement(Pole, {
    l: l
  }, v ? /*#__PURE__*/React.createElement("b", {
    className: "wsk",
    key: String(v)
  }, v) : /*#__PURE__*/React.createElement("i", {
    className: "brak"
  }));
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: "Nowy wpis",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      disabled: !t.trim(),
      onClick: zap
    }, pel || !t.trim() ? "Zapisz" : "Uzupełnij resztę")
  }, /*#__PURE__*/React.createElement(Rosnie, {
    kl: "zdn",
    autoFocus: true,
    v: t,
    set: setT,
    op: "Napisz zdaniem",
    ph: "szyna Adam Dudek od poniedzia\u0142ku, 450",
    min: 112
  }), /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "zdn-r"
  }, k && !wiz ? /*#__PURE__*/React.createElement(Rysu, {
    k: k,
    zywy: false
  }) : /*#__PURE__*/React.createElement(Ik, {
    n: wiz ? "kal" : "pioro"
  })), /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(W, {
    l: "Co",
    v: k ? wiz ? "Wizyta" : m ? L.szN(m) : SP[k].n : ""
  }), /*#__PURE__*/React.createElement(W, {
    l: "Kto",
    v: p ? p.name : z.imie ? z.imie + ", nowa osoba" : ""
  }), /*#__PURE__*/React.createElement(W, {
    l: "Kiedy",
    v: st ? F.dz(st) + (z.godz ? ", " + z.godz : "") : ""
  }), !wiz && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(W, {
    l: "Na ile",
    v: k && jed ? dni + " dni" + (st ? ", do " + F.dm(dod(st, dni)) : "") : k ? "co miesiąc" : ""
  }), /*#__PURE__*/React.createElement(W, {
    l: "Kwota",
    v: z.kwota ? F.zg(z.kwota) : ""
  }), /*#__PURE__*/React.createElement(W, {
    l: "Transport",
    v: z.transport ? F.zl(z.transport) : ""
  })))));
}
