// Plik wygenerowany z js/demo.js przez build.py - nie edytowac recznie.
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, e) { if ("object" != _typeof(t) || !t) return t; var r; if ("undefined" != typeof Symbol && void 0 !== (r = t[Symbol.toPrimitive])) { var i = r.call(t, e || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === e ? String : Number)(t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
// ── TRYB DEMO ─────────────────────────────────────────────────────────────────
// Włączony = apka pracuje na wymyślonych osobach i kwotach, trzymanych tylko w pamięci otwartej karty. Sam przełącznik (FZ_DEMO) jest na początku core.js.
// Prawdziwe dane nie są wtedy ani wczytywane, ani zapisywane: apiFetch (core.js) zamiast do bazy trafia do demoFetch.
// Znacznik leży w przeglądarce, więc demo zostaje włączone po odświeżeniu i ponownym otwarciu, dopóki się go nie wyłączy.
// Zmiany zrobione w demo znikają po odświeżeniu. NOWY ZBIÓR DANYCH W APCE = dopisać go też w demoData.

// „Baza” trybu demo: te same odpowiedzi co prawdziwa, ale z pamięci
var _demoDb = null;
function demoDb() {
  if (!_demoDb) {
    _demoDb = {};
    var d = demoData();
    Object.keys(d).forEach(function (k) {
      _demoDb[k] = {
        _d: d[k],
        _ts: Date.now()
      };
    });
  }
  return _demoDb;
}
function demoFetch(_x, _x2) {
  return _demoFetch.apply(this, arguments);
} // Wymyślone dane, liczone od dzisiejszej daty. „Losowanie” ma stały początek, więc demo za każdym razem wygląda tak samo.
function _demoFetch() {
  _demoFetch = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(url, o) {
    var db, odp, b, m, row;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.n) {
        case 0:
          db = demoDb(), odp = function odp(b, s) {
            return new Response(JSON.stringify(b), {
              status: s || 200,
              headers: {
                "Content-Type": "application/json"
              }
            });
          };
          if (!(o && o.method === "POST")) {
            _context.n = 1;
            break;
          }
          b = JSON.parse(o.body);
          if (b && b.key) db[b.key] = b.value;
          return _context.a(2, odp([], 201));
        case 1:
          m = /key=eq\.([^&]+)/.exec(String(url)), row = m ? db[m[1]] : undefined;
          if (!(row === undefined)) {
            _context.n = 2;
            break;
          }
          return _context.a(2, odp([]));
        case 2:
          return _context.a(2, odp([/select=ts:/.test(String(url)) ? {
            ts: String(row._ts || 0)
          } : {
            value: row
          }]));
      }
    }, _callee);
  }));
  return _demoFetch.apply(this, arguments);
}
function demoData() {
  var T = todayLocal(),
    D = function D(n) {
      return addDays(T, n);
    };
  var ziarno = 20270122;
  var los = function los() {
    ziarno = ziarno * 16807 % 2147483647;
    return (ziarno - 1) / 2147483646;
  };
  var z = function z(a) {
    return a[Math.floor(los() * a.length)];
  };
  var MIASTA = ["Gliwice", "Zabrze", "Gliwice", "Bytom", "Gliwice", "Knurów", "Ruda Śląska", "Gliwice", "Tarnowskie Góry", "Zabrze", "Mikołów", "Chorzów"];
  var DOJAZD = {
    Gliwice: 50,
    Zabrze: 60,
    "Knurów": 70,
    Bytom: 80,
    "Ruda Śląska": 80,
    "Mikołów": 100,
    "Chorzów": 100,
    "Tarnowskie Góry": 100
  };
  var ULICE = ["Kwiatowa", "Słoneczna", "Leśna", "Polna", "Lipowa", "Ogrodowa", "Brzozowa", "Łąkowa", "Klonowa", "Wiosenna", "Akacjowa", "Sosnowa", "Wiśniowa", "Cicha", "Zielona", "Krótka", "Szkolna", "Parkowa", "Jasna", "Spokojna", "Topolowa", "Jesionowa"];
  var LUDZIE = ("Tadeusz Lis,Irena Sowa,Jan Wrona,Krystyna Wilk,Ryszard Kos,Danuta Pliszka,Piotr Bocian," +
  // 0–6 wizyty
  "Alina Kot,Stefan Karp,Marek Bąk,Adam Zając," +
  // 7–10 szyny teraz
  "Helena Sikora,Zofia Gil,Barbara Dudek,Jerzy Kawka,Teresa Jeż," +
  // 11–15 co miesiąc teraz
  "Renata Słowik,Władysław Kruk,Genowefa Łoś,Edward Okoń,Janina Czapla,Kazimierz Borsuk," +
  // 16–21 wózki NFZ
  "Paweł Czyż,Ewa Kania,Michał Dzik,Kamil Szpak,Monika Ryś,Tomasz Żuk,Joanna Drozd,Robert Jeleń,Magda Zięba,Łukasz Gawron,Anna Skowronek,Grzegorz Sokół,Beata Motyl,Rafał Rak," +
  // 22–35 szyny dawniej
  "Halina Kuna,Zbigniew Żuraw,Wanda Perkoz,Henryk Baran,Maria Chomik,Stanisław Koza,Jadwiga Trzmiel,Leszek Sum").split(","); // 36–43 co miesiąc dawniej
  var SZYNA = ["Rekonstrukcja ACL, kolano lewe", "Rekonstrukcja ACL, kolano prawe", "Endoproteza kolana prawego", "Endoproteza kolana lewego", "Artroskopia kolana, szycie łąkotki", "Złamanie rzepki, po operacji"];
  var CHOD = ["Złamanie szyjki kości udowej", "Stan po udarze", "Endoproteza biodra", "Niewydolność krążenia, krótki dystans chodu"];
  var WIZ = ["Stan po udarze, niedowład lewej strony", "Endoproteza biodra prawego", "Zespół bólowy kręgosłupa lędźwiowego", "Złamanie szyjki kości udowej", "Choroba Parkinsona", "Bark zamrożony", "Stwardnienie rozsiane"];
  var UWAGI = {
    0: "Drugie piętro, winda działa. Ćwiczenia przy balkoniku.",
    1: "Pies w domu, zadzwonić przed przyjazdem.",
    3: "Najlepiej po 16:00.",
    5: "Klucz do bramy u sąsiadki z parteru.",
    7: "Dzwonić po 15:00.",
    9: "Czwarte piętro bez windy.",
    11: "Wózek potrzebny też na wyjazdy do lekarza.",
    14: "Kontakt przez córkę."
  };
  var KTO = {
    0: "żona",
    3: "syn",
    11: "córka",
    13: "mąż",
    14: "córka",
    15: "wnuczka",
    17: "syn",
    18: "córka"
  };
  var bezOgonkow = function bezOgonkow(s) {
    return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/ /g, ".");
  };
  var tel = function tel(i, x) {
    return "100 " + (200 + i) + " " + (300 + (i * 37 + x) % 600);
  }; // numery z „10” na początku nie są w Polsce przydzielone: „Zadzwoń” w demo nie trafi do obcej osoby

  var patients = LUDZIE.map(function (name, i) {
    var mail = i % 3 === 0 ? bezOgonkow(name) + "@example.com" : "",
      wiek = i < 7 ? 52 + i * 7 % 34 : i < 11 || i > 21 && i < 36 ? 24 + i * 11 % 45 : 68 + i * 5 % 22;
    var ur = i < 3 ? D([1, 4, 9][i]) : D(-(20 + i * 53 % 320)); // trzy najbliższe urodziny widać na Pulpicie
    return _objectSpread(_objectSpread({
      id: 1001 + i,
      name: name,
      phone: tel(i, 0),
      phones: KTO[i] ? [{
        id: 1,
        number: tel(i, 211),
        label: KTO[i]
      }] : []
    }, mail ? {
      email: mail,
      emails: [{
        id: 1,
        address: mail,
        label: ""
      }]
    } : {}), {}, {
      address: "ul. " + ULICE[i * 5 % ULICE.length] + " " + (1 + i * 13 % 58) + (i % 4 === 1 ? "/" + (1 + i % 9) : "") + ", " + MIASTA[i % MIASTA.length],
      diagnosis: i < 7 ? WIZ[i] : i < 11 || i > 21 && i < 36 ? SZYNA[i % SZYNA.length] : CHOD[i % CHOD.length],
      notes: UWAGI[i] || "",
      defaultPrice: i < 7 ? i === 5 ? "200" : "230" : "",
      birthday: (+T.slice(0, 4) - wiek + ur.slice(4)).replace("-02-29", "-02-28")
    });
  });
  var kto = function kto(i) {
    return {
      patientId: patients[i].id,
      patientName: patients[i].name
    };
  };
  var finances = [];
  var nr = 900000;
  var wplyw = function wplyw(sourceId, date, category, amount, description) {
    finances.push({
      id: ++nr,
      sourceId: sourceId,
      date: date,
      type: "przychód",
      category: category,
      amount: amount,
      description: description
    });
  };

  // ── wizyty: stałe dni tygodnia, z przerwami ──
  var PRZEBIEG = ["Ćwiczenia równoważne, chód przy balkoniku 40 m.", "Mobilizacja stawu, zgięcie 95 stopni.", "Mniejszy ból, zwiększone obciążenie.", "Ćwiczenia oporowe z taśmą, 3 serie.", "Instruktaż dla rodziny: przesiadanie z łóżka na krzesło.", "Praca nad wzorcem chodu, schody z asekuracją.", ""];
  var visits = [];
  var vid = 500000;
  var wizyta = function wizyta(i, dzien, time) {
    var n = dateDiff(T, dzien),
      odw = n < 0 && los() < 0.04;
    var v = _objectSpread(_objectSpread({
      id: ++vid,
      date: dzien,
      time: time,
      type: i === 2 ? "Masaż leczniczy" : "Rehabilitacja domowa",
      price: patients[i].defaultPrice,
      status: odw ? "anulowana" : n < 0 ? "zakończona" : "zaplanowana"
    }, kto(i)), {}, {
      notes: n < 0 && !odw ? z(PRZEBIEG) : ""
    });
    visits.push(v);
    if (n < 0 && !odw) wplyw("visit-" + v.id, dzien, "Wizyta", +v.price, "Wizyta – " + v.patientName);
  };
  var GRAFIK = [[0, 1, "16:00", -330, 24], [0, 4, "16:00", -120, 24], [1, 2, "15:45", -95, 24], [2, 3, "17:00", -215, -70], [2, 3, "17:00", -24, 24], [3, 5, "16:30", -160, 24], [4, 2, "18:00", -335, -185], [5, 1, "17:30", -62, 24], [6, 4, "18:15", -255, -110], [1, 5, "15:30", -300, -220]];
  var _loop = function _loop(n) {
    var dzien = D(n),
      wd = new Date(dzien + "T12:00:00").getDay();
    GRAFIK.forEach(function (_ref9) {
      var _ref0 = _slicedToArray(_ref9, 5),
        i = _ref0[0],
        w = _ref0[1],
        time = _ref0[2],
        od = _ref0[3],
        d0 = _ref0[4];
      if (wd === w && n >= od && n <= d0 && (n > -3 || los() < 0.88)) wizyta(i, dzien, time);
    });
  };
  for (var n = -335; n <= 24; n++) {
    _loop(n);
  }
  [[0, 3, "16:30"], [1, 0, "17:15"]].forEach(function (_ref) {
    var _ref2 = _slicedToArray(_ref, 3),
      n = _ref2[0],
      i = _ref2[1],
      time = _ref2[2];
    if (!visits.some(function (v) {
      return v.date === D(n);
    })) wizyta(i, D(n), time);
  }); // dziś i jutro zawsze coś jest

  // ── sprzęt ──
  var K1 = "Artromot K1 2025",
    K1A = "Artromot K1 I",
    KIN = "Kinetec Spectra",
    AMB = "Ambonka Paula",
    BAL = "Balkonik ortopedyczny",
    TIM = "Wózek inwalidzki Elite Tim",
    V500 = "Wózek Vermeiren V500",
    D200 = "Wózek Vermeiren D200";
  var sztuka = function sztuka(id, type, code, serialNo, kupiona, price, reszta) {
    return _objectSpread({
      id: id,
      type: type,
      code: code,
      serialNo: serialNo,
      purchaseDate: D(kupiona),
      price: price,
      notes: "",
      lastServiceDate: "",
      servicePeriodDays: 365,
      serviceLog: [],
      archived: false,
      createdAt: D(kupiona)
    }, reszta);
  };
  var machines = [sztuka(1, K1, "S-01", "DEMO-25-0417", -610, 6400, {
    lastServiceDate: D(-352),
    serviceLog: [{
      id: 1,
      date: D(-352),
      kind: "Przegląd",
      type: "Przegląd",
      desc: "Przegląd roczny",
      cost: 180
    }]
  }), sztuka(2, K1, "S-02", "DEMO-25-0533", -420, 6400, {
    lastServiceDate: D(-60),
    serviceLog: [{
      id: 1,
      date: D(-60),
      kind: "Przegląd",
      type: "Przegląd",
      desc: "Przegląd roczny",
      cost: 180
    }]
  }), sztuka(3, KIN, "S-03", "DEMO-SP-118", -820, 3800, {
    lastServiceDate: D(-96),
    serviceLog: [{
      id: 1,
      date: D(-96),
      kind: "Naprawa",
      type: "Naprawa",
      desc: "Wymiana przewodu pilota",
      cost: 240
    }]
  }), sztuka(4, K1A, "S-04", "DEMO-K1-072", -900, 4100, {
    lastServiceDate: D(-140),
    serviceLog: []
  }), sztuka(5, TIM, "W-01", "", -700, 620, {
    seatWidth: "46",
    totalWidth: "64",
    features: {
      brakes: true
    }
  }), sztuka(6, V500, "W-02", "", -560, 980, {
    seatWidth: "43",
    totalWidth: "61",
    features: {
      brakes: true,
      antitip: true
    }
  }), sztuka(7, D200, "W-03", "", -380, 1150, {
    seatWidth: "50",
    totalWidth: "69",
    features: {
      antitip: true
    }
  }), sztuka(8, AMB, "A-01", "", -640, 420, {}), sztuka(9, AMB, "A-02", "", -640, 420, {}), sztuka(10, AMB, "A-03", "", -300, 450, {}), sztuka(11, BAL, "B-01", "", -500, 160, {}), sztuka(12, BAL, "B-02", "", -500, 160, {})];
  var typ = function typ(name, category, hidden) {
    return {
      name: name,
      category: category,
      hidden: !!hidden
    };
  };
  var stock = {
    equipment: [typ(K1, "szyny"), typ(K1A, "szyny"), typ(KIN, "szyny"), typ("Kinetec Spectra SZ", "szyny", true), typ("Optiflex", "szyny", true), typ("OrthoRehab", "szyny", true), typ(TIM, "wozki"), typ(V500, "wozki"), typ(D200, "wozki"), typ(AMB, "balkoniki"), typ(BAL, "balkoniki")],
    qty: _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty({}, K1, 2), K1A, 1), KIN, 1), TIM, 1), V500, 1), D200, 1), AMB, 3), BAL, 2),
    addedDate: _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty({}, K1, D(-610)), K1A, D(-900)), KIN, D(-820)), TIM, D(-700)), V500, D(-560)), D200, D(-380)), AMB, D(-640)), BAL, D(-500)),
    costs: _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty({}, K1, {
      purchase: 6400,
      repairs: []
    }), K1A, {
      purchase: 4100,
      repairs: []
    }), KIN, {
      purchase: 3800,
      repairs: []
    }), TIM, {
      purchase: 620,
      repairs: []
    }), V500, {
      purchase: 980,
      repairs: []
    }), D200, {
      purchase: 1150,
      repairs: []
    }), AMB, {
      purchase: 430,
      repairs: []
    }), BAL, {
      purchase: 160,
      repairs: []
    }),
    issues: _defineProperty(_defineProperty({}, KIN, [{
      id: 1,
      text: "Wymienić rzepy",
      created: D(-6),
      done: false,
      doneDate: "",
      machineId: 3
    }]), TIM, [{
      id: 1,
      text: "Dopompować koła",
      created: D(-12),
      done: false,
      doneDate: "",
      machineId: 5
    }, {
      id: 2,
      text: "Dokręcić podnóżek",
      created: D(-90),
      done: true,
      doneDate: D(-84),
      machineId: 5
    }])
  };

  // ── wypożyczenia ──
  var rentals = [];
  var rid = 700000,
    pid = 800000;
  var ZRODLA = ["reklama", "reklama", "reklama", "reklama", "reklama", "organicznie", "organicznie", "szpital", "szpital", "slawek"];
  var wyp = function wyp(i, m, od, reszta) {
    var p = patients[i],
      r = _objectSpread(_objectSpread({
        id: ++rid
      }, kto(i)), {}, {
        phone: p.phone,
        address: p.address,
        equipment: machines[m - 1].type,
        machineId: m,
        startDate: D(od),
        startTime: z(["16:30", "17:00", "17:30", "18:00"]),
        startAllDay: false,
        endDate: "",
        endTime: "10:00",
        endAllDay: true,
        renewable: false,
        amount: 0,
        amountPaid: 0,
        transport: "",
        transportPaid: false,
        transportPaidDate: null,
        notes: "",
        source: z(ZRODLA),
        payments: [],
        cycles: [],
        extensions: [],
        cpm: null,
        status: "zakończone"
      }, reszta);
    rentals.push(r);
    return r;
  };
  var opis = function opis(co, r) {
    return co + " – " + r.patientName + " (" + r.equipment + ")";
  };
  var dowoz = function dowoz(r, oplacony) {
    r.transport = DOJAZD[r.address.split(", ").pop()] || 60;
    if (oplacony) {
      r.transportPaid = true;
      r.transportPaidDate = r.startDate;
      wplyw("transport-" + r.id, r.startDate, "Wypożyczalnia", r.transport, opis("Transport", r));
    }
  };
  var zaplata = function zaplata(r, ile, date) {
    var id = ++pid;
    r.payments.push({
      id: id,
      amount: ile,
      date: date
    });
    r.amountPaid += ile;
    wplyw("payment-" + id, date, "Wypożyczalnia", ile, opis("Wypożyczenie", r));
  };
  var szyna = function szyna(i, m, od, dni, reszta) {
    var r = wyp(i, m, od, _objectSpread({
      endDate: D(od + dni),
      amount: 450 + 200 * (dni - 14) / 7
    }, reszta));
    r.cpm = {
      brand: m === 3 ? "Kinetec" : "Artromot",
      thigh: 38 + i * 3 % 9,
      shank: 36 + i * 5 % 8
    };
    return r;
  };
  var przedluz = function przedluz(r, zaplacone) {
    var id = ++pid,
      stary = r.endDate,
      nowy = addDays(stary, 7);
    r.extensions.push({
      id: id,
      prevEndDate: stary,
      newEndDate: nowy,
      endTime: "10:00",
      amountDue: 200,
      amountPaid: zaplacone ? 200 : 0,
      notes: "",
      date: stary,
      paidDate: zaplacone ? stary : null
    });
    r.endDate = nowy;
    if (zaplacone) wplyw("extend-" + r.id + "-" + id, stary, "Wypożyczalnia", 200, opis("Przedłużenie", r));
  };
  // teraz: jedna w trakcie, jedna z odbiorem dziś, jedna po terminie z niezapłaconym przedłużeniem, jedna zarezerwowana
  var r = szyna(7, 1, -9, 14, {
    status: "aktywne",
    source: "reklama"
  });
  zaplata(r, 450, r.startDate);
  dowoz(r, true);
  r = szyna(8, 2, -14, 14, {
    status: "aktywne",
    source: "szpital",
    endAllDay: false,
    endTime: "17:30",
    endUntil: "18:00"
  });
  zaplata(r, 450, r.startDate);
  dowoz(r, true);
  r = szyna(9, 3, -23, 14, {
    status: "aktywne",
    source: "reklama",
    notes: "Odbiór po 18:00."
  });
  zaplata(r, 450, r.startDate);
  dowoz(r, true);
  przedluz(r, false);
  Object.assign(r, {
    plannedReturn: D(1),
    plannedReturnAllDay: false,
    plannedReturnTime: "18:00",
    plannedReturnUntil: "18:30"
  });
  r = szyna(10, 4, 3, 14, {
    status: "aktywne",
    source: "organicznie",
    reserved: true,
    reservedAt: D(-2)
  });
  dowoz(r, false);
  // dawniej: każda szyna wstecz, z przerwami między klientami
  var k = 22;
  var kolej = function kolej() {
    var i = k;
    k = k >= 35 ? 22 : k + 1;
    return i;
  };
  [[1, -9], [2, -14], [3, -23], [4, -4]].forEach(function (_ref3) {
    var _ref4 = _slicedToArray(_ref3, 2),
      m = _ref4[0],
      od = _ref4[1];
    var koniec = od - (2 + Math.floor(los() * 9));
    while (koniec > -335) {
      var dni = z([14, 14, 14, 21, 21, 28]),
        ext = dni === 14 && los() < 0.3,
        start = koniec - dni - (ext ? 7 : 0);
      var x = szyna(kolej(), m, start, dni, {});
      zaplata(x, x.amount, x.startDate);
      dowoz(x, true);
      if (ext) przedluz(x, true);
      koniec = start - (4 + Math.floor(los() * (m === 4 ? 26 : 14)));
    }
  });
  // co miesiąc: wózki 100, ambonki 100, balkoniki 70; okres = 30 dni
  var comiesiac = function comiesiac(i, m, od, ile, okresy, niezaplacone, reszta) {
    var x = wyp(i, m, od, _objectSpread({
      renewable: true,
      amount: ile
    }, reszta));
    for (var _n = 0; _n < okresy; _n++) {
      var due = D(od + 30 * _n),
        paid = _n < okresy - niezaplacone;
      x.cycles.push({
        dueDate: due,
        month: due.slice(0, 7),
        amount: ile,
        paid: paid,
        paidDate: paid ? due : null
      });
      if (paid) wplyw("cycle-" + x.id + "-" + due, due, "Wypożyczalnia", ile, opis("Wypożyczenie", x) + " " + new Date(due + "T12:00:00").toLocaleDateString("pl-PL", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }));
    }
    dowoz(x, true);
    if (x.status === "zakończone") x.endDate = D(od + 30 * okresy);
    return x;
  };
  var TERAZ = {
    status: "aktywne"
  };
  comiesiac(11, 5, -125, 100, 5, 1, _objectSpread(_objectSpread({}, TERAZ), {}, {
    source: "szpital"
  }));
  comiesiac(12, 6, -70, 100, 3, 0, _objectSpread(_objectSpread({}, TERAZ), {}, {
    source: "reklama"
  }));
  comiesiac(13, 8, -50, 100, 2, 0, _objectSpread(_objectSpread({}, TERAZ), {}, {
    source: "organicznie"
  }));
  comiesiac(14, 9, -33, 100, 2, 1, _objectSpread(_objectSpread({}, TERAZ), {}, {
    source: "szpital"
  }));
  comiesiac(15, 11, -40, 70, 2, 0, _objectSpread(_objectSpread({}, TERAZ), {}, {
    source: "reklama"
  }));
  [[36, 5, -318, 100, 4], [37, 6, -300, 100, 6], [38, 7, -262, 100, 4], [39, 7, -128, 100, 3], [40, 8, -280, 100, 6], [41, 9, -310, 100, 3], [42, 9, -190, 100, 4], [43, 10, -240, 100, 7], [36, 11, -200, 70, 3], [38, 12, -150, 70, 3]].forEach(function (a) {
    return comiesiac(a[0], a[1], a[2], a[3], a[4], 0, {});
  });

  // ── wózki na NFZ ──
  var nfz = [[16, -34, "Elite Tim", true, false, "Czeka na potwierdzenie z NFZ."], [17, -12, "Vermeiren D200", false, false, ""], [18, null, "", true, false, "Zbiera dokumenty, oddzwonić w przyszłym tygodniu."], [19, -75, "Elite Tim", true, true, ""], [20, -142, "Vermeiren V500", true, true, ""], [21, -231, "Elite Tim", false, true, ""]].map(function (_ref5, n) {
    var _ref6 = _slicedToArray(_ref5, 6),
      i = _ref6[0],
      od = _ref6[1],
      model = _ref6[2],
      orz = _ref6[3],
      gotowe = _ref6[4],
      notes = _ref6[5];
    var p = patients[i],
      c = _objectSpread(_objectSpread({
        id: 600001 + n
      }, kto(i)), {}, {
        phone: p.phone,
        address: p.address,
        email: p.email || "",
        hasDisabilityCert: orz,
        wheelchairModel: model,
        orderDate: od === null ? "" : D(od),
        notes: notes,
        source: ["szpital", "reklama", "organicznie"][n % 3],
        realized: gotowe
      });
    if (gotowe) wplyw("wozek-" + c.id, c.orderDate, "Wózek", 300, "Wózek – " + c.patientName);
    return c;
  });

  // ── kalendarz i zadania ──
  var events = [{
    id: 650001,
    title: "Zawieźć ulotki do szpitala",
    date: D(1),
    allDay: true,
    time: "10:00",
    endTime: "",
    notes: "",
    address: "",
    cat: "",
    repeat: null,
    skip: []
  }, {
    id: 650002,
    title: "Przegląd samochodu",
    date: D(2),
    allDay: false,
    time: "08:30",
    endTime: "09:30",
    notes: "Zabrać książkę serwisową",
    address: "ul. Warsztatowa 4, Gliwice",
    cat: "",
    repeat: null,
    skip: []
  }, {
    id: 650003,
    title: "Szkolenie online",
    date: D(6),
    allDay: false,
    time: "18:00",
    endTime: "20:00",
    notes: "",
    address: "",
    cat: "",
    repeat: null,
    skip: []
  }, {
    id: 650004,
    title: "Basen",
    date: D(-70),
    allDay: false,
    time: "16:30",
    endTime: "17:30",
    notes: "",
    address: "",
    cat: "dzieci",
    repeat: {
      days: [2],
      until: ""
    },
    skip: []
  }, {
    id: 650005,
    title: "Angielski",
    date: D(-70),
    allDay: false,
    time: "17:15",
    endTime: "18:00",
    notes: "",
    address: "",
    cat: "dzieci",
    repeat: {
      days: [4],
      until: ""
    },
    skip: []
  }];
  var todos = ["Oddzwonić w sprawie szyny na przyszły tydzień", "Zamówić rzepy do szyny S-03", "Wydrukować umowy", "Kupić baterie do pilotów"].map(function (text, n) {
    return {
      id: 670001 + n,
      text: text,
      done: n === 3
    };
  });

  // ── budżet domowy i koszty firmy ──
  var ym = function ym(n) {
      return ymAdd(T.slice(0, 7), n);
    },
    months = {};
  var bid = 680000;
  var wpis = function wpis(m, cat, subcat, desc, amount, dzien) {
    return {
      id: ++bid,
      cat: cat,
      subcat: subcat,
      desc: desc,
      amount: amount,
      date: m + "-" + String(dzien).padStart(2, "0")
    };
  };
  var _loop2 = function _loop2() {
    var m = ym(_n2),
      ost = _n2 === 0 ? +T.slice(8) : 28,
      x = function x(a, b) {
        return Math.round(a + los() * (b - a));
      },
      dz = function dz(a) {
        return Math.min(ost, a);
      };
    months[m] = {
      income: _n2 % 4 === -1 ? [wpis(m, "Inne", "", "Sprzedaż starego roweru", x(150, 400), dz(12))] : [],
      expenses: [wpis(m, "Firma", "Marketing szyny", "Google Ads", x(380, 620), dz(28)), wpis(m, "Firma", "Marketing wózki", "Google Ads", x(140, 260), dz(28)), wpis(m, "Firma", "Marketing balkoniki", "Google Ads", x(70, 150), dz(28)), wpis(m, "Firma", "Paliwo", "", x(260, 430), dz(20)), wpis(m, "Firma", "Podatek", "", x(180, 420), dz(18)), wpis(m, "Jedzenie", "Zakupy", "", x(480, 720), dz(7)), wpis(m, "Jedzenie", "Zakupy", "", x(420, 690), dz(17)), wpis(m, "Jedzenie", "Na mieście", "", x(90, 260), dz(22)), wpis(m, "Dzieci", "Zajęcia", "", 260, dz(5)), wpis(m, "Transport", "Paliwo", "", x(180, 320), dz(14)), wpis(m, "Inne", "", "", x(60, 380), dz(24))]
    };
  };
  for (var _n2 = -11; _n2 <= 0; _n2++) {
    _loop2();
  }
  var stale = function stale(id, type, cat, subcat, desc, amount, dayOfMonth) {
    return {
      id: id,
      type: type,
      cat: cat,
      subcat: subcat,
      desc: desc,
      amount: amount,
      cycle: "monthly",
      dayOfMonth: dayOfMonth,
      startMonth: ym(-14) + "-01"
    };
  };
  var budget = {
    incomeCategories: [{
      name: "Wynagrodzenie",
      subs: ["Etat"]
    }, {
      name: "Inne",
      subs: []
    }],
    expenseCategories: [{
      name: "Dzieci",
      subs: ["Zajęcia"]
    }, {
      name: "Firma",
      subs: ["ZUS", "Podatek", "Marketing szyny", "Marketing wózki", "Marketing balkoniki", "Paliwo", "Księgowość"]
    }, {
      name: "Jedzenie",
      subs: ["Zakupy", "Na mieście"]
    }, {
      name: "Mieszkanie",
      subs: ["Czynsz", "Prąd", "Internet"]
    }, {
      name: "Transport",
      subs: ["Paliwo"]
    }, {
      name: "Inne",
      subs: []
    }],
    months: months,
    recurring: [stale(690001, "income", "Wynagrodzenie", "Etat", "Etat", 5200, 10), stale(690002, "expense", "Mieszkanie", "Czynsz", "Czynsz", 780, 10), stale(690003, "expense", "Mieszkanie", "Prąd", "Prąd", 210, 15), stale(690004, "expense", "Mieszkanie", "Internet", "Internet", 65, 12), stale(690005, "expense", "Firma", "ZUS", "ZUS", 460, 20), stale(690006, "expense", "Firma", "Księgowość", "Księgowość", 150, 10)]
  };

  // ── majątek ──
  var wealth = _objectSpread(_objectSpread({}, emptyWealth()), {}, {
    snapshots: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) {
      return {
        id: 710001 + n,
        date: D(-3 - 30 * n),
        note: "",
        exchangeRates: {
          EUR: 4.3
        },
        assets: [["cash", "Konto osobiste", 14200 - 620 * n, "PLN"], ["cash", "Konto firmowe", 9800 - 410 * n, "PLN"], ["cash", "Oszczędności", 1500 - 60 * n, "EUR"], ["stocks", "Fundusz ETF", 18600 - 700 * n, "PLN"], ["realestate", "Mieszkanie", 410000, "PLN"], ["cars", "Samochód", 32000 + 250 * n, "PLN"], ["equipment", "Sprzęt do wypożyczeń", 21500, "PLN"]].map(function (_ref7, j) {
          var _ref8 = _slicedToArray(_ref7, 4),
            categoryId = _ref8[0],
            name = _ref8[1],
            amount = _ref8[2],
            currency = _ref8[3];
          return {
            id: 720000 + n * 20 + j,
            categoryId: categoryId,
            name: name,
            amount: amount,
            currency: currency,
            note: "",
            ticker: "",
            quantity: "",
            unitPrice: "",
            priceSource: "manual"
          };
        }),
        liabilities: [{
          id: 730000 + n,
          categoryId: "mortgage",
          name: "Kredyt na mieszkanie",
          amount: 243000 + 980 * n,
          note: ""
        }]
      };
    })
  });

  // ── ustawienia: zamknięcie poprzedniego miesiąca w połowie, jedna promocja bankowa ──
  var zad = function zad(id, text, done) {
    return {
      id: id,
      text: text,
      done: done
    };
  };
  var settings = {
    backupReminder: true,
    lastBackupAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    monthClose: {
      lists: {},
      done: _defineProperty({}, ym(-1), {
        s1: T,
        s2: T,
        s3: T,
        s6: T,
        s8: T
      })
    },
    promos: [{
      id: "p1",
      name: "Konto w Banku Zielonym",
      months: _defineProperty(_defineProperty({}, ym(-1), [zad("q1", "5 płatności kartą", D(-20)), zad("q2", "Wpływ 1000 zł", D(-24))]), ym(0), [zad("q3", "5 płatności kartą", D(-1)), zad("q4", "Wpływ 1000 zł", null), zad("q5", "Płatność BLIK", null)])
    }],
    socialLinks: [{
      id: 1,
      name: "Strona www",
      url: "https://example.com"
    }]
  };
  var poDacie = function poDacie(a, b) {
    return String(b.date || b.startDate).localeCompare(String(a.date || a.startDate));
  };
  return {
    "fizjo-visits": visits.sort(poDacie),
    "fizjo-patients": patients,
    "fizjo-rentals": rentals.sort(poDacie),
    "fizjo-finances": finances.sort(poDacie),
    "fizjo-stock": stock,
    "fizjo-nfz": nfz,
    "fizjo-todos": todos,
    "fizjo-events": events,
    "fizjo-settings": settings,
    "fizjo-budget": budget,
    "fizjo-machines": machines,
    "fizjo-wealth": wealth
  };
}
