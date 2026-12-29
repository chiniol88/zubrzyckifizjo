function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Kalendarz: dwa tygodnie na Pulpicie, po dotknięciu miesiąc, przybliżanie do tygodnia i dnia, przekładanie wpisów palcem. */
const SKALE = ["miesiac", "tydzien", "dzien"],
  SKN = {
    miesiac: "miesiąc",
    tydzien: "tydzień",
    dzien: "dzień"
  },
  WM = 78;
function useKal() {
  const [k, set] = useState({
    sk: "miesiac",
    sel: T,
    ym: YM,
    co: "Razem",
    rozw: false
  });
  return {
    ...k,
    set: p => set(o => {
      const n = {
        ...o,
        ...(typeof p === "function" ? p(o) : p)
      };
      if (n.sel !== o.sel && !p.ym) n.ym = n.sel.slice(0, 7);
      return n;
    })
  };
}
const zakres = (a, b) => a.slice(5, 7) === b.slice(5, 7) ? +a.slice(8) + "–" + +b.slice(8) + " " + MIESD[+b.slice(5, 7) - 1] : F.dmk(a) + " – " + F.dmk(b);
const otworzWpis = (x, otworz, ev) => x.typ === "wizyta" ? otworz(x.v.status === "zaplanowana" && x.d <= T ? "powizycie" : "wizytaK", {
  id: x.v.id
}, ev) : x.typ === "wyd" ? otworz("wydarzenie", {
  id: x.e.id,
  d: x.d
}, ev) : otworz("wypozyczenie", {
  id: x.r.id
}, ev);
const PRZEL = {
  wizyta: "Wizyta przełożona na ",
  dowoz: "Dowóz przełożony na ",
  odbior: "Odbiór przełożony na ",
  wyd: "Przełożone na "
};
function Kalendarz({
  kal,
  maly,
  wroc
}) {
  const {
      s,
      act,
      otworz,
      komp
    } = useA(),
    {
      sk,
      sel,
      ym,
      co,
      set
    } = kal,
    box = useRef(null),
    cien = useRef(null),
    g = useRef({
      pt: new Map()
    });
  const [[W, H], setRoz] = useState([0, 0]),
    [cel, setCel] = useState(null),
    [ciag, setCiag] = useState(null),
    [ruch, setRuch] = useState(false);
  useLayoutEffect(() => {
    const e = box.current,
      f = () => setRoz([e.clientWidth, e.clientHeight]),
      r = new ResizeObserver(f);
    r.observe(e);
    f();
    const t = setTimeout(() => setRuch(true), 80);
    return () => {
      r.disconnect();
      clearTimeout(t);
    };
  }, []);
  const ymG = maly ? YM : ym,
    p0 = dod(ymG + "-01", -dow(ymG + "-01")),
    n = Math.ceil((dow(ymG + "-01") + dniW(ymG)) / 7);
  const dni = useMemo(() => Array.from({
    length: 49
  }, (_, i) => {
    const d = dod(p0, i);
    return {
      d,
      w: L.dzien(s, d, co)
    };
  }), [s, p0, co]);
  const mies = sk === "miesiac" || maly,
    dz = sk === "dzien" && !maly,
    tyg = sk === "tydzien" && !maly,
    iS = roznica(p0, maly ? T : sel),
    rz = Math.floor(iS / 7),
    kl = (iS % 7 + 7) % 7;
  const os = tyg ? komp ? 34 : 24 : 0,
    k7 = (W - os) / 7,
    r0 = maly ? rz : mies ? 0 : rz,
    wys = maly ? WM : mies ? H / n : H,
    lh = komp && !maly ? 18 : 13.5,
    gora = komp && !maly ? 30 : 23;
  const wT = dni.slice(rz * 7, rz * 7 + 7),
    zg = wT.flatMap(x => x.w).filter(x => x.t).map(x => naGodz(x.t)),
    h0 = Math.min(9, ...zg.map(Math.floor)),
    h1 = Math.max(19, ...zg.map(x => Math.ceil(x) + 1)),
    cd = Math.max(0, ...wT.map(x => x.w.filter(y => !y.t).length)),
    wh = komp ? 34 : 29,
    pas = cd ? cd * (wh + 3) + 4 : 0,
    ph = (H - pas - 4) / (h1 - h0);
  const idz = x => set(o => {
    if (o.sk === "miesiac") {
      const y = ymDod(o.ym, x);
      return {
        ym: y,
        sel: y === YM ? T : y + "-01"
      };
    }
    const d = dod(o.sel, x * (o.sk === "dzien" ? 1 : 7));
    return {
      sel: d,
      ym: d.slice(0, 7)
    };
  });
  const zoom = (x, d) => {
    const i = SKALE.indexOf(sk) + x;
    if (i < 0) {
      wroc && wroc();
      return;
    }
    if (i < 3) set({
      sk: SKALE[i],
      ...(d ? {
        sel: d,
        ym: d.slice(0, 7)
      } : {})
    });
  };
  const pod = (x, y) => {
    const r = box.current.getBoundingClientRect(),
      a = Math.floor((x - r.left - os) / k7),
      b = mies ? Math.floor((y - r.top) / wys) : 0;
    return a < 0 || a > 6 || b < 0 || mies && b >= n || y < r.top ? null : dod(p0, (r0 + b) * 7 + a);
  };
  const wez = (x, y) => {
    const q = g.current;
    q.ciag = q.kand;
    q.bylo = true;
    setCiag(q.kand);
    setCel(q.kand.d);
    if (navigator.vibrate) try {
      navigator.vibrate(12);
    } catch (e) {}
    requestAnimationFrame(() => nies(x, y));
  };
  const nies = (x, y) => {
    const r = box.current.getBoundingClientRect();
    if (cien.current) cien.current.style.transform = `translate(${x - r.left}px,${y - r.top}px) translate(-50%,-120%)`;
  };
  const odl = q => {
    const a = [...q.pt.values()];
    return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]);
  };
  const zd = maly ? {} : {
    onPointerDown: e => {
      const q = g.current;
      q.pt.set(e.pointerId, [e.clientX, e.clientY]);
      clearTimeout(q.tm);
      if (q.pt.size === 2) {
        q.pin = odl(q);
        q.bylo = true;
        q.kand = null;
        return;
      }
      q.x = e.clientX;
      q.y = e.clientY;
      q.bylo = false;
      q.mysz = e.pointerType === "mouse";
      const w = e.target.closest("[data-wp]"),
        x = w && dni.flatMap(c => c.w).find(c => c.k === w.dataset.wp);
      q.kand = x && !x.zrob && !dz ? x : null;
      if (q.kand && !q.mysz) q.tm = setTimeout(() => wez(q.x, q.y), 320);
    },
    onPointerMove: e => {
      const q = g.current;
      if (!q.pt.has(e.pointerId)) return;
      q.pt.set(e.pointerId, [e.clientX, e.clientY]);
      if (q.pin) {
        if (q.pt.size < 2) return;
        const k = odl(q) / q.pin;
        if (k > 1.28) {
          const a = [...q.pt.values()];
          zoom(1, pod((a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2));
          q.pin = 0;
        } else if (k < .76) {
          zoom(-1);
          q.pin = 0;
        }
        return;
      }
      if (q.ciag) {
        nies(e.clientX, e.clientY);
        const d = pod(e.clientX, e.clientY);
        if (d !== q.cel) {
          q.cel = d;
          setCel(d);
        }
        return;
      }
      const l = Math.hypot(e.clientX - q.x, e.clientY - q.y);
      if (q.kand && q.mysz && l > 6) {
        try {
          box.current.setPointerCapture(e.pointerId);
        } catch (x) {}
        wez(e.clientX, e.clientY);
      } else if (!q.mysz && l > 10) {
        clearTimeout(q.tm);
        q.kand = null;
      }
    },
    onPointerUp: e => {
      const q = g.current;
      clearTimeout(q.tm);
      q.pt.delete(e.pointerId);
      const dx = e.clientX - q.x,
        dy = e.clientY - q.y;
      if (q.ciag) {
        const w = q.ciag,
          d = pod(e.clientX, e.clientY);
        q.ciag = null;
        q.kand = null;
        q.cel = null;
        setCiag(null);
        setCel(null);
        if (d && d !== w.d) act("przeloz", [w, d], PRZEL[w.typ] + F.dz(d));
        setTimeout(() => {
          q.bylo = false;
        }, 60);
        return;
      }
      if (!q.mysz && !q.pin && !q.bylo && Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        q.bylo = true;
        idz(dx < 0 ? 1 : -1);
      }
      if (!q.pt.size) {
        q.pin = 0;
        setTimeout(() => {
          q.bylo = false;
        }, 60);
      }
    },
    onPointerCancel: e => {
      const q = g.current;
      clearTimeout(q.tm);
      q.pt.delete(e.pointerId);
      q.ciag = null;
      q.pin = 0;
      setCiag(null);
      setCel(null);
    },
    onWheel: e => {
      if (e.ctrlKey && !g.current.kolo) {
        zoom(e.deltaY < 0 ? 1 : -1, e.deltaY < 0 ? pod(e.clientX, e.clientY) : null);
        g.current.kolo = setTimeout(() => {
          g.current.kolo = 0;
        }, 500);
      }
    }
  };
  const klik = (e, c) => {
    if (g.current.bylo || maly) return;
    const w = e.target.closest("[data-wp]");
    if (w && (tyg || komp && mies)) {
      otworzWpis(c.w.find(x => x.k === w.dataset.wp), otworz, {
        currentTarget: w
      });
      return;
    }
    if (!dz) set({
      sk: "dzien",
      sel: c.d,
      ym: c.d.slice(0, 7)
    });
  };
  /* pełna nazwa dnia tylko wtedy, gdy zmieści się obok przycisków */
  const luz = W - 174 - (W <= 600 ? 0 : W <= 700 ? 212 : 258),
    pel = Duza(F.pelna(sel));
  const tyt = maly ? "" : mies ? F.miesR(ym) : dz ? komp && pel.length * 12.6 <= luz ? pel : Duza(DNI[dow(sel)] + " " + F.dm(sel)) : zakres(dod(p0, rz * 7), dod(p0, rz * 7 + 6));
  return /*#__PURE__*/React.createElement("div", {
    className: cx("kal", "kal-" + (maly ? "maly" : sk), ruch && "ruch")
  }, !maly && /*#__PURE__*/React.createElement("header", {
    className: "kg"
  }, !komp && /*#__PURE__*/React.createElement(Ikp, {
    ik: mies ? "x" : "l",
    op: "Wr\xF3\u0107",
    onClick: () => kal.prosto ? wroc() : zoom(-1)
  }), /*#__PURE__*/React.createElement("h1", null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => sk !== "miesiac" && zoom(-1)
  }, tyt)), komp && /*#__PURE__*/React.createElement(Seg, {
    v: co,
    set: x => set({
      co: x
    }),
    o: ["Firma", "Dzieci", "Razem"],
    op: "Co pokaza\u0107"
  }), komp && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => set({
      sel: T,
      ym: YM
    })
  }, "Dzi\u015B"), /*#__PURE__*/React.createElement(Ikp, {
    ik: "l",
    op: "Wcze\u015Bniej",
    className: "kg-l",
    onClick: () => idz(-1)
  }), /*#__PURE__*/React.createElement(Ikp, {
    ik: "p",
    op: "P\xF3\u017Aniej",
    onClick: () => idz(1)
  })), !komp && /*#__PURE__*/React.createElement(Seg, {
    v: co,
    set: x => set({
      co: x
    }),
    o: ["Firma", "Dzieci", "Razem"],
    op: "Co pokaza\u0107",
    kl: "seg-k"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kn",
    style: {
      paddingLeft: os
    }
  }, DNI.map((d, i) => {
    const x = dod(p0, rz * 7 + i);
    return /*#__PURE__*/React.createElement("button", {
      key: d,
      type: "button",
      tabIndex: mies ? -1 : 0,
      disabled: mies,
      className: cx(!mies && (dz ? x === sel : x === T) && "on"),
      onClick: () => set({
        sel: x,
        ym: x.slice(0, 7),
        sk: "dzien"
      })
    }, d, !mies && /*#__PURE__*/React.createElement("b", null, +x.slice(8)));
  })), /*#__PURE__*/React.createElement("div", _extends({
    ref: box,
    className: "kb"
  }, zd, {
    onClick: maly ? () => wroc(true) : undefined
  }), tyg && Array.from({
    length: h1 - h0
  }, (_, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: "kh",
    style: {
      top: pas + i * ph
    }
  }, h0 + i)), W > 0 && dni.map((c, i) => {
    const r = Math.floor(i / 7),
      k = i % 7,
      x = dz ? (k - kl) * (W + 14) : os + k * k7,
      w = dz ? W : k7,
      mx = Math.max(1, Math.floor((wys - gora - 3) / lh)),
      wid = mies ? c.w.length > mx ? mx - 1 : c.w.length : c.w.length;
    let yc = 2,
      yb = 0;
    return /*#__PURE__*/React.createElement("button", {
      key: c.d,
      type: "button",
      tabIndex: dz ? -1 : 0,
      "aria-label": F.pelna(c.d) + ", " + c.w.length + " " + odm(c.w.length, "wpis", "wpisy", "wpisów"),
      onClick: e => klik(e, c),
      className: cx("dz", c.d === T && "dzi", mies && c.d.slice(0, 7) !== ymG && "obcy", k > 4 && "wk", swieto(c.d) && "sw", cel === c.d && ciag && "cel", dz && "dz-d", mies && !maly && r >= n && "poza"),
      style: {
        left: x + 1,
        width: w - 2,
        top: (r - r0) * wys + (mies ? 1 : 0),
        height: wys - (mies ? 2 : 0)
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "dz-n"
    }, /*#__PURE__*/React.createElement("b", null, +c.d.slice(8))), c.w.map((x, j) => {
      let y, h;
      if (mies) {
        y = gora + j * lh;
        h = lh;
      } else if (!x.t) {
        y = yc;
        yc += wh + 3;
        h = wh;
      } else {
        y = Math.max(yb, pas + (naGodz(x.t) - h0) * ph);
        h = wh;
        yb = y + h + 2;
      }
      return /*#__PURE__*/React.createElement("span", {
        key: x.k,
        "data-wp": x.k,
        className: cx("wp", "k-" + x.kr, x.zrob && c.d < T && "byl", ciag && ciag.k === x.k && "wziety"),
        style: {
          top: y,
          height: h,
          opacity: dz || mies && j >= wid ? 0 : 1
        }
      }, /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("span", null, x.n), !mies && /*#__PURE__*/React.createElement("small", null, x.t || "cały dzień", komp && x.t && x.m ? ", " + x.m : ""));
    }), mies && c.w.length > wid && /*#__PURE__*/React.createElement("span", {
      className: "wp wp-w",
      style: {
        top: gora + wid * lh,
        height: lh
      }
    }, "+", c.w.length - wid));
  }), tyg && wT.some(x => x.d === T) && teraz() > h0 && teraz() < h1 && /*#__PURE__*/React.createElement("i", {
    className: "kt",
    style: {
      top: pas + (teraz() - h0) * ph,
      left: os + dow(T) * k7 + 2,
      width: k7 - 4
    }
  }), dz && /*#__PURE__*/React.createElement(Dzien, {
    key: sel,
    d: sel,
    co: co,
    obok: komp && W >= 680
  }), ciag && /*#__PURE__*/React.createElement("div", {
    ref: cien,
    className: cx("cien", "k-" + ciag.kr)
  }, /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("b", null, ciag.kto), /*#__PURE__*/React.createElement("small", null, cel ? F.dz(cel) : "puść nad dniem"))), !maly && /*#__PURE__*/React.createElement("footer", {
    className: "kd"
  }, !komp && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: () => set({
      sel: T,
      ym: YM
    })
  }, "Dzi\u015B"), /*#__PURE__*/React.createElement("div", {
    className: "kz"
  }, /*#__PURE__*/React.createElement(Ikp, {
    ik: "minus",
    op: "Oddal",
    disabled: komp && sk === "miesiac",
    onClick: () => zoom(-1)
  }), /*#__PURE__*/React.createElement("b", null, SKN[sk]), /*#__PURE__*/React.createElement(Ikp, {
    ik: "plus",
    op: "Przybli\u017C",
    disabled: sk === "dzien",
    onClick: () => zoom(1)
  }))));
}

/* dojazdy jednego dnia: kolejność z drogą między miastami, bez kilometrów */
const punkt = x => Geo.poz({
  city: x.m,
  id: x.r ? x.r.patientId : x.v ? x.v.patientId : 1
});
function objazd(l, sk, s) {
  /* miejscowości, której mapa nie zna, nie ma na trasie, a godzina wyjazdu nie jest wtedy zgadywana */
  const w = L.dojazdy(l),
    wt = w.filter(x => x.t),
    p = w.filter(x => Geo.zna(x.m)),
    z = p.filter(x => x.t);
  if (!p.length) return null;
  const baza = L.miejsce(s, "dom"),
    start = sk === "praca" ? L.miejsce(s, "praca") : baza;
  let at = start;
  const tr = p.concat(null).map(x => {
      const c = x ? punkt(x) : baza,
        o = at && c ? Geo.droga(at, c) : null;
      at = c;
      return o;
    }),
    min = o => Math.max(5, Math.ceil(((o.mi || o.min || 0) + 4) / 5) * 5);
  const zo = z[z.length - 1],
    kon = x => x.td && x.td > x.t ? naGodz(x.td) : naGodz(x.t) + L.dlugo(s, {
      wizyta: "visit",
      dowoz: "delivery"
    }[x.typ] || "pickup") / 60;
  return {
    p,
    tr,
    sk,
    start,
    baza,
    brak: [...new Set([!start && sk, !baza && "dom"].filter(Boolean))],
    wyj: start && z.length && z[0] === wt[0] ? zGodz(naGodz(z[0].t) - min(tr[0]) / 60) : "",
    dom: baza && z.length && zo === wt[wt.length - 1] ? zGodz(kon(zo) + min(tr[tr.length - 1]) / 60) : ""
  };
}
const Ustal = ({
  co
}) => {
  const {
    otworz
  } = useA();
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "plk",
    onClick: e => otworz("miejsce", {
      co
    }, e)
  }, co === "praca" ? "Ustal adres pracy" : "Ustal adres domu");
};
function Dzien({
  d,
  co,
  obok
}) {
  const {
      s,
      act,
      otworz
    } = useA(),
    [wid, setWid] = useState("lista"),
    l = L.dzien(s, d, co),
    o = objazd(l, L.skad(s, d), s),
    kw = suma(l, x => x.kw),
    sw = swieto(d),
    zt = o ? o.p.filter(x => x.t) : [],
    z1 = zt[0],
    zN = zt[zt.length - 1];
  if (!l.length) return /*#__PURE__*/React.createElement("div", {
    className: "dzien"
  }, /*#__PURE__*/React.createElement(Pusto, {
    t: sw || "Nic nie masz",
    b: "Dodaj wizyt\u0119",
    fn: e => otworz("nowaWizyta", {
      data: d
    }, e)
  }));
  /* w tygodniu z pracy, w weekend z domu; na ten jeden dzień można zmienić, w liście i nad mapą */
  const skad = o && /*#__PURE__*/React.createElement(Seg, {
      kl: "seg-m",
      v: o.sk,
      set: v => v !== o.sk && act("skad", [d], v === "dom" ? "Wyjazd z domu" : "Wyjazd z pracy"),
      o: [["praca", "z pracy"], ["dom", "z domu"]],
      op: "Sk\u0105d ruszasz"
    }),
    nadM = o && !obok && wid === "mapa";
  return /*#__PURE__*/React.createElement("div", {
    className: cx("dzien", obok && o && "obok", nadM && "zwyj")
  }, /*#__PURE__*/React.createElement("div", {
    className: "dn-g"
  }, /*#__PURE__*/React.createElement("div", null, kw > 0 ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("b", null, F.zg(kw)), /*#__PURE__*/React.createElement("small", null, "do zabrania")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("b", null, l.length), /*#__PURE__*/React.createElement("small", null, odm(l.length, "wpis", "wpisy", "wpisów"), sw ? ", " + sw : ""))), o && !obok && /*#__PURE__*/React.createElement(Seg, {
    v: wid,
    set: setWid,
    o: [["lista", "Lista"], ["mapa", "Mapa"]],
    op: "Lista albo mapa"
  })), nadM && /*#__PURE__*/React.createElement("div", {
    className: "wyj-m"
  }, o.brak.length ? /*#__PURE__*/React.createElement(Ustal, {
    co: o.brak[0]
  }) : /*#__PURE__*/React.createElement("span", null, "Wyjazd", o.wyj && /*#__PURE__*/React.createElement("b", null, o.wyj)), skad), o && (obok || wid === "mapa") && /*#__PURE__*/React.createElement(Mapa, {
    o: o,
    otw: (x, e) => otworzWpis(x, otworz, e)
  }), (obok || !o || wid === "lista") && /*#__PURE__*/React.createElement("div", {
    className: "tr"
  }, l.map((x, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: x.k
  }, o && (o.wyj || !o.start) && x === z1 && /*#__PURE__*/React.createElement("div", {
    className: "tr-w tr-dom tr-z"
  }, /*#__PURE__*/React.createElement("time", null, o.wyj), /*#__PURE__*/React.createElement("i", null, /*#__PURE__*/React.createElement(Ik, {
    n: o.sk === "praca" ? "teczka" : "dom"
  })), /*#__PURE__*/React.createElement("span", null, o.start ? "wyjazd" : /*#__PURE__*/React.createElement(Ustal, {
    co: o.sk
  }), skad)), /*#__PURE__*/React.createElement("div", {
    className: cx("tr-w", "k-" + x.kr, x.zrob && "byl"),
    style: {
      "--i": i
    }
  }, /*#__PURE__*/React.createElement("time", null, x.t, x.t && x.td > x.t && /*#__PURE__*/React.createElement("small", null, x.td)), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-od": "",
    className: "tr-k",
    onClick: e => otworzWpis(x, otworz, e)
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, x.kto), /*#__PURE__*/React.createElement("small", null, [!x.t && "cały dzień", x.typ === "wyd" ? x.kr === "dz" ? "zajęcia" : "" : x.op, x.m].filter(Boolean).join(", "))), x.sp && /*#__PURE__*/React.createElement(Rysu, {
    k: x.sp,
    stan: x.stan,
    tlo: "p"
  }), x.kw > 0 ? /*#__PURE__*/React.createElement("em", null, F.zg(x.kw)) : x.zrob ? /*#__PURE__*/React.createElement(Ik, {
    n: "ok"
  }) : null)), o && (o.dom || !o.baza && o.start) && x === zN && /*#__PURE__*/React.createElement("div", {
    className: "tr-w tr-dom"
  }, /*#__PURE__*/React.createElement("time", null, o.dom), /*#__PURE__*/React.createElement("i", null, /*#__PURE__*/React.createElement(Ik, {
    n: "dom"
  })), /*#__PURE__*/React.createElement("span", null, o.baza ? "w domu" : /*#__PURE__*/React.createElement(Ustal, {
    co: "dom"
  })))))));
}
/* grubość dróg w jednostkach mapy; przy dużym przybliżeniu linie nie grubieją */
const GRUB = {
  ol: .42,
  sl: .24,
  od: .6,
  sd: .38,
  oe: .84,
  se: .56,
  oa: 1.05,
  sa: .72
};
function Teren({
  x0,
  y0,
  vw,
  vh,
  kw,
  children
}) {
  const gr = Math.min(1, kw / .14),
    G = (k, r) => /*#__PURE__*/React.createElement("g", {
      key: k + r,
      className: "m-" + k + " m-" + r,
      strokeWidth: GRUB[k + r] * gr
    }, Geo.drogi.filter(d => d.k === r).map((d, i) => /*#__PURE__*/React.createElement("path", {
      key: i,
      d: d.d
    })));
  return /*#__PURE__*/React.createElement("svg", {
    viewBox: [x0, y0, vw, vh].join(" "),
    "aria-hidden": "true",
    style: {
      "--k": kw * 6
    }
  }, /*#__PURE__*/React.createElement("g", {
    className: "m-las"
  }, Geo.lasy.map((d, i) => /*#__PURE__*/React.createElement("path", {
    key: i,
    d: d
  }))), /*#__PURE__*/React.createElement("g", {
    className: "m-jez"
  }, Geo.jeziora.map((d, i) => /*#__PURE__*/React.createElement("path", {
    key: i,
    d: d
  }))), /*#__PURE__*/React.createElement("g", {
    className: "m-mia"
  }, Geo.miasta.map(m => /*#__PURE__*/React.createElement("path", {
    key: m.n,
    d: m.d
  }))), /*#__PURE__*/React.createElement("g", {
    className: "m-rze",
    strokeWidth: .5 * gr
  }, Geo.rzeki.map((d, i) => /*#__PURE__*/React.createElement("path", {
    key: i,
    d: d
  }))), ["l", "d", "e", "a"].map(k => G("o", k)), ["l", "d", "e", "a"].map(k => G("s", k)), children);
}
/* adres domu albo pracy i jego miejsce na mapie; adres zostaje w ustawieniach apki, nigdzie nie jest wysyłany */
function OMiejsce({
  o
}) {
  const {
      s,
      act,
      zamknij,
      say
    } = useA(),
    co = o.p.co === "praca" ? "praca" : "dom",
    w0 = (s.settings.miejsca || {})[co],
    w = typeof w0 === "string" ? {
      m: w0
    } : w0 || {},
    [v, setV] = useState({
      ulica: w.ulica || "",
      m: w.m || ""
    }),
    [p, setP] = useState(() => L.miejsce(s, co));
  const zn = t => {
      const m = F.miasto(t);
      return m && Geo.zna(m) ? m : "";
    },
    m = zn(v.m),
    sr = m ? Geo.miasto(m) : null,
    pin = p || sr,
    wid = useRef(null);
  if (!wid.current || wid.current.m !== m) wid.current = {
    m,
    c: sr || p || Geo.miasto("Gliwice"),
    sz: sr || p ? 13 : 60
  };
  const zap = () => {
    if (!v.m.trim()) {
      say("Wpisz miejscowość", "dzwonek");
      return;
    }
    if (!pin) {
      say("Zaznacz miejsce na mapie", "pin");
      return;
    }
    const [lo, la] = Geo.odw(pin).map(x => Math.round(x * 1e5) / 1e5);
    if (act("ust", [{
      miejsca: {
        ...s.settings.miejsca,
        [co]: {
          ulica: v.ulica.trim(),
          m: m || v.m.trim(),
          lo,
          la
        }
      }
    }], "Zapisane")) zamknij(o.id);
  };
  return /*#__PURE__*/React.createElement(Okno, {
    o: o,
    tyt: co === "praca" ? "Adres pracy" : "Adres domu",
    stopka: /*#__PURE__*/React.createElement(Btn, {
      onClick: zap
    }, "Zapisz")
  }, /*#__PURE__*/React.createElement("div", {
    className: "arkw"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pola"
  }, /*#__PURE__*/React.createElement(Pole, {
    l: "Ulica i numer"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.ulica,
    set: x => setV({
      ...v,
      ulica: x
    }),
    op: "Ulica i numer",
    placeholder: "dopisz"
  })), /*#__PURE__*/React.createElement(Pole, {
    l: "Miejscowo\u015B\u0107"
  }, /*#__PURE__*/React.createElement(Wpis, {
    v: v.m,
    set: x => {
      if (zn(x) !== m) setP(null);
      setV({
        ...v,
        m: x
      });
    },
    op: "Miejscowo\u015B\u0107",
    placeholder: "dopisz"
  }))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h3", {
    className: "gr"
  }, "Miejsce na mapie"), /*#__PURE__*/React.createElement(MapaP, _extends({}, wid.current, {
    p: pin,
    set: setP,
    ik: co === "praca" ? "teczka" : "dom"
  })))));
}
function MapaP({
  c,
  sz,
  p,
  set,
  ik
}) {
  const ref = useRef(null),
    cig = useRef(false),
    [[w, h], setW] = useState([0, 0]);
  useLayoutEffect(() => {
    const e = ref.current,
      r = new ResizeObserver(() => setW([e.clientWidth, e.clientHeight]));
    r.observe(e);
    setW([e.clientWidth, e.clientHeight]);
    return () => r.disconnect();
  }, []);
  const kw = sz / Math.max(1, w),
    x0 = c[0] - sz / 2,
    y0 = c[1] - h * kw / 2,
    na = q => ({
      left: (q[0] - x0) / kw,
      top: (q[1] - y0) / kw
    }),
    wid = q => {
      const a = na(q);
      return a.left > 24 && a.left < w - 24 && a.top > 12 && a.top < h - 14;
    };
  const gdzie = e => {
      const r = ref.current.getBoundingClientRect(),
        g = (a, b, d) => Math.min(d - 14, Math.max(14, a - b));
      set([x0 + g(e.clientX, r.left, w) * kw, y0 + g(e.clientY, r.top, h) * kw]);
    },
    KL = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1]
    };
  return /*#__PURE__*/React.createElement("div", {
    className: "mapa mapa-p",
    ref: ref,
    tabIndex: 0,
    role: "group",
    "aria-label": "Miejsce na mapie",
    onKeyDown: e => {
      const k = KL[e.key];
      if (!k) return;
      e.preventDefault();
      const q = p || c;
      set([q[0] + k[0] * 8 * kw, q[1] + k[1] * 8 * kw]);
    },
    onPointerDown: e => {
      cig.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      gdzie(e);
    },
    onPointerMove: e => cig.current && gdzie(e),
    onPointerUp: () => {
      cig.current = false;
    },
    onPointerCancel: () => {
      cig.current = false;
    }
  }, w > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Teren, {
    x0: x0,
    y0: y0,
    vw: sz,
    vh: h * kw,
    kw: kw
  }), Object.keys(Z.CITY).filter(m => wid(Geo.miasto(m))).map(m => /*#__PURE__*/React.createElement("span", {
    key: m,
    className: "m-n",
    style: {
      ...na(Geo.miasto(m)),
      marginTop: 24
    }
  }, m)), Geo.tarcze.filter(t => wid(t.p)).map((t, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: "m-n m-tar",
    style: na(t.p)
  }, t.t)), p && /*#__PURE__*/React.createElement("span", {
    className: "m-p m-dom",
    style: na(p)
  }, /*#__PURE__*/React.createElement("i", null, /*#__PURE__*/React.createElement(Ik, {
    n: ik
  })))));
}
function Mapa({
  o,
  otw
}) {
  const ref = useRef(null),
    [[w, h], set] = useState([0, 0]);
  useLayoutEffect(() => {
    const e = ref.current,
      r = new ResizeObserver(() => set([e.clientWidth, e.clientHeight]));
    r.observe(e);
    set([e.clientWidth, e.clientHeight]);
    return () => r.disconnect();
  }, []);
  const pk = o.p.map(punkt),
    kon = [o.baza, o.start].filter(Boolean),
    dr = o.tr.flatMap(t => t ? t.pts : []),
    pts = dr.concat(pk, kon),
    x = pts.map(p => p[0]),
    y = pts.map(p => p[1]),
    mx = (Math.min(...x) + Math.max(...x)) / 2,
    my = (Math.min(...y) + Math.max(...y)) / 2;
  const kw = Math.max((Math.max(...x) - Math.min(...x)) / Math.max(1, w - 120), (Math.max(...y) - Math.min(...y)) / Math.max(1, h - 130), 9 / Math.max(1, w)),
    vw = w * kw,
    vh = h * kw,
    x0 = mx - vw / 2,
    y0 = my - vh / 2,
    na = p => ({
      left: (p[0] - x0) / kw,
      top: (p[1] - y0) / kw
    });
  const gr = Math.min(1, kw / .14),
    tr = Geo.sciezka(dr);
  /* etykieta staje tam, gdzie nie zasłania znaczków: po prawej, po lewej, nad albo pod */
  const nak = (r, z) => r[0] < z[2] && r[2] > z[0] && r[1] < z[3] && r[3] > z[1],
    zaj = kon.map(na).concat(o.p.map((_, i) => na(pk[i]))).map(q => [q.left - 17, q.top - 17, q.left + 17, q.top + 17]);
  const et = o.p.map((x, i) => {
    const q = na(pk[i]),
      s = Math.max(x.t ? 54 : 88, F.nazw(x.kto).length * 7.5 + 19),
      K = [[18, -19], [-18 - s, -19], [-s / 2, -59], [-s / 2, 19], [14, 8], [14, -48], [-14 - s, 8], [-14 - s, -48], [18, -34], [18, -5], [-18 - s, -34], [-18 - s, -5], [-s / 2, 34], [-s / 2, -74]],
      inne = zaj.filter((_, j) => j !== i + kon.length);
    const koszt = ([a, b]) => {
      const r = [q.left + a, q.top + b, q.left + a + s, q.top + b + 40];
      return (r[0] < 4 || r[1] < 4 || r[2] > w - 4 || r[3] > h - 4 ? 5000 : 0) + suma(inne, z => nak(r, z) ? (Math.min(r[2], z[2]) - Math.max(r[0], z[0])) * (Math.min(r[3], z[3]) - Math.max(r[1], z[1])) : 0);
    };
    const [a, b] = K.map((k, i) => [k, koszt(k) + i / 10]).sort((x, y) => x[1] - y[1])[0][0];
    zaj.push([q.left + a, q.top + b, q.left + a + s, q.top + b + 40]);
    return {
      left: a,
      top: b,
      minWidth: s
    };
  });
  const tp = [];
  dr.map(na).forEach((q, i, a) => {
    const b = a[i + 1];
    if (!b) return;
    const l = Math.hypot(b.left - q.left, b.top - q.top),
      n = Math.max(1, Math.ceil(l / 7));
    for (let j = 0; j < n; j++) tp.push([q.left + (b.left - q.left) * j / n, q.top + (b.top - q.top) * j / n]);
  });
  const bl = new Set(o.p.map(q => q.m)),
    moj = [];
  Object.keys(Z.CITY).forEach(m => {
    if (bl.has(m)) return;
    const q = na(Geo.miasto(m)),
      p = m.length * 3.4 + 5;
    for (const [a, b] of [[0, 0], [0, -17], [0, 17], [p + 6, 0], [-p - 6, 0], [p * .7, -20], [-p * .7, -20], [p * .7, 20], [-p * .7, 20]]) {
      const x = q.left + a,
        y = q.top + b,
        r = [x - p, y - 9, x + p, y + 9];
      if (r[0] < 4 || r[2] > w - 4 || r[1] < 4 || r[3] > h - 4 || zaj.some(z => nak(r, z)) || tp.some(t => t[0] > r[0] - 3 && t[0] < r[2] + 3 && t[1] > r[1] - 2 && t[1] < r[3] + 2)) continue;
      zaj.push(r);
      moj.push([m, {
        left: x,
        top: y
      }]);
      return;
    }
  });
  return /*#__PURE__*/React.createElement("div", {
    className: "mapa",
    ref: ref
  }, w > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Teren, {
    x0: x0,
    y0: y0,
    vw: vw,
    vh: vh,
    kw: kw
  }, tr && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
    className: "m-t0",
    strokeWidth: 1.9 * gr,
    d: tr
  }), /*#__PURE__*/React.createElement("path", {
    className: "m-t1",
    strokeWidth: gr,
    pathLength: "1",
    d: tr
  }))), moj.map(([m, st]) => /*#__PURE__*/React.createElement("span", {
    key: m,
    className: "m-n",
    style: st
  }, m)), o.baza && /*#__PURE__*/React.createElement("span", {
    className: "m-p m-dom",
    style: na(o.baza)
  }, /*#__PURE__*/React.createElement("i", null, /*#__PURE__*/React.createElement(Ik, {
    n: "dom"
  }))), o.sk === "praca" && o.start && /*#__PURE__*/React.createElement("span", {
    className: "m-p m-dom",
    style: na(o.start)
  }, /*#__PURE__*/React.createElement("i", null, /*#__PURE__*/React.createElement(Ik, {
    n: "teczka"
  }))), o.p.map((q, i) => /*#__PURE__*/React.createElement("button", {
    key: q.k,
    type: "button",
    className: cx("m-p", "k-" + q.kr),
    style: {
      ...na(pk[i]),
      "--i": i
    },
    onClick: e => otw(q, e)
  }, /*#__PURE__*/React.createElement("i", null, i + 1), /*#__PURE__*/React.createElement("span", {
    style: et[i]
  }, /*#__PURE__*/React.createElement("b", null, F.nazw(q.kto)), /*#__PURE__*/React.createElement("small", null, q.t || "bez godziny"))))));
}
