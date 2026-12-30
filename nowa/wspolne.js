function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Wspólne klocki: stan z zapisem, okna, rysunki, przyciski, pola. */
const {
  useState,
  useEffect,
  useMemo,
  useRef,
  useContext,
  createContext,
  useLayoutEffect
} = React;
const Ctx = createContext(null),
  useA = () => useContext(Ctx);
const cx = (...a) => a.filter(Boolean).join(" ");
const spokoj = () => window.matchMedia("(prefers-reduced-motion:reduce)").matches;
/* wersja na kopii prawdziwych danych (src-nowa/kopia.js) podstawia tu swoje wczytywanie i zapis; w projekcie jej nie ma */
const KOPIA = window.KopiaDanych || null,
  WERSJA = window.WERSJA_APKI || "",
  PAM = KOPIA ? "fz-n-" : "fz-a-";
const pam = {
  get: k => {
    try {
      return JSON.parse(localStorage.getItem(PAM + k));
    } catch (e) {
      return null;
    }
  },
  set: (k, v) => {
    try {
      v === null ? localStorage.removeItem(PAM + k) : localStorage.setItem(PAM + k, JSON.stringify(v));
    } catch (e) {}
  }
};
const UST0 = {
  motyw: PR.start,
  drugi: false,
  ukryj: false,
  demo: false
};
const wczytaj = sw => {
  if (sw === "zwykle" && KOPIA) return L.ustTypy(KOPIA.stan() || dane("pusto"));
  if (sw === "zwykle") {
    const z = pam.get("stan");
    if (z && z.T === T && z.s && z.s.patients) return A.dopisz(L.ustTypy(z.s));
  }
  return L.ustTypy(dane(sw));
};
const szkic = KOPIA ? KOPIA.szkic : {
  get: () => pam.get("uwaga"),
  set: v => pam.set("uwaga", v)
}; // niedokończona uwaga
/* ostatni błąd apki dopisuje się do uwagi, żeby było wiadomo, co się stało */
const ostBlad = {
    t: "",
    d: 0
  },
  zapamBlad = (e, gdzie) => {
    ostBlad.t = (gdzie ? gdzie + ": " : "") + (e && e.name === "SyntaxError" ? "SyntaxError" : String(e && e.message || e).slice(0, 160)) + " " + String(e && e.stack || "").split("\n").slice(0, 3).map(x => x.trim().replace(/\S*\/(?=[\w.-]+:\d)/, "")).join(" < ").slice(0, 260);
    ostBlad.d = Date.now();
    if (window.console) console.error(e);
  };
window.addEventListener("error", e => {
  if (e.error) zapamBlad(e.error);
});
window.addEventListener("unhandledrejection", e => zapamBlad(e.reason));
const uchwyt = {
  root: null
}; // korzeń apki: okna i lecące kwoty liczą miejsce względem niego
const wzgl = e => {
  const a = e.getBoundingClientRect(),
    r = uchwyt.root.getBoundingClientRect(),
    k = r.width / uchwyt.root.offsetWidth || 1;
  return {
    l: (a.left - r.left) / k,
    t: (a.top - r.top) / k,
    w: a.width / k,
    h: a.height / k,
    W: r.width / k,
    H: r.height / k
  };
};
function Prov({
  komp,
  children
}) {
  const [u, setU] = useState(() => ({
    ...UST0,
    ...(pam.get("ust") || {})
  }));
  const [pok0, setPok] = useState({
    siec: true,
    pusto: false,
    login: false,
    start: !spokoj(),
    powiad: false
  });
  const kop = KOPIA ? KOPIA.useStan() : null,
    pok = kop ? {
      ...pok0,
      siec: u.demo || kop.siec
    } : pok0,
    ekran = kop && !u.demo ? kop.ekran : null,
    laduje = !!kop && !u.demo && !kop.gotowe && !ekran;
  ZRODLA.polecenie[0] = KOPIA && !u.demo ? "Sławek" : "Polecenie"; /* nazwa jak w obecnej apce, także tam w demo jest „Polecenie” */
  const sw = pok.pusto ? "pusto" : u.demo ? "demo" : "zwykle";
  const [s, setS] = useState(() => wczytaj(sw)),
    ref = useRef(s),
    swR = useRef(sw);
  const [uwagi, setUwagi0] = useState(() => (KOPIA ? KOPIA.uwagi0() : pam.get("uwagi")) || []),
    uwR = useRef(uwagi),
    [uwO, setUwO] = useState(null);
  uwR.current = uwagi;
  const setUwagi = f => {
    const n = f(uwR.current);
    uwR.current = n;
    setUwagi0(n);
    KOPIA ? KOPIA.uwagi(n) : pam.set("uwagi", n);
  };
  const [tab, setTab0] = useState("pulpit"),
    [okna, setOkna] = useState([]),
    [dym, setDym] = useState(null),
    tm = useRef(0),
    nr = useRef(0);
  ref.current = s;
  F.ukryj = u.ukryj;
  uchwyt.stan = ref;
  useLayoutEffect(() => {
    if (swR.current !== sw) {
      swR.current = sw;
      const n = wczytaj(sw);
      ref.current = n;
      setS(n);
      setOkna([]);
    }
  }, [sw]);
  useEffect(() => {
    if (KOPIA && sw === "zwykle") KOPIA.wejdz();
  }, [sw]);
  useEffect(() => {
    if (laduje && !spokoj()) setPok(p => ({
      ...p,
      start: true
    }));
  }, [laduje]);
  useEffect(() => {
    if (!KOPIA) return;
    const a = KOPIA.naDane(() => {
        if (swR.current === "zwykle") {
          const n = wczytaj("zwykle");
          ref.current = n;
          setS(n);
        }
      }),
      b = KOPIA.naUwagi(l => {
        uwR.current = l;
        setUwagi0(l);
      });
    return () => {
      a();
      b();
    };
  }, []);
  if (KOPIA) KOPIA.zajete(() => swR.current !== "zwykle" || okna.some(o => !o.zam) || !!uwO);
  const say = (t, ik) => {
    clearTimeout(tm.current);
    setDym({
      t,
      ik: ik || "ok",
      n: ++nr.current
    });
    tm.current = setTimeout(() => setDym(null), 3200);
  };
  const ust = p => setU(o => {
    const n = {
      ...o,
      ...p
    };
    pam.set("ust", n);
    return n;
  });
  const act = (n, args, msg) => {
    if (!pok.siec) {
      say("Bez internetu tylko podgląd", "wifiz");
      return null;
    }
    const prz = ref.current;
    let nx;
    try {
      nx = A[n](prz, ...(args || []));
    } catch (e) {
      if (e.nieDa) {
        say(e.message, "dzwonek");
        return null;
      }
      zapamBlad(e, n);
      say("Nie udało się, dodaj uwagę", "dzwonek");
      return null;
    }
    ref.current = nx;
    setS(nx);
    if (swR.current === "zwykle") KOPIA ? KOPIA.zmiana(prz, nx, n, args) : pam.set("stan", {
      T,
      s: nx
    });
    if (msg) say(msg);
    return nx;
  };
  const zamknij = id => {
    setOkna(o => {
      const c = id || (o.filter(x => !x.zam).pop() || {}).id;
      return o.map(x => x.id === c ? {
        ...x,
        zam: true
      } : x);
    });
  };
  const usunOkno = id => setOkna(o => o.filter(x => x.id !== id));
  const otworz = (typ, p, ev) => {
    const e = ev && ev.currentTarget && ev.currentTarget.getBoundingClientRect ? ev.currentTarget.closest("[data-od]") || ev.currentTarget : null;
    setOkna(o => o.concat({
      id: ++nr.current,
      typ,
      p: p || {},
      od: e && uchwyt.root ? wzgl(e) : null
    }));
  };
  const zamien = (typ, p) => setOkna(o => {
    const i = o.length - 1;
    return i < 0 ? o.concat({
      id: ++nr.current,
      typ,
      p,
      od: null
    }) : o.slice(0, i).concat({
      id: ++nr.current,
      typ,
      p,
      od: null,
      bez: true
    });
  });
  const pytaj = p => otworz("pytanie", p);
  /* zapas: zamykane okno znika zawsze, nawet gdy nie miało co animować */
  useEffect(() => {
    const z = okna.filter(o => o.zam).map(o => o.id);
    if (!z.length) return;
    const t = setTimeout(() => setOkna(o => o.filter(x => !z.includes(x.id))), 900);
    return () => clearTimeout(t);
  }, [okna]);
  const setTab = t => {
    setTab0(t);
    setOkna([]);
  };
  const jasna = u.motyw !== "ciemna",
    naz = jasna ? u.drugi ? PR.jasna2 : PR.jasna : u.drugi ? PR.ciemna2 : PR.ciemna,
    q = PALETY[naz];
  const od0 = () => {
    pam.set("stan", null);
    const n = L.ustTypy(dane(sw));
    ref.current = n;
    setS(n);
    setOkna([]);
  };
  /* sterowanie z zewnątrz: strona z uwagami i testy ustawiają apkę na wybranym ekranie */
  Object.assign(uchwyt, {
    ust,
    setUwagi0,
    otworz,
    act,
    pok: p => setPok(x => ({
      ...x,
      ...p
    })),
    idz: t => {
      setOkna([]);
      setPok(x => ({
        ...x,
        ikona: false,
        start: false,
        login: false,
        powiad: false
      }));
      setTab(t);
    }
  });
  return /*#__PURE__*/React.createElement(Ctx.Provider, {
    value: {
      s,
      act,
      u,
      ust,
      pok,
      setPok,
      tab,
      setTab,
      okna,
      otworz,
      zamknij,
      usunOkno,
      zamien,
      pytaj,
      say,
      dym,
      komp,
      q,
      naz,
      jasna,
      ref,
      od0,
      uwagi,
      setUwagi,
      uwO,
      setUwO,
      kop,
      ekran,
      laduje,
      KopStan: KOPIA && KOPIA.KopStan
    }
  }, children);
}
const Ik = ({
  n,
  k
}) => /*#__PURE__*/React.createElement("svg", {
  className: cx("i", k),
  viewBox: "0 0 20 20",
  "aria-hidden": "true"
}, /*#__PURE__*/React.createElement("path", {
  d: IK[n] || IK.x
}));
const Logo = () => /*#__PURE__*/React.createElement("svg", {
  className: "logo",
  viewBox: "0 0 60 60",
  "aria-hidden": "true",
  dangerouslySetInnerHTML: {
    __html: LOGO
  }
});

/* rysunki: wolny w kolorze, u pacjenta sam obrys, z uwagą czerwony; ruszają się po dotknięciu */
const VB = {
  cpm: [-69, -62, 138, 90],
  wozek: [-54, -109, 123, 134],
  balkonik: [-50, -107, 100, 131],
  ambonka: [-50, -140, 100, 164]
};
const kolRys = (q, stan, tlo) => {
  const c = q.m === "c",
    f = q[tlo || "p"],
    k = c ? {
      line: mix(q.t, "#000000", .5),
      m: mix(q.x, q.x2, .16),
      a: q.b,
      a2: q.b,
      d: mix(q.x2, q.t, .4),
      b: q.p2,
      tire: mix(q.x2, q.x, .3)
    } : {
      line: q.x,
      m: "#ffffff",
      a: mix(q.b, "#ffffff", .3),
      a2: mix(q.b, "#ffffff", .3),
      d: mix(q.x, "#ffffff", .2),
      b: "#ffffff",
      tire: q.x
    };
  if (stan === "serwis") return {
    ...k,
    a: q.n,
    a2: q.n
  };
  if (stan === "pacjent") {
    const o = mix(q.x2, f, .12);
    return {
      line: o,
      m: f,
      a: f,
      a2: f,
      d: f,
      b: f,
      tire: mix(q.x2, f, .45)
    };
  }
  return k;
};
const Obraz = React.memo(({
  k,
  stan,
  tlo,
  kat,
  yaw,
  naz
}) => /*#__PURE__*/React.createElement(Rys.Rysunek, {
  kind: k,
  styl: "kontur",
  kol: kolRys(PALETY[naz], stan, tlo),
  bezPilota: true,
  kat: kat,
  cam: [yaw, 26],
  vb: VB[k],
  h: "100%"
}));
function Rysu({
  k,
  stan,
  tlo,
  kl,
  zywy
}) {
  const {
      naz
    } = useA(),
    [f, setF] = useState(null),
    id = useRef(0);
  const rusz = () => {
    if (id.current || spokoj()) return;
    const t0 = performance.now();
    let ost = 0;
    const krok = t => {
      const x = (t - t0) / 2800;
      if (x >= 1 && !zywy) {
        id.current = 0;
        setF(null);
        return;
      }
      if (t - ost > 30) {
        ost = t;
        setF(x);
      }
      id.current = requestAnimationFrame(krok);
    };
    id.current = requestAnimationFrame(krok);
  };
  useEffect(() => {
    if (zywy) rusz();
    return () => {
      cancelAnimationFrame(id.current);
      id.current = 0;
    };
  }, [zywy]);
  const w = f === null ? 0 : Math.sin((zywy ? f : f * f * (3 - 2 * f)) * Math.PI * 2);
  return /*#__PURE__*/React.createElement("span", {
    className: cx("rys", "rys-" + k, kl),
    onPointerDown: rusz
  }, /*#__PURE__*/React.createElement(Obraz, {
    k: k,
    stan: stan === "rezerw" ? "wolny" : stan || "wolny",
    tlo: tlo,
    naz: naz,
    kat: k === "cpm" ? 62 + 44 * w : 62,
    yaw: k === "cpm" ? -34 : -34 + 24 * w
  }));
}
const Znak = ({
  s,
  p,
  r,
  tlo
}) => r ? /*#__PURE__*/React.createElement(Rysu, {
  k: L.rodz(r.equipment),
  stan: r.reserved ? "wolny" : "pacjent",
  tlo: tlo
}) : /*#__PURE__*/React.createElement("span", {
  className: "ini"
}, F.ini(p ? p.name : ""));

/* okno: na telefonie rośnie z wiersza na cały ekran, na komputerze staje na środku */
function useRuchOkna(o, ref, rodz) {
  const {
    komp,
    usunOkno,
    zamknij
  } = useA();
  useLayoutEffect(() => {
    const e = ref.current;
    if (!e) return;
    e.focus({
      preventScroll: true
    });
    if (spokoj() || o.bez) return;
    const R = wzgl(e),
      q = o.od,
      x = {
        duration: PR.ruch.d,
        easing: PR.ruch.e
      };
    if (rodz === "arkusz" && !komp) e.animate([{
      transform: "translateY(100%)"
    }, {
      transform: "none"
    }], x);else if (rodz === "okno" && !komp && q) {
      e.animate([{
        clipPath: `inset(${Math.max(0, q.t)}px ${Math.max(0, R.W - q.l - q.w)}px ${Math.max(0, R.H - q.t - q.h)}px ${Math.max(0, q.l)}px round 14px)`
      }, {
        clipPath: "inset(0px 0px 0px 0px round 0px)"
      }], x);
      e.firstChild.animate([{
        opacity: 0
      }, {
        opacity: 0,
        offset: .2
      }, {
        opacity: 1
      }], {
        duration: PR.ruch.d
      });
    } else if (q && rodz !== "pyt") e.animate([{
      opacity: 0,
      transform: `translate(${(q.l + q.w / 2 - R.l - R.w / 2) * .5}px,${(q.t + q.h / 2 - R.t - R.h / 2) * .5}px) scale(.6)`
    }, {
      opacity: 1,
      offset: .5
    }, {
      opacity: 1,
      transform: "none"
    }], x);else e.animate([{
      opacity: 0,
      transform: "scale(.95)"
    }, {
      opacity: 1,
      transform: "none"
    }], {
      duration: 240,
      easing: PR.ruch.e
    });
  }, []);
  useEffect(() => {
    if (!o.zam) return;
    const e = ref.current,
      kon = () => usunOkno(o.id);
    if (spokoj() || !e) {
      kon();
      return;
    }
    const an = rodz === "arkusz" && !komp ? [{
      transform: "none"
    }, {
      transform: "translateY(100%)"
    }] : rodz === "okno" && !komp && o.od ? [{
      clipPath: "inset(0px 0px 0px 0px round 0px)",
      opacity: 1
    }, {
      opacity: 1,
      offset: .6
    }, {
      clipPath: `inset(${Math.max(0, o.od.t)}px ${Math.max(0, o.od.W - o.od.l - o.od.w)}px ${Math.max(0, o.od.H - o.od.t - o.od.h)}px ${Math.max(0, o.od.l)}px round 14px)`,
      opacity: 0
    }] : [{
      opacity: 1,
      transform: "none"
    }, {
      opacity: 0,
      transform: "scale(.96)"
    }];
    e.animate(an, {
      duration: 280,
      easing: PR.ruch.e,
      fill: "forwards"
    });
    const t = setTimeout(kon, 270);
    return () => clearTimeout(t);
  }, [o.zam]);
}
/* rzecz, której dotyczy okno: po usunięciu okno domyka się ze starą treścią i nigdy nie zostaje niewidoczne */
function useRzecz(o, x) {
  const {
      zamknij,
      usunOkno
    } = useA(),
    r = useRef(x);
  if (x) r.current = x;
  useEffect(() => {
    if (x) return;
    if (!r.current) usunOkno(o.id);else if (!o.zam) zamknij(o.id);
  }, [!x]);
  return x || r.current;
}
function Okno({
  o,
  tyt,
  prawo,
  stopka,
  children,
  kl,
  rodz
}) {
  const {
      zamknij,
      komp
    } = useA(),
    ref = useRef(null),
    y0 = useRef(null),
    R = rodz || "okno";
  useRuchOkna(o, ref, R);
  const ciag = R === "arkusz" && !komp ? {
    onPointerDown: e => {
      y0.current = e.clientY;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: e => {
      if (y0.current !== null) ref.current.style.transform = "translateY(" + Math.max(0, e.clientY - y0.current) + "px)";
    },
    onPointerUp: e => {
      const d = e.clientY - y0.current;
      y0.current = null;
      ref.current.style.transform = "";
      if (d > 70) zamknij(o.id);
    },
    onPointerCancel: () => {
      y0.current = null;
      ref.current.style.transform = "";
    }
  } : null;
  /* okno, które się zamyka, połyka dotknięcia: podwójne kliknięcie nie zapisze niczego drugi raz ani nie trafi w to, co pod spodem */
  return /*#__PURE__*/React.createElement("div", {
    className: cx("zas", "zas-" + R, o.zam && "zam"),
    onClickCapture: o.zam ? e => {
      e.stopPropagation();
      e.preventDefault();
    } : undefined,
    onClick: () => zamknij(o.id)
  }, /*#__PURE__*/React.createElement("section", {
    ref: ref,
    tabIndex: -1,
    role: "dialog",
    "aria-modal": "true",
    "aria-label": typeof tyt === "string" ? tyt : "Okno",
    className: cx("okno", "ok-" + R, kl),
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("div", {
    className: "ok-w"
  }, ciag && /*#__PURE__*/React.createElement("div", _extends({
    className: "ok-uch"
  }, ciag), /*#__PURE__*/React.createElement("i", null)), tyt !== null && /*#__PURE__*/React.createElement("header", {
    className: "ok-g"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "ikp",
    onClick: () => zamknij(o.id),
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
const Arkusz = p => /*#__PURE__*/React.createElement(Okno, _extends({}, p, {
  rodz: "arkusz"
}));
function Pytanie({
  o
}) {
  const {
      zamknij
    } = useA(),
    p = o.p;
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    rodz: "pyt",
    tyt: null
  }, /*#__PURE__*/React.createElement("h3", null, p.t), p.op && /*#__PURE__*/React.createElement("p", null, p.op), p.opcje ? p.opcje.map(([n, fn]) => /*#__PURE__*/React.createElement("button", {
    key: n,
    type: "button",
    className: "btn dr sz",
    onClick: () => {
      zamknij(o.id);
      fn();
    }
  }, n)) : null, /*#__PURE__*/React.createElement("div", {
    className: "dwa"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn dr",
    onClick: () => zamknij(o.id)
  }, p.nie || "Zostaw"), !p.opcje && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: cx("btn", !p.zwykle && "zle"),
    onClick: () => {
      zamknij(o.id);
      p.fn();
    }
  }, p.tak || "Usuń")));
}

/* drobne klocki */
const Btn = ({
  dr,
  sz,
  ik,
  children,
  ...p
}) => /*#__PURE__*/React.createElement("button", _extends({
  type: "button"
}, p, {
  className: cx("btn", dr && "dr", sz && "sz", p.className)
}), ik && /*#__PURE__*/React.createElement(Ik, {
  n: ik
}), /*#__PURE__*/React.createElement("span", null, children));
const Ikp = ({
  ik,
  op,
  ...p
}) => /*#__PURE__*/React.createElement("button", _extends({
  type: "button"
}, p, {
  className: cx("ikp", p.className),
  "aria-label": op
}), /*#__PURE__*/React.createElement(Ik, {
  n: ik
}));
function Seg({
  v,
  set,
  o,
  kl,
  op
}) {
  const i = o.findIndex(x => (Array.isArray(x) ? x[0] : x) === v);
  return /*#__PURE__*/React.createElement("div", {
    className: cx("seg", kl),
    role: "radiogroup",
    "aria-label": op,
    style: {
      "--n": o.length
    }
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      transform: "translateX(" + Math.max(0, i) * 100 + "%)",
      opacity: i < 0 ? 0 : 1
    }
  }), o.map(x => {
    const [k, n] = Array.isArray(x) ? x : [x, x];
    return /*#__PURE__*/React.createElement("button", {
      key: k,
      type: "button",
      role: "radio",
      "aria-checked": k === v,
      className: k === v ? "on" : "",
      onClick: () => set(k)
    }, n);
  }));
}
const Przel = ({
  v,
  set,
  op
}) => /*#__PURE__*/React.createElement("button", {
  type: "button",
  role: "switch",
  "aria-checked": !!v,
  "aria-label": op,
  className: "przel",
  onClick: () => set(!v)
}, /*#__PURE__*/React.createElement("i", null));
const JakZ = ({
  v,
  set,
  op
}) => /*#__PURE__*/React.createElement(Seg, {
  v: v,
  set: set,
  o: JAK,
  op: op || "Jak zapłacił"
});
const Ptak = ({
  v,
  set,
  children,
  p
}) => /*#__PURE__*/React.createElement("button", {
  type: "button",
  role: "checkbox",
  "aria-checked": !!v,
  className: "ptak",
  onClick: () => set(!v)
}, /*#__PURE__*/React.createElement("i", null, v && /*#__PURE__*/React.createElement(Ik, {
  n: "ok"
})), /*#__PURE__*/React.createElement("span", null, children), p && /*#__PURE__*/React.createElement("em", null, p));
const Pole = ({
  l,
  children,
  kl
}) => /*#__PURE__*/React.createElement("div", {
  className: cx("pole", kl)
}, /*#__PURE__*/React.createElement("span", null, l), /*#__PURE__*/React.createElement("div", null, children));
const Krok = ({
  v,
  set,
  k,
  min,
  fmt,
  op
}) => /*#__PURE__*/React.createElement("div", {
  className: "krok"
}, /*#__PURE__*/React.createElement(Ikp, {
  ik: "minus",
  op: "Mniej, " + op,
  onClick: () => set(Math.max(min || 0, (+v || 0) - k))
}), /*#__PURE__*/React.createElement("b", null, fmt ? fmt(+v || 0) : v), /*#__PURE__*/React.createElement(Ikp, {
  ik: "plus",
  op: "Więcej, " + op,
  onClick: () => set((+v || 0) + k)
}));
const Wpis = ({
  v,
  set,
  op,
  ...p
}) => /*#__PURE__*/React.createElement("input", _extends({}, p, {
  className: cx("wpis", p.className),
  value: v,
  "aria-label": op,
  onChange: e => set(e.target.value)
}));
/* pole na dłuższy tekst: rośnie razem z treścią */
function Rosnie({
  v,
  set,
  op,
  ph,
  kl,
  min,
  ...p
}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const e = ref.current;
    e.style.height = "auto";
    e.style.height = Math.max(min || 0, e.scrollHeight) + "px";
  }, [v]);
  return /*#__PURE__*/React.createElement("textarea", _extends({
    ref: ref,
    rows: 1
  }, p, {
    className: cx("wpis", kl),
    value: v,
    placeholder: ph,
    "aria-label": op,
    onChange: e => set(e.target.value)
  }));
}
/* kwota: grosze po przecinku, w stanie z kropką */
const naKw = t => {
  const m = /^(\d{0,6})\d*(\.\d{0,2})?/.exec(String(t).replace(",", ".").replace(/[^\d.]/g, "")) || ["", "", ""];
  return m[1] + (m[2] || "");
};
const Kwota = ({
  v,
  set,
  op,
  ph
}) => /*#__PURE__*/React.createElement("label", {
  className: "kwota"
}, /*#__PURE__*/React.createElement("input", {
  inputMode: "decimal",
  value: String(v === undefined || v === null ? "" : v).replace(".", ","),
  placeholder: ph || "wpisz",
  "aria-label": op || "Kwota",
  onChange: e => set(naKw(e.target.value))
}), /*#__PURE__*/React.createElement("span", null, "z\u0142"));
const Nagl = ({
  children,
  p
}) => /*#__PURE__*/React.createElement("div", {
  className: "nagl"
}, /*#__PURE__*/React.createElement("h3", null, children), p);
const Pusto = ({
  t,
  b,
  fn
}) => /*#__PURE__*/React.createElement("div", {
  className: "pusto"
}, /*#__PURE__*/React.createElement("h3", null, t), b && /*#__PURE__*/React.createElement(Btn, {
  onClick: fn
}, b));
/* wiersz listy: cały otwiera kartę, z boku może stać osobny przycisk */
const Wiersz = ({
  l,
  t,
  d,
  p,
  pd,
  zle,
  onClick,
  akcja,
  pas,
  i,
  kl,
  od
}) => /*#__PURE__*/React.createElement("div", {
  className: cx("wr", zle && "wr-z", kl),
  style: {
    "--i": Math.min(i || 0, 12)
  },
  "data-od": od === false ? undefined : ""
}, React.createElement(onClick ? "button" : "div", {
  className: "wr-g",
  ...(onClick ? {
    type: "button",
    onClick
  } : {})
}, l && /*#__PURE__*/React.createElement("span", {
  className: "wr-l"
}, l), /*#__PURE__*/React.createElement("span", {
  className: "wr-t"
}, /*#__PURE__*/React.createElement("b", null, t), d && /*#__PURE__*/React.createElement("small", null, d)), (p !== undefined || pd) && /*#__PURE__*/React.createElement("span", {
  className: "wr-p"
}, p !== undefined && /*#__PURE__*/React.createElement("b", null, p), pd && /*#__PURE__*/React.createElement("small", null, pd))), akcja, pas !== undefined && /*#__PURE__*/React.createElement("i", {
  className: "wr-pas"
}, /*#__PURE__*/React.createElement("i", {
  style: {
    width: Math.max(0, Math.min(100, pas)) + "%"
  }
})));
const Dzwon = ({
  tel,
  kto
}) => !tel ? /*#__PURE__*/React.createElement("span", {
  className: "ikp pusty"
}) : /*#__PURE__*/React.createElement("a", {
  className: "ikp",
  href: "tel:" + (tel || "").replace(/\s/g, ""),
  "aria-label": "Zadzwoń, " + kto
}, /*#__PURE__*/React.createElement(Ik, {
  n: "tel"
}));
const trasa = a => "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(a);

/* mały kalendarz do wyboru daty */
function MiniKal({
  v,
  set,
  od,
  min,
  znaki
}) {
  const [ym, setYm] = useState((v || T).slice(0, 7)),
    p = ym + "-01",
    st = dod(p, -dow(p)),
    n = Math.ceil((dow(p) + dniW(ym)) / 7) * 7;
  return /*#__PURE__*/React.createElement("div", {
    className: "mk"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mk-g"
  }, /*#__PURE__*/React.createElement(Ikp, {
    ik: "l",
    op: "Wcze\u015Bniej",
    onClick: () => setYm(ymDod(ym, -1))
  }), /*#__PURE__*/React.createElement("b", null, F.miesR(ym)), /*#__PURE__*/React.createElement(Ikp, {
    ik: "p",
    op: "P\xF3\u017Aniej",
    onClick: () => setYm(ymDod(ym, 1))
  })), /*#__PURE__*/React.createElement("div", {
    className: "mk-d"
  }, DNI.map(d => /*#__PURE__*/React.createElement("span", {
    key: d
  }, d))), /*#__PURE__*/React.createElement("div", {
    className: "mk-s"
  }, Array.from({
    length: n
  }, (_, i) => dod(st, i)).map(d => /*#__PURE__*/React.createElement("button", {
    key: d,
    type: "button",
    disabled: min && d < min,
    "aria-label": F.pelna(d),
    "aria-pressed": d === v,
    className: cx(d === v && "on", od && d >= od && d < v && "w", d === T && "dzi", d.slice(0, 7) !== ym && "obcy", dow(d) > 4 && "wk", swieto(d) && "sw"),
    onClick: () => set(d)
  }, /*#__PURE__*/React.createElement("b", null, +d.slice(8)), znaki && /*#__PURE__*/React.createElement("i", null, Array.from({
    length: Math.min(4, znaki(d))
  }, (_, j) => /*#__PURE__*/React.createElement("u", {
    key: j
  })))))));
}
function WybDat({
  v,
  set,
  min,
  op
}) {
  const [ot, setOt] = useState(false);
  return /*#__PURE__*/React.createElement("div", {
    className: "wd"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wd-r"
  }, /*#__PURE__*/React.createElement(Ikp, {
    ik: "l",
    op: "Dzień wcześniej, " + (op || "data"),
    disabled: min && v <= min,
    onClick: () => set(dod(v, -1))
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wd-d",
    "aria-expanded": ot,
    onClick: () => setOt(!ot)
  }, F.dz(v)), /*#__PURE__*/React.createElement(Ikp, {
    ik: "p",
    op: "Dzień później, " + (op || "data"),
    onClick: () => set(dod(v, 1))
  })), ot && /*#__PURE__*/React.createElement(MiniKal, {
    v: v,
    min: min,
    set: d => {
      set(d);
      setOt(false);
    }
  }));
}
const Godz = ({
  v,
  set,
  pusta,
  op
}) => /*#__PURE__*/React.createElement("span", {
  className: "godz"
}, pusta && /*#__PURE__*/React.createElement("button", {
  type: "button",
  className: cx("plk", !v && "on"),
  onClick: () => set("")
}, "ca\u0142y dzie\u0144"), /*#__PURE__*/React.createElement("input", {
  type: "time",
  className: "wpis",
  value: v,
  "aria-label": op || "Godzina",
  onChange: e => set(e.target.value)
}));
/* co: „dowozu” albo „odbioru”, gdy w jednym oknie są dwie godziny */
const GodzOdDo = ({
  a,
  b,
  set,
  min,
  pusta,
  co
}) => /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Pole, {
  l: "Godzina" + (co ? " " + co : "")
}, /*#__PURE__*/React.createElement(Godz, {
  v: a,
  set: x => set(x, doGodz(a, b, x, min)),
  pusta: pusta,
  op: "Godzina" + (co ? " " + co : "")
})), a && /*#__PURE__*/React.createElement(Pole, {
  l: "Do godziny"
}, /*#__PURE__*/React.createElement("input", {
  type: "time",
  className: "wpis",
  value: b || "",
  "aria-label": "Do godziny" + (co ? ", koniec " + co : ""),
  onChange: e => set(a, e.target.value)
})));
const Plki = ({
  v,
  set,
  o,
  op
}) => /*#__PURE__*/React.createElement("div", {
  className: "plki",
  role: "radiogroup",
  "aria-label": op
}, o.map(x => {
  const [k, n] = Array.isArray(x) ? x : [x, x];
  return /*#__PURE__*/React.createElement("button", {
    key: k,
    type: "button",
    role: "radio",
    "aria-checked": v === k,
    className: cx("plk", v === k && "on"),
    onClick: () => set(k)
  }, n);
}));

/* po „Wpłacone” kwota leci do Zarobku */
function lec(od, kw) {
  const R = uchwyt.root;
  if (!R || spokoj() || F.ukryj) return;
  setTimeout(() => {
    const cel = R.querySelector("[data-zarobek]") || R.querySelector('[data-tab="finanse"]');
    if (!cel || !od) return;
    const c = wzgl(cel),
      e = document.createElement("b");
    e.className = "leci";
    e.textContent = "+" + F.zl(kw);
    R.appendChild(e);
    const w = e.offsetWidth,
      h = e.offsetHeight,
      x0 = od.l + od.w / 2 - w / 2,
      y0 = od.t + od.h / 2 - h / 2,
      x1 = c.l + c.w / 2 - w / 2,
      y1 = c.t + c.h / 2 - h / 2;
    const a = e.animate([{
      transform: `translate(${x0}px,${y0}px) scale(.8)`,
      opacity: 0
    }, {
      transform: `translate(${x0}px,${y0 - 14}px) scale(1.15)`,
      opacity: 1,
      offset: .22
    }, {
      transform: `translate(${x1}px,${y1}px) scale(.7)`,
      opacity: 1,
      offset: .9
    }, {
      transform: `translate(${x1}px,${y1}px) scale(.4)`,
      opacity: 0
    }], {
      duration: 1150,
      easing: PR.ruch.e
    });
    a.onfinish = () => {
      e.remove();
      cel.animate([{
        transform: "scale(1)"
      }, {
        transform: "scale(1.08)"
      }, {
        transform: "scale(1)"
      }], {
        duration: 360,
        easing: "ease-out"
      });
    };
  }, 60);
}
