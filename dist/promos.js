// Plik wygenerowany z js/promos.js przez build.py - nie edytowac recznie.
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, e) { if ("object" != _typeof(t) || !t) return t; var r; if ("undefined" != typeof Symbol && void 0 !== (r = t[Symbol.toPrimitive])) { var i = r.call(t, e || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === e ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
// ── PROMOCJE BANKOWE (Finanse → 🏦): tylko pilnowanie zadań ──────────────────────────────────────────────────────
// settings.promos = [{id,name,months:{"RRRR-MM":[{id,text,done:"RRRR-MM-DD"|null}]}}]. Bez kwot, nagród i danych logowania.
// Zapis idzie do ustawień aplikacji (szyfrowane, wspólne na urządzeniach).
function Promos(_ref) {
  var settings = _ref.settings,
    setSettings = _ref.setSettings;
  var dk = useContext(DarkCtx);
  var today = todayLocal(),
    curYM = today.slice(0, 7);
  var promos = Array.isArray(settings && settings.promos) ? settings.promos : [];
  var _useState = useState({}),
    _useState2 = _slicedToArray(_useState, 2),
    openP = _useState2[0],
    setOpenP = _useState2[1]; // id promocji → true/false (domyślnie otwarta)
  var _useState3 = useState({}),
    _useState4 = _slicedToArray(_useState3, 2),
    openM = _useState4[0],
    setOpenM = _useState4[1]; // "idPromocji|miesiąc" → true/false (domyślnie: otwarty, jeśli coś zostało do zrobienia)
  var _useState5 = useState(""),
    _useState6 = _slicedToArray(_useState5, 2),
    newName = _useState6[0],
    setNewName = _useState6[1];
  var _useState7 = useState(false),
    _useState8 = _slicedToArray(_useState7, 2),
    adding = _useState8[0],
    setAdding = _useState8[1];
  var _useState9 = useState({}),
    _useState0 = _slicedToArray(_useState9, 2),
    qText = _useState0[0],
    setQText = _useState0[1]; // "idPromocji|miesiąc" → tekst nowego zadania
  var textC = dk ? "#E8F5F5" : "#1C2B3A",
    subC = dk ? "#93A9C4" : "#5E7288",
    borderC = dk ? "#2A3A56" : "#E4EAF3",
    bg = dk ? "#18202F" : "#fff";
  var GREEN = "#3DAA72",
    BLUE = "#3E6FB0";
  var uid = function uid(p) {
    return p + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  };
  var upd = function upd(fn) {
    return setSettings(function (s) {
      return _objectSpread(_objectSpread({}, s), {}, {
        promos: fn(Array.isArray(s && s.promos) ? s.promos : [])
      });
    });
  };
  var updP = function updP(pid, fn) {
    return upd(function (l) {
      return l.map(function (p) {
        return p.id === pid ? fn(p) : p;
      });
    });
  };
  var updM = function updM(pid, ym, fn) {
    return updP(pid, function (p) {
      return _objectSpread(_objectSpread({}, p), {}, {
        months: _objectSpread(_objectSpread({}, p.months || {}), {}, _defineProperty({}, ym, fn((p.months || {})[ym] || [])))
      });
    });
  };
  var monthName = function monthName(m) {
    return new Date(m + "-15").toLocaleDateString("pl-PL", {
      month: "long",
      year: "numeric"
    });
  };
  var addPromo = function addPromo() {
    var n = newName.trim();
    if (!n) return;
    upd(function (l) {
      return [].concat(_toConsumableArray(l), [{
        id: uid("p"),
        name: n,
        months: _defineProperty({}, curYM, [])
      }]);
    });
    setNewName("");
    setAdding(false);
  };
  var renamePromo = function renamePromo(p) {
    var n = window.prompt("Nazwa promocji:", p.name);
    if (n && n.trim()) updP(p.id, function (x) {
      return _objectSpread(_objectSpread({}, x), {}, {
        name: n.trim()
      });
    });
  };
  var delPromo = function delPromo(p) {
    if (window.confirm("Usunąć promocję „" + p.name + "” razem ze wszystkimi miesiącami i zadaniami? Tego nie da się cofnąć.")) upd(function (l) {
      return l.filter(function (x) {
        return x.id !== p.id;
      });
    });
  };
  var addMonth = function addMonth(p) {
    var ks = Object.keys(p.months || {}).sort();
    var next = ks.length ? ymAdd(ks[ks.length - 1], 1) : curYM;
    updP(p.id, function (x) {
      return _objectSpread(_objectSpread({}, x), {}, {
        months: _objectSpread(_objectSpread({}, x.months || {}), {}, _defineProperty({}, next, []))
      });
    });
    setOpenM(function (o) {
      return _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, p.id + "|" + next, true));
    });
  };
  var delMonth = function delMonth(p, ym) {
    if (window.confirm("Usunąć miesiąc " + monthName(ym) + " z promocji „" + p.name + "” razem z zadaniami?")) updP(p.id, function (x) {
      var m = _objectSpread({}, x.months || {});
      delete m[ym];
      return _objectSpread(_objectSpread({}, x), {}, {
        months: m
      });
    });
  };
  var addQuest = function addQuest(p, ym) {
    var k = p.id + "|" + ym,
      t = (qText[k] || "").trim();
    if (!t) return;
    updM(p.id, ym, function (l) {
      return [].concat(_toConsumableArray(l), [{
        id: uid("q"),
        text: t,
        done: null
      }]);
    });
    setQText(function (o) {
      return _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, k, ""));
    });
  };
  // kopiuje zadania miesiąca na kolejny miesiąc (bez odhaczeń); jeśli kolejny miesiąc już ma zadania, dopisuje tylko te, których tam jeszcze nie ma
  var copyNext = function copyNext(p, ym) {
    var src = (p.months || {})[ym] || [],
      next = ymAdd(ym, 1),
      have = (p.months || {})[next] || [];
    var add = src.filter(function (q) {
      return !have.some(function (h) {
        return h.text === q.text;
      });
    });
    if (!add.length) return;
    if (have.length && !window.confirm("W miesiącu " + monthName(next) + " są już zadania. Dopisać brakujące (" + add.length + ")?")) return;
    updM(p.id, next, function (l) {
      return [].concat(_toConsumableArray(l), _toConsumableArray(add.map(function (q) {
        return {
          id: uid("q"),
          text: q.text,
          done: null
        };
      })));
    });
    setOpenM(function (o) {
      return _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, p.id + "|" + next, true));
    });
  };
  var toggleQ = function toggleQ(p, ym, qid) {
    return updM(p.id, ym, function (l) {
      return l.map(function (q) {
        return q.id === qid ? _objectSpread(_objectSpread({}, q), {}, {
          done: q.done ? null : today
        }) : q;
      });
    });
  };
  var editQ = function editQ(p, ym, q) {
    var t = window.prompt("Treść zadania:", q.text);
    if (t && t.trim()) updM(p.id, ym, function (l) {
      return l.map(function (x) {
        return x.id === q.id ? _objectSpread(_objectSpread({}, x), {}, {
          text: t.trim()
        }) : x;
      });
    });
  };
  var delQ = function delQ(p, ym, qid) {
    return updM(p.id, ym, function (l) {
      return l.filter(function (q) {
        return q.id !== qid;
      });
    });
  };
  var cnt = function cnt(l) {
    return {
      n: l.filter(function (q) {
        return q.done;
      }).length,
      total: l.length
    };
  };
  var inp = {
    width: "100%",
    padding: "9px 11px",
    border: "1.5px solid " + borderC,
    borderRadius: 10,
    fontSize: 14,
    outline: "none",
    background: dk ? "#111826" : "#FAFCFD",
    color: textC,
    fontFamily: "inherit",
    boxSizing: "border-box"
  };
  var small = {
    flexShrink: 0,
    width: 30,
    height: 30,
    border: "none",
    borderRadius: 8,
    background: dk ? "#1E2F4A" : "#F0F4FA",
    color: subC,
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "inherit"
  };
  var btn = function btn(on) {
    return {
      flexShrink: 0,
      padding: "0 16px",
      border: "none",
      borderRadius: 10,
      background: on ? BLUE : dk ? "#22304B" : "#D9E2F0",
      color: "#fff",
      fontWeight: 700,
      fontSize: 14,
      cursor: on ? "pointer" : "default",
      fontFamily: "inherit"
    };
  };
  return /*#__PURE__*/React.createElement("div", null, promos.length === 0 && !adding && /*#__PURE__*/React.createElement("div", {
    style: {
      background: bg,
      border: "1px solid " + borderC,
      borderRadius: 16,
      padding: "22px 16px",
      textAlign: "center",
      fontSize: 14,
      color: subC,
      marginBottom: 12
    }
  }, "Nie ma jeszcze \u017Cadnej promocji. Dodaj pierwsz\u0105 poni\u017Cej."), promos.map(function (p) {
    var months = Object.keys(p.months || {}).sort().reverse();
    var all = months.reduce(function (a, m) {
      var c = cnt(p.months[m]);
      return {
        n: a.n + c.n,
        total: a.total + c.total
      };
    }, {
      n: 0,
      total: 0
    });
    var pOpen = openP[p.id] !== false;
    var pDone = all.total > 0 && all.n === all.total;
    return /*#__PURE__*/React.createElement("div", {
      key: p.id,
      style: {
        background: bg,
        border: "1px solid " + borderC,
        borderRadius: 16,
        padding: "12px 14px",
        marginBottom: 12
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return setOpenP(function (o) {
          return _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, p.id, !pOpen));
        });
      },
      "aria-expanded": pOpen,
      style: {
        flex: 1,
        minWidth: 0,
        display: "flex",
        alignItems: "center",
        gap: 8,
        border: "none",
        background: "transparent",
        cursor: "pointer",
        fontFamily: "inherit",
        textAlign: "left",
        padding: "4px 0"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: subC,
        fontSize: 13
      }
    }, pOpen ? "▾" : "▸"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: "'Syne',sans-serif",
        fontWeight: 800,
        fontSize: 16,
        color: pDone ? GREEN : textC,
        overflowWrap: "anywhere"
      }
    }, p.name)), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        fontWeight: 700,
        color: pDone ? GREEN : subC,
        flexShrink: 0
      }
    }, pDone ? "✓ " : "", all.n, "/", all.total), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return renamePromo(p);
      },
      "aria-label": "Zmie\u0144 nazw\u0119 promocji",
      style: small
    }, "\u270F\uFE0F"), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return delPromo(p);
      },
      "aria-label": "Usu\u0144 promocj\u0119",
      style: _objectSpread(_objectSpread({}, small), {}, {
        color: "#E05C5C"
      })
    }, "\uD83D\uDDD1")), /*#__PURE__*/React.createElement("div", {
      style: {
        height: 6,
        borderRadius: 3,
        background: dk ? "#22304B" : "#EAEFF6",
        margin: "6px 0 4px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        height: "100%",
        width: (all.total ? all.n / all.total * 100 : 0) + "%",
        background: pDone ? GREEN : BLUE,
        borderRadius: 3,
        transition: "width .25s"
      }
    })), pOpen && /*#__PURE__*/React.createElement(React.Fragment, null, months.length === 0 && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        color: subC,
        padding: "10px 0"
      }
    }, "Brak miesi\u0119cy. Dodaj pierwszy poni\u017Cej."), months.map(function (ym) {
      var list = p.months[ym] || [],
        c = cnt(list),
        mDone = c.total > 0 && c.n === c.total,
        k = p.id + "|" + ym;
      var mOpen = openM[k] !== undefined ? openM[k] : !mDone;
      return /*#__PURE__*/React.createElement("div", {
        key: ym,
        style: {
          borderTop: "1px solid " + borderC,
          marginTop: 8,
          paddingTop: 8
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          alignItems: "center",
          gap: 8
        }
      }, /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          return setOpenM(function (o) {
            return _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, k, !mOpen));
          });
        },
        "aria-expanded": mOpen,
        style: {
          flex: 1,
          minWidth: 0,
          display: "flex",
          alignItems: "center",
          gap: 8,
          border: "none",
          background: "transparent",
          cursor: "pointer",
          fontFamily: "inherit",
          textAlign: "left",
          padding: "4px 0"
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          color: subC,
          fontSize: 12
        }
      }, mOpen ? "▾" : "▸"), /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 14,
          fontWeight: 700,
          color: mDone ? GREEN : textC,
          textTransform: "capitalize"
        }
      }, monthName(ym)), ym === curYM && /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 11,
          fontWeight: 700,
          color: BLUE,
          background: dk ? "#1E2F4A" : "#E1E9F5",
          borderRadius: 6,
          padding: "1px 6px"
        }
      }, "teraz")), /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 13,
          fontWeight: 600,
          color: mDone ? GREEN : subC,
          flexShrink: 0
        }
      }, mDone ? "✓ " : "", c.n, "/", c.total), /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          return delMonth(p, ym);
        },
        "aria-label": "Usu\u0144 miesi\u0105c",
        style: _objectSpread(_objectSpread({}, small), {}, {
          width: 26,
          height: 26,
          fontSize: 12,
          color: "#E05C5C"
        })
      }, "\u2715")), mOpen && /*#__PURE__*/React.createElement("div", null, list.length === 0 && /*#__PURE__*/React.createElement("div", {
        style: {
          fontSize: 13,
          color: subC,
          padding: "8px 0 4px"
        }
      }, "Brak zada\u0144 w tym miesi\u0105cu."), list.map(function (q, i) {
        return /*#__PURE__*/React.createElement("div", {
          key: q.id,
          style: {
            display: "flex",
            alignItems: "flex-start",
            gap: 6,
            borderTop: i ? "1px solid " + borderC : "none"
          }
        }, /*#__PURE__*/React.createElement("button", {
          onClick: function onClick() {
            return toggleQ(p, ym, q.id);
          },
          role: "checkbox",
          "aria-checked": !!q.done,
          style: {
            flex: 1,
            minWidth: 0,
            display: "flex",
            alignItems: "flex-start",
            gap: 12,
            textAlign: "left",
            padding: "10px 0",
            border: "none",
            background: "transparent",
            cursor: "pointer",
            fontFamily: "inherit"
          }
        }, /*#__PURE__*/React.createElement("span", {
          style: {
            flexShrink: 0,
            width: 24,
            height: 24,
            borderRadius: 7,
            border: "2px solid " + (q.done ? GREEN : dk ? "#4A5E7C" : "#B9C7DA"),
            background: q.done ? GREEN : "transparent",
            color: "#fff",
            fontSize: 14,
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 1
          }
        }, q.done ? "✓" : ""), /*#__PURE__*/React.createElement("span", {
          style: {
            flex: 1,
            minWidth: 0
          }
        }, /*#__PURE__*/React.createElement("span", {
          style: {
            display: "block",
            fontSize: 14.5,
            lineHeight: 1.4,
            color: q.done ? subC : textC,
            textDecoration: q.done ? "line-through" : "none",
            overflowWrap: "anywhere"
          }
        }, q.text), q.done && /*#__PURE__*/React.createElement("span", {
          style: {
            display: "block",
            fontSize: 11,
            color: subC,
            marginTop: 2
          }
        }, "zrobione ", cpmDate(q.done)))), /*#__PURE__*/React.createElement("button", {
          onClick: function onClick() {
            return editQ(p, ym, q);
          },
          "aria-label": "Edytuj zadanie",
          style: _objectSpread(_objectSpread({}, small), {}, {
            width: 26,
            height: 26,
            marginTop: 8,
            fontSize: 12
          })
        }, "\u270F\uFE0F"), /*#__PURE__*/React.createElement("button", {
          onClick: function onClick() {
            return delQ(p, ym, q.id);
          },
          "aria-label": "Usu\u0144 zadanie",
          style: _objectSpread(_objectSpread({}, small), {}, {
            width: 26,
            height: 26,
            marginTop: 8,
            fontSize: 12,
            color: "#E05C5C"
          })
        }, "\u2715"));
      }), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          gap: 8,
          marginTop: 6
        }
      }, /*#__PURE__*/React.createElement("input", {
        value: qText[k] || "",
        onChange: function onChange(e) {
          return setQText(function (o) {
            return _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, k, e.target.value));
          });
        },
        onKeyDown: function onKeyDown(e) {
          if (e.key === "Enter") addQuest(p, ym);
        },
        placeholder: "+ Nowe zadanie\u2026",
        style: inp,
        "aria-label": "Nowe zadanie"
      }), /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          return addQuest(p, ym);
        },
        disabled: !(qText[k] || "").trim(),
        style: btn(!!(qText[k] || "").trim())
      }, "Dodaj")), list.length > 0 && /*#__PURE__*/React.createElement("div", {
        style: {
          marginTop: 8
        }
      }, /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          return copyNext(p, ym);
        },
        style: {
          background: "transparent",
          border: "none",
          color: BLUE,
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
          padding: "4px 0",
          fontFamily: "inherit"
        }
      }, "\uD83D\uDCCB Skopiuj zadania na ", monthName(ymAdd(ym, 1))))));
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 10
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return addMonth(p);
      },
      style: {
        background: "transparent",
        border: "1.5px dashed " + borderC,
        borderRadius: 10,
        color: subC,
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        padding: "8px 14px",
        fontFamily: "inherit"
      }
    }, "+ Miesi\u0105c"))));
  }), adding ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("input", {
    autoFocus: true,
    value: newName,
    onChange: function onChange(e) {
      return setNewName(e.target.value);
    },
    onKeyDown: function onKeyDown(e) {
      if (e.key === "Enter") addPromo();
      if (e.key === "Escape") {
        setAdding(false);
        setNewName("");
      }
    },
    placeholder: "Nazwa promocji (np. bank + nazwa)\u2026",
    style: inp,
    "aria-label": "Nazwa nowej promocji"
  }), /*#__PURE__*/React.createElement("button", {
    onClick: addPromo,
    disabled: !newName.trim(),
    style: btn(!!newName.trim())
  }, "Dodaj"), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      setAdding(false);
      setNewName("");
    },
    style: _objectSpread(_objectSpread({}, small), {}, {
      width: 38,
      height: "auto"
    }),
    "aria-label": "Anuluj"
  }, "\u2715")) : /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setAdding(true);
    },
    style: {
      width: "100%",
      padding: "12px",
      border: "none",
      borderRadius: 12,
      background: BLUE,
      color: "#fff",
      fontWeight: 700,
      fontSize: 14,
      cursor: "pointer",
      fontFamily: "inherit"
    }
  }, "+ Promocja"));
}
