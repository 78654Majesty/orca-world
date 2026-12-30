var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/react/cjs/react.production.min.js
var require_react_production_min = __commonJS({
  "node_modules/react/cjs/react.production.min.js"(exports) {
    "use strict";
    /**
     * @license React
     * react.production.min.js
     *
     * Copyright (c) Facebook, Inc. and its affiliates.
     *
     * This source code is licensed under the MIT license found in the
     * LICENSE file in the root directory of this source tree.
     */
    var l = Symbol.for("react.element");
    var n = Symbol.for("react.portal");
    var p = Symbol.for("react.fragment");
    var q = Symbol.for("react.strict_mode");
    var r = Symbol.for("react.profiler");
    var t = Symbol.for("react.provider");
    var u = Symbol.for("react.context");
    var v = Symbol.for("react.forward_ref");
    var w = Symbol.for("react.suspense");
    var x = Symbol.for("react.memo");
    var y = Symbol.for("react.lazy");
    var z = Symbol.iterator;
    function A(a) {
      if (null === a || "object" !== typeof a) return null;
      a = z && a[z] || a["@@iterator"];
      return "function" === typeof a ? a : null;
    }
    var B = { isMounted: function() {
      return false;
    }, enqueueForceUpdate: function() {
    }, enqueueReplaceState: function() {
    }, enqueueSetState: function() {
    } };
    var C = Object.assign;
    var D = {};
    function E(a, b, e) {
      this.props = a;
      this.context = b;
      this.refs = D;
      this.updater = e || B;
    }
    E.prototype.isReactComponent = {};
    E.prototype.setState = function(a, b) {
      if ("object" !== typeof a && "function" !== typeof a && null != a) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
      this.updater.enqueueSetState(this, a, b, "setState");
    };
    E.prototype.forceUpdate = function(a) {
      this.updater.enqueueForceUpdate(this, a, "forceUpdate");
    };
    function F() {
    }
    F.prototype = E.prototype;
    function G(a, b, e) {
      this.props = a;
      this.context = b;
      this.refs = D;
      this.updater = e || B;
    }
    var H = G.prototype = new F();
    H.constructor = G;
    C(H, E.prototype);
    H.isPureReactComponent = true;
    var I = Array.isArray;
    var J = Object.prototype.hasOwnProperty;
    var K = { current: null };
    var L = { key: true, ref: true, __self: true, __source: true };
    function M(a, b, e) {
      var d, c = {}, k = null, h = null;
      if (null != b) for (d in void 0 !== b.ref && (h = b.ref), void 0 !== b.key && (k = "" + b.key), b) J.call(b, d) && !L.hasOwnProperty(d) && (c[d] = b[d]);
      var g = arguments.length - 2;
      if (1 === g) c.children = e;
      else if (1 < g) {
        for (var f = Array(g), m = 0; m < g; m++) f[m] = arguments[m + 2];
        c.children = f;
      }
      if (a && a.defaultProps) for (d in g = a.defaultProps, g) void 0 === c[d] && (c[d] = g[d]);
      return { $$typeof: l, type: a, key: k, ref: h, props: c, _owner: K.current };
    }
    function N(a, b) {
      return { $$typeof: l, type: a.type, key: b, ref: a.ref, props: a.props, _owner: a._owner };
    }
    function O(a) {
      return "object" === typeof a && null !== a && a.$$typeof === l;
    }
    function escape(a) {
      var b = { "=": "=0", ":": "=2" };
      return "$" + a.replace(/[=:]/g, function(a2) {
        return b[a2];
      });
    }
    var P = /\/+/g;
    function Q(a, b) {
      return "object" === typeof a && null !== a && null != a.key ? escape("" + a.key) : b.toString(36);
    }
    function R(a, b, e, d, c) {
      var k = typeof a;
      if ("undefined" === k || "boolean" === k) a = null;
      var h = false;
      if (null === a) h = true;
      else switch (k) {
        case "string":
        case "number":
          h = true;
          break;
        case "object":
          switch (a.$$typeof) {
            case l:
            case n:
              h = true;
          }
      }
      if (h) return h = a, c = c(h), a = "" === d ? "." + Q(h, 0) : d, I(c) ? (e = "", null != a && (e = a.replace(P, "$&/") + "/"), R(c, b, e, "", function(a2) {
        return a2;
      })) : null != c && (O(c) && (c = N(c, e + (!c.key || h && h.key === c.key ? "" : ("" + c.key).replace(P, "$&/") + "/") + a)), b.push(c)), 1;
      h = 0;
      d = "" === d ? "." : d + ":";
      if (I(a)) for (var g = 0; g < a.length; g++) {
        k = a[g];
        var f = d + Q(k, g);
        h += R(k, b, e, f, c);
      }
      else if (f = A(a), "function" === typeof f) for (a = f.call(a), g = 0; !(k = a.next()).done; ) k = k.value, f = d + Q(k, g++), h += R(k, b, e, f, c);
      else if ("object" === k) throw b = String(a), Error("Objects are not valid as a React child (found: " + ("[object Object]" === b ? "object with keys {" + Object.keys(a).join(", ") + "}" : b) + "). If you meant to render a collection of children, use an array instead.");
      return h;
    }
    function S(a, b, e) {
      if (null == a) return a;
      var d = [], c = 0;
      R(a, d, "", "", function(a2) {
        return b.call(e, a2, c++);
      });
      return d;
    }
    function T(a) {
      if (-1 === a._status) {
        var b = a._result;
        b = b();
        b.then(function(b2) {
          if (0 === a._status || -1 === a._status) a._status = 1, a._result = b2;
        }, function(b2) {
          if (0 === a._status || -1 === a._status) a._status = 2, a._result = b2;
        });
        -1 === a._status && (a._status = 0, a._result = b);
      }
      if (1 === a._status) return a._result.default;
      throw a._result;
    }
    var U = { current: null };
    var V = { transition: null };
    var W = { ReactCurrentDispatcher: U, ReactCurrentBatchConfig: V, ReactCurrentOwner: K };
    function X() {
      throw Error("act(...) is not supported in production builds of React.");
    }
    exports.Children = { map: S, forEach: function(a, b, e) {
      S(a, function() {
        b.apply(this, arguments);
      }, e);
    }, count: function(a) {
      var b = 0;
      S(a, function() {
        b++;
      });
      return b;
    }, toArray: function(a) {
      return S(a, function(a2) {
        return a2;
      }) || [];
    }, only: function(a) {
      if (!O(a)) throw Error("React.Children.only expected to receive a single React element child.");
      return a;
    } };
    exports.Component = E;
    exports.Fragment = p;
    exports.Profiler = r;
    exports.PureComponent = G;
    exports.StrictMode = q;
    exports.Suspense = w;
    exports.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = W;
    exports.act = X;
    exports.cloneElement = function(a, b, e) {
      if (null === a || void 0 === a) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + a + ".");
      var d = C({}, a.props), c = a.key, k = a.ref, h = a._owner;
      if (null != b) {
        void 0 !== b.ref && (k = b.ref, h = K.current);
        void 0 !== b.key && (c = "" + b.key);
        if (a.type && a.type.defaultProps) var g = a.type.defaultProps;
        for (f in b) J.call(b, f) && !L.hasOwnProperty(f) && (d[f] = void 0 === b[f] && void 0 !== g ? g[f] : b[f]);
      }
      var f = arguments.length - 2;
      if (1 === f) d.children = e;
      else if (1 < f) {
        g = Array(f);
        for (var m = 0; m < f; m++) g[m] = arguments[m + 2];
        d.children = g;
      }
      return { $$typeof: l, type: a.type, key: c, ref: k, props: d, _owner: h };
    };
    exports.createContext = function(a) {
      a = { $$typeof: u, _currentValue: a, _currentValue2: a, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null };
      a.Provider = { $$typeof: t, _context: a };
      return a.Consumer = a;
    };
    exports.createElement = M;
    exports.createFactory = function(a) {
      var b = M.bind(null, a);
      b.type = a;
      return b;
    };
    exports.createRef = function() {
      return { current: null };
    };
    exports.forwardRef = function(a) {
      return { $$typeof: v, render: a };
    };
    exports.isValidElement = O;
    exports.lazy = function(a) {
      return { $$typeof: y, _payload: { _status: -1, _result: a }, _init: T };
    };
    exports.memo = function(a, b) {
      return { $$typeof: x, type: a, compare: void 0 === b ? null : b };
    };
    exports.startTransition = function(a) {
      var b = V.transition;
      V.transition = {};
      try {
        a();
      } finally {
        V.transition = b;
      }
    };
    exports.unstable_act = X;
    exports.useCallback = function(a, b) {
      return U.current.useCallback(a, b);
    };
    exports.useContext = function(a) {
      return U.current.useContext(a);
    };
    exports.useDebugValue = function() {
    };
    exports.useDeferredValue = function(a) {
      return U.current.useDeferredValue(a);
    };
    exports.useEffect = function(a, b) {
      return U.current.useEffect(a, b);
    };
    exports.useId = function() {
      return U.current.useId();
    };
    exports.useImperativeHandle = function(a, b, e) {
      return U.current.useImperativeHandle(a, b, e);
    };
    exports.useInsertionEffect = function(a, b) {
      return U.current.useInsertionEffect(a, b);
    };
    exports.useLayoutEffect = function(a, b) {
      return U.current.useLayoutEffect(a, b);
    };
    exports.useMemo = function(a, b) {
      return U.current.useMemo(a, b);
    };
    exports.useReducer = function(a, b, e) {
      return U.current.useReducer(a, b, e);
    };
    exports.useRef = function(a) {
      return U.current.useRef(a);
    };
    exports.useState = function(a) {
      return U.current.useState(a);
    };
    exports.useSyncExternalStore = function(a, b, e) {
      return U.current.useSyncExternalStore(a, b, e);
    };
    exports.useTransition = function() {
      return U.current.useTransition();
    };
    exports.version = "18.3.1";
  }
});

// node_modules/react/index.js
var require_react = __commonJS({
  "node_modules/react/index.js"(exports, module) {
    "use strict";
    if (true) {
      module.exports = require_react_production_min();
    } else {
      module.exports = null;
    }
  }
});

// node_modules/scheduler/cjs/scheduler.production.min.js
var require_scheduler_production_min = __commonJS({
  "node_modules/scheduler/cjs/scheduler.production.min.js"(exports) {
    "use strict";
    /**
     * @license React
     * scheduler.production.min.js
     *
     * Copyright (c) Facebook, Inc. and its affiliates.
     *
     * This source code is licensed under the MIT license found in the
     * LICENSE file in the root directory of this source tree.
     */
    function f(a, b) {
      var c = a.length;
      a.push(b);
      a: for (; 0 < c; ) {
        var d = c - 1 >>> 1, e = a[d];
        if (0 < g(e, b)) a[d] = b, a[c] = e, c = d;
        else break a;
      }
    }
    function h(a) {
      return 0 === a.length ? null : a[0];
    }
    function k(a) {
      if (0 === a.length) return null;
      var b = a[0], c = a.pop();
      if (c !== b) {
        a[0] = c;
        a: for (var d = 0, e = a.length, w = e >>> 1; d < w; ) {
          var m = 2 * (d + 1) - 1, C = a[m], n = m + 1, x = a[n];
          if (0 > g(C, c)) n < e && 0 > g(x, C) ? (a[d] = x, a[n] = c, d = n) : (a[d] = C, a[m] = c, d = m);
          else if (n < e && 0 > g(x, c)) a[d] = x, a[n] = c, d = n;
          else break a;
        }
      }
      return b;
    }
    function g(a, b) {
      var c = a.sortIndex - b.sortIndex;
      return 0 !== c ? c : a.id - b.id;
    }
    if ("object" === typeof performance && "function" === typeof performance.now) {
      l = performance;
      exports.unstable_now = function() {
        return l.now();
      };
    } else {
      p = Date, q = p.now();
      exports.unstable_now = function() {
        return p.now() - q;
      };
    }
    var l;
    var p;
    var q;
    var r = [];
    var t = [];
    var u = 1;
    var v = null;
    var y = 3;
    var z = false;
    var A = false;
    var B = false;
    var D = "function" === typeof setTimeout ? setTimeout : null;
    var E = "function" === typeof clearTimeout ? clearTimeout : null;
    var F = "undefined" !== typeof setImmediate ? setImmediate : null;
    "undefined" !== typeof navigator && void 0 !== navigator.scheduling && void 0 !== navigator.scheduling.isInputPending && navigator.scheduling.isInputPending.bind(navigator.scheduling);
    function G(a) {
      for (var b = h(t); null !== b; ) {
        if (null === b.callback) k(t);
        else if (b.startTime <= a) k(t), b.sortIndex = b.expirationTime, f(r, b);
        else break;
        b = h(t);
      }
    }
    function H(a) {
      B = false;
      G(a);
      if (!A) if (null !== h(r)) A = true, I(J);
      else {
        var b = h(t);
        null !== b && K(H, b.startTime - a);
      }
    }
    function J(a, b) {
      A = false;
      B && (B = false, E(L), L = -1);
      z = true;
      var c = y;
      try {
        G(b);
        for (v = h(r); null !== v && (!(v.expirationTime > b) || a && !M()); ) {
          var d = v.callback;
          if ("function" === typeof d) {
            v.callback = null;
            y = v.priorityLevel;
            var e = d(v.expirationTime <= b);
            b = exports.unstable_now();
            "function" === typeof e ? v.callback = e : v === h(r) && k(r);
            G(b);
          } else k(r);
          v = h(r);
        }
        if (null !== v) var w = true;
        else {
          var m = h(t);
          null !== m && K(H, m.startTime - b);
          w = false;
        }
        return w;
      } finally {
        v = null, y = c, z = false;
      }
    }
    var N = false;
    var O = null;
    var L = -1;
    var P = 5;
    var Q = -1;
    function M() {
      return exports.unstable_now() - Q < P ? false : true;
    }
    function R() {
      if (null !== O) {
        var a = exports.unstable_now();
        Q = a;
        var b = true;
        try {
          b = O(true, a);
        } finally {
          b ? S() : (N = false, O = null);
        }
      } else N = false;
    }
    var S;
    if ("function" === typeof F) S = function() {
      F(R);
    };
    else if ("undefined" !== typeof MessageChannel) {
      T = new MessageChannel(), U = T.port2;
      T.port1.onmessage = R;
      S = function() {
        U.postMessage(null);
      };
    } else S = function() {
      D(R, 0);
    };
    var T;
    var U;
    function I(a) {
      O = a;
      N || (N = true, S());
    }
    function K(a, b) {
      L = D(function() {
        a(exports.unstable_now());
      }, b);
    }
    exports.unstable_IdlePriority = 5;
    exports.unstable_ImmediatePriority = 1;
    exports.unstable_LowPriority = 4;
    exports.unstable_NormalPriority = 3;
    exports.unstable_Profiling = null;
    exports.unstable_UserBlockingPriority = 2;
    exports.unstable_cancelCallback = function(a) {
      a.callback = null;
    };
    exports.unstable_continueExecution = function() {
      A || z || (A = true, I(J));
    };
    exports.unstable_forceFrameRate = function(a) {
      0 > a || 125 < a ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : P = 0 < a ? Math.floor(1e3 / a) : 5;
    };
    exports.unstable_getCurrentPriorityLevel = function() {
      return y;
    };
    exports.unstable_getFirstCallbackNode = function() {
      return h(r);
    };
    exports.unstable_next = function(a) {
      switch (y) {
        case 1:
        case 2:
        case 3:
          var b = 3;
          break;
        default:
          b = y;
      }
      var c = y;
      y = b;
      try {
        return a();
      } finally {
        y = c;
      }
    };
    exports.unstable_pauseExecution = function() {
    };
    exports.unstable_requestPaint = function() {
    };
    exports.unstable_runWithPriority = function(a, b) {
      switch (a) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          a = 3;
      }
      var c = y;
      y = a;
      try {
        return b();
      } finally {
        y = c;
      }
    };
    exports.unstable_scheduleCallback = function(a, b, c) {
      var d = exports.unstable_now();
      "object" === typeof c && null !== c ? (c = c.delay, c = "number" === typeof c && 0 < c ? d + c : d) : c = d;
      switch (a) {
        case 1:
          var e = -1;
          break;
        case 2:
          e = 250;
          break;
        case 5:
          e = 1073741823;
          break;
        case 4:
          e = 1e4;
          break;
        default:
          e = 5e3;
      }
      e = c + e;
      a = { id: u++, callback: b, priorityLevel: a, startTime: c, expirationTime: e, sortIndex: -1 };
      c > d ? (a.sortIndex = c, f(t, a), null === h(r) && a === h(t) && (B ? (E(L), L = -1) : B = true, K(H, c - d))) : (a.sortIndex = e, f(r, a), A || z || (A = true, I(J)));
      return a;
    };
    exports.unstable_shouldYield = M;
    exports.unstable_wrapCallback = function(a) {
      var b = y;
      return function() {
        var c = y;
        y = b;
        try {
          return a.apply(this, arguments);
        } finally {
          y = c;
        }
      };
    };
  }
});

// node_modules/scheduler/index.js
var require_scheduler = __commonJS({
  "node_modules/scheduler/index.js"(exports, module) {
    "use strict";
    if (true) {
      module.exports = require_scheduler_production_min();
    } else {
      module.exports = null;
    }
  }
});

// node_modules/react-dom/cjs/react-dom.production.min.js
var require_react_dom_production_min = __commonJS({
  "node_modules/react-dom/cjs/react-dom.production.min.js"(exports) {
    "use strict";
    /**
     * @license React
     * react-dom.production.min.js
     *
     * Copyright (c) Facebook, Inc. and its affiliates.
     *
     * This source code is licensed under the MIT license found in the
     * LICENSE file in the root directory of this source tree.
     */
    var aa = require_react();
    var ca = require_scheduler();
    function p(a) {
      for (var b = "https://reactjs.org/docs/error-decoder.html?invariant=" + a, c = 1; c < arguments.length; c++) b += "&args[]=" + encodeURIComponent(arguments[c]);
      return "Minified React error #" + a + "; visit " + b + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    var da = /* @__PURE__ */ new Set();
    var ea = {};
    function fa(a, b) {
      ha(a, b);
      ha(a + "Capture", b);
    }
    function ha(a, b) {
      ea[a] = b;
      for (a = 0; a < b.length; a++) da.add(b[a]);
    }
    var ia = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement);
    var ja = Object.prototype.hasOwnProperty;
    var ka = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/;
    var la = {};
    var ma = {};
    function oa(a) {
      if (ja.call(ma, a)) return true;
      if (ja.call(la, a)) return false;
      if (ka.test(a)) return ma[a] = true;
      la[a] = true;
      return false;
    }
    function pa(a, b, c, d) {
      if (null !== c && 0 === c.type) return false;
      switch (typeof b) {
        case "function":
        case "symbol":
          return true;
        case "boolean":
          if (d) return false;
          if (null !== c) return !c.acceptsBooleans;
          a = a.toLowerCase().slice(0, 5);
          return "data-" !== a && "aria-" !== a;
        default:
          return false;
      }
    }
    function qa(a, b, c, d) {
      if (null === b || "undefined" === typeof b || pa(a, b, c, d)) return true;
      if (d) return false;
      if (null !== c) switch (c.type) {
        case 3:
          return !b;
        case 4:
          return false === b;
        case 5:
          return isNaN(b);
        case 6:
          return isNaN(b) || 1 > b;
      }
      return false;
    }
    function v(a, b, c, d, e, f, g) {
      this.acceptsBooleans = 2 === b || 3 === b || 4 === b;
      this.attributeName = d;
      this.attributeNamespace = e;
      this.mustUseProperty = c;
      this.propertyName = a;
      this.type = b;
      this.sanitizeURL = f;
      this.removeEmptyString = g;
    }
    var z = {};
    "children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(a) {
      z[a] = new v(a, 0, false, a, null, false, false);
    });
    [["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(a) {
      var b = a[0];
      z[b] = new v(b, 1, false, a[1], null, false, false);
    });
    ["contentEditable", "draggable", "spellCheck", "value"].forEach(function(a) {
      z[a] = new v(a, 2, false, a.toLowerCase(), null, false, false);
    });
    ["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(a) {
      z[a] = new v(a, 2, false, a, null, false, false);
    });
    "allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(a) {
      z[a] = new v(a, 3, false, a.toLowerCase(), null, false, false);
    });
    ["checked", "multiple", "muted", "selected"].forEach(function(a) {
      z[a] = new v(a, 3, true, a, null, false, false);
    });
    ["capture", "download"].forEach(function(a) {
      z[a] = new v(a, 4, false, a, null, false, false);
    });
    ["cols", "rows", "size", "span"].forEach(function(a) {
      z[a] = new v(a, 6, false, a, null, false, false);
    });
    ["rowSpan", "start"].forEach(function(a) {
      z[a] = new v(a, 5, false, a.toLowerCase(), null, false, false);
    });
    var ra = /[\-:]([a-z])/g;
    function sa(a) {
      return a[1].toUpperCase();
    }
    "accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(a) {
      var b = a.replace(
        ra,
        sa
      );
      z[b] = new v(b, 1, false, a, null, false, false);
    });
    "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(a) {
      var b = a.replace(ra, sa);
      z[b] = new v(b, 1, false, a, "http://www.w3.org/1999/xlink", false, false);
    });
    ["xml:base", "xml:lang", "xml:space"].forEach(function(a) {
      var b = a.replace(ra, sa);
      z[b] = new v(b, 1, false, a, "http://www.w3.org/XML/1998/namespace", false, false);
    });
    ["tabIndex", "crossOrigin"].forEach(function(a) {
      z[a] = new v(a, 1, false, a.toLowerCase(), null, false, false);
    });
    z.xlinkHref = new v("xlinkHref", 1, false, "xlink:href", "http://www.w3.org/1999/xlink", true, false);
    ["src", "href", "action", "formAction"].forEach(function(a) {
      z[a] = new v(a, 1, false, a.toLowerCase(), null, true, true);
    });
    function ta(a, b, c, d) {
      var e = z.hasOwnProperty(b) ? z[b] : null;
      if (null !== e ? 0 !== e.type : d || !(2 < b.length) || "o" !== b[0] && "O" !== b[0] || "n" !== b[1] && "N" !== b[1]) qa(b, c, e, d) && (c = null), d || null === e ? oa(b) && (null === c ? a.removeAttribute(b) : a.setAttribute(b, "" + c)) : e.mustUseProperty ? a[e.propertyName] = null === c ? 3 === e.type ? false : "" : c : (b = e.attributeName, d = e.attributeNamespace, null === c ? a.removeAttribute(b) : (e = e.type, c = 3 === e || 4 === e && true === c ? "" : "" + c, d ? a.setAttributeNS(d, b, c) : a.setAttribute(b, c)));
    }
    var ua = aa.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
    var va = Symbol.for("react.element");
    var wa = Symbol.for("react.portal");
    var ya = Symbol.for("react.fragment");
    var za = Symbol.for("react.strict_mode");
    var Aa = Symbol.for("react.profiler");
    var Ba = Symbol.for("react.provider");
    var Ca = Symbol.for("react.context");
    var Da = Symbol.for("react.forward_ref");
    var Ea = Symbol.for("react.suspense");
    var Fa = Symbol.for("react.suspense_list");
    var Ga = Symbol.for("react.memo");
    var Ha = Symbol.for("react.lazy");
    Symbol.for("react.scope");
    Symbol.for("react.debug_trace_mode");
    var Ia = Symbol.for("react.offscreen");
    Symbol.for("react.legacy_hidden");
    Symbol.for("react.cache");
    Symbol.for("react.tracing_marker");
    var Ja = Symbol.iterator;
    function Ka(a) {
      if (null === a || "object" !== typeof a) return null;
      a = Ja && a[Ja] || a["@@iterator"];
      return "function" === typeof a ? a : null;
    }
    var A = Object.assign;
    var La;
    function Ma(a) {
      if (void 0 === La) try {
        throw Error();
      } catch (c) {
        var b = c.stack.trim().match(/\n( *(at )?)/);
        La = b && b[1] || "";
      }
      return "\n" + La + a;
    }
    var Na = false;
    function Oa(a, b) {
      if (!a || Na) return "";
      Na = true;
      var c = Error.prepareStackTrace;
      Error.prepareStackTrace = void 0;
      try {
        if (b) if (b = function() {
          throw Error();
        }, Object.defineProperty(b.prototype, "props", { set: function() {
          throw Error();
        } }), "object" === typeof Reflect && Reflect.construct) {
          try {
            Reflect.construct(b, []);
          } catch (l) {
            var d = l;
          }
          Reflect.construct(a, [], b);
        } else {
          try {
            b.call();
          } catch (l) {
            d = l;
          }
          a.call(b.prototype);
        }
        else {
          try {
            throw Error();
          } catch (l) {
            d = l;
          }
          a();
        }
      } catch (l) {
        if (l && d && "string" === typeof l.stack) {
          for (var e = l.stack.split("\n"), f = d.stack.split("\n"), g = e.length - 1, h = f.length - 1; 1 <= g && 0 <= h && e[g] !== f[h]; ) h--;
          for (; 1 <= g && 0 <= h; g--, h--) if (e[g] !== f[h]) {
            if (1 !== g || 1 !== h) {
              do
                if (g--, h--, 0 > h || e[g] !== f[h]) {
                  var k = "\n" + e[g].replace(" at new ", " at ");
                  a.displayName && k.includes("<anonymous>") && (k = k.replace("<anonymous>", a.displayName));
                  return k;
                }
              while (1 <= g && 0 <= h);
            }
            break;
          }
        }
      } finally {
        Na = false, Error.prepareStackTrace = c;
      }
      return (a = a ? a.displayName || a.name : "") ? Ma(a) : "";
    }
    function Pa(a) {
      switch (a.tag) {
        case 5:
          return Ma(a.type);
        case 16:
          return Ma("Lazy");
        case 13:
          return Ma("Suspense");
        case 19:
          return Ma("SuspenseList");
        case 0:
        case 2:
        case 15:
          return a = Oa(a.type, false), a;
        case 11:
          return a = Oa(a.type.render, false), a;
        case 1:
          return a = Oa(a.type, true), a;
        default:
          return "";
      }
    }
    function Qa(a) {
      if (null == a) return null;
      if ("function" === typeof a) return a.displayName || a.name || null;
      if ("string" === typeof a) return a;
      switch (a) {
        case ya:
          return "Fragment";
        case wa:
          return "Portal";
        case Aa:
          return "Profiler";
        case za:
          return "StrictMode";
        case Ea:
          return "Suspense";
        case Fa:
          return "SuspenseList";
      }
      if ("object" === typeof a) switch (a.$$typeof) {
        case Ca:
          return (a.displayName || "Context") + ".Consumer";
        case Ba:
          return (a._context.displayName || "Context") + ".Provider";
        case Da:
          var b = a.render;
          a = a.displayName;
          a || (a = b.displayName || b.name || "", a = "" !== a ? "ForwardRef(" + a + ")" : "ForwardRef");
          return a;
        case Ga:
          return b = a.displayName || null, null !== b ? b : Qa(a.type) || "Memo";
        case Ha:
          b = a._payload;
          a = a._init;
          try {
            return Qa(a(b));
          } catch (c) {
          }
      }
      return null;
    }
    function Ra(a) {
      var b = a.type;
      switch (a.tag) {
        case 24:
          return "Cache";
        case 9:
          return (b.displayName || "Context") + ".Consumer";
        case 10:
          return (b._context.displayName || "Context") + ".Provider";
        case 18:
          return "DehydratedFragment";
        case 11:
          return a = b.render, a = a.displayName || a.name || "", b.displayName || ("" !== a ? "ForwardRef(" + a + ")" : "ForwardRef");
        case 7:
          return "Fragment";
        case 5:
          return b;
        case 4:
          return "Portal";
        case 3:
          return "Root";
        case 6:
          return "Text";
        case 16:
          return Qa(b);
        case 8:
          return b === za ? "StrictMode" : "Mode";
        case 22:
          return "Offscreen";
        case 12:
          return "Profiler";
        case 21:
          return "Scope";
        case 13:
          return "Suspense";
        case 19:
          return "SuspenseList";
        case 25:
          return "TracingMarker";
        case 1:
        case 0:
        case 17:
        case 2:
        case 14:
        case 15:
          if ("function" === typeof b) return b.displayName || b.name || null;
          if ("string" === typeof b) return b;
      }
      return null;
    }
    function Sa(a) {
      switch (typeof a) {
        case "boolean":
        case "number":
        case "string":
        case "undefined":
          return a;
        case "object":
          return a;
        default:
          return "";
      }
    }
    function Ta(a) {
      var b = a.type;
      return (a = a.nodeName) && "input" === a.toLowerCase() && ("checkbox" === b || "radio" === b);
    }
    function Ua(a) {
      var b = Ta(a) ? "checked" : "value", c = Object.getOwnPropertyDescriptor(a.constructor.prototype, b), d = "" + a[b];
      if (!a.hasOwnProperty(b) && "undefined" !== typeof c && "function" === typeof c.get && "function" === typeof c.set) {
        var e = c.get, f = c.set;
        Object.defineProperty(a, b, { configurable: true, get: function() {
          return e.call(this);
        }, set: function(a2) {
          d = "" + a2;
          f.call(this, a2);
        } });
        Object.defineProperty(a, b, { enumerable: c.enumerable });
        return { getValue: function() {
          return d;
        }, setValue: function(a2) {
          d = "" + a2;
        }, stopTracking: function() {
          a._valueTracker = null;
          delete a[b];
        } };
      }
    }
    function Va(a) {
      a._valueTracker || (a._valueTracker = Ua(a));
    }
    function Wa(a) {
      if (!a) return false;
      var b = a._valueTracker;
      if (!b) return true;
      var c = b.getValue();
      var d = "";
      a && (d = Ta(a) ? a.checked ? "true" : "false" : a.value);
      a = d;
      return a !== c ? (b.setValue(a), true) : false;
    }
    function Xa(a) {
      a = a || ("undefined" !== typeof document ? document : void 0);
      if ("undefined" === typeof a) return null;
      try {
        return a.activeElement || a.body;
      } catch (b) {
        return a.body;
      }
    }
    function Ya(a, b) {
      var c = b.checked;
      return A({}, b, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: null != c ? c : a._wrapperState.initialChecked });
    }
    function Za(a, b) {
      var c = null == b.defaultValue ? "" : b.defaultValue, d = null != b.checked ? b.checked : b.defaultChecked;
      c = Sa(null != b.value ? b.value : c);
      a._wrapperState = { initialChecked: d, initialValue: c, controlled: "checkbox" === b.type || "radio" === b.type ? null != b.checked : null != b.value };
    }
    function ab(a, b) {
      b = b.checked;
      null != b && ta(a, "checked", b, false);
    }
    function bb(a, b) {
      ab(a, b);
      var c = Sa(b.value), d = b.type;
      if (null != c) if ("number" === d) {
        if (0 === c && "" === a.value || a.value != c) a.value = "" + c;
      } else a.value !== "" + c && (a.value = "" + c);
      else if ("submit" === d || "reset" === d) {
        a.removeAttribute("value");
        return;
      }
      b.hasOwnProperty("value") ? cb(a, b.type, c) : b.hasOwnProperty("defaultValue") && cb(a, b.type, Sa(b.defaultValue));
      null == b.checked && null != b.defaultChecked && (a.defaultChecked = !!b.defaultChecked);
    }
    function db(a, b, c) {
      if (b.hasOwnProperty("value") || b.hasOwnProperty("defaultValue")) {
        var d = b.type;
        if (!("submit" !== d && "reset" !== d || void 0 !== b.value && null !== b.value)) return;
        b = "" + a._wrapperState.initialValue;
        c || b === a.value || (a.value = b);
        a.defaultValue = b;
      }
      c = a.name;
      "" !== c && (a.name = "");
      a.defaultChecked = !!a._wrapperState.initialChecked;
      "" !== c && (a.name = c);
    }
    function cb(a, b, c) {
      if ("number" !== b || Xa(a.ownerDocument) !== a) null == c ? a.defaultValue = "" + a._wrapperState.initialValue : a.defaultValue !== "" + c && (a.defaultValue = "" + c);
    }
    var eb = Array.isArray;
    function fb(a, b, c, d) {
      a = a.options;
      if (b) {
        b = {};
        for (var e = 0; e < c.length; e++) b["$" + c[e]] = true;
        for (c = 0; c < a.length; c++) e = b.hasOwnProperty("$" + a[c].value), a[c].selected !== e && (a[c].selected = e), e && d && (a[c].defaultSelected = true);
      } else {
        c = "" + Sa(c);
        b = null;
        for (e = 0; e < a.length; e++) {
          if (a[e].value === c) {
            a[e].selected = true;
            d && (a[e].defaultSelected = true);
            return;
          }
          null !== b || a[e].disabled || (b = a[e]);
        }
        null !== b && (b.selected = true);
      }
    }
    function gb(a, b) {
      if (null != b.dangerouslySetInnerHTML) throw Error(p(91));
      return A({}, b, { value: void 0, defaultValue: void 0, children: "" + a._wrapperState.initialValue });
    }
    function hb(a, b) {
      var c = b.value;
      if (null == c) {
        c = b.children;
        b = b.defaultValue;
        if (null != c) {
          if (null != b) throw Error(p(92));
          if (eb(c)) {
            if (1 < c.length) throw Error(p(93));
            c = c[0];
          }
          b = c;
        }
        null == b && (b = "");
        c = b;
      }
      a._wrapperState = { initialValue: Sa(c) };
    }
    function ib(a, b) {
      var c = Sa(b.value), d = Sa(b.defaultValue);
      null != c && (c = "" + c, c !== a.value && (a.value = c), null == b.defaultValue && a.defaultValue !== c && (a.defaultValue = c));
      null != d && (a.defaultValue = "" + d);
    }
    function jb(a) {
      var b = a.textContent;
      b === a._wrapperState.initialValue && "" !== b && null !== b && (a.value = b);
    }
    function kb(a) {
      switch (a) {
        case "svg":
          return "http://www.w3.org/2000/svg";
        case "math":
          return "http://www.w3.org/1998/Math/MathML";
        default:
          return "http://www.w3.org/1999/xhtml";
      }
    }
    function lb(a, b) {
      return null == a || "http://www.w3.org/1999/xhtml" === a ? kb(b) : "http://www.w3.org/2000/svg" === a && "foreignObject" === b ? "http://www.w3.org/1999/xhtml" : a;
    }
    var mb;
    var nb = (function(a) {
      return "undefined" !== typeof MSApp && MSApp.execUnsafeLocalFunction ? function(b, c, d, e) {
        MSApp.execUnsafeLocalFunction(function() {
          return a(b, c, d, e);
        });
      } : a;
    })(function(a, b) {
      if ("http://www.w3.org/2000/svg" !== a.namespaceURI || "innerHTML" in a) a.innerHTML = b;
      else {
        mb = mb || document.createElement("div");
        mb.innerHTML = "<svg>" + b.valueOf().toString() + "</svg>";
        for (b = mb.firstChild; a.firstChild; ) a.removeChild(a.firstChild);
        for (; b.firstChild; ) a.appendChild(b.firstChild);
      }
    });
    function ob(a, b) {
      if (b) {
        var c = a.firstChild;
        if (c && c === a.lastChild && 3 === c.nodeType) {
          c.nodeValue = b;
          return;
        }
      }
      a.textContent = b;
    }
    var pb = {
      animationIterationCount: true,
      aspectRatio: true,
      borderImageOutset: true,
      borderImageSlice: true,
      borderImageWidth: true,
      boxFlex: true,
      boxFlexGroup: true,
      boxOrdinalGroup: true,
      columnCount: true,
      columns: true,
      flex: true,
      flexGrow: true,
      flexPositive: true,
      flexShrink: true,
      flexNegative: true,
      flexOrder: true,
      gridArea: true,
      gridRow: true,
      gridRowEnd: true,
      gridRowSpan: true,
      gridRowStart: true,
      gridColumn: true,
      gridColumnEnd: true,
      gridColumnSpan: true,
      gridColumnStart: true,
      fontWeight: true,
      lineClamp: true,
      lineHeight: true,
      opacity: true,
      order: true,
      orphans: true,
      tabSize: true,
      widows: true,
      zIndex: true,
      zoom: true,
      fillOpacity: true,
      floodOpacity: true,
      stopOpacity: true,
      strokeDasharray: true,
      strokeDashoffset: true,
      strokeMiterlimit: true,
      strokeOpacity: true,
      strokeWidth: true
    };
    var qb = ["Webkit", "ms", "Moz", "O"];
    Object.keys(pb).forEach(function(a) {
      qb.forEach(function(b) {
        b = b + a.charAt(0).toUpperCase() + a.substring(1);
        pb[b] = pb[a];
      });
    });
    function rb(a, b, c) {
      return null == b || "boolean" === typeof b || "" === b ? "" : c || "number" !== typeof b || 0 === b || pb.hasOwnProperty(a) && pb[a] ? ("" + b).trim() : b + "px";
    }
    function sb(a, b) {
      a = a.style;
      for (var c in b) if (b.hasOwnProperty(c)) {
        var d = 0 === c.indexOf("--"), e = rb(c, b[c], d);
        "float" === c && (c = "cssFloat");
        d ? a.setProperty(c, e) : a[c] = e;
      }
    }
    var tb = A({ menuitem: true }, { area: true, base: true, br: true, col: true, embed: true, hr: true, img: true, input: true, keygen: true, link: true, meta: true, param: true, source: true, track: true, wbr: true });
    function ub(a, b) {
      if (b) {
        if (tb[a] && (null != b.children || null != b.dangerouslySetInnerHTML)) throw Error(p(137, a));
        if (null != b.dangerouslySetInnerHTML) {
          if (null != b.children) throw Error(p(60));
          if ("object" !== typeof b.dangerouslySetInnerHTML || !("__html" in b.dangerouslySetInnerHTML)) throw Error(p(61));
        }
        if (null != b.style && "object" !== typeof b.style) throw Error(p(62));
      }
    }
    function vb(a, b) {
      if (-1 === a.indexOf("-")) return "string" === typeof b.is;
      switch (a) {
        case "annotation-xml":
        case "color-profile":
        case "font-face":
        case "font-face-src":
        case "font-face-uri":
        case "font-face-format":
        case "font-face-name":
        case "missing-glyph":
          return false;
        default:
          return true;
      }
    }
    var wb = null;
    function xb(a) {
      a = a.target || a.srcElement || window;
      a.correspondingUseElement && (a = a.correspondingUseElement);
      return 3 === a.nodeType ? a.parentNode : a;
    }
    var yb = null;
    var zb = null;
    var Ab = null;
    function Bb(a) {
      if (a = Cb(a)) {
        if ("function" !== typeof yb) throw Error(p(280));
        var b = a.stateNode;
        b && (b = Db(b), yb(a.stateNode, a.type, b));
      }
    }
    function Eb(a) {
      zb ? Ab ? Ab.push(a) : Ab = [a] : zb = a;
    }
    function Fb() {
      if (zb) {
        var a = zb, b = Ab;
        Ab = zb = null;
        Bb(a);
        if (b) for (a = 0; a < b.length; a++) Bb(b[a]);
      }
    }
    function Gb(a, b) {
      return a(b);
    }
    function Hb() {
    }
    var Ib = false;
    function Jb(a, b, c) {
      if (Ib) return a(b, c);
      Ib = true;
      try {
        return Gb(a, b, c);
      } finally {
        if (Ib = false, null !== zb || null !== Ab) Hb(), Fb();
      }
    }
    function Kb(a, b) {
      var c = a.stateNode;
      if (null === c) return null;
      var d = Db(c);
      if (null === d) return null;
      c = d[b];
      a: switch (b) {
        case "onClick":
        case "onClickCapture":
        case "onDoubleClick":
        case "onDoubleClickCapture":
        case "onMouseDown":
        case "onMouseDownCapture":
        case "onMouseMove":
        case "onMouseMoveCapture":
        case "onMouseUp":
        case "onMouseUpCapture":
        case "onMouseEnter":
          (d = !d.disabled) || (a = a.type, d = !("button" === a || "input" === a || "select" === a || "textarea" === a));
          a = !d;
          break a;
        default:
          a = false;
      }
      if (a) return null;
      if (c && "function" !== typeof c) throw Error(p(231, b, typeof c));
      return c;
    }
    var Lb = false;
    if (ia) try {
      Mb = {};
      Object.defineProperty(Mb, "passive", { get: function() {
        Lb = true;
      } });
      window.addEventListener("test", Mb, Mb);
      window.removeEventListener("test", Mb, Mb);
    } catch (a) {
      Lb = false;
    }
    var Mb;
    function Nb(a, b, c, d, e, f, g, h, k) {
      var l = Array.prototype.slice.call(arguments, 3);
      try {
        b.apply(c, l);
      } catch (m) {
        this.onError(m);
      }
    }
    var Ob = false;
    var Pb = null;
    var Qb = false;
    var Rb = null;
    var Sb = { onError: function(a) {
      Ob = true;
      Pb = a;
    } };
    function Tb(a, b, c, d, e, f, g, h, k) {
      Ob = false;
      Pb = null;
      Nb.apply(Sb, arguments);
    }
    function Ub(a, b, c, d, e, f, g, h, k) {
      Tb.apply(this, arguments);
      if (Ob) {
        if (Ob) {
          var l = Pb;
          Ob = false;
          Pb = null;
        } else throw Error(p(198));
        Qb || (Qb = true, Rb = l);
      }
    }
    function Vb(a) {
      var b = a, c = a;
      if (a.alternate) for (; b.return; ) b = b.return;
      else {
        a = b;
        do
          b = a, 0 !== (b.flags & 4098) && (c = b.return), a = b.return;
        while (a);
      }
      return 3 === b.tag ? c : null;
    }
    function Wb(a) {
      if (13 === a.tag) {
        var b = a.memoizedState;
        null === b && (a = a.alternate, null !== a && (b = a.memoizedState));
        if (null !== b) return b.dehydrated;
      }
      return null;
    }
    function Xb(a) {
      if (Vb(a) !== a) throw Error(p(188));
    }
    function Yb(a) {
      var b = a.alternate;
      if (!b) {
        b = Vb(a);
        if (null === b) throw Error(p(188));
        return b !== a ? null : a;
      }
      for (var c = a, d = b; ; ) {
        var e = c.return;
        if (null === e) break;
        var f = e.alternate;
        if (null === f) {
          d = e.return;
          if (null !== d) {
            c = d;
            continue;
          }
          break;
        }
        if (e.child === f.child) {
          for (f = e.child; f; ) {
            if (f === c) return Xb(e), a;
            if (f === d) return Xb(e), b;
            f = f.sibling;
          }
          throw Error(p(188));
        }
        if (c.return !== d.return) c = e, d = f;
        else {
          for (var g = false, h = e.child; h; ) {
            if (h === c) {
              g = true;
              c = e;
              d = f;
              break;
            }
            if (h === d) {
              g = true;
              d = e;
              c = f;
              break;
            }
            h = h.sibling;
          }
          if (!g) {
            for (h = f.child; h; ) {
              if (h === c) {
                g = true;
                c = f;
                d = e;
                break;
              }
              if (h === d) {
                g = true;
                d = f;
                c = e;
                break;
              }
              h = h.sibling;
            }
            if (!g) throw Error(p(189));
          }
        }
        if (c.alternate !== d) throw Error(p(190));
      }
      if (3 !== c.tag) throw Error(p(188));
      return c.stateNode.current === c ? a : b;
    }
    function Zb(a) {
      a = Yb(a);
      return null !== a ? $b(a) : null;
    }
    function $b(a) {
      if (5 === a.tag || 6 === a.tag) return a;
      for (a = a.child; null !== a; ) {
        var b = $b(a);
        if (null !== b) return b;
        a = a.sibling;
      }
      return null;
    }
    var ac = ca.unstable_scheduleCallback;
    var bc = ca.unstable_cancelCallback;
    var cc = ca.unstable_shouldYield;
    var dc = ca.unstable_requestPaint;
    var B = ca.unstable_now;
    var ec = ca.unstable_getCurrentPriorityLevel;
    var fc = ca.unstable_ImmediatePriority;
    var gc = ca.unstable_UserBlockingPriority;
    var hc = ca.unstable_NormalPriority;
    var ic = ca.unstable_LowPriority;
    var jc = ca.unstable_IdlePriority;
    var kc = null;
    var lc = null;
    function mc(a) {
      if (lc && "function" === typeof lc.onCommitFiberRoot) try {
        lc.onCommitFiberRoot(kc, a, void 0, 128 === (a.current.flags & 128));
      } catch (b) {
      }
    }
    var oc = Math.clz32 ? Math.clz32 : nc;
    var pc = Math.log;
    var qc = Math.LN2;
    function nc(a) {
      a >>>= 0;
      return 0 === a ? 32 : 31 - (pc(a) / qc | 0) | 0;
    }
    var rc = 64;
    var sc = 4194304;
    function tc(a) {
      switch (a & -a) {
        case 1:
          return 1;
        case 2:
          return 2;
        case 4:
          return 4;
        case 8:
          return 8;
        case 16:
          return 16;
        case 32:
          return 32;
        case 64:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return a & 4194240;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
        case 67108864:
          return a & 130023424;
        case 134217728:
          return 134217728;
        case 268435456:
          return 268435456;
        case 536870912:
          return 536870912;
        case 1073741824:
          return 1073741824;
        default:
          return a;
      }
    }
    function uc(a, b) {
      var c = a.pendingLanes;
      if (0 === c) return 0;
      var d = 0, e = a.suspendedLanes, f = a.pingedLanes, g = c & 268435455;
      if (0 !== g) {
        var h = g & ~e;
        0 !== h ? d = tc(h) : (f &= g, 0 !== f && (d = tc(f)));
      } else g = c & ~e, 0 !== g ? d = tc(g) : 0 !== f && (d = tc(f));
      if (0 === d) return 0;
      if (0 !== b && b !== d && 0 === (b & e) && (e = d & -d, f = b & -b, e >= f || 16 === e && 0 !== (f & 4194240))) return b;
      0 !== (d & 4) && (d |= c & 16);
      b = a.entangledLanes;
      if (0 !== b) for (a = a.entanglements, b &= d; 0 < b; ) c = 31 - oc(b), e = 1 << c, d |= a[c], b &= ~e;
      return d;
    }
    function vc(a, b) {
      switch (a) {
        case 1:
        case 2:
        case 4:
          return b + 250;
        case 8:
        case 16:
        case 32:
        case 64:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return b + 5e3;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
        case 67108864:
          return -1;
        case 134217728:
        case 268435456:
        case 536870912:
        case 1073741824:
          return -1;
        default:
          return -1;
      }
    }
    function wc(a, b) {
      for (var c = a.suspendedLanes, d = a.pingedLanes, e = a.expirationTimes, f = a.pendingLanes; 0 < f; ) {
        var g = 31 - oc(f), h = 1 << g, k = e[g];
        if (-1 === k) {
          if (0 === (h & c) || 0 !== (h & d)) e[g] = vc(h, b);
        } else k <= b && (a.expiredLanes |= h);
        f &= ~h;
      }
    }
    function xc(a) {
      a = a.pendingLanes & -1073741825;
      return 0 !== a ? a : a & 1073741824 ? 1073741824 : 0;
    }
    function yc() {
      var a = rc;
      rc <<= 1;
      0 === (rc & 4194240) && (rc = 64);
      return a;
    }
    function zc(a) {
      for (var b = [], c = 0; 31 > c; c++) b.push(a);
      return b;
    }
    function Ac(a, b, c) {
      a.pendingLanes |= b;
      536870912 !== b && (a.suspendedLanes = 0, a.pingedLanes = 0);
      a = a.eventTimes;
      b = 31 - oc(b);
      a[b] = c;
    }
    function Bc(a, b) {
      var c = a.pendingLanes & ~b;
      a.pendingLanes = b;
      a.suspendedLanes = 0;
      a.pingedLanes = 0;
      a.expiredLanes &= b;
      a.mutableReadLanes &= b;
      a.entangledLanes &= b;
      b = a.entanglements;
      var d = a.eventTimes;
      for (a = a.expirationTimes; 0 < c; ) {
        var e = 31 - oc(c), f = 1 << e;
        b[e] = 0;
        d[e] = -1;
        a[e] = -1;
        c &= ~f;
      }
    }
    function Cc(a, b) {
      var c = a.entangledLanes |= b;
      for (a = a.entanglements; c; ) {
        var d = 31 - oc(c), e = 1 << d;
        e & b | a[d] & b && (a[d] |= b);
        c &= ~e;
      }
    }
    var C = 0;
    function Dc(a) {
      a &= -a;
      return 1 < a ? 4 < a ? 0 !== (a & 268435455) ? 16 : 536870912 : 4 : 1;
    }
    var Ec;
    var Fc;
    var Gc;
    var Hc;
    var Ic;
    var Jc = false;
    var Kc = [];
    var Lc = null;
    var Mc = null;
    var Nc = null;
    var Oc = /* @__PURE__ */ new Map();
    var Pc = /* @__PURE__ */ new Map();
    var Qc = [];
    var Rc = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
    function Sc(a, b) {
      switch (a) {
        case "focusin":
        case "focusout":
          Lc = null;
          break;
        case "dragenter":
        case "dragleave":
          Mc = null;
          break;
        case "mouseover":
        case "mouseout":
          Nc = null;
          break;
        case "pointerover":
        case "pointerout":
          Oc.delete(b.pointerId);
          break;
        case "gotpointercapture":
        case "lostpointercapture":
          Pc.delete(b.pointerId);
      }
    }
    function Tc(a, b, c, d, e, f) {
      if (null === a || a.nativeEvent !== f) return a = { blockedOn: b, domEventName: c, eventSystemFlags: d, nativeEvent: f, targetContainers: [e] }, null !== b && (b = Cb(b), null !== b && Fc(b)), a;
      a.eventSystemFlags |= d;
      b = a.targetContainers;
      null !== e && -1 === b.indexOf(e) && b.push(e);
      return a;
    }
    function Uc(a, b, c, d, e) {
      switch (b) {
        case "focusin":
          return Lc = Tc(Lc, a, b, c, d, e), true;
        case "dragenter":
          return Mc = Tc(Mc, a, b, c, d, e), true;
        case "mouseover":
          return Nc = Tc(Nc, a, b, c, d, e), true;
        case "pointerover":
          var f = e.pointerId;
          Oc.set(f, Tc(Oc.get(f) || null, a, b, c, d, e));
          return true;
        case "gotpointercapture":
          return f = e.pointerId, Pc.set(f, Tc(Pc.get(f) || null, a, b, c, d, e)), true;
      }
      return false;
    }
    function Vc(a) {
      var b = Wc(a.target);
      if (null !== b) {
        var c = Vb(b);
        if (null !== c) {
          if (b = c.tag, 13 === b) {
            if (b = Wb(c), null !== b) {
              a.blockedOn = b;
              Ic(a.priority, function() {
                Gc(c);
              });
              return;
            }
          } else if (3 === b && c.stateNode.current.memoizedState.isDehydrated) {
            a.blockedOn = 3 === c.tag ? c.stateNode.containerInfo : null;
            return;
          }
        }
      }
      a.blockedOn = null;
    }
    function Xc(a) {
      if (null !== a.blockedOn) return false;
      for (var b = a.targetContainers; 0 < b.length; ) {
        var c = Yc(a.domEventName, a.eventSystemFlags, b[0], a.nativeEvent);
        if (null === c) {
          c = a.nativeEvent;
          var d = new c.constructor(c.type, c);
          wb = d;
          c.target.dispatchEvent(d);
          wb = null;
        } else return b = Cb(c), null !== b && Fc(b), a.blockedOn = c, false;
        b.shift();
      }
      return true;
    }
    function Zc(a, b, c) {
      Xc(a) && c.delete(b);
    }
    function $c() {
      Jc = false;
      null !== Lc && Xc(Lc) && (Lc = null);
      null !== Mc && Xc(Mc) && (Mc = null);
      null !== Nc && Xc(Nc) && (Nc = null);
      Oc.forEach(Zc);
      Pc.forEach(Zc);
    }
    function ad(a, b) {
      a.blockedOn === b && (a.blockedOn = null, Jc || (Jc = true, ca.unstable_scheduleCallback(ca.unstable_NormalPriority, $c)));
    }
    function bd(a) {
      function b(b2) {
        return ad(b2, a);
      }
      if (0 < Kc.length) {
        ad(Kc[0], a);
        for (var c = 1; c < Kc.length; c++) {
          var d = Kc[c];
          d.blockedOn === a && (d.blockedOn = null);
        }
      }
      null !== Lc && ad(Lc, a);
      null !== Mc && ad(Mc, a);
      null !== Nc && ad(Nc, a);
      Oc.forEach(b);
      Pc.forEach(b);
      for (c = 0; c < Qc.length; c++) d = Qc[c], d.blockedOn === a && (d.blockedOn = null);
      for (; 0 < Qc.length && (c = Qc[0], null === c.blockedOn); ) Vc(c), null === c.blockedOn && Qc.shift();
    }
    var cd = ua.ReactCurrentBatchConfig;
    var dd = true;
    function ed(a, b, c, d) {
      var e = C, f = cd.transition;
      cd.transition = null;
      try {
        C = 1, fd(a, b, c, d);
      } finally {
        C = e, cd.transition = f;
      }
    }
    function gd(a, b, c, d) {
      var e = C, f = cd.transition;
      cd.transition = null;
      try {
        C = 4, fd(a, b, c, d);
      } finally {
        C = e, cd.transition = f;
      }
    }
    function fd(a, b, c, d) {
      if (dd) {
        var e = Yc(a, b, c, d);
        if (null === e) hd(a, b, d, id, c), Sc(a, d);
        else if (Uc(e, a, b, c, d)) d.stopPropagation();
        else if (Sc(a, d), b & 4 && -1 < Rc.indexOf(a)) {
          for (; null !== e; ) {
            var f = Cb(e);
            null !== f && Ec(f);
            f = Yc(a, b, c, d);
            null === f && hd(a, b, d, id, c);
            if (f === e) break;
            e = f;
          }
          null !== e && d.stopPropagation();
        } else hd(a, b, d, null, c);
      }
    }
    var id = null;
    function Yc(a, b, c, d) {
      id = null;
      a = xb(d);
      a = Wc(a);
      if (null !== a) if (b = Vb(a), null === b) a = null;
      else if (c = b.tag, 13 === c) {
        a = Wb(b);
        if (null !== a) return a;
        a = null;
      } else if (3 === c) {
        if (b.stateNode.current.memoizedState.isDehydrated) return 3 === b.tag ? b.stateNode.containerInfo : null;
        a = null;
      } else b !== a && (a = null);
      id = a;
      return null;
    }
    function jd(a) {
      switch (a) {
        case "cancel":
        case "click":
        case "close":
        case "contextmenu":
        case "copy":
        case "cut":
        case "auxclick":
        case "dblclick":
        case "dragend":
        case "dragstart":
        case "drop":
        case "focusin":
        case "focusout":
        case "input":
        case "invalid":
        case "keydown":
        case "keypress":
        case "keyup":
        case "mousedown":
        case "mouseup":
        case "paste":
        case "pause":
        case "play":
        case "pointercancel":
        case "pointerdown":
        case "pointerup":
        case "ratechange":
        case "reset":
        case "resize":
        case "seeked":
        case "submit":
        case "touchcancel":
        case "touchend":
        case "touchstart":
        case "volumechange":
        case "change":
        case "selectionchange":
        case "textInput":
        case "compositionstart":
        case "compositionend":
        case "compositionupdate":
        case "beforeblur":
        case "afterblur":
        case "beforeinput":
        case "blur":
        case "fullscreenchange":
        case "focus":
        case "hashchange":
        case "popstate":
        case "select":
        case "selectstart":
          return 1;
        case "drag":
        case "dragenter":
        case "dragexit":
        case "dragleave":
        case "dragover":
        case "mousemove":
        case "mouseout":
        case "mouseover":
        case "pointermove":
        case "pointerout":
        case "pointerover":
        case "scroll":
        case "toggle":
        case "touchmove":
        case "wheel":
        case "mouseenter":
        case "mouseleave":
        case "pointerenter":
        case "pointerleave":
          return 4;
        case "message":
          switch (ec()) {
            case fc:
              return 1;
            case gc:
              return 4;
            case hc:
            case ic:
              return 16;
            case jc:
              return 536870912;
            default:
              return 16;
          }
        default:
          return 16;
      }
    }
    var kd = null;
    var ld = null;
    var md = null;
    function nd() {
      if (md) return md;
      var a, b = ld, c = b.length, d, e = "value" in kd ? kd.value : kd.textContent, f = e.length;
      for (a = 0; a < c && b[a] === e[a]; a++) ;
      var g = c - a;
      for (d = 1; d <= g && b[c - d] === e[f - d]; d++) ;
      return md = e.slice(a, 1 < d ? 1 - d : void 0);
    }
    function od(a) {
      var b = a.keyCode;
      "charCode" in a ? (a = a.charCode, 0 === a && 13 === b && (a = 13)) : a = b;
      10 === a && (a = 13);
      return 32 <= a || 13 === a ? a : 0;
    }
    function pd() {
      return true;
    }
    function qd() {
      return false;
    }
    function rd(a) {
      function b(b2, d, e, f, g) {
        this._reactName = b2;
        this._targetInst = e;
        this.type = d;
        this.nativeEvent = f;
        this.target = g;
        this.currentTarget = null;
        for (var c in a) a.hasOwnProperty(c) && (b2 = a[c], this[c] = b2 ? b2(f) : f[c]);
        this.isDefaultPrevented = (null != f.defaultPrevented ? f.defaultPrevented : false === f.returnValue) ? pd : qd;
        this.isPropagationStopped = qd;
        return this;
      }
      A(b.prototype, { preventDefault: function() {
        this.defaultPrevented = true;
        var a2 = this.nativeEvent;
        a2 && (a2.preventDefault ? a2.preventDefault() : "unknown" !== typeof a2.returnValue && (a2.returnValue = false), this.isDefaultPrevented = pd);
      }, stopPropagation: function() {
        var a2 = this.nativeEvent;
        a2 && (a2.stopPropagation ? a2.stopPropagation() : "unknown" !== typeof a2.cancelBubble && (a2.cancelBubble = true), this.isPropagationStopped = pd);
      }, persist: function() {
      }, isPersistent: pd });
      return b;
    }
    var sd = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(a) {
      return a.timeStamp || Date.now();
    }, defaultPrevented: 0, isTrusted: 0 };
    var td = rd(sd);
    var ud = A({}, sd, { view: 0, detail: 0 });
    var vd = rd(ud);
    var wd;
    var xd;
    var yd;
    var Ad = A({}, ud, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: zd, button: 0, buttons: 0, relatedTarget: function(a) {
      return void 0 === a.relatedTarget ? a.fromElement === a.srcElement ? a.toElement : a.fromElement : a.relatedTarget;
    }, movementX: function(a) {
      if ("movementX" in a) return a.movementX;
      a !== yd && (yd && "mousemove" === a.type ? (wd = a.screenX - yd.screenX, xd = a.screenY - yd.screenY) : xd = wd = 0, yd = a);
      return wd;
    }, movementY: function(a) {
      return "movementY" in a ? a.movementY : xd;
    } });
    var Bd = rd(Ad);
    var Cd = A({}, Ad, { dataTransfer: 0 });
    var Dd = rd(Cd);
    var Ed = A({}, ud, { relatedTarget: 0 });
    var Fd = rd(Ed);
    var Gd = A({}, sd, { animationName: 0, elapsedTime: 0, pseudoElement: 0 });
    var Hd = rd(Gd);
    var Id = A({}, sd, { clipboardData: function(a) {
      return "clipboardData" in a ? a.clipboardData : window.clipboardData;
    } });
    var Jd = rd(Id);
    var Kd = A({}, sd, { data: 0 });
    var Ld = rd(Kd);
    var Md = {
      Esc: "Escape",
      Spacebar: " ",
      Left: "ArrowLeft",
      Up: "ArrowUp",
      Right: "ArrowRight",
      Down: "ArrowDown",
      Del: "Delete",
      Win: "OS",
      Menu: "ContextMenu",
      Apps: "ContextMenu",
      Scroll: "ScrollLock",
      MozPrintableKey: "Unidentified"
    };
    var Nd = {
      8: "Backspace",
      9: "Tab",
      12: "Clear",
      13: "Enter",
      16: "Shift",
      17: "Control",
      18: "Alt",
      19: "Pause",
      20: "CapsLock",
      27: "Escape",
      32: " ",
      33: "PageUp",
      34: "PageDown",
      35: "End",
      36: "Home",
      37: "ArrowLeft",
      38: "ArrowUp",
      39: "ArrowRight",
      40: "ArrowDown",
      45: "Insert",
      46: "Delete",
      112: "F1",
      113: "F2",
      114: "F3",
      115: "F4",
      116: "F5",
      117: "F6",
      118: "F7",
      119: "F8",
      120: "F9",
      121: "F10",
      122: "F11",
      123: "F12",
      144: "NumLock",
      145: "ScrollLock",
      224: "Meta"
    };
    var Od = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
    function Pd(a) {
      var b = this.nativeEvent;
      return b.getModifierState ? b.getModifierState(a) : (a = Od[a]) ? !!b[a] : false;
    }
    function zd() {
      return Pd;
    }
    var Qd = A({}, ud, { key: function(a) {
      if (a.key) {
        var b = Md[a.key] || a.key;
        if ("Unidentified" !== b) return b;
      }
      return "keypress" === a.type ? (a = od(a), 13 === a ? "Enter" : String.fromCharCode(a)) : "keydown" === a.type || "keyup" === a.type ? Nd[a.keyCode] || "Unidentified" : "";
    }, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: zd, charCode: function(a) {
      return "keypress" === a.type ? od(a) : 0;
    }, keyCode: function(a) {
      return "keydown" === a.type || "keyup" === a.type ? a.keyCode : 0;
    }, which: function(a) {
      return "keypress" === a.type ? od(a) : "keydown" === a.type || "keyup" === a.type ? a.keyCode : 0;
    } });
    var Rd = rd(Qd);
    var Sd = A({}, Ad, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 });
    var Td = rd(Sd);
    var Ud = A({}, ud, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: zd });
    var Vd = rd(Ud);
    var Wd = A({}, sd, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 });
    var Xd = rd(Wd);
    var Yd = A({}, Ad, {
      deltaX: function(a) {
        return "deltaX" in a ? a.deltaX : "wheelDeltaX" in a ? -a.wheelDeltaX : 0;
      },
      deltaY: function(a) {
        return "deltaY" in a ? a.deltaY : "wheelDeltaY" in a ? -a.wheelDeltaY : "wheelDelta" in a ? -a.wheelDelta : 0;
      },
      deltaZ: 0,
      deltaMode: 0
    });
    var Zd = rd(Yd);
    var $d = [9, 13, 27, 32];
    var ae = ia && "CompositionEvent" in window;
    var be = null;
    ia && "documentMode" in document && (be = document.documentMode);
    var ce = ia && "TextEvent" in window && !be;
    var de = ia && (!ae || be && 8 < be && 11 >= be);
    var ee = String.fromCharCode(32);
    var fe = false;
    function ge(a, b) {
      switch (a) {
        case "keyup":
          return -1 !== $d.indexOf(b.keyCode);
        case "keydown":
          return 229 !== b.keyCode;
        case "keypress":
        case "mousedown":
        case "focusout":
          return true;
        default:
          return false;
      }
    }
    function he(a) {
      a = a.detail;
      return "object" === typeof a && "data" in a ? a.data : null;
    }
    var ie = false;
    function je(a, b) {
      switch (a) {
        case "compositionend":
          return he(b);
        case "keypress":
          if (32 !== b.which) return null;
          fe = true;
          return ee;
        case "textInput":
          return a = b.data, a === ee && fe ? null : a;
        default:
          return null;
      }
    }
    function ke(a, b) {
      if (ie) return "compositionend" === a || !ae && ge(a, b) ? (a = nd(), md = ld = kd = null, ie = false, a) : null;
      switch (a) {
        case "paste":
          return null;
        case "keypress":
          if (!(b.ctrlKey || b.altKey || b.metaKey) || b.ctrlKey && b.altKey) {
            if (b.char && 1 < b.char.length) return b.char;
            if (b.which) return String.fromCharCode(b.which);
          }
          return null;
        case "compositionend":
          return de && "ko" !== b.locale ? null : b.data;
        default:
          return null;
      }
    }
    var le = { color: true, date: true, datetime: true, "datetime-local": true, email: true, month: true, number: true, password: true, range: true, search: true, tel: true, text: true, time: true, url: true, week: true };
    function me(a) {
      var b = a && a.nodeName && a.nodeName.toLowerCase();
      return "input" === b ? !!le[a.type] : "textarea" === b ? true : false;
    }
    function ne(a, b, c, d) {
      Eb(d);
      b = oe(b, "onChange");
      0 < b.length && (c = new td("onChange", "change", null, c, d), a.push({ event: c, listeners: b }));
    }
    var pe = null;
    var qe = null;
    function re(a) {
      se(a, 0);
    }
    function te(a) {
      var b = ue(a);
      if (Wa(b)) return a;
    }
    function ve(a, b) {
      if ("change" === a) return b;
    }
    var we = false;
    if (ia) {
      if (ia) {
        ye = "oninput" in document;
        if (!ye) {
          ze = document.createElement("div");
          ze.setAttribute("oninput", "return;");
          ye = "function" === typeof ze.oninput;
        }
        xe = ye;
      } else xe = false;
      we = xe && (!document.documentMode || 9 < document.documentMode);
    }
    var xe;
    var ye;
    var ze;
    function Ae() {
      pe && (pe.detachEvent("onpropertychange", Be), qe = pe = null);
    }
    function Be(a) {
      if ("value" === a.propertyName && te(qe)) {
        var b = [];
        ne(b, qe, a, xb(a));
        Jb(re, b);
      }
    }
    function Ce(a, b, c) {
      "focusin" === a ? (Ae(), pe = b, qe = c, pe.attachEvent("onpropertychange", Be)) : "focusout" === a && Ae();
    }
    function De(a) {
      if ("selectionchange" === a || "keyup" === a || "keydown" === a) return te(qe);
    }
    function Ee(a, b) {
      if ("click" === a) return te(b);
    }
    function Fe(a, b) {
      if ("input" === a || "change" === a) return te(b);
    }
    function Ge(a, b) {
      return a === b && (0 !== a || 1 / a === 1 / b) || a !== a && b !== b;
    }
    var He = "function" === typeof Object.is ? Object.is : Ge;
    function Ie(a, b) {
      if (He(a, b)) return true;
      if ("object" !== typeof a || null === a || "object" !== typeof b || null === b) return false;
      var c = Object.keys(a), d = Object.keys(b);
      if (c.length !== d.length) return false;
      for (d = 0; d < c.length; d++) {
        var e = c[d];
        if (!ja.call(b, e) || !He(a[e], b[e])) return false;
      }
      return true;
    }
    function Je(a) {
      for (; a && a.firstChild; ) a = a.firstChild;
      return a;
    }
    function Ke(a, b) {
      var c = Je(a);
      a = 0;
      for (var d; c; ) {
        if (3 === c.nodeType) {
          d = a + c.textContent.length;
          if (a <= b && d >= b) return { node: c, offset: b - a };
          a = d;
        }
        a: {
          for (; c; ) {
            if (c.nextSibling) {
              c = c.nextSibling;
              break a;
            }
            c = c.parentNode;
          }
          c = void 0;
        }
        c = Je(c);
      }
    }
    function Le(a, b) {
      return a && b ? a === b ? true : a && 3 === a.nodeType ? false : b && 3 === b.nodeType ? Le(a, b.parentNode) : "contains" in a ? a.contains(b) : a.compareDocumentPosition ? !!(a.compareDocumentPosition(b) & 16) : false : false;
    }
    function Me() {
      for (var a = window, b = Xa(); b instanceof a.HTMLIFrameElement; ) {
        try {
          var c = "string" === typeof b.contentWindow.location.href;
        } catch (d) {
          c = false;
        }
        if (c) a = b.contentWindow;
        else break;
        b = Xa(a.document);
      }
      return b;
    }
    function Ne(a) {
      var b = a && a.nodeName && a.nodeName.toLowerCase();
      return b && ("input" === b && ("text" === a.type || "search" === a.type || "tel" === a.type || "url" === a.type || "password" === a.type) || "textarea" === b || "true" === a.contentEditable);
    }
    function Oe(a) {
      var b = Me(), c = a.focusedElem, d = a.selectionRange;
      if (b !== c && c && c.ownerDocument && Le(c.ownerDocument.documentElement, c)) {
        if (null !== d && Ne(c)) {
          if (b = d.start, a = d.end, void 0 === a && (a = b), "selectionStart" in c) c.selectionStart = b, c.selectionEnd = Math.min(a, c.value.length);
          else if (a = (b = c.ownerDocument || document) && b.defaultView || window, a.getSelection) {
            a = a.getSelection();
            var e = c.textContent.length, f = Math.min(d.start, e);
            d = void 0 === d.end ? f : Math.min(d.end, e);
            !a.extend && f > d && (e = d, d = f, f = e);
            e = Ke(c, f);
            var g = Ke(
              c,
              d
            );
            e && g && (1 !== a.rangeCount || a.anchorNode !== e.node || a.anchorOffset !== e.offset || a.focusNode !== g.node || a.focusOffset !== g.offset) && (b = b.createRange(), b.setStart(e.node, e.offset), a.removeAllRanges(), f > d ? (a.addRange(b), a.extend(g.node, g.offset)) : (b.setEnd(g.node, g.offset), a.addRange(b)));
          }
        }
        b = [];
        for (a = c; a = a.parentNode; ) 1 === a.nodeType && b.push({ element: a, left: a.scrollLeft, top: a.scrollTop });
        "function" === typeof c.focus && c.focus();
        for (c = 0; c < b.length; c++) a = b[c], a.element.scrollLeft = a.left, a.element.scrollTop = a.top;
      }
    }
    var Pe = ia && "documentMode" in document && 11 >= document.documentMode;
    var Qe = null;
    var Re = null;
    var Se = null;
    var Te = false;
    function Ue(a, b, c) {
      var d = c.window === c ? c.document : 9 === c.nodeType ? c : c.ownerDocument;
      Te || null == Qe || Qe !== Xa(d) || (d = Qe, "selectionStart" in d && Ne(d) ? d = { start: d.selectionStart, end: d.selectionEnd } : (d = (d.ownerDocument && d.ownerDocument.defaultView || window).getSelection(), d = { anchorNode: d.anchorNode, anchorOffset: d.anchorOffset, focusNode: d.focusNode, focusOffset: d.focusOffset }), Se && Ie(Se, d) || (Se = d, d = oe(Re, "onSelect"), 0 < d.length && (b = new td("onSelect", "select", null, b, c), a.push({ event: b, listeners: d }), b.target = Qe)));
    }
    function Ve(a, b) {
      var c = {};
      c[a.toLowerCase()] = b.toLowerCase();
      c["Webkit" + a] = "webkit" + b;
      c["Moz" + a] = "moz" + b;
      return c;
    }
    var We = { animationend: Ve("Animation", "AnimationEnd"), animationiteration: Ve("Animation", "AnimationIteration"), animationstart: Ve("Animation", "AnimationStart"), transitionend: Ve("Transition", "TransitionEnd") };
    var Xe = {};
    var Ye = {};
    ia && (Ye = document.createElement("div").style, "AnimationEvent" in window || (delete We.animationend.animation, delete We.animationiteration.animation, delete We.animationstart.animation), "TransitionEvent" in window || delete We.transitionend.transition);
    function Ze(a) {
      if (Xe[a]) return Xe[a];
      if (!We[a]) return a;
      var b = We[a], c;
      for (c in b) if (b.hasOwnProperty(c) && c in Ye) return Xe[a] = b[c];
      return a;
    }
    var $e = Ze("animationend");
    var af = Ze("animationiteration");
    var bf = Ze("animationstart");
    var cf = Ze("transitionend");
    var df = /* @__PURE__ */ new Map();
    var ef = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
    function ff(a, b) {
      df.set(a, b);
      fa(b, [a]);
    }
    for (gf = 0; gf < ef.length; gf++) {
      hf = ef[gf], jf = hf.toLowerCase(), kf = hf[0].toUpperCase() + hf.slice(1);
      ff(jf, "on" + kf);
    }
    var hf;
    var jf;
    var kf;
    var gf;
    ff($e, "onAnimationEnd");
    ff(af, "onAnimationIteration");
    ff(bf, "onAnimationStart");
    ff("dblclick", "onDoubleClick");
    ff("focusin", "onFocus");
    ff("focusout", "onBlur");
    ff(cf, "onTransitionEnd");
    ha("onMouseEnter", ["mouseout", "mouseover"]);
    ha("onMouseLeave", ["mouseout", "mouseover"]);
    ha("onPointerEnter", ["pointerout", "pointerover"]);
    ha("onPointerLeave", ["pointerout", "pointerover"]);
    fa("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
    fa("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
    fa("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
    fa("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
    fa("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
    fa("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
    var lf = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" ");
    var mf = new Set("cancel close invalid load scroll toggle".split(" ").concat(lf));
    function nf(a, b, c) {
      var d = a.type || "unknown-event";
      a.currentTarget = c;
      Ub(d, b, void 0, a);
      a.currentTarget = null;
    }
    function se(a, b) {
      b = 0 !== (b & 4);
      for (var c = 0; c < a.length; c++) {
        var d = a[c], e = d.event;
        d = d.listeners;
        a: {
          var f = void 0;
          if (b) for (var g = d.length - 1; 0 <= g; g--) {
            var h = d[g], k = h.instance, l = h.currentTarget;
            h = h.listener;
            if (k !== f && e.isPropagationStopped()) break a;
            nf(e, h, l);
            f = k;
          }
          else for (g = 0; g < d.length; g++) {
            h = d[g];
            k = h.instance;
            l = h.currentTarget;
            h = h.listener;
            if (k !== f && e.isPropagationStopped()) break a;
            nf(e, h, l);
            f = k;
          }
        }
      }
      if (Qb) throw a = Rb, Qb = false, Rb = null, a;
    }
    function D(a, b) {
      var c = b[of];
      void 0 === c && (c = b[of] = /* @__PURE__ */ new Set());
      var d = a + "__bubble";
      c.has(d) || (pf(b, a, 2, false), c.add(d));
    }
    function qf(a, b, c) {
      var d = 0;
      b && (d |= 4);
      pf(c, a, d, b);
    }
    var rf = "_reactListening" + Math.random().toString(36).slice(2);
    function sf(a) {
      if (!a[rf]) {
        a[rf] = true;
        da.forEach(function(b2) {
          "selectionchange" !== b2 && (mf.has(b2) || qf(b2, false, a), qf(b2, true, a));
        });
        var b = 9 === a.nodeType ? a : a.ownerDocument;
        null === b || b[rf] || (b[rf] = true, qf("selectionchange", false, b));
      }
    }
    function pf(a, b, c, d) {
      switch (jd(b)) {
        case 1:
          var e = ed;
          break;
        case 4:
          e = gd;
          break;
        default:
          e = fd;
      }
      c = e.bind(null, b, c, a);
      e = void 0;
      !Lb || "touchstart" !== b && "touchmove" !== b && "wheel" !== b || (e = true);
      d ? void 0 !== e ? a.addEventListener(b, c, { capture: true, passive: e }) : a.addEventListener(b, c, true) : void 0 !== e ? a.addEventListener(b, c, { passive: e }) : a.addEventListener(b, c, false);
    }
    function hd(a, b, c, d, e) {
      var f = d;
      if (0 === (b & 1) && 0 === (b & 2) && null !== d) a: for (; ; ) {
        if (null === d) return;
        var g = d.tag;
        if (3 === g || 4 === g) {
          var h = d.stateNode.containerInfo;
          if (h === e || 8 === h.nodeType && h.parentNode === e) break;
          if (4 === g) for (g = d.return; null !== g; ) {
            var k = g.tag;
            if (3 === k || 4 === k) {
              if (k = g.stateNode.containerInfo, k === e || 8 === k.nodeType && k.parentNode === e) return;
            }
            g = g.return;
          }
          for (; null !== h; ) {
            g = Wc(h);
            if (null === g) return;
            k = g.tag;
            if (5 === k || 6 === k) {
              d = f = g;
              continue a;
            }
            h = h.parentNode;
          }
        }
        d = d.return;
      }
      Jb(function() {
        var d2 = f, e2 = xb(c), g2 = [];
        a: {
          var h2 = df.get(a);
          if (void 0 !== h2) {
            var k2 = td, n = a;
            switch (a) {
              case "keypress":
                if (0 === od(c)) break a;
              case "keydown":
              case "keyup":
                k2 = Rd;
                break;
              case "focusin":
                n = "focus";
                k2 = Fd;
                break;
              case "focusout":
                n = "blur";
                k2 = Fd;
                break;
              case "beforeblur":
              case "afterblur":
                k2 = Fd;
                break;
              case "click":
                if (2 === c.button) break a;
              case "auxclick":
              case "dblclick":
              case "mousedown":
              case "mousemove":
              case "mouseup":
              case "mouseout":
              case "mouseover":
              case "contextmenu":
                k2 = Bd;
                break;
              case "drag":
              case "dragend":
              case "dragenter":
              case "dragexit":
              case "dragleave":
              case "dragover":
              case "dragstart":
              case "drop":
                k2 = Dd;
                break;
              case "touchcancel":
              case "touchend":
              case "touchmove":
              case "touchstart":
                k2 = Vd;
                break;
              case $e:
              case af:
              case bf:
                k2 = Hd;
                break;
              case cf:
                k2 = Xd;
                break;
              case "scroll":
                k2 = vd;
                break;
              case "wheel":
                k2 = Zd;
                break;
              case "copy":
              case "cut":
              case "paste":
                k2 = Jd;
                break;
              case "gotpointercapture":
              case "lostpointercapture":
              case "pointercancel":
              case "pointerdown":
              case "pointermove":
              case "pointerout":
              case "pointerover":
              case "pointerup":
                k2 = Td;
            }
            var t = 0 !== (b & 4), J = !t && "scroll" === a, x = t ? null !== h2 ? h2 + "Capture" : null : h2;
            t = [];
            for (var w = d2, u; null !== w; ) {
              u = w;
              var F = u.stateNode;
              5 === u.tag && null !== F && (u = F, null !== x && (F = Kb(w, x), null != F && t.push(tf(w, F, u))));
              if (J) break;
              w = w.return;
            }
            0 < t.length && (h2 = new k2(h2, n, null, c, e2), g2.push({ event: h2, listeners: t }));
          }
        }
        if (0 === (b & 7)) {
          a: {
            h2 = "mouseover" === a || "pointerover" === a;
            k2 = "mouseout" === a || "pointerout" === a;
            if (h2 && c !== wb && (n = c.relatedTarget || c.fromElement) && (Wc(n) || n[uf])) break a;
            if (k2 || h2) {
              h2 = e2.window === e2 ? e2 : (h2 = e2.ownerDocument) ? h2.defaultView || h2.parentWindow : window;
              if (k2) {
                if (n = c.relatedTarget || c.toElement, k2 = d2, n = n ? Wc(n) : null, null !== n && (J = Vb(n), n !== J || 5 !== n.tag && 6 !== n.tag)) n = null;
              } else k2 = null, n = d2;
              if (k2 !== n) {
                t = Bd;
                F = "onMouseLeave";
                x = "onMouseEnter";
                w = "mouse";
                if ("pointerout" === a || "pointerover" === a) t = Td, F = "onPointerLeave", x = "onPointerEnter", w = "pointer";
                J = null == k2 ? h2 : ue(k2);
                u = null == n ? h2 : ue(n);
                h2 = new t(F, w + "leave", k2, c, e2);
                h2.target = J;
                h2.relatedTarget = u;
                F = null;
                Wc(e2) === d2 && (t = new t(x, w + "enter", n, c, e2), t.target = u, t.relatedTarget = J, F = t);
                J = F;
                if (k2 && n) b: {
                  t = k2;
                  x = n;
                  w = 0;
                  for (u = t; u; u = vf(u)) w++;
                  u = 0;
                  for (F = x; F; F = vf(F)) u++;
                  for (; 0 < w - u; ) t = vf(t), w--;
                  for (; 0 < u - w; ) x = vf(x), u--;
                  for (; w--; ) {
                    if (t === x || null !== x && t === x.alternate) break b;
                    t = vf(t);
                    x = vf(x);
                  }
                  t = null;
                }
                else t = null;
                null !== k2 && wf(g2, h2, k2, t, false);
                null !== n && null !== J && wf(g2, J, n, t, true);
              }
            }
          }
          a: {
            h2 = d2 ? ue(d2) : window;
            k2 = h2.nodeName && h2.nodeName.toLowerCase();
            if ("select" === k2 || "input" === k2 && "file" === h2.type) var na = ve;
            else if (me(h2)) if (we) na = Fe;
            else {
              na = De;
              var xa = Ce;
            }
            else (k2 = h2.nodeName) && "input" === k2.toLowerCase() && ("checkbox" === h2.type || "radio" === h2.type) && (na = Ee);
            if (na && (na = na(a, d2))) {
              ne(g2, na, c, e2);
              break a;
            }
            xa && xa(a, h2, d2);
            "focusout" === a && (xa = h2._wrapperState) && xa.controlled && "number" === h2.type && cb(h2, "number", h2.value);
          }
          xa = d2 ? ue(d2) : window;
          switch (a) {
            case "focusin":
              if (me(xa) || "true" === xa.contentEditable) Qe = xa, Re = d2, Se = null;
              break;
            case "focusout":
              Se = Re = Qe = null;
              break;
            case "mousedown":
              Te = true;
              break;
            case "contextmenu":
            case "mouseup":
            case "dragend":
              Te = false;
              Ue(g2, c, e2);
              break;
            case "selectionchange":
              if (Pe) break;
            case "keydown":
            case "keyup":
              Ue(g2, c, e2);
          }
          var $a;
          if (ae) b: {
            switch (a) {
              case "compositionstart":
                var ba = "onCompositionStart";
                break b;
              case "compositionend":
                ba = "onCompositionEnd";
                break b;
              case "compositionupdate":
                ba = "onCompositionUpdate";
                break b;
            }
            ba = void 0;
          }
          else ie ? ge(a, c) && (ba = "onCompositionEnd") : "keydown" === a && 229 === c.keyCode && (ba = "onCompositionStart");
          ba && (de && "ko" !== c.locale && (ie || "onCompositionStart" !== ba ? "onCompositionEnd" === ba && ie && ($a = nd()) : (kd = e2, ld = "value" in kd ? kd.value : kd.textContent, ie = true)), xa = oe(d2, ba), 0 < xa.length && (ba = new Ld(ba, a, null, c, e2), g2.push({ event: ba, listeners: xa }), $a ? ba.data = $a : ($a = he(c), null !== $a && (ba.data = $a))));
          if ($a = ce ? je(a, c) : ke(a, c)) d2 = oe(d2, "onBeforeInput"), 0 < d2.length && (e2 = new Ld("onBeforeInput", "beforeinput", null, c, e2), g2.push({ event: e2, listeners: d2 }), e2.data = $a);
        }
        se(g2, b);
      });
    }
    function tf(a, b, c) {
      return { instance: a, listener: b, currentTarget: c };
    }
    function oe(a, b) {
      for (var c = b + "Capture", d = []; null !== a; ) {
        var e = a, f = e.stateNode;
        5 === e.tag && null !== f && (e = f, f = Kb(a, c), null != f && d.unshift(tf(a, f, e)), f = Kb(a, b), null != f && d.push(tf(a, f, e)));
        a = a.return;
      }
      return d;
    }
    function vf(a) {
      if (null === a) return null;
      do
        a = a.return;
      while (a && 5 !== a.tag);
      return a ? a : null;
    }
    function wf(a, b, c, d, e) {
      for (var f = b._reactName, g = []; null !== c && c !== d; ) {
        var h = c, k = h.alternate, l = h.stateNode;
        if (null !== k && k === d) break;
        5 === h.tag && null !== l && (h = l, e ? (k = Kb(c, f), null != k && g.unshift(tf(c, k, h))) : e || (k = Kb(c, f), null != k && g.push(tf(c, k, h))));
        c = c.return;
      }
      0 !== g.length && a.push({ event: b, listeners: g });
    }
    var xf = /\r\n?/g;
    var yf = /\u0000|\uFFFD/g;
    function zf(a) {
      return ("string" === typeof a ? a : "" + a).replace(xf, "\n").replace(yf, "");
    }
    function Af(a, b, c) {
      b = zf(b);
      if (zf(a) !== b && c) throw Error(p(425));
    }
    function Bf() {
    }
    var Cf = null;
    var Df = null;
    function Ef(a, b) {
      return "textarea" === a || "noscript" === a || "string" === typeof b.children || "number" === typeof b.children || "object" === typeof b.dangerouslySetInnerHTML && null !== b.dangerouslySetInnerHTML && null != b.dangerouslySetInnerHTML.__html;
    }
    var Ff = "function" === typeof setTimeout ? setTimeout : void 0;
    var Gf = "function" === typeof clearTimeout ? clearTimeout : void 0;
    var Hf = "function" === typeof Promise ? Promise : void 0;
    var Jf = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof Hf ? function(a) {
      return Hf.resolve(null).then(a).catch(If);
    } : Ff;
    function If(a) {
      setTimeout(function() {
        throw a;
      });
    }
    function Kf(a, b) {
      var c = b, d = 0;
      do {
        var e = c.nextSibling;
        a.removeChild(c);
        if (e && 8 === e.nodeType) if (c = e.data, "/$" === c) {
          if (0 === d) {
            a.removeChild(e);
            bd(b);
            return;
          }
          d--;
        } else "$" !== c && "$?" !== c && "$!" !== c || d++;
        c = e;
      } while (c);
      bd(b);
    }
    function Lf(a) {
      for (; null != a; a = a.nextSibling) {
        var b = a.nodeType;
        if (1 === b || 3 === b) break;
        if (8 === b) {
          b = a.data;
          if ("$" === b || "$!" === b || "$?" === b) break;
          if ("/$" === b) return null;
        }
      }
      return a;
    }
    function Mf(a) {
      a = a.previousSibling;
      for (var b = 0; a; ) {
        if (8 === a.nodeType) {
          var c = a.data;
          if ("$" === c || "$!" === c || "$?" === c) {
            if (0 === b) return a;
            b--;
          } else "/$" === c && b++;
        }
        a = a.previousSibling;
      }
      return null;
    }
    var Nf = Math.random().toString(36).slice(2);
    var Of = "__reactFiber$" + Nf;
    var Pf = "__reactProps$" + Nf;
    var uf = "__reactContainer$" + Nf;
    var of = "__reactEvents$" + Nf;
    var Qf = "__reactListeners$" + Nf;
    var Rf = "__reactHandles$" + Nf;
    function Wc(a) {
      var b = a[Of];
      if (b) return b;
      for (var c = a.parentNode; c; ) {
        if (b = c[uf] || c[Of]) {
          c = b.alternate;
          if (null !== b.child || null !== c && null !== c.child) for (a = Mf(a); null !== a; ) {
            if (c = a[Of]) return c;
            a = Mf(a);
          }
          return b;
        }
        a = c;
        c = a.parentNode;
      }
      return null;
    }
    function Cb(a) {
      a = a[Of] || a[uf];
      return !a || 5 !== a.tag && 6 !== a.tag && 13 !== a.tag && 3 !== a.tag ? null : a;
    }
    function ue(a) {
      if (5 === a.tag || 6 === a.tag) return a.stateNode;
      throw Error(p(33));
    }
    function Db(a) {
      return a[Pf] || null;
    }
    var Sf = [];
    var Tf = -1;
    function Uf(a) {
      return { current: a };
    }
    function E(a) {
      0 > Tf || (a.current = Sf[Tf], Sf[Tf] = null, Tf--);
    }
    function G(a, b) {
      Tf++;
      Sf[Tf] = a.current;
      a.current = b;
    }
    var Vf = {};
    var H = Uf(Vf);
    var Wf = Uf(false);
    var Xf = Vf;
    function Yf(a, b) {
      var c = a.type.contextTypes;
      if (!c) return Vf;
      var d = a.stateNode;
      if (d && d.__reactInternalMemoizedUnmaskedChildContext === b) return d.__reactInternalMemoizedMaskedChildContext;
      var e = {}, f;
      for (f in c) e[f] = b[f];
      d && (a = a.stateNode, a.__reactInternalMemoizedUnmaskedChildContext = b, a.__reactInternalMemoizedMaskedChildContext = e);
      return e;
    }
    function Zf(a) {
      a = a.childContextTypes;
      return null !== a && void 0 !== a;
    }
    function $f() {
      E(Wf);
      E(H);
    }
    function ag(a, b, c) {
      if (H.current !== Vf) throw Error(p(168));
      G(H, b);
      G(Wf, c);
    }
    function bg(a, b, c) {
      var d = a.stateNode;
      b = b.childContextTypes;
      if ("function" !== typeof d.getChildContext) return c;
      d = d.getChildContext();
      for (var e in d) if (!(e in b)) throw Error(p(108, Ra(a) || "Unknown", e));
      return A({}, c, d);
    }
    function cg(a) {
      a = (a = a.stateNode) && a.__reactInternalMemoizedMergedChildContext || Vf;
      Xf = H.current;
      G(H, a);
      G(Wf, Wf.current);
      return true;
    }
    function dg(a, b, c) {
      var d = a.stateNode;
      if (!d) throw Error(p(169));
      c ? (a = bg(a, b, Xf), d.__reactInternalMemoizedMergedChildContext = a, E(Wf), E(H), G(H, a)) : E(Wf);
      G(Wf, c);
    }
    var eg = null;
    var fg = false;
    var gg = false;
    function hg(a) {
      null === eg ? eg = [a] : eg.push(a);
    }
    function ig(a) {
      fg = true;
      hg(a);
    }
    function jg() {
      if (!gg && null !== eg) {
        gg = true;
        var a = 0, b = C;
        try {
          var c = eg;
          for (C = 1; a < c.length; a++) {
            var d = c[a];
            do
              d = d(true);
            while (null !== d);
          }
          eg = null;
          fg = false;
        } catch (e) {
          throw null !== eg && (eg = eg.slice(a + 1)), ac(fc, jg), e;
        } finally {
          C = b, gg = false;
        }
      }
      return null;
    }
    var kg = [];
    var lg = 0;
    var mg = null;
    var ng = 0;
    var og = [];
    var pg = 0;
    var qg = null;
    var rg = 1;
    var sg = "";
    function tg(a, b) {
      kg[lg++] = ng;
      kg[lg++] = mg;
      mg = a;
      ng = b;
    }
    function ug(a, b, c) {
      og[pg++] = rg;
      og[pg++] = sg;
      og[pg++] = qg;
      qg = a;
      var d = rg;
      a = sg;
      var e = 32 - oc(d) - 1;
      d &= ~(1 << e);
      c += 1;
      var f = 32 - oc(b) + e;
      if (30 < f) {
        var g = e - e % 5;
        f = (d & (1 << g) - 1).toString(32);
        d >>= g;
        e -= g;
        rg = 1 << 32 - oc(b) + e | c << e | d;
        sg = f + a;
      } else rg = 1 << f | c << e | d, sg = a;
    }
    function vg(a) {
      null !== a.return && (tg(a, 1), ug(a, 1, 0));
    }
    function wg(a) {
      for (; a === mg; ) mg = kg[--lg], kg[lg] = null, ng = kg[--lg], kg[lg] = null;
      for (; a === qg; ) qg = og[--pg], og[pg] = null, sg = og[--pg], og[pg] = null, rg = og[--pg], og[pg] = null;
    }
    var xg = null;
    var yg = null;
    var I = false;
    var zg = null;
    function Ag(a, b) {
      var c = Bg(5, null, null, 0);
      c.elementType = "DELETED";
      c.stateNode = b;
      c.return = a;
      b = a.deletions;
      null === b ? (a.deletions = [c], a.flags |= 16) : b.push(c);
    }
    function Cg(a, b) {
      switch (a.tag) {
        case 5:
          var c = a.type;
          b = 1 !== b.nodeType || c.toLowerCase() !== b.nodeName.toLowerCase() ? null : b;
          return null !== b ? (a.stateNode = b, xg = a, yg = Lf(b.firstChild), true) : false;
        case 6:
          return b = "" === a.pendingProps || 3 !== b.nodeType ? null : b, null !== b ? (a.stateNode = b, xg = a, yg = null, true) : false;
        case 13:
          return b = 8 !== b.nodeType ? null : b, null !== b ? (c = null !== qg ? { id: rg, overflow: sg } : null, a.memoizedState = { dehydrated: b, treeContext: c, retryLane: 1073741824 }, c = Bg(18, null, null, 0), c.stateNode = b, c.return = a, a.child = c, xg = a, yg = null, true) : false;
        default:
          return false;
      }
    }
    function Dg(a) {
      return 0 !== (a.mode & 1) && 0 === (a.flags & 128);
    }
    function Eg(a) {
      if (I) {
        var b = yg;
        if (b) {
          var c = b;
          if (!Cg(a, b)) {
            if (Dg(a)) throw Error(p(418));
            b = Lf(c.nextSibling);
            var d = xg;
            b && Cg(a, b) ? Ag(d, c) : (a.flags = a.flags & -4097 | 2, I = false, xg = a);
          }
        } else {
          if (Dg(a)) throw Error(p(418));
          a.flags = a.flags & -4097 | 2;
          I = false;
          xg = a;
        }
      }
    }
    function Fg(a) {
      for (a = a.return; null !== a && 5 !== a.tag && 3 !== a.tag && 13 !== a.tag; ) a = a.return;
      xg = a;
    }
    function Gg(a) {
      if (a !== xg) return false;
      if (!I) return Fg(a), I = true, false;
      var b;
      (b = 3 !== a.tag) && !(b = 5 !== a.tag) && (b = a.type, b = "head" !== b && "body" !== b && !Ef(a.type, a.memoizedProps));
      if (b && (b = yg)) {
        if (Dg(a)) throw Hg(), Error(p(418));
        for (; b; ) Ag(a, b), b = Lf(b.nextSibling);
      }
      Fg(a);
      if (13 === a.tag) {
        a = a.memoizedState;
        a = null !== a ? a.dehydrated : null;
        if (!a) throw Error(p(317));
        a: {
          a = a.nextSibling;
          for (b = 0; a; ) {
            if (8 === a.nodeType) {
              var c = a.data;
              if ("/$" === c) {
                if (0 === b) {
                  yg = Lf(a.nextSibling);
                  break a;
                }
                b--;
              } else "$" !== c && "$!" !== c && "$?" !== c || b++;
            }
            a = a.nextSibling;
          }
          yg = null;
        }
      } else yg = xg ? Lf(a.stateNode.nextSibling) : null;
      return true;
    }
    function Hg() {
      for (var a = yg; a; ) a = Lf(a.nextSibling);
    }
    function Ig() {
      yg = xg = null;
      I = false;
    }
    function Jg(a) {
      null === zg ? zg = [a] : zg.push(a);
    }
    var Kg = ua.ReactCurrentBatchConfig;
    function Lg(a, b, c) {
      a = c.ref;
      if (null !== a && "function" !== typeof a && "object" !== typeof a) {
        if (c._owner) {
          c = c._owner;
          if (c) {
            if (1 !== c.tag) throw Error(p(309));
            var d = c.stateNode;
          }
          if (!d) throw Error(p(147, a));
          var e = d, f = "" + a;
          if (null !== b && null !== b.ref && "function" === typeof b.ref && b.ref._stringRef === f) return b.ref;
          b = function(a2) {
            var b2 = e.refs;
            null === a2 ? delete b2[f] : b2[f] = a2;
          };
          b._stringRef = f;
          return b;
        }
        if ("string" !== typeof a) throw Error(p(284));
        if (!c._owner) throw Error(p(290, a));
      }
      return a;
    }
    function Mg(a, b) {
      a = Object.prototype.toString.call(b);
      throw Error(p(31, "[object Object]" === a ? "object with keys {" + Object.keys(b).join(", ") + "}" : a));
    }
    function Ng(a) {
      var b = a._init;
      return b(a._payload);
    }
    function Og(a) {
      function b(b2, c2) {
        if (a) {
          var d2 = b2.deletions;
          null === d2 ? (b2.deletions = [c2], b2.flags |= 16) : d2.push(c2);
        }
      }
      function c(c2, d2) {
        if (!a) return null;
        for (; null !== d2; ) b(c2, d2), d2 = d2.sibling;
        return null;
      }
      function d(a2, b2) {
        for (a2 = /* @__PURE__ */ new Map(); null !== b2; ) null !== b2.key ? a2.set(b2.key, b2) : a2.set(b2.index, b2), b2 = b2.sibling;
        return a2;
      }
      function e(a2, b2) {
        a2 = Pg(a2, b2);
        a2.index = 0;
        a2.sibling = null;
        return a2;
      }
      function f(b2, c2, d2) {
        b2.index = d2;
        if (!a) return b2.flags |= 1048576, c2;
        d2 = b2.alternate;
        if (null !== d2) return d2 = d2.index, d2 < c2 ? (b2.flags |= 2, c2) : d2;
        b2.flags |= 2;
        return c2;
      }
      function g(b2) {
        a && null === b2.alternate && (b2.flags |= 2);
        return b2;
      }
      function h(a2, b2, c2, d2) {
        if (null === b2 || 6 !== b2.tag) return b2 = Qg(c2, a2.mode, d2), b2.return = a2, b2;
        b2 = e(b2, c2);
        b2.return = a2;
        return b2;
      }
      function k(a2, b2, c2, d2) {
        var f2 = c2.type;
        if (f2 === ya) return m(a2, b2, c2.props.children, d2, c2.key);
        if (null !== b2 && (b2.elementType === f2 || "object" === typeof f2 && null !== f2 && f2.$$typeof === Ha && Ng(f2) === b2.type)) return d2 = e(b2, c2.props), d2.ref = Lg(a2, b2, c2), d2.return = a2, d2;
        d2 = Rg(c2.type, c2.key, c2.props, null, a2.mode, d2);
        d2.ref = Lg(a2, b2, c2);
        d2.return = a2;
        return d2;
      }
      function l(a2, b2, c2, d2) {
        if (null === b2 || 4 !== b2.tag || b2.stateNode.containerInfo !== c2.containerInfo || b2.stateNode.implementation !== c2.implementation) return b2 = Sg(c2, a2.mode, d2), b2.return = a2, b2;
        b2 = e(b2, c2.children || []);
        b2.return = a2;
        return b2;
      }
      function m(a2, b2, c2, d2, f2) {
        if (null === b2 || 7 !== b2.tag) return b2 = Tg(c2, a2.mode, d2, f2), b2.return = a2, b2;
        b2 = e(b2, c2);
        b2.return = a2;
        return b2;
      }
      function q(a2, b2, c2) {
        if ("string" === typeof b2 && "" !== b2 || "number" === typeof b2) return b2 = Qg("" + b2, a2.mode, c2), b2.return = a2, b2;
        if ("object" === typeof b2 && null !== b2) {
          switch (b2.$$typeof) {
            case va:
              return c2 = Rg(b2.type, b2.key, b2.props, null, a2.mode, c2), c2.ref = Lg(a2, null, b2), c2.return = a2, c2;
            case wa:
              return b2 = Sg(b2, a2.mode, c2), b2.return = a2, b2;
            case Ha:
              var d2 = b2._init;
              return q(a2, d2(b2._payload), c2);
          }
          if (eb(b2) || Ka(b2)) return b2 = Tg(b2, a2.mode, c2, null), b2.return = a2, b2;
          Mg(a2, b2);
        }
        return null;
      }
      function r(a2, b2, c2, d2) {
        var e2 = null !== b2 ? b2.key : null;
        if ("string" === typeof c2 && "" !== c2 || "number" === typeof c2) return null !== e2 ? null : h(a2, b2, "" + c2, d2);
        if ("object" === typeof c2 && null !== c2) {
          switch (c2.$$typeof) {
            case va:
              return c2.key === e2 ? k(a2, b2, c2, d2) : null;
            case wa:
              return c2.key === e2 ? l(a2, b2, c2, d2) : null;
            case Ha:
              return e2 = c2._init, r(
                a2,
                b2,
                e2(c2._payload),
                d2
              );
          }
          if (eb(c2) || Ka(c2)) return null !== e2 ? null : m(a2, b2, c2, d2, null);
          Mg(a2, c2);
        }
        return null;
      }
      function y(a2, b2, c2, d2, e2) {
        if ("string" === typeof d2 && "" !== d2 || "number" === typeof d2) return a2 = a2.get(c2) || null, h(b2, a2, "" + d2, e2);
        if ("object" === typeof d2 && null !== d2) {
          switch (d2.$$typeof) {
            case va:
              return a2 = a2.get(null === d2.key ? c2 : d2.key) || null, k(b2, a2, d2, e2);
            case wa:
              return a2 = a2.get(null === d2.key ? c2 : d2.key) || null, l(b2, a2, d2, e2);
            case Ha:
              var f2 = d2._init;
              return y(a2, b2, c2, f2(d2._payload), e2);
          }
          if (eb(d2) || Ka(d2)) return a2 = a2.get(c2) || null, m(b2, a2, d2, e2, null);
          Mg(b2, d2);
        }
        return null;
      }
      function n(e2, g2, h2, k2) {
        for (var l2 = null, m2 = null, u = g2, w = g2 = 0, x = null; null !== u && w < h2.length; w++) {
          u.index > w ? (x = u, u = null) : x = u.sibling;
          var n2 = r(e2, u, h2[w], k2);
          if (null === n2) {
            null === u && (u = x);
            break;
          }
          a && u && null === n2.alternate && b(e2, u);
          g2 = f(n2, g2, w);
          null === m2 ? l2 = n2 : m2.sibling = n2;
          m2 = n2;
          u = x;
        }
        if (w === h2.length) return c(e2, u), I && tg(e2, w), l2;
        if (null === u) {
          for (; w < h2.length; w++) u = q(e2, h2[w], k2), null !== u && (g2 = f(u, g2, w), null === m2 ? l2 = u : m2.sibling = u, m2 = u);
          I && tg(e2, w);
          return l2;
        }
        for (u = d(e2, u); w < h2.length; w++) x = y(u, e2, w, h2[w], k2), null !== x && (a && null !== x.alternate && u.delete(null === x.key ? w : x.key), g2 = f(x, g2, w), null === m2 ? l2 = x : m2.sibling = x, m2 = x);
        a && u.forEach(function(a2) {
          return b(e2, a2);
        });
        I && tg(e2, w);
        return l2;
      }
      function t(e2, g2, h2, k2) {
        var l2 = Ka(h2);
        if ("function" !== typeof l2) throw Error(p(150));
        h2 = l2.call(h2);
        if (null == h2) throw Error(p(151));
        for (var u = l2 = null, m2 = g2, w = g2 = 0, x = null, n2 = h2.next(); null !== m2 && !n2.done; w++, n2 = h2.next()) {
          m2.index > w ? (x = m2, m2 = null) : x = m2.sibling;
          var t2 = r(e2, m2, n2.value, k2);
          if (null === t2) {
            null === m2 && (m2 = x);
            break;
          }
          a && m2 && null === t2.alternate && b(e2, m2);
          g2 = f(t2, g2, w);
          null === u ? l2 = t2 : u.sibling = t2;
          u = t2;
          m2 = x;
        }
        if (n2.done) return c(
          e2,
          m2
        ), I && tg(e2, w), l2;
        if (null === m2) {
          for (; !n2.done; w++, n2 = h2.next()) n2 = q(e2, n2.value, k2), null !== n2 && (g2 = f(n2, g2, w), null === u ? l2 = n2 : u.sibling = n2, u = n2);
          I && tg(e2, w);
          return l2;
        }
        for (m2 = d(e2, m2); !n2.done; w++, n2 = h2.next()) n2 = y(m2, e2, w, n2.value, k2), null !== n2 && (a && null !== n2.alternate && m2.delete(null === n2.key ? w : n2.key), g2 = f(n2, g2, w), null === u ? l2 = n2 : u.sibling = n2, u = n2);
        a && m2.forEach(function(a2) {
          return b(e2, a2);
        });
        I && tg(e2, w);
        return l2;
      }
      function J(a2, d2, f2, h2) {
        "object" === typeof f2 && null !== f2 && f2.type === ya && null === f2.key && (f2 = f2.props.children);
        if ("object" === typeof f2 && null !== f2) {
          switch (f2.$$typeof) {
            case va:
              a: {
                for (var k2 = f2.key, l2 = d2; null !== l2; ) {
                  if (l2.key === k2) {
                    k2 = f2.type;
                    if (k2 === ya) {
                      if (7 === l2.tag) {
                        c(a2, l2.sibling);
                        d2 = e(l2, f2.props.children);
                        d2.return = a2;
                        a2 = d2;
                        break a;
                      }
                    } else if (l2.elementType === k2 || "object" === typeof k2 && null !== k2 && k2.$$typeof === Ha && Ng(k2) === l2.type) {
                      c(a2, l2.sibling);
                      d2 = e(l2, f2.props);
                      d2.ref = Lg(a2, l2, f2);
                      d2.return = a2;
                      a2 = d2;
                      break a;
                    }
                    c(a2, l2);
                    break;
                  } else b(a2, l2);
                  l2 = l2.sibling;
                }
                f2.type === ya ? (d2 = Tg(f2.props.children, a2.mode, h2, f2.key), d2.return = a2, a2 = d2) : (h2 = Rg(f2.type, f2.key, f2.props, null, a2.mode, h2), h2.ref = Lg(a2, d2, f2), h2.return = a2, a2 = h2);
              }
              return g(a2);
            case wa:
              a: {
                for (l2 = f2.key; null !== d2; ) {
                  if (d2.key === l2) if (4 === d2.tag && d2.stateNode.containerInfo === f2.containerInfo && d2.stateNode.implementation === f2.implementation) {
                    c(a2, d2.sibling);
                    d2 = e(d2, f2.children || []);
                    d2.return = a2;
                    a2 = d2;
                    break a;
                  } else {
                    c(a2, d2);
                    break;
                  }
                  else b(a2, d2);
                  d2 = d2.sibling;
                }
                d2 = Sg(f2, a2.mode, h2);
                d2.return = a2;
                a2 = d2;
              }
              return g(a2);
            case Ha:
              return l2 = f2._init, J(a2, d2, l2(f2._payload), h2);
          }
          if (eb(f2)) return n(a2, d2, f2, h2);
          if (Ka(f2)) return t(a2, d2, f2, h2);
          Mg(a2, f2);
        }
        return "string" === typeof f2 && "" !== f2 || "number" === typeof f2 ? (f2 = "" + f2, null !== d2 && 6 === d2.tag ? (c(a2, d2.sibling), d2 = e(d2, f2), d2.return = a2, a2 = d2) : (c(a2, d2), d2 = Qg(f2, a2.mode, h2), d2.return = a2, a2 = d2), g(a2)) : c(a2, d2);
      }
      return J;
    }
    var Ug = Og(true);
    var Vg = Og(false);
    var Wg = Uf(null);
    var Xg = null;
    var Yg = null;
    var Zg = null;
    function $g() {
      Zg = Yg = Xg = null;
    }
    function ah(a) {
      var b = Wg.current;
      E(Wg);
      a._currentValue = b;
    }
    function bh(a, b, c) {
      for (; null !== a; ) {
        var d = a.alternate;
        (a.childLanes & b) !== b ? (a.childLanes |= b, null !== d && (d.childLanes |= b)) : null !== d && (d.childLanes & b) !== b && (d.childLanes |= b);
        if (a === c) break;
        a = a.return;
      }
    }
    function ch(a, b) {
      Xg = a;
      Zg = Yg = null;
      a = a.dependencies;
      null !== a && null !== a.firstContext && (0 !== (a.lanes & b) && (dh = true), a.firstContext = null);
    }
    function eh(a) {
      var b = a._currentValue;
      if (Zg !== a) if (a = { context: a, memoizedValue: b, next: null }, null === Yg) {
        if (null === Xg) throw Error(p(308));
        Yg = a;
        Xg.dependencies = { lanes: 0, firstContext: a };
      } else Yg = Yg.next = a;
      return b;
    }
    var fh = null;
    function gh(a) {
      null === fh ? fh = [a] : fh.push(a);
    }
    function hh(a, b, c, d) {
      var e = b.interleaved;
      null === e ? (c.next = c, gh(b)) : (c.next = e.next, e.next = c);
      b.interleaved = c;
      return ih(a, d);
    }
    function ih(a, b) {
      a.lanes |= b;
      var c = a.alternate;
      null !== c && (c.lanes |= b);
      c = a;
      for (a = a.return; null !== a; ) a.childLanes |= b, c = a.alternate, null !== c && (c.childLanes |= b), c = a, a = a.return;
      return 3 === c.tag ? c.stateNode : null;
    }
    var jh = false;
    function kh(a) {
      a.updateQueue = { baseState: a.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
    }
    function lh(a, b) {
      a = a.updateQueue;
      b.updateQueue === a && (b.updateQueue = { baseState: a.baseState, firstBaseUpdate: a.firstBaseUpdate, lastBaseUpdate: a.lastBaseUpdate, shared: a.shared, effects: a.effects });
    }
    function mh(a, b) {
      return { eventTime: a, lane: b, tag: 0, payload: null, callback: null, next: null };
    }
    function nh(a, b, c) {
      var d = a.updateQueue;
      if (null === d) return null;
      d = d.shared;
      if (0 !== (K & 2)) {
        var e = d.pending;
        null === e ? b.next = b : (b.next = e.next, e.next = b);
        d.pending = b;
        return ih(a, c);
      }
      e = d.interleaved;
      null === e ? (b.next = b, gh(d)) : (b.next = e.next, e.next = b);
      d.interleaved = b;
      return ih(a, c);
    }
    function oh(a, b, c) {
      b = b.updateQueue;
      if (null !== b && (b = b.shared, 0 !== (c & 4194240))) {
        var d = b.lanes;
        d &= a.pendingLanes;
        c |= d;
        b.lanes = c;
        Cc(a, c);
      }
    }
    function ph(a, b) {
      var c = a.updateQueue, d = a.alternate;
      if (null !== d && (d = d.updateQueue, c === d)) {
        var e = null, f = null;
        c = c.firstBaseUpdate;
        if (null !== c) {
          do {
            var g = { eventTime: c.eventTime, lane: c.lane, tag: c.tag, payload: c.payload, callback: c.callback, next: null };
            null === f ? e = f = g : f = f.next = g;
            c = c.next;
          } while (null !== c);
          null === f ? e = f = b : f = f.next = b;
        } else e = f = b;
        c = { baseState: d.baseState, firstBaseUpdate: e, lastBaseUpdate: f, shared: d.shared, effects: d.effects };
        a.updateQueue = c;
        return;
      }
      a = c.lastBaseUpdate;
      null === a ? c.firstBaseUpdate = b : a.next = b;
      c.lastBaseUpdate = b;
    }
    function qh(a, b, c, d) {
      var e = a.updateQueue;
      jh = false;
      var f = e.firstBaseUpdate, g = e.lastBaseUpdate, h = e.shared.pending;
      if (null !== h) {
        e.shared.pending = null;
        var k = h, l = k.next;
        k.next = null;
        null === g ? f = l : g.next = l;
        g = k;
        var m = a.alternate;
        null !== m && (m = m.updateQueue, h = m.lastBaseUpdate, h !== g && (null === h ? m.firstBaseUpdate = l : h.next = l, m.lastBaseUpdate = k));
      }
      if (null !== f) {
        var q = e.baseState;
        g = 0;
        m = l = k = null;
        h = f;
        do {
          var r = h.lane, y = h.eventTime;
          if ((d & r) === r) {
            null !== m && (m = m.next = {
              eventTime: y,
              lane: 0,
              tag: h.tag,
              payload: h.payload,
              callback: h.callback,
              next: null
            });
            a: {
              var n = a, t = h;
              r = b;
              y = c;
              switch (t.tag) {
                case 1:
                  n = t.payload;
                  if ("function" === typeof n) {
                    q = n.call(y, q, r);
                    break a;
                  }
                  q = n;
                  break a;
                case 3:
                  n.flags = n.flags & -65537 | 128;
                case 0:
                  n = t.payload;
                  r = "function" === typeof n ? n.call(y, q, r) : n;
                  if (null === r || void 0 === r) break a;
                  q = A({}, q, r);
                  break a;
                case 2:
                  jh = true;
              }
            }
            null !== h.callback && 0 !== h.lane && (a.flags |= 64, r = e.effects, null === r ? e.effects = [h] : r.push(h));
          } else y = { eventTime: y, lane: r, tag: h.tag, payload: h.payload, callback: h.callback, next: null }, null === m ? (l = m = y, k = q) : m = m.next = y, g |= r;
          h = h.next;
          if (null === h) if (h = e.shared.pending, null === h) break;
          else r = h, h = r.next, r.next = null, e.lastBaseUpdate = r, e.shared.pending = null;
        } while (1);
        null === m && (k = q);
        e.baseState = k;
        e.firstBaseUpdate = l;
        e.lastBaseUpdate = m;
        b = e.shared.interleaved;
        if (null !== b) {
          e = b;
          do
            g |= e.lane, e = e.next;
          while (e !== b);
        } else null === f && (e.shared.lanes = 0);
        rh |= g;
        a.lanes = g;
        a.memoizedState = q;
      }
    }
    function sh(a, b, c) {
      a = b.effects;
      b.effects = null;
      if (null !== a) for (b = 0; b < a.length; b++) {
        var d = a[b], e = d.callback;
        if (null !== e) {
          d.callback = null;
          d = c;
          if ("function" !== typeof e) throw Error(p(191, e));
          e.call(d);
        }
      }
    }
    var th = {};
    var uh = Uf(th);
    var vh = Uf(th);
    var wh = Uf(th);
    function xh(a) {
      if (a === th) throw Error(p(174));
      return a;
    }
    function yh(a, b) {
      G(wh, b);
      G(vh, a);
      G(uh, th);
      a = b.nodeType;
      switch (a) {
        case 9:
        case 11:
          b = (b = b.documentElement) ? b.namespaceURI : lb(null, "");
          break;
        default:
          a = 8 === a ? b.parentNode : b, b = a.namespaceURI || null, a = a.tagName, b = lb(b, a);
      }
      E(uh);
      G(uh, b);
    }
    function zh() {
      E(uh);
      E(vh);
      E(wh);
    }
    function Ah(a) {
      xh(wh.current);
      var b = xh(uh.current);
      var c = lb(b, a.type);
      b !== c && (G(vh, a), G(uh, c));
    }
    function Bh(a) {
      vh.current === a && (E(uh), E(vh));
    }
    var L = Uf(0);
    function Ch(a) {
      for (var b = a; null !== b; ) {
        if (13 === b.tag) {
          var c = b.memoizedState;
          if (null !== c && (c = c.dehydrated, null === c || "$?" === c.data || "$!" === c.data)) return b;
        } else if (19 === b.tag && void 0 !== b.memoizedProps.revealOrder) {
          if (0 !== (b.flags & 128)) return b;
        } else if (null !== b.child) {
          b.child.return = b;
          b = b.child;
          continue;
        }
        if (b === a) break;
        for (; null === b.sibling; ) {
          if (null === b.return || b.return === a) return null;
          b = b.return;
        }
        b.sibling.return = b.return;
        b = b.sibling;
      }
      return null;
    }
    var Dh = [];
    function Eh() {
      for (var a = 0; a < Dh.length; a++) Dh[a]._workInProgressVersionPrimary = null;
      Dh.length = 0;
    }
    var Fh = ua.ReactCurrentDispatcher;
    var Gh = ua.ReactCurrentBatchConfig;
    var Hh = 0;
    var M = null;
    var N = null;
    var O = null;
    var Ih = false;
    var Jh = false;
    var Kh = 0;
    var Lh = 0;
    function P() {
      throw Error(p(321));
    }
    function Mh(a, b) {
      if (null === b) return false;
      for (var c = 0; c < b.length && c < a.length; c++) if (!He(a[c], b[c])) return false;
      return true;
    }
    function Nh(a, b, c, d, e, f) {
      Hh = f;
      M = b;
      b.memoizedState = null;
      b.updateQueue = null;
      b.lanes = 0;
      Fh.current = null === a || null === a.memoizedState ? Oh : Ph;
      a = c(d, e);
      if (Jh) {
        f = 0;
        do {
          Jh = false;
          Kh = 0;
          if (25 <= f) throw Error(p(301));
          f += 1;
          O = N = null;
          b.updateQueue = null;
          Fh.current = Qh;
          a = c(d, e);
        } while (Jh);
      }
      Fh.current = Rh;
      b = null !== N && null !== N.next;
      Hh = 0;
      O = N = M = null;
      Ih = false;
      if (b) throw Error(p(300));
      return a;
    }
    function Sh() {
      var a = 0 !== Kh;
      Kh = 0;
      return a;
    }
    function Th() {
      var a = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
      null === O ? M.memoizedState = O = a : O = O.next = a;
      return O;
    }
    function Uh() {
      if (null === N) {
        var a = M.alternate;
        a = null !== a ? a.memoizedState : null;
      } else a = N.next;
      var b = null === O ? M.memoizedState : O.next;
      if (null !== b) O = b, N = a;
      else {
        if (null === a) throw Error(p(310));
        N = a;
        a = { memoizedState: N.memoizedState, baseState: N.baseState, baseQueue: N.baseQueue, queue: N.queue, next: null };
        null === O ? M.memoizedState = O = a : O = O.next = a;
      }
      return O;
    }
    function Vh(a, b) {
      return "function" === typeof b ? b(a) : b;
    }
    function Wh(a) {
      var b = Uh(), c = b.queue;
      if (null === c) throw Error(p(311));
      c.lastRenderedReducer = a;
      var d = N, e = d.baseQueue, f = c.pending;
      if (null !== f) {
        if (null !== e) {
          var g = e.next;
          e.next = f.next;
          f.next = g;
        }
        d.baseQueue = e = f;
        c.pending = null;
      }
      if (null !== e) {
        f = e.next;
        d = d.baseState;
        var h = g = null, k = null, l = f;
        do {
          var m = l.lane;
          if ((Hh & m) === m) null !== k && (k = k.next = { lane: 0, action: l.action, hasEagerState: l.hasEagerState, eagerState: l.eagerState, next: null }), d = l.hasEagerState ? l.eagerState : a(d, l.action);
          else {
            var q = {
              lane: m,
              action: l.action,
              hasEagerState: l.hasEagerState,
              eagerState: l.eagerState,
              next: null
            };
            null === k ? (h = k = q, g = d) : k = k.next = q;
            M.lanes |= m;
            rh |= m;
          }
          l = l.next;
        } while (null !== l && l !== f);
        null === k ? g = d : k.next = h;
        He(d, b.memoizedState) || (dh = true);
        b.memoizedState = d;
        b.baseState = g;
        b.baseQueue = k;
        c.lastRenderedState = d;
      }
      a = c.interleaved;
      if (null !== a) {
        e = a;
        do
          f = e.lane, M.lanes |= f, rh |= f, e = e.next;
        while (e !== a);
      } else null === e && (c.lanes = 0);
      return [b.memoizedState, c.dispatch];
    }
    function Xh(a) {
      var b = Uh(), c = b.queue;
      if (null === c) throw Error(p(311));
      c.lastRenderedReducer = a;
      var d = c.dispatch, e = c.pending, f = b.memoizedState;
      if (null !== e) {
        c.pending = null;
        var g = e = e.next;
        do
          f = a(f, g.action), g = g.next;
        while (g !== e);
        He(f, b.memoizedState) || (dh = true);
        b.memoizedState = f;
        null === b.baseQueue && (b.baseState = f);
        c.lastRenderedState = f;
      }
      return [f, d];
    }
    function Yh() {
    }
    function Zh(a, b) {
      var c = M, d = Uh(), e = b(), f = !He(d.memoizedState, e);
      f && (d.memoizedState = e, dh = true);
      d = d.queue;
      $h(ai.bind(null, c, d, a), [a]);
      if (d.getSnapshot !== b || f || null !== O && O.memoizedState.tag & 1) {
        c.flags |= 2048;
        bi(9, ci.bind(null, c, d, e, b), void 0, null);
        if (null === Q) throw Error(p(349));
        0 !== (Hh & 30) || di(c, b, e);
      }
      return e;
    }
    function di(a, b, c) {
      a.flags |= 16384;
      a = { getSnapshot: b, value: c };
      b = M.updateQueue;
      null === b ? (b = { lastEffect: null, stores: null }, M.updateQueue = b, b.stores = [a]) : (c = b.stores, null === c ? b.stores = [a] : c.push(a));
    }
    function ci(a, b, c, d) {
      b.value = c;
      b.getSnapshot = d;
      ei(b) && fi(a);
    }
    function ai(a, b, c) {
      return c(function() {
        ei(b) && fi(a);
      });
    }
    function ei(a) {
      var b = a.getSnapshot;
      a = a.value;
      try {
        var c = b();
        return !He(a, c);
      } catch (d) {
        return true;
      }
    }
    function fi(a) {
      var b = ih(a, 1);
      null !== b && gi(b, a, 1, -1);
    }
    function hi(a) {
      var b = Th();
      "function" === typeof a && (a = a());
      b.memoizedState = b.baseState = a;
      a = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: Vh, lastRenderedState: a };
      b.queue = a;
      a = a.dispatch = ii.bind(null, M, a);
      return [b.memoizedState, a];
    }
    function bi(a, b, c, d) {
      a = { tag: a, create: b, destroy: c, deps: d, next: null };
      b = M.updateQueue;
      null === b ? (b = { lastEffect: null, stores: null }, M.updateQueue = b, b.lastEffect = a.next = a) : (c = b.lastEffect, null === c ? b.lastEffect = a.next = a : (d = c.next, c.next = a, a.next = d, b.lastEffect = a));
      return a;
    }
    function ji() {
      return Uh().memoizedState;
    }
    function ki(a, b, c, d) {
      var e = Th();
      M.flags |= a;
      e.memoizedState = bi(1 | b, c, void 0, void 0 === d ? null : d);
    }
    function li(a, b, c, d) {
      var e = Uh();
      d = void 0 === d ? null : d;
      var f = void 0;
      if (null !== N) {
        var g = N.memoizedState;
        f = g.destroy;
        if (null !== d && Mh(d, g.deps)) {
          e.memoizedState = bi(b, c, f, d);
          return;
        }
      }
      M.flags |= a;
      e.memoizedState = bi(1 | b, c, f, d);
    }
    function mi(a, b) {
      return ki(8390656, 8, a, b);
    }
    function $h(a, b) {
      return li(2048, 8, a, b);
    }
    function ni(a, b) {
      return li(4, 2, a, b);
    }
    function oi(a, b) {
      return li(4, 4, a, b);
    }
    function pi(a, b) {
      if ("function" === typeof b) return a = a(), b(a), function() {
        b(null);
      };
      if (null !== b && void 0 !== b) return a = a(), b.current = a, function() {
        b.current = null;
      };
    }
    function qi(a, b, c) {
      c = null !== c && void 0 !== c ? c.concat([a]) : null;
      return li(4, 4, pi.bind(null, b, a), c);
    }
    function ri() {
    }
    function si(a, b) {
      var c = Uh();
      b = void 0 === b ? null : b;
      var d = c.memoizedState;
      if (null !== d && null !== b && Mh(b, d[1])) return d[0];
      c.memoizedState = [a, b];
      return a;
    }
    function ti(a, b) {
      var c = Uh();
      b = void 0 === b ? null : b;
      var d = c.memoizedState;
      if (null !== d && null !== b && Mh(b, d[1])) return d[0];
      a = a();
      c.memoizedState = [a, b];
      return a;
    }
    function ui(a, b, c) {
      if (0 === (Hh & 21)) return a.baseState && (a.baseState = false, dh = true), a.memoizedState = c;
      He(c, b) || (c = yc(), M.lanes |= c, rh |= c, a.baseState = true);
      return b;
    }
    function vi(a, b) {
      var c = C;
      C = 0 !== c && 4 > c ? c : 4;
      a(true);
      var d = Gh.transition;
      Gh.transition = {};
      try {
        a(false), b();
      } finally {
        C = c, Gh.transition = d;
      }
    }
    function wi() {
      return Uh().memoizedState;
    }
    function xi(a, b, c) {
      var d = yi(a);
      c = { lane: d, action: c, hasEagerState: false, eagerState: null, next: null };
      if (zi(a)) Ai(b, c);
      else if (c = hh(a, b, c, d), null !== c) {
        var e = R();
        gi(c, a, d, e);
        Bi(c, b, d);
      }
    }
    function ii(a, b, c) {
      var d = yi(a), e = { lane: d, action: c, hasEagerState: false, eagerState: null, next: null };
      if (zi(a)) Ai(b, e);
      else {
        var f = a.alternate;
        if (0 === a.lanes && (null === f || 0 === f.lanes) && (f = b.lastRenderedReducer, null !== f)) try {
          var g = b.lastRenderedState, h = f(g, c);
          e.hasEagerState = true;
          e.eagerState = h;
          if (He(h, g)) {
            var k = b.interleaved;
            null === k ? (e.next = e, gh(b)) : (e.next = k.next, k.next = e);
            b.interleaved = e;
            return;
          }
        } catch (l) {
        } finally {
        }
        c = hh(a, b, e, d);
        null !== c && (e = R(), gi(c, a, d, e), Bi(c, b, d));
      }
    }
    function zi(a) {
      var b = a.alternate;
      return a === M || null !== b && b === M;
    }
    function Ai(a, b) {
      Jh = Ih = true;
      var c = a.pending;
      null === c ? b.next = b : (b.next = c.next, c.next = b);
      a.pending = b;
    }
    function Bi(a, b, c) {
      if (0 !== (c & 4194240)) {
        var d = b.lanes;
        d &= a.pendingLanes;
        c |= d;
        b.lanes = c;
        Cc(a, c);
      }
    }
    var Rh = { readContext: eh, useCallback: P, useContext: P, useEffect: P, useImperativeHandle: P, useInsertionEffect: P, useLayoutEffect: P, useMemo: P, useReducer: P, useRef: P, useState: P, useDebugValue: P, useDeferredValue: P, useTransition: P, useMutableSource: P, useSyncExternalStore: P, useId: P, unstable_isNewReconciler: false };
    var Oh = { readContext: eh, useCallback: function(a, b) {
      Th().memoizedState = [a, void 0 === b ? null : b];
      return a;
    }, useContext: eh, useEffect: mi, useImperativeHandle: function(a, b, c) {
      c = null !== c && void 0 !== c ? c.concat([a]) : null;
      return ki(
        4194308,
        4,
        pi.bind(null, b, a),
        c
      );
    }, useLayoutEffect: function(a, b) {
      return ki(4194308, 4, a, b);
    }, useInsertionEffect: function(a, b) {
      return ki(4, 2, a, b);
    }, useMemo: function(a, b) {
      var c = Th();
      b = void 0 === b ? null : b;
      a = a();
      c.memoizedState = [a, b];
      return a;
    }, useReducer: function(a, b, c) {
      var d = Th();
      b = void 0 !== c ? c(b) : b;
      d.memoizedState = d.baseState = b;
      a = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: a, lastRenderedState: b };
      d.queue = a;
      a = a.dispatch = xi.bind(null, M, a);
      return [d.memoizedState, a];
    }, useRef: function(a) {
      var b = Th();
      a = { current: a };
      return b.memoizedState = a;
    }, useState: hi, useDebugValue: ri, useDeferredValue: function(a) {
      return Th().memoizedState = a;
    }, useTransition: function() {
      var a = hi(false), b = a[0];
      a = vi.bind(null, a[1]);
      Th().memoizedState = a;
      return [b, a];
    }, useMutableSource: function() {
    }, useSyncExternalStore: function(a, b, c) {
      var d = M, e = Th();
      if (I) {
        if (void 0 === c) throw Error(p(407));
        c = c();
      } else {
        c = b();
        if (null === Q) throw Error(p(349));
        0 !== (Hh & 30) || di(d, b, c);
      }
      e.memoizedState = c;
      var f = { value: c, getSnapshot: b };
      e.queue = f;
      mi(ai.bind(
        null,
        d,
        f,
        a
      ), [a]);
      d.flags |= 2048;
      bi(9, ci.bind(null, d, f, c, b), void 0, null);
      return c;
    }, useId: function() {
      var a = Th(), b = Q.identifierPrefix;
      if (I) {
        var c = sg;
        var d = rg;
        c = (d & ~(1 << 32 - oc(d) - 1)).toString(32) + c;
        b = ":" + b + "R" + c;
        c = Kh++;
        0 < c && (b += "H" + c.toString(32));
        b += ":";
      } else c = Lh++, b = ":" + b + "r" + c.toString(32) + ":";
      return a.memoizedState = b;
    }, unstable_isNewReconciler: false };
    var Ph = {
      readContext: eh,
      useCallback: si,
      useContext: eh,
      useEffect: $h,
      useImperativeHandle: qi,
      useInsertionEffect: ni,
      useLayoutEffect: oi,
      useMemo: ti,
      useReducer: Wh,
      useRef: ji,
      useState: function() {
        return Wh(Vh);
      },
      useDebugValue: ri,
      useDeferredValue: function(a) {
        var b = Uh();
        return ui(b, N.memoizedState, a);
      },
      useTransition: function() {
        var a = Wh(Vh)[0], b = Uh().memoizedState;
        return [a, b];
      },
      useMutableSource: Yh,
      useSyncExternalStore: Zh,
      useId: wi,
      unstable_isNewReconciler: false
    };
    var Qh = { readContext: eh, useCallback: si, useContext: eh, useEffect: $h, useImperativeHandle: qi, useInsertionEffect: ni, useLayoutEffect: oi, useMemo: ti, useReducer: Xh, useRef: ji, useState: function() {
      return Xh(Vh);
    }, useDebugValue: ri, useDeferredValue: function(a) {
      var b = Uh();
      return null === N ? b.memoizedState = a : ui(b, N.memoizedState, a);
    }, useTransition: function() {
      var a = Xh(Vh)[0], b = Uh().memoizedState;
      return [a, b];
    }, useMutableSource: Yh, useSyncExternalStore: Zh, useId: wi, unstable_isNewReconciler: false };
    function Ci(a, b) {
      if (a && a.defaultProps) {
        b = A({}, b);
        a = a.defaultProps;
        for (var c in a) void 0 === b[c] && (b[c] = a[c]);
        return b;
      }
      return b;
    }
    function Di(a, b, c, d) {
      b = a.memoizedState;
      c = c(d, b);
      c = null === c || void 0 === c ? b : A({}, b, c);
      a.memoizedState = c;
      0 === a.lanes && (a.updateQueue.baseState = c);
    }
    var Ei = { isMounted: function(a) {
      return (a = a._reactInternals) ? Vb(a) === a : false;
    }, enqueueSetState: function(a, b, c) {
      a = a._reactInternals;
      var d = R(), e = yi(a), f = mh(d, e);
      f.payload = b;
      void 0 !== c && null !== c && (f.callback = c);
      b = nh(a, f, e);
      null !== b && (gi(b, a, e, d), oh(b, a, e));
    }, enqueueReplaceState: function(a, b, c) {
      a = a._reactInternals;
      var d = R(), e = yi(a), f = mh(d, e);
      f.tag = 1;
      f.payload = b;
      void 0 !== c && null !== c && (f.callback = c);
      b = nh(a, f, e);
      null !== b && (gi(b, a, e, d), oh(b, a, e));
    }, enqueueForceUpdate: function(a, b) {
      a = a._reactInternals;
      var c = R(), d = yi(a), e = mh(c, d);
      e.tag = 2;
      void 0 !== b && null !== b && (e.callback = b);
      b = nh(a, e, d);
      null !== b && (gi(b, a, d, c), oh(b, a, d));
    } };
    function Fi(a, b, c, d, e, f, g) {
      a = a.stateNode;
      return "function" === typeof a.shouldComponentUpdate ? a.shouldComponentUpdate(d, f, g) : b.prototype && b.prototype.isPureReactComponent ? !Ie(c, d) || !Ie(e, f) : true;
    }
    function Gi(a, b, c) {
      var d = false, e = Vf;
      var f = b.contextType;
      "object" === typeof f && null !== f ? f = eh(f) : (e = Zf(b) ? Xf : H.current, d = b.contextTypes, f = (d = null !== d && void 0 !== d) ? Yf(a, e) : Vf);
      b = new b(c, f);
      a.memoizedState = null !== b.state && void 0 !== b.state ? b.state : null;
      b.updater = Ei;
      a.stateNode = b;
      b._reactInternals = a;
      d && (a = a.stateNode, a.__reactInternalMemoizedUnmaskedChildContext = e, a.__reactInternalMemoizedMaskedChildContext = f);
      return b;
    }
    function Hi(a, b, c, d) {
      a = b.state;
      "function" === typeof b.componentWillReceiveProps && b.componentWillReceiveProps(c, d);
      "function" === typeof b.UNSAFE_componentWillReceiveProps && b.UNSAFE_componentWillReceiveProps(c, d);
      b.state !== a && Ei.enqueueReplaceState(b, b.state, null);
    }
    function Ii(a, b, c, d) {
      var e = a.stateNode;
      e.props = c;
      e.state = a.memoizedState;
      e.refs = {};
      kh(a);
      var f = b.contextType;
      "object" === typeof f && null !== f ? e.context = eh(f) : (f = Zf(b) ? Xf : H.current, e.context = Yf(a, f));
      e.state = a.memoizedState;
      f = b.getDerivedStateFromProps;
      "function" === typeof f && (Di(a, b, f, c), e.state = a.memoizedState);
      "function" === typeof b.getDerivedStateFromProps || "function" === typeof e.getSnapshotBeforeUpdate || "function" !== typeof e.UNSAFE_componentWillMount && "function" !== typeof e.componentWillMount || (b = e.state, "function" === typeof e.componentWillMount && e.componentWillMount(), "function" === typeof e.UNSAFE_componentWillMount && e.UNSAFE_componentWillMount(), b !== e.state && Ei.enqueueReplaceState(e, e.state, null), qh(a, c, e, d), e.state = a.memoizedState);
      "function" === typeof e.componentDidMount && (a.flags |= 4194308);
    }
    function Ji(a, b) {
      try {
        var c = "", d = b;
        do
          c += Pa(d), d = d.return;
        while (d);
        var e = c;
      } catch (f) {
        e = "\nError generating stack: " + f.message + "\n" + f.stack;
      }
      return { value: a, source: b, stack: e, digest: null };
    }
    function Ki(a, b, c) {
      return { value: a, source: null, stack: null != c ? c : null, digest: null != b ? b : null };
    }
    function Li(a, b) {
      try {
        console.error(b.value);
      } catch (c) {
        setTimeout(function() {
          throw c;
        });
      }
    }
    var Mi = "function" === typeof WeakMap ? WeakMap : Map;
    function Ni(a, b, c) {
      c = mh(-1, c);
      c.tag = 3;
      c.payload = { element: null };
      var d = b.value;
      c.callback = function() {
        Oi || (Oi = true, Pi = d);
        Li(a, b);
      };
      return c;
    }
    function Qi(a, b, c) {
      c = mh(-1, c);
      c.tag = 3;
      var d = a.type.getDerivedStateFromError;
      if ("function" === typeof d) {
        var e = b.value;
        c.payload = function() {
          return d(e);
        };
        c.callback = function() {
          Li(a, b);
        };
      }
      var f = a.stateNode;
      null !== f && "function" === typeof f.componentDidCatch && (c.callback = function() {
        Li(a, b);
        "function" !== typeof d && (null === Ri ? Ri = /* @__PURE__ */ new Set([this]) : Ri.add(this));
        var c2 = b.stack;
        this.componentDidCatch(b.value, { componentStack: null !== c2 ? c2 : "" });
      });
      return c;
    }
    function Si(a, b, c) {
      var d = a.pingCache;
      if (null === d) {
        d = a.pingCache = new Mi();
        var e = /* @__PURE__ */ new Set();
        d.set(b, e);
      } else e = d.get(b), void 0 === e && (e = /* @__PURE__ */ new Set(), d.set(b, e));
      e.has(c) || (e.add(c), a = Ti.bind(null, a, b, c), b.then(a, a));
    }
    function Ui(a) {
      do {
        var b;
        if (b = 13 === a.tag) b = a.memoizedState, b = null !== b ? null !== b.dehydrated ? true : false : true;
        if (b) return a;
        a = a.return;
      } while (null !== a);
      return null;
    }
    function Vi(a, b, c, d, e) {
      if (0 === (a.mode & 1)) return a === b ? a.flags |= 65536 : (a.flags |= 128, c.flags |= 131072, c.flags &= -52805, 1 === c.tag && (null === c.alternate ? c.tag = 17 : (b = mh(-1, 1), b.tag = 2, nh(c, b, 1))), c.lanes |= 1), a;
      a.flags |= 65536;
      a.lanes = e;
      return a;
    }
    var Wi = ua.ReactCurrentOwner;
    var dh = false;
    function Xi(a, b, c, d) {
      b.child = null === a ? Vg(b, null, c, d) : Ug(b, a.child, c, d);
    }
    function Yi(a, b, c, d, e) {
      c = c.render;
      var f = b.ref;
      ch(b, e);
      d = Nh(a, b, c, d, f, e);
      c = Sh();
      if (null !== a && !dh) return b.updateQueue = a.updateQueue, b.flags &= -2053, a.lanes &= ~e, Zi(a, b, e);
      I && c && vg(b);
      b.flags |= 1;
      Xi(a, b, d, e);
      return b.child;
    }
    function $i(a, b, c, d, e) {
      if (null === a) {
        var f = c.type;
        if ("function" === typeof f && !aj(f) && void 0 === f.defaultProps && null === c.compare && void 0 === c.defaultProps) return b.tag = 15, b.type = f, bj(a, b, f, d, e);
        a = Rg(c.type, null, d, b, b.mode, e);
        a.ref = b.ref;
        a.return = b;
        return b.child = a;
      }
      f = a.child;
      if (0 === (a.lanes & e)) {
        var g = f.memoizedProps;
        c = c.compare;
        c = null !== c ? c : Ie;
        if (c(g, d) && a.ref === b.ref) return Zi(a, b, e);
      }
      b.flags |= 1;
      a = Pg(f, d);
      a.ref = b.ref;
      a.return = b;
      return b.child = a;
    }
    function bj(a, b, c, d, e) {
      if (null !== a) {
        var f = a.memoizedProps;
        if (Ie(f, d) && a.ref === b.ref) if (dh = false, b.pendingProps = d = f, 0 !== (a.lanes & e)) 0 !== (a.flags & 131072) && (dh = true);
        else return b.lanes = a.lanes, Zi(a, b, e);
      }
      return cj(a, b, c, d, e);
    }
    function dj(a, b, c) {
      var d = b.pendingProps, e = d.children, f = null !== a ? a.memoizedState : null;
      if ("hidden" === d.mode) if (0 === (b.mode & 1)) b.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, G(ej, fj), fj |= c;
      else {
        if (0 === (c & 1073741824)) return a = null !== f ? f.baseLanes | c : c, b.lanes = b.childLanes = 1073741824, b.memoizedState = { baseLanes: a, cachePool: null, transitions: null }, b.updateQueue = null, G(ej, fj), fj |= a, null;
        b.memoizedState = { baseLanes: 0, cachePool: null, transitions: null };
        d = null !== f ? f.baseLanes : c;
        G(ej, fj);
        fj |= d;
      }
      else null !== f ? (d = f.baseLanes | c, b.memoizedState = null) : d = c, G(ej, fj), fj |= d;
      Xi(a, b, e, c);
      return b.child;
    }
    function gj(a, b) {
      var c = b.ref;
      if (null === a && null !== c || null !== a && a.ref !== c) b.flags |= 512, b.flags |= 2097152;
    }
    function cj(a, b, c, d, e) {
      var f = Zf(c) ? Xf : H.current;
      f = Yf(b, f);
      ch(b, e);
      c = Nh(a, b, c, d, f, e);
      d = Sh();
      if (null !== a && !dh) return b.updateQueue = a.updateQueue, b.flags &= -2053, a.lanes &= ~e, Zi(a, b, e);
      I && d && vg(b);
      b.flags |= 1;
      Xi(a, b, c, e);
      return b.child;
    }
    function hj(a, b, c, d, e) {
      if (Zf(c)) {
        var f = true;
        cg(b);
      } else f = false;
      ch(b, e);
      if (null === b.stateNode) ij(a, b), Gi(b, c, d), Ii(b, c, d, e), d = true;
      else if (null === a) {
        var g = b.stateNode, h = b.memoizedProps;
        g.props = h;
        var k = g.context, l = c.contextType;
        "object" === typeof l && null !== l ? l = eh(l) : (l = Zf(c) ? Xf : H.current, l = Yf(b, l));
        var m = c.getDerivedStateFromProps, q = "function" === typeof m || "function" === typeof g.getSnapshotBeforeUpdate;
        q || "function" !== typeof g.UNSAFE_componentWillReceiveProps && "function" !== typeof g.componentWillReceiveProps || (h !== d || k !== l) && Hi(b, g, d, l);
        jh = false;
        var r = b.memoizedState;
        g.state = r;
        qh(b, d, g, e);
        k = b.memoizedState;
        h !== d || r !== k || Wf.current || jh ? ("function" === typeof m && (Di(b, c, m, d), k = b.memoizedState), (h = jh || Fi(b, c, h, d, r, k, l)) ? (q || "function" !== typeof g.UNSAFE_componentWillMount && "function" !== typeof g.componentWillMount || ("function" === typeof g.componentWillMount && g.componentWillMount(), "function" === typeof g.UNSAFE_componentWillMount && g.UNSAFE_componentWillMount()), "function" === typeof g.componentDidMount && (b.flags |= 4194308)) : ("function" === typeof g.componentDidMount && (b.flags |= 4194308), b.memoizedProps = d, b.memoizedState = k), g.props = d, g.state = k, g.context = l, d = h) : ("function" === typeof g.componentDidMount && (b.flags |= 4194308), d = false);
      } else {
        g = b.stateNode;
        lh(a, b);
        h = b.memoizedProps;
        l = b.type === b.elementType ? h : Ci(b.type, h);
        g.props = l;
        q = b.pendingProps;
        r = g.context;
        k = c.contextType;
        "object" === typeof k && null !== k ? k = eh(k) : (k = Zf(c) ? Xf : H.current, k = Yf(b, k));
        var y = c.getDerivedStateFromProps;
        (m = "function" === typeof y || "function" === typeof g.getSnapshotBeforeUpdate) || "function" !== typeof g.UNSAFE_componentWillReceiveProps && "function" !== typeof g.componentWillReceiveProps || (h !== q || r !== k) && Hi(b, g, d, k);
        jh = false;
        r = b.memoizedState;
        g.state = r;
        qh(b, d, g, e);
        var n = b.memoizedState;
        h !== q || r !== n || Wf.current || jh ? ("function" === typeof y && (Di(b, c, y, d), n = b.memoizedState), (l = jh || Fi(b, c, l, d, r, n, k) || false) ? (m || "function" !== typeof g.UNSAFE_componentWillUpdate && "function" !== typeof g.componentWillUpdate || ("function" === typeof g.componentWillUpdate && g.componentWillUpdate(d, n, k), "function" === typeof g.UNSAFE_componentWillUpdate && g.UNSAFE_componentWillUpdate(d, n, k)), "function" === typeof g.componentDidUpdate && (b.flags |= 4), "function" === typeof g.getSnapshotBeforeUpdate && (b.flags |= 1024)) : ("function" !== typeof g.componentDidUpdate || h === a.memoizedProps && r === a.memoizedState || (b.flags |= 4), "function" !== typeof g.getSnapshotBeforeUpdate || h === a.memoizedProps && r === a.memoizedState || (b.flags |= 1024), b.memoizedProps = d, b.memoizedState = n), g.props = d, g.state = n, g.context = k, d = l) : ("function" !== typeof g.componentDidUpdate || h === a.memoizedProps && r === a.memoizedState || (b.flags |= 4), "function" !== typeof g.getSnapshotBeforeUpdate || h === a.memoizedProps && r === a.memoizedState || (b.flags |= 1024), d = false);
      }
      return jj(a, b, c, d, f, e);
    }
    function jj(a, b, c, d, e, f) {
      gj(a, b);
      var g = 0 !== (b.flags & 128);
      if (!d && !g) return e && dg(b, c, false), Zi(a, b, f);
      d = b.stateNode;
      Wi.current = b;
      var h = g && "function" !== typeof c.getDerivedStateFromError ? null : d.render();
      b.flags |= 1;
      null !== a && g ? (b.child = Ug(b, a.child, null, f), b.child = Ug(b, null, h, f)) : Xi(a, b, h, f);
      b.memoizedState = d.state;
      e && dg(b, c, true);
      return b.child;
    }
    function kj(a) {
      var b = a.stateNode;
      b.pendingContext ? ag(a, b.pendingContext, b.pendingContext !== b.context) : b.context && ag(a, b.context, false);
      yh(a, b.containerInfo);
    }
    function lj(a, b, c, d, e) {
      Ig();
      Jg(e);
      b.flags |= 256;
      Xi(a, b, c, d);
      return b.child;
    }
    var mj = { dehydrated: null, treeContext: null, retryLane: 0 };
    function nj(a) {
      return { baseLanes: a, cachePool: null, transitions: null };
    }
    function oj(a, b, c) {
      var d = b.pendingProps, e = L.current, f = false, g = 0 !== (b.flags & 128), h;
      (h = g) || (h = null !== a && null === a.memoizedState ? false : 0 !== (e & 2));
      if (h) f = true, b.flags &= -129;
      else if (null === a || null !== a.memoizedState) e |= 1;
      G(L, e & 1);
      if (null === a) {
        Eg(b);
        a = b.memoizedState;
        if (null !== a && (a = a.dehydrated, null !== a)) return 0 === (b.mode & 1) ? b.lanes = 1 : "$!" === a.data ? b.lanes = 8 : b.lanes = 1073741824, null;
        g = d.children;
        a = d.fallback;
        return f ? (d = b.mode, f = b.child, g = { mode: "hidden", children: g }, 0 === (d & 1) && null !== f ? (f.childLanes = 0, f.pendingProps = g) : f = pj(g, d, 0, null), a = Tg(a, d, c, null), f.return = b, a.return = b, f.sibling = a, b.child = f, b.child.memoizedState = nj(c), b.memoizedState = mj, a) : qj(b, g);
      }
      e = a.memoizedState;
      if (null !== e && (h = e.dehydrated, null !== h)) return rj(a, b, g, d, h, e, c);
      if (f) {
        f = d.fallback;
        g = b.mode;
        e = a.child;
        h = e.sibling;
        var k = { mode: "hidden", children: d.children };
        0 === (g & 1) && b.child !== e ? (d = b.child, d.childLanes = 0, d.pendingProps = k, b.deletions = null) : (d = Pg(e, k), d.subtreeFlags = e.subtreeFlags & 14680064);
        null !== h ? f = Pg(h, f) : (f = Tg(f, g, c, null), f.flags |= 2);
        f.return = b;
        d.return = b;
        d.sibling = f;
        b.child = d;
        d = f;
        f = b.child;
        g = a.child.memoizedState;
        g = null === g ? nj(c) : { baseLanes: g.baseLanes | c, cachePool: null, transitions: g.transitions };
        f.memoizedState = g;
        f.childLanes = a.childLanes & ~c;
        b.memoizedState = mj;
        return d;
      }
      f = a.child;
      a = f.sibling;
      d = Pg(f, { mode: "visible", children: d.children });
      0 === (b.mode & 1) && (d.lanes = c);
      d.return = b;
      d.sibling = null;
      null !== a && (c = b.deletions, null === c ? (b.deletions = [a], b.flags |= 16) : c.push(a));
      b.child = d;
      b.memoizedState = null;
      return d;
    }
    function qj(a, b) {
      b = pj({ mode: "visible", children: b }, a.mode, 0, null);
      b.return = a;
      return a.child = b;
    }
    function sj(a, b, c, d) {
      null !== d && Jg(d);
      Ug(b, a.child, null, c);
      a = qj(b, b.pendingProps.children);
      a.flags |= 2;
      b.memoizedState = null;
      return a;
    }
    function rj(a, b, c, d, e, f, g) {
      if (c) {
        if (b.flags & 256) return b.flags &= -257, d = Ki(Error(p(422))), sj(a, b, g, d);
        if (null !== b.memoizedState) return b.child = a.child, b.flags |= 128, null;
        f = d.fallback;
        e = b.mode;
        d = pj({ mode: "visible", children: d.children }, e, 0, null);
        f = Tg(f, e, g, null);
        f.flags |= 2;
        d.return = b;
        f.return = b;
        d.sibling = f;
        b.child = d;
        0 !== (b.mode & 1) && Ug(b, a.child, null, g);
        b.child.memoizedState = nj(g);
        b.memoizedState = mj;
        return f;
      }
      if (0 === (b.mode & 1)) return sj(a, b, g, null);
      if ("$!" === e.data) {
        d = e.nextSibling && e.nextSibling.dataset;
        if (d) var h = d.dgst;
        d = h;
        f = Error(p(419));
        d = Ki(f, d, void 0);
        return sj(a, b, g, d);
      }
      h = 0 !== (g & a.childLanes);
      if (dh || h) {
        d = Q;
        if (null !== d) {
          switch (g & -g) {
            case 4:
              e = 2;
              break;
            case 16:
              e = 8;
              break;
            case 64:
            case 128:
            case 256:
            case 512:
            case 1024:
            case 2048:
            case 4096:
            case 8192:
            case 16384:
            case 32768:
            case 65536:
            case 131072:
            case 262144:
            case 524288:
            case 1048576:
            case 2097152:
            case 4194304:
            case 8388608:
            case 16777216:
            case 33554432:
            case 67108864:
              e = 32;
              break;
            case 536870912:
              e = 268435456;
              break;
            default:
              e = 0;
          }
          e = 0 !== (e & (d.suspendedLanes | g)) ? 0 : e;
          0 !== e && e !== f.retryLane && (f.retryLane = e, ih(a, e), gi(d, a, e, -1));
        }
        tj();
        d = Ki(Error(p(421)));
        return sj(a, b, g, d);
      }
      if ("$?" === e.data) return b.flags |= 128, b.child = a.child, b = uj.bind(null, a), e._reactRetry = b, null;
      a = f.treeContext;
      yg = Lf(e.nextSibling);
      xg = b;
      I = true;
      zg = null;
      null !== a && (og[pg++] = rg, og[pg++] = sg, og[pg++] = qg, rg = a.id, sg = a.overflow, qg = b);
      b = qj(b, d.children);
      b.flags |= 4096;
      return b;
    }
    function vj(a, b, c) {
      a.lanes |= b;
      var d = a.alternate;
      null !== d && (d.lanes |= b);
      bh(a.return, b, c);
    }
    function wj(a, b, c, d, e) {
      var f = a.memoizedState;
      null === f ? a.memoizedState = { isBackwards: b, rendering: null, renderingStartTime: 0, last: d, tail: c, tailMode: e } : (f.isBackwards = b, f.rendering = null, f.renderingStartTime = 0, f.last = d, f.tail = c, f.tailMode = e);
    }
    function xj(a, b, c) {
      var d = b.pendingProps, e = d.revealOrder, f = d.tail;
      Xi(a, b, d.children, c);
      d = L.current;
      if (0 !== (d & 2)) d = d & 1 | 2, b.flags |= 128;
      else {
        if (null !== a && 0 !== (a.flags & 128)) a: for (a = b.child; null !== a; ) {
          if (13 === a.tag) null !== a.memoizedState && vj(a, c, b);
          else if (19 === a.tag) vj(a, c, b);
          else if (null !== a.child) {
            a.child.return = a;
            a = a.child;
            continue;
          }
          if (a === b) break a;
          for (; null === a.sibling; ) {
            if (null === a.return || a.return === b) break a;
            a = a.return;
          }
          a.sibling.return = a.return;
          a = a.sibling;
        }
        d &= 1;
      }
      G(L, d);
      if (0 === (b.mode & 1)) b.memoizedState = null;
      else switch (e) {
        case "forwards":
          c = b.child;
          for (e = null; null !== c; ) a = c.alternate, null !== a && null === Ch(a) && (e = c), c = c.sibling;
          c = e;
          null === c ? (e = b.child, b.child = null) : (e = c.sibling, c.sibling = null);
          wj(b, false, e, c, f);
          break;
        case "backwards":
          c = null;
          e = b.child;
          for (b.child = null; null !== e; ) {
            a = e.alternate;
            if (null !== a && null === Ch(a)) {
              b.child = e;
              break;
            }
            a = e.sibling;
            e.sibling = c;
            c = e;
            e = a;
          }
          wj(b, true, c, null, f);
          break;
        case "together":
          wj(b, false, null, null, void 0);
          break;
        default:
          b.memoizedState = null;
      }
      return b.child;
    }
    function ij(a, b) {
      0 === (b.mode & 1) && null !== a && (a.alternate = null, b.alternate = null, b.flags |= 2);
    }
    function Zi(a, b, c) {
      null !== a && (b.dependencies = a.dependencies);
      rh |= b.lanes;
      if (0 === (c & b.childLanes)) return null;
      if (null !== a && b.child !== a.child) throw Error(p(153));
      if (null !== b.child) {
        a = b.child;
        c = Pg(a, a.pendingProps);
        b.child = c;
        for (c.return = b; null !== a.sibling; ) a = a.sibling, c = c.sibling = Pg(a, a.pendingProps), c.return = b;
        c.sibling = null;
      }
      return b.child;
    }
    function yj(a, b, c) {
      switch (b.tag) {
        case 3:
          kj(b);
          Ig();
          break;
        case 5:
          Ah(b);
          break;
        case 1:
          Zf(b.type) && cg(b);
          break;
        case 4:
          yh(b, b.stateNode.containerInfo);
          break;
        case 10:
          var d = b.type._context, e = b.memoizedProps.value;
          G(Wg, d._currentValue);
          d._currentValue = e;
          break;
        case 13:
          d = b.memoizedState;
          if (null !== d) {
            if (null !== d.dehydrated) return G(L, L.current & 1), b.flags |= 128, null;
            if (0 !== (c & b.child.childLanes)) return oj(a, b, c);
            G(L, L.current & 1);
            a = Zi(a, b, c);
            return null !== a ? a.sibling : null;
          }
          G(L, L.current & 1);
          break;
        case 19:
          d = 0 !== (c & b.childLanes);
          if (0 !== (a.flags & 128)) {
            if (d) return xj(a, b, c);
            b.flags |= 128;
          }
          e = b.memoizedState;
          null !== e && (e.rendering = null, e.tail = null, e.lastEffect = null);
          G(L, L.current);
          if (d) break;
          else return null;
        case 22:
        case 23:
          return b.lanes = 0, dj(a, b, c);
      }
      return Zi(a, b, c);
    }
    var zj;
    var Aj;
    var Bj;
    var Cj;
    zj = function(a, b) {
      for (var c = b.child; null !== c; ) {
        if (5 === c.tag || 6 === c.tag) a.appendChild(c.stateNode);
        else if (4 !== c.tag && null !== c.child) {
          c.child.return = c;
          c = c.child;
          continue;
        }
        if (c === b) break;
        for (; null === c.sibling; ) {
          if (null === c.return || c.return === b) return;
          c = c.return;
        }
        c.sibling.return = c.return;
        c = c.sibling;
      }
    };
    Aj = function() {
    };
    Bj = function(a, b, c, d) {
      var e = a.memoizedProps;
      if (e !== d) {
        a = b.stateNode;
        xh(uh.current);
        var f = null;
        switch (c) {
          case "input":
            e = Ya(a, e);
            d = Ya(a, d);
            f = [];
            break;
          case "select":
            e = A({}, e, { value: void 0 });
            d = A({}, d, { value: void 0 });
            f = [];
            break;
          case "textarea":
            e = gb(a, e);
            d = gb(a, d);
            f = [];
            break;
          default:
            "function" !== typeof e.onClick && "function" === typeof d.onClick && (a.onclick = Bf);
        }
        ub(c, d);
        var g;
        c = null;
        for (l in e) if (!d.hasOwnProperty(l) && e.hasOwnProperty(l) && null != e[l]) if ("style" === l) {
          var h = e[l];
          for (g in h) h.hasOwnProperty(g) && (c || (c = {}), c[g] = "");
        } else "dangerouslySetInnerHTML" !== l && "children" !== l && "suppressContentEditableWarning" !== l && "suppressHydrationWarning" !== l && "autoFocus" !== l && (ea.hasOwnProperty(l) ? f || (f = []) : (f = f || []).push(l, null));
        for (l in d) {
          var k = d[l];
          h = null != e ? e[l] : void 0;
          if (d.hasOwnProperty(l) && k !== h && (null != k || null != h)) if ("style" === l) if (h) {
            for (g in h) !h.hasOwnProperty(g) || k && k.hasOwnProperty(g) || (c || (c = {}), c[g] = "");
            for (g in k) k.hasOwnProperty(g) && h[g] !== k[g] && (c || (c = {}), c[g] = k[g]);
          } else c || (f || (f = []), f.push(
            l,
            c
          )), c = k;
          else "dangerouslySetInnerHTML" === l ? (k = k ? k.__html : void 0, h = h ? h.__html : void 0, null != k && h !== k && (f = f || []).push(l, k)) : "children" === l ? "string" !== typeof k && "number" !== typeof k || (f = f || []).push(l, "" + k) : "suppressContentEditableWarning" !== l && "suppressHydrationWarning" !== l && (ea.hasOwnProperty(l) ? (null != k && "onScroll" === l && D("scroll", a), f || h === k || (f = [])) : (f = f || []).push(l, k));
        }
        c && (f = f || []).push("style", c);
        var l = f;
        if (b.updateQueue = l) b.flags |= 4;
      }
    };
    Cj = function(a, b, c, d) {
      c !== d && (b.flags |= 4);
    };
    function Dj(a, b) {
      if (!I) switch (a.tailMode) {
        case "hidden":
          b = a.tail;
          for (var c = null; null !== b; ) null !== b.alternate && (c = b), b = b.sibling;
          null === c ? a.tail = null : c.sibling = null;
          break;
        case "collapsed":
          c = a.tail;
          for (var d = null; null !== c; ) null !== c.alternate && (d = c), c = c.sibling;
          null === d ? b || null === a.tail ? a.tail = null : a.tail.sibling = null : d.sibling = null;
      }
    }
    function S(a) {
      var b = null !== a.alternate && a.alternate.child === a.child, c = 0, d = 0;
      if (b) for (var e = a.child; null !== e; ) c |= e.lanes | e.childLanes, d |= e.subtreeFlags & 14680064, d |= e.flags & 14680064, e.return = a, e = e.sibling;
      else for (e = a.child; null !== e; ) c |= e.lanes | e.childLanes, d |= e.subtreeFlags, d |= e.flags, e.return = a, e = e.sibling;
      a.subtreeFlags |= d;
      a.childLanes = c;
      return b;
    }
    function Ej(a, b, c) {
      var d = b.pendingProps;
      wg(b);
      switch (b.tag) {
        case 2:
        case 16:
        case 15:
        case 0:
        case 11:
        case 7:
        case 8:
        case 12:
        case 9:
        case 14:
          return S(b), null;
        case 1:
          return Zf(b.type) && $f(), S(b), null;
        case 3:
          d = b.stateNode;
          zh();
          E(Wf);
          E(H);
          Eh();
          d.pendingContext && (d.context = d.pendingContext, d.pendingContext = null);
          if (null === a || null === a.child) Gg(b) ? b.flags |= 4 : null === a || a.memoizedState.isDehydrated && 0 === (b.flags & 256) || (b.flags |= 1024, null !== zg && (Fj(zg), zg = null));
          Aj(a, b);
          S(b);
          return null;
        case 5:
          Bh(b);
          var e = xh(wh.current);
          c = b.type;
          if (null !== a && null != b.stateNode) Bj(a, b, c, d, e), a.ref !== b.ref && (b.flags |= 512, b.flags |= 2097152);
          else {
            if (!d) {
              if (null === b.stateNode) throw Error(p(166));
              S(b);
              return null;
            }
            a = xh(uh.current);
            if (Gg(b)) {
              d = b.stateNode;
              c = b.type;
              var f = b.memoizedProps;
              d[Of] = b;
              d[Pf] = f;
              a = 0 !== (b.mode & 1);
              switch (c) {
                case "dialog":
                  D("cancel", d);
                  D("close", d);
                  break;
                case "iframe":
                case "object":
                case "embed":
                  D("load", d);
                  break;
                case "video":
                case "audio":
                  for (e = 0; e < lf.length; e++) D(lf[e], d);
                  break;
                case "source":
                  D("error", d);
                  break;
                case "img":
                case "image":
                case "link":
                  D(
                    "error",
                    d
                  );
                  D("load", d);
                  break;
                case "details":
                  D("toggle", d);
                  break;
                case "input":
                  Za(d, f);
                  D("invalid", d);
                  break;
                case "select":
                  d._wrapperState = { wasMultiple: !!f.multiple };
                  D("invalid", d);
                  break;
                case "textarea":
                  hb(d, f), D("invalid", d);
              }
              ub(c, f);
              e = null;
              for (var g in f) if (f.hasOwnProperty(g)) {
                var h = f[g];
                "children" === g ? "string" === typeof h ? d.textContent !== h && (true !== f.suppressHydrationWarning && Af(d.textContent, h, a), e = ["children", h]) : "number" === typeof h && d.textContent !== "" + h && (true !== f.suppressHydrationWarning && Af(
                  d.textContent,
                  h,
                  a
                ), e = ["children", "" + h]) : ea.hasOwnProperty(g) && null != h && "onScroll" === g && D("scroll", d);
              }
              switch (c) {
                case "input":
                  Va(d);
                  db(d, f, true);
                  break;
                case "textarea":
                  Va(d);
                  jb(d);
                  break;
                case "select":
                case "option":
                  break;
                default:
                  "function" === typeof f.onClick && (d.onclick = Bf);
              }
              d = e;
              b.updateQueue = d;
              null !== d && (b.flags |= 4);
            } else {
              g = 9 === e.nodeType ? e : e.ownerDocument;
              "http://www.w3.org/1999/xhtml" === a && (a = kb(c));
              "http://www.w3.org/1999/xhtml" === a ? "script" === c ? (a = g.createElement("div"), a.innerHTML = "<script><\/script>", a = a.removeChild(a.firstChild)) : "string" === typeof d.is ? a = g.createElement(c, { is: d.is }) : (a = g.createElement(c), "select" === c && (g = a, d.multiple ? g.multiple = true : d.size && (g.size = d.size))) : a = g.createElementNS(a, c);
              a[Of] = b;
              a[Pf] = d;
              zj(a, b, false, false);
              b.stateNode = a;
              a: {
                g = vb(c, d);
                switch (c) {
                  case "dialog":
                    D("cancel", a);
                    D("close", a);
                    e = d;
                    break;
                  case "iframe":
                  case "object":
                  case "embed":
                    D("load", a);
                    e = d;
                    break;
                  case "video":
                  case "audio":
                    for (e = 0; e < lf.length; e++) D(lf[e], a);
                    e = d;
                    break;
                  case "source":
                    D("error", a);
                    e = d;
                    break;
                  case "img":
                  case "image":
                  case "link":
                    D(
                      "error",
                      a
                    );
                    D("load", a);
                    e = d;
                    break;
                  case "details":
                    D("toggle", a);
                    e = d;
                    break;
                  case "input":
                    Za(a, d);
                    e = Ya(a, d);
                    D("invalid", a);
                    break;
                  case "option":
                    e = d;
                    break;
                  case "select":
                    a._wrapperState = { wasMultiple: !!d.multiple };
                    e = A({}, d, { value: void 0 });
                    D("invalid", a);
                    break;
                  case "textarea":
                    hb(a, d);
                    e = gb(a, d);
                    D("invalid", a);
                    break;
                  default:
                    e = d;
                }
                ub(c, e);
                h = e;
                for (f in h) if (h.hasOwnProperty(f)) {
                  var k = h[f];
                  "style" === f ? sb(a, k) : "dangerouslySetInnerHTML" === f ? (k = k ? k.__html : void 0, null != k && nb(a, k)) : "children" === f ? "string" === typeof k ? ("textarea" !== c || "" !== k) && ob(a, k) : "number" === typeof k && ob(a, "" + k) : "suppressContentEditableWarning" !== f && "suppressHydrationWarning" !== f && "autoFocus" !== f && (ea.hasOwnProperty(f) ? null != k && "onScroll" === f && D("scroll", a) : null != k && ta(a, f, k, g));
                }
                switch (c) {
                  case "input":
                    Va(a);
                    db(a, d, false);
                    break;
                  case "textarea":
                    Va(a);
                    jb(a);
                    break;
                  case "option":
                    null != d.value && a.setAttribute("value", "" + Sa(d.value));
                    break;
                  case "select":
                    a.multiple = !!d.multiple;
                    f = d.value;
                    null != f ? fb(a, !!d.multiple, f, false) : null != d.defaultValue && fb(
                      a,
                      !!d.multiple,
                      d.defaultValue,
                      true
                    );
                    break;
                  default:
                    "function" === typeof e.onClick && (a.onclick = Bf);
                }
                switch (c) {
                  case "button":
                  case "input":
                  case "select":
                  case "textarea":
                    d = !!d.autoFocus;
                    break a;
                  case "img":
                    d = true;
                    break a;
                  default:
                    d = false;
                }
              }
              d && (b.flags |= 4);
            }
            null !== b.ref && (b.flags |= 512, b.flags |= 2097152);
          }
          S(b);
          return null;
        case 6:
          if (a && null != b.stateNode) Cj(a, b, a.memoizedProps, d);
          else {
            if ("string" !== typeof d && null === b.stateNode) throw Error(p(166));
            c = xh(wh.current);
            xh(uh.current);
            if (Gg(b)) {
              d = b.stateNode;
              c = b.memoizedProps;
              d[Of] = b;
              if (f = d.nodeValue !== c) {
                if (a = xg, null !== a) switch (a.tag) {
                  case 3:
                    Af(d.nodeValue, c, 0 !== (a.mode & 1));
                    break;
                  case 5:
                    true !== a.memoizedProps.suppressHydrationWarning && Af(d.nodeValue, c, 0 !== (a.mode & 1));
                }
              }
              f && (b.flags |= 4);
            } else d = (9 === c.nodeType ? c : c.ownerDocument).createTextNode(d), d[Of] = b, b.stateNode = d;
          }
          S(b);
          return null;
        case 13:
          E(L);
          d = b.memoizedState;
          if (null === a || null !== a.memoizedState && null !== a.memoizedState.dehydrated) {
            if (I && null !== yg && 0 !== (b.mode & 1) && 0 === (b.flags & 128)) Hg(), Ig(), b.flags |= 98560, f = false;
            else if (f = Gg(b), null !== d && null !== d.dehydrated) {
              if (null === a) {
                if (!f) throw Error(p(318));
                f = b.memoizedState;
                f = null !== f ? f.dehydrated : null;
                if (!f) throw Error(p(317));
                f[Of] = b;
              } else Ig(), 0 === (b.flags & 128) && (b.memoizedState = null), b.flags |= 4;
              S(b);
              f = false;
            } else null !== zg && (Fj(zg), zg = null), f = true;
            if (!f) return b.flags & 65536 ? b : null;
          }
          if (0 !== (b.flags & 128)) return b.lanes = c, b;
          d = null !== d;
          d !== (null !== a && null !== a.memoizedState) && d && (b.child.flags |= 8192, 0 !== (b.mode & 1) && (null === a || 0 !== (L.current & 1) ? 0 === T && (T = 3) : tj()));
          null !== b.updateQueue && (b.flags |= 4);
          S(b);
          return null;
        case 4:
          return zh(), Aj(a, b), null === a && sf(b.stateNode.containerInfo), S(b), null;
        case 10:
          return ah(b.type._context), S(b), null;
        case 17:
          return Zf(b.type) && $f(), S(b), null;
        case 19:
          E(L);
          f = b.memoizedState;
          if (null === f) return S(b), null;
          d = 0 !== (b.flags & 128);
          g = f.rendering;
          if (null === g) if (d) Dj(f, false);
          else {
            if (0 !== T || null !== a && 0 !== (a.flags & 128)) for (a = b.child; null !== a; ) {
              g = Ch(a);
              if (null !== g) {
                b.flags |= 128;
                Dj(f, false);
                d = g.updateQueue;
                null !== d && (b.updateQueue = d, b.flags |= 4);
                b.subtreeFlags = 0;
                d = c;
                for (c = b.child; null !== c; ) f = c, a = d, f.flags &= 14680066, g = f.alternate, null === g ? (f.childLanes = 0, f.lanes = a, f.child = null, f.subtreeFlags = 0, f.memoizedProps = null, f.memoizedState = null, f.updateQueue = null, f.dependencies = null, f.stateNode = null) : (f.childLanes = g.childLanes, f.lanes = g.lanes, f.child = g.child, f.subtreeFlags = 0, f.deletions = null, f.memoizedProps = g.memoizedProps, f.memoizedState = g.memoizedState, f.updateQueue = g.updateQueue, f.type = g.type, a = g.dependencies, f.dependencies = null === a ? null : { lanes: a.lanes, firstContext: a.firstContext }), c = c.sibling;
                G(L, L.current & 1 | 2);
                return b.child;
              }
              a = a.sibling;
            }
            null !== f.tail && B() > Gj && (b.flags |= 128, d = true, Dj(f, false), b.lanes = 4194304);
          }
          else {
            if (!d) if (a = Ch(g), null !== a) {
              if (b.flags |= 128, d = true, c = a.updateQueue, null !== c && (b.updateQueue = c, b.flags |= 4), Dj(f, true), null === f.tail && "hidden" === f.tailMode && !g.alternate && !I) return S(b), null;
            } else 2 * B() - f.renderingStartTime > Gj && 1073741824 !== c && (b.flags |= 128, d = true, Dj(f, false), b.lanes = 4194304);
            f.isBackwards ? (g.sibling = b.child, b.child = g) : (c = f.last, null !== c ? c.sibling = g : b.child = g, f.last = g);
          }
          if (null !== f.tail) return b = f.tail, f.rendering = b, f.tail = b.sibling, f.renderingStartTime = B(), b.sibling = null, c = L.current, G(L, d ? c & 1 | 2 : c & 1), b;
          S(b);
          return null;
        case 22:
        case 23:
          return Hj(), d = null !== b.memoizedState, null !== a && null !== a.memoizedState !== d && (b.flags |= 8192), d && 0 !== (b.mode & 1) ? 0 !== (fj & 1073741824) && (S(b), b.subtreeFlags & 6 && (b.flags |= 8192)) : S(b), null;
        case 24:
          return null;
        case 25:
          return null;
      }
      throw Error(p(156, b.tag));
    }
    function Ij(a, b) {
      wg(b);
      switch (b.tag) {
        case 1:
          return Zf(b.type) && $f(), a = b.flags, a & 65536 ? (b.flags = a & -65537 | 128, b) : null;
        case 3:
          return zh(), E(Wf), E(H), Eh(), a = b.flags, 0 !== (a & 65536) && 0 === (a & 128) ? (b.flags = a & -65537 | 128, b) : null;
        case 5:
          return Bh(b), null;
        case 13:
          E(L);
          a = b.memoizedState;
          if (null !== a && null !== a.dehydrated) {
            if (null === b.alternate) throw Error(p(340));
            Ig();
          }
          a = b.flags;
          return a & 65536 ? (b.flags = a & -65537 | 128, b) : null;
        case 19:
          return E(L), null;
        case 4:
          return zh(), null;
        case 10:
          return ah(b.type._context), null;
        case 22:
        case 23:
          return Hj(), null;
        case 24:
          return null;
        default:
          return null;
      }
    }
    var Jj = false;
    var U = false;
    var Kj = "function" === typeof WeakSet ? WeakSet : Set;
    var V = null;
    function Lj(a, b) {
      var c = a.ref;
      if (null !== c) if ("function" === typeof c) try {
        c(null);
      } catch (d) {
        W(a, b, d);
      }
      else c.current = null;
    }
    function Mj(a, b, c) {
      try {
        c();
      } catch (d) {
        W(a, b, d);
      }
    }
    var Nj = false;
    function Oj(a, b) {
      Cf = dd;
      a = Me();
      if (Ne(a)) {
        if ("selectionStart" in a) var c = { start: a.selectionStart, end: a.selectionEnd };
        else a: {
          c = (c = a.ownerDocument) && c.defaultView || window;
          var d = c.getSelection && c.getSelection();
          if (d && 0 !== d.rangeCount) {
            c = d.anchorNode;
            var e = d.anchorOffset, f = d.focusNode;
            d = d.focusOffset;
            try {
              c.nodeType, f.nodeType;
            } catch (F) {
              c = null;
              break a;
            }
            var g = 0, h = -1, k = -1, l = 0, m = 0, q = a, r = null;
            b: for (; ; ) {
              for (var y; ; ) {
                q !== c || 0 !== e && 3 !== q.nodeType || (h = g + e);
                q !== f || 0 !== d && 3 !== q.nodeType || (k = g + d);
                3 === q.nodeType && (g += q.nodeValue.length);
                if (null === (y = q.firstChild)) break;
                r = q;
                q = y;
              }
              for (; ; ) {
                if (q === a) break b;
                r === c && ++l === e && (h = g);
                r === f && ++m === d && (k = g);
                if (null !== (y = q.nextSibling)) break;
                q = r;
                r = q.parentNode;
              }
              q = y;
            }
            c = -1 === h || -1 === k ? null : { start: h, end: k };
          } else c = null;
        }
        c = c || { start: 0, end: 0 };
      } else c = null;
      Df = { focusedElem: a, selectionRange: c };
      dd = false;
      for (V = b; null !== V; ) if (b = V, a = b.child, 0 !== (b.subtreeFlags & 1028) && null !== a) a.return = b, V = a;
      else for (; null !== V; ) {
        b = V;
        try {
          var n = b.alternate;
          if (0 !== (b.flags & 1024)) switch (b.tag) {
            case 0:
            case 11:
            case 15:
              break;
            case 1:
              if (null !== n) {
                var t = n.memoizedProps, J = n.memoizedState, x = b.stateNode, w = x.getSnapshotBeforeUpdate(b.elementType === b.type ? t : Ci(b.type, t), J);
                x.__reactInternalSnapshotBeforeUpdate = w;
              }
              break;
            case 3:
              var u = b.stateNode.containerInfo;
              1 === u.nodeType ? u.textContent = "" : 9 === u.nodeType && u.documentElement && u.removeChild(u.documentElement);
              break;
            case 5:
            case 6:
            case 4:
            case 17:
              break;
            default:
              throw Error(p(163));
          }
        } catch (F) {
          W(b, b.return, F);
        }
        a = b.sibling;
        if (null !== a) {
          a.return = b.return;
          V = a;
          break;
        }
        V = b.return;
      }
      n = Nj;
      Nj = false;
      return n;
    }
    function Pj(a, b, c) {
      var d = b.updateQueue;
      d = null !== d ? d.lastEffect : null;
      if (null !== d) {
        var e = d = d.next;
        do {
          if ((e.tag & a) === a) {
            var f = e.destroy;
            e.destroy = void 0;
            void 0 !== f && Mj(b, c, f);
          }
          e = e.next;
        } while (e !== d);
      }
    }
    function Qj(a, b) {
      b = b.updateQueue;
      b = null !== b ? b.lastEffect : null;
      if (null !== b) {
        var c = b = b.next;
        do {
          if ((c.tag & a) === a) {
            var d = c.create;
            c.destroy = d();
          }
          c = c.next;
        } while (c !== b);
      }
    }
    function Rj(a) {
      var b = a.ref;
      if (null !== b) {
        var c = a.stateNode;
        switch (a.tag) {
          case 5:
            a = c;
            break;
          default:
            a = c;
        }
        "function" === typeof b ? b(a) : b.current = a;
      }
    }
    function Sj(a) {
      var b = a.alternate;
      null !== b && (a.alternate = null, Sj(b));
      a.child = null;
      a.deletions = null;
      a.sibling = null;
      5 === a.tag && (b = a.stateNode, null !== b && (delete b[Of], delete b[Pf], delete b[of], delete b[Qf], delete b[Rf]));
      a.stateNode = null;
      a.return = null;
      a.dependencies = null;
      a.memoizedProps = null;
      a.memoizedState = null;
      a.pendingProps = null;
      a.stateNode = null;
      a.updateQueue = null;
    }
    function Tj(a) {
      return 5 === a.tag || 3 === a.tag || 4 === a.tag;
    }
    function Uj(a) {
      a: for (; ; ) {
        for (; null === a.sibling; ) {
          if (null === a.return || Tj(a.return)) return null;
          a = a.return;
        }
        a.sibling.return = a.return;
        for (a = a.sibling; 5 !== a.tag && 6 !== a.tag && 18 !== a.tag; ) {
          if (a.flags & 2) continue a;
          if (null === a.child || 4 === a.tag) continue a;
          else a.child.return = a, a = a.child;
        }
        if (!(a.flags & 2)) return a.stateNode;
      }
    }
    function Vj(a, b, c) {
      var d = a.tag;
      if (5 === d || 6 === d) a = a.stateNode, b ? 8 === c.nodeType ? c.parentNode.insertBefore(a, b) : c.insertBefore(a, b) : (8 === c.nodeType ? (b = c.parentNode, b.insertBefore(a, c)) : (b = c, b.appendChild(a)), c = c._reactRootContainer, null !== c && void 0 !== c || null !== b.onclick || (b.onclick = Bf));
      else if (4 !== d && (a = a.child, null !== a)) for (Vj(a, b, c), a = a.sibling; null !== a; ) Vj(a, b, c), a = a.sibling;
    }
    function Wj(a, b, c) {
      var d = a.tag;
      if (5 === d || 6 === d) a = a.stateNode, b ? c.insertBefore(a, b) : c.appendChild(a);
      else if (4 !== d && (a = a.child, null !== a)) for (Wj(a, b, c), a = a.sibling; null !== a; ) Wj(a, b, c), a = a.sibling;
    }
    var X = null;
    var Xj = false;
    function Yj(a, b, c) {
      for (c = c.child; null !== c; ) Zj(a, b, c), c = c.sibling;
    }
    function Zj(a, b, c) {
      if (lc && "function" === typeof lc.onCommitFiberUnmount) try {
        lc.onCommitFiberUnmount(kc, c);
      } catch (h) {
      }
      switch (c.tag) {
        case 5:
          U || Lj(c, b);
        case 6:
          var d = X, e = Xj;
          X = null;
          Yj(a, b, c);
          X = d;
          Xj = e;
          null !== X && (Xj ? (a = X, c = c.stateNode, 8 === a.nodeType ? a.parentNode.removeChild(c) : a.removeChild(c)) : X.removeChild(c.stateNode));
          break;
        case 18:
          null !== X && (Xj ? (a = X, c = c.stateNode, 8 === a.nodeType ? Kf(a.parentNode, c) : 1 === a.nodeType && Kf(a, c), bd(a)) : Kf(X, c.stateNode));
          break;
        case 4:
          d = X;
          e = Xj;
          X = c.stateNode.containerInfo;
          Xj = true;
          Yj(a, b, c);
          X = d;
          Xj = e;
          break;
        case 0:
        case 11:
        case 14:
        case 15:
          if (!U && (d = c.updateQueue, null !== d && (d = d.lastEffect, null !== d))) {
            e = d = d.next;
            do {
              var f = e, g = f.destroy;
              f = f.tag;
              void 0 !== g && (0 !== (f & 2) ? Mj(c, b, g) : 0 !== (f & 4) && Mj(c, b, g));
              e = e.next;
            } while (e !== d);
          }
          Yj(a, b, c);
          break;
        case 1:
          if (!U && (Lj(c, b), d = c.stateNode, "function" === typeof d.componentWillUnmount)) try {
            d.props = c.memoizedProps, d.state = c.memoizedState, d.componentWillUnmount();
          } catch (h) {
            W(c, b, h);
          }
          Yj(a, b, c);
          break;
        case 21:
          Yj(a, b, c);
          break;
        case 22:
          c.mode & 1 ? (U = (d = U) || null !== c.memoizedState, Yj(a, b, c), U = d) : Yj(a, b, c);
          break;
        default:
          Yj(a, b, c);
      }
    }
    function ak(a) {
      var b = a.updateQueue;
      if (null !== b) {
        a.updateQueue = null;
        var c = a.stateNode;
        null === c && (c = a.stateNode = new Kj());
        b.forEach(function(b2) {
          var d = bk.bind(null, a, b2);
          c.has(b2) || (c.add(b2), b2.then(d, d));
        });
      }
    }
    function ck(a, b) {
      var c = b.deletions;
      if (null !== c) for (var d = 0; d < c.length; d++) {
        var e = c[d];
        try {
          var f = a, g = b, h = g;
          a: for (; null !== h; ) {
            switch (h.tag) {
              case 5:
                X = h.stateNode;
                Xj = false;
                break a;
              case 3:
                X = h.stateNode.containerInfo;
                Xj = true;
                break a;
              case 4:
                X = h.stateNode.containerInfo;
                Xj = true;
                break a;
            }
            h = h.return;
          }
          if (null === X) throw Error(p(160));
          Zj(f, g, e);
          X = null;
          Xj = false;
          var k = e.alternate;
          null !== k && (k.return = null);
          e.return = null;
        } catch (l) {
          W(e, b, l);
        }
      }
      if (b.subtreeFlags & 12854) for (b = b.child; null !== b; ) dk(b, a), b = b.sibling;
    }
    function dk(a, b) {
      var c = a.alternate, d = a.flags;
      switch (a.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          ck(b, a);
          ek(a);
          if (d & 4) {
            try {
              Pj(3, a, a.return), Qj(3, a);
            } catch (t) {
              W(a, a.return, t);
            }
            try {
              Pj(5, a, a.return);
            } catch (t) {
              W(a, a.return, t);
            }
          }
          break;
        case 1:
          ck(b, a);
          ek(a);
          d & 512 && null !== c && Lj(c, c.return);
          break;
        case 5:
          ck(b, a);
          ek(a);
          d & 512 && null !== c && Lj(c, c.return);
          if (a.flags & 32) {
            var e = a.stateNode;
            try {
              ob(e, "");
            } catch (t) {
              W(a, a.return, t);
            }
          }
          if (d & 4 && (e = a.stateNode, null != e)) {
            var f = a.memoizedProps, g = null !== c ? c.memoizedProps : f, h = a.type, k = a.updateQueue;
            a.updateQueue = null;
            if (null !== k) try {
              "input" === h && "radio" === f.type && null != f.name && ab(e, f);
              vb(h, g);
              var l = vb(h, f);
              for (g = 0; g < k.length; g += 2) {
                var m = k[g], q = k[g + 1];
                "style" === m ? sb(e, q) : "dangerouslySetInnerHTML" === m ? nb(e, q) : "children" === m ? ob(e, q) : ta(e, m, q, l);
              }
              switch (h) {
                case "input":
                  bb(e, f);
                  break;
                case "textarea":
                  ib(e, f);
                  break;
                case "select":
                  var r = e._wrapperState.wasMultiple;
                  e._wrapperState.wasMultiple = !!f.multiple;
                  var y = f.value;
                  null != y ? fb(e, !!f.multiple, y, false) : r !== !!f.multiple && (null != f.defaultValue ? fb(
                    e,
                    !!f.multiple,
                    f.defaultValue,
                    true
                  ) : fb(e, !!f.multiple, f.multiple ? [] : "", false));
              }
              e[Pf] = f;
            } catch (t) {
              W(a, a.return, t);
            }
          }
          break;
        case 6:
          ck(b, a);
          ek(a);
          if (d & 4) {
            if (null === a.stateNode) throw Error(p(162));
            e = a.stateNode;
            f = a.memoizedProps;
            try {
              e.nodeValue = f;
            } catch (t) {
              W(a, a.return, t);
            }
          }
          break;
        case 3:
          ck(b, a);
          ek(a);
          if (d & 4 && null !== c && c.memoizedState.isDehydrated) try {
            bd(b.containerInfo);
          } catch (t) {
            W(a, a.return, t);
          }
          break;
        case 4:
          ck(b, a);
          ek(a);
          break;
        case 13:
          ck(b, a);
          ek(a);
          e = a.child;
          e.flags & 8192 && (f = null !== e.memoizedState, e.stateNode.isHidden = f, !f || null !== e.alternate && null !== e.alternate.memoizedState || (fk = B()));
          d & 4 && ak(a);
          break;
        case 22:
          m = null !== c && null !== c.memoizedState;
          a.mode & 1 ? (U = (l = U) || m, ck(b, a), U = l) : ck(b, a);
          ek(a);
          if (d & 8192) {
            l = null !== a.memoizedState;
            if ((a.stateNode.isHidden = l) && !m && 0 !== (a.mode & 1)) for (V = a, m = a.child; null !== m; ) {
              for (q = V = m; null !== V; ) {
                r = V;
                y = r.child;
                switch (r.tag) {
                  case 0:
                  case 11:
                  case 14:
                  case 15:
                    Pj(4, r, r.return);
                    break;
                  case 1:
                    Lj(r, r.return);
                    var n = r.stateNode;
                    if ("function" === typeof n.componentWillUnmount) {
                      d = r;
                      c = r.return;
                      try {
                        b = d, n.props = b.memoizedProps, n.state = b.memoizedState, n.componentWillUnmount();
                      } catch (t) {
                        W(d, c, t);
                      }
                    }
                    break;
                  case 5:
                    Lj(r, r.return);
                    break;
                  case 22:
                    if (null !== r.memoizedState) {
                      gk(q);
                      continue;
                    }
                }
                null !== y ? (y.return = r, V = y) : gk(q);
              }
              m = m.sibling;
            }
            a: for (m = null, q = a; ; ) {
              if (5 === q.tag) {
                if (null === m) {
                  m = q;
                  try {
                    e = q.stateNode, l ? (f = e.style, "function" === typeof f.setProperty ? f.setProperty("display", "none", "important") : f.display = "none") : (h = q.stateNode, k = q.memoizedProps.style, g = void 0 !== k && null !== k && k.hasOwnProperty("display") ? k.display : null, h.style.display = rb("display", g));
                  } catch (t) {
                    W(a, a.return, t);
                  }
                }
              } else if (6 === q.tag) {
                if (null === m) try {
                  q.stateNode.nodeValue = l ? "" : q.memoizedProps;
                } catch (t) {
                  W(a, a.return, t);
                }
              } else if ((22 !== q.tag && 23 !== q.tag || null === q.memoizedState || q === a) && null !== q.child) {
                q.child.return = q;
                q = q.child;
                continue;
              }
              if (q === a) break a;
              for (; null === q.sibling; ) {
                if (null === q.return || q.return === a) break a;
                m === q && (m = null);
                q = q.return;
              }
              m === q && (m = null);
              q.sibling.return = q.return;
              q = q.sibling;
            }
          }
          break;
        case 19:
          ck(b, a);
          ek(a);
          d & 4 && ak(a);
          break;
        case 21:
          break;
        default:
          ck(
            b,
            a
          ), ek(a);
      }
    }
    function ek(a) {
      var b = a.flags;
      if (b & 2) {
        try {
          a: {
            for (var c = a.return; null !== c; ) {
              if (Tj(c)) {
                var d = c;
                break a;
              }
              c = c.return;
            }
            throw Error(p(160));
          }
          switch (d.tag) {
            case 5:
              var e = d.stateNode;
              d.flags & 32 && (ob(e, ""), d.flags &= -33);
              var f = Uj(a);
              Wj(a, f, e);
              break;
            case 3:
            case 4:
              var g = d.stateNode.containerInfo, h = Uj(a);
              Vj(a, h, g);
              break;
            default:
              throw Error(p(161));
          }
        } catch (k) {
          W(a, a.return, k);
        }
        a.flags &= -3;
      }
      b & 4096 && (a.flags &= -4097);
    }
    function hk(a, b, c) {
      V = a;
      ik(a, b, c);
    }
    function ik(a, b, c) {
      for (var d = 0 !== (a.mode & 1); null !== V; ) {
        var e = V, f = e.child;
        if (22 === e.tag && d) {
          var g = null !== e.memoizedState || Jj;
          if (!g) {
            var h = e.alternate, k = null !== h && null !== h.memoizedState || U;
            h = Jj;
            var l = U;
            Jj = g;
            if ((U = k) && !l) for (V = e; null !== V; ) g = V, k = g.child, 22 === g.tag && null !== g.memoizedState ? jk(e) : null !== k ? (k.return = g, V = k) : jk(e);
            for (; null !== f; ) V = f, ik(f, b, c), f = f.sibling;
            V = e;
            Jj = h;
            U = l;
          }
          kk(a, b, c);
        } else 0 !== (e.subtreeFlags & 8772) && null !== f ? (f.return = e, V = f) : kk(a, b, c);
      }
    }
    function kk(a) {
      for (; null !== V; ) {
        var b = V;
        if (0 !== (b.flags & 8772)) {
          var c = b.alternate;
          try {
            if (0 !== (b.flags & 8772)) switch (b.tag) {
              case 0:
              case 11:
              case 15:
                U || Qj(5, b);
                break;
              case 1:
                var d = b.stateNode;
                if (b.flags & 4 && !U) if (null === c) d.componentDidMount();
                else {
                  var e = b.elementType === b.type ? c.memoizedProps : Ci(b.type, c.memoizedProps);
                  d.componentDidUpdate(e, c.memoizedState, d.__reactInternalSnapshotBeforeUpdate);
                }
                var f = b.updateQueue;
                null !== f && sh(b, f, d);
                break;
              case 3:
                var g = b.updateQueue;
                if (null !== g) {
                  c = null;
                  if (null !== b.child) switch (b.child.tag) {
                    case 5:
                      c = b.child.stateNode;
                      break;
                    case 1:
                      c = b.child.stateNode;
                  }
                  sh(b, g, c);
                }
                break;
              case 5:
                var h = b.stateNode;
                if (null === c && b.flags & 4) {
                  c = h;
                  var k = b.memoizedProps;
                  switch (b.type) {
                    case "button":
                    case "input":
                    case "select":
                    case "textarea":
                      k.autoFocus && c.focus();
                      break;
                    case "img":
                      k.src && (c.src = k.src);
                  }
                }
                break;
              case 6:
                break;
              case 4:
                break;
              case 12:
                break;
              case 13:
                if (null === b.memoizedState) {
                  var l = b.alternate;
                  if (null !== l) {
                    var m = l.memoizedState;
                    if (null !== m) {
                      var q = m.dehydrated;
                      null !== q && bd(q);
                    }
                  }
                }
                break;
              case 19:
              case 17:
              case 21:
              case 22:
              case 23:
              case 25:
                break;
              default:
                throw Error(p(163));
            }
            U || b.flags & 512 && Rj(b);
          } catch (r) {
            W(b, b.return, r);
          }
        }
        if (b === a) {
          V = null;
          break;
        }
        c = b.sibling;
        if (null !== c) {
          c.return = b.return;
          V = c;
          break;
        }
        V = b.return;
      }
    }
    function gk(a) {
      for (; null !== V; ) {
        var b = V;
        if (b === a) {
          V = null;
          break;
        }
        var c = b.sibling;
        if (null !== c) {
          c.return = b.return;
          V = c;
          break;
        }
        V = b.return;
      }
    }
    function jk(a) {
      for (; null !== V; ) {
        var b = V;
        try {
          switch (b.tag) {
            case 0:
            case 11:
            case 15:
              var c = b.return;
              try {
                Qj(4, b);
              } catch (k) {
                W(b, c, k);
              }
              break;
            case 1:
              var d = b.stateNode;
              if ("function" === typeof d.componentDidMount) {
                var e = b.return;
                try {
                  d.componentDidMount();
                } catch (k) {
                  W(b, e, k);
                }
              }
              var f = b.return;
              try {
                Rj(b);
              } catch (k) {
                W(b, f, k);
              }
              break;
            case 5:
              var g = b.return;
              try {
                Rj(b);
              } catch (k) {
                W(b, g, k);
              }
          }
        } catch (k) {
          W(b, b.return, k);
        }
        if (b === a) {
          V = null;
          break;
        }
        var h = b.sibling;
        if (null !== h) {
          h.return = b.return;
          V = h;
          break;
        }
        V = b.return;
      }
    }
    var lk = Math.ceil;
    var mk = ua.ReactCurrentDispatcher;
    var nk = ua.ReactCurrentOwner;
    var ok = ua.ReactCurrentBatchConfig;
    var K = 0;
    var Q = null;
    var Y = null;
    var Z = 0;
    var fj = 0;
    var ej = Uf(0);
    var T = 0;
    var pk = null;
    var rh = 0;
    var qk = 0;
    var rk = 0;
    var sk = null;
    var tk = null;
    var fk = 0;
    var Gj = Infinity;
    var uk = null;
    var Oi = false;
    var Pi = null;
    var Ri = null;
    var vk = false;
    var wk = null;
    var xk = 0;
    var yk = 0;
    var zk = null;
    var Ak = -1;
    var Bk = 0;
    function R() {
      return 0 !== (K & 6) ? B() : -1 !== Ak ? Ak : Ak = B();
    }
    function yi(a) {
      if (0 === (a.mode & 1)) return 1;
      if (0 !== (K & 2) && 0 !== Z) return Z & -Z;
      if (null !== Kg.transition) return 0 === Bk && (Bk = yc()), Bk;
      a = C;
      if (0 !== a) return a;
      a = window.event;
      a = void 0 === a ? 16 : jd(a.type);
      return a;
    }
    function gi(a, b, c, d) {
      if (50 < yk) throw yk = 0, zk = null, Error(p(185));
      Ac(a, c, d);
      if (0 === (K & 2) || a !== Q) a === Q && (0 === (K & 2) && (qk |= c), 4 === T && Ck(a, Z)), Dk(a, d), 1 === c && 0 === K && 0 === (b.mode & 1) && (Gj = B() + 500, fg && jg());
    }
    function Dk(a, b) {
      var c = a.callbackNode;
      wc(a, b);
      var d = uc(a, a === Q ? Z : 0);
      if (0 === d) null !== c && bc(c), a.callbackNode = null, a.callbackPriority = 0;
      else if (b = d & -d, a.callbackPriority !== b) {
        null != c && bc(c);
        if (1 === b) 0 === a.tag ? ig(Ek.bind(null, a)) : hg(Ek.bind(null, a)), Jf(function() {
          0 === (K & 6) && jg();
        }), c = null;
        else {
          switch (Dc(d)) {
            case 1:
              c = fc;
              break;
            case 4:
              c = gc;
              break;
            case 16:
              c = hc;
              break;
            case 536870912:
              c = jc;
              break;
            default:
              c = hc;
          }
          c = Fk(c, Gk.bind(null, a));
        }
        a.callbackPriority = b;
        a.callbackNode = c;
      }
    }
    function Gk(a, b) {
      Ak = -1;
      Bk = 0;
      if (0 !== (K & 6)) throw Error(p(327));
      var c = a.callbackNode;
      if (Hk() && a.callbackNode !== c) return null;
      var d = uc(a, a === Q ? Z : 0);
      if (0 === d) return null;
      if (0 !== (d & 30) || 0 !== (d & a.expiredLanes) || b) b = Ik(a, d);
      else {
        b = d;
        var e = K;
        K |= 2;
        var f = Jk();
        if (Q !== a || Z !== b) uk = null, Gj = B() + 500, Kk(a, b);
        do
          try {
            Lk();
            break;
          } catch (h) {
            Mk(a, h);
          }
        while (1);
        $g();
        mk.current = f;
        K = e;
        null !== Y ? b = 0 : (Q = null, Z = 0, b = T);
      }
      if (0 !== b) {
        2 === b && (e = xc(a), 0 !== e && (d = e, b = Nk(a, e)));
        if (1 === b) throw c = pk, Kk(a, 0), Ck(a, d), Dk(a, B()), c;
        if (6 === b) Ck(a, d);
        else {
          e = a.current.alternate;
          if (0 === (d & 30) && !Ok(e) && (b = Ik(a, d), 2 === b && (f = xc(a), 0 !== f && (d = f, b = Nk(a, f))), 1 === b)) throw c = pk, Kk(a, 0), Ck(a, d), Dk(a, B()), c;
          a.finishedWork = e;
          a.finishedLanes = d;
          switch (b) {
            case 0:
            case 1:
              throw Error(p(345));
            case 2:
              Pk(a, tk, uk);
              break;
            case 3:
              Ck(a, d);
              if ((d & 130023424) === d && (b = fk + 500 - B(), 10 < b)) {
                if (0 !== uc(a, 0)) break;
                e = a.suspendedLanes;
                if ((e & d) !== d) {
                  R();
                  a.pingedLanes |= a.suspendedLanes & e;
                  break;
                }
                a.timeoutHandle = Ff(Pk.bind(null, a, tk, uk), b);
                break;
              }
              Pk(a, tk, uk);
              break;
            case 4:
              Ck(a, d);
              if ((d & 4194240) === d) break;
              b = a.eventTimes;
              for (e = -1; 0 < d; ) {
                var g = 31 - oc(d);
                f = 1 << g;
                g = b[g];
                g > e && (e = g);
                d &= ~f;
              }
              d = e;
              d = B() - d;
              d = (120 > d ? 120 : 480 > d ? 480 : 1080 > d ? 1080 : 1920 > d ? 1920 : 3e3 > d ? 3e3 : 4320 > d ? 4320 : 1960 * lk(d / 1960)) - d;
              if (10 < d) {
                a.timeoutHandle = Ff(Pk.bind(null, a, tk, uk), d);
                break;
              }
              Pk(a, tk, uk);
              break;
            case 5:
              Pk(a, tk, uk);
              break;
            default:
              throw Error(p(329));
          }
        }
      }
      Dk(a, B());
      return a.callbackNode === c ? Gk.bind(null, a) : null;
    }
    function Nk(a, b) {
      var c = sk;
      a.current.memoizedState.isDehydrated && (Kk(a, b).flags |= 256);
      a = Ik(a, b);
      2 !== a && (b = tk, tk = c, null !== b && Fj(b));
      return a;
    }
    function Fj(a) {
      null === tk ? tk = a : tk.push.apply(tk, a);
    }
    function Ok(a) {
      for (var b = a; ; ) {
        if (b.flags & 16384) {
          var c = b.updateQueue;
          if (null !== c && (c = c.stores, null !== c)) for (var d = 0; d < c.length; d++) {
            var e = c[d], f = e.getSnapshot;
            e = e.value;
            try {
              if (!He(f(), e)) return false;
            } catch (g) {
              return false;
            }
          }
        }
        c = b.child;
        if (b.subtreeFlags & 16384 && null !== c) c.return = b, b = c;
        else {
          if (b === a) break;
          for (; null === b.sibling; ) {
            if (null === b.return || b.return === a) return true;
            b = b.return;
          }
          b.sibling.return = b.return;
          b = b.sibling;
        }
      }
      return true;
    }
    function Ck(a, b) {
      b &= ~rk;
      b &= ~qk;
      a.suspendedLanes |= b;
      a.pingedLanes &= ~b;
      for (a = a.expirationTimes; 0 < b; ) {
        var c = 31 - oc(b), d = 1 << c;
        a[c] = -1;
        b &= ~d;
      }
    }
    function Ek(a) {
      if (0 !== (K & 6)) throw Error(p(327));
      Hk();
      var b = uc(a, 0);
      if (0 === (b & 1)) return Dk(a, B()), null;
      var c = Ik(a, b);
      if (0 !== a.tag && 2 === c) {
        var d = xc(a);
        0 !== d && (b = d, c = Nk(a, d));
      }
      if (1 === c) throw c = pk, Kk(a, 0), Ck(a, b), Dk(a, B()), c;
      if (6 === c) throw Error(p(345));
      a.finishedWork = a.current.alternate;
      a.finishedLanes = b;
      Pk(a, tk, uk);
      Dk(a, B());
      return null;
    }
    function Qk(a, b) {
      var c = K;
      K |= 1;
      try {
        return a(b);
      } finally {
        K = c, 0 === K && (Gj = B() + 500, fg && jg());
      }
    }
    function Rk(a) {
      null !== wk && 0 === wk.tag && 0 === (K & 6) && Hk();
      var b = K;
      K |= 1;
      var c = ok.transition, d = C;
      try {
        if (ok.transition = null, C = 1, a) return a();
      } finally {
        C = d, ok.transition = c, K = b, 0 === (K & 6) && jg();
      }
    }
    function Hj() {
      fj = ej.current;
      E(ej);
    }
    function Kk(a, b) {
      a.finishedWork = null;
      a.finishedLanes = 0;
      var c = a.timeoutHandle;
      -1 !== c && (a.timeoutHandle = -1, Gf(c));
      if (null !== Y) for (c = Y.return; null !== c; ) {
        var d = c;
        wg(d);
        switch (d.tag) {
          case 1:
            d = d.type.childContextTypes;
            null !== d && void 0 !== d && $f();
            break;
          case 3:
            zh();
            E(Wf);
            E(H);
            Eh();
            break;
          case 5:
            Bh(d);
            break;
          case 4:
            zh();
            break;
          case 13:
            E(L);
            break;
          case 19:
            E(L);
            break;
          case 10:
            ah(d.type._context);
            break;
          case 22:
          case 23:
            Hj();
        }
        c = c.return;
      }
      Q = a;
      Y = a = Pg(a.current, null);
      Z = fj = b;
      T = 0;
      pk = null;
      rk = qk = rh = 0;
      tk = sk = null;
      if (null !== fh) {
        for (b = 0; b < fh.length; b++) if (c = fh[b], d = c.interleaved, null !== d) {
          c.interleaved = null;
          var e = d.next, f = c.pending;
          if (null !== f) {
            var g = f.next;
            f.next = e;
            d.next = g;
          }
          c.pending = d;
        }
        fh = null;
      }
      return a;
    }
    function Mk(a, b) {
      do {
        var c = Y;
        try {
          $g();
          Fh.current = Rh;
          if (Ih) {
            for (var d = M.memoizedState; null !== d; ) {
              var e = d.queue;
              null !== e && (e.pending = null);
              d = d.next;
            }
            Ih = false;
          }
          Hh = 0;
          O = N = M = null;
          Jh = false;
          Kh = 0;
          nk.current = null;
          if (null === c || null === c.return) {
            T = 1;
            pk = b;
            Y = null;
            break;
          }
          a: {
            var f = a, g = c.return, h = c, k = b;
            b = Z;
            h.flags |= 32768;
            if (null !== k && "object" === typeof k && "function" === typeof k.then) {
              var l = k, m = h, q = m.tag;
              if (0 === (m.mode & 1) && (0 === q || 11 === q || 15 === q)) {
                var r = m.alternate;
                r ? (m.updateQueue = r.updateQueue, m.memoizedState = r.memoizedState, m.lanes = r.lanes) : (m.updateQueue = null, m.memoizedState = null);
              }
              var y = Ui(g);
              if (null !== y) {
                y.flags &= -257;
                Vi(y, g, h, f, b);
                y.mode & 1 && Si(f, l, b);
                b = y;
                k = l;
                var n = b.updateQueue;
                if (null === n) {
                  var t = /* @__PURE__ */ new Set();
                  t.add(k);
                  b.updateQueue = t;
                } else n.add(k);
                break a;
              } else {
                if (0 === (b & 1)) {
                  Si(f, l, b);
                  tj();
                  break a;
                }
                k = Error(p(426));
              }
            } else if (I && h.mode & 1) {
              var J = Ui(g);
              if (null !== J) {
                0 === (J.flags & 65536) && (J.flags |= 256);
                Vi(J, g, h, f, b);
                Jg(Ji(k, h));
                break a;
              }
            }
            f = k = Ji(k, h);
            4 !== T && (T = 2);
            null === sk ? sk = [f] : sk.push(f);
            f = g;
            do {
              switch (f.tag) {
                case 3:
                  f.flags |= 65536;
                  b &= -b;
                  f.lanes |= b;
                  var x = Ni(f, k, b);
                  ph(f, x);
                  break a;
                case 1:
                  h = k;
                  var w = f.type, u = f.stateNode;
                  if (0 === (f.flags & 128) && ("function" === typeof w.getDerivedStateFromError || null !== u && "function" === typeof u.componentDidCatch && (null === Ri || !Ri.has(u)))) {
                    f.flags |= 65536;
                    b &= -b;
                    f.lanes |= b;
                    var F = Qi(f, h, b);
                    ph(f, F);
                    break a;
                  }
              }
              f = f.return;
            } while (null !== f);
          }
          Sk(c);
        } catch (na) {
          b = na;
          Y === c && null !== c && (Y = c = c.return);
          continue;
        }
        break;
      } while (1);
    }
    function Jk() {
      var a = mk.current;
      mk.current = Rh;
      return null === a ? Rh : a;
    }
    function tj() {
      if (0 === T || 3 === T || 2 === T) T = 4;
      null === Q || 0 === (rh & 268435455) && 0 === (qk & 268435455) || Ck(Q, Z);
    }
    function Ik(a, b) {
      var c = K;
      K |= 2;
      var d = Jk();
      if (Q !== a || Z !== b) uk = null, Kk(a, b);
      do
        try {
          Tk();
          break;
        } catch (e) {
          Mk(a, e);
        }
      while (1);
      $g();
      K = c;
      mk.current = d;
      if (null !== Y) throw Error(p(261));
      Q = null;
      Z = 0;
      return T;
    }
    function Tk() {
      for (; null !== Y; ) Uk(Y);
    }
    function Lk() {
      for (; null !== Y && !cc(); ) Uk(Y);
    }
    function Uk(a) {
      var b = Vk(a.alternate, a, fj);
      a.memoizedProps = a.pendingProps;
      null === b ? Sk(a) : Y = b;
      nk.current = null;
    }
    function Sk(a) {
      var b = a;
      do {
        var c = b.alternate;
        a = b.return;
        if (0 === (b.flags & 32768)) {
          if (c = Ej(c, b, fj), null !== c) {
            Y = c;
            return;
          }
        } else {
          c = Ij(c, b);
          if (null !== c) {
            c.flags &= 32767;
            Y = c;
            return;
          }
          if (null !== a) a.flags |= 32768, a.subtreeFlags = 0, a.deletions = null;
          else {
            T = 6;
            Y = null;
            return;
          }
        }
        b = b.sibling;
        if (null !== b) {
          Y = b;
          return;
        }
        Y = b = a;
      } while (null !== b);
      0 === T && (T = 5);
    }
    function Pk(a, b, c) {
      var d = C, e = ok.transition;
      try {
        ok.transition = null, C = 1, Wk(a, b, c, d);
      } finally {
        ok.transition = e, C = d;
      }
      return null;
    }
    function Wk(a, b, c, d) {
      do
        Hk();
      while (null !== wk);
      if (0 !== (K & 6)) throw Error(p(327));
      c = a.finishedWork;
      var e = a.finishedLanes;
      if (null === c) return null;
      a.finishedWork = null;
      a.finishedLanes = 0;
      if (c === a.current) throw Error(p(177));
      a.callbackNode = null;
      a.callbackPriority = 0;
      var f = c.lanes | c.childLanes;
      Bc(a, f);
      a === Q && (Y = Q = null, Z = 0);
      0 === (c.subtreeFlags & 2064) && 0 === (c.flags & 2064) || vk || (vk = true, Fk(hc, function() {
        Hk();
        return null;
      }));
      f = 0 !== (c.flags & 15990);
      if (0 !== (c.subtreeFlags & 15990) || f) {
        f = ok.transition;
        ok.transition = null;
        var g = C;
        C = 1;
        var h = K;
        K |= 4;
        nk.current = null;
        Oj(a, c);
        dk(c, a);
        Oe(Df);
        dd = !!Cf;
        Df = Cf = null;
        a.current = c;
        hk(c, a, e);
        dc();
        K = h;
        C = g;
        ok.transition = f;
      } else a.current = c;
      vk && (vk = false, wk = a, xk = e);
      f = a.pendingLanes;
      0 === f && (Ri = null);
      mc(c.stateNode, d);
      Dk(a, B());
      if (null !== b) for (d = a.onRecoverableError, c = 0; c < b.length; c++) e = b[c], d(e.value, { componentStack: e.stack, digest: e.digest });
      if (Oi) throw Oi = false, a = Pi, Pi = null, a;
      0 !== (xk & 1) && 0 !== a.tag && Hk();
      f = a.pendingLanes;
      0 !== (f & 1) ? a === zk ? yk++ : (yk = 0, zk = a) : yk = 0;
      jg();
      return null;
    }
    function Hk() {
      if (null !== wk) {
        var a = Dc(xk), b = ok.transition, c = C;
        try {
          ok.transition = null;
          C = 16 > a ? 16 : a;
          if (null === wk) var d = false;
          else {
            a = wk;
            wk = null;
            xk = 0;
            if (0 !== (K & 6)) throw Error(p(331));
            var e = K;
            K |= 4;
            for (V = a.current; null !== V; ) {
              var f = V, g = f.child;
              if (0 !== (V.flags & 16)) {
                var h = f.deletions;
                if (null !== h) {
                  for (var k = 0; k < h.length; k++) {
                    var l = h[k];
                    for (V = l; null !== V; ) {
                      var m = V;
                      switch (m.tag) {
                        case 0:
                        case 11:
                        case 15:
                          Pj(8, m, f);
                      }
                      var q = m.child;
                      if (null !== q) q.return = m, V = q;
                      else for (; null !== V; ) {
                        m = V;
                        var r = m.sibling, y = m.return;
                        Sj(m);
                        if (m === l) {
                          V = null;
                          break;
                        }
                        if (null !== r) {
                          r.return = y;
                          V = r;
                          break;
                        }
                        V = y;
                      }
                    }
                  }
                  var n = f.alternate;
                  if (null !== n) {
                    var t = n.child;
                    if (null !== t) {
                      n.child = null;
                      do {
                        var J = t.sibling;
                        t.sibling = null;
                        t = J;
                      } while (null !== t);
                    }
                  }
                  V = f;
                }
              }
              if (0 !== (f.subtreeFlags & 2064) && null !== g) g.return = f, V = g;
              else b: for (; null !== V; ) {
                f = V;
                if (0 !== (f.flags & 2048)) switch (f.tag) {
                  case 0:
                  case 11:
                  case 15:
                    Pj(9, f, f.return);
                }
                var x = f.sibling;
                if (null !== x) {
                  x.return = f.return;
                  V = x;
                  break b;
                }
                V = f.return;
              }
            }
            var w = a.current;
            for (V = w; null !== V; ) {
              g = V;
              var u = g.child;
              if (0 !== (g.subtreeFlags & 2064) && null !== u) u.return = g, V = u;
              else b: for (g = w; null !== V; ) {
                h = V;
                if (0 !== (h.flags & 2048)) try {
                  switch (h.tag) {
                    case 0:
                    case 11:
                    case 15:
                      Qj(9, h);
                  }
                } catch (na) {
                  W(h, h.return, na);
                }
                if (h === g) {
                  V = null;
                  break b;
                }
                var F = h.sibling;
                if (null !== F) {
                  F.return = h.return;
                  V = F;
                  break b;
                }
                V = h.return;
              }
            }
            K = e;
            jg();
            if (lc && "function" === typeof lc.onPostCommitFiberRoot) try {
              lc.onPostCommitFiberRoot(kc, a);
            } catch (na) {
            }
            d = true;
          }
          return d;
        } finally {
          C = c, ok.transition = b;
        }
      }
      return false;
    }
    function Xk(a, b, c) {
      b = Ji(c, b);
      b = Ni(a, b, 1);
      a = nh(a, b, 1);
      b = R();
      null !== a && (Ac(a, 1, b), Dk(a, b));
    }
    function W(a, b, c) {
      if (3 === a.tag) Xk(a, a, c);
      else for (; null !== b; ) {
        if (3 === b.tag) {
          Xk(b, a, c);
          break;
        } else if (1 === b.tag) {
          var d = b.stateNode;
          if ("function" === typeof b.type.getDerivedStateFromError || "function" === typeof d.componentDidCatch && (null === Ri || !Ri.has(d))) {
            a = Ji(c, a);
            a = Qi(b, a, 1);
            b = nh(b, a, 1);
            a = R();
            null !== b && (Ac(b, 1, a), Dk(b, a));
            break;
          }
        }
        b = b.return;
      }
    }
    function Ti(a, b, c) {
      var d = a.pingCache;
      null !== d && d.delete(b);
      b = R();
      a.pingedLanes |= a.suspendedLanes & c;
      Q === a && (Z & c) === c && (4 === T || 3 === T && (Z & 130023424) === Z && 500 > B() - fk ? Kk(a, 0) : rk |= c);
      Dk(a, b);
    }
    function Yk(a, b) {
      0 === b && (0 === (a.mode & 1) ? b = 1 : (b = sc, sc <<= 1, 0 === (sc & 130023424) && (sc = 4194304)));
      var c = R();
      a = ih(a, b);
      null !== a && (Ac(a, b, c), Dk(a, c));
    }
    function uj(a) {
      var b = a.memoizedState, c = 0;
      null !== b && (c = b.retryLane);
      Yk(a, c);
    }
    function bk(a, b) {
      var c = 0;
      switch (a.tag) {
        case 13:
          var d = a.stateNode;
          var e = a.memoizedState;
          null !== e && (c = e.retryLane);
          break;
        case 19:
          d = a.stateNode;
          break;
        default:
          throw Error(p(314));
      }
      null !== d && d.delete(b);
      Yk(a, c);
    }
    var Vk;
    Vk = function(a, b, c) {
      if (null !== a) if (a.memoizedProps !== b.pendingProps || Wf.current) dh = true;
      else {
        if (0 === (a.lanes & c) && 0 === (b.flags & 128)) return dh = false, yj(a, b, c);
        dh = 0 !== (a.flags & 131072) ? true : false;
      }
      else dh = false, I && 0 !== (b.flags & 1048576) && ug(b, ng, b.index);
      b.lanes = 0;
      switch (b.tag) {
        case 2:
          var d = b.type;
          ij(a, b);
          a = b.pendingProps;
          var e = Yf(b, H.current);
          ch(b, c);
          e = Nh(null, b, d, a, e, c);
          var f = Sh();
          b.flags |= 1;
          "object" === typeof e && null !== e && "function" === typeof e.render && void 0 === e.$$typeof ? (b.tag = 1, b.memoizedState = null, b.updateQueue = null, Zf(d) ? (f = true, cg(b)) : f = false, b.memoizedState = null !== e.state && void 0 !== e.state ? e.state : null, kh(b), e.updater = Ei, b.stateNode = e, e._reactInternals = b, Ii(b, d, a, c), b = jj(null, b, d, true, f, c)) : (b.tag = 0, I && f && vg(b), Xi(null, b, e, c), b = b.child);
          return b;
        case 16:
          d = b.elementType;
          a: {
            ij(a, b);
            a = b.pendingProps;
            e = d._init;
            d = e(d._payload);
            b.type = d;
            e = b.tag = Zk(d);
            a = Ci(d, a);
            switch (e) {
              case 0:
                b = cj(null, b, d, a, c);
                break a;
              case 1:
                b = hj(null, b, d, a, c);
                break a;
              case 11:
                b = Yi(null, b, d, a, c);
                break a;
              case 14:
                b = $i(null, b, d, Ci(d.type, a), c);
                break a;
            }
            throw Error(p(
              306,
              d,
              ""
            ));
          }
          return b;
        case 0:
          return d = b.type, e = b.pendingProps, e = b.elementType === d ? e : Ci(d, e), cj(a, b, d, e, c);
        case 1:
          return d = b.type, e = b.pendingProps, e = b.elementType === d ? e : Ci(d, e), hj(a, b, d, e, c);
        case 3:
          a: {
            kj(b);
            if (null === a) throw Error(p(387));
            d = b.pendingProps;
            f = b.memoizedState;
            e = f.element;
            lh(a, b);
            qh(b, d, null, c);
            var g = b.memoizedState;
            d = g.element;
            if (f.isDehydrated) if (f = { element: d, isDehydrated: false, cache: g.cache, pendingSuspenseBoundaries: g.pendingSuspenseBoundaries, transitions: g.transitions }, b.updateQueue.baseState = f, b.memoizedState = f, b.flags & 256) {
              e = Ji(Error(p(423)), b);
              b = lj(a, b, d, c, e);
              break a;
            } else if (d !== e) {
              e = Ji(Error(p(424)), b);
              b = lj(a, b, d, c, e);
              break a;
            } else for (yg = Lf(b.stateNode.containerInfo.firstChild), xg = b, I = true, zg = null, c = Vg(b, null, d, c), b.child = c; c; ) c.flags = c.flags & -3 | 4096, c = c.sibling;
            else {
              Ig();
              if (d === e) {
                b = Zi(a, b, c);
                break a;
              }
              Xi(a, b, d, c);
            }
            b = b.child;
          }
          return b;
        case 5:
          return Ah(b), null === a && Eg(b), d = b.type, e = b.pendingProps, f = null !== a ? a.memoizedProps : null, g = e.children, Ef(d, e) ? g = null : null !== f && Ef(d, f) && (b.flags |= 32), gj(a, b), Xi(a, b, g, c), b.child;
        case 6:
          return null === a && Eg(b), null;
        case 13:
          return oj(a, b, c);
        case 4:
          return yh(b, b.stateNode.containerInfo), d = b.pendingProps, null === a ? b.child = Ug(b, null, d, c) : Xi(a, b, d, c), b.child;
        case 11:
          return d = b.type, e = b.pendingProps, e = b.elementType === d ? e : Ci(d, e), Yi(a, b, d, e, c);
        case 7:
          return Xi(a, b, b.pendingProps, c), b.child;
        case 8:
          return Xi(a, b, b.pendingProps.children, c), b.child;
        case 12:
          return Xi(a, b, b.pendingProps.children, c), b.child;
        case 10:
          a: {
            d = b.type._context;
            e = b.pendingProps;
            f = b.memoizedProps;
            g = e.value;
            G(Wg, d._currentValue);
            d._currentValue = g;
            if (null !== f) if (He(f.value, g)) {
              if (f.children === e.children && !Wf.current) {
                b = Zi(a, b, c);
                break a;
              }
            } else for (f = b.child, null !== f && (f.return = b); null !== f; ) {
              var h = f.dependencies;
              if (null !== h) {
                g = f.child;
                for (var k = h.firstContext; null !== k; ) {
                  if (k.context === d) {
                    if (1 === f.tag) {
                      k = mh(-1, c & -c);
                      k.tag = 2;
                      var l = f.updateQueue;
                      if (null !== l) {
                        l = l.shared;
                        var m = l.pending;
                        null === m ? k.next = k : (k.next = m.next, m.next = k);
                        l.pending = k;
                      }
                    }
                    f.lanes |= c;
                    k = f.alternate;
                    null !== k && (k.lanes |= c);
                    bh(
                      f.return,
                      c,
                      b
                    );
                    h.lanes |= c;
                    break;
                  }
                  k = k.next;
                }
              } else if (10 === f.tag) g = f.type === b.type ? null : f.child;
              else if (18 === f.tag) {
                g = f.return;
                if (null === g) throw Error(p(341));
                g.lanes |= c;
                h = g.alternate;
                null !== h && (h.lanes |= c);
                bh(g, c, b);
                g = f.sibling;
              } else g = f.child;
              if (null !== g) g.return = f;
              else for (g = f; null !== g; ) {
                if (g === b) {
                  g = null;
                  break;
                }
                f = g.sibling;
                if (null !== f) {
                  f.return = g.return;
                  g = f;
                  break;
                }
                g = g.return;
              }
              f = g;
            }
            Xi(a, b, e.children, c);
            b = b.child;
          }
          return b;
        case 9:
          return e = b.type, d = b.pendingProps.children, ch(b, c), e = eh(e), d = d(e), b.flags |= 1, Xi(a, b, d, c), b.child;
        case 14:
          return d = b.type, e = Ci(d, b.pendingProps), e = Ci(d.type, e), $i(a, b, d, e, c);
        case 15:
          return bj(a, b, b.type, b.pendingProps, c);
        case 17:
          return d = b.type, e = b.pendingProps, e = b.elementType === d ? e : Ci(d, e), ij(a, b), b.tag = 1, Zf(d) ? (a = true, cg(b)) : a = false, ch(b, c), Gi(b, d, e), Ii(b, d, e, c), jj(null, b, d, true, a, c);
        case 19:
          return xj(a, b, c);
        case 22:
          return dj(a, b, c);
      }
      throw Error(p(156, b.tag));
    };
    function Fk(a, b) {
      return ac(a, b);
    }
    function $k(a, b, c, d) {
      this.tag = a;
      this.key = c;
      this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
      this.index = 0;
      this.ref = null;
      this.pendingProps = b;
      this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
      this.mode = d;
      this.subtreeFlags = this.flags = 0;
      this.deletions = null;
      this.childLanes = this.lanes = 0;
      this.alternate = null;
    }
    function Bg(a, b, c, d) {
      return new $k(a, b, c, d);
    }
    function aj(a) {
      a = a.prototype;
      return !(!a || !a.isReactComponent);
    }
    function Zk(a) {
      if ("function" === typeof a) return aj(a) ? 1 : 0;
      if (void 0 !== a && null !== a) {
        a = a.$$typeof;
        if (a === Da) return 11;
        if (a === Ga) return 14;
      }
      return 2;
    }
    function Pg(a, b) {
      var c = a.alternate;
      null === c ? (c = Bg(a.tag, b, a.key, a.mode), c.elementType = a.elementType, c.type = a.type, c.stateNode = a.stateNode, c.alternate = a, a.alternate = c) : (c.pendingProps = b, c.type = a.type, c.flags = 0, c.subtreeFlags = 0, c.deletions = null);
      c.flags = a.flags & 14680064;
      c.childLanes = a.childLanes;
      c.lanes = a.lanes;
      c.child = a.child;
      c.memoizedProps = a.memoizedProps;
      c.memoizedState = a.memoizedState;
      c.updateQueue = a.updateQueue;
      b = a.dependencies;
      c.dependencies = null === b ? null : { lanes: b.lanes, firstContext: b.firstContext };
      c.sibling = a.sibling;
      c.index = a.index;
      c.ref = a.ref;
      return c;
    }
    function Rg(a, b, c, d, e, f) {
      var g = 2;
      d = a;
      if ("function" === typeof a) aj(a) && (g = 1);
      else if ("string" === typeof a) g = 5;
      else a: switch (a) {
        case ya:
          return Tg(c.children, e, f, b);
        case za:
          g = 8;
          e |= 8;
          break;
        case Aa:
          return a = Bg(12, c, b, e | 2), a.elementType = Aa, a.lanes = f, a;
        case Ea:
          return a = Bg(13, c, b, e), a.elementType = Ea, a.lanes = f, a;
        case Fa:
          return a = Bg(19, c, b, e), a.elementType = Fa, a.lanes = f, a;
        case Ia:
          return pj(c, e, f, b);
        default:
          if ("object" === typeof a && null !== a) switch (a.$$typeof) {
            case Ba:
              g = 10;
              break a;
            case Ca:
              g = 9;
              break a;
            case Da:
              g = 11;
              break a;
            case Ga:
              g = 14;
              break a;
            case Ha:
              g = 16;
              d = null;
              break a;
          }
          throw Error(p(130, null == a ? a : typeof a, ""));
      }
      b = Bg(g, c, b, e);
      b.elementType = a;
      b.type = d;
      b.lanes = f;
      return b;
    }
    function Tg(a, b, c, d) {
      a = Bg(7, a, d, b);
      a.lanes = c;
      return a;
    }
    function pj(a, b, c, d) {
      a = Bg(22, a, d, b);
      a.elementType = Ia;
      a.lanes = c;
      a.stateNode = { isHidden: false };
      return a;
    }
    function Qg(a, b, c) {
      a = Bg(6, a, null, b);
      a.lanes = c;
      return a;
    }
    function Sg(a, b, c) {
      b = Bg(4, null !== a.children ? a.children : [], a.key, b);
      b.lanes = c;
      b.stateNode = { containerInfo: a.containerInfo, pendingChildren: null, implementation: a.implementation };
      return b;
    }
    function al(a, b, c, d, e) {
      this.tag = b;
      this.containerInfo = a;
      this.finishedWork = this.pingCache = this.current = this.pendingChildren = null;
      this.timeoutHandle = -1;
      this.callbackNode = this.pendingContext = this.context = null;
      this.callbackPriority = 0;
      this.eventTimes = zc(0);
      this.expirationTimes = zc(-1);
      this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
      this.entanglements = zc(0);
      this.identifierPrefix = d;
      this.onRecoverableError = e;
      this.mutableSourceEagerHydrationData = null;
    }
    function bl(a, b, c, d, e, f, g, h, k) {
      a = new al(a, b, c, h, k);
      1 === b ? (b = 1, true === f && (b |= 8)) : b = 0;
      f = Bg(3, null, null, b);
      a.current = f;
      f.stateNode = a;
      f.memoizedState = { element: d, isDehydrated: c, cache: null, transitions: null, pendingSuspenseBoundaries: null };
      kh(f);
      return a;
    }
    function cl(a, b, c) {
      var d = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
      return { $$typeof: wa, key: null == d ? null : "" + d, children: a, containerInfo: b, implementation: c };
    }
    function dl(a) {
      if (!a) return Vf;
      a = a._reactInternals;
      a: {
        if (Vb(a) !== a || 1 !== a.tag) throw Error(p(170));
        var b = a;
        do {
          switch (b.tag) {
            case 3:
              b = b.stateNode.context;
              break a;
            case 1:
              if (Zf(b.type)) {
                b = b.stateNode.__reactInternalMemoizedMergedChildContext;
                break a;
              }
          }
          b = b.return;
        } while (null !== b);
        throw Error(p(171));
      }
      if (1 === a.tag) {
        var c = a.type;
        if (Zf(c)) return bg(a, c, b);
      }
      return b;
    }
    function el(a, b, c, d, e, f, g, h, k) {
      a = bl(c, d, true, a, e, f, g, h, k);
      a.context = dl(null);
      c = a.current;
      d = R();
      e = yi(c);
      f = mh(d, e);
      f.callback = void 0 !== b && null !== b ? b : null;
      nh(c, f, e);
      a.current.lanes = e;
      Ac(a, e, d);
      Dk(a, d);
      return a;
    }
    function fl(a, b, c, d) {
      var e = b.current, f = R(), g = yi(e);
      c = dl(c);
      null === b.context ? b.context = c : b.pendingContext = c;
      b = mh(f, g);
      b.payload = { element: a };
      d = void 0 === d ? null : d;
      null !== d && (b.callback = d);
      a = nh(e, b, g);
      null !== a && (gi(a, e, g, f), oh(a, e, g));
      return g;
    }
    function gl(a) {
      a = a.current;
      if (!a.child) return null;
      switch (a.child.tag) {
        case 5:
          return a.child.stateNode;
        default:
          return a.child.stateNode;
      }
    }
    function hl(a, b) {
      a = a.memoizedState;
      if (null !== a && null !== a.dehydrated) {
        var c = a.retryLane;
        a.retryLane = 0 !== c && c < b ? c : b;
      }
    }
    function il(a, b) {
      hl(a, b);
      (a = a.alternate) && hl(a, b);
    }
    function jl() {
      return null;
    }
    var kl = "function" === typeof reportError ? reportError : function(a) {
      console.error(a);
    };
    function ll(a) {
      this._internalRoot = a;
    }
    ml.prototype.render = ll.prototype.render = function(a) {
      var b = this._internalRoot;
      if (null === b) throw Error(p(409));
      fl(a, b, null, null);
    };
    ml.prototype.unmount = ll.prototype.unmount = function() {
      var a = this._internalRoot;
      if (null !== a) {
        this._internalRoot = null;
        var b = a.containerInfo;
        Rk(function() {
          fl(null, a, null, null);
        });
        b[uf] = null;
      }
    };
    function ml(a) {
      this._internalRoot = a;
    }
    ml.prototype.unstable_scheduleHydration = function(a) {
      if (a) {
        var b = Hc();
        a = { blockedOn: null, target: a, priority: b };
        for (var c = 0; c < Qc.length && 0 !== b && b < Qc[c].priority; c++) ;
        Qc.splice(c, 0, a);
        0 === c && Vc(a);
      }
    };
    function nl(a) {
      return !(!a || 1 !== a.nodeType && 9 !== a.nodeType && 11 !== a.nodeType);
    }
    function ol(a) {
      return !(!a || 1 !== a.nodeType && 9 !== a.nodeType && 11 !== a.nodeType && (8 !== a.nodeType || " react-mount-point-unstable " !== a.nodeValue));
    }
    function pl() {
    }
    function ql(a, b, c, d, e) {
      if (e) {
        if ("function" === typeof d) {
          var f = d;
          d = function() {
            var a2 = gl(g);
            f.call(a2);
          };
        }
        var g = el(b, d, a, 0, null, false, false, "", pl);
        a._reactRootContainer = g;
        a[uf] = g.current;
        sf(8 === a.nodeType ? a.parentNode : a);
        Rk();
        return g;
      }
      for (; e = a.lastChild; ) a.removeChild(e);
      if ("function" === typeof d) {
        var h = d;
        d = function() {
          var a2 = gl(k);
          h.call(a2);
        };
      }
      var k = bl(a, 0, false, null, null, false, false, "", pl);
      a._reactRootContainer = k;
      a[uf] = k.current;
      sf(8 === a.nodeType ? a.parentNode : a);
      Rk(function() {
        fl(b, k, c, d);
      });
      return k;
    }
    function rl(a, b, c, d, e) {
      var f = c._reactRootContainer;
      if (f) {
        var g = f;
        if ("function" === typeof e) {
          var h = e;
          e = function() {
            var a2 = gl(g);
            h.call(a2);
          };
        }
        fl(b, g, a, e);
      } else g = ql(c, b, a, e, d);
      return gl(g);
    }
    Ec = function(a) {
      switch (a.tag) {
        case 3:
          var b = a.stateNode;
          if (b.current.memoizedState.isDehydrated) {
            var c = tc(b.pendingLanes);
            0 !== c && (Cc(b, c | 1), Dk(b, B()), 0 === (K & 6) && (Gj = B() + 500, jg()));
          }
          break;
        case 13:
          Rk(function() {
            var b2 = ih(a, 1);
            if (null !== b2) {
              var c2 = R();
              gi(b2, a, 1, c2);
            }
          }), il(a, 1);
      }
    };
    Fc = function(a) {
      if (13 === a.tag) {
        var b = ih(a, 134217728);
        if (null !== b) {
          var c = R();
          gi(b, a, 134217728, c);
        }
        il(a, 134217728);
      }
    };
    Gc = function(a) {
      if (13 === a.tag) {
        var b = yi(a), c = ih(a, b);
        if (null !== c) {
          var d = R();
          gi(c, a, b, d);
        }
        il(a, b);
      }
    };
    Hc = function() {
      return C;
    };
    Ic = function(a, b) {
      var c = C;
      try {
        return C = a, b();
      } finally {
        C = c;
      }
    };
    yb = function(a, b, c) {
      switch (b) {
        case "input":
          bb(a, c);
          b = c.name;
          if ("radio" === c.type && null != b) {
            for (c = a; c.parentNode; ) c = c.parentNode;
            c = c.querySelectorAll("input[name=" + JSON.stringify("" + b) + '][type="radio"]');
            for (b = 0; b < c.length; b++) {
              var d = c[b];
              if (d !== a && d.form === a.form) {
                var e = Db(d);
                if (!e) throw Error(p(90));
                Wa(d);
                bb(d, e);
              }
            }
          }
          break;
        case "textarea":
          ib(a, c);
          break;
        case "select":
          b = c.value, null != b && fb(a, !!c.multiple, b, false);
      }
    };
    Gb = Qk;
    Hb = Rk;
    var sl = { usingClientEntryPoint: false, Events: [Cb, ue, Db, Eb, Fb, Qk] };
    var tl = { findFiberByHostInstance: Wc, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" };
    var ul = { bundleType: tl.bundleType, version: tl.version, rendererPackageName: tl.rendererPackageName, rendererConfig: tl.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: ua.ReactCurrentDispatcher, findHostInstanceByFiber: function(a) {
      a = Zb(a);
      return null === a ? null : a.stateNode;
    }, findFiberByHostInstance: tl.findFiberByHostInstance || jl, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
    if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
      vl = __REACT_DEVTOOLS_GLOBAL_HOOK__;
      if (!vl.isDisabled && vl.supportsFiber) try {
        kc = vl.inject(ul), lc = vl;
      } catch (a) {
      }
    }
    var vl;
    exports.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = sl;
    exports.createPortal = function(a, b) {
      var c = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
      if (!nl(b)) throw Error(p(200));
      return cl(a, b, null, c);
    };
    exports.createRoot = function(a, b) {
      if (!nl(a)) throw Error(p(299));
      var c = false, d = "", e = kl;
      null !== b && void 0 !== b && (true === b.unstable_strictMode && (c = true), void 0 !== b.identifierPrefix && (d = b.identifierPrefix), void 0 !== b.onRecoverableError && (e = b.onRecoverableError));
      b = bl(a, 1, false, null, null, c, false, d, e);
      a[uf] = b.current;
      sf(8 === a.nodeType ? a.parentNode : a);
      return new ll(b);
    };
    exports.findDOMNode = function(a) {
      if (null == a) return null;
      if (1 === a.nodeType) return a;
      var b = a._reactInternals;
      if (void 0 === b) {
        if ("function" === typeof a.render) throw Error(p(188));
        a = Object.keys(a).join(",");
        throw Error(p(268, a));
      }
      a = Zb(b);
      a = null === a ? null : a.stateNode;
      return a;
    };
    exports.flushSync = function(a) {
      return Rk(a);
    };
    exports.hydrate = function(a, b, c) {
      if (!ol(b)) throw Error(p(200));
      return rl(null, a, b, true, c);
    };
    exports.hydrateRoot = function(a, b, c) {
      if (!nl(a)) throw Error(p(405));
      var d = null != c && c.hydratedSources || null, e = false, f = "", g = kl;
      null !== c && void 0 !== c && (true === c.unstable_strictMode && (e = true), void 0 !== c.identifierPrefix && (f = c.identifierPrefix), void 0 !== c.onRecoverableError && (g = c.onRecoverableError));
      b = el(b, null, a, 1, null != c ? c : null, e, false, f, g);
      a[uf] = b.current;
      sf(a);
      if (d) for (a = 0; a < d.length; a++) c = d[a], e = c._getVersion, e = e(c._source), null == b.mutableSourceEagerHydrationData ? b.mutableSourceEagerHydrationData = [c, e] : b.mutableSourceEagerHydrationData.push(
        c,
        e
      );
      return new ml(b);
    };
    exports.render = function(a, b, c) {
      if (!ol(b)) throw Error(p(200));
      return rl(null, a, b, false, c);
    };
    exports.unmountComponentAtNode = function(a) {
      if (!ol(a)) throw Error(p(40));
      return a._reactRootContainer ? (Rk(function() {
        rl(null, null, a, false, function() {
          a._reactRootContainer = null;
          a[uf] = null;
        });
      }), true) : false;
    };
    exports.unstable_batchedUpdates = Qk;
    exports.unstable_renderSubtreeIntoContainer = function(a, b, c, d) {
      if (!ol(c)) throw Error(p(200));
      if (null == a || void 0 === a._reactInternals) throw Error(p(38));
      return rl(a, b, c, false, d);
    };
    exports.version = "18.3.1-next-f1338f8080-20240426";
  }
});

// node_modules/react-dom/index.js
var require_react_dom = __commonJS({
  "node_modules/react-dom/index.js"(exports, module) {
    "use strict";
    function checkDCE() {
      if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
        return;
      }
      if (false) {
        throw new Error("^_^");
      }
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
      } catch (err) {
        console.error(err);
      }
    }
    if (true) {
      checkDCE();
      module.exports = require_react_dom_production_min();
    } else {
      module.exports = null;
    }
  }
});

// node_modules/react-dom/client.js
var require_client = __commonJS({
  "node_modules/react-dom/client.js"(exports) {
    "use strict";
    var m = require_react_dom();
    if (true) {
      exports.createRoot = m.createRoot;
      exports.hydrateRoot = m.hydrateRoot;
    } else {
      i = m.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
      exports.createRoot = function(c, o) {
        i.usingClientEntryPoint = true;
        try {
          return m.createRoot(c, o);
        } finally {
          i.usingClientEntryPoint = false;
        }
      };
      exports.hydrateRoot = function(c, h, o) {
        i.usingClientEntryPoint = true;
        try {
          return m.hydrateRoot(c, h, o);
        } finally {
          i.usingClientEntryPoint = false;
        }
      };
    }
    var i;
  }
});

// node_modules/react/cjs/react-jsx-runtime.production.min.js
var require_react_jsx_runtime_production_min = __commonJS({
  "node_modules/react/cjs/react-jsx-runtime.production.min.js"(exports) {
    "use strict";
    /**
     * @license React
     * react-jsx-runtime.production.min.js
     *
     * Copyright (c) Facebook, Inc. and its affiliates.
     *
     * This source code is licensed under the MIT license found in the
     * LICENSE file in the root directory of this source tree.
     */
    var f = require_react();
    var k = Symbol.for("react.element");
    var l = Symbol.for("react.fragment");
    var m = Object.prototype.hasOwnProperty;
    var n = f.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner;
    var p = { key: true, ref: true, __self: true, __source: true };
    function q(c, a, g) {
      var b, d = {}, e = null, h = null;
      void 0 !== g && (e = "" + g);
      void 0 !== a.key && (e = "" + a.key);
      void 0 !== a.ref && (h = a.ref);
      for (b in a) m.call(a, b) && !p.hasOwnProperty(b) && (d[b] = a[b]);
      if (c && c.defaultProps) for (b in a = c.defaultProps, a) void 0 === d[b] && (d[b] = a[b]);
      return { $$typeof: k, type: c, key: e, ref: h, props: d, _owner: n.current };
    }
    exports.Fragment = l;
    exports.jsx = q;
    exports.jsxs = q;
  }
});

// node_modules/react/jsx-runtime.js
var require_jsx_runtime = __commonJS({
  "node_modules/react/jsx-runtime.js"(exports, module) {
    "use strict";
    if (true) {
      module.exports = require_react_jsx_runtime_production_min();
    } else {
      module.exports = null;
    }
  }
});

// src/ui/main.tsx
var import_react10 = __toESM(require_react(), 1);
var import_client = __toESM(require_client(), 1);

// src/ui/team/TeamWorkbenchApp.tsx
var import_react9 = __toESM(require_react(), 1);

// src/ui/team/DemandWarRoom.tsx
var import_react5 = __toESM(require_react(), 1);

// src/ui/team/i18n.ts
var import_react = __toESM(require_react(), 1);
var ZH_DICT = {
  "app.title": "Orca\u4E16\u754C",
  "brand.guild": "Orca\u4E16\u754C",
  "brand.sub": "8-bit AI \u6307\u6325\u90E8",
  "nav.warroom": "\u4F5C\u6218\u5927\u76D8",
  "nav.config": "\u5C0F\u961F\u914D\u7F6E",
  "action.newDemand": "+ \u53D1\u8D77\u9700\u6C42",
  "action.fullscreen": "\u72EC\u7ACB\u5927\u5C4F",
  "action.fullscreenTitle": "\u5728\u72EC\u7ACB\u5168\u5C4F\u753B\u5E03\u6216\u6D4F\u89C8\u5668\u5927\u5C4F\u6253\u5F00",
  "action.themeLight": "\u6D45\u8272",
  "action.themeDark": "\u6697\u8272",
  "action.themeToggleTitle": "\u5207\u6362\u6D45\u8272 / \u6697\u8272\u4E3B\u9898",
  "action.langToggleTitle": "\u5207\u6362\u754C\u9762\u8BED\u8A00 (\u4E2D\u6587 / English)",
  "action.retry": "\u91CD\u8BD5",
  "action.refresh": "\u5237\u65B0",
  "action.cancel": "\u53D6\u6D88",
  "action.close": "\u5173\u95ED",
  "action.backToList": "\u2190 \u8FD4\u56DE\u9700\u6C42\u6E05\u5355",
  "action.openDrawer": "\u67E5\u770B\u8BE6\u60C5\u62BD\u5C49",
  "action.dismissDemo": "\u5173\u95ED\u793A\u4F8B",
  "action.handleNow": "\u7ACB\u5373\u5904\u7406",
  "action.decideNow": "\u26A1 \u7ACB\u5373\u62CD\u677F",
  "action.openInOrca": "\u5728 Orca \u4E2D\u6253\u5F00",
  "action.openWorkspace": "\u8DF3\u8F6C\u5DE5\u4F5C\u533A \u2197",
  "action.jumpWorkspaceHandle": "\u8DF3\u8F6C\u5DE5\u4F5C\u533A\u5904\u7406 \u2197",
  "action.openingWorkspace": "\u6B63\u5728\u8DF3\u8F6C\u2026",
  "notice.fullscreenHint": "\u63D0\u793A\uFF1A\u5728 Orca \u6807\u7B7E\u680F\u70B9\u51FB \u201C+ \u2192 New OrcaWorld Canvas (.orcaworld)\u201D \u5373\u53EF\u6253\u5F00\u72EC\u7ACB\u5168\u5C4F\u4F5C\u6218\u753B\u5E03\uFF0C\u6216\u5728\u63D2\u4EF6\u8BBE\u7F6E\u4E2D\u5F00\u542F Browser Dashboard\u3002",
  "notice.connError": "\u8FDE\u63A5\u5F02\u5E38\uFF1A{message}",
  "notice.connOffline": "\u5B9E\u65F6\u8FDE\u63A5\u5DF2\u65AD\u5F00\uFF0C\u6B63\u5728\u5C1D\u8BD5\u81EA\u52A8\u91CD\u8FDE\u2026",
  "notice.loadingConfig": "\u6B63\u5728\u52A0\u8F7D\u56E2\u961F\u914D\u7F6E\u2026",
  "notice.authFailed": "\u8BA4\u8BC1\u5931\u8D25\uFF08HTTP {status}\uFF09\uFF0C\u8BF7\u91CD\u65B0\u4ECE Orca \u6253\u5F00 Dashboard \u94FE\u63A5\u3002",
  "notice.workspaceOpened": "\u5DF2\u5728 Orca \u4E2D\u5207\u6362\u5230\u76EE\u6807\u5DE5\u4F5C\u533A\u3002",
  "notice.workspaceOpenFailed": "\u65E0\u6CD5\u8DF3\u8F6C\u5DE5\u4F5C\u533A\uFF1A{reason}",
  "notice.loadingDetail": "\u6B63\u5728\u540C\u6B65\u5B8C\u6574\u5BF9\u8BDD\u4E0E\u4EE3\u7801\u53D8\u66F4\u2026",
  "status.discussing": "\u8BA8\u8BBA\u4E2D",
  "status.developing": "\u5F00\u53D1\u4E2D",
  "status.testing": "\u9A8C\u8BC1\u4E2D",
  "status.needs_you": "\u5F85\u4F60\u62CD\u677F",
  "status.delivered": "\u5DF2\u4EA4\u4ED8",
  "status.wsActive": "\u8FD0\u884C\u4E2D",
  "status.wsPending": "\u5F85\u5904\u7406",
  "status.wsIdle": "\u7A7A\u95F2\u4F1A\u8BDD",
  "filter.all": "\u5168\u90E8 ({count})",
  "filter.active": "\u8FDB\u884C\u4E2D ({count})",
  "filter.needsYou": "\u5F85\u62CD\u677F ({count})",
  "filter.delivered": "\u5DF2\u4EA4\u4ED8 ({count})",
  "filter.sourceAll": "\u5168\u90E8\u6765\u6E90",
  "filter.sourceTeam": "\u56E2\u961F\u534F\u540C",
  "filter.sourceBot": "Bot \u4EFB\u52A1",
  "filter.sourceWorkspace": "\u9879\u76EE\u4F1A\u8BDD",
  "filter.bySourceAria": "\u6309\u6765\u6E90\u7B5B\u9009\u9700\u6C42",
  "filter.allTeams": "\u5168\u90E8\u5F52\u5C5E",
  "filter.groupTeams": "\u56E2\u961F\u534F\u540C",
  "filter.groupBots": "Bot \u52A9\u624B",
  "filter.groupProjects": "\u9879\u76EE\u5DE5\u4F5C\u533A",
  "filter.prefixTeam": "[\u56E2\u961F]",
  "filter.prefixBot": "[Bot]",
  "filter.prefixProject": "[\u9879\u76EE]",
  "filter.searchPlaceholder": "\u641C\u7D22\u6807\u9898\u3001Bot\u3001\u9879\u76EE\u3001\u5206\u652F\u2026",
  "filter.byStatusAria": "\u6309\u72B6\u6001\u7B5B\u9009\u9700\u6C42",
  "filter.byTeamAria": "\u6309 Bot \u6216\u56E2\u961F\u7B5B\u9009",
  "home.telemetryTotal": "\u5168\u90E8 {count}",
  "home.telemetryActive": "\u8FDB\u884C\u4E2D {count}",
  "home.telemetryNeedsYou": "\u5F85\u62CD\u677F {count}",
  "home.telemetryDelivered": "\u5DF2\u4EA4\u4ED8 {count}",
  "home.telemetryBots": "Bot \u4EFB\u52A1 {count}",
  "home.telemetryWorkspaces": "\u9879\u76EE\u4F1A\u8BDD {count}",
  "home.telemetryTeams": "\u56E2\u961F\u534F\u540C {count}",
  "home.telemetryJump": "\u26A1 \u7ACB\u5373\u5904\u7406 ({count})",
  "home.sourceTeamTag": "\u56E2\u961F",
  "home.sourceBotTag": "Bot",
  "home.sourceWorkspaceTag": "\u9879\u76EE \xB7 {repo}",
  "home.workspaceSessionLead": "\u9879\u76EE\u4F1A\u8BDD",
  "home.needsBannerTitle": "\u26A1 \u6709 {count} \u9879\u9700\u6C42\u5F85\u4F60\u62CD\u677F",
  "home.emptyTitle": "\u5F53\u524D\u6CA1\u6709\u8FDB\u884C\u4E2D\u6216\u5386\u53F2\u9700\u6C42",
  "home.emptyFilteredTitle": "\u6CA1\u6709\u7B26\u5408\u7B5B\u9009\u6761\u4EF6\u7684\u9700\u6C42",
  "home.emptyDesc": "\u70B9\u51FB\u201C+ \u53D1\u8D77\u65B0\u9700\u6C42\u201D\u6216\u5728\u201C\u56E2\u961F\u4E0E\u9879\u76EE\u914D\u7F6E\u201D\u4E2D\u7EC4\u5EFA\u4F60\u7684\u534F\u4F5C\u56E2\u961F\u3002",
  "home.emptyFilteredDesc": "\u5C1D\u8BD5\u5207\u6362\u6765\u6E90\u3001\u72B6\u6001\u7B5B\u9009\u6216\u6E05\u7A7A\u641C\u7D22\u5173\u952E\u8BCD\u3002",
  "home.demoBadge": "\u793A\u4F8B",
  "home.noTargetDir": "\u672A\u6307\u5B9A\u7279\u5B9A\u76EE\u5F55",
  "home.pureDiscussion": "\u7EAF\u5BF9\u8BDD \xB7 \u65E0\u4EE3\u7801\u76EE\u5F55",
  "home.deliveryArtifacts": "{count} \u4EFD\u4EA7\u51FA\u6587\u4EF6",
  "home.deliveryFiles": "{count} \u6587\u4EF6 \xB7 +{add}/-{del}",
  "home.deliveryActivity": "{disc} \u6761\u8BB0\u5F55 \xB7 {work} \u6761\u8FDB\u5C55",
  "home.deliveryRecords": "{count} \u6761\u8BB0\u5F55",
  "home.deliveryNone": "\u70B9\u51FB\u52A0\u8F7D\u8BE6\u60C5",
  "home.listAria": "\u9700\u6C42\u6E05\u5355",
  "hud.all": "\u5168\u90E8",
  "hud.bossAsk": "\u5F85\u62CD\u677F",
  "hud.inBattle": "\u8FDB\u884C\u4E2D",
  "hud.cleared": "\u5DF2\u4EA4\u4ED8",
  "hud.idle": "\u7A7A\u95F2\u4F1A\u8BDD",
  "quest.needBoss": "! \u5F85\u62CD\u677F",
  "quest.bossHint": "\u25B6 \u70B9\u51FB\u8FDB\u5165 RPG \u5BF9\u8BDD\u6846\u4E00\u952E\u6279\u590D",
  "quest.activeSection": "\u25B6 \u8FDB\u884C\u4E2D\u4EFB\u52A1",
  "quest.clearedSection": "\u5DF2\u4EA4\u4ED8\u4E0E\u4F11\u6574",
  "quest.logTag": "\u5F52\u5C5E\u6811",
  "quest.expandAll": "\u25BC \u5C55\u5F00\u5168\u90E8 ({count})",
  "quest.collapseExtra": "\u25B2 \u6536\u8D77\u90E8\u5206\u5386\u53F2",
  "quest.badgeDelivered": "\u2713 \u5DF2\u4EA4\u4ED8",
  "quest.badgeIdle": "\u7A7A\u95F2",
  "quest.stageCoding": "\u6267\u884C\u4E2D",
  "quest.stageVerify": "\u9A8C\u8BC1\u4E2D",
  "quest.stageBrief": "\u8BA8\u8BBA\u4E2D",
  "quest.stageGate": "\u5F85\u62CD\u677F",
  "quest.stageClear": "\u5DF2\u4EA4\u4ED8",
  "quest.stageIdle": "\u4F11\u6574\u4E2D",
  "rpg.says": "\u25B6 {speaker} \u7980\u62A5:",
  "rpg.approveBtn": "\u25B6 \u6279\u51C6\u7EE7\u7EED",
  "rpg.reworkBtn": "\u2715 \u6253\u56DE\u91CD\u505A",
  "graph.zoomFit": "\u9002\u5E94",
  "graph.scrollHint": "\u6A2A\u5411\u6ED1\u52A8\u67E5\u770B\u66F4\u591A \u25B6",
  "lane.01": "\u603B\u63A7\u4E0E\u9700\u6C42\u6C9F\u901A",
  "lane.02": "\u56E2\u961F\u89D2\u8272\u534F\u540C ({count})",
  "lane.02Single": "\u89D2\u8272\u534F\u540C \xB7 {name}",
  "lane.03": "\u9879\u76EE\u4E0E\u5DE5\u4F5C\u76EE\u5F55",
  "lane.04": "\u4EA4\u4ED8\u9A8C\u6536\u5305",
  "lane.ws01": "\u9879\u76EE\u5DE5\u4F5C\u533A",
  "lane.ws02": "\u4EE3\u7406\u4E0E\u4F1A\u8BDD\u8BB0\u5F55",
  "lane.ws03": "\u5B9E\u65F6\u53D8\u66F4\u4E0E\u4EA7\u51FA",
  "lane.wsKickerDir": "\u5DE5\u4F5C\u533A\u76EE\u5F55",
  "lane.wsKickerAgent": "\u6D3B\u8DC3\u4EE3\u7406\u4F1A\u8BDD",
  "lane.wsKickerChanges": "\u4EE3\u7801\u4E0E\u6587\u4EF6\u72B6\u6001",
  "lane.wsNoAgent": "\u6682\u65E0\u6D3B\u8DC3\u4EE3\u7406\u5BF9\u8BDD\uFF0C\u70B9\u51FB\u53F3\u4FA7\u67E5\u770B\u5DE5\u4F5C\u533A\u6587\u4EF6\u72B6\u6001",
  "lane.wsClickHint": "\u70B9\u51FB\u67E5\u770B\u5B9E\u65F6 Git Diff \u6216\u76EE\u5F55\u6587\u4EF6",
  "lane.chatPill": "\u7FA4\u804A \xB7 R{round}",
  "lane.diffPill": "Diff",
  "lane.artifactsPill": "\u4EA7\u51FA",
  "lane.nonGitDir": "\u975E Git \u76EE\u5F55",
  "lane.pendingDir": "\u5F85\u5173\u8054\u76EE\u5F55",
  "lane.kickerWorkspace": "\u5DE5\u4F5C\u533A\u4EA7\u51FA",
  "lane.kickerExecution": "\u9879\u76EE\u6267\u884C",
  "lane.kickerDelivery": "\u4EA4\u4ED8\u9A8C\u6536\u5305",
  "lane.defaultTeam": "\u534F\u4F5C\u56E2\u961F",
  "lane.defaultLead": "\u603B\u63A7",
  "lane.defaultMember": "\u56E2\u961F\u6267\u884C\u89D2\u8272",
  "lane.defaultMemberResp": "\u6309\u5171\u8BC6\u62C6\u89E3\u5E76\u6267\u884C\u9636\u6BB5\u4EFB\u52A1",
  "lane.consensusSummary": "\u5DF2\u5F62\u6210\u5171\u8BC6 \xB7 {tasks} \u9879\u4EFB\u52A1 / {criteria} \u6761\u9A8C\u6536\u6807\u51C6",
  "lane.briefFallback": "\u70B9\u51FB\u67E5\u770B\u9700\u6C42\u7B80\u62A5\u4E0E\u6C9F\u901A\u8BB0\u5F55",
  "lane.roleTasksSummary": "\u5F85\u6267\u884C {count} \u9879\u4EFB\u52A1\uFF1A{first}",
  "lane.roleWaiting": "\u7B49\u5F85\u603B\u63A7\u5206\u914D\u4EFB\u52A1",
  "lane.roleAttention": "\u9700\u5173\u6CE8",
  "lane.roleSteps": "{count} \u6B65",
  "lane.roleTaskCount": "{count} \u4EFB\u52A1",
  "lane.roleIdle": "\u5F85\u547D",
  "lane.nonGitSummary": "\u975E Git \u76EE\u5F55 \xB7 {count} \u4EFD\u8FD1\u671F\u4EA7\u51FA\u6587\u6863/\u62A5\u544A",
  "lane.branchPrefix": "\u5206\u652F {branch}",
  "lane.noDeliveryLink": "\u5C1A\u672A\u8BB0\u5F55\u6267\u884C\u76EE\u5F55\u4E0E\u4EA7\u51FA\u5173\u8054",
  "lane.deliveryDone": "\u5DF2\u5B8C\u6210\u9A8C\u6536\u5F52\u6863",
  "lane.deliveryNeedsYou": "\u7B49\u5F85\u4F60\u7684\u62CD\u677F\u9A8C\u6536",
  "lane.deliveryPending": "\u4EA4\u4ED8\u9A8C\u6536\u5305",
  "lane.deliveryNonGitSummary": "{count} \u4EFD\u6587\u6863/\u7B56\u7565\u4EA7\u51FA \xB7 \u70B9\u51FB\u9884\u89C8\u5185\u5BB9",
  "lane.deliveryGitSummary": "{count} \u4E2A\u6587\u4EF6\u53D8\u66F4 \xB7 +{add} / -{del}",
  "lane.deliveryPassed": "\u9A8C\u6536\u6821\u9A8C\u901A\u8FC7",
  "lane.deliveryFailed": "\u6821\u9A8C\u53D1\u73B0\u95EE\u9898\uFF0C\u5F85\u5904\u7406",
  "lane.deliveryClickHint": "\u70B9\u51FB\u67E5\u770B\u4EA7\u51FA\u6587\u4EF6\u3001\u61D2\u52A0\u8F7D\u9884\u89C8\u4E0E\u9A8C\u6536\u64CD\u4F5C",
  "lane.strategyDirFallback": "\u7B56\u7565\u7814\u7A76\u76EE\u5F55",
  "lane.workspaceDirFallback": "\u76EE\u6807\u5DE5\u4F5C\u76EE\u5F55",
  "drawer.aria": "\u4E0A\u4E0B\u6587\u8BE6\u60C5\u62BD\u5C49",
  "drawer.back": "\u2190 \u8FD4\u56DE",
  "drawer.closeAria": "\u5173\u95ED\u62BD\u5C49",
  "drawer.tabDiscussion": "\u7FA4\u804A\u4E0E\u5171\u8BC6 ({count})",
  "drawer.tabLedger": "\u6267\u884C\u8FDB\u5C55 ({count})",
  "drawer.tabDelivery": "\u4EA4\u4ED8\u4E0E{kind} ({count})",
  "drawer.tabDeliveryDiff": " Diff",
  "drawer.tabDeliveryArtifacts": "\u4EA7\u51FA",
  "drawer.needsTitle": "\u26A1 \u5F85\u4F60\u62CD\u677F",
  "drawer.wsNeedsHint": "\u8BE5\u5DE5\u4F5C\u533A\u4E2D\u7684\u4EE3\u7406\u6B63\u5728\u7B49\u5F85\u4F60\u7684\u786E\u8BA4\u6216\u8F93\u5165\uFF0C\u8BF7\u8DF3\u8F6C\u5230\u539F\u5DE5\u4F5C\u533A\u76F4\u63A5\u5904\u7406\u3002",
  "drawer.previewMode": "\u9884\u89C8\u6A21\u5F0F",
  "drawer.needsWaitingHint": "\u56E2\u961F\u6B63\u5728\u7B49\u5F85\u4F60\u7684\u786E\u8BA4\u4EE5\u7EE7\u7EED\u4E0B\u4E00\u6B65\u3002",
  "drawer.loadingOptions": "\u6B63\u5728\u540C\u6B65\u6700\u65B0\u5F85\u62CD\u677F\u95EE\u9898\u4E0E\u9009\u9879\u2026",
  "drawer.recommendedTag": "\u63A8\u8350",
  "drawer.needsDefaultApprove": "\u540C\u610F\u5F53\u524D\u65B9\u6848\u5E76\u7EE7\u7EED\u63A8\u8FDB",
  "drawer.needsDefaultRework": "\u6309\u8865\u5145\u610F\u89C1\u8C03\u6574\u540E\u91CD\u65B0\u63D0\u4EA4",
  "drawer.needsPlaceholder": "\u8865\u5145\u6279\u590D\u8BF4\u660E\u6216\u4FEE\u6539\u5EFA\u8BAE\uFF08\u53EF\u9009\uFF09",
  "drawer.needsValidation": "\u8BF7\u9009\u62E9\u4E00\u4E2A\u5FEB\u6377\u9009\u9879\u6216\u586B\u5199\u6279\u590D\u610F\u89C1\u3002",
  "drawer.previewCmd": "\u9884\u89C8\u547D\u4EE4\uFF1A{cmd}",
  "drawer.refreshDraftBtn": "\u21BB \u5237\u65B0\u81F3\u6700\u65B0\u7248\u672C v{version}\uFF08\u4FDD\u7559\u8349\u7A3F\uFF09",
  "drawer.optimisticLockHint": "\u4E50\u89C2\u9501\u4FDD\u62A4\uFF1A\u63D0\u4EA4\u524D\u6821\u9A8C\u7248\u672C\u53F7",
  "drawer.submitting": "\u63D0\u4EA4\u4E2D\u2026",
  "drawer.previewBtn": "\u9884\u89C8\u547D\u4EE4",
  "drawer.submitDecisionBtn": "\u63D0\u4EA4\u62CD\u677F\u56DE\u590D",
  "drawer.decisionSubmitted": "\u62CD\u677F\u56DE\u590D\u5DF2\u63D0\u4EA4\u3002",
  "drawer.decisionSyncing": "\u2713 \u5DF2\u63D0\u4EA4\u62CD\u677F\u81F3 {bot}\uFF0C\u6B63\u5728\u540C\u6B65\u6700\u65B0\u72B6\u6001\u2026",
  "drawer.decisionSyncingDefault": "\u2713 \u5DF2\u63D0\u4EA4\u62CD\u677F\u81F3\u603B\u63A7 Bot\uFF0C\u6B63\u5728\u540C\u6B65\u6700\u65B0\u72B6\u6001\u2026",
  "drawer.decisionSyncingChoice": "\u5DF2\u63D0\u4EA4\u56DE\u590D\uFF1A{summary}",
  "quest.syncingBadge": "\u23F3 \u540C\u6B65\u4E2D",
  "drawer.decisionRecorded": "\u51B3\u7B56\u5DF2\u8BB0\u5F55\u5230\u9700\u6C42\u8BA8\u8BBA\u6D41\u3002",
  "drawer.consensusTitle": "\u2713 \u6C9F\u901A\u5171\u8BC6\u7ED3\u8BBA\u5361",
  "drawer.consensusTasks": "\u62C6\u5206\u4EFB\u52A1",
  "drawer.consensusCriteria": "\u9A8C\u6536\u6807\u51C6",
  "drawer.emptyDiscussion": "\u6682\u65E0\u7FA4\u804A\u8BB0\u5F55",
  "drawer.emptyLedger": "\u6682\u65E0\u6267\u884C\u8BB0\u5F55",
  "drawer.phaseBrief": "\u7ACB\u9879\u7B80\u62A5",
  "drawer.phaseDiscuss": "\u7FA4\u804A\u8BA8\u8BBA",
  "drawer.phaseChallenge": "\u8D28\u7591\u8BC4\u5BA1",
  "drawer.phaseAgree": "\u8FBE\u6210\u4E00\u81F4",
  "drawer.phaseDecision": "\u62CD\u677F\u51B3\u7B56",
  "drawer.phaseVerify": "\u9A8C\u6536\u9A8C\u8BC1",
  "drawer.phaseReview": "\u8BC4\u5BA1",
  "drawer.metaRepo": "\u4EE3\u7801\u4ED3",
  "drawer.metaWorkDir": "\u5DE5\u4F5C\u76EE\u5F55",
  "drawer.metaBranch": "\u5206\u652F",
  "drawer.metaDirType": "\u76EE\u5F55\u7C7B\u578B",
  "drawer.metaNonGitDir": "\u975E Git \u4EA7\u51FA\u76EE\u5F55",
  "drawer.metaCommit": "\u6700\u65B0\u63D0\u4EA4",
  "drawer.metaTest": "\u9A8C\u6536\u6821\u9A8C",
  "drawer.testPassed": "\u901A\u8FC7",
  "drawer.testFailed": "\u672A\u901A\u8FC7",
  "drawer.testUnreported": "\u672A\u4E0A\u62A5",
  "drawer.changedFiles": "\u53D8\u66F4\u6587\u4EF6 ({count})",
  "drawer.recentArtifacts": "\u8FD1\u671F\u4EA7\u51FA\u6587\u4EF6 ({count})",
  "drawer.cleanWorkspace": "\u5DE5\u4F5C\u533A\u5E72\u51C0\u6216\u6682\u65E0\u53D8\u66F4\u6587\u4EF6\u8BB0\u5F55\u3002",
  "drawer.loadingDiff": "\u6B63\u5728\u6309\u9700\u52A0\u8F7D\u5355\u6587\u4EF6\u9884\u89C8\u2026",
  "drawer.binaryFile": "\u4E8C\u8FDB\u5236\u6587\u4EF6\u4E0D\u652F\u6301\u6587\u672C Diff \u9884\u89C8\u3002",
  "drawer.diffTruncated": "\u5185\u5BB9\u8FC7\u5927\uFF0C\u5DF2\u5B89\u5168\u622A\u65AD\uFF08\u4E0A\u9650 2000 \u884C / 128 KiB\uFF09\u3002\u70B9\u51FB\u201C\u5728 Orca \u4E2D\u6253\u5F00\u201D\u67E5\u770B\u5168\u6587\u3002",
  "drawer.noDelivery": "\u5C1A\u672A\u5173\u8054\u4EA4\u4ED8\u5DE5\u4F5C\u76EE\u5F55",
  "drawer.openFileFailed": "\u6253\u5F00\u6587\u4EF6\u5931\u8D25\uFF1A{message}",
  "drawer.openFileUnavailable": "\u672A\u80FD\u6253\u5F00\u6587\u4EF6\uFF1A{reason}",
  "drawer.openFileOk": "\u5DF2\u5728 Orca \u7F16\u8F91\u5668\u4E2D\u6253\u5F00 {path}",
  "drawer.expandMsg": "\u5C55\u5F00\u5168\u6587",
  "drawer.collapseMsg": "\u6536\u8D77",
  "drawer.readFullBtn": "\u5927\u5C4F\u9605\u8BFB \u2922",
  "drawer.openChatBtn": "\u8DF3\u8F6C\u5BF9\u8BDD \u2197",
  "drawer.openChatOk": "\u5DF2\u5207\u5230 {bot} \u5BF9\u5E94\u5BF9\u8BDD\u7A97\u53E3",
  "drawer.openChatFailed": "\u65E0\u6CD5\u8DF3\u8F6C\u5BF9\u8BDD\uFF1A{reason}",
  "drawer.copyMarkdownBtn": "\u590D\u5236\u5168\u6587",
  "drawer.copiedMarkdown": "\u5DF2\u590D\u5236",
  "drawer.openDocTitle": "\u5728 Orca \u4E2D\u6253\u5F00\u6587\u6863",
  "drawer.demoReadonly": "\u793A\u4F8B\u9700\u6C42\u4E3A\u53EA\u8BFB\uFF0C\u65E0\u6CD5\u6267\u884C\u9A8C\u6536\u6216\u8FD4\u4FEE\u3002",
  "drawer.actionFailed": "\u64CD\u4F5C\u5931\u8D25\uFF1A{message}",
  "drawer.acceptedOk": "\u5DF2\u786E\u8BA4\u9A8C\u6536\u5F52\u6863\uFF08\u4EC5\u66F4\u65B0\u5DE5\u4F5C\u53F0\u72B6\u6001\uFF0C\u672A\u6267\u884C git commit/push\uFF09\u3002",
  "drawer.reworkOkDispatched": "\u5DF2\u6253\u56DE\u8FD4\u4FEE\u8FDB\u5165\u7B2C R{round} \u8F6E\uFF0C\u5E76\u5DF2\u81EA\u52A8\u901A\u77E5\u603B\u63A7 Bot\u3002",
  "drawer.reworkOkNoDispatch": "\u5DF2\u8FDB\u5165\u7B2C R{round} \u8F6E\uFF0C\u4F46\u81EA\u52A8\u901A\u77E5\u603B\u63A7 Bot \u5931\u8D25\uFF1A{message}",
  "drawer.reworkPlaceholder": "\u8BF7\u586B\u5199\u5177\u4F53\u8FD4\u4FEE\u539F\u56E0\u4E0E\u4FEE\u6539\u8981\u6C42\uFF08\u63D0\u4EA4\u540E\u5C06\u81EA\u52A8\u5524\u9192\u603B\u63A7 Bot\uFF09\u2026",
  "drawer.reworkReasonRequired": "\u8BF7\u5148\u586B\u5199\u6253\u56DE\u8FD4\u4FEE\u7684\u5177\u4F53\u539F\u56E0\u3002",
  "drawer.reworkPreviewBtn": "\u9884\u89C8\u6D3E\u53D1\u547D\u4EE4",
  "drawer.reworkConfirmBtn": "\u786E\u8BA4\u6253\u56DE\u5E76\u901A\u77E5\u603B\u63A7 (R{round})",
  "drawer.reworkBtn": "\u21A9 \u6253\u56DE\u8FD4\u4FEE",
  "drawer.acceptBtn": "\u2713 \u786E\u8BA4\u9A8C\u6536\u5F52\u6863",
  "drawer.acceptedBtn": "\u2713 \u5DF2\u9A8C\u6536\u5F52\u6863",
  "drawer.acceptNoGitHint": "\u4EC5\u5728\u5DE5\u4F5C\u53F0\u6807\u8BB0\u4EA4\u4ED8\u5F52\u6863\uFF0C\u7EDD\u4E0D\u81EA\u52A8\u6267\u884C git commit \u6216 push",
  "drawer.processing": "\u5904\u7406\u4E2D\u2026",
  "drawer.techDetails": "\u6280\u672F\u8BE6\u60C5",
  "drawer.techDemandId": "\u9700\u6C42 ID",
  "drawer.techItem": "\u5173\u8054\u6761\u76EE",
  "drawer.techDispatches": "\u6D3E\u53D1\u8BB0\u5F55",
  "drawer.techRepoPath": "\u76EE\u5F55\u8DEF\u5F84",
  "drawer.techWorktree": "Worktree",
  "drawer.techCommit": "\u63D0\u4EA4\u54C8\u5E0C",
  "drawer.impactFiles": "{count} \u6587\u4EF6",
  "drawer.impactTestPass": "\u6821\u9A8C\u901A\u8FC7",
  "drawer.impactTestFail": "\u6821\u9A8C\u5931\u8D25",
  "drawer.statusPass": "\u5DF2\u5B8C\u6210",
  "drawer.statusFail": "\u6267\u884C\u5F02\u5E38",
  "drawer.actorYou": "\u4F60",
  "drawer.actorWorker": "\u6267\u884C\u8282\u70B9",
  "drawer.actorLead": "\u603B\u63A7",
  "modal.title": "\u53D1\u8D77\u65B0\u9700\u6C42",
  "modal.subtitle": "\u4E24\u6B65\u5B89\u5168\u5199\u5165\uFF1A\u5148\u9884\u89C8\u6D3E\u53D1\u547D\u4EE4\uFF0C\u518D\u786E\u8BA4\u843D\u76D8\u5E76\u901A\u77E5\u603B\u63A7 Bot",
  "modal.teamLabel": "\u6267\u884C\u56E2\u961F",
  "modal.teamOption": "{name} \xB7 \u603B\u63A7\uFF1A{lead}\uFF08{count} \u4E2A\u89D2\u8272\uFF09",
  "modal.titleLabel": "\u9700\u6C42\u6807\u9898 *",
  "modal.titlePlaceholder": "\u4F8B\u5982\uFF1A\u65B0\u589E OAuth \u767B\u5F55 / \u590D\u76D8\u672C\u5468\u6838\u5FC3\u6307\u6807\u589E\u957F",
  "modal.descLabel": "\u9700\u6C42\u8BF4\u660E\u4E0E\u9A8C\u6536\u9884\u671F",
  "modal.descPlaceholder": "\u63CF\u8FF0\u6838\u5FC3\u76EE\u6807\u3001\u8FB9\u754C\u7EA6\u675F\u6216\u9A8C\u6536\u6807\u51C6\uFF08\u53EF\u9009\uFF09",
  "modal.targetsLabel": "\u76EE\u6807\u9879\u76EE\u4E0E\u5B50\u5E94\u7528\uFF08\u53EF\u9009 \xB7 \u5DF2\u9009 {count} \u9879\uFF09",
  "modal.clearSelection": "\u6E05\u7A7A\u9009\u62E9",
  "modal.targetsEmpty": "\u5F53\u524D\u65E0\u53EF\u9009\u5DE5\u4F5C\u533A\u76EE\u5F55\uFF08\u7EAF\u8BA8\u8BBA/\u7B56\u7565\u7C7B\u9700\u6C42\u53EF\u76F4\u63A5\u7559\u7A7A\u53D1\u8D77\uFF09\u3002",
  "modal.previewTitle": "\u6D3E\u53D1\u9884\u89C8\uFF08Dry Run \xB7 \u5C1A\u672A\u5199\u5165\uFF09",
  "modal.previewMeta": "\u56E2\u961F: {team} \xB7 \u603B\u63A7: {lead}",
  "modal.titleRequired": "\u8BF7\u5148\u586B\u5199\u9700\u6C42\u6807\u9898\u3002",
  "modal.dispatchWarnTitle": "\u9700\u6C42\u5DF2\u521B\u5EFA\uFF0C\u4F46\u901A\u77E5\u603B\u63A7 Bot \u5931\u8D25",
  "modal.dispatchWarnHint": "\u9700\u6C42\u6587\u4EF6\u5DF2\u843D\u76D8\uFF0C\u4F60\u53EF\u4EE5\u524D\u5F80\u9700\u6C42\u8BE6\u60C5\u67E5\u770B\u3002",
  "modal.viewCreatedBtn": "\u67E5\u770B\u5DF2\u521B\u5EFA\u9700\u6C42",
  "modal.previewing": "\u9884\u89C8\u4E2D\u2026",
  "modal.previewDispatchBtn": "\u9884\u89C8\u6D3E\u53D1",
  "modal.creating": "\u53D1\u8D77\u4E2D\u2026",
  "modal.confirmCreateBtn": "\u786E\u8BA4\u53D1\u8D77",
  "tree.emptyDefault": "\u672A\u53D1\u73B0\u5DE5\u4F5C\u533A\u9879\u76EE\uFF0C\u53EF\u5728 Orca \u6DFB\u52A0\u76EE\u5F55\u540E\u70B9\u51FB\u91CD\u65B0\u626B\u63CF\u3002",
  "tree.partialBadge": "\u5DF2\u9009 {selected}/{total} \u5E94\u7528",
  "tree.allMultiBadge": "\u5168\u9009 {total} \u5E94\u7528",
  "tree.allSingleBadge": "\u5DF2\u9009",
  "tree.subAppCount": "{total} \u4E2A\u5B50\u5E94\u7528",
  "tree.gitRepo": "Git \u4ED3",
  "tree.nonGitDir": "\u975E Git \u76EE\u5F55",
  "tree.nonGitShort": "\u975E Git",
  "tree.testCmdPlaceholder": "\u53EF\u9009\uFF1A\u9A8C\u6536\u6D4B\u8BD5\u547D\u4EE4\uFF08\u4F8B\u5982 npm test / mvn test\uFF09",
  "config.teamsTitle": "\u56E2\u961F\u5217\u8868",
  "config.teamsCount": "{count} \u4E2A\u56E2\u961F",
  "config.newTeamBtn": "+ \u65B0\u5EFA\u56E2\u961F",
  "config.saveBtn": "\u4FDD\u5B58\u914D\u7F6E",
  "config.savingBtn": "\u4FDD\u5B58\u4E2D\u2026",
  "config.syncBotsToggle": "\u540C\u6B65\u7F16\u7EC4\u5230 Bot (SOUL.md)",
  "config.savedOk": "\u591A\u56E2\u961F\u914D\u7F6E\u5DF2\u4FDD\u5B58\uFF08{time}\uFF09",
  "config.savedWithBotSync": "\u914D\u7F6E\u5DF2\u4FDD\u5B58\uFF08{time}\uFF09\uFF0C\u5DF2\u540C\u6B65\u7F16\u7EC4\u81F3 Bot\uFF1A{bots}",
  "config.templateTitle": "\u9009\u62E9\u65B0\u56E2\u961F\u8D77\u59CB\u6A21\u677F\uFF08\u521B\u5EFA\u540E\u53EF\u81EA\u7531\u589E\u5220\u6539\u89D2\u8272\uFF09",
  "config.tplDevName": "\u8F6F\u4EF6\u7814\u53D1\u4EA4\u4ED8",
  "config.tplDevDesc": "\u603B\u63A7 + \u5F00\u53D1 + \u6D4B\u8BD5 \xB7 \u9002\u914D Git \u591A\u4ED3\u534F\u540C\u4E0E\u4EE3\u7801 Diff \u9A8C\u6536",
  "config.tplStockName": "\u91CF\u5316\u4EA4\u6613\u7B56\u7565",
  "config.tplStockDesc": "\u7B56\u7565\u603B\u76D1 + \u76D8\u9762\u6570\u636E\u5458 + \u7B56\u7565\u56DE\u6D4B\u5458 + \u98CE\u63A7\u590D\u6838\u5458",
  "config.tplCustomName": "\u7A7A\u767D\u81EA\u5B9A\u4E49\u56E2\u961F",
  "config.tplCustomDesc": "\u4ECE\u96F6\u81EA\u5B9A\u4E49\u603B\u63A7\u3001\u89D2\u8272\u5206\u5DE5\u3001Bot \u7ED1\u5B9A\u4E0E\u5DE5\u4F5C\u76EE\u5F55",
  "config.scenarioDev": "\u8F6F\u4EF6\u7814\u53D1\u4EA4\u4ED8",
  "config.scenarioStock": "\u91CF\u5316\u4EA4\u6613\u7B56\u7565",
  "config.scenarioCustom": "\u81EA\u5B9A\u4E49\u534F\u4F5C",
  "config.basicInfo": "\u5F53\u524D\u56E2\u961F\u57FA\u7840\u4FE1\u606F",
  "config.deleteTeamBtn": "\u5220\u9664\u6B64\u56E2\u961F",
  "config.teamNameLabel": "\u56E2\u961F\u540D\u79F0",
  "config.scenarioLabel": "\u573A\u666F\u7C7B\u578B",
  "config.teamDescLabel": "\u56E2\u961F\u7B80\u4ECB",
  "config.teamDescPlaceholder": "\u4F8B\u5982\uFF1A\u8D1F\u8D23\u91CF\u5316\u56DE\u6D4B\u3001\u76D8\u540E\u590D\u76D8\u4E0E\u7B56\u7565\u98CE\u63A7",
  "config.leadAndRoles": "\u603B\u63A7\u5165\u53E3\u4E0E\u534F\u4F5C\u89D2\u8272",
  "config.addRoleBtn": "+ \u6DFB\u52A0\u89D2\u8272",
  "config.leadBadge": "\u603B\u63A7 Lead Role",
  "config.createBotBtn": "\u2728 \u5728 Orca \u65B0\u5EFA Bot",
  "config.createRoleBotBtn": "\u2728 \u5EFA\u4E13\u5C5E Bot",
  "config.leadNamePlaceholder": "\u603B\u63A7\u89D2\u8272\u540D\uFF08\u5982\uFF1A\u603B\u63A7 / \u64CD\u76D8\u603B\u76D1\uFF09",
  "config.leadBotSelectPlaceholder": "-- \u9009\u62E9\u603B\u63A7 Bot --",
  "config.leadBotInputPlaceholder": "\u7ED1\u5B9A\u603B\u63A7 Bot \u540D\u79F0\uFF08\u5982\uFF1ACaptain CTO / Quant Lead\uFF09",
  "config.leadRespPlaceholder": "\u603B\u63A7\u804C\u8D23\u63CF\u8FF0",
  "config.customSuffix": "\uFF08\u81EA\u5B9A\u4E49\uFF09",
  "config.offerTitle": "\u2728 \u5728 Orca \u4E2D\u65B0\u5EFA\u4E13\u5C5E Bot\uFF08\u5B89\u5168\u63D0\u6848\uFF09",
  "config.offerNamePlaceholder": "\u65B0 Bot \u540D\u79F0",
  "config.offerPurposePlaceholder": "\u65B0 Bot \u804C\u8D23\uFF08\u5199\u5165 SOUL.md \u9996\u884C\uFF09",
  "config.offerHint": "\u901A\u8FC7 orca bot create --offer \u5F39\u51FA\u539F\u751F\u5BA1\u6279\u5361",
  "config.offerPreviewBtn": "\u9884\u89C8\u547D\u4EE4",
  "config.offerSendBtn": "\u53D1\u9001\u521B\u5EFA\u63D0\u6848",
  "config.offerSending": "\u53D1\u9001\u4E2D\u2026",
  "config.offerSentOk": "\u5DF2\u89E6\u53D1 Orca \u539F\u751F\u521B\u5EFA Bot \u5BA1\u6279\u5361\u7247\u3002",
  "config.offerFailed": "\u521B\u5EFA\u5931\u8D25\uFF1A{message}",
  "config.noRoles": "\u5F53\u524D\u56E2\u961F\u6682\u65E0\u5B50\u89D2\u8272\uFF0C\u70B9\u51FB\u201C+ \u6DFB\u52A0\u89D2\u8272\u201D\u81EA\u7531\u7F16\u6392\u3002",
  "config.moveUp": "\u4E0A\u79FB",
  "config.moveDown": "\u4E0B\u79FB",
  "config.deleteRole": "\u5220\u9664\u89D2\u8272",
  "config.roleRespPlaceholder": "\u89D2\u8272\u804C\u8D23\u4E0E\u4EA4\u4ED8\u8BF4\u660E",
  "config.modeVirtual": "\u8F7B\u91CF\u865A\u62DF\u89D2\u8272\uFF08\u7531\u603B\u63A7\u6D3E\u53D1 Worker\uFF09",
  "config.modeExistingBot": "\u7ED1\u5B9A\u5DF2\u6709 Orca Bot",
  "config.selectBotPlaceholder": "-- \u9009\u62E9 Bot --",
  "config.inputBotPlaceholder": "\u8F93\u5165 Bot \u540D\u79F0",
  "config.roleNoRepos": "\u65E0\u7ED1\u5B9A\u76EE\u5F55\uFF08\u53EF\u5728\u53F3\u4FA7\u6309\u9700\u52FE\u9009\u9879\u76EE\u6216\u5B50\u5E94\u7528\uFF09",
  "config.bindDirsTitle": "\u76EE\u5F55 / \u4EE3\u7801\u4ED3\u7ED1\u5B9A",
  "config.bindDirsOptional": "\uFF08\u53EF\u9009\uFF09",
  "config.rescanBtn": "\u21BB \u91CD\u65B0\u626B\u63CF",
  "config.scanningBtn": "\u626B\u63CF\u4E2D\u2026",
  "config.selectRolePrompt": "\u8BF7\u5148\u5728\u5DE6\u4FA7\u9009\u62E9\u6216\u6DFB\u52A0\u4E00\u4E2A\u89D2\u8272",
  "config.selectRoleHint": "\u4E0D\u9700\u8981\u7ED1\u5B9A\u672C\u5730\u4EE3\u7801\u76EE\u5F55\u7684\u7EAF\u5206\u6790/\u51B3\u7B56\u89D2\u8272\u53EF\u76F4\u63A5\u4FDD\u6301\u7A7A\u7ED1\u5B9A\u3002",
  "config.scanningEmpty": "\u6B63\u5728\u626B\u63CF Orca \u5DE5\u4F5C\u533A\u4E0E\u5B50\u4ED3\u5E93\u2026",
  "config.noWorkspacesEmpty": "\u672A\u626B\u63CF\u5230\u672C\u5730\u5DE5\u4F5C\u533A\u3002\u786E\u8BA4\u5DF2\u5728 Orca \u4E2D\u6DFB\u52A0\u76EE\u5F55\u540E\u70B9\u51FB\u201C\u91CD\u65B0\u626B\u63CF\u201D\u3002",
  "config.emptyNoTeams": "\u6682\u65E0\u56E2\u961F\u914D\u7F6E",
  "config.newRoleName": "\u65B0\u89D2\u8272 {n}",
  "config.newRoleResp": "\u586B\u5199\u8BE5\u89D2\u8272\u7684\u6838\u5FC3\u804C\u8D23\u4E0E\u4EA7\u51FA\u6807\u51C6",
  "time.justNow": "\u521A\u521A",
  "time.minutesAgo": "{n} \u5206\u949F\u524D",
  "time.hoursAgo": "{n} \u5C0F\u65F6\u524D",
  "time.daysAgo": "{n} \u5929\u524D"
};
var EN_DICT = {
  "app.title": "OrcaWorld",
  "brand.guild": "ORCAWORLD",
  "brand.sub": "8-bit AI Agent World",
  "nav.warroom": "QUEST LOG",
  "nav.config": "PARTY CONFIG",
  "action.newDemand": "+ QUEST",
  "action.fullscreen": "Full Screen",
  "action.fullscreenTitle": "Open in full-screen canvas or browser dashboard",
  "action.themeLight": "Light",
  "action.themeDark": "Dark",
  "action.themeToggleTitle": "Switch Light / Dark theme",
  "action.langToggleTitle": "Switch UI language (\u4E2D\u6587 / English)",
  "action.retry": "Retry",
  "action.refresh": "Refresh",
  "action.cancel": "Cancel",
  "action.close": "Close",
  "action.backToList": "\u2190 Back to Demands",
  "action.openDrawer": "Open Inspector",
  "action.dismissDemo": "Dismiss Demo",
  "action.handleNow": "Review Now",
  "action.decideNow": "\u26A1 Decide Now",
  "action.openInOrca": "Open in Orca",
  "action.openWorkspace": "Open Workspace \u2197",
  "action.jumpWorkspaceHandle": "Jump to workspace \u2197",
  "action.openingWorkspace": "Opening\u2026",
  "notice.fullscreenHint": "Tip: Click \u201C+ \u2192 New OrcaWorld Canvas (.orcaworld)\u201D in Orca tabs for a full-screen canvas, or enable Browser Dashboard in plugin settings.",
  "notice.connError": "Connection issue: {message}",
  "notice.connOffline": "Live connection lost, attempting to reconnect\u2026",
  "notice.loadingConfig": "Loading team configuration\u2026",
  "notice.authFailed": "Authentication failed (HTTP {status}). Reopen the Dashboard link from Orca.",
  "notice.workspaceOpened": "Switched to workspace in Orca.",
  "notice.workspaceOpenFailed": "Unable to open workspace: {reason}",
  "notice.loadingDetail": "Syncing full timeline & Git changes\u2026",
  "status.discussing": "Discussing",
  "status.developing": "In Progress",
  "status.testing": "Verifying",
  "status.needs_you": "Needs You",
  "status.delivered": "Delivered",
  "status.wsActive": "Active",
  "status.wsPending": "Pending",
  "status.wsIdle": "Idle",
  "filter.all": "All ({count})",
  "filter.active": "Active ({count})",
  "filter.needsYou": "Needs You ({count})",
  "filter.delivered": "Delivered ({count})",
  "filter.sourceAll": "All Sources",
  "filter.sourceTeam": "Team",
  "filter.sourceBot": "Bot Items",
  "filter.sourceWorkspace": "Workspaces",
  "filter.bySourceAria": "Filter demands by source",
  "filter.allTeams": "All Owners",
  "filter.groupTeams": "Teams",
  "filter.groupBots": "Bots",
  "filter.groupProjects": "Projects",
  "filter.prefixTeam": "[Team]",
  "filter.prefixBot": "[Bot]",
  "filter.prefixProject": "[Project]",
  "filter.searchPlaceholder": "Search title, bot, project, branch\u2026",
  "filter.byStatusAria": "Filter demands by status",
  "filter.byTeamAria": "Filter demands by bot or team",
  "home.telemetryTotal": "Total {count}",
  "home.telemetryActive": "Active {count}",
  "home.telemetryNeedsYou": "Needs You {count}",
  "home.telemetryDelivered": "Delivered {count}",
  "home.telemetryBots": "Bot Items {count}",
  "home.telemetryWorkspaces": "Workspaces {count}",
  "home.telemetryTeams": "Team {count}",
  "home.telemetryJump": "\u26A1 Handle Now ({count})",
  "home.sourceTeamTag": "Team",
  "home.sourceBotTag": "Bot",
  "home.sourceWorkspaceTag": "Project \xB7 {repo}",
  "home.workspaceSessionLead": "Project Session",
  "home.needsBannerTitle": "\u26A1 {count} demand(s) waiting for your decision",
  "home.emptyTitle": "No active or historical demands yet",
  "home.emptyFilteredTitle": "No demands match your filters",
  "home.emptyDesc": "Click \u201C+ New Demand\u201D or configure your teams in Teams & Projects to start.",
  "home.emptyFilteredDesc": "Try switching source or status filters, or clearing your search query.",
  "home.demoBadge": "Demo",
  "home.noTargetDir": "No specific folder",
  "home.pureDiscussion": "Chat only \xB7 No folder",
  "home.deliveryArtifacts": "{count} artifacts",
  "home.deliveryFiles": "{count} files \xB7 +{add}/-{del}",
  "home.deliveryActivity": "{disc} entries \xB7 {work} updates",
  "home.deliveryRecords": "{count} entries",
  "home.deliveryNone": "Click to inspect",
  "home.listAria": "Demands list",
  "hud.all": "ALL",
  "hud.bossAsk": "BOSS ASK",
  "hud.inBattle": "ACTIVE",
  "hud.cleared": "DONE",
  "hud.idle": "IDLE",
  "quest.needBoss": "! NEED BOSS",
  "quest.bossHint": "\u25B6 CLICK TO OPEN RPG DECISION DIALOGUE",
  "quest.activeSection": "\u25B6 ACTIVE QUESTS",
  "quest.clearedSection": "DELIVERED & IDLE",
  "quest.logTag": "TREE",
  "quest.expandAll": "\u25BC SHOW ALL ({count})",
  "quest.collapseExtra": "\u25B2 SHOW LESS",
  "quest.badgeDelivered": "\u2713 Done",
  "quest.badgeIdle": "Idle",
  "quest.stageCoding": "CODING",
  "quest.stageVerify": "VERIFY",
  "quest.stageBrief": "BRIEF",
  "quest.stageGate": "BOSS GATE",
  "quest.stageClear": "CLEAR",
  "quest.stageIdle": "IDLE",
  "rpg.says": "\u25B6 {speaker} SAYS:",
  "rpg.approveBtn": "\u25B6 APPROVE & GO",
  "rpg.reworkBtn": "\u2715 SEND BACK",
  "graph.zoomFit": "Fit",
  "graph.scrollHint": "Scroll right \u25B6",
  "lane.01": "Lead & Alignment",
  "lane.02": "Team Roles ({count})",
  "lane.02Single": "Role \xB7 {name}",
  "lane.03": "Workspace & Output",
  "lane.04": "Delivery Package",
  "lane.ws01": "Project Workspace",
  "lane.ws02": "Agent & Session",
  "lane.ws03": "Live Changes & Output",
  "lane.wsKickerDir": "WORKSPACE",
  "lane.wsKickerAgent": "ACTIVE AGENT",
  "lane.wsKickerChanges": "CHANGES & FILES",
  "lane.wsNoAgent": "No recent agent chat recorded \u2014 click to inspect workspace files",
  "lane.wsClickHint": "Click to inspect live Git diff or recent files",
  "lane.chatPill": "Chat \xB7 R{round}",
  "lane.diffPill": "Diff",
  "lane.artifactsPill": "Output",
  "lane.nonGitDir": "Non-Git Folder",
  "lane.pendingDir": "Pending Folder",
  "lane.kickerWorkspace": "WORKSPACE ARTIFACTS",
  "lane.kickerExecution": "PROJECT EXECUTION",
  "lane.kickerDelivery": "DELIVERY PACKAGE",
  "lane.defaultTeam": "Team",
  "lane.defaultLead": "Lead",
  "lane.defaultMember": "Team Execution",
  "lane.defaultMemberResp": "Execute consensus tasks and deliver artifacts",
  "lane.consensusSummary": "Consensus reached \xB7 {tasks} tasks / {criteria} criteria",
  "lane.briefFallback": "Click to inspect demand brief and discussion",
  "lane.roleTasksSummary": "{count} task(s): {first}",
  "lane.roleWaiting": "Waiting for Lead assignment",
  "lane.roleAttention": "Attention",
  "lane.roleSteps": "{count} steps",
  "lane.roleTaskCount": "{count} tasks",
  "lane.roleIdle": "Idle",
  "lane.nonGitSummary": "Non-Git folder \xB7 {count} recent docs/reports",
  "lane.branchPrefix": "Branch {branch}",
  "lane.noDeliveryLink": "No execution folder or delivery linked yet",
  "lane.deliveryDone": "Accepted & Archived",
  "lane.deliveryNeedsYou": "Awaiting Your Decision",
  "lane.deliveryPending": "Delivery Package",
  "lane.deliveryNonGitSummary": "{count} docs/reports \xB7 Click to preview",
  "lane.deliveryGitSummary": "{count} files changed \xB7 +{add} / -{del}",
  "lane.deliveryPassed": "Checks passed",
  "lane.deliveryFailed": "Checks reported issues",
  "lane.deliveryClickHint": "Click to inspect changed files, lazy previews, and acceptance",
  "lane.strategyDirFallback": "Research Workspace",
  "lane.workspaceDirFallback": "Target Workspace",
  "drawer.aria": "Contextual Inspector Drawer",
  "drawer.back": "\u2190 Back",
  "drawer.closeAria": "Close drawer",
  "drawer.tabDiscussion": "Chat & Consensus ({count})",
  "drawer.tabLedger": "Progress ({count})",
  "drawer.tabDelivery": "Delivery &{kind} ({count})",
  "drawer.tabDeliveryDiff": " Diff",
  "drawer.tabDeliveryArtifacts": " Output",
  "drawer.needsTitle": "\u26A1 Needs Your Decision",
  "drawer.wsNeedsHint": "An agent in this workspace is waiting for your input. Jump to the workspace to respond directly.",
  "drawer.previewMode": "Dry Run",
  "drawer.needsWaitingHint": "The team is waiting for your confirmation to proceed.",
  "drawer.loadingOptions": "Syncing latest decision question & options\u2026",
  "drawer.recommendedTag": "REC",
  "drawer.needsDefaultApprove": "Approve plan and proceed",
  "drawer.needsDefaultRework": "Adjust based on feedback and resubmit",
  "drawer.needsPlaceholder": "Add decision notes or guidance (optional)",
  "drawer.needsValidation": "Select a quick option or enter a comment first.",
  "drawer.previewCmd": "Command preview: {cmd}",
  "drawer.refreshDraftBtn": "\u21BB Refresh to v{version} (keep draft)",
  "drawer.optimisticLockHint": "Optimistic lock checks latest version before saving",
  "drawer.submitting": "Submitting\u2026",
  "drawer.previewBtn": "Preview",
  "drawer.submitDecisionBtn": "Submit Decision",
  "drawer.decisionSubmitted": "Decision submitted.",
  "drawer.decisionSyncing": "\u2713 Decision sent to {bot} \u2014 syncing status\u2026",
  "drawer.decisionSyncingDefault": "\u2713 Decision sent to Bot \u2014 syncing status\u2026",
  "drawer.decisionSyncingChoice": "Submitted: {summary}",
  "quest.syncingBadge": "\u23F3 SYNCING",
  "drawer.decisionRecorded": "Decision recorded in demand timeline.",
  "drawer.consensusTitle": "\u2713 Agreed Consensus",
  "drawer.consensusTasks": "Planned Tasks",
  "drawer.consensusCriteria": "Acceptance Criteria",
  "drawer.emptyDiscussion": "No discussion entries yet",
  "drawer.emptyLedger": "No execution progress yet",
  "drawer.phaseBrief": "Brief",
  "drawer.phaseDiscuss": "Discussion",
  "drawer.phaseChallenge": "Review",
  "drawer.phaseAgree": "Consensus",
  "drawer.phaseDecision": "Decision",
  "drawer.phaseVerify": "Verify",
  "drawer.phaseReview": "Review",
  "drawer.metaRepo": "Repository",
  "drawer.metaWorkDir": "Workspace",
  "drawer.metaBranch": "Branch",
  "drawer.metaDirType": "Folder Type",
  "drawer.metaNonGitDir": "Non-Git Output Folder",
  "drawer.metaCommit": "Latest Commit",
  "drawer.metaTest": "Verification",
  "drawer.testPassed": "Passed",
  "drawer.testFailed": "Failed",
  "drawer.testUnreported": "Not reported",
  "drawer.changedFiles": "Changed Files ({count})",
  "drawer.recentArtifacts": "Recent Output Files ({count})",
  "drawer.cleanWorkspace": "Workspace is clean or no changed files recorded.",
  "drawer.loadingDiff": "Loading file preview\u2026",
  "drawer.binaryFile": "Binary file cannot be previewed as text diff.",
  "drawer.diffTruncated": "Preview truncated (max 2000 lines / 128 KiB). Click \u201COpen in Orca\u201D for full file.",
  "drawer.noDelivery": "No delivery folder linked yet",
  "drawer.openFileFailed": "Failed to open file: {message}",
  "drawer.openFileUnavailable": "Unable to open file: {reason}",
  "drawer.openFileOk": "Opened {path} in Orca editor",
  "drawer.expandMsg": "Show full",
  "drawer.collapseMsg": "Collapse",
  "drawer.readFullBtn": "Full View \u2922",
  "drawer.openChatBtn": "Open Chat \u2197",
  "drawer.openChatOk": "Focused {bot} chat tab in Orca",
  "drawer.openChatFailed": "Could not open chat: {reason}",
  "drawer.copyMarkdownBtn": "Copy Markdown",
  "drawer.copiedMarkdown": "Copied",
  "drawer.openDocTitle": "Open document in Orca",
  "drawer.demoReadonly": "Demo demand is read-only.",
  "drawer.actionFailed": "Action failed: {message}",
  "drawer.acceptedOk": "Accepted & archived (workbench state only; no git commit/push executed).",
  "drawer.reworkOkDispatched": "Sent back for rework (R{round}) and notified Lead Bot automatically.",
  "drawer.reworkOkNoDispatch": "Moved to R{round}, but notifying Lead Bot failed: {message}",
  "drawer.reworkPlaceholder": "Explain what needs to be fixed (Lead Bot will be notified automatically)\u2026",
  "drawer.reworkReasonRequired": "Please explain what needs to be fixed before requesting rework.",
  "drawer.reworkPreviewBtn": "Preview Dispatch",
  "drawer.reworkConfirmBtn": "Request Rework & Notify Lead (R{round})",
  "drawer.reworkBtn": "\u21A9 Request Rework",
  "drawer.acceptBtn": "\u2713 Accept & Archive",
  "drawer.acceptedBtn": "\u2713 Accepted & Archived",
  "drawer.acceptNoGitHint": "Marks demand delivered in workbench only \u2014 never runs git commit or push",
  "drawer.processing": "Processing\u2026",
  "drawer.techDetails": "Technical Details",
  "drawer.techDemandId": "Demand ID",
  "drawer.techItem": "Linked Item",
  "drawer.techDispatches": "Dispatches",
  "drawer.techRepoPath": "Folder Path",
  "drawer.techWorktree": "Worktree",
  "drawer.techCommit": "Commit SHA",
  "drawer.impactFiles": "{count} files",
  "drawer.impactTestPass": "Checks passed",
  "drawer.impactTestFail": "Checks failed",
  "drawer.statusPass": "Done",
  "drawer.statusFail": "Issue",
  "drawer.actorYou": "You",
  "drawer.actorWorker": "Worker",
  "drawer.actorLead": "Lead",
  "modal.title": "New Demand",
  "modal.subtitle": "Two-step safe write: preview dispatch command, then save and notify Lead Bot",
  "modal.teamLabel": "Team",
  "modal.teamOption": "{name} \xB7 Lead: {lead} ({count} roles)",
  "modal.titleLabel": "Demand Title *",
  "modal.titlePlaceholder": "e.g. Add OAuth login / Review semiconductor sector capital flow",
  "modal.descLabel": "Description & Acceptance Goals",
  "modal.descPlaceholder": "Describe goals, boundaries, or acceptance criteria (optional)",
  "modal.targetsLabel": "Target Projects & Sub-Apps (optional \xB7 {count} selected)",
  "modal.clearSelection": "Clear",
  "modal.targetsEmpty": "No workspace folders available (leave empty for discussion/research demands).",
  "modal.previewTitle": "Dispatch Preview (Dry Run \xB7 Not Written Yet)",
  "modal.previewMeta": "Team: {team} \xB7 Lead: {lead}",
  "modal.titleRequired": "Please enter a demand title.",
  "modal.dispatchWarnTitle": "Demand saved locally, but Lead Bot dispatch failed",
  "modal.dispatchWarnHint": "The demand brief is saved; you can inspect it on the board.",
  "modal.viewCreatedBtn": "View Created Demand",
  "modal.previewing": "Previewing\u2026",
  "modal.previewDispatchBtn": "Preview Dispatch",
  "modal.creating": "Creating\u2026",
  "modal.confirmCreateBtn": "Create & Dispatch",
  "tree.emptyDefault": "No workspace projects found. Add folders in Orca and click Rescan.",
  "tree.partialBadge": "{selected}/{total} selected",
  "tree.allMultiBadge": "All {total} apps",
  "tree.allSingleBadge": "Selected",
  "tree.subAppCount": "{total} sub-apps",
  "tree.gitRepo": "Git Repo",
  "tree.nonGitDir": "Non-Git Folder",
  "tree.nonGitShort": "Non-Git",
  "tree.testCmdPlaceholder": "Optional: verification command (e.g. npm test / mvn test)",
  "config.teamsTitle": "Teams",
  "config.teamsCount": "{count} teams",
  "config.newTeamBtn": "+ New Team",
  "config.saveBtn": "Save Config",
  "config.savingBtn": "Saving\u2026",
  "config.syncBotsToggle": "Sync squad to Bot SOUL.md",
  "config.savedOk": "Team configuration saved ({time})",
  "config.savedWithBotSync": "Saved ({time}) \xB7 synced squad roster to Bot(s): {bots}",
  "config.templateTitle": "Pick a starter template (all roles remain fully editable)",
  "config.tplDevName": "Software Delivery",
  "config.tplDevDesc": "Lead + Dev + QA \xB7 Multi-repo Git delivery & diff review",
  "config.tplStockName": "A-Share Trading Strategy",
  "config.tplStockDesc": "Trading Lead + Market Data + Backtester + Risk Reviewer",
  "config.tplCustomName": "Blank Custom Team",
  "config.tplCustomDesc": "Define your own lead, custom roles, bots, and folders from scratch",
  "config.scenarioDev": "Software Delivery",
  "config.scenarioStock": "A-Share Strategy",
  "config.scenarioCustom": "Custom Team",
  "config.basicInfo": "Active Team Settings",
  "config.deleteTeamBtn": "Delete Team",
  "config.teamNameLabel": "Team Name",
  "config.scenarioLabel": "Scenario",
  "config.teamDescLabel": "Description",
  "config.teamDescPlaceholder": "e.g. Quant backtesting, post-market review, and risk checks",
  "config.leadAndRoles": "Lead & Dynamic Roles",
  "config.addRoleBtn": "+ Add Role",
  "config.leadBadge": "Lead Role",
  "config.createBotBtn": "\u2728 Create Bot in Orca",
  "config.createRoleBotBtn": "\u2728 Create Bot",
  "config.leadNamePlaceholder": "Lead role title (e.g. Lead / Trading Director)",
  "config.leadBotSelectPlaceholder": "-- Select Lead Bot --",
  "config.leadBotInputPlaceholder": "Lead Bot name",
  "config.leadRespPlaceholder": "Lead role responsibility",
  "config.customSuffix": " (custom)",
  "config.offerTitle": "\u2728 Propose New Orca Bot (Safe Offer)",
  "config.offerNamePlaceholder": "New Bot name",
  "config.offerPurposePlaceholder": "Bot purpose (first line of SOUL.md)",
  "config.offerHint": "Uses orca bot create --offer to show native approval card",
  "config.offerPreviewBtn": "Preview",
  "config.offerSendBtn": "Send Bot Offer",
  "config.offerSending": "Sending\u2026",
  "config.offerSentOk": "Native Orca Bot creation card sent for approval.",
  "config.offerFailed": "Offer failed: {message}",
  "config.noRoles": "No sub-roles yet. Click \u201C+ Add Role\u201D to compose your team.",
  "config.moveUp": "Move up",
  "config.moveDown": "Move down",
  "config.deleteRole": "Delete role",
  "config.roleRespPlaceholder": "Role responsibility & expected output",
  "config.modeVirtual": "Lightweight virtual role (dispatched by Lead Bot)",
  "config.modeExistingBot": "Bind existing Orca Bot",
  "config.selectBotPlaceholder": "-- Select Bot --",
  "config.inputBotPlaceholder": "Enter Bot name",
  "config.roleNoRepos": "No folders bound (optionally check projects on the right)",
  "config.bindDirsTitle": "Folder / Repo Bindings",
  "config.bindDirsOptional": "(optional)",
  "config.rescanBtn": "\u21BB Rescan",
  "config.scanningBtn": "Scanning\u2026",
  "config.selectRolePrompt": "Select or add a role on the left first",
  "config.selectRoleHint": "Analysis or decision-only roles can stay unbound with zero code folders.",
  "config.scanningEmpty": "Scanning Orca workspaces and sub-repos\u2026",
  "config.noWorkspacesEmpty": "No local workspaces found. Add folders in Orca then click Rescan.",
  "config.emptyNoTeams": "No team configuration available",
  "config.newRoleName": "Role {n}",
  "config.newRoleResp": "Describe this role responsibility and output",
  "time.justNow": "just now",
  "time.minutesAgo": "{n}m ago",
  "time.hoursAgo": "{n}h ago",
  "time.daysAgo": "{n}d ago"
};
function translate(lang, key, vars) {
  const dict = lang === "en" ? EN_DICT : ZH_DICT;
  let text = dict[key] ?? ZH_DICT[key];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}
function formatRelativeTime(ts, lang, now = Date.now()) {
  if (!ts || !Number.isFinite(ts)) return "-";
  const diffSec = Math.max(0, Math.floor((now - ts) / 1e3));
  if (diffSec < 60) return translate(lang, "time.justNow");
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return translate(lang, "time.minutesAgo", { n: diffMin });
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return translate(lang, "time.hoursAgo", { n: diffHr });
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 14) return translate(lang, "time.daysAgo", { n: diffDay });
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}-${dd}`;
}
function formatExactTime(ts, now = Date.now()) {
  if (!ts || !Number.isFinite(ts)) return "-";
  const d = new Date(ts);
  const cur = new Date(now);
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const sameDay = d.getFullYear() === cur.getFullYear() && d.getMonth() === cur.getMonth() && d.getDate() === cur.getDate();
  if (sameDay) return `${hh}:${mi}`;
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  if (d.getFullYear() === cur.getFullYear()) return `${mm}-${dd} ${hh}:${mi}`;
  return `${d.getFullYear()}-${mm}-${dd} ${hh}:${mi}`;
}
function formatFullTimestamp(ts) {
  if (!ts || !Number.isFinite(ts)) return "-";
  const d = new Date(ts);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}
var I18nContext = (0, import_react.createContext)({
  lang: "zh",
  setLang: () => void 0,
  t: (key, vars) => translate("zh", key, vars)
});
function useI18n() {
  return (0, import_react.useContext)(I18nContext);
}

// src/ui/team/InspectorDrawer.tsx
var import_react2 = __toESM(require_react(), 1);

// src/ui/team/RichMarkdown.tsx
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
function renderInline(text) {
  const nodes = [];
  const tokenRe = /(\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\))/g;
  let lastIndex = 0;
  let match;
  let key = 0;
  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    if (match[2] !== void 0) {
      nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: match[2] }, `b-${key++}`));
    } else if (match[3] !== void 0) {
      nodes.push(
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { className: "tw-md-inline-code", children: match[3] }, `c-${key++}`)
      );
    } else if (match[4] !== void 0 && match[5] !== void 0) {
      nodes.push(
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { href: match[5], target: "_blank", rel: "noreferrer", className: "tw-md-link", children: match[4] }, `a-${key++}`)
      );
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}
function RichMarkdown({ content }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  let key = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) {
      i++;
      continue;
    }
    if (trimmed.startsWith("```")) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { className: "tw-md-pre", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: codeLines.join("\n") }) }, `pre-${key++}`)
      );
      continue;
    }
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { className: "tw-md-hr" }, `hr-${key++}`));
      i++;
      continue;
    }
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const cls = `tw-md-h tw-md-h${level}`;
      blocks.push(
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: cls, children: renderInline(headingMatch[2]) }, `h-${key++}`)
      );
      i++;
      continue;
    }
    if (trimmed.startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", { className: "tw-md-quote", children: quoteLines.map((ql, qi) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: renderInline(ql) }, qi)) }, `bq-${key++}`)
      );
      continue;
    }
    if (trimmed.includes("|") && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])) {
      const splitCells = (row) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      const header = splitCells(lines[i]);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        bodyRows.push(splitCells(lines[i]));
        i++;
      }
      blocks.push(
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tw-md-table-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { className: "tw-md-table", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: header.map((cell, ci) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: renderInline(cell) }, ci)) }) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: bodyRows.map((row, ri) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: row.map((cell, ci) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: renderInline(cell) }, ci)) }, ri)) })
        ] }) }, `tbl-${key++}`)
      );
      continue;
    }
    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      blocks.push(
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { className: "tw-md-list", children: items.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: renderInline(item) }, idx)) }, `ul-${key++}`)
      );
      continue;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { className: "tw-md-list ordered", children: items.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: renderInline(item) }, idx)) }, `ol-${key++}`)
      );
      continue;
    }
    const paraLines = [];
    while (i < lines.length && lines[i].trim() !== "" && !lines[i].trim().startsWith("```") && !/^#{1,4}\s+/.test(lines[i].trim()) && !lines[i].trim().startsWith(">") && !/^[-*•]\s+/.test(lines[i].trim()) && !/^\d+\.\s+/.test(lines[i].trim()) && !/^(?:-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "tw-md-p", children: paraLines.map((pl, pi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
        pi > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}) : null,
        renderInline(pl)
      ] }, pi)) }, `p-${key++}`)
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tw-md", children: blocks });
}

// src/shared/strict-json.ts
var MAX_DEPTH = 48;
function toStrictJson(value) {
  const seen = /* @__PURE__ */ new WeakSet();
  return sanitizeValue(value, seen, 0);
}
function sanitizeValue(value, seen, depth) {
  if (value === null || value === void 0) return null;
  if (depth > MAX_DEPTH) return null;
  const t = typeof value;
  if (t === "boolean" || t === "string") return value;
  if (t === "number") return Number.isFinite(value) ? value : null;
  if (t === "bigint") return value.toString();
  if (t === "function" || t === "symbol") return null;
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value.toISOString() : null;
  }
  if (value instanceof RegExp) {
    return value.toString();
  }
  if (typeof Buffer !== "undefined" && Buffer.isBuffer(value)) {
    return value.toString("utf8");
  }
  const obj = value;
  if (seen.has(obj)) return null;
  seen.add(obj);
  try {
    if (Array.isArray(value)) {
      const out2 = new Array(value.length);
      for (let i = 0; i < value.length; i++) {
        out2[i] = sanitizeValue(value[i], seen, depth + 1);
      }
      return out2;
    }
    if (value instanceof Set) {
      const out2 = [];
      for (const item of value) {
        out2.push(sanitizeValue(item, seen, depth + 1));
      }
      return out2;
    }
    if (value instanceof Map) {
      const out2 = {};
      for (const [k, v] of value.entries()) {
        if (v === void 0 || typeof v === "function" || typeof v === "symbol") continue;
        out2[String(k)] = sanitizeValue(v, seen, depth + 1);
      }
      return out2;
    }
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (v === void 0 || typeof v === "function" || typeof v === "symbol") continue;
      out[k] = sanitizeValue(v, seen, depth + 1);
    }
    return out;
  } finally {
    seen.delete(obj);
  }
}

// src/shared/team-contract.ts
function createTeamFromTemplate(scenario, customName, customId) {
  const suffix = Math.random().toString(36).slice(2, 6);
  if (scenario === "stock-trading") {
    return {
      id: customId || `team-stock-${suffix}`,
      name: customName?.trim() || "\u91CF\u5316\u4EA4\u6613\u7B56\u7565",
      scenario: "stock-trading",
      description: "\u76D8\u9762\u89C2\u5BDF\u3001\u7B56\u7565\u56DE\u6D4B\u4E0E\u98CE\u63A7\u590D\u6838\u534F\u540C\u56E2\u961F",
      leadRole: {
        name: "\u64CD\u76D8\u603B\u76D1",
        botName: "",
        responsibility: "\u5236\u5B9A\u4EA4\u6613\u7EAA\u5F8B\u3001\u5BA1\u6838\u7B56\u7565\u4FE1\u53F7\u5E76\u505A\u51FA\u6700\u7EC8\u4EA4\u6613\u62CD\u677F"
      },
      roles: [
        {
          id: "market-data",
          name: "\u76D8\u9762\u6570\u636E\u5458",
          responsibility: "\u91C7\u96C6\u884C\u60C5\u5F02\u52A8\u3001\u8D44\u91D1\u6D41\u5411\u3001\u677F\u5757\u8F6E\u52A8\u4E0E\u65B0\u95FB\u50AC\u5316",
          order: 1,
          bindingMode: "virtual-worker",
          boundBotName: null,
          repos: []
        },
        {
          id: "backtester",
          name: "\u7B56\u7565\u56DE\u6D4B\u5458",
          responsibility: "\u9A8C\u8BC1\u56E0\u5B50\u4E0E\u4EA4\u6613\u7B56\u7565\uFF0C\u8F93\u51FA\u80DC\u7387\u3001\u76C8\u4E8F\u6BD4\u4E0E\u6700\u5927\u56DE\u64A4\u62A5\u544A",
          order: 2,
          bindingMode: "virtual-worker",
          boundBotName: null,
          repos: []
        },
        {
          id: "risk-reviewer",
          name: "\u98CE\u63A7\u590D\u6838\u5458",
          responsibility: "\u6838\u67E5\u4ED3\u4F4D\u4E0A\u9650\u3001\u6B62\u635F\u89C4\u5219\u3001\u6D41\u52A8\u6027\u4E0E\u6781\u7AEF\u884C\u60C5\u98CE\u63A7",
          order: 3,
          bindingMode: "virtual-worker",
          boundBotName: null,
          repos: []
        }
      ]
    };
  }
  if (scenario === "custom") {
    return {
      id: customId || `team-custom-${suffix}`,
      name: customName?.trim() || "\u81EA\u5B9A\u4E49\u56E2\u961F",
      scenario: "custom",
      description: "\u81EA\u7531\u7F16\u6392\u89D2\u8272\u3001\u804C\u8D23\u4E0E\u5DE5\u4F5C\u76EE\u5F55\u7684\u901A\u7528\u534F\u4F5C\u56E2\u961F",
      leadRole: {
        name: "\u56E2\u961F\u603B\u63A7",
        botName: "",
        responsibility: "\u7EDF\u7B79\u9700\u6C42\u8BA8\u8BBA\u3001\u62C6\u89E3\u4EFB\u52A1\u4E0E\u628A\u5173\u4EA4\u4ED8\u7ED3\u679C"
      },
      roles: []
    };
  }
  return {
    id: customId || `team-dev-${suffix}`,
    name: customName?.trim() || "\u8F6F\u4EF6\u7814\u53D1\u4EA4\u4ED8",
    scenario: "software-dev",
    description: "\u9700\u6C42\u8BC4\u5BA1\u3001\u4EE3\u7801\u5B9E\u73B0\u3001\u6D4B\u8BD5\u9A8C\u8BC1\u4E0E Git \u4EA4\u4ED8\u56E2\u961F",
    leadRole: {
      name: "\u603B\u63A7",
      botName: "",
      responsibility: "\u9700\u6C42\u62C6\u89E3\u3001\u6280\u672F\u65B9\u6848\u628A\u5173\u4E0E\u4EA4\u4ED8\u9A8C\u6536"
    },
    roles: [
      {
        id: "dev",
        name: "\u5F00\u53D1",
        responsibility: "\u529F\u80FD\u5B9E\u73B0\u3001\u4EE3\u7801\u63D0\u4EA4\u4E0E\u5355\u5143\u6D4B\u8BD5",
        order: 1,
        bindingMode: "virtual-worker",
        boundBotName: null,
        repos: []
      },
      {
        id: "qa",
        name: "\u6D4B\u8BD5",
        responsibility: "\u529F\u80FD\u56DE\u5F52\u3001\u8FB9\u754C\u7528\u4F8B\u6821\u9A8C\u4E0E\u8D28\u91CF\u9A8C\u6536",
        order: 2,
        bindingMode: "virtual-worker",
        boundBotName: null,
        repos: []
      }
    ]
  };
}
function getActiveTeam(config) {
  if (!config || !Array.isArray(config.teams) || config.teams.length === 0) return null;
  return config.teams.find((t) => t.id === config.activeTeamId) ?? config.teams[0];
}
function findTeamForDemand(config, brief) {
  if (!config || !Array.isArray(config.teams) || config.teams.length === 0) return null;
  if (brief.teamId) {
    const byId = config.teams.find((t) => t.id === brief.teamId);
    if (byId) return byId;
  }
  if (brief.teamName) {
    const byName = config.teams.find((t) => t.name === brief.teamName);
    if (byName) return byName;
  }
  if (brief.leadBot) {
    const byLead = config.teams.find(
      (t) => t.leadRole.botName === brief.leadBot || t.roles.some((r) => r.boundBotName === brief.leadBot)
    );
    if (byLead) return byLead;
  }
  if (brief.source === "orca-bot" || brief.source === "orca-workspace") {
    return null;
  }
  return getActiveTeam(config);
}
var MAX_GIT_SUMMARY_BYTES = 30 * 1024;
var MAX_SNAPSHOT_BYTES = 30 * 1024;
var MAX_DIFF_BYTES = 128 * 1024;

// src/ui/transport/http-transport.ts
function readToken() {
  const fromHash = new URLSearchParams(location.hash.replace(/^#/, "")).get("token");
  if (fromHash) {
    try {
      sessionStorage.setItem("agent-flow-token", fromHash);
    } catch {
    }
    history.replaceState(null, "", location.pathname);
    return fromHash;
  }
  try {
    return sessionStorage.getItem("agent-flow-token");
  } catch {
    return null;
  }
}

// src/ui/team/team-client.ts
function detectOrcaFrame() {
  const candidate = globalThis.orca;
  return candidate && typeof candidate.plugin?.request === "function" ? candidate : null;
}
function makeClientId(prefix) {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}
function createOrcaTeamClient(frame, clientId = makeClientId("orca")) {
  const request = async (method, input, options) => {
    if (options?.signal?.aborted) {
      return { ok: false, error: { code: "cancelled", message: "Request cancelled." } };
    }
    try {
      const sanitizedInput = toStrictJson(input ?? {});
      const promise = frame.plugin.request(method, sanitizedInput, { timeoutMs: options?.timeoutMs ?? 15e3 });
      const result = options?.signal ? await raceWithAbort(promise, options.signal) : await promise;
      return normalizeRpcResponse(result);
    } catch (error) {
      const err = error;
      return {
        ok: false,
        error: { code: err.code ?? (options?.signal?.aborted ? "cancelled" : "action_failed"), message: err.message }
      };
    }
  };
  return {
    kind: "orca",
    clientId,
    request,
    connect: () => request("team.connect", { clientId }),
    async disconnect() {
      await request("team.disconnect", { clientId }, { timeoutMs: 2e3 }).catch(() => void 0);
    },
    subscribe(handlers) {
      handlers.onConnectionChange?.("live");
      const subs = [
        frame.plugin.on("team.snapshot", (payload) => handlers.onSnapshot?.(payload)),
        frame.plugin.on("team.configChanged", (payload) => handlers.onConfigChanged?.(payload)),
        frame.plugin.on("demands.changed", (payload) => handlers.onDemandsChanged?.(payload))
      ];
      return () => {
        for (const s of subs) s.dispose();
      };
    },
    openExternal: frame.shell ? async (url) => {
      await frame.shell.openExternal(url);
    } : void 0,
    async getDashboardUrl() {
      try {
        const res = await frame.plugin.request("flow.command", {
          requestId: makeClientId("dashinfo"),
          kind: "dashboard.info",
          params: {}
        });
        return res?.ok && res.result?.enabled && res.result.url ? res.result.url : null;
      } catch {
        return null;
      }
    }
  };
}
function createHttpTeamClient(token, options = {}) {
  const baseUrl = (options.baseUrl ?? "").replace(/\/$/, "");
  const fetchFn = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
  const clientId = options.clientId ?? makeClientId("http");
  const retryBaseMs = options.retryBaseMs ?? 500;
  const authHeaders = { Authorization: `Bearer ${token}` };
  const postRpc = async (method, input, reqOpts) => {
    try {
      const sanitizedInput = toStrictJson(input ?? {});
      const res = await fetchFn(`${baseUrl}/api/team/${method}`, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify(sanitizedInput),
        signal: reqOpts?.signal,
        keepalive: reqOpts?.keepalive,
        cache: "no-store"
      });
      const json = await res.json();
      return normalizeRpcResponse(json);
    } catch (error) {
      const err = error;
      return {
        ok: false,
        error: {
          code: err.name === "AbortError" ? "cancelled" : "offline",
          message: err.message
        }
      };
    }
  };
  const request = (method, input, reqOpts) => postRpc(method, input, reqOpts);
  return {
    kind: "http",
    clientId,
    request,
    connect: () => postRpc("team.connect", { clientId }),
    async disconnect() {
      await postRpc("team.disconnect", { clientId }, { keepalive: true }).catch(() => void 0);
    },
    subscribe(handlers) {
      let stopped = false;
      let controller = null;
      let attempt = 0;
      let hasConnectedOnce = false;
      const loop = async () => {
        while (!stopped) {
          controller = new AbortController();
          try {
            handlers.onConnectionChange?.("connecting");
            const res = await fetchFn(`${baseUrl}/api/events`, {
              headers: authHeaders,
              signal: controller.signal,
              cache: "no-store"
            });
            if (res.status === 401 || res.status === 403) {
              stopped = true;
              handlers.onConnectionChange?.("offline");
              handlers.onAuthError?.(translate(readPreferredLang(), "notice.authFailed", { status: res.status }));
              return;
            }
            if (!res.ok || !res.body) throw new Error(`SSE status ${res.status}`);
            const isReconnect = hasConnectedOnce;
            hasConnectedOnce = true;
            attempt = 0;
            handlers.onConnectionChange?.("live");
            if (isReconnect) {
              void request("demands.snapshot", { forceRefresh: true }).then((snapRes) => {
                if (!stopped && snapRes.ok) handlers.onSnapshot?.(snapRes.result);
              });
            }
            await readSseStream(res.body, (event, data) => {
              if (!data) return;
              try {
                const parsed = JSON.parse(data);
                if (event === "team.snapshot") handlers.onSnapshot?.(parsed);
                else if (event === "team.configChanged") handlers.onConfigChanged?.(parsed);
                else if (event === "demands.changed") handlers.onDemandsChanged?.(parsed);
              } catch {
              }
            });
          } catch {
            if (stopped) return;
          }
          if (stopped) return;
          attempt++;
          handlers.onConnectionChange?.("offline");
          await new Promise((r) => setTimeout(r, Math.min(1e4, retryBaseMs * 2 ** Math.min(attempt, 4))));
        }
      };
      void loop();
      return () => {
        stopped = true;
        controller?.abort();
      };
    },
    async openExternal(url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };
}
function createTeamClient(surface) {
  const frame = detectOrcaFrame();
  if (frame && surface !== "dashboard") {
    return { client: createOrcaTeamClient(frame) };
  }
  const token = readToken();
  if (!token) {
    return { client: null, missingToken: true };
  }
  return { client: createHttpTeamClient(token) };
}
var NARROW_BREAKPOINT_PX = 720;
function isNarrowViewport(width) {
  return width < NARROW_BREAKPOINT_PX;
}
function resolveTheme(pref, hostTheme) {
  return pref === "auto" ? hostTheme : pref;
}
function applyNeedsYouResponse(prev, result) {
  if (result.conflict) {
    return {
      selectedOption: prev.selectedOption,
      comment: prev.comment,
      conflictVersion: result.latestVersion ?? null,
      conflictMessage: result.message || `\u7248\u672C\u5DF2\u66F4\u65B0\u81F3 v${result.latestVersion ?? "?"}\uFF0C\u4F60\u7684\u8349\u7A3F\u5DF2\u4FDD\u7559\uFF0C\u8BF7\u5148\u5237\u65B0\u518D\u63D0\u4EA4\u3002`
    };
  }
  if (result.ok && !result.dryRun) {
    return {
      selectedOption: "",
      comment: "",
      conflictVersion: null,
      conflictMessage: null
    };
  }
  return {
    ...prev,
    conflictMessage: result.ok ? null : result.message ?? "\u63D0\u4EA4\u5931\u8D25"
  };
}
function recordSubmittedNeedsYou(map, record) {
  return {
    ...map,
    [record.demandId]: record
  };
}
function isNeedsYouVersionLocked(map, brief) {
  const rec = map[brief.id];
  if (!rec) return null;
  if (brief.status !== "needs_you") return null;
  const currentVersion = typeof brief.itemVersion === "number" ? brief.itemVersion : 0;
  if (currentVersion > rec.version) return null;
  return rec;
}
function pruneSyncedNeedsYou(map, demands) {
  const keys = Object.keys(map);
  if (keys.length === 0) return map;
  const byId = new Map(demands.map((d) => [d.brief.id, d.brief]));
  let changed = false;
  const next = {};
  for (const key of keys) {
    const rec = map[key];
    const brief = byId.get(key);
    if (!brief || isNeedsYouVersionLocked(map, brief)) {
      next[key] = rec;
    } else {
      changed = true;
    }
  }
  return changed ? next : map;
}
function computeHudCounts(demands) {
  let needsYou = 0;
  let active = 0;
  let delivered = 0;
  let idle = 0;
  for (const d of demands) {
    if (d.brief.status === "needs_you") needsYou++;
    else if (d.brief.status !== "delivered") active++;
    else if (d.brief.source === "orca-workspace") idle++;
    else delivered++;
  }
  return { needsYou, active, delivered, idle, total: demands.length };
}
function buildOwnerFilterGroups(demands, config, lang = "zh") {
  const t = (key) => translate(lang, key);
  const teamPrefix = t("filter.prefixTeam");
  const botPrefix = t("filter.prefixBot");
  const projPrefix = t("filter.prefixProject");
  const teamsMap = /* @__PURE__ */ new Map();
  const botsMap = /* @__PURE__ */ new Map();
  const projectsMap = /* @__PURE__ */ new Map();
  for (const team of config?.teams ?? []) {
    if (team.id && team.name) teamsMap.set(team.id, team.name);
    if (team.leadRole.botName?.trim()) botsMap.set(team.leadRole.botName.trim(), team.leadRole.botName.trim());
    for (const r of team.roles) {
      if (r.boundBotName?.trim()) botsMap.set(r.boundBotName.trim(), r.boundBotName.trim());
    }
  }
  for (const d of demands) {
    if (d.brief.source === "orca-workspace") {
      const repo = (d.brief.teamName || d.delivery?.repoName || d.brief.title || "").trim();
      if (repo) projectsMap.set(repo, repo);
      continue;
    }
    const matchedTeam = findTeamForDemand(config, d.brief);
    if (matchedTeam) {
      teamsMap.set(matchedTeam.id, matchedTeam.name);
    } else if (d.brief.teamId && d.brief.teamName) {
      teamsMap.set(d.brief.teamId, d.brief.teamName);
    }
    const botName = (d.brief.leadBot || "").trim();
    if (botName) botsMap.set(botName, botName);
  }
  const groups = [];
  if (teamsMap.size > 0) {
    groups.push({
      kind: "team",
      label: t("filter.groupTeams"),
      options: [...teamsMap.entries()].map(([id, name]) => ({
        value: `team:${id}`,
        label: `${teamPrefix} ${name}`
      }))
    });
  }
  if (botsMap.size > 0) {
    groups.push({
      kind: "bot",
      label: t("filter.groupBots"),
      options: [...botsMap.entries()].map(([name]) => ({
        value: `bot:${name}`,
        label: `${botPrefix} ${name}`
      }))
    });
  }
  if (projectsMap.size > 0) {
    groups.push({
      kind: "project",
      label: t("filter.groupProjects"),
      options: [...projectsMap.entries()].map(([name]) => ({
        value: `project:${name}`,
        label: `${projPrefix} ${name}`
      }))
    });
  }
  return groups;
}
function buildHistoryOwnershipTree(demands, config, lang = "zh") {
  const t = (key) => translate(lang, key);
  const teamPrefix = t("filter.prefixTeam");
  const botPrefix = t("filter.prefixBot");
  const projPrefix = t("filter.prefixProject");
  const map = /* @__PURE__ */ new Map();
  for (const d of demands) {
    let ownerKind;
    let ownerName;
    let key;
    let prefix;
    if (d.brief.source === "orca-workspace") {
      ownerKind = "project";
      ownerName = (d.brief.teamName || d.delivery?.repoName || d.brief.title || t("home.workspaceSessionLead")).trim();
      key = `project:${ownerName.toLowerCase()}`;
      prefix = projPrefix;
    } else {
      const matchedTeam = findTeamForDemand(config, d.brief);
      if (matchedTeam) {
        ownerKind = "team";
        ownerName = matchedTeam.name;
        key = `team:${matchedTeam.id}`;
        prefix = teamPrefix;
      } else if (d.brief.teamId && d.brief.teamName && d.brief.source !== "orca-bot") {
        ownerKind = "team";
        ownerName = d.brief.teamName;
        key = `team:${d.brief.teamId}`;
        prefix = teamPrefix;
      } else {
        ownerKind = "bot";
        ownerName = (d.brief.leadBot || d.brief.teamName || t("lane.defaultTeam")).trim();
        key = `bot:${ownerName.toLowerCase()}`;
        prefix = botPrefix;
      }
    }
    const existing = map.get(key);
    if (existing) {
      existing.items.push(d);
      if (d.brief.updatedAt > existing.latestUpdatedAt) {
        existing.latestUpdatedAt = d.brief.updatedAt;
      }
    } else {
      map.set(key, {
        key,
        ownerKind,
        prefix,
        ownerName,
        latestUpdatedAt: d.brief.updatedAt,
        items: [d]
      });
    }
  }
  return [...map.values()].map((grp) => ({
    ...grp,
    items: [...grp.items].sort((a, b) => b.brief.updatedAt - a.brief.updatedAt)
  })).sort((a, b) => b.latestUpdatedAt - a.latestUpdatedAt);
}
var ROLE_COLOR_PALETTE = ["gold", "blue", "emerald", "violet", "coral", "teal"];
function isOwnerChatMessage(entry) {
  const check = (raw) => {
    if (!raw) return false;
    const norm = raw.trim().toLowerCase();
    return norm === "owner" || norm === "user" || norm === "\u4F60" || norm === "you" || norm === "\u672C\u4EBA" || norm === "me" || norm.startsWith("owner ") || norm.startsWith("you ");
  };
  return check(entry.role) || check(entry.author);
}
function resolveRoleColorToken(speakerLabel, rawRole) {
  const probe = `${speakerLabel} ${rawRole ?? ""}`.toLowerCase();
  if (/(?:cto|总控|lead|总监|架构)/.test(probe)) return "gold";
  if (/(?:dev|研发|开发|前端|后端|codex|engineer|实现)/.test(probe)) return "blue";
  if (/(?:qa|测试|审查|audit|verify|复核|风控)/.test(probe)) return "emerald";
  if (/(?:产品|pm|操盘|策略|quant|claude|design|设计)/.test(probe)) return "violet";
  let hash = 0;
  const key = (speakerLabel || rawRole || "bot").trim().toLowerCase();
  for (let i = 0; i < key.length; i++) {
    hash = hash * 31 + key.charCodeAt(i) >>> 0;
  }
  return ROLE_COLOR_PALETTE[hash % ROLE_COLOR_PALETTE.length];
}
function deriveChatAvatarTag(speakerLabel, isOwner, lang = "zh") {
  if (isOwner) return lang === "zh" ? "\u4F60" : "ME";
  const probe = speakerLabel.toLowerCase();
  if (probe.includes("cto") || probe.includes("\u603B\u63A7")) return "CTO";
  if (probe.includes("dev") || probe.includes("\u7814\u53D1") || probe.includes("\u5F00\u53D1")) return "DEV";
  if (probe.includes("qa") || probe.includes("\u6D4B\u8BD5") || probe.includes("\u5BA1\u67E5")) return "QA";
  if (probe.includes("\u4EA7\u54C1") || probe.includes("pm")) return "PM";
  if (probe.includes("\u64CD\u76D8") || probe.includes("\u7B56\u7565")) return "TRD";
  if (probe.includes("claude")) return "CLD";
  if (probe.includes("codex")) return "COD";
  if (probe.includes("antigravity") || probe.includes("gemini")) return "AGY";
  const clean = speakerLabel.replace(/[^A-Za-z0-9\u4e00-\u9fff]/g, "");
  if (!clean) return "AI";
  return /^[\u4e00-\u9fff]/.test(clean) ? clean.slice(0, 2) : clean.slice(0, 3).toUpperCase();
}
function groupDemandsForDashboard(demands) {
  const needsYou = [];
  const active = [];
  const idleDelivered = [];
  for (const d of demands) {
    if (d.brief.status === "needs_you") needsYou.push(d);
    else if (d.brief.status === "delivered") idleDelivered.push(d);
    else active.push(d);
  }
  const sections = [];
  if (needsYou.length > 0) sections.push({ key: "needs_you", items: needsYou });
  if (active.length > 0) sections.push({ key: "active", items: active });
  if (idleDelivered.length > 0) sections.push({ key: "idle_delivered", items: idleDelivered });
  return sections;
}
function resolveHistoryGroupExpanded(userCollapsed, ctx) {
  if (ctx.statusFilter === "delivered" || ctx.statusFilter === "idle" || ctx.query.trim().length > 0) return true;
  if (userCollapsed !== null) return !userCollapsed;
  return true;
}
function deriveQuestClassTag(demand) {
  const { brief } = demand;
  if (brief.source === "orca-workspace") {
    const agent = (brief.agentType ?? brief.leadBot ?? "").toLowerCase();
    if (agent.includes("claude")) return "CLD";
    if (agent.includes("codex")) return "COD";
    if (agent.includes("antigravity") || agent.includes("gemini")) return "AGY";
    if (agent.includes("cursor")) return "CUR";
    return "WS";
  }
  const probe = `${brief.teamName ?? ""} ${brief.leadBot ?? ""} ${brief.title}`.toLowerCase();
  if (probe.includes("\u64CD\u76D8") || probe.includes("\u80A1\u7968") || probe.includes("\u7B56\u7565") || probe.includes("quant")) return "TRD";
  if (probe.includes("qa") || probe.includes("\u6D4B\u8BD5") || probe.includes("\u9A8C\u6536")) return "QA";
  if (probe.includes("cto")) return "CTO";
  if (probe.includes("\u4EA7\u54C1") || probe.includes("pm")) return "PM";
  if (probe.includes("dev") || probe.includes("\u7814\u53D1") || probe.includes("\u5F00\u53D1") || probe.includes("\u63D2\u4EF6")) return "DEV";
  if (brief.source === "orca-bot") return "BOT";
  return "PTY";
}
function computeQuestProgress(demand, lang = "zh") {
  const t = (key) => translate(lang, key);
  const { brief, consensus, workLedger, delivery, gitSummary } = demand;
  const isWorkspace = brief.source === "orca-workspace";
  const segments = 6;
  const classTag = deriveQuestClassTag(demand);
  const hasWork = workLedger.length > 0 || Boolean(delivery) || (gitSummary?.totalFiles ?? 0) > 0;
  if (brief.status === "delivered") {
    if (isWorkspace) {
      return {
        segments,
        filled: 0,
        percent: 0,
        tone: "idle",
        stageLabel: t("quest.stageIdle"),
        classTag
      };
    }
    return {
      segments,
      filled: segments,
      percent: 100,
      tone: "hp",
      stageLabel: t("quest.stageClear"),
      classTag
    };
  }
  if (brief.status === "needs_you") {
    const filled = hasWork ? 5 : consensus ? 4 : 3;
    return {
      segments,
      filled,
      percent: Math.round(filled / segments * 100),
      tone: "gold",
      stageLabel: t("quest.stageGate"),
      classTag
    };
  }
  if (brief.status === "testing") {
    return {
      segments,
      filled: 5,
      percent: 85,
      tone: "blue",
      stageLabel: t("quest.stageVerify"),
      classTag
    };
  }
  if (brief.status === "developing") {
    const filled = hasWork || consensus ? 4 : 3;
    return {
      segments,
      filled,
      percent: filled === 4 ? 65 : 50,
      tone: "blue",
      stageLabel: t("quest.stageCoding"),
      classTag
    };
  }
  return {
    segments,
    filled: consensus ? 3 : 2,
    percent: consensus ? 50 : 35,
    tone: "blue",
    stageLabel: t("quest.stageBrief"),
    classTag
  };
}
function filterDemands(demands, config, criteria) {
  const q = criteria.query.trim().toLowerCase();
  const sourceFilter = criteria.sourceFilter ?? "all";
  return demands.filter((d) => {
    const status = d.brief.status;
    const isWorkspace = d.brief.source === "orca-workspace";
    if (criteria.statusFilter === "active" && (status === "delivered" || status === "needs_you")) return false;
    if (criteria.statusFilter === "needs_you" && status !== "needs_you") return false;
    if (criteria.statusFilter === "delivered" && (status !== "delivered" || isWorkspace)) return false;
    if (criteria.statusFilter === "idle" && !(status === "delivered" && isWorkspace)) return false;
    if (sourceFilter !== "all") {
      const src = d.brief.source ?? "team";
      if (sourceFilter === "team" && src !== "team" && src !== "merged") return false;
      if (sourceFilter === "orca-bot" && src !== "orca-bot" && src !== "merged") return false;
      if (sourceFilter === "orca-workspace" && src !== "orca-workspace") return false;
    }
    if (criteria.teamFilter && criteria.teamFilter !== "all") {
      const resolvedTeam = findTeamForDemand(config, d.brief);
      const demandTeamId = d.brief.teamId || resolvedTeam?.id || "";
      const demandTeamName = d.brief.teamName || resolvedTeam?.name || "";
      const demandLeadBot = d.brief.leadBot || "";
      const demandRepo = d.brief.teamName || d.delivery?.repoName || "";
      if (criteria.teamFilter.startsWith("team:")) {
        const targetId = criteria.teamFilter.slice(5);
        if (isWorkspace || demandTeamId !== targetId && resolvedTeam?.id !== targetId) return false;
      } else if (criteria.teamFilter.startsWith("bot:")) {
        const targetBot = criteria.teamFilter.slice(4);
        if (isWorkspace || demandLeadBot !== targetBot) return false;
      } else if (criteria.teamFilter.startsWith("project:")) {
        const targetProj = criteria.teamFilter.slice(8);
        if (!isWorkspace || demandRepo !== targetProj) return false;
      } else if (demandTeamId !== criteria.teamFilter && demandTeamName !== criteria.teamFilter && demandLeadBot !== criteria.teamFilter) {
        return false;
      }
    }
    if (q) {
      const haystack = [
        d.brief.title,
        d.brief.description ?? "",
        d.brief.latestSummary ?? "",
        d.brief.teamName ?? "",
        d.brief.leadBot,
        ...d.brief.targetRepos ?? [],
        ...d.consensus?.targetRepos ?? [],
        d.delivery?.repoName ?? "",
        d.delivery?.branch ?? ""
      ].join(" ").toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}
function resolveDemandTeamName(demand, config, lang = "zh") {
  if (demand.brief.teamName) return demand.brief.teamName;
  const matched = findTeamForDemand(config, demand.brief);
  if (matched?.name) return matched.name;
  if (demand.brief.leadBot) return demand.brief.leadBot;
  return demand.delivery?.repoName || translate(lang, "lane.defaultTeam");
}
function mergeDemandDetail(live, detail) {
  if (!detail) return live;
  if (!live) return detail;
  const liveIsNewer = live.brief.updatedAt > detail.brief.updatedAt || live.brief.status !== detail.brief.status || live.brief.itemVersion !== detail.brief.itemVersion || live.brief.round !== detail.brief.round;
  if (!liveIsNewer) return detail;
  return {
    ...detail,
    brief: {
      ...detail.brief,
      status: live.brief.status,
      round: live.brief.round,
      updatedAt: Math.max(detail.brief.updatedAt, live.brief.updatedAt),
      question: live.brief.status === "needs_you" ? live.brief.question ?? detail.brief.question ?? null : live.brief.question ?? null,
      ...typeof live.brief.itemVersion === "number" ? { itemVersion: live.brief.itemVersion } : {}
    },
    ...live.discussions.length > detail.discussions.length ? { discussions: live.discussions } : {},
    ...live.workLedger.length > detail.workLedger.length ? { workLedger: live.workLedger } : {},
    ...live.consensus ? { consensus: live.consensus } : {}
  };
}
function formatDemandTime(ts, lang = "zh", now = Date.now()) {
  return formatRelativeTime(ts, lang, now);
}
function statusLabel(status, lang = "zh") {
  return translate(lang, `status.${status}`);
}
function demandStatusBadge(brief, lang = "zh") {
  if (brief.source === "orca-workspace") {
    if (brief.status === "developing" || brief.status === "testing") {
      return { label: translate(lang, "status.wsActive"), accent: "indigo", dot: "indigo" };
    }
    if (brief.status === "needs_you") {
      return { label: translate(lang, "status.wsPending"), accent: "terracotta", dot: "warn" };
    }
    return { label: translate(lang, "status.wsIdle"), accent: "neutral", dot: "neutral" };
  }
  const accent = statusAccent(brief.status);
  return {
    label: statusLabel(brief.status, lang),
    accent,
    dot: accent === "terracotta" ? "warn" : accent
  };
}
function plainTextPreview(raw, maxLen = 160) {
  if (!raw) return "";
  const stripped = humanizeText(raw).replace(/```[\s\S]*?```/g, " ").replace(/`([^`]*)`/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/(?:^|\s)[-*_=]{3,}(?=\s|$)/g, " ").replace(/(?:^|\s)#{1,6}\s+/g, " ").replace(/(\*\*|__)(.*?)\1/g, "$2").replace(/(?:^|\s)>\s+/g, " ").replace(/\*\*|__|[*`]+/g, "").replace(/\s+/g, " ").trim();
  if (stripped.length <= maxLen) return stripped;
  return stripped.slice(0, maxLen) + "\u2026";
}
function isInternalRawId(value) {
  if (!value) return true;
  const s = value.trim();
  if (!s) return true;
  if (/^(ctx|task|msg|dem|disc|work|link|structworker|orca_session_id|pane|term)[_:-]/i.test(s)) return true;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(s)) return true;
  if (/^[0-9a-f]{2,8}$/i.test(s) && /\d/.test(s)) return true;
  if (/^\d{12,14}$/.test(s)) return true;
  if (s.includes("::/")) return true;
  return false;
}
function humanizeWorkspaceLabel(rawPath, branch, fallback = "") {
  const cleaned = (rawPath ?? "").trim();
  let repoName = fallback;
  if (cleaned) {
    const afterColons = cleaned.includes("::") ? cleaned.slice(cleaned.indexOf("::") + 2) : cleaned;
    const trimmed = afterColons.replace(/[\\/]+$/, "");
    const parts = trimmed.split(/[\\/]/).filter(Boolean);
    const last = parts[parts.length - 1];
    if (last && !isInternalRawId(last)) repoName = last;
  }
  const cleanBranch = branch && branch !== "non-git" && !isInternalRawId(branch) ? branch.trim() : "";
  if (repoName && cleanBranch) return `${repoName} \xB7 ${cleanBranch}`;
  return repoName || cleanBranch || fallback;
}
var KNOWN_AGENT_LABELS = {
  antigravity: "Antigravity",
  claude: "Claude",
  codex: "Codex",
  gemini: "Gemini",
  cursor: "Cursor"
};
function humanizeActorLabel(rawRole, rawAuthor, lang = "zh") {
  const cleanPart = (raw) => {
    if (!raw) return "";
    const stripped = raw.trim().replace(/^(?:bot:|orca_session_id:)/i, "");
    if (!stripped || isInternalRawId(stripped)) return "";
    const lower = stripped.toLowerCase();
    if (lower === "owner") return translate(lang, "drawer.actorYou");
    if (lower === "worker") return translate(lang, "drawer.actorWorker");
    if (KNOWN_AGENT_LABELS[lower]) return KNOWN_AGENT_LABELS[lower];
    return stripped;
  };
  const roleLabel = cleanPart(rawRole);
  const authorLabel = cleanPart(rawAuthor);
  if (roleLabel && authorLabel && roleLabel.toLowerCase() !== authorLabel.toLowerCase() && !authorLabel.toLowerCase().startsWith(roleLabel.toLowerCase())) {
    return `${roleLabel} \xB7 ${authorLabel}`;
  }
  return authorLabel || roleLabel || translate(lang, "drawer.actorWorker");
}
function humanizeText(raw) {
  if (!raw) return "";
  return raw.replace(
    /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}::\S+/gi,
    (match) => humanizeWorkspaceLabel(match)
  ).replace(/\borca_session_id:[0-9a-f-]+\b/gi, "").replace(/\b(?:ctx|task|structworker)_[A-Za-z0-9_-]+\b/gi, "").replace(/\bDispatch\s*$/i, "").replace(/\s{2,}/g, " ").trim();
}
function statusAccent(status) {
  switch (status) {
    case "needs_you":
      return "terracotta";
    case "delivered":
      return "spruce";
    case "developing":
    case "testing":
    case "discussing":
      return "indigo";
  }
}
function matchLedgerRole(entryRole, role) {
  const normEntry = entryRole.trim().toLowerCase();
  const normId = role.id.trim().toLowerCase();
  const normName = role.name.trim().toLowerCase();
  const normBot = (role.boundBotName || "").trim().toLowerCase();
  if (!normEntry) return false;
  return normEntry === normId || normEntry === normName || normBot.length > 0 && (normEntry === normBot || normEntry.includes(normBot)) || normName.length >= 2 && normEntry.includes(normName) || normId.length >= 2 && (normEntry.includes(normId) || normId.includes(normEntry));
}
function buildSwimlaneModel(demand, config, lang = "zh") {
  const t = (key, vars) => translate(lang, key, vars);
  const { brief, discussions, consensus, workLedger, delivery, gitSummary } = demand;
  const isWorkspaceSession = brief.source === "orca-workspace";
  const team = findTeamForDemand(config, brief);
  const teamName = brief.teamName || team?.name || brief.leadBot || t("lane.defaultTeam");
  const scenario = team?.scenario ?? "custom";
  const hitRepoNames = /* @__PURE__ */ new Set([
    ...brief.targetRepos ?? [],
    ...(brief.targetSelections ?? []).flatMap((s) => [s.workspaceName, ...s.repos.map((r) => r.repoName)]),
    ...consensus?.targetRepos ?? [],
    ...delivery?.repoName ? [delivery.repoName] : []
  ]);
  const lastDisc = discussions[discussions.length - 1];
  const targetChips = [...hitRepoNames].slice(0, 4).map((name) => ({ name, hit: true }));
  const isNonGit = gitSummary ? !gitSummary.isGit : false;
  const fileCount = isNonGit ? gitSummary?.recentFiles?.length ?? gitSummary?.totalFiles ?? 0 : gitSummary?.totalFiles ?? 0;
  const branchText = isNonGit ? t("lane.nonGitDir") : gitSummary?.branch || delivery?.branch || t("lane.pendingDir");
  const testPassed = gitSummary?.testPassed ?? delivery?.testPassed;
  if (isWorkspaceSession) {
    const repoTitle = delivery?.repoName || [...hitRepoNames][0] || brief.title;
    const workspaceDisplay2 = humanizeWorkspaceLabel(
      delivery?.repoPath || gitSummary?.repoPath || brief.workspacePath,
      isNonGit ? null : gitSummary?.branch || delivery?.branch,
      repoTitle
    );
    const agentName = brief.agentType ? humanizeActorLabel(brief.agentType, null, lang) : brief.leadBot === "\u9879\u76EE\u4F1A\u8BDD" ? t("home.workspaceSessionLead") : brief.leadBot || t("home.workspaceSessionLead");
    const latestReply = plainTextPreview(lastDisc?.content) || plainTextPreview(brief.latestSummary) || t("lane.wsNoAgent");
    const wsBadge = demandStatusBadge(brief, lang);
    return {
      teamName,
      scenario: "custom",
      isWorkspaceSession: true,
      briefNode: {
        id: "col1-workspace",
        target: { kind: "brief", tab: "discussion" },
        kicker: t("lane.wsKickerDir"),
        title: workspaceDisplay2 || brief.title,
        summary: gitSummary?.commitSubject || brief.title,
        statusLabel: wsBadge.label,
        accent: wsBadge.accent,
        repoChips: targetChips
      },
      roleNodes: [
        {
          id: "col2-agent-session",
          target: { kind: "role", roleId: brief.agentType || "agent", roleName: agentName, tab: "discussion" },
          kicker: t("lane.wsKickerAgent"),
          title: agentName,
          summary: latestReply,
          statusLabel: discussions.length > 0 ? t("home.deliveryRecords", { count: discussions.length }) : wsBadge.label,
          accent: brief.status === "developing" ? "indigo" : "neutral",
          repoChips: []
        }
      ],
      agentNode: {
        id: "col3-agent",
        target: { kind: "agent", tab: "delivery" },
        kicker: t("lane.wsKickerChanges"),
        title: workspaceDisplay2 || repoTitle,
        summary: gitSummary ? isNonGit ? t("lane.nonGitSummary", { count: fileCount }) : t("lane.deliveryGitSummary", { count: fileCount, add: gitSummary.totalAdditions, del: gitSummary.totalDeletions }) : t("lane.wsClickHint"),
        statusLabel: branchText,
        accent: delivery || gitSummary ? "spruce" : "neutral",
        repoChips: targetChips
      },
      deliveryNode: {
        id: "col3-changes",
        target: { kind: "delivery", tab: "delivery" },
        kicker: t("lane.wsKickerChanges"),
        title: gitSummary ? isNonGit ? t("home.deliveryArtifacts", { count: fileCount }) : fileCount > 0 ? t("home.deliveryFiles", { count: fileCount, add: gitSummary.totalAdditions, del: gitSummary.totalDeletions }) : t("drawer.cleanWorkspace") : workspaceDisplay2 || repoTitle,
        summary: gitSummary ? gitSummary.commitSubject || (isNonGit ? t("lane.deliveryNonGitSummary", { count: fileCount }) : t("lane.deliveryGitSummary", { count: fileCount, add: gitSummary.totalAdditions, del: gitSummary.totalDeletions })) : t("lane.wsClickHint"),
        statusLabel: branchText,
        accent: brief.status === "needs_you" ? "terracotta" : "spruce",
        repoChips: delivery ? [{ name: delivery.repoName, hit: true }] : []
      },
      chatPillLabel: discussions.length > 0 ? t("home.deliveryRecords", { count: discussions.length }) : agentName,
      diffPillLabel: isNonGit ? fileCount > 0 ? `${t("lane.artifactsPill")} (${fileCount})` : t("lane.artifactsPill") : fileCount > 0 ? `${t("lane.diffPill")} (${fileCount})` : t("lane.diffPill"),
      activeFlow: brief.status !== "delivered"
    };
  }
  const configuredRoles = team ? [...team.roles].sort((a, b) => a.order - b.order) : [];
  const fallbackRoles = configuredRoles.length > 0 ? configuredRoles : (() => {
    const inferred = [
      .../* @__PURE__ */ new Set([
        ...workLedger.map((w) => w.role).filter((r) => r && !isInternalRawId(r)),
        ...(consensus?.tasks ?? []).map((task) => task.ownerRole).filter((r) => r && !isInternalRawId(r))
      ])
    ];
    if (inferred.length === 0) {
      return [
        {
          id: "member",
          name: t("lane.defaultMember"),
          responsibility: t("lane.defaultMemberResp"),
          order: 1,
          bindingMode: "virtual-worker",
          boundBotName: null,
          repos: []
        }
      ];
    }
    return inferred.slice(0, 6).map((roleName, idx) => ({
      id: roleName,
      name: humanizeActorLabel(roleName, null, lang),
      responsibility: t("lane.defaultMemberResp"),
      order: idx + 1,
      bindingMode: "virtual-worker",
      boundBotName: null,
      repos: []
    }));
  })();
  const squadRepoNames = [...new Set(configuredRoles.flatMap((r) => r.repos.map((repo) => repo.repoName)))];
  const roleNodes = fallbackRoles.map((role, idx) => {
    const logs = workLedger.filter((w) => matchLedgerRole(w.role, role));
    const lastLog = logs[logs.length - 1];
    const roleTasks = (consensus?.tasks ?? []).filter((task) => matchLedgerRole(task.ownerRole, role));
    const ownRepoNames = [...new Set(role.repos.map((r) => r.repoName))];
    const effectiveRepoNames = ownRepoNames.length > 0 ? ownRepoNames : squadRepoNames;
    const chips = effectiveRepoNames.slice(0, 4).map((name) => ({
      name,
      hit: hitRepoNames.has(name)
    }));
    const hasFailed = logs.some((l) => typeof l.exitCode === "number" && l.exitCode !== 0);
    const cleanExecutorTag = lastLog?.tag && !isInternalRawId(lastLog.tag) ? lastLog.tag : "";
    const kickerSuffix = role.bindingMode === "existing-bot" && role.boundBotName ? ` \xB7 ${role.boundBotName}` : cleanExecutorTag ? ` \xB7 ${cleanExecutorTag}` : "";
    const cleanLogSummary = lastLog ? humanizeText(lastLog.summary) : "";
    const hasParticipated = logs.length > 0 || roleTasks.length > 0;
    return {
      id: `col2-role-${role.id}`,
      target: { kind: "role", roleId: role.id, roleName: role.name, tab: "ledger" },
      kicker: `R${idx + 1} \xB7 ${role.name}${kickerSuffix}`,
      title: role.name,
      summary: lastLog ? `${cleanLogSummary || lastLog.step}` : roleTasks.length > 0 ? t("lane.roleTasksSummary", { count: roleTasks.length, first: roleTasks[0].title }) : role.responsibility || t("lane.roleWaiting"),
      statusLabel: hasFailed ? t("lane.roleAttention") : logs.length > 0 ? t("lane.roleSteps", { count: logs.length }) : roleTasks.length > 0 ? t("lane.roleTaskCount", { count: roleTasks.length }) : t("lane.roleIdle"),
      accent: hasFailed ? "terracotta" : hasParticipated ? brief.status === "delivered" ? "spruce" : "indigo" : "neutral",
      repoChips: chips
    };
  });
  const leadLabel = team?.leadRole.name || t("lane.defaultLead");
  const leadBotName = brief.leadBot || team?.leadRole.botName || leadLabel;
  const workspaceDisplay = humanizeWorkspaceLabel(
    delivery?.repoPath || gitSummary?.repoPath,
    isNonGit ? null : gitSummary?.branch || delivery?.branch,
    delivery?.repoName || [...hitRepoNames][0] || (scenario === "stock-trading" ? t("lane.strategyDirFallback") : t("lane.workspaceDirFallback"))
  );
  return {
    teamName,
    scenario,
    isWorkspaceSession: false,
    briefNode: {
      id: "col1-brief",
      target: { kind: "brief", tab: "discussion" },
      kicker: `${leadLabel} \xB7 ${leadBotName}`,
      title: brief.title,
      summary: consensus ? t("lane.consensusSummary", { tasks: consensus.tasks.length, criteria: consensus.acceptanceCriteria.length }) : humanizeText(lastDisc?.content) || brief.description || t("lane.briefFallback"),
      statusLabel: `R${brief.round} \xB7 ${statusLabel(brief.status, lang)}`,
      accent: statusAccent(brief.status),
      repoChips: targetChips
    },
    roleNodes,
    agentNode: {
      id: "col3-agent",
      target: { kind: "agent", tab: "delivery" },
      kicker: isNonGit ? t("lane.kickerWorkspace") : t("lane.kickerExecution"),
      title: workspaceDisplay,
      summary: isNonGit ? t("lane.nonGitSummary", { count: fileCount }) : gitSummary?.commitSubject ? gitSummary.commitSubject : delivery ? t("lane.branchPrefix", { branch: branchText }) : t("lane.noDeliveryLink"),
      statusLabel: branchText,
      accent: brief.status === "delivered" ? "spruce" : delivery || gitSummary ? "indigo" : "neutral",
      repoChips: targetChips
    },
    deliveryNode: {
      id: "col4-delivery",
      target: { kind: "delivery", tab: "delivery" },
      kicker: t("lane.kickerDelivery"),
      title: brief.status === "delivered" ? t("lane.deliveryDone") : brief.status === "needs_you" ? t("lane.deliveryNeedsYou") : t("lane.deliveryPending"),
      summary: gitSummary ? isNonGit ? `${t("lane.deliveryNonGitSummary", { count: fileCount })}${gitSummary.testSummary ? ` \xB7 ${gitSummary.testSummary}` : ""}` : `${t("lane.deliveryGitSummary", { count: fileCount, add: gitSummary.totalAdditions, del: gitSummary.totalDeletions })}${gitSummary.testSummary ? ` \xB7 ${gitSummary.testSummary}` : ""}` : delivery?.testSummary || (testPassed === true ? t("lane.deliveryPassed") : testPassed === false ? t("lane.deliveryFailed") : t("lane.deliveryClickHint")),
      statusLabel: statusLabel(brief.status, lang),
      accent: brief.status === "needs_you" ? "terracotta" : brief.status === "delivered" ? "spruce" : "indigo",
      repoChips: delivery ? [{ name: delivery.repoName, hit: true }] : []
    },
    chatPillLabel: `${t("lane.chatPill", { round: brief.round })}${discussions.length > 0 ? ` (${discussions.length})` : ""}`,
    diffPillLabel: isNonGit ? fileCount > 0 ? `${t("lane.artifactsPill")} (${fileCount})` : t("lane.artifactsPill") : fileCount > 0 ? `${t("lane.diffPill")} (${fileCount})` : t("lane.diffPill"),
    activeFlow: brief.status !== "delivered"
  };
}
function readPreferredLang() {
  try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("team-workbench:lang") === "en") {
      return "en";
    }
  } catch {
  }
  return "zh";
}
function normalizeRpcResponse(raw) {
  if (raw && typeof raw === "object" && "ok" in raw) {
    return raw;
  }
  return { ok: true, result: raw };
}
function raceWithAbort(promise, signal) {
  if (signal.aborted) return Promise.reject(Object.assign(new Error("Request cancelled."), { code: "cancelled" }));
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(Object.assign(new Error("Request cancelled."), { code: "cancelled" }));
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (v) => {
        signal.removeEventListener("abort", onAbort);
        resolve(v);
      },
      (err) => {
        signal.removeEventListener("abort", onAbort);
        reject(err);
      }
    );
  });
}
async function readSseStream(body, onEvent) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (; ; ) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buffer.indexOf("\n\n")) >= 0) {
      const block = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      let event = "message";
      const lines = [];
      for (const line of block.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) lines.push(line.slice(5).trimStart());
      }
      if (lines.length > 0) onEvent(event, lines.join("\n"));
    }
  }
}

// src/ui/team/InspectorDrawer.tsx
var import_jsx_runtime2 = __toESM(require_jsx_runtime(), 1);
function InspectorDrawer({
  demand,
  target,
  narrow,
  client,
  detailLoading = false,
  submittedDecision = null,
  onDecisionSubmitted,
  onOpenWorkspace,
  onClose,
  onRefresh
}) {
  const { lang, t } = useI18n();
  const [tab, setTab] = (0, import_react2.useState)(target.tab);
  const [needsDraft, setNeedsDraft] = (0, import_react2.useState)({
    selectedOption: "",
    comment: "",
    conflictVersion: null,
    conflictMessage: null
  });
  const [needsDryRun, setNeedsDryRun] = (0, import_react2.useState)(false);
  const [needsPreviewCmd, setNeedsPreviewCmd] = (0, import_react2.useState)(null);
  const [needsBusy, setNeedsBusy] = (0, import_react2.useState)(false);
  const [selectedFile, setSelectedFile] = (0, import_react2.useState)(null);
  const [diffLoading, setDiffLoading] = (0, import_react2.useState)(false);
  const [diffData, setDiffData] = (0, import_react2.useState)(null);
  const diffAbortRef = (0, import_react2.useRef)(null);
  const [reworkNote, setReworkNote] = (0, import_react2.useState)("");
  const [reworkPreviewCmd, setReworkPreviewCmd] = (0, import_react2.useState)(null);
  const [showReworkBox, setShowReworkBox] = (0, import_react2.useState)(false);
  const [statusBusy, setStatusBusy] = (0, import_react2.useState)(false);
  const [actionNotice, setActionNotice] = (0, import_react2.useState)(null);
  const [consensusOpen, setConsensusOpen] = (0, import_react2.useState)(true);
  const [expandedMsgIds, setExpandedMsgIds] = (0, import_react2.useState)(() => /* @__PURE__ */ new Set());
  const [readerEntry, setReaderEntry] = (0, import_react2.useState)(null);
  const [copiedReader, setCopiedReader] = (0, import_react2.useState)(false);
  (0, import_react2.useEffect)(() => {
    setTab(target.tab);
  }, [target]);
  (0, import_react2.useEffect)(() => {
    diffAbortRef.current?.abort();
    setSelectedFile(null);
    setDiffData(null);
    setActionNotice(null);
    setNeedsPreviewCmd(null);
    setReworkPreviewCmd(null);
    setNeedsDraft({
      selectedOption: "",
      comment: "",
      conflictVersion: null,
      conflictMessage: null
    });
    setShowReworkBox(false);
    setReworkNote("");
    setExpandedMsgIds(/* @__PURE__ */ new Set());
    setReaderEntry(null);
    setCopiedReader(false);
  }, [demand.brief.id]);
  (0, import_react2.useEffect)(() => {
    if (!readerEntry) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setReaderEntry(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [readerEntry]);
  const questionPromptKey = demand.brief.question?.prompt ?? "";
  (0, import_react2.useEffect)(() => {
    setNeedsDraft((prev) => {
      const validLabels = new Set((demand.brief.question?.options ?? []).map((o) => o.label));
      if (prev.selectedOption && validLabels.size > 0 && !validLabels.has(prev.selectedOption)) {
        return { ...prev, selectedOption: "" };
      }
      return prev;
    });
  }, [questionPromptKey, demand.brief.itemVersion]);
  (0, import_react2.useEffect)(() => {
    return () => {
      diffAbortRef.current?.abort();
    };
  }, []);
  const { brief, discussions, consensus, workLedger, delivery, gitSummary } = demand;
  const isWorkspaceSession = brief.source === "orca-workspace";
  const isDirectBotChat = brief.source === "orca-bot" && typeof brief.itemNumber !== "number" && !brief.itemUid;
  const hasUnresolvedNeedsYou = brief.status === "needs_you" || Boolean(brief.question) && brief.status !== "delivered";
  const showWorkspaceNeedsNotice = (isWorkspaceSession || isDirectBotChat) && hasUnresolvedNeedsYou;
  const showItemNeedsForm = !isWorkspaceSession && !isDirectBotChat && hasUnresolvedNeedsYou;
  const hasWorkProgress = brief.status === "developing" || brief.status === "testing" || brief.status === "delivered" || workLedger.length > 0 || Boolean(delivery) || Boolean(gitSummary);
  const hasWorkspaceLink = Boolean(
    brief.worktreeId || brief.workspacePath || delivery?.worktreeId || delivery?.repoPath || gitSummary?.repoPath
  );
  const canShowAcceptRework = !brief.isDemo && brief.source !== "orca-workspace" && brief.source !== "orca-bot" && !hasUnresolvedNeedsYou && hasWorkProgress;
  const phaseLabel = (phase) => {
    switch (phase) {
      case "brief":
        return t("drawer.phaseBrief");
      case "discuss":
        return t("drawer.phaseDiscuss");
      case "challenge":
        return t("drawer.phaseChallenge");
      case "agree":
        return t("drawer.phaseAgree");
      case "decision":
        return t("drawer.phaseDecision");
      case "verify":
        return t("drawer.phaseVerify");
      case "review":
        return t("drawer.phaseReview");
      default:
        return phase;
    }
  };
  const hasRealOptions = Boolean(brief.question?.options && brief.question.options.length > 0);
  const waitingForRealOptions = detailLoading && !hasRealOptions && typeof brief.itemNumber === "number";
  const quickOptions = hasRealOptions ? brief.question.options : waitingForRealOptions ? [] : [
    { label: t("drawer.needsDefaultApprove") },
    { label: t("drawer.needsDefaultRework") }
  ];
  const submitNeedsYou = async (dryRun) => {
    if (!dryRun && submittedDecision) return;
    if (!needsDraft.selectedOption && !needsDraft.comment.trim()) {
      setNeedsDraft((prev) => ({ ...prev, conflictMessage: t("drawer.needsValidation") }));
      return;
    }
    setNeedsBusy(true);
    setActionNotice(null);
    setNeedsPreviewCmd(null);
    if (typeof brief.itemNumber === "number") {
      const submittedVersion = brief.itemVersion ?? 0;
      const submittedSummary = [needsDraft.selectedOption, needsDraft.comment.trim()].filter(Boolean).join(" \xB7 ");
      const payload = {
        itemNumber: brief.itemNumber,
        ...brief.itemUid ? { itemUid: brief.itemUid } : {},
        ...brief.leadBot ? { leadBot: brief.leadBot } : {},
        expectedVersion: submittedVersion,
        dryRun
      };
      if (needsDraft.selectedOption) payload.option = needsDraft.selectedOption;
      if (needsDraft.comment.trim()) payload.comment = needsDraft.comment.trim();
      if (!brief.isDemo) payload.demandId = brief.id;
      const res2 = await client.request("needsYou.respond", payload);
      setNeedsBusy(false);
      if (!res2.ok) {
        setNeedsDraft((prev) => ({ ...prev, conflictMessage: res2.error.message }));
        return;
      }
      if (res2.result.dryRun) {
        setNeedsPreviewCmd(res2.result.commandPreview ?? null);
        return;
      }
      setNeedsDraft((prev) => applyNeedsYouResponse(prev, res2.result));
      if (res2.result.ok) {
        onDecisionSubmitted?.({
          demandId: brief.id,
          version: res2.result.latestVersion ?? submittedVersion,
          submittedAt: Date.now(),
          summary: submittedSummary,
          deliveredToBot: res2.result.deliveredToBot || brief.leadBot
        });
        setActionNotice({ kind: "ok", text: res2.result.message || t("drawer.decisionSubmitted") });
        await onRefresh();
      }
      return;
    }
    const localAction = /调整|打回|reject|adjust|rework/i.test(needsDraft.selectedOption) ? "rework" : "accept";
    const noteText = [needsDraft.selectedOption, needsDraft.comment.trim()].filter(Boolean).join(" \xB7 ");
    if (dryRun) {
      const previewRes = await client.request("demands.updateStatus", {
        demandId: brief.id,
        action: localAction,
        note: noteText,
        dryRun: true
      });
      setNeedsBusy(false);
      if (previewRes.ok && previewRes.result.commandPreview) {
        setNeedsPreviewCmd(previewRes.result.commandPreview);
      } else {
        setNeedsPreviewCmd(["demands.updateStatus", brief.id, localAction, noteText]);
      }
      return;
    }
    const res = await client.request("demands.updateStatus", {
      demandId: brief.id,
      action: localAction,
      note: noteText
    });
    setNeedsBusy(false);
    if (!res.ok) {
      setNeedsDraft((prev) => ({ ...prev, conflictMessage: res.error.message }));
      return;
    }
    setNeedsDraft({ selectedOption: "", comment: "", conflictVersion: null, conflictMessage: null });
    setActionNotice({ kind: "ok", text: t("drawer.decisionRecorded") });
    await onRefresh();
  };
  const loadFileDiff = async (filePath) => {
    const repoPath = delivery?.worktreePath || delivery?.repoPath || gitSummary?.worktreePath || gitSummary?.repoPath;
    if (!repoPath) return;
    diffAbortRef.current?.abort();
    const controller = new AbortController();
    diffAbortRef.current = controller;
    setSelectedFile(filePath);
    setDiffLoading(true);
    setDiffData(null);
    const baseBranch = delivery?.baseBranch || gitSummary?.baseBranch;
    const payload = {
      demandId: brief.id,
      repoPath,
      filePath
    };
    if (baseBranch) payload.baseBranch = baseBranch;
    const res = await client.request("git.readFileDiff", payload, { signal: controller.signal, timeoutMs: 6e3 });
    if (controller.signal.aborted) return;
    setDiffLoading(false);
    if (!res.ok) {
      setDiffData({
        repoPath,
        filePath,
        diff: "",
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        error: res.error.message
      });
      return;
    }
    setDiffData(res.result);
  };
  const handleOpenAttachment = async (absPath) => {
    const res = await client.request("editor.openFile", { path: absPath });
    const fileName = absPath.split(/[\\/]/).pop() || absPath;
    if (!res.ok) {
      setActionNotice({ kind: "warn", text: t("drawer.openFileFailed", { message: res.error.message }) });
    } else if (!res.result.opened) {
      setActionNotice({
        kind: "warn",
        text: t("drawer.openFileUnavailable", { reason: res.result.reason ?? "editor.open unavailable" })
      });
    } else {
      setActionNotice({ kind: "ok", text: t("drawer.openFileOk", { path: fileName }) });
    }
  };
  const handleOpenChat = async (botName, chatId) => {
    const res = await client.request("team.openChat", { botName, chatId });
    if (!res.ok) {
      setActionNotice({ kind: "warn", text: t("drawer.openChatFailed", { reason: res.error.message }) });
    } else if (!res.result.opened) {
      setActionNotice({
        kind: "warn",
        text: t("drawer.openChatFailed", { reason: res.result.reason ?? "openChat unavailable" })
      });
    } else {
      setActionNotice({ kind: "ok", text: t("drawer.openChatOk", { bot: botName }) });
    }
  };
  const handleCopyReader = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedReader(true);
      setTimeout(() => setCopiedReader(false), 1800);
    } catch {
    }
  };
  const toggleExpandMsg = (id) => {
    setExpandedMsgIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const handleOpenInOrca = async (filePath) => {
    const repoRoot = delivery?.worktreePath || delivery?.repoPath || gitSummary?.worktreePath || gitSummary?.repoPath;
    if (!repoRoot) return;
    const fullPath = `${repoRoot.replace(/\/$/, "")}/${filePath.replace(/^\//, "")}`;
    const res = await client.request("editor.openFile", { path: fullPath });
    if (!res.ok) {
      setActionNotice({ kind: "warn", text: t("drawer.openFileFailed", { message: res.error.message }) });
    } else if (!res.result.opened) {
      setActionNotice({
        kind: "warn",
        text: t("drawer.openFileUnavailable", { reason: res.result.reason ?? "editor.open unavailable" })
      });
    } else {
      setActionNotice({ kind: "ok", text: t("drawer.openFileOk", { path: filePath }) });
    }
  };
  const handleStatusAction = async (action, dryRun = false) => {
    if (brief.isDemo) {
      setActionNotice({ kind: "warn", text: t("drawer.demoReadonly") });
      return;
    }
    if (action === "rework" && !reworkNote.trim()) {
      setActionNotice({ kind: "warn", text: t("drawer.reworkReasonRequired") });
      return;
    }
    setStatusBusy(true);
    setActionNotice(null);
    setReworkPreviewCmd(null);
    const payload = {
      demandId: brief.id,
      action
    };
    if (action === "rework" && reworkNote.trim()) payload.note = reworkNote.trim();
    if (dryRun) payload.dryRun = true;
    const res = await client.request("demands.updateStatus", payload);
    setStatusBusy(false);
    if (!res.ok) {
      setActionNotice({ kind: "warn", text: t("drawer.actionFailed", { message: res.error.message }) });
      return;
    }
    if (dryRun) {
      setReworkPreviewCmd(res.result.commandPreview ?? null);
      return;
    }
    if (action === "accept") {
      setShowReworkBox(false);
      setReworkNote("");
      setActionNotice({ kind: "ok", text: t("drawer.acceptedOk") });
      await onRefresh();
      return;
    }
    setShowReworkBox(false);
    setReworkNote("");
    const nextRound = res.result.demand.round;
    if (res.result.dispatchResult?.ok === false) {
      setActionNotice({
        kind: "warn",
        text: t("drawer.reworkOkNoDispatch", {
          round: nextRound,
          message: res.result.dispatchResult.message ?? "unknown error"
        })
      });
    } else {
      setActionNotice({ kind: "ok", text: t("drawer.reworkOkDispatched", { round: nextRound }) });
    }
    await onRefresh();
  };
  const filteredLedger = target.kind === "role" ? workLedger.filter((w) => matchLedgerRole(w.role, { id: target.roleId, name: target.roleName })) : workLedger;
  const visibleLedger = filteredLedger.length > 0 ? filteredLedger : workLedger;
  const isNonGitDelivery = gitSummary ? !gitSummary.isGit : false;
  const workspaceDisplay = humanizeWorkspaceLabel(
    delivery?.repoPath || gitSummary?.repoPath,
    isNonGitDelivery ? null : gitSummary?.branch || delivery?.branch,
    gitSummary?.repoName || delivery?.repoName || ""
  );
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("aside", { className: `tw-drawer ${narrow ? "full" : ""}`, "aria-label": t("drawer.aria"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-drawer-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row", style: { minWidth: 0 }, children: [
        narrow ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "tw-btn tw-btn-sm", onClick: onClose, children: t("drawer.back") }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 700, fontSize: 13.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: brief.title }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row", style: { gap: 5, marginTop: 3 }, children: [
            (() => {
              const badge = demandStatusBadge(brief, lang);
              return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `tw-badge ${badge.accent === "neutral" ? "" : `tw-badge-${badge.accent}`}`, children: badge.label });
            })(),
            brief.source !== "orca-workspace" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "tw-badge", children: [
              "R",
              brief.round
            ] }) : null,
            brief.teamName ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-badge", children: brief.teamName }) : null,
            detailLoading ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-shimmer-pill", children: t("notice.loadingDetail") }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-muted", style: { fontSize: 11 }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { title: formatFullTimestamp(brief.updatedAt), children: formatExactTime(brief.updatedAt) }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row", style: { gap: 6, flexShrink: 0 }, children: [
        hasWorkspaceLink && onOpenWorkspace ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "tw-btn tw-btn-sm", onClick: onOpenWorkspace, children: t("action.openWorkspace") }) : null,
        !narrow ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "tw-btn tw-btn-ghost tw-btn-sm", onClick: onClose, "aria-label": t("drawer.closeAria"), children: "\u2715" }) : null
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-drawer-tabs", role: "tablist", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": tab === "discussion",
          className: `tw-drawer-tab ${tab === "discussion" ? "active" : ""}`,
          onClick: () => setTab("discussion"),
          children: t("drawer.tabDiscussion", { count: discussions.length })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": tab === "ledger",
          className: `tw-drawer-tab ${tab === "ledger" ? "active" : ""}`,
          onClick: () => setTab("ledger"),
          children: t("drawer.tabLedger", { count: workLedger.length })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": tab === "delivery",
          className: `tw-drawer-tab ${tab === "delivery" ? "active" : ""}`,
          onClick: () => setTab("delivery"),
          children: t("drawer.tabDelivery", {
            kind: isNonGitDelivery ? t("drawer.tabDeliveryArtifacts") : t("drawer.tabDeliveryDiff"),
            count: gitSummary?.totalFiles ?? 0
          })
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-drawer-body", children: [
      showWorkspaceNeedsNotice ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "tw-rpg-dialogue", "aria-label": t("status.wsPending"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-rpg-speaker tw-px-font", children: t("rpg.says", { speaker: brief.leadBot || brief.teamName || t("drawer.actorWorker") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-rpg-body", children: t("drawer.wsNeedsHint") }),
        hasWorkspaceLink && onOpenWorkspace ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-rpg-opts", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: "tw-btn tw-btn-primary tw-btn-sm",
            onClick: onOpenWorkspace,
            children: t("action.jumpWorkspaceHandle")
          }
        ) }) : null
      ] }) : null,
      showItemNeedsForm ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "tw-rpg-dialogue", "aria-label": t("drawer.needsTitle"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row-between", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-rpg-speaker tw-px-font", children: t("rpg.says", { speaker: brief.leadBot || brief.teamName || t("drawer.actorLead") }) }),
          !submittedDecision ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "tw-rpg-preview-toggle", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "input",
              {
                type: "checkbox",
                checked: needsDryRun,
                onChange: (e) => setNeedsDryRun(e.target.checked)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("drawer.previewMode") })
          ] }) : null
        ] }),
        submittedDecision ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-rpg-synced", role: "status", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-rpg-synced-title", children: submittedDecision.deliveredToBot ? t("drawer.decisionSyncing", { bot: submittedDecision.deliveredToBot }) : t("drawer.decisionSyncingDefault") }),
          submittedDecision.summary ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-rpg-synced-choice", children: t("drawer.decisionSyncingChoice", { summary: submittedDecision.summary }) }) : null
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-rpg-body", children: brief.question?.prompt ? humanizeText(brief.question.prompt) : waitingForRealOptions ? t("drawer.loadingOptions") : t("drawer.needsWaitingHint") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-rpg-opts", children: quickOptions.map((opt, idx) => {
            const active = needsDraft.selectedOption === opt.label;
            const isRecommended = hasRealOptions && brief.question?.recommended === idx;
            const displayLabel = hasRealOptions ? opt.label : idx === 0 ? t("rpg.approveBtn") : t("rpg.reworkBtn");
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "button",
              {
                type: "button",
                title: opt.detail || opt.label,
                className: `tw-rpg-opt-btn ${active ? "selected" : ""}`,
                onClick: () => setNeedsDraft((prev) => ({ ...prev, selectedOption: active ? "" : opt.label })),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                    active ? "\u2713 " : "",
                    displayLabel
                  ] }),
                  isRecommended ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-rpg-rec tw-px-font", children: t("drawer.recommendedTag") }) : null
                ]
              },
              opt.label
            );
          }) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "textarea",
            {
              className: "tw-textarea tw-rpg-textarea",
              style: { minHeight: 50 },
              placeholder: t("drawer.needsPlaceholder"),
              value: needsDraft.comment,
              onChange: (e) => setNeedsDraft((prev) => ({ ...prev, comment: e.target.value }))
            }
          ),
          needsPreviewCmd ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-code tw-rpg-code", children: t("drawer.previewCmd", { cmd: needsPreviewCmd.join(" ") }) }) : null,
          needsDraft.conflictMessage ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-conflict-box", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: needsDraft.conflictMessage }),
            needsDraft.conflictVersion !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-row", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "button",
                className: "tw-btn tw-btn-sm",
                onClick: async () => {
                  await onRefresh();
                  setNeedsDraft((prev) => ({ ...prev, conflictVersion: null, conflictMessage: null }));
                },
                children: t("drawer.refreshDraftBtn", { version: needsDraft.conflictVersion })
              }
            ) }) : null
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row-between", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-rpg-hint", children: t("drawer.optimisticLockHint") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "button",
                className: "tw-btn tw-btn-primary tw-btn-sm",
                disabled: needsBusy,
                onClick: () => void submitNeedsYou(needsDryRun),
                children: needsBusy ? t("drawer.submitting") : needsDryRun ? t("drawer.previewBtn") : t("drawer.submitDecisionBtn")
              }
            )
          ] })
        ] })
      ] }) : null,
      actionNotice ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "div",
        {
          className: actionNotice.kind === "ok" ? "tw-consensus-card" : "tw-conflict-box",
          style: { padding: "7px 10px" },
          role: "status",
          children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 12 }, children: actionNotice.text })
        }
      ) : null,
      tab === "discussion" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        consensus ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "tw-consensus-card tw-consensus-pinned", "aria-label": t("drawer.consensusTitle"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "button",
            {
              type: "button",
              className: "tw-consensus-toggle",
              "aria-expanded": consensusOpen,
              onClick: () => setConsensusOpen((v) => !v),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-consensus-title", children: t("drawer.consensusTitle") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-px-font", style: { fontSize: 9 }, children: consensusOpen ? "\u25BC" : "\u25B6" })
              ]
            }
          ),
          consensusOpen ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-chip-row", children: consensus.targetRepos.map((repo) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-repo-chip", children: repo }, repo)) }),
            consensus.tasks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-muted", style: { fontWeight: 600 }, children: t("drawer.consensusTasks") }),
              consensus.tasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row-between", style: { fontSize: 12 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
                    "[",
                    humanizeActorLabel(task.ownerRole, null, lang),
                    "]"
                  ] }),
                  " ",
                  humanizeText(task.title)
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-badge", children: task.status })
              ] }, task.id))
            ] }) : null,
            consensus.acceptanceCriteria.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 3 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-muted", style: { fontWeight: 600 }, children: t("drawer.consensusCriteria") }),
              consensus.acceptanceCriteria.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12 }, children: [
                "\u2022 ",
                c
              ] }, idx))
            ] }) : null
          ] }) : null
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("section", { className: "tw-im-stream", "aria-label": t("drawer.tabDiscussion", { count: discussions.length }), children: discussions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-empty", children: t("drawer.emptyDiscussion") }) : discussions.map((entry) => {
          const isOwner = isOwnerChatMessage(entry);
          const speaker = humanizeActorLabel(entry.role, entry.author, lang);
          const roleColor = isOwner ? "owner" : resolveRoleColorToken(speaker, entry.role);
          const avatarTag = deriveChatAvatarTag(speaker, isOwner, lang);
          const displayContent = entry.content.trim();
          const isLong = displayContent.length > 260 || displayContent.split("\n").length > 5;
          const isExpanded = expandedMsgIds.has(entry.id);
          const attachments = entry.attachments ?? [];
          const targetBot = entry.botName || (brief.source !== "orca-workspace" ? brief.leadBot : "");
          const canOpenChat = Boolean(entry.chatId && targetBot);
          return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "div",
            {
              className: `tw-im-row ${isOwner ? "is-owner" : "is-role"} role-${roleColor}`,
              children: [
                !isOwner ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: `tw-im-avatar tw-px-font role-${roleColor}`, "aria-hidden": "true", children: avatarTag }) : null,
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-im-col", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-im-meta", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `tw-im-speaker role-${roleColor}`, children: speaker }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-badge tw-im-phase", children: phaseLabel(entry.phase) }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-im-time", title: formatFullTimestamp(entry.ts), children: formatExactTime(entry.ts) }),
                    canOpenChat ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "tw-im-link-btn",
                        onClick: () => void handleOpenChat(targetBot, entry.chatId),
                        children: t("drawer.openChatBtn")
                      }
                    ) : null
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `tw-im-bubble ${isOwner ? "owner" : `role-${roleColor}`}`, children: [
                    displayContent ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: `tw-im-body ${isLong && !isExpanded ? "clamped" : ""}`, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RichMarkdown, { content: displayContent }) }) : null,
                    attachments.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-attach-row", children: attachments.map((attPath) => {
                      const fileName = attPath.split(/[\\/]/).pop() || attPath;
                      return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                        "button",
                        {
                          type: "button",
                          className: "tw-attach-chip",
                          title: `${t("drawer.openDocTitle")}: ${attPath}`,
                          onClick: () => void handleOpenAttachment(attPath),
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u{1F4C4}" }),
                            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                              fileName,
                              " \u2197"
                            ] })
                          ]
                        },
                        attPath
                      );
                    }) }) : null,
                    isLong || attachments.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-im-actions", children: [
                      isLong ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "button",
                        {
                          type: "button",
                          className: "tw-im-link-btn",
                          onClick: () => toggleExpandMsg(entry.id),
                          children: isExpanded ? t("drawer.collapseMsg") : t("drawer.expandMsg")
                        }
                      ) : null,
                      displayContent ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "button",
                        {
                          type: "button",
                          className: "tw-im-link-btn",
                          onClick: () => {
                            setCopiedReader(false);
                            setReaderEntry(entry);
                          },
                          children: t("drawer.readFullBtn")
                        }
                      ) : null
                    ] }) : null
                  ] })
                ] }),
                isOwner ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-im-avatar tw-px-font role-owner", "aria-hidden": "true", children: avatarTag }) : null
              ]
            },
            entry.id
          );
        }) })
      ] }) : null,
      tab === "ledger" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("section", { style: { display: "flex", flexDirection: "column", gap: 8 }, "aria-label": t("drawer.tabLedger", { count: visibleLedger.length }), children: visibleLedger.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-empty", children: t("drawer.emptyLedger") }) : visibleLedger.map((item) => {
        const actor = humanizeActorLabel(item.role, null, lang);
        const cleanTag = item.tag && !isInternalRawId(item.tag) ? item.tag : null;
        const cleanSummary = humanizeText(item.summary) || item.step;
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-ledger-item", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row-between", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row", style: { gap: 5 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-badge tw-badge-indigo", children: actor }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 12.5 }, children: humanizeText(item.step) || item.step }),
              cleanTag ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-badge", children: cleanTag }) : null
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row", style: { gap: 5 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-muted", style: { fontSize: 11 }, title: formatFullTimestamp(item.ts), children: formatExactTime(item.ts) }),
              typeof item.exitCode === "number" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `tw-badge ${item.exitCode === 0 ? "tw-badge-spruce" : "tw-badge-terracotta"}`, children: item.exitCode === 0 ? t("drawer.statusPass") : t("drawer.statusFail") }) : null
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5 }, children: cleanSummary })
        ] }, item.id);
      }) }) : null,
      tab === "delivery" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("section", { style: { display: "flex", flexDirection: "column", gap: 10 }, "aria-label": t("drawer.tabDelivery", { kind: "", count: gitSummary?.totalFiles ?? 0 }), children: delivery || gitSummary ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-chip-row", children: [
          workspaceDisplay ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-repo-chip hit", children: workspaceDisplay }) : null,
          gitSummary ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-badge tw-badge-indigo", children: t("drawer.impactFiles", { count: gitSummary.totalFiles }) }) : null,
          gitSummary && !isNonGitDelivery ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "tw-badge tw-badge-spruce", children: [
            "+",
            gitSummary.totalAdditions,
            " / -",
            gitSummary.totalDeletions
          ] }) : null,
          delivery?.testPassed === true || gitSummary?.testPassed === true ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "tw-badge tw-badge-spruce", children: [
            "\u2713 ",
            t("drawer.impactTestPass")
          ] }) : delivery?.testPassed === false || gitSummary?.testPassed === false ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "tw-badge tw-badge-terracotta", children: [
            "\u2715 ",
            t("drawer.impactTestFail")
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-meta-grid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-meta-cell", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-meta-label", children: isNonGitDelivery ? t("drawer.metaWorkDir") : t("drawer.metaRepo") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-meta-val", children: gitSummary?.repoName || delivery?.repoName })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-meta-cell", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-meta-label", children: isNonGitDelivery ? t("drawer.metaDirType") : t("drawer.metaBranch") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-meta-val", children: isNonGitDelivery ? t("drawer.metaNonGitDir") : gitSummary?.branch || delivery?.branch || "-" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-meta-cell", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-meta-label", children: t("drawer.metaCommit") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-meta-val", title: gitSummary?.commitSubject, children: gitSummary?.commitSubject ? gitSummary.commitSubject : isNonGitDelivery ? t("drawer.metaNonGitDir") : "-" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-meta-cell", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-meta-label", children: t("drawer.metaTest") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-meta-val", children: delivery?.testPassed === true || gitSummary?.testPassed === true ? `\u2713 ${delivery?.testSummary || gitSummary?.testSummary || t("drawer.testPassed")}` : delivery?.testPassed === false || gitSummary?.testPassed === false ? `\u2715 ${delivery?.testSummary || gitSummary?.testSummary || t("drawer.testFailed")}` : delivery?.testSummary || t("drawer.testUnreported") })
          ] })
        ] }),
        gitSummary?.error ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-conflict-box", children: gitSummary.error }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row-between", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 12 }, children: isNonGitDelivery ? t("drawer.recentArtifacts", { count: gitSummary?.totalFiles ?? 0 }) : t("drawer.changedFiles", { count: gitSummary?.totalFiles ?? 0 }) }),
            gitSummary && !isNonGitDelivery ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "tw-muted", style: { fontFamily: "var(--tw-font-mono)" }, children: [
              "+",
              gitSummary.totalAdditions,
              " / -",
              gitSummary.totalDeletions
            ] }) : null
          ] }),
          gitSummary && gitSummary.files.length > 0 ? gitSummary.files.map((file) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "button",
            {
              type: "button",
              className: `tw-file-row ${selectedFile === file.path ? "selected" : ""}`,
              onClick: () => void loadFileDiff(file.path),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-badge", children: file.status }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-file-path", title: file.path, children: file.path }),
                !isNonGitDelivery ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { fontFamily: "var(--tw-font-mono)", fontSize: 11, whiteSpace: "nowrap" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { color: "var(--tw-spruce)" }, children: [
                    "+",
                    file.additions
                  ] }),
                  " ",
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { color: "var(--tw-terracotta)" }, children: [
                    "-",
                    file.deletions
                  ] })
                ] }) : null
              ]
            },
            file.path
          )) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-muted", children: t("drawer.cleanWorkspace") })
        ] }),
        selectedFile ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-diff-box", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-diff-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: selectedFile }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "button",
                className: "tw-btn tw-btn-sm",
                onClick: () => void handleOpenInOrca(selectedFile),
                children: t("action.openInOrca")
              }
            )
          ] }),
          diffLoading ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-empty", style: { padding: 16 }, children: t("drawer.loadingDiff") }) : diffData?.error ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { padding: 10 }, className: "tw-muted", children: diffData.error }) : diffData?.isBinary || diffData?.binary ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { padding: 10 }, className: "tw-muted", children: t("drawer.binaryFile") }) : diffData ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            diffData.truncated ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-notice", style: { fontSize: 11.5 }, children: t("drawer.diffTruncated") }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("pre", { className: "tw-diff-pre", children: diffData.diff.split("\n").map((line, idx) => {
              const cls = line.startsWith("+") && !line.startsWith("+++") ? "add" : line.startsWith("-") && !line.startsWith("---") ? "del" : line.startsWith("@@") ? "hunk" : "";
              return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: `tw-diff-line ${cls}`, children: line || " " }, idx);
            }) })
          ] }) : null
        ] }) : null
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-empty", children: t("drawer.noDelivery") }) }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("details", { className: "tw-tech-details", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("summary", { children: t("drawer.techDetails") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-tech-grid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-tech-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("drawer.techDemandId") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: brief.id })
          ] }),
          typeof brief.itemNumber === "number" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-tech-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("drawer.techItem") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("code", { children: [
              "#",
              brief.itemNumber,
              typeof brief.itemVersion === "number" ? ` (v${brief.itemVersion})` : ""
            ] })
          ] }) : null,
          brief.dispatchIds && brief.dispatchIds.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-tech-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("drawer.techDispatches") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: brief.dispatchIds.join(", ") })
          ] }) : null,
          delivery?.repoPath || gitSummary?.repoPath ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-tech-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("drawer.techRepoPath") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: delivery?.repoPath || gitSummary?.repoPath })
          ] }) : null,
          delivery?.worktreePath || gitSummary?.worktreePath ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-tech-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("drawer.techWorktree") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: delivery?.worktreePath || gitSummary?.worktreePath })
          ] }) : null,
          gitSummary?.headSha ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-tech-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("drawer.techCommit") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: gitSummary.headSha })
          ] }) : null
        ] })
      ] })
    ] }),
    canShowAcceptRework ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-drawer-footer", children: showReworkBox ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 7 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "textarea",
        {
          className: "tw-textarea",
          style: { minHeight: 58 },
          placeholder: t("drawer.reworkPlaceholder"),
          value: reworkNote,
          onChange: (e) => {
            setReworkNote(e.target.value);
            setReworkPreviewCmd(null);
          }
        }
      ),
      reworkPreviewCmd ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-code", children: t("drawer.previewCmd", { cmd: reworkPreviewCmd.join(" ") }) }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row-between", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: "tw-btn tw-btn-sm",
            onClick: () => {
              setShowReworkBox(false);
              setReworkPreviewCmd(null);
            },
            children: t("action.cancel")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row", style: { gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "tw-btn tw-btn-sm",
              disabled: statusBusy || !reworkNote.trim(),
              onClick: () => void handleStatusAction("rework", true),
              children: t("drawer.reworkPreviewBtn")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "tw-btn tw-btn-warn tw-btn-sm",
              disabled: statusBusy || !reworkNote.trim(),
              onClick: () => void handleStatusAction("rework", false),
              children: statusBusy ? t("drawer.submitting") : t("drawer.reworkConfirmBtn", { round: brief.round + 1 })
            }
          )
        ] })
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row-between", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: "tw-btn",
            disabled: statusBusy,
            onClick: () => setShowReworkBox(true),
            children: t("drawer.reworkBtn")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: "tw-btn tw-btn-primary",
            disabled: statusBusy || brief.status === "delivered",
            title: t("drawer.acceptNoGitHint"),
            onClick: () => void handleStatusAction("accept"),
            children: brief.status === "delivered" ? t("drawer.acceptedBtn") : statusBusy ? t("drawer.processing") : t("drawer.acceptBtn")
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-muted", style: { fontSize: 11 }, children: t("drawer.acceptNoGitHint") })
    ] }) }) : null,
    readerEntry ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "div",
      {
        className: "tw-md-modal-backdrop",
        role: "dialog",
        "aria-modal": "true",
        onClick: () => setReaderEntry(null),
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-md-modal", onClick: (e) => e.stopPropagation(), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-md-modal-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row", style: { gap: 8, flexWrap: "wrap" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 13 }, children: humanizeActorLabel(readerEntry.role, readerEntry.author, lang) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-badge", children: phaseLabel(readerEntry.phase) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tw-muted tw-mono", style: { fontSize: 11 }, children: formatFullTimestamp(readerEntry.ts) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-row", style: { gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "button",
                {
                  type: "button",
                  className: "tw-btn tw-btn-sm",
                  onClick: () => void handleCopyReader(readerEntry.content),
                  children: copiedReader ? t("drawer.copiedMarkdown") : t("drawer.copyMarkdownBtn")
                }
              ),
              readerEntry.chatId && (readerEntry.botName || brief.leadBot) ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "button",
                {
                  type: "button",
                  className: "tw-btn tw-btn-sm",
                  onClick: () => void handleOpenChat(readerEntry.botName || brief.leadBot, readerEntry.chatId),
                  children: t("drawer.openChatBtn")
                }
              ) : null,
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "button",
                {
                  type: "button",
                  className: "tw-btn tw-btn-ghost tw-btn-sm",
                  onClick: () => setReaderEntry(null),
                  children: "\u2715"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tw-md-modal-body", children: [
            readerEntry.attachments && readerEntry.attachments.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tw-attach-row", style: { marginTop: 0, marginBottom: 12 }, children: readerEntry.attachments.map((attPath) => {
              const fileName = attPath.split(/[\\/]/).pop() || attPath;
              return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                "button",
                {
                  type: "button",
                  className: "tw-attach-chip",
                  title: attPath,
                  onClick: () => void handleOpenAttachment(attPath),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u{1F4C4}" }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                      fileName,
                      " \u2197"
                    ] })
                  ]
                },
                attPath
              );
            }) }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RichMarkdown, { content: readerEntry.content })
          ] })
        ] })
      }
    ) : null
  ] });
}

// src/ui/team/PixelSelect.tsx
var import_react3 = __toESM(require_react(), 1);
var import_jsx_runtime3 = __toESM(require_jsx_runtime(), 1);
function PixelSelect({
  value,
  onChange,
  options,
  groups,
  ariaLabel,
  className = "",
  placeholder = ""
}) {
  const [open, setOpen] = (0, import_react3.useState)(false);
  const [highlightIdx, setHighlightIdx] = (0, import_react3.useState)(0);
  const rootRef = (0, import_react3.useRef)(null);
  const listboxId = (0, import_react3.useId)();
  const flatItems = (0, import_react3.useMemo)(() => {
    const out = [];
    for (const opt of options ?? []) {
      out.push({ value: opt.value, label: opt.label });
    }
    for (const grp of groups ?? []) {
      for (const opt of grp.options) {
        out.push({ value: opt.value, label: opt.label, groupLabel: grp.label });
      }
    }
    return out;
  }, [options, groups]);
  const selectedItem = flatItems.find((item) => item.value === value);
  const selectedIdx = flatItems.findIndex((item) => item.value === value);
  (0, import_react3.useEffect)(() => {
    if (!open) return;
    setHighlightIdx(selectedIdx >= 0 ? selectedIdx : 0);
  }, [open, selectedIdx]);
  (0, import_react3.useEffect)(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);
  const commit = (nextVal) => {
    onChange(nextVal);
    setOpen(false);
  };
  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (flatItems.length > 0) {
        setHighlightIdx((i) => (i + 1) % flatItems.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (flatItems.length > 0) {
        setHighlightIdx((i) => (i - 1 + flatItems.length) % flatItems.length);
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (flatItems[highlightIdx]) {
        commit(flatItems[highlightIdx].value);
      }
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    }
  };
  let runningIdx = 0;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { ref: rootRef, className: `tw-px-select ${open ? "open" : ""} ${className}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "button",
      {
        type: "button",
        role: "combobox",
        "aria-label": ariaLabel,
        "aria-expanded": open,
        "aria-haspopup": "listbox",
        "aria-controls": listboxId,
        className: "tw-px-select-trigger",
        title: selectedItem?.label || placeholder,
        onClick: () => setOpen((v) => !v),
        onKeyDown: handleKeyDown,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "tw-px-select-value", children: selectedItem?.label || placeholder }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "tw-px-select-arrow tw-px-font", "aria-hidden": "true", children: open ? "\u25B2" : "\u25BC" })
        ]
      }
    ),
    open ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { id: listboxId, role: "listbox", "aria-label": ariaLabel, className: "tw-px-select-menu", children: [
      (options ?? []).map((opt) => {
        const idx = runningIdx++;
        const isSelected = opt.value === value;
        const isActive = idx === highlightIdx;
        return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          "button",
          {
            type: "button",
            role: "option",
            "aria-selected": isSelected,
            className: `tw-px-select-opt ${isSelected ? "selected" : ""} ${isActive ? "highlighted" : ""}`,
            onMouseEnter: () => setHighlightIdx(idx),
            onClick: () => commit(opt.value),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "tw-px-select-mark", "aria-hidden": "true", children: isSelected ? "\u25B6" : "" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "tw-px-select-opt-lbl", children: opt.label })
            ]
          },
          opt.value
        );
      }),
      (groups ?? []).map(
        (grp) => grp.options.length === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "tw-px-select-group", role: "group", "aria-label": grp.label, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tw-px-select-group-lbl tw-px-font", children: grp.label }),
          grp.options.map((opt) => {
            const idx = runningIdx++;
            const isSelected = opt.value === value;
            const isActive = idx === highlightIdx;
            return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                type: "button",
                role: "option",
                "aria-selected": isSelected,
                className: `tw-px-select-opt ${isSelected ? "selected" : ""} ${isActive ? "highlighted" : ""}`,
                onMouseEnter: () => setHighlightIdx(idx),
                onClick: () => commit(opt.value),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "tw-px-select-mark", "aria-hidden": "true", children: isSelected ? "\u25B6" : "" }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "tw-px-select-opt-lbl", children: opt.label })
                ]
              },
              opt.value
            );
          })
        ] }, grp.label)
      )
    ] }) : null
  ] });
}

// src/ui/team/SpotlightCard.tsx
var import_jsx_runtime4 = __toESM(require_jsx_runtime(), 1);
function SpotlightCard({
  children,
  className = "",
  starBorder = false,
  starTone = "aurora",
  ...rest
}) {
  const classes = [
    "tw-px-box",
    starBorder ? starTone === "attention" ? "tw-px-emphasis-gold" : "tw-px-emphasis-blue" : "",
    className
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { ...rest, className: classes, children });
}

// src/ui/team/SwimlaneGraph.tsx
var import_react4 = __toESM(require_react(), 1);
var import_jsx_runtime5 = __toESM(require_jsx_runtime(), 1);
var PAD_X = 16;
var HEADER_H = 38;
var CARD_H = 108;
var ROW_GAP = 16;
var ROW_PITCH = CARD_H + ROW_GAP;
var BOTTOM_PAD = 20;
var COL_GAP = 80;
var COL_W_4 = 196;
var COL_W_3 = 208;
var MIN_STAGE_H_4 = 340;
var MIN_STAGE_H_3 = 260;
var PILL_CLEARANCE = 4;
function makeEdge(id, src, dst, dur, inactive = false) {
  const x1 = src.x + src.w;
  const y1 = src.y + src.h / 2;
  const x2 = dst.x;
  const y2 = dst.y + dst.h / 2;
  const dx = (x2 - x1) * 0.5;
  const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
  return { id, sourceId: src.id, targetId: dst.id, x1, y1, x2, y2, d, dur, ...inactive ? { inactive: true } : {} };
}
function computeSwimlaneLayout(model, status = "discussing") {
  const isNeedsYou = status === "needs_you";
  const isWorking = status === "developing" || status === "testing";
  const chatTarget = { kind: "edge-chat", tab: "discussion" };
  const diffTarget = { kind: "edge-diff", tab: "delivery" };
  const pillMaxWidth = COL_GAP - PILL_CLEARANCE * 2;
  if (model.isWorkspaceSession) {
    const colCount2 = 3;
    const colW2 = COL_W_3;
    const columns2 = Array.from({ length: colCount2 }, (_, index) => ({
      index,
      num: `0${index + 1}`,
      x: PAD_X + index * (colW2 + COL_GAP),
      w: colW2
    }));
    const stageWidth2 = PAD_X * 2 + colCount2 * colW2 + (colCount2 - 1) * COL_GAP;
    const stageHeight2 = MIN_STAGE_H_3;
    const contentH2 = stageHeight2 - HEADER_H - BOTTOM_PAD;
    const singleY2 = HEADER_H + Math.round((contentH2 - CARD_H) / 2);
    const centerY2 = singleY2 + CARD_H / 2;
    const briefPlacement2 = {
      id: model.briefNode.id,
      columnIndex: 0,
      x: columns2[0].x,
      y: singleY2,
      w: colW2,
      h: CARD_H,
      node: model.briefNode,
      starBorder: isNeedsYou,
      starTone: "attention"
    };
    const wsAgentNode = model.roleNodes[0] ?? null;
    const agentPlacement2 = wsAgentNode ? {
      id: wsAgentNode.id,
      columnIndex: 1,
      roleIndex: 0,
      x: columns2[1].x,
      y: singleY2,
      w: colW2,
      h: CARD_H,
      node: wsAgentNode,
      starBorder: isWorking,
      starTone: "aurora"
    } : null;
    const deliveryPlacement2 = {
      id: model.deliveryNode.id,
      columnIndex: 2,
      x: columns2[2].x,
      y: singleY2,
      w: colW2,
      h: CARD_H,
      node: model.deliveryNode,
      starBorder: isNeedsYou,
      starTone: "attention"
    };
    const nodes2 = [briefPlacement2, ...agentPlacement2 ? [agentPlacement2] : [], deliveryPlacement2];
    const edges2 = agentPlacement2 ? [
      makeEdge("ws-e1", briefPlacement2, agentPlacement2, "2.4s"),
      makeEdge("ws-e2", agentPlacement2, deliveryPlacement2, "2.6s")
    ] : [makeEdge("ws-e-direct", briefPlacement2, deliveryPlacement2, "2.4s")];
    const pills2 = [
      {
        id: "ws-pill-chat",
        kind: "chat",
        label: model.chatPillLabel,
        target: chatTarget,
        x: (columns2[0].x + colW2 + columns2[1].x) / 2,
        y: centerY2,
        maxWidth: pillMaxWidth
      },
      {
        id: "ws-pill-diff",
        kind: "diff",
        label: model.diffPillLabel,
        target: diffTarget,
        x: (columns2[1].x + colW2 + columns2[2].x) / 2,
        y: centerY2,
        maxWidth: pillMaxWidth
      }
    ];
    return {
      mode: "workspace-3col",
      stageWidth: stageWidth2,
      stageHeight: stageHeight2,
      headerHeight: HEADER_H,
      cardHeight: CARD_H,
      columns: columns2,
      nodes: nodes2,
      edges: edges2,
      pills: pills2
    };
  }
  const colCount = 4;
  const colW = COL_W_4;
  const columns = Array.from({ length: colCount }, (_, index) => ({
    index,
    num: `0${index + 1}`,
    x: PAD_X + index * (colW + COL_GAP),
    w: colW
  }));
  const stageWidth = PAD_X * 2 + colCount * colW + (colCount - 1) * COL_GAP;
  const roleCount = Math.max(model.roleNodes.length, 1);
  const stageHeight = Math.max(MIN_STAGE_H_4, HEADER_H + roleCount * ROW_PITCH + BOTTOM_PAD);
  const contentH = stageHeight - HEADER_H - BOTTOM_PAD;
  const singleY = HEADER_H + Math.round((contentH - CARD_H) / 2);
  const centerY = singleY + CARD_H / 2;
  const roleStackH = roleCount * CARD_H + (roleCount - 1) * ROW_GAP;
  const roleStartY = HEADER_H + Math.round((contentH - roleStackH) / 2);
  const briefPlacement = {
    id: model.briefNode.id,
    columnIndex: 0,
    x: columns[0].x,
    y: singleY,
    w: colW,
    h: CARD_H,
    node: model.briefNode,
    starBorder: isNeedsYou,
    starTone: "attention"
  };
  const rolePlacements = model.roleNodes.map((roleNode, idx) => ({
    id: roleNode.id,
    columnIndex: 1,
    roleIndex: idx,
    x: columns[1].x,
    y: roleStartY + idx * ROW_PITCH,
    w: colW,
    h: CARD_H,
    node: roleNode,
    starBorder: isWorking,
    starTone: "aurora"
  }));
  const agentPlacement = {
    id: model.agentNode.id,
    columnIndex: 2,
    x: columns[2].x,
    y: singleY,
    w: colW,
    h: CARD_H,
    node: model.agentNode,
    starBorder: false,
    starTone: "aurora"
  };
  const deliveryPlacement = {
    id: model.deliveryNode.id,
    columnIndex: 3,
    x: columns[3].x,
    y: singleY,
    w: colW,
    h: CARD_H,
    node: model.deliveryNode,
    starBorder: isNeedsYou,
    starTone: "attention"
  };
  const nodes = [briefPlacement, ...rolePlacements, agentPlacement, deliveryPlacement];
  const edges = [];
  const anyActiveRole = rolePlacements.some((rp) => rp.node.accent !== "neutral");
  if (rolePlacements.length > 0) {
    rolePlacements.forEach((rolePlacement, idx) => {
      const durIn = `${(2.4 + idx % 3 * 0.35).toFixed(2)}s`;
      const durOut = `${(2.6 + idx % 3 * 0.35).toFixed(2)}s`;
      const isInactiveRole = anyActiveRole && rolePlacement.node.accent === "neutral";
      edges.push(makeEdge(`e-brief-role-${idx}`, briefPlacement, rolePlacement, durIn, isInactiveRole));
      edges.push(makeEdge(`e-role-agent-${idx}`, rolePlacement, agentPlacement, durOut, isInactiveRole));
    });
  } else {
    edges.push(makeEdge("e-brief-agent-direct", briefPlacement, agentPlacement, "2.4s"));
  }
  edges.push(makeEdge("e-agent-delivery", agentPlacement, deliveryPlacement, "2.2s"));
  const pills = [
    {
      id: "pill-chat",
      kind: "chat",
      label: model.chatPillLabel,
      target: chatTarget,
      x: (columns[0].x + colW + columns[1].x) / 2,
      y: centerY,
      maxWidth: pillMaxWidth
    },
    {
      id: "pill-diff",
      kind: "diff",
      label: model.diffPillLabel,
      target: diffTarget,
      x: (columns[2].x + colW + columns[3].x) / 2,
      y: centerY,
      maxWidth: pillMaxWidth
    }
  ];
  return {
    mode: "team-4col",
    stageWidth,
    stageHeight,
    headerHeight: HEADER_H,
    cardHeight: CARD_H,
    columns,
    nodes,
    edges,
    pills
  };
}
function isTargetSelected(current, candidate) {
  if (!current || current.kind !== candidate.kind) return false;
  if (current.kind === "role" && candidate.kind === "role") return current.roleId === candidate.roleId;
  return true;
}
function accentBadgeClass(accent) {
  if (accent === "terracotta") return "tw-badge tw-badge-terracotta";
  if (accent === "spruce") return "tw-badge tw-badge-spruce";
  if (accent === "indigo") return "tw-badge tw-badge-indigo";
  return "tw-badge";
}
function miniBarSegments(accent) {
  if (accent === "spruce") return { filled: 4, tone: "hp" };
  if (accent === "indigo") return { filled: 3, tone: "blue" };
  if (accent === "terracotta") return { filled: 2, tone: "gold" };
  return { filled: 1, tone: "idle" };
}
function computeSwimlaneScale(zoomMode, viewportWidth, stageWidth) {
  if (zoomMode === "75") return 0.75;
  if (zoomMode === "100") return 1;
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0 || stageWidth <= 0) return 1;
  const available = Math.max(240, viewportWidth - 32);
  return Math.max(0.55, Math.min(1, Number((available / stageWidth).toFixed(3))));
}
function compactEdgePillLabel(kind, demand, model, lang) {
  if (kind === "chat") {
    if (model.isWorkspaceSession) {
      const count = demand.discussions.length;
      return count > 0 ? lang === "zh" ? `${count} \u6761` : `${count}` : lang === "zh" ? "\u4F1A\u8BDD" : "Chat";
    }
    const r = demand.brief.round || 1;
    const c = demand.discussions.length;
    return c > 0 ? `R${r}\xB7${c}` : `R${r}`;
  }
  const isNonGit = demand.gitSummary ? !demand.gitSummary.isGit : false;
  const fileCount = isNonGit ? demand.gitSummary?.recentFiles?.length ?? demand.gitSummary?.totalFiles ?? 0 : demand.gitSummary?.totalFiles ?? 0;
  if (isNonGit) {
    return fileCount > 0 ? lang === "zh" ? `\u4EA7\u51FA ${fileCount}` : `Out ${fileCount}` : lang === "zh" ? "\u4EA7\u51FA" : "Out";
  }
  return fileCount > 0 ? `Diff ${fileCount}` : "Diff";
}
function SwimlaneGraph({ demand, config, selectedTarget, onSelectTarget }) {
  const { lang, t } = useI18n();
  const model = buildSwimlaneModel(demand, config, lang);
  const layout = computeSwimlaneLayout(model, demand.brief.status);
  const viewportRef = (0, import_react4.useRef)(null);
  const slotRefs = (0, import_react4.useRef)({});
  const [zoomMode, setZoomMode] = (0, import_react4.useState)("100");
  const [viewportWidth, setViewportWidth] = (0, import_react4.useState)(0);
  const [hasRightOverflow, setHasRightOverflow] = (0, import_react4.useState)(false);
  const scale = computeSwimlaneScale(zoomMode, viewportWidth, layout.stageWidth);
  const scaledW = Math.round(layout.stageWidth * scale);
  const scaledH = Math.round(layout.stageHeight * scale);
  (0, import_react4.useEffect)(() => {
    const el = viewportRef.current;
    if (!el) return;
    const sync = () => {
      setViewportWidth(el.clientWidth);
      setHasRightOverflow(el.scrollWidth > el.clientWidth + 6 && el.scrollLeft + el.clientWidth < el.scrollWidth - 6);
    };
    sync();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    el.addEventListener("scroll", sync, { passive: true });
    return () => {
      ro?.disconnect();
      el.removeEventListener("scroll", sync);
    };
  }, [scaledW, scaledH, layout.stageWidth]);
  (0, import_react4.useEffect)(() => {
    if (!selectedTarget) return;
    const matched = layout.nodes.find((n) => isTargetSelected(selectedTarget, n.node.target));
    const slotEl = matched ? slotRefs.current[matched.id] : null;
    if (slotEl && typeof slotEl.scrollIntoView === "function") {
      slotEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [selectedTarget, layout.nodes]);
  const edgeTone = demand.brief.status === "needs_you" ? "gold" : demand.brief.status === "delivered" ? model.isWorkspaceSession ? "idle" : "hp" : "blue";
  const animateEdge = demand.brief.status === "developing" || demand.brief.status === "testing" || demand.brief.status === "discussing";
  const columnLabels = layout.mode === "workspace-3col" ? [t("lane.ws01"), t("lane.ws02"), t("lane.ws03")] : [t("lane.01"), t("lane.02", { count: model.roleNodes.length }), t("lane.03"), t("lane.04")];
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "tw-graph-shell", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "tw-graph-controls", role: "toolbar", "aria-label": "Zoom", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "tw-graph-zoom-group", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            className: `tw-graph-zoom-btn ${zoomMode === "fit" ? "active" : ""}`,
            onClick: () => setZoomMode("fit"),
            children: t("graph.zoomFit")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            className: `tw-graph-zoom-btn tw-px-font ${zoomMode === "75" ? "active" : ""}`,
            onClick: () => setZoomMode("75"),
            children: "75%"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            className: `tw-graph-zoom-btn tw-px-font ${zoomMode === "100" ? "active" : ""}`,
            onClick: () => setZoomMode("100"),
            children: "100%"
          }
        )
      ] }),
      hasRightOverflow ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "button",
        {
          type: "button",
          className: "tw-graph-scroll-hint",
          onClick: () => {
            viewportRef.current?.scrollBy({ left: 260, behavior: "smooth" });
          },
          children: t("graph.scrollHint")
        }
      ) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { ref: viewportRef, className: "tw-graph-viewport", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      "div",
      {
        className: "tw-graph-stage-scaler",
        style: {
          width: `${scaledW}px`,
          height: `${scaledH}px`,
          margin: "0 auto",
          position: "relative"
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "div",
          {
            className: "tw-graph-stage",
            style: {
              position: "relative",
              width: `${layout.stageWidth}px`,
              height: `${layout.stageHeight}px`,
              transform: scale === 1 ? void 0 : `scale(${scale})`,
              transformOrigin: "top left"
            },
            children: [
              layout.columns.map((col) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "div",
                {
                  className: "tw-graph-lane-bg",
                  style: {
                    position: "absolute",
                    left: `${col.x}px`,
                    top: "0px",
                    width: `${col.w}px`,
                    height: `${layout.stageHeight}px`
                  },
                  "aria-hidden": "true"
                },
                `lane-bg-${col.index}`
              )),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "svg",
                {
                  className: "tw-edges-svg",
                  width: layout.stageWidth,
                  height: layout.stageHeight,
                  viewBox: `0 0 ${layout.stageWidth} ${layout.stageHeight}`,
                  style: { position: "absolute", inset: 0, pointerEvents: "none" },
                  "aria-hidden": "true",
                  children: layout.edges.map((edge) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("g", { style: edge.inactive ? { opacity: 0.3 } : void 0, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                      "path",
                      {
                        d: edge.d,
                        className: `tw-edge-path edge-${edgeTone}`,
                        strokeDasharray: edge.inactive ? "4 4" : void 0
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                      "rect",
                      {
                        x: edge.x1 - 2.5,
                        y: edge.y1 - 2.5,
                        width: "5",
                        height: "5",
                        className: `tw-edge-port edge-${edgeTone}`
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                      "rect",
                      {
                        x: edge.x2 - 2.5,
                        y: edge.y2 - 2.5,
                        width: "5",
                        height: "5",
                        className: `tw-edge-port edge-${edgeTone}`
                      }
                    ),
                    animateEdge && !edge.inactive ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { width: "6", height: "6", x: "-3", y: "-3", fill: "var(--px-accent)", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("animateMotion", { dur: edge.dur, repeatCount: "indefinite", path: edge.d }) }) : null
                  ] }, edge.id))
                }
              ),
              layout.columns.map((col) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                "div",
                {
                  className: "tw-lane-header tw-graph-col-header",
                  style: {
                    position: "absolute",
                    left: `${col.x}px`,
                    top: "4px",
                    width: `${col.w}px`,
                    height: "28px"
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tw-lane-num", children: col.num }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tw-lane-label", title: columnLabels[col.index], children: columnLabels[col.index] })
                  ]
                },
                `lane-head-${col.index}`
              )),
              layout.pills.map((pill) => {
                const shortLabel = compactEdgePillLabel(pill.kind, demand, model, lang);
                return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "div",
                  {
                    className: "tw-edge-pill-slot",
                    style: {
                      position: "absolute",
                      left: `${pill.x}px`,
                      top: `${pill.y}px`,
                      transform: "translate(-50%, -50%)",
                      maxWidth: `${pill.maxWidth}px`
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                      "button",
                      {
                        type: "button",
                        className: `tw-edge-pill tw-px-font ${isTargetSelected(selectedTarget, pill.target) ? "selected" : ""}`,
                        title: pill.label,
                        "aria-label": pill.label,
                        onClick: () => onSelectTarget(pill.target),
                        children: shortLabel
                      }
                    )
                  },
                  pill.id
                );
              }),
              layout.nodes.map((placement) => {
                const { node } = placement;
                const selected = isTargetSelected(selectedTarget, node.target);
                const hasChips = node.repoChips.length > 0;
                return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "div",
                  {
                    ref: (el) => {
                      slotRefs.current[placement.id] = el;
                    },
                    className: "tw-graph-slot",
                    style: {
                      position: "absolute",
                      left: `${placement.x}px`,
                      top: `${placement.y}px`,
                      width: `${placement.w}px`,
                      height: `${placement.h}px`
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                      SpotlightCard,
                      {
                        role: "button",
                        tabIndex: 0,
                        starBorder: placement.starBorder,
                        starTone: placement.starTone,
                        className: `tw-node-card ${selected ? "selected" : ""}`,
                        onClick: () => onSelectTarget(node.target),
                        onKeyDown: (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onSelectTarget(node.target);
                          }
                        },
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: `tw-node-accent ${node.accent}` }),
                          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "tw-node-body", children: [
                            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "tw-node-top", children: [
                              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tw-node-kicker", title: node.kicker, children: node.kicker }),
                              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: accentBadgeClass(node.accent), children: node.statusLabel })
                            ] }),
                            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "tw-node-title", title: node.title, children: node.title }),
                            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: `tw-node-summary ${hasChips ? "has-chips" : ""}`, title: node.summary, children: node.summary }),
                            hasChips ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "tw-chip-row tw-node-chips", children: node.repoChips.map((chip) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tw-repo-chip", title: chip.name, children: chip.name }, chip.name)) }) : (() => {
                              const bar = miniBarSegments(node.accent);
                              return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "tw-px-bar tw-node-minibar", "aria-hidden": "true", children: [0, 1, 2, 3].map((i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                                "span",
                                {
                                  className: `tw-px-seg ${i < bar.filled ? `fill-${bar.tone}` : ""}`
                                },
                                i
                              )) });
                            })()
                          ] })
                        ]
                      }
                    )
                  },
                  placement.id
                );
              })
            ]
          }
        )
      }
    ) })
  ] });
}

// src/ui/team/DemandWarRoom.tsx
var import_jsx_runtime6 = __toESM(require_jsx_runtime(), 1);
var DEFAULT_VISIBLE_HISTORY_ROWS = 6;
function collectPrimaryRepoLabel(d) {
  if (d.delivery) {
    const label = humanizeWorkspaceLabel(d.delivery.repoPath, d.delivery.branch, d.delivery.repoName);
    if (label) return label;
  }
  for (const sel of d.brief.targetSelections ?? []) {
    if (sel.mode === "all" && sel.repos.length > 1) return `${sel.workspaceName} (${sel.repos.length})`;
    if (sel.repos[0]?.repoName) return sel.repos[0].repoName;
  }
  if (d.brief.targetRepos?.[0]) return d.brief.targetRepos[0];
  if (d.consensus?.targetRepos?.[0]) return d.consensus.targetRepos[0];
  return null;
}
function buildTooltipSummary(d) {
  const preview = plainTextPreview(d.brief.latestSummary) || plainTextPreview(d.discussions[d.discussions.length - 1]?.content) || plainTextPreview(d.brief.description) || plainTextPreview(d.workLedger[d.workLedger.length - 1]?.summary);
  if (!preview || preview === d.brief.title) return d.brief.title;
  return `${d.brief.title}
${preview}`;
}
function compactMetricLabel(d) {
  if (d.gitSummary) {
    if (!d.gitSummary.isGit) {
      const count = d.gitSummary.recentFiles?.length ?? d.gitSummary.totalFiles;
      return count > 0 ? `${count} DOC` : null;
    }
    if (d.gitSummary.totalFiles > 0) {
      return `+${d.gitSummary.totalAdditions}/-${d.gitSummary.totalDeletions}`;
    }
  }
  const totalEntries = d.discussions.length + d.workLedger.length;
  if (totalEntries > 0) return `${totalEntries} LOG`;
  return null;
}
function pad2(n) {
  return String(Math.max(0, n)).padStart(2, "0");
}
function DemandWarRoom({
  snapshot,
  config,
  narrow,
  client,
  selectedDemandId,
  submittedDecisions = {},
  onDecisionSubmitted,
  onSelectDemand,
  onRefresh,
  onOpenNewDemand
}) {
  const { lang, t } = useI18n();
  const [selectedTarget, setSelectedTarget] = (0, import_react5.useState)(null);
  const [statusFilter, setStatusFilter] = (0, import_react5.useState)("all");
  const [sourceFilter, setSourceFilter] = (0, import_react5.useState)("all");
  const [teamFilter, setTeamFilter] = (0, import_react5.useState)("all");
  const [query, setQuery] = (0, import_react5.useState)("");
  const [historyUserCollapsed, setHistoryUserCollapsed] = (0, import_react5.useState)(null);
  const [showAllHistory, setShowAllHistory] = (0, import_react5.useState)(false);
  const [collapsedOwners, setCollapsedOwners] = (0, import_react5.useState)(() => /* @__PURE__ */ new Set());
  const [detailById, setDetailById] = (0, import_react5.useState)({});
  const [detailLoading, setDetailLoading] = (0, import_react5.useState)(false);
  const detailAbortRef = (0, import_react5.useRef)(null);
  const [jumpBusy, setJumpBusy] = (0, import_react5.useState)(false);
  const [jumpNotice, setJumpNotice] = (0, import_react5.useState)(null);
  const demands = snapshot?.demands ?? [];
  const cachedCurrent = selectedDemandId ? demands.find((d) => d.brief.id === selectedDemandId) ?? null : null;
  const detailCurrent = selectedDemandId ? detailById[selectedDemandId] ?? null : null;
  const current = (0, import_react5.useMemo)(
    () => mergeDemandDetail(cachedCurrent, detailCurrent),
    [cachedCurrent, detailCurrent]
  );
  const loadDemandDetail = (0, import_react5.useCallback)(
    async (demandId) => {
      detailAbortRef.current?.abort();
      const ac = new AbortController();
      detailAbortRef.current = ac;
      setDetailLoading(true);
      const res = await client.request("demands.getDetail", { demandId }, { signal: ac.signal, timeoutMs: 12e3 });
      if (ac.signal.aborted) return;
      setDetailLoading(false);
      if (res.ok && res.result.demand) {
        setDetailById((prev) => ({ ...prev, [demandId]: res.result.demand }));
      }
    },
    [client]
  );
  const liveUpdatedAt = cachedCurrent?.brief.updatedAt ?? 0;
  const liveStatus = cachedCurrent?.brief.status ?? "";
  const liveVersion = cachedCurrent?.brief.itemVersion ?? -1;
  (0, import_react5.useEffect)(() => {
    setJumpNotice(null);
    if (!selectedDemandId) {
      detailAbortRef.current?.abort();
      setDetailLoading(false);
      return;
    }
    void loadDemandDetail(selectedDemandId);
    return () => {
      detailAbortRef.current?.abort();
    };
  }, [selectedDemandId, liveUpdatedAt, liveStatus, liveVersion, loadDemandDetail]);
  const handleRefreshDetail = (0, import_react5.useCallback)(async () => {
    await onRefresh();
    if (selectedDemandId) {
      await loadDemandDetail(selectedDemandId);
    }
  }, [onRefresh, selectedDemandId, loadDemandDetail]);
  const activeSubmittedLock = current ? isNeedsYouVersionLocked(submittedDecisions, current.brief) : null;
  const activeSyncKey = activeSubmittedLock ? `${activeSubmittedLock.demandId}:${activeSubmittedLock.version}:${activeSubmittedLock.submittedAt}` : "";
  (0, import_react5.useEffect)(() => {
    if (!activeSyncKey || !selectedDemandId) return;
    let ticks = 0;
    const MAX_TICKS = 10;
    const timer = window.setInterval(() => {
      ticks += 1;
      void loadDemandDetail(selectedDemandId);
      if (ticks >= MAX_TICKS) {
        window.clearInterval(timer);
      }
    }, 2e3);
    return () => {
      window.clearInterval(timer);
    };
  }, [activeSyncKey, selectedDemandId, loadDemandDetail]);
  const handleOpenWorkspace = (0, import_react5.useCallback)(
    async (demand) => {
      const workspaceId = demand.brief.worktreeId || demand.delivery?.worktreeId;
      const repoPath = demand.delivery?.repoPath || demand.brief.workspacePath || demand.gitSummary?.repoPath;
      if (!workspaceId && !repoPath) return;
      setJumpBusy(true);
      setJumpNotice(null);
      const res = await client.request("team.openWorkspace", {
        ...workspaceId ? { workspaceId } : {},
        ...repoPath ? { repoPath } : {}
      });
      setJumpBusy(false);
      if (!res.ok) {
        setJumpNotice({ kind: "warn", text: t("notice.workspaceOpenFailed", { reason: res.error.message }) });
      } else if (!res.result.opened) {
        setJumpNotice({
          kind: "warn",
          text: t("notice.workspaceOpenFailed", { reason: res.result.reason ?? "workspace.open unavailable" })
        });
      } else {
        setJumpNotice({ kind: "ok", text: t("notice.workspaceOpened") });
      }
    },
    [client, t]
  );
  const ownerFilterGroups = (0, import_react5.useMemo)(
    () => buildOwnerFilterGroups(demands, config, lang),
    [demands, config, lang]
  );
  const sourceOptions = (0, import_react5.useMemo)(
    () => [
      { value: "all", label: t("filter.sourceAll") },
      { value: "team", label: t("filter.sourceTeam") },
      { value: "orca-bot", label: t("filter.sourceBot") },
      { value: "orca-workspace", label: t("filter.sourceWorkspace") }
    ],
    [t]
  );
  const filteredDemands = (0, import_react5.useMemo)(
    () => filterDemands(demands, config, { statusFilter, sourceFilter, teamFilter, query }),
    [demands, config, statusFilter, sourceFilter, teamFilter, query]
  );
  const groupedSections = (0, import_react5.useMemo)(() => groupDemandsForDashboard(filteredDemands), [filteredDemands]);
  const hudCounts = (0, import_react5.useMemo)(() => computeHudCounts(demands), [demands]);
  const resolvePartyTag = (d) => {
    if (d.brief.source === "orca-workspace") {
      return d.brief.agentType ? d.brief.leadBot : d.brief.teamName || d.delivery?.repoName || t("home.workspaceSessionLead");
    }
    return resolveDemandTeamName(d, config, lang);
  };
  const handleDismissDemo = async (e) => {
    e.stopPropagation();
    await client.request("demands.dismissDemo", {});
    setSelectedTarget(null);
    onSelectDemand(null);
    await onRefresh();
  };
  const toggleOwnerGroup = (ownerKey) => {
    setCollapsedOwners((prev) => {
      const next = new Set(prev);
      if (next.has(ownerKey)) next.delete(ownerKey);
      else next.add(ownerKey);
      return next;
    });
  };
  if (!current) {
    const needsGroup = groupedSections.find((s) => s.key === "needs_you")?.items ?? [];
    const activeGroup = groupedSections.find((s) => s.key === "active")?.items ?? [];
    const clearedGroup = groupedSections.find((s) => s.key === "idle_delivered")?.items ?? [];
    const historyExpanded = resolveHistoryGroupExpanded(historyUserCollapsed, {
      statusFilter,
      query,
      needsYouCount: needsGroup.length,
      activeCount: activeGroup.length,
      idleDeliveredCount: clearedGroup.length
    });
    const forceFullHistory = showAllHistory || statusFilter === "delivered" || statusFilter === "idle" || query.trim().length > 0;
    const fullHistoryTree = buildHistoryOwnershipTree(clearedGroup, config, lang);
    const visibleHistoryTree = (() => {
      if (forceFullHistory || clearedGroup.length <= DEFAULT_VISIBLE_HISTORY_ROWS) {
        return fullHistoryTree;
      }
      const out = [];
      let budget = DEFAULT_VISIBLE_HISTORY_ROWS;
      for (const grp of fullHistoryTree) {
        if (budget <= 0) break;
        const slice = grp.items.slice(0, budget);
        out.push({ ...grp, items: slice });
        budget -= slice.length;
      }
      return out;
    })();
    const hasHiddenHistory = !forceFullHistory && clearedGroup.length > DEFAULT_VISIBLE_HISTORY_ROWS;
    const toggleHudFilter = (target) => {
      setStatusFilter((prev) => prev === target ? "all" : target);
    };
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-home-page", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-home-inner", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-hud-toolbar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-hud cols-4", role: "tablist", "aria-label": t("filter.byStatusAria"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": statusFilter === "needs_you",
              className: `tw-px-stat ${statusFilter === "needs_you" ? "active-red" : ""}`,
              onClick: () => toggleHudFilter("needs_you"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-stat-k tw-px-font", children: t("hud.bossAsk") }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "tw-px-stat-v tw-px-font tone-red", children: [
                  "! ",
                  pad2(hudCounts.needsYou)
                ] })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": statusFilter === "active",
              className: `tw-px-stat ${statusFilter === "active" ? "active-blue" : ""}`,
              onClick: () => toggleHudFilter("active"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-stat-k tw-px-font", children: t("hud.inBattle") }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "tw-px-stat-v tw-px-font tone-blue", children: [
                  "\u25B6 ",
                  pad2(hudCounts.active)
                ] })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": statusFilter === "delivered",
              className: `tw-px-stat ${statusFilter === "delivered" ? "active-hp" : ""}`,
              onClick: () => toggleHudFilter("delivered"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-stat-k tw-px-font", children: t("hud.cleared") }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "tw-px-stat-v tw-px-font tone-hp", children: [
                  "\u2713 ",
                  pad2(hudCounts.delivered)
                ] })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": statusFilter === "idle",
              className: `tw-px-stat ${statusFilter === "idle" ? "active-slate" : ""}`,
              onClick: () => toggleHudFilter("idle"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-stat-k tw-px-font", children: t("hud.idle") }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "tw-px-stat-v tw-px-font tone-slate", children: [
                  "\u25CB ",
                  pad2(hudCounts.idle)
                ] })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-filter-strip", children: [
          statusFilter !== "all" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              type: "button",
              className: "tw-btn tw-btn-sm tw-px-font tw-reset-btn",
              onClick: () => setStatusFilter("all"),
              children: [
                t("hud.all"),
                " (",
                demands.length,
                ")"
              ]
            }
          ) : null,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            PixelSelect,
            {
              className: "tw-select-source",
              ariaLabel: t("filter.bySourceAria"),
              value: sourceFilter,
              options: sourceOptions,
              onChange: (v) => setSourceFilter(v)
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            PixelSelect,
            {
              className: "tw-select-owner",
              ariaLabel: t("filter.byTeamAria"),
              value: teamFilter,
              options: [{ value: "all", label: t("filter.allTeams") }],
              groups: ownerFilterGroups,
              onChange: setTeamFilter
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "input",
            {
              type: "search",
              className: "tw-input tw-filter-search",
              placeholder: t("filter.searchPlaceholder"),
              value: query,
              onChange: (e) => setQuery(e.target.value)
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "tw-btn tw-btn-sm tw-refresh-btn",
              onClick: () => void onRefresh(),
              title: t("action.refresh"),
              "aria-label": t("action.refresh"),
              children: "\u21BB"
            }
          )
        ] })
      ] }),
      filteredDemands.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-panel", style: { alignItems: "center" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-empty", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { fontSize: 14, fontWeight: 700, color: "var(--tw-ink)" }, children: demands.length === 0 ? t("home.emptyTitle") : t("home.emptyFilteredTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-muted", children: demands.length === 0 ? t("home.emptyDesc") : t("home.emptyFilteredDesc") }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "tw-btn tw-btn-primary", onClick: onOpenNewDemand, children: t("action.newDemand") })
      ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-quest-log", role: "list", "aria-label": t("home.listAria"), children: [
        needsGroup.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("section", { className: "tw-quest-section", "aria-label": t("quest.needBoss"), children: needsGroup.map((d) => {
          const partyTag = resolvePartyTag(d);
          const repoLabel = collectPrimaryRepoLabel(d);
          const timeStr = formatDemandTime(d.brief.updatedAt, lang);
          const tooltip = buildTooltipSummary(d);
          const isSyncing = Boolean(isNeedsYouVersionLocked(submittedDecisions, d.brief));
          return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "div",
            {
              role: "listitem",
              tabIndex: 0,
              title: tooltip,
              className: "tw-px-quest-alert",
              onClick: () => {
                onSelectDemand(d.brief.id);
                setSelectedTarget({ kind: "brief", tab: "discussion" });
              },
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectDemand(d.brief.id);
                  setSelectedTarget({ kind: "brief", tab: "discussion" });
                }
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-alert-top", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-row", style: { gap: 6 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-badge-ex tw-px-font", children: isSyncing ? t("quest.syncingBadge") : t("quest.needBoss") }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-chip", children: partyTag }),
                    repoLabel ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-chip tw-mono", children: repoLabel }) : null,
                    d.brief.isDemo ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-chip", children: t("home.demoBadge") }) : null
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-row", style: { gap: 6 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-time tw-px-font", children: timeStr }),
                    d.brief.isDemo ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "tw-btn tw-btn-sm",
                        onClick: (e) => void handleDismissDemo(e),
                        children: t("action.dismissDemo")
                      }
                    ) : null
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-px-q-title", children: d.brief.title }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-px-alert-hint", children: t("quest.bossHint") })
              ]
            },
            d.brief.id
          );
        }) }) : null,
        activeGroup.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "tw-quest-section", "aria-label": t("quest.activeSection"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-sec-lbl tw-px-font", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              t("quest.activeSection"),
              " (",
              activeGroup.length,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              "LV.",
              activeGroup.length
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-active-list", children: activeGroup.map((d) => {
            const partyTag = resolvePartyTag(d);
            const repoLabel = collectPrimaryRepoLabel(d);
            const progress = computeQuestProgress(d, lang);
            const metric = compactMetricLabel(d);
            const timeStr = formatDemandTime(d.brief.updatedAt, lang);
            const tooltip = buildTooltipSummary(d);
            return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
              SpotlightCard,
              {
                role: "listitem",
                tabIndex: 0,
                title: tooltip,
                className: "tw-px-quest",
                onClick: () => {
                  onSelectDemand(d.brief.id);
                  setSelectedTarget(null);
                },
                onKeyDown: (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectDemand(d.brief.id);
                    setSelectedTarget(null);
                  }
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-q-row", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-q-left", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-px-avatar tw-px-font", "aria-hidden": "true", children: progress.classTag }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-q-main", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-q-title-line", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-q-title", children: d.brief.title }),
                          d.brief.source !== "orca-workspace" && d.brief.round > 1 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "tw-px-chip tw-px-font", children: [
                            "R",
                            d.brief.round
                          ] }) : null,
                          d.brief.isDemo ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-chip", children: t("home.demoBadge") }) : null
                        ] }),
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-q-chips", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-chip", children: partyTag }),
                          repoLabel ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-chip tw-mono", children: repoLabel }) : null
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-q-right", children: [
                      metric ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-chip tw-mono", children: metric }) : null,
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-time tw-px-font", children: timeStr }),
                      d.brief.isDemo ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                        "button",
                        {
                          type: "button",
                          className: "tw-btn tw-btn-sm",
                          onClick: (e) => void handleDismissDemo(e),
                          children: t("action.dismissDemo")
                        }
                      ) : null
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-bar-wrap", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-bar-txt tw-px-font", children: "XP" }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-px-bar", "aria-label": `${progress.percent}% ${progress.stageLabel}`, children: Array.from({ length: progress.segments }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                      "span",
                      {
                        className: `tw-px-seg ${i < progress.filled ? `fill-${progress.tone}` : ""}`
                      },
                      i
                    )) }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "tw-px-bar-txt tw-px-font", children: [
                      progress.percent,
                      "% \xB7 ",
                      progress.stageLabel
                    ] })
                  ] })
                ]
              },
              d.brief.id
            );
          }) })
        ] }) : null,
        clearedGroup.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "tw-quest-section", "aria-label": t("quest.clearedSection"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              type: "button",
              className: "tw-px-sec-btn tw-px-font",
              "aria-expanded": historyExpanded,
              onClick: () => setHistoryUserCollapsed(historyExpanded),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
                  historyExpanded ? "\u25BC" : "\u25B6",
                  " ",
                  t("quest.clearedSection"),
                  " (",
                  clearedGroup.length,
                  ")"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: t("quest.logTag") })
              ]
            }
          ),
          historyExpanded ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-hist-tree", children: [
            visibleHistoryTree.map((ownerGrp) => {
              const isOwnerOpen = !collapsedOwners.has(ownerGrp.key);
              const fullCount = fullHistoryTree.find((g) => g.key === ownerGrp.key)?.items.length ?? ownerGrp.items.length;
              return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-hist-owner", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "tw-hist-owner-head",
                    "aria-expanded": isOwnerOpen,
                    onClick: () => toggleOwnerGroup(ownerGrp.key),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "tw-hist-owner-l", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-hist-caret", "aria-hidden": "true", children: isOwnerOpen ? "\u25BC" : "\u25B6" }),
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: `tw-hist-prefix kind-${ownerGrp.ownerKind}`, children: ownerGrp.prefix }),
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-hist-owner-name", children: ownerGrp.ownerName })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-chip tw-px-font tw-hist-count", children: fullCount })
                    ]
                  }
                ),
                isOwnerOpen ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-hist-children", children: ownerGrp.items.map((d, idx) => {
                  const isIdle = d.brief.source === "orca-workspace";
                  const isLast = idx === ownerGrp.items.length - 1;
                  const metric = compactMetricLabel(d);
                  const timeStr = formatDemandTime(d.brief.updatedAt, lang);
                  const tooltip = buildTooltipSummary(d);
                  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                    "div",
                    {
                      role: "listitem",
                      tabIndex: 0,
                      title: tooltip,
                      className: "tw-hist-row",
                      onClick: () => {
                        onSelectDemand(d.brief.id);
                        setSelectedTarget(null);
                      },
                      onKeyDown: (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectDemand(d.brief.id);
                          setSelectedTarget(null);
                        }
                      },
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-hist-row-l", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-hist-branch tw-mono", "aria-hidden": "true", children: isLast ? "\u2514\u2500" : "\u251C\u2500" }),
                          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: `tw-hist-status ${isIdle ? "idle" : "done"}`, children: isIdle ? t("quest.badgeIdle") : t("quest.badgeDelivered") }),
                          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-hist-title", children: d.brief.title })
                        ] }),
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-hist-row-r", children: [
                          metric ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-chip tw-mono", children: metric }) : null,
                          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-chip tw-px-font tw-px-mini-time", children: timeStr }),
                          d.brief.isDemo ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                            "button",
                            {
                              type: "button",
                              className: "tw-btn tw-btn-ghost tw-btn-sm",
                              title: t("action.dismissDemo"),
                              onClick: (e) => void handleDismissDemo(e),
                              children: "\u2715"
                            }
                          ) : null
                        ] })
                      ]
                    },
                    d.brief.id
                  );
                }) }) : null
              ] }, ownerGrp.key);
            }),
            hasHiddenHistory ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "button",
              {
                type: "button",
                className: "tw-btn tw-btn-sm tw-hist-more-btn",
                onClick: () => setShowAllHistory(true),
                children: t("quest.expandAll", { count: clearedGroup.length })
              }
            ) : showAllHistory && clearedGroup.length > DEFAULT_VISIBLE_HISTORY_ROWS && statusFilter === "all" && !query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "button",
              {
                type: "button",
                className: "tw-btn tw-btn-ghost tw-btn-sm tw-hist-more-btn",
                onClick: () => setShowAllHistory(false),
                children: t("quest.collapseExtra")
              }
            ) : null
          ] }) : null
        ] }) : null
      ] })
    ] }) });
  }
  const model = buildSwimlaneModel(current, config, lang);
  const currentBadge = demandStatusBadge(current.brief, lang);
  const hasWorkspaceLink = Boolean(
    current.brief.worktreeId || current.brief.workspacePath || current.delivery?.worktreeId || current.delivery?.repoPath || current.gitSummary?.repoPath
  );
  if (narrow) {
    const stages = model.isWorkspaceSession ? [
      { num: "01", lane: t("lane.ws01"), node: model.briefNode, highlight: current.brief.status === "needs_you" },
      ...model.roleNodes[0] ? [{ num: "02", lane: t("lane.ws02"), node: model.roleNodes[0], highlight: current.brief.status === "developing" }] : [],
      { num: "03", lane: t("lane.ws03"), node: model.deliveryNode, highlight: false }
    ] : [
      { num: "01", lane: t("lane.01"), node: model.briefNode, highlight: current.brief.status === "needs_you" },
      ...model.roleNodes.map((roleNode, idx) => ({
        num: `02.${idx + 1}`,
        lane: t("lane.02Single", { name: roleNode.title }),
        node: roleNode,
        highlight: current.brief.status === "developing" || current.brief.status === "testing"
      })),
      { num: "03", lane: t("lane.03"), node: model.agentNode, highlight: false },
      { num: "04", lane: t("lane.04"), node: model.deliveryNode, highlight: current.brief.status === "needs_you" }
    ];
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-narrow", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-row-between", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "tw-btn tw-btn-sm",
              onClick: () => {
                setSelectedTarget(null);
                onSelectDemand(null);
              },
              children: t("action.backToList")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-row", style: { gap: 5 }, children: [
            hasWorkspaceLink ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "button",
              {
                type: "button",
                className: "tw-btn tw-btn-sm",
                disabled: jumpBusy,
                onClick: () => void handleOpenWorkspace(current),
                children: jumpBusy ? t("action.openingWorkspace") : t("action.openWorkspace")
              }
            ) : null,
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-badge", children: model.teamName }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: `tw-badge ${currentBadge.accent === "neutral" ? "" : `tw-badge-${currentBadge.accent}`}`, children: currentBadge.label })
          ] })
        ] }),
        detailLoading ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-shimmer-pill", children: t("notice.loadingDetail") }) : null,
        jumpNotice ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: jumpNotice.kind === "ok" ? "tw-consensus-card" : "tw-conflict-box", style: { padding: "6px 10px" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { fontSize: 12 }, children: jumpNotice.text }) }) : null,
        current.brief.status === "needs_you" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-px-quest-alert", style: { marginBottom: 0 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-row-between", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-px-badge-ex tw-px-font", children: t("quest.needBoss") }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "button",
              {
                type: "button",
                className: "tw-btn tw-btn-warn tw-btn-sm",
                onClick: () => setSelectedTarget({ kind: "brief", tab: "discussion" }),
                children: t("action.handleNow")
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { fontSize: 12, fontWeight: 600, marginTop: 6 }, children: current.brief.question?.prompt || current.brief.title })
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-vertical-stack", children: stages.map((st, idx) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
          idx > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-stage-connector" }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            SpotlightCard,
            {
              role: "button",
              tabIndex: 0,
              starBorder: st.highlight,
              starTone: current.brief.status === "needs_you" ? "attention" : "aurora",
              className: "tw-stage-card",
              onClick: () => setSelectedTarget(st.node.target),
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedTarget(st.node.target);
                }
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: `tw-node-accent ${st.node.accent}` }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-node-body", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-node-top", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "tw-node-kicker", children: [
                      st.num,
                      " \xB7 ",
                      st.lane
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: `tw-badge ${st.node.accent === "neutral" ? "" : `tw-badge-${st.node.accent}`}`, children: st.node.statusLabel })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-node-title", children: st.node.title }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-node-summary", children: st.node.summary })
                ] })
              ]
            }
          )
        ] }, st.node.id)) })
      ] }),
      selectedTarget ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        InspectorDrawer,
        {
          demand: current,
          target: selectedTarget,
          narrow: true,
          client,
          detailLoading,
          submittedDecision: activeSubmittedLock,
          onDecisionSubmitted,
          onOpenWorkspace: hasWorkspaceLink ? () => void handleOpenWorkspace(current) : void 0,
          onClose: () => setSelectedTarget(null),
          onRefresh: handleRefreshDetail
        }
      ) : null
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-warroom-wide", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("main", { className: "tw-stage", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-stage-header", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-row", style: { minWidth: 0, flex: 1 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "tw-btn tw-btn-sm",
              onClick: () => {
                setSelectedTarget(null);
                onSelectDemand(null);
              },
              children: t("action.backToList")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-stage-title", children: current.brief.title }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-badge", children: model.teamName }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: `tw-badge ${currentBadge.accent === "neutral" ? "" : `tw-badge-${currentBadge.accent}`}`, children: currentBadge.label }),
          !model.isWorkspaceSession ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "tw-badge tw-px-font", children: [
            "R",
            current.brief.round
          ] }) : null,
          detailLoading ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tw-shimmer-pill", children: t("notice.loadingDetail") }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-row", children: [
          current.brief.status === "needs_you" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "tw-btn tw-btn-warn tw-btn-sm",
              onClick: () => setSelectedTarget({ kind: "brief", tab: "discussion" }),
              children: t("action.decideNow")
            }
          ) : null,
          hasWorkspaceLink ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "tw-btn tw-btn-sm",
              disabled: jumpBusy,
              onClick: () => void handleOpenWorkspace(current),
              children: jumpBusy ? t("action.openingWorkspace") : t("action.openWorkspace")
            }
          ) : null,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "tw-btn tw-btn-sm",
              onClick: () => setSelectedTarget({ kind: "delivery", tab: "delivery" }),
              children: t("action.openDrawer")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "tw-btn tw-btn-ghost tw-btn-sm",
              onClick: () => void handleRefreshDetail(),
              title: t("action.refresh"),
              "aria-label": t("action.refresh"),
              children: "\u21BB"
            }
          )
        ] })
      ] }),
      jumpNotice ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tw-notice", role: "status", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: jumpNotice.text }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "tw-btn tw-btn-ghost tw-btn-sm", onClick: () => setJumpNotice(null), children: "\u2715" })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tw-stage-canvas", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        SwimlaneGraph,
        {
          demand: current,
          config,
          selectedTarget,
          onSelectTarget: setSelectedTarget
        }
      ) })
    ] }),
    selectedTarget ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      InspectorDrawer,
      {
        demand: current,
        target: selectedTarget,
        narrow: false,
        client,
        detailLoading,
        submittedDecision: activeSubmittedLock,
        onDecisionSubmitted,
        onOpenWorkspace: hasWorkspaceLink ? () => void handleOpenWorkspace(current) : void 0,
        onClose: () => setSelectedTarget(null),
        onRefresh: handleRefreshDetail
      }
    ) : null
  ] });
}

// src/ui/team/NewDemandModal.tsx
var import_react7 = __toESM(require_react(), 1);

// src/ui/team/RepoTreeSelector.tsx
var import_react6 = __toESM(require_react(), 1);
var import_jsx_runtime7 = __toESM(require_jsx_runtime(), 1);
function getGroupSelectionState(group, selectedPaths) {
  if (group.repos.length === 0) return "none";
  let count = 0;
  for (const r of group.repos) {
    if (selectedPaths.has(r.repoPath)) count++;
  }
  if (count === 0) return "none";
  if (count === group.repos.length) return "all";
  return "partial";
}
function toggleGroupSelection(group, selectedPaths) {
  const next = new Set(selectedPaths);
  const current = getGroupSelectionState(group, selectedPaths);
  if (current === "all") {
    for (const r of group.repos) next.delete(r.repoPath);
  } else {
    for (const r of group.repos) next.add(r.repoPath);
  }
  return next;
}
function toggleRepoSelection(repoPath, selectedPaths) {
  const next = new Set(selectedPaths);
  if (next.has(repoPath)) next.delete(repoPath);
  else next.add(repoPath);
  return next;
}
function buildTargetSelections(groups, selectedPaths) {
  const targetSelections = [];
  const targetRepos = [];
  const seenNames = /* @__PURE__ */ new Set();
  for (const group of groups) {
    const picked = group.repos.filter((r) => selectedPaths.has(r.repoPath));
    if (picked.length === 0) continue;
    const mode = picked.length === group.repos.length ? "all" : "partial";
    targetSelections.push({
      workspaceName: group.workspaceName,
      workspacePath: group.workspacePath,
      mode,
      repos: picked.map((r) => ({
        repoName: r.repoName,
        repoPath: r.repoPath,
        isGit: r.isGit
      }))
    });
    if (mode === "all" && group.repos.length > 1) {
      if (!seenNames.has(group.workspaceName)) {
        seenNames.add(group.workspaceName);
        targetRepos.push(group.workspaceName);
      }
    }
    for (const r of picked) {
      if (!seenNames.has(r.repoName)) {
        seenNames.add(r.repoName);
        targetRepos.push(r.repoName);
      }
    }
  }
  return { targetRepos, targetSelections };
}
function mergeGroupsWithTeamRepos(scannedGroups, team) {
  const byWsPath = /* @__PURE__ */ new Map();
  for (const g of scannedGroups) {
    byWsPath.set(g.workspacePath, { ...g, repos: [...g.repos] });
  }
  for (const role of team?.roles ?? []) {
    for (const repo of role.repos) {
      const existing = byWsPath.get(repo.workspacePath);
      if (existing) {
        if (!existing.repos.some((r) => r.repoPath === repo.repoPath)) {
          existing.repos.push({ ...repo });
        }
      } else {
        byWsPath.set(repo.workspacePath, {
          workspaceName: repo.workspaceName,
          workspacePath: repo.workspacePath,
          kind: repo.workspacePath === repo.repoPath ? "repo" : "folder",
          isGit: repo.isGit,
          repos: [{ ...repo }]
        });
      }
    }
  }
  return [...byWsPath.values()].sort((a, b) => a.workspaceName.localeCompare(b.workspaceName));
}
function RepoTreeSelector({
  groups,
  selectedPaths,
  onChangeSelected,
  testCmdByPath,
  onChangeTestCmd,
  allowTestCmd = false,
  emptyText,
  defaultExpanded = false
}) {
  const { t } = useI18n();
  const [expanded, setExpanded] = (0, import_react6.useState)(
    () => defaultExpanded ? new Set(groups.map((g) => g.workspacePath)) : /* @__PURE__ */ new Set()
  );
  const toggleExpand = (wsPath) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(wsPath)) next.delete(wsPath);
      else next.add(wsPath);
      return next;
    });
  };
  if (groups.length === 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "tw-empty", style: { padding: "16px 12px" }, children: emptyText ?? t("tree.emptyDefault") });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "tw-tree-list", children: groups.map((group) => {
    const state = getGroupSelectionState(group, selectedPaths);
    const selectedCount = group.repos.filter((r) => selectedPaths.has(r.repoPath)).length;
    const isOpen = expanded.has(group.workspacePath);
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tw-tree-group", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tw-tree-group-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tw-row", style: { gap: 6, minWidth: 0, flex: 1, flexWrap: "nowrap" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "button",
            {
              type: "button",
              className: "tw-tree-caret",
              "aria-expanded": isOpen,
              onClick: () => toggleExpand(group.workspacePath),
              children: isOpen ? "\u25BE" : "\u25B8"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "input",
            {
              type: "checkbox",
              checked: state === "all",
              ref: (el) => {
                if (el) el.indeterminate = state === "partial";
              },
              onChange: () => onChangeSelected(toggleGroupSelection(group, selectedPaths))
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
            "button",
            {
              type: "button",
              className: "tw-tree-title-btn",
              onClick: () => toggleExpand(group.workspacePath),
              title: group.workspacePath,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: group.kind === "folder" ? "\u{1F4C1} " : "\u2387 " }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: group.workspaceName })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "span",
          {
            className: `tw-badge ${state === "all" ? "tw-badge-spruce" : state === "partial" ? "tw-badge-terracotta" : ""}`,
            children: state === "partial" ? t("tree.partialBadge", { selected: selectedCount, total: group.repos.length }) : state === "all" ? group.repos.length > 1 ? t("tree.allMultiBadge", { total: group.repos.length }) : t("tree.allSingleBadge") : group.isGit ? group.repos.length > 1 ? t("tree.subAppCount", { total: group.repos.length }) : t("tree.gitRepo") : t("tree.nonGitDir")
          }
        )
      ] }),
      isOpen ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "tw-tree-children", children: group.repos.map((repo) => {
        const checked = selectedPaths.has(repo.repoPath);
        return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tw-tree-repo", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("label", { className: "tw-row-between", style: { cursor: "pointer" }, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "tw-row", style: { gap: 7, minWidth: 0 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "input",
              {
                type: "checkbox",
                checked,
                onChange: () => onChangeSelected(toggleRepoSelection(repo.repoPath, selectedPaths))
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { fontWeight: 600, fontSize: 12.5 }, children: repo.repoName }),
            !repo.isGit ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tw-badge", children: t("tree.nonGitShort") }) : null
          ] }) }),
          allowTestCmd && checked && onChangeTestCmd ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "input",
            {
              className: "tw-input",
              style: { fontSize: 11.5, padding: "4px 8px", fontFamily: "var(--tw-font-mono)" },
              placeholder: t("tree.testCmdPlaceholder"),
              value: testCmdByPath?.get(repo.repoPath) ?? "",
              onChange: (e) => onChangeTestCmd(repo.repoPath, e.target.value)
            }
          ) : null
        ] }, repo.repoPath);
      }) }) : null
    ] }, group.workspacePath);
  }) });
}

// src/ui/team/NewDemandModal.tsx
var import_jsx_runtime8 = __toESM(require_jsx_runtime(), 1);
function NewDemandModal({ open, client, config, groups, onClose, onCreated }) {
  const { t } = useI18n();
  const defaultTeam = getActiveTeam(config);
  const [teamId, setTeamId] = (0, import_react7.useState)(defaultTeam?.id ?? "");
  const [title, setTitle] = (0, import_react7.useState)("");
  const [description, setDescription] = (0, import_react7.useState)("");
  const [selectedPaths, setSelectedPaths] = (0, import_react7.useState)(() => /* @__PURE__ */ new Set());
  const [preview, setPreview] = (0, import_react7.useState)(null);
  const [busy, setBusy] = (0, import_react7.useState)(false);
  const [error, setError] = (0, import_react7.useState)(null);
  const [dispatchWarning, setDispatchWarning] = (0, import_react7.useState)(null);
  (0, import_react7.useEffect)(() => {
    if (!open) return;
    const active = getActiveTeam(config);
    if (active && (!teamId || !config?.teams.some((team) => team.id === teamId))) {
      setTeamId(active.id);
    }
  }, [open, config, teamId]);
  const resetAndClose = () => {
    setTitle("");
    setDescription("");
    setSelectedPaths(/* @__PURE__ */ new Set());
    setPreview(null);
    setError(null);
    setDispatchWarning(null);
    onClose();
  };
  (0, import_react7.useEffect)(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") resetAndClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  const selectedTeam = (0, import_react7.useMemo)(
    () => config?.teams.find((team) => team.id === teamId) ?? getActiveTeam(config),
    [config, teamId]
  );
  const mergedGroups = (0, import_react7.useMemo)(
    () => mergeGroupsWithTeamRepos(groups, selectedTeam),
    [groups, selectedTeam]
  );
  if (!open) return null;
  const buildPayload = (dryRun) => {
    const { targetRepos, targetSelections } = buildTargetSelections(mergedGroups, selectedPaths);
    const payload = {
      title: title.trim(),
      dryRun
    };
    if (description.trim()) payload.description = description.trim();
    if (selectedTeam?.id) payload.teamId = selectedTeam.id;
    if (selectedTeam?.name) payload.teamName = selectedTeam.name;
    if (selectedTeam?.leadRole.botName) payload.leadBot = selectedTeam.leadRole.botName;
    if (targetRepos.length > 0) payload.targetRepos = targetRepos;
    if (targetSelections.length > 0) payload.targetSelections = targetSelections;
    return payload;
  };
  const handlePreview = async () => {
    if (!title.trim()) {
      setError(t("modal.titleRequired"));
      return;
    }
    setBusy(true);
    setError(null);
    const res = await client.request("demands.create", buildPayload(true));
    setBusy(false);
    if (!res.ok) {
      setError(res.error.message);
      return;
    }
    setPreview(res.result);
  };
  const handleConfirm = async () => {
    if (!title.trim()) {
      setError(t("modal.titleRequired"));
      return;
    }
    setBusy(true);
    setError(null);
    const res = await client.request("demands.create", buildPayload(false));
    setBusy(false);
    if (!res.ok) {
      setError(res.error.message);
      return;
    }
    const createdId = res.result.demand.id;
    onCreated(createdId);
    if (res.result.dispatchResult?.ok === false) {
      setDispatchWarning({
        demandId: createdId,
        message: res.result.dispatchResult.message || t("modal.dispatchWarnTitle")
      });
      return;
    }
    resetAndClose();
  };
  const teams = config?.teams ?? [];
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
    "div",
    {
      className: "tw-modal-backdrop",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": t("modal.title"),
      onClick: (e) => {
        if (e.target === e.currentTarget) resetAndClose();
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "tw-modal", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "tw-row-between", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { fontSize: 15, fontWeight: 700 }, children: t("modal.title") }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "tw-muted", children: t("modal.subtitle") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "tw-btn tw-btn-ghost tw-btn-sm", onClick: resetAndClose, children: "\u2715" })
        ] }),
        teams.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { style: { display: "flex", flexDirection: "column", gap: 5 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontWeight: 600, fontSize: 12 }, children: t("modal.teamLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            "select",
            {
              className: "tw-select",
              value: selectedTeam?.id ?? "",
              onChange: (e) => {
                setTeamId(e.target.value);
                setPreview(null);
              },
              children: teams.map((team) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: team.id, children: t("modal.teamOption", {
                name: team.name,
                lead: team.leadRole.botName || team.leadRole.name,
                count: team.roles.length
              }) }, team.id))
            }
          )
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { style: { display: "flex", flexDirection: "column", gap: 5 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontWeight: 600, fontSize: 12 }, children: t("modal.titleLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            "input",
            {
              className: "tw-input",
              placeholder: t("modal.titlePlaceholder"),
              value: title,
              onChange: (e) => {
                setTitle(e.target.value);
                setPreview(null);
              }
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { style: { display: "flex", flexDirection: "column", gap: 5 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontWeight: 600, fontSize: 12 }, children: t("modal.descLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            "textarea",
            {
              className: "tw-textarea",
              placeholder: t("modal.descPlaceholder"),
              value: description,
              onChange: (e) => {
                setDescription(e.target.value);
                setPreview(null);
              }
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "tw-row-between", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontWeight: 600, fontSize: 12 }, children: t("modal.targetsLabel", { count: selectedPaths.size }) }),
            selectedPaths.size > 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              "button",
              {
                type: "button",
                className: "tw-btn tw-btn-ghost tw-btn-sm",
                onClick: () => {
                  setSelectedPaths(/* @__PURE__ */ new Set());
                  setPreview(null);
                },
                children: t("modal.clearSelection")
              }
            ) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { maxHeight: 210, overflowY: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            RepoTreeSelector,
            {
              groups: mergedGroups,
              selectedPaths,
              onChangeSelected: (next) => {
                setSelectedPaths(next);
                setPreview(null);
              },
              emptyText: t("modal.targetsEmpty")
            }
          ) })
        ] }),
        preview ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "tw-consensus-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "tw-consensus-title", children: t("modal.previewTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "tw-muted", children: t("modal.previewMeta", {
            team: preview.demand.teamName || selectedTeam?.name || "-",
            lead: preview.demand.leadBot
          }) }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "tw-code", children: preview.commandPreview.join(" ") })
        ] }) : null,
        error ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "tw-conflict-box", children: error }) : null,
        dispatchWarning ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "tw-conflict-box", role: "alert", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: t("modal.dispatchWarnTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: dispatchWarning.message })
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "tw-row-between", style: { paddingTop: 4 }, children: dispatchWarning ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "tw-muted", children: t("modal.dispatchWarnHint") }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "tw-btn tw-btn-primary", onClick: resetAndClose, children: t("modal.viewCreatedBtn") })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "tw-btn", onClick: resetAndClose, disabled: busy, children: t("action.cancel") }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "tw-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "tw-btn", onClick: () => void handlePreview(), disabled: busy || !title.trim(), children: busy && !preview ? t("modal.previewing") : t("modal.previewDispatchBtn") }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "tw-btn tw-btn-primary", onClick: () => void handleConfirm(), disabled: busy || !title.trim(), children: busy && preview ? t("modal.creating") : t("modal.confirmCreateBtn") })
          ] })
        ] }) })
      ] })
    }
  );
}

// src/ui/team/TeamConfigView.tsx
var import_react8 = __toESM(require_react(), 1);
var import_jsx_runtime9 = __toESM(require_jsx_runtime(), 1);
function TeamConfigView({
  client,
  config,
  narrow,
  groups,
  bots,
  scanning,
  onRescan,
  onConfigSaved
}) {
  const { t } = useI18n();
  const [draft, setDraft] = (0, import_react8.useState)(config);
  const [selectedRoleId, setSelectedRoleId] = (0, import_react8.useState)("");
  const [saving, setSaving] = (0, import_react8.useState)(false);
  const [syncToBots, setSyncToBots] = (0, import_react8.useState)(true);
  const [feedback, setFeedback] = (0, import_react8.useState)(null);
  const [showTemplateMenu, setShowTemplateMenu] = (0, import_react8.useState)(false);
  const [offerDraft, setOfferDraft] = (0, import_react8.useState)(null);
  (0, import_react8.useEffect)(() => {
    setDraft(config);
  }, [config]);
  const activeTeam = getActiveTeam(draft);
  (0, import_react8.useEffect)(() => {
    if (!activeTeam) {
      setSelectedRoleId("");
      return;
    }
    if (activeTeam.roles.length === 0) {
      setSelectedRoleId("");
    } else if (!activeTeam.roles.some((r) => r.id === selectedRoleId)) {
      setSelectedRoleId(activeTeam.roles[0].id);
    }
  }, [activeTeam?.id, activeTeam?.roles.length, selectedRoleId]);
  const activeRole = activeTeam?.roles.find((r) => r.id === selectedRoleId) ?? activeTeam?.roles[0] ?? null;
  const mergedGroups = (0, import_react8.useMemo)(
    () => mergeGroupsWithTeamRepos(groups, activeTeam),
    [groups, activeTeam]
  );
  const repoByPath = (0, import_react8.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    for (const g of mergedGroups) {
      for (const r of g.repos) map.set(r.repoPath, r);
    }
    return map;
  }, [mergedGroups]);
  const scenarioLabel = (scenario) => {
    if (scenario === "software-dev") return t("config.scenarioDev");
    if (scenario === "stock-trading") return t("config.scenarioStock");
    return t("config.scenarioCustom");
  };
  const mutateActiveTeam = (updater) => {
    if (!activeTeam) return;
    setFeedback(null);
    setDraft((prev) => ({
      ...prev,
      teams: prev.teams.map((team) => team.id === activeTeam.id ? updater(team) : team)
    }));
  };
  const handleAddTeam = (scenario) => {
    setFeedback(null);
    const created = createTeamFromTemplate(scenario);
    setDraft((prev) => ({
      ...prev,
      activeTeamId: created.id,
      teams: [...prev.teams, created]
    }));
    setSelectedRoleId(created.roles[0]?.id ?? "");
    setShowTemplateMenu(false);
  };
  const handleDeleteActiveTeam = () => {
    if (!activeTeam || draft.teams.length <= 1) return;
    setFeedback(null);
    setDraft((prev) => {
      const remaining = prev.teams.filter((team) => team.id !== activeTeam.id);
      return {
        ...prev,
        activeTeamId: remaining[0]?.id ?? "",
        teams: remaining
      };
    });
  };
  const handleAddRole = () => {
    if (!activeTeam) return;
    const nextOrder = activeTeam.roles.reduce((max, r) => Math.max(max, r.order), 0) + 1;
    const newRole = {
      id: `role-${Date.now().toString(36).slice(-4)}`,
      name: t("config.newRoleName", { n: nextOrder }),
      responsibility: t("config.newRoleResp"),
      order: nextOrder,
      bindingMode: "virtual-worker",
      boundBotName: null,
      repos: []
    };
    mutateActiveTeam((team) => ({ ...team, roles: [...team.roles, newRole] }));
    setSelectedRoleId(newRole.id);
  };
  const handleUpdateRole = (roleId, patch) => {
    mutateActiveTeam((team) => ({
      ...team,
      roles: team.roles.map((r) => r.id === roleId ? { ...r, ...patch } : r)
    }));
  };
  const handleMoveRole = (roleId, delta) => {
    mutateActiveTeam((team) => {
      const sorted = [...team.roles].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((r) => r.id === roleId);
      const swapIdx = idx + delta;
      if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return team;
      const tmp = sorted[idx];
      sorted[idx] = sorted[swapIdx];
      sorted[swapIdx] = tmp;
      return {
        ...team,
        roles: sorted.map((r, i) => ({ ...r, order: i + 1 }))
      };
    });
  };
  const handleDeleteRole = (roleId) => {
    mutateActiveTeam((team) => ({
      ...team,
      roles: team.roles.filter((r) => r.id !== roleId).map((r, i) => ({ ...r, order: i + 1 }))
    }));
  };
  const selectedRepoPaths = (0, import_react8.useMemo)(
    () => new Set((activeRole?.repos ?? []).map((r) => r.repoPath)),
    [activeRole]
  );
  const testCmdByPath = (0, import_react8.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    for (const r of activeRole?.repos ?? []) {
      if (r.testCmd) map.set(r.repoPath, r.testCmd);
    }
    return map;
  }, [activeRole]);
  const handleRoleReposChange = (nextPaths) => {
    if (!activeRole) return;
    const existingByPath = new Map(activeRole.repos.map((r) => [r.repoPath, r]));
    const nextRepos = [];
    for (const p of nextPaths) {
      const existing = existingByPath.get(p) ?? repoByPath.get(p);
      if (existing) nextRepos.push({ ...existing });
    }
    handleUpdateRole(activeRole.id, { repos: nextRepos });
  };
  const handleRepoTestCmd = (repoPath, testCmd) => {
    if (!activeRole) return;
    handleUpdateRole(activeRole.id, {
      repos: activeRole.repos.map((r) => {
        if (r.repoPath !== repoPath) return r;
        const trimmed = testCmd.trim();
        if (!trimmed) {
          const { testCmd: _removed, ...rest } = r;
          return rest;
        }
        return { ...r, testCmd: trimmed };
      })
    });
  };
  const handleOpenOfferBot = (roleId, defaultName, defaultPurpose) => {
    setOfferDraft({
      roleId,
      name: defaultName,
      purpose: defaultPurpose || defaultName,
      preview: null,
      busy: false,
      resultMsg: null
    });
  };
  const handleRunOfferBot = async (dryRun) => {
    if (!offerDraft) return;
    setOfferDraft((prev) => prev ? { ...prev, busy: true, resultMsg: null } : null);
    const res = await client.request("team.offerCreateBot", {
      name: offerDraft.name.trim(),
      purpose: offerDraft.purpose.trim(),
      dryRun
    });
    if (!res.ok) {
      setOfferDraft(
        (prev) => prev ? { ...prev, busy: false, resultMsg: t("config.offerFailed", { message: res.error.message }) } : null
      );
      return;
    }
    if (dryRun) {
      setOfferDraft((prev) => prev ? { ...prev, busy: false, preview: res.result } : null);
    } else {
      setOfferDraft(
        (prev) => prev ? {
          ...prev,
          busy: false,
          preview: res.result,
          resultMsg: res.result.ok ? res.result.message || t("config.offerSentOk") : t("config.offerFailed", { message: res.result.message ?? "unknown" })
        } : null
      );
      if (res.result.ok) void onRescan();
    }
  };
  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    const res = await client.request("team.saveConfig", { config: draft, syncToBots });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ kind: "err", text: res.error.message });
      return;
    }
    onConfigSaved(res.result.config);
    const time = new Date(res.result.savedAt).toLocaleTimeString();
    const syncedBots = res.result.botSync?.syncedBots ?? [];
    setFeedback({
      kind: "ok",
      text: syncedBots.length > 0 ? t("config.savedWithBotSync", { time, bots: syncedBots.join("\u3001") }) : t("config.savedOk", { time })
    });
  };
  if (!activeTeam) {
    return /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "tw-config-page", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "tw-empty", children: t("config.emptyNoTeams") }) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "tw-config-page", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-config-inner", children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-config-banner", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6, flex: 1, minWidth: 220 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row", style: { gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { style: { fontSize: 13.5 }, children: t("config.teamsTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tw-badge", children: t("config.teamsCount", { count: draft.teams.length }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "tw-chip-row", children: draft.teams.map((team) => {
          const selected = team.id === activeTeam.id;
          return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
            "button",
            {
              type: "button",
              className: `tw-demand-pill ${selected ? "selected" : ""}`,
              onClick: () => {
                setDraft((prev) => ({ ...prev, activeTeamId: team.id }));
                setSelectedRoleId(team.roles[0]?.id ?? "");
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: team.name }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tw-badge", children: scenarioLabel(team.scenario) })
              ]
            },
            team.id
          );
        }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row", style: { gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
          "label",
          {
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11.5,
              cursor: "pointer",
              userSelect: "none"
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked: syncToBots,
                  onChange: (e) => setSyncToBots(e.target.checked)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: t("config.syncBotsToggle") })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "tw-btn tw-btn-sm", onClick: () => setShowTemplateMenu((v) => !v), children: t("config.newTeamBtn") }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "button",
          {
            type: "button",
            className: "tw-btn tw-btn-primary tw-btn-sm",
            onClick: () => void handleSave(),
            disabled: saving,
            children: saving ? t("config.savingBtn") : t("config.saveBtn")
          }
        )
      ] })
    ] }),
    showTemplateMenu ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-panel", style: { gap: 8 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-panel-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: t("config.templateTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "tw-btn tw-btn-ghost tw-btn-sm", onClick: () => setShowTemplateMenu(false), children: "\u2715" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-template-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "tw-template-card", onClick: () => handleAddTeam("software-dev"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: t("config.tplDevName") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tw-muted", children: t("config.tplDevDesc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "tw-template-card", onClick: () => handleAddTeam("stock-trading"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: t("config.tplStockName") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tw-muted", children: t("config.tplStockDesc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "tw-template-card", onClick: () => handleAddTeam("custom"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: t("config.tplCustomName") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tw-muted", children: t("config.tplCustomDesc") })
        ] })
      ] })
    ] }) : null,
    feedback ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: feedback.kind === "ok" ? "tw-consensus-card" : "tw-conflict-box", style: { padding: "7px 10px" }, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { fontSize: 12, fontWeight: 600 }, children: feedback.text }) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-panel", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-panel-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: t("config.basicInfo") }),
        draft.teams.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "tw-btn tw-btn-sm", onClick: handleDeleteActiveTeam, children: t("config.deleteTeamBtn") }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: `tw-team-meta-row ${narrow ? "narrow" : ""}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { fontSize: 11.5, fontWeight: 600 }, children: t("config.teamNameLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            "input",
            {
              className: "tw-input",
              value: activeTeam.name,
              onChange: (e) => mutateActiveTeam((team) => ({ ...team, name: e.target.value }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { fontSize: 11.5, fontWeight: 600 }, children: t("config.scenarioLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
            "select",
            {
              className: "tw-select",
              value: activeTeam.scenario,
              onChange: (e) => mutateActiveTeam((team) => ({ ...team, scenario: e.target.value })),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "software-dev", children: t("config.scenarioDev") }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "stock-trading", children: t("config.scenarioStock") }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "custom", children: t("config.scenarioCustom") })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { fontSize: 11.5, fontWeight: 600 }, children: t("config.teamDescLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            "input",
            {
              className: "tw-input",
              value: activeTeam.description,
              placeholder: t("config.teamDescPlaceholder"),
              onChange: (e) => mutateActiveTeam((team) => ({ ...team, description: e.target.value }))
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: `tw-config-grid ${narrow ? "narrow" : ""}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-panel-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: t("config.leadAndRoles") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "tw-btn tw-btn-sm", onClick: handleAddRole, children: t("config.addRoleBtn") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-lead-box", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row-between", children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tw-badge tw-badge-terracotta", children: t("config.leadBadge") }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
              "button",
              {
                type: "button",
                className: "tw-btn tw-btn-ghost tw-btn-sm",
                onClick: () => handleOpenOfferBot(
                  "__lead__",
                  activeTeam.leadRole.name || t("lane.defaultLead"),
                  activeTeam.leadRole.responsibility
                ),
                children: t("config.createBotBtn")
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row", style: { gap: 8 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
              "input",
              {
                className: "tw-input",
                style: { flex: 1, minWidth: 110 },
                placeholder: t("config.leadNamePlaceholder"),
                value: activeTeam.leadRole.name,
                onChange: (e) => mutateActiveTeam((team) => ({
                  ...team,
                  leadRole: { ...team.leadRole, name: e.target.value }
                }))
              }
            ),
            bots.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
              "select",
              {
                className: "tw-select",
                style: { flex: 1.2, minWidth: 130 },
                value: activeTeam.leadRole.botName,
                onChange: (e) => mutateActiveTeam((team) => ({
                  ...team,
                  leadRole: { ...team.leadRole, botName: e.target.value }
                })),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "", children: t("config.leadBotSelectPlaceholder") }),
                  bots.map((b) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("option", { value: b.name, children: [
                    b.name,
                    b.agent ? ` (${b.agent})` : ""
                  ] }, b.id)),
                  activeTeam.leadRole.botName && !bots.some((b) => b.name === activeTeam.leadRole.botName) ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("option", { value: activeTeam.leadRole.botName, children: [
                    activeTeam.leadRole.botName,
                    t("config.customSuffix")
                  ] }) : null
                ]
              }
            ) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
              "input",
              {
                className: "tw-input",
                style: { flex: 1.2, minWidth: 130 },
                placeholder: t("config.leadBotInputPlaceholder"),
                value: activeTeam.leadRole.botName,
                onChange: (e) => mutateActiveTeam((team) => ({
                  ...team,
                  leadRole: { ...team.leadRole, botName: e.target.value }
                }))
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            "input",
            {
              className: "tw-input",
              placeholder: t("config.leadRespPlaceholder"),
              value: activeTeam.leadRole.responsibility,
              onChange: (e) => mutateActiveTeam((team) => ({
                ...team,
                leadRole: { ...team.leadRole, responsibility: e.target.value }
              }))
            }
          )
        ] }),
        offerDraft ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-consensus-card", style: { gap: 8 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row-between", children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tw-consensus-title", children: t("config.offerTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "tw-btn tw-btn-ghost tw-btn-sm", onClick: () => setOfferDraft(null), children: "\u2715" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            "input",
            {
              className: "tw-input",
              placeholder: t("config.offerNamePlaceholder"),
              value: offerDraft.name,
              onChange: (e) => setOfferDraft((p) => p ? { ...p, name: e.target.value, preview: null } : null)
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            "input",
            {
              className: "tw-input",
              placeholder: t("config.offerPurposePlaceholder"),
              value: offerDraft.purpose,
              onChange: (e) => setOfferDraft((p) => p ? { ...p, purpose: e.target.value, preview: null } : null)
            }
          ),
          offerDraft.preview ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "tw-code", children: offerDraft.preview.commandPreview.join(" ") }) : null,
          offerDraft.resultMsg ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "tw-muted", children: offerDraft.resultMsg }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row-between", children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tw-muted", children: t("config.offerHint") }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row", style: { gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                "button",
                {
                  type: "button",
                  className: "tw-btn tw-btn-sm",
                  disabled: offerDraft.busy || !offerDraft.name.trim() || !offerDraft.purpose.trim(),
                  onClick: () => void handleRunOfferBot(true),
                  children: t("config.offerPreviewBtn")
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                "button",
                {
                  type: "button",
                  className: "tw-btn tw-btn-primary tw-btn-sm",
                  disabled: offerDraft.busy || !offerDraft.name.trim() || !offerDraft.purpose.trim(),
                  onClick: () => void handleRunOfferBot(false),
                  children: offerDraft.busy ? t("config.offerSending") : t("config.offerSendBtn")
                }
              )
            ] })
          ] })
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: activeTeam.roles.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "tw-empty", style: { padding: "16px 10px" }, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: t("config.noRoles") }) }) : activeTeam.roles.map((role, idx) => {
          const selected = role.id === activeRole?.id;
          return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
            SpotlightCard,
            {
              className: `tw-role-card ${selected ? "active" : ""}`,
              onClick: () => setSelectedRoleId(role.id),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row-between", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row", style: { gap: 6 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "tw-badge tw-px-font", children: [
                      "#",
                      idx + 1
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                      "input",
                      {
                        className: "tw-input",
                        style: { width: 130, padding: "3px 7px", fontWeight: 600 },
                        value: role.name,
                        onClick: (e) => e.stopPropagation(),
                        onChange: (e) => handleUpdateRole(role.id, { name: e.target.value })
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row", style: { gap: 4 }, onClick: (e) => e.stopPropagation(), children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "tw-btn tw-btn-ghost tw-btn-sm",
                        disabled: idx === 0,
                        title: t("config.moveUp"),
                        onClick: () => handleMoveRole(role.id, -1),
                        children: "\u2191"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "tw-btn tw-btn-ghost tw-btn-sm",
                        disabled: idx === activeTeam.roles.length - 1,
                        title: t("config.moveDown"),
                        onClick: () => handleMoveRole(role.id, 1),
                        children: "\u2193"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "tw-btn tw-btn-ghost tw-btn-sm",
                        title: t("config.deleteRole"),
                        onClick: () => handleDeleteRole(role.id),
                        children: "\u2715"
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                  "input",
                  {
                    className: "tw-input",
                    style: { padding: "4px 8px", fontSize: 12 },
                    placeholder: t("config.roleRespPlaceholder"),
                    value: role.responsibility,
                    onClick: (e) => e.stopPropagation(),
                    onChange: (e) => handleUpdateRole(role.id, { responsibility: e.target.value })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-row-between", style: { gap: 6 }, onClick: (e) => e.stopPropagation(), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
                    "select",
                    {
                      className: "tw-select",
                      style: { width: "auto", flex: 1, padding: "4px 7px", fontSize: 12 },
                      value: role.bindingMode,
                      onChange: (e) => {
                        const nextMode = e.target.value;
                        handleUpdateRole(role.id, {
                          bindingMode: nextMode,
                          boundBotName: nextMode === "virtual-worker" ? null : role.boundBotName
                        });
                      },
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "virtual-worker", children: t("config.modeVirtual") }),
                        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "existing-bot", children: t("config.modeExistingBot") })
                      ]
                    }
                  ),
                  role.bindingMode === "existing-bot" ? bots.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
                    "select",
                    {
                      className: "tw-select",
                      style: { flex: 1, padding: "4px 7px", fontSize: 12 },
                      value: role.boundBotName ?? "",
                      onChange: (e) => handleUpdateRole(role.id, { boundBotName: e.target.value || null }),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "", children: t("config.selectBotPlaceholder") }),
                        bots.map((b) => /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: b.name, children: b.name }, b.id))
                      ]
                    }
                  ) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                    "input",
                    {
                      className: "tw-input",
                      style: { flex: 1, padding: "4px 7px", fontSize: 12 },
                      placeholder: t("config.inputBotPlaceholder"),
                      value: role.boundBotName ?? "",
                      onChange: (e) => handleUpdateRole(role.id, { boundBotName: e.target.value || null })
                    }
                  ) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "tw-btn tw-btn-ghost tw-btn-sm",
                      onClick: () => handleOpenOfferBot(role.id, role.name, role.responsibility),
                      children: t("config.createRoleBotBtn")
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "tw-chip-row", children: role.repos.length > 0 ? role.repos.map((r) => /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tw-repo-chip", children: r.repoName }, r.repoPath)) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tw-muted", children: t("config.roleNoRepos") }) })
              ]
            },
            role.id
          );
        }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-panel-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
            t("config.bindDirsTitle"),
            " ",
            activeRole ? `\u2192 ${activeRole.name}` : t("config.bindDirsOptional")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "tw-btn tw-btn-sm", onClick: () => void onRescan(), disabled: scanning, children: scanning ? t("config.scanningBtn") : t("config.rescanBtn") })
        ] }),
        !activeRole ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tw-empty", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { children: t("config.selectRolePrompt") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "tw-muted", children: t("config.selectRoleHint") })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          RepoTreeSelector,
          {
            groups: mergedGroups,
            selectedPaths: selectedRepoPaths,
            onChangeSelected: handleRoleReposChange,
            testCmdByPath,
            onChangeTestCmd: handleRepoTestCmd,
            allowTestCmd: true,
            emptyText: scanning ? t("config.scanningEmpty") : t("config.noWorkspacesEmpty")
          }
        )
      ] })
    ] })
  ] }) });
}

// src/ui/team/TeamWorkbenchApp.tsx
var import_jsx_runtime10 = __toESM(require_jsx_runtime(), 1);
var THEME_STORAGE_KEY = "team-workbench:theme-pref";
var LANG_STORAGE_KEY = "team-workbench:lang";
function readStoredThemePref() {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "auto") return raw;
  } catch {
  }
  return "auto";
}
function readStoredLang() {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === "zh" || raw === "en") return raw;
  } catch {
  }
  return "zh";
}
function detectHostTheme() {
  if (typeof document !== "undefined") {
    if (document.documentElement.classList.contains("dark")) return "dark";
    if (document.documentElement.classList.contains("light")) return "light";
  }
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "dark";
}
function useViewportWidth() {
  const [width, setWidth] = (0, import_react9.useState)(() => typeof window !== "undefined" ? window.innerWidth : 1024);
  (0, import_react9.useEffect)(() => {
    const update = () => setWidth(window.innerWidth);
    window.addEventListener("resize", update);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    ro?.observe(document.documentElement);
    return () => {
      window.removeEventListener("resize", update);
      ro?.disconnect();
    };
  }, []);
  return width;
}
function TeamWorkbenchApp({ client, surface }) {
  const width = useViewportWidth();
  const narrow = isNarrowViewport(width);
  const [view, setView] = (0, import_react9.useState)("warroom");
  const [lang, setLangState] = (0, import_react9.useState)(readStoredLang);
  const [themePref, setThemePref] = (0, import_react9.useState)(readStoredThemePref);
  const [hostTheme, setHostTheme] = (0, import_react9.useState)(detectHostTheme);
  const effectiveTheme = resolveTheme(themePref, hostTheme);
  const [snapshot, setSnapshot] = (0, import_react9.useState)(null);
  const [config, setConfig] = (0, import_react9.useState)(null);
  const [groups, setGroups] = (0, import_react9.useState)([]);
  const [bots, setBots] = (0, import_react9.useState)([]);
  const [scanning, setScanning] = (0, import_react9.useState)(false);
  const [selectedDemandId, setSelectedDemandId] = (0, import_react9.useState)(null);
  const [newDemandOpen, setNewDemandOpen] = (0, import_react9.useState)(false);
  const [bannerNotice, setBannerNotice] = (0, import_react9.useState)(null);
  const [connStatus, setConnStatus] = (0, import_react9.useState)("connecting");
  const [connError, setConnError] = (0, import_react9.useState)(null);
  const [reconnectTick, setReconnectTick] = (0, import_react9.useState)(0);
  const [submittedDecisions, setSubmittedDecisions] = (0, import_react9.useState)({});
  const handleMarkDecisionSubmitted = (0, import_react9.useCallback)((record) => {
    setSubmittedDecisions((prev) => recordSubmittedNeedsYou(prev, record));
  }, []);
  const setLang = (0, import_react9.useCallback)((next) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
    }
  }, []);
  const t = (0, import_react9.useCallback)(
    (key, vars) => translate(lang, key, vars),
    [lang]
  );
  const i18nValue = (0, import_react9.useMemo)(() => ({ lang, setLang, t }), [lang, setLang, t]);
  (0, import_react9.useEffect)(() => {
    document.documentElement.dataset.theme = effectiveTheme;
  }, [effectiveTheme]);
  (0, import_react9.useEffect)(() => {
    const frame = detectOrcaFrame();
    const sub = frame?.on?.("theme", (payload) => {
      const scheme = payload?.colorScheme;
      if (scheme === "light" || scheme === "dark") setHostTheme(scheme);
    });
    const mq = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    const onMq = () => setHostTheme(detectHostTheme());
    mq?.addEventListener?.("change", onMq);
    return () => {
      sub?.dispose();
      mq?.removeEventListener?.("change", onMq);
    };
  }, []);
  const refreshSnapshot = (0, import_react9.useCallback)(async () => {
    const res = await client.request("demands.snapshot", { forceRefresh: true });
    if (res.ok) setSnapshot(res.result);
  }, [client]);
  (0, import_react9.useEffect)(() => {
    if (!snapshot) return;
    setSubmittedDecisions((prev) => pruneSyncedNeedsYou(prev, snapshot.demands));
  }, [snapshot]);
  const syncingKeys = (0, import_react9.useMemo)(
    () => Object.values(submittedDecisions).map((r) => `${r.demandId}:${r.version}:${r.submittedAt}`).sort().join("|"),
    [submittedDecisions]
  );
  (0, import_react9.useEffect)(() => {
    if (!syncingKeys) return;
    let ticks = 0;
    const MAX_TICKS = 10;
    const timer = window.setInterval(() => {
      ticks += 1;
      void refreshSnapshot();
      if (ticks >= MAX_TICKS) {
        window.clearInterval(timer);
      }
    }, 2e3);
    return () => {
      window.clearInterval(timer);
    };
  }, [syncingKeys, refreshSnapshot]);
  const scanRepos = (0, import_react9.useCallback)(async () => {
    setScanning(true);
    const res = await client.request("team.scanRepos", {});
    setScanning(false);
    if (res.ok) {
      setGroups(res.result.groups);
      setBots(res.result.bots);
    }
  }, [client]);
  (0, import_react9.useEffect)(() => {
    let active = true;
    setConnError(null);
    setConnStatus("connecting");
    const boot2 = async () => {
      const [connRes, cfgRes] = await Promise.all([
        client.connect(),
        client.request("team.getConfig", {})
      ]);
      if (!active) return;
      if (connRes.ok) {
        setSnapshot(connRes.result.snapshot);
        setConnError(null);
        setConnStatus("live");
      } else {
        setConnError(connRes.error.message || "OrcaWorld RPC unavailable");
        setConnStatus("offline");
      }
      if (cfgRes.ok) setConfig(cfgRes.result.config);
      void scanRepos();
    };
    void boot2();
    const unsubscribe = client.subscribe({
      onSnapshot: (next) => {
        if (active) setSnapshot(next);
      },
      onConfigChanged: ({ config: next }) => {
        if (active) setConfig(next);
      },
      onDemandsChanged: () => {
        if (active) void refreshSnapshot();
      },
      onConnectionChange: (status) => {
        if (!active) return;
        setConnStatus(status);
        if (status === "live") setConnError(null);
      },
      onAuthError: (message) => {
        if (!active) return;
        setConnStatus("offline");
        setConnError(message);
      }
    });
    const onBeforeUnload = () => {
      void client.disconnect();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      active = false;
      window.removeEventListener("beforeunload", onBeforeUnload);
      unsubscribe();
      void client.disconnect();
    };
  }, [client, refreshSnapshot, scanRepos, reconnectTick]);
  const toggleTheme = () => {
    const next = effectiveTheme === "light" ? "dark" : "light";
    setThemePref(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
    }
  };
  const handleOpenFullscreen = async () => {
    setBannerNotice(null);
    if (client.getDashboardUrl) {
      const url = await client.getDashboardUrl();
      if (url && client.openExternal) {
        await client.openExternal(url);
        return;
      }
    }
    setBannerNotice(t("notice.fullscreenHint"));
  };
  const needsYouCount = snapshot?.stats.needsYouCount ?? 0;
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(I18nContext.Provider, { value: i18nValue, children: /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tw-shell", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("header", { className: `tw-topbar ${narrow ? "narrow" : ""}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tw-topbar-left", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tw-brand", title: `${t("brand.guild")} \xB7 ${t("brand.sub")}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tw-brand-mark tw-px-font", "aria-hidden": "true", children: "OW" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tw-brand-copy", children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tw-brand-title tw-px-font", children: t("brand.guild") }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tw-brand-sub", children: t("brand.sub") })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("nav", { className: "tw-px-nav", "aria-label": t("nav.warroom"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
            "button",
            {
              type: "button",
              className: `tw-px-nav-btn ${view === "warroom" ? "active" : ""}`,
              onClick: () => {
                setView("warroom");
                setSelectedDemandId(null);
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: t("nav.warroom") }),
                needsYouCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tw-count-dot tw-px-font", children: needsYouCount }) : null
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
            "button",
            {
              type: "button",
              className: `tw-px-nav-btn ${view === "config" ? "active" : ""}`,
              onClick: () => {
                setView("config");
                if (groups.length === 0 && !scanning) void scanRepos();
              },
              children: t("nav.config")
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tw-top-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "button",
          {
            type: "button",
            className: "tw-btn tw-btn-primary tw-btn-sm",
            onClick: () => setNewDemandOpen(true),
            children: t("action.newDemand")
          }
        ),
        surface === "panel" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
          "button",
          {
            type: "button",
            className: "tw-btn tw-btn-sm tw-icon-compact",
            onClick: () => void handleOpenFullscreen(),
            title: t("action.fullscreenTitle"),
            "aria-label": t("action.fullscreen"),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: "\u2197" }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tw-btn-label", children: t("action.fullscreen") })
            ]
          }
        ) : null,
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "button",
          {
            type: "button",
            className: "tw-btn tw-btn-sm tw-px-font tw-util-btn",
            onClick: () => setLang(lang === "zh" ? "en" : "zh"),
            title: t("action.langToggleTitle"),
            "aria-label": t("action.langToggleTitle"),
            children: lang === "zh" ? "EN" : "\u4E2D"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
          "button",
          {
            type: "button",
            className: "tw-btn tw-btn-sm tw-icon-compact",
            onClick: toggleTheme,
            title: t("action.themeToggleTitle"),
            "aria-label": t("action.themeToggleTitle"),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: effectiveTheme === "light" ? "\u2600" : "\u263E" }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tw-btn-label", children: effectiveTheme === "light" ? t("action.themeLight") : t("action.themeDark") })
            ]
          }
        )
      ] })
    ] }),
    connError || connStatus === "offline" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tw-conn-banner", role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: connError ? t("notice.connError", { message: connError }) : t("notice.connOffline") }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "button",
        {
          type: "button",
          className: "tw-btn tw-btn-sm",
          onClick: () => setReconnectTick((n) => n + 1),
          children: t("action.retry")
        }
      )
    ] }) : null,
    bannerNotice ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tw-notice", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: bannerNotice }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "tw-btn tw-btn-ghost tw-btn-sm", onClick: () => setBannerNotice(null), children: "\u2715" })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "tw-body", children: view === "warroom" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      DemandWarRoom,
      {
        snapshot,
        config,
        narrow,
        client,
        selectedDemandId,
        submittedDecisions,
        onDecisionSubmitted: handleMarkDecisionSubmitted,
        onSelectDemand: setSelectedDemandId,
        onRefresh: refreshSnapshot,
        onOpenNewDemand: () => setNewDemandOpen(true)
      }
    ) : config ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      TeamConfigView,
      {
        client,
        config,
        narrow,
        groups,
        bots,
        scanning,
        onRescan: scanRepos,
        onConfigSaved: (saved) => setConfig(saved)
      }
    ) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "tw-empty", style: { width: "100%", justifyContent: "center" }, children: t("notice.loadingConfig") }) }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      NewDemandModal,
      {
        open: newDemandOpen,
        client,
        config,
        groups,
        onClose: () => setNewDemandOpen(false),
        onCreated: (demandId) => {
          setSelectedDemandId(demandId);
          setView("warroom");
          void refreshSnapshot();
        }
      }
    )
  ] }) });
}

// src/ui/App.tsx
var import_jsx_runtime11 = __toESM(require_jsx_runtime(), 1);
function App({ client, surface }) {
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(TeamWorkbenchApp, { client, surface });
}

// src/ui/main.tsx
var import_jsx_runtime12 = __toESM(require_jsx_runtime(), 1);
function boot() {
  const root = document.getElementById("root");
  if (!root) return;
  const surface = document.documentElement.dataset.surface ?? "panel";
  const { client, missingToken } = createTeamClient(surface);
  if (!client || missingToken) {
    root.innerHTML = '<div class="tw-empty" style="height:100%;justify-content:center;"><h3>\u7F3A\u5C11\u8BBF\u95EE\u4EE4\u724C</h3><div class="tw-muted">\u8BF7\u5728 Orca \u8BBE\u7F6E\u4E2D\u5F00\u542F Browser Dashboard\uFF0C\u5E76\u901A\u8FC7 Orca \u63D0\u4F9B\u7684\u5E26\u4EE4\u724C\u94FE\u63A5\u6253\u5F00\u72EC\u7ACB\u5927\u5C4F\u3002</div></div>';
    return;
  }
  (0, import_client.createRoot)(root).render(
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(import_react10.StrictMode, { children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(App, { client, surface }) })
  );
}
boot();
