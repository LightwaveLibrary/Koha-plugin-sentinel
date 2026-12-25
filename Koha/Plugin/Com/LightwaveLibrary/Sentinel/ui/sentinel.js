// node_modules/svelte/src/internal/shared/utils.js
var e = Array.isArray, t = Array.prototype.indexOf, n = Array.prototype.includes, r = Array.from, i = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyDescriptors, s = Object.prototype, c = Array.prototype, l = Object.getPrototypeOf, u = Object.isExtensible, d = () => {};
function f() {
	var e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
var p = 1024, m = 2048, h = 4096, g = 8192, _ = 16384, v = 32768, y = 1 << 25, b = 65536, x = 1 << 19, S = 1 << 25, C = 1 << 21, w = 1 << 22, T = 1 << 23, E = 1 << 26, ee = Symbol("$state"), D = Symbol("component"), te = Symbol("legacy props"), O = Symbol("attributes"), ne = Symbol("class"), re = Symbol("style"), ie = Symbol("text"), ae = Symbol("form reset"), oe = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml"), se = {}, k = Symbol("uninitialized");
function ce(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function le() {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var A = !1;
function ue(e) {
	A = e;
}
var j;
function de(e) {
	if (e === null) throw ce(), se;
	return j = e;
}
function fe() {
	return de(/* @__PURE__ */ ma(j));
}
function M(e) {
	if (A) {
		if (/* @__PURE__ */ ma(j) !== null) throw ce(), se;
		j = e;
	}
}
function pe(e = 1) {
	if (A) {
		for (var t = e, n = j; t--;) n = /* @__PURE__ */ ma(n);
		j = n;
	}
}
function me(e = !0) {
	for (var t = 0, n = j;;) {
		if (io(n) === 8) {
			var r = fo(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ ma(n);
		e && uo(n), n = i;
	}
}
function he(e) {
	if (!e || io(e) !== 8) throw ce(), se;
	return fo(e) ?? "";
}
// node_modules/svelte/src/internal/client/reactivity/equality.js
function ge(e) {
	return e === this.v;
}
function _e(e) {
	return !function(e, t) {
		return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
	}(e, this.v);
}
function et() {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function tt() {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function nt() {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/svelte/src/internal/shared/clone.js
var rt = [];
function it(e, t = !1, n = !1) {
	return at(e, /* @__PURE__ */ new Map(), "", rt, null, n);
}
function at(t, n, r, i, a = null, o = !1) {
	if (typeof t == "object" && t) {
		var c = n.get(t);
		if (c !== void 0) return c;
		if (t instanceof Map) return new Map(t);
		if (t instanceof Set) return new Set(t);
		if (e(t)) {
			var u = Array(t.length);
			n.set(t, u), a !== null && n.set(a, u);
			for (var d = 0; d < t.length; d += 1) {
				var f = t[d];
				d in t && (u[d] = at(f, n, r, i, null, o));
			}
			return u;
		}
		if (l(t) === s) {
			u = {}, n.set(t, u), a !== null && n.set(a, u);
			for (var p of Object.keys(t)) u[p] = at(t[p], n, r, i, null, o);
			return u;
		}
		if (t instanceof Date) return t.getTime(), structuredClone(t);
		if (typeof t.toJSON == "function" && !o) return at(t.toJSON(), n, r, i, t);
	}
	if (t instanceof EventTarget) return t;
	try {
		return structuredClone(t);
	} catch {
		return t;
	}
}
// node_modules/svelte/src/internal/client/dom/task.js
var ot = [];
function st() {
	var e = ot;
	ot = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function ct(e) {
	if (ot.length === 0 && !ar) {
		var t = ot;
		queueMicrotask(() => {
			t === ot && st();
		});
	}
	ot.push(e);
}
function lt() {
	for (; ot.length > 0;) st();
}
// node_modules/svelte/src/internal/client/reactivity/status.js
var ut = ~(m | h | p);
function dt(e, t) {
	e.f = e.f & ut | t;
}
function ft(e) {
	e.f & 512 || e.edges === null ? dt(e, p) : dt(e, h);
}
// node_modules/svelte/src/internal/client/context.js
var pt = null;
function mt(e) {
	pt = e;
}
function ht(e, t = !1, n) {
	pt = {
		p: pt,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: al,
		l: null
	};
}
function gt(e) {
	var t = pt, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) ls(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, pt = t.p, _t(e);
}
function _t(e = {}) {
	return i(e, D, { value: !0 }), e;
}
function en() {
	return !0;
}
// node_modules/svelte/src/internal/client/custom-renderer/state.js
var tn = null;
function nn(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function rn(e) {
	var t = 2 | m;
	return al !== null && (al.f |= x), {
		ctx: pt,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: ge,
		f: t,
		fn: e,
		reactions: null,
		rv: 0,
		v: k,
		wv: 0,
		parent: al,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function N(e) {
	let t = /* @__PURE__ */ rn(e);
	return cl(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function an(e) {
	let t = /* @__PURE__ */ rn(e);
	return t.equals = _e, t;
}
function on(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) nc(t[n]);
	}
}
function sn(e) {
	var t = al, n = e.parent;
	if (!hc && n !== null && e.v !== k && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), ft(e), e.v;
	ol(n);
	try {
		return on(e), mu(e);
	} finally {
		ol(t);
	}
}
function cn(e) {
	var t = e;
	if (du(t)) {
		var n = rr?.records, r = n?.get(t), i = r === void 0 ? null : lu(t);
		if (r !== void 0 && ou(r.deps, r.dv, i)) {
			if (uu(i)) return;
			n.delete(t), nd(t, r);
		} else sn(t);
	}
}
function ln(e) {
	return e;
}
function un(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && cd(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var dn = null, fn = null, pn = null, mn = null, hn = null;
function gn(e) {
	hn = e;
}
function _n(e) {
	var t = hn = {
		reverted_values: new Map(hn?.reverted_values),
		derived_cache: /* @__PURE__ */ new Map(),
		parent: hn
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function er(e) {
	for (var t = hn; t !== null; t = t.parent) t.reverted_values.delete(e), t.derived_cache.clear();
}
var tr = null, nr = null, rr = null, ir = null, ar = !1, or = null, sr = null, cr = 0, lr = null, ur = 0, dr = 1, fr = null, pr = 0, mr = [], hr = [], gr = class e {
	id = dr++;
	started = !1;
	linked = !0;
	prev = null;
	next = null;
	async_deriveds = /* @__PURE__ */ new Map();
	current = /* @__PURE__ */ new Map();
	previous = /* @__PURE__ */ new Map();
	records = null;
	folded = [];
	#e = null;
	#t = null;
	#n = /* @__PURE__ */ new Map();
	#r = [];
	#i = null;
	#a = /* @__PURE__ */ new Map();
	#o = [];
	#s = /* @__PURE__ */ new Set();
	#c = /* @__PURE__ */ new Set();
	is_fork = !1;
	merged = null;
	merge_requests = /* @__PURE__ */ new Set();
	constructor() {
		fn === null ? dn = fn = this : (fn.next = this, this.prev = fn), fn = this;
	}
	#l() {
		return !1;
	}
	#u(e) {
		if (this.#s.has(e)) return !0;
		if (this.#c.has(e)) return !1;
		if (e.f & 33554432) return !0;
		for (var t = this.folded.length - 1; t >= 0; t--) {
			var n = this.folded[t];
			if (n.#s.has(e)) return !0;
			if (n.#c.has(e)) return !1;
		}
		return !1;
	}
	is_skipped(e) {
		for (var t = e; t !== null; t = t.parent) if (this.#u(t)) return !0;
		return !1;
	}
	is_blocked_by(e, t = null) {
		return !1;
	}
	is_boundary_ready(e) {
		return !0;
	}
	skip_effect(e) {
		this.#s.add(e), this.#c.delete(e);
	}
	unskip_effect(e) {
		(this.#s.delete(e) || !this.#c.has(e) && e.f & 33554432) && this.revalidate_branch(e), this.#c.add(e);
	}
	get has_skipped_branches() {
		return this.#s.size > 0;
	}
	unskip_new_effect(e) {
		this.#c.add(e);
	}
	revalidate_branch(e) {
		for (var t = e.first; t !== null; t = t.next) {
			var n = t.f;
			!(n & 24576) && !this.#u(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, h), this.revalidate_branch(t));
		}
	}
	#d(e) {
		var t = [];
		for (let i of this.#o) if (!(i.f & 24576 || !(i.f & 6144))) {
			for (var n = i, r = !1; n.parent !== null;) if ((n = n.parent).f & 96) {
				if (n.wv === e) {
					r = !0;
					break;
				}
				n.wv = e;
			}
			r || t.push(n);
		}
		return this.#o = [], t;
	}
	#f() {
		for (var e = this; e !== null;) e = e.#p();
	}
	#p() {
		if (pn = mn = this, this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (hn?.derived_cache.clear(), this.started = !0, fr = this.id, this.#a.size > 0) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = or = [], r = [], i = sr = [];
		for (pr + 1; this.#o.length > 0;) {
			cr++ > 1e3 && (this.#C(), ei());
			var a = ++pr, o = this.#d(a);
			mr.push(o), hr.push(a);
			try {
				for (let e = 0; e < o.length; e++) {
					var s = o[e];
					s.f & 16384 || this.#m(s, n, r, a);
				}
			} catch (e) {
				let t = this.#l();
				if (t) this.#y(r), this.#y(n), this.#y(this.#o), this.#y(i);
				else {
					for (let e of this.#o) dt(e, p);
					for (let e of i) dt(e, p);
				}
				this.#o = [];
				for (let e of o) ui(e, 0);
				throw t || this.discard(), e;
			} finally {
				mr.pop(), hr.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (pn = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 1024 || c.schedule(e, h);
		}
		if (sr = or = null, this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, nn).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
			if (this.merge_requests.clear(), e.length > 0) {
				this.#y(r), this.#y(n);
				for (var l = this, u = e.length; u--;) {
					var d = e[u];
					d !== l && (d.#_(l), l = d);
				}
				return l;
			}
		}
		let f = this.#h();
		if (f) return this.#y(r), this.#y(n), f.#_(this), f;
		this.#S(!0), this.#b(this.#e);
		var m = ti, g = ni;
		try {
			ti = !0, oi(n, oi(r));
		} finally {
			ti = m, ni = g;
		}
		this.#i?.resolve();
		var _ = pn;
		if (this.#n.size === 0 && (this.#o.length === 0 || _ !== null) && this.#C(), _ !== null && hn !== null) for (let [e, t] of hn.reverted_values) _.previous.get(e)?.wv !== t.wv && hn.reverted_values.delete(e);
		return _;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : du(i) && cd(i);
				var s = i.first;
				if (s !== null) {
					i = s;
					continue;
				}
			}
			for (; i !== null;) {
				var c = i.next;
				if (c !== null) {
					i = c;
					break;
				}
				i = i.parent;
			}
		}
	}
	#h() {
		for (var e = this.prev; e !== null; e = e.prev) if (!e.is_fork && this.#g(e)) return e;
		return null;
	}
	#g(e) {
		for (let t of this.current.keys()) if (e.current.has(t)) return !0;
		return !1;
	}
	#_(e) {
		for (let t of e.merge_requests) this.merge_requests.add(t);
		e.merge_requests.clear();
		for (let [t, n] of e.current) {
			if (!this.previous.has(t)) {
				let n = e.previous.get(t);
				n && this.previous.set(t, n);
			}
			this.current.set(t, n);
		}
		for (let [t, n] of e.records ?? []) t.f & 16 || (this.records?.get(t), (this.records ??= /* @__PURE__ */ new Map()).set(t, n), e.records?.delete(t));
		if (e.#r.length > 0) {
			for (let t of e.#r) this.#r.push(t);
			e.#r.length = 0;
		}
		if (e.#a.size > 0) {
			for (let [t, n] of e.#a) this.#v(t, n);
			e.#a.clear();
		}
		let t = () => e.discard();
		this.oncommit(t), this.ondiscard(t), e.merged = this, e.#C();
	}
	#v(e, t) {
		(t === 2048 || this.#a.get(e) !== 2048) && this.#a.set(e, t);
	}
	#y(e) {
		for (var t = 0; t < e.length; t += 1) {
			var n = e[t], r = n.f & (m | h);
			r !== 0 && (this.#v(n, n.dv === null ? h : r), dt(n, p));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = si(this, e);
		a === void 0 && ((a = o?.previous.get(e)) !== void 0 || e.v === k && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & T) !== 0,
			assigned: (e.f & E) !== 0
		}), a !== void 0 && this.previous.set(e, a)), hc ? er(e) : a !== void 0 && (hn?.reverted_values.set(e, a), hn?.derived_cache.clear());
		var s = {
			v: t,
			wv: n ? e.wv : iu(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & w) !== 0
		};
		this.current.set(e, s), ti && (ni ??= /* @__PURE__ */ new Set()).add(e), tr?.set(e, s), n && nu(), nr?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && ci(e, s), n || (lr = null, ur = 0, this.mark(e, m, i), lr = null, us && di.size > 0 && fi === 0 && ea());
	}
	deactivate() {
		pn = mn = tr = nr = rr = null;
	}
	flush() {
		var e = _n(this.previous);
		try {
			this.#f();
		} finally {
			cr = 0, sr = or = ir = null, hn = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, ii?.size ? ii : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, ii?.size ? ii : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (pd(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = _n();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					hn = t.parent;
				}
			}
		}), e.clear());
	}
	settled() {
		return (this.#i ??= f()).promise;
	}
	static ensure() {
		if (pn === null) {
			let t = pn = new e();
			mn === null && !ar && ct(() => {
				t.started || t.flush();
			});
		}
		return pn;
	}
	activate() {
		pn = this, rr = this, fr !== this.id && (fr = null), tr = nr = null;
	}
	with_view(e) {
		return rr === this ? e() : li(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) {
			var i = en(), a = r.length;
			if ((ur += a) > 1e5 && lr === null && (lr = /* @__PURE__ */ new Set()), lr !== null) {
				if (lr.has(e)) return;
				lr.add(e);
			}
			for (var o = 0; o < a; o++) {
				var s = r[o], c = s.f;
				if (i || s !== al) {
					var l = (c & m) === 0;
					if (us && c & 131072) this.is_fork || (l && dt(s, t), di.add(s));
					else if (c & 2) {
						l && dt(s, t);
						var u = s;
						nr?.delete(u), this.mark(u, h, n);
					} else if (l) {
						var d = s;
						c & 16 && ri !== null && (dt(d, t), ri.add(d)), n === null ? this.schedule(d, t) : (dt(d, t), n.push(d));
					}
				}
			}
		}
	}
	schedule(e, t) {
		ir = e, mn === this || !this.started && !this.is_fork && e === tl || !this.started && !this.is_fork && this.prev === null && this.next === null && rr === null ? this.#x(e, t) : (e.f & 2097152 || (t = h), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || dt(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && nd(n, r), id(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? dn = t : e.next = t, t === null ? fn = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function _r(e) {
	var t = ar, n = rr === pn ? null : rr;
	ar = !0;
	try {
		var r;
		for (e && (_r(), r = e());;) {
			if (lt(), pn === null) return r;
			pn.flush();
		}
	} finally {
		ar = t, rr = n;
	}
}
function ei() {
	try {
		et();
	} catch (e) {
		is(e, ir);
	}
}
var ti = !1, ni = null, ri = null, ii = null;
function ai(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function oi(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !pn?.is_skipped(i) && !ai(i) && du(i)) {
			ri = /* @__PURE__ */ new Set();
			var a = pl;
			if (cd(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && ic(i), ri?.size > 0) {
				var o = hn;
				t !== null && _n(t);
				var s = ii;
				ii = new Map(t);
				try {
					for (let e of ri) {
						if (e.f & 24576 || pn?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) ri.has(n) && (ri.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || pn?.is_skipped(n) || cd(n);
						}
					}
				} finally {
					ii = s, ri?.clear(), hn = o;
				}
			}
			if (pl !== a && pn !== null && ni !== null) for (let e of ni) {
				var c = pn.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		ni?.clear();
	}
	return ri = null, t;
}
function si(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function ci(e, t) {
	nu(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | T : e.f & ~T, e.f & 2 && (e.f |= E, ft(e));
}
function li(e) {
	var t = tr, n = nr, r = rr;
	tr = nr = rr = null;
	try {
		return e();
	} finally {
		tr = t, nr = n, rr = r;
	}
}
function ui(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		dt(e, p);
		for (var n = e.first; n !== null;) ui(n, t), n = n.next;
	}
}
// node_modules/svelte/src/internal/client/reactivity/sources.js
var di = /* @__PURE__ */ new Set(), fi = 0;
function pi(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: ge,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function P(e, t) {
	let n = pi(e, t);
	return cl(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function mi(e, t = !1, n = !0) {
	let r = pi(e);
	return t || (r.equals = _e), r;
}
function hi(e) {
	tl !== null && (!rl || tl.f & 131072) && en() && tl.f & 4325394 && (sl === null || !sl.has(e)) && function() {
		throw Error("https://svelte.dev/e/state_unsafe_mutation");
	}();
}
function F(e, t, n = !1) {
	return hi(e), gi(e, t, n);
}
function gi(e, t, n = !1) {
	return _i(e, n ? aa(t) : t, sr);
}
function _i(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = tr?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = gr.ensure();
		(e.f & 67110914) == 2050 && sn(e), a.capture(e, t, r, !1, n), en() && al !== null && al.f & 1024 && !(al.f & 96) && (fl === null ? function(e) {
			fl = e;
		}([e]) : fl.push(e));
	} else hc && er(e);
	return t;
}
function ea() {
	li(ta);
}
function ta() {
	for (let e of di) {
		e.f & 1024 && dt(e, h);
		let t;
		try {
			t = du(e);
		} catch {
			t = !0;
		}
		t && cd(e);
	}
	di.clear();
}
function na(e) {
	gi(e, e.v + 1);
}
function ra(e) {
	return (tr?.get(e) ?? e).v;
}
function ia(e) {
	return ((hc && e.wv <= gc ? hn?.reverted_values.get(e) : void 0) ?? tr?.get(e) ?? e).v;
}
function aa(t) {
	if (typeof t != "object" || !t || ee in t || D in t) return t;
	let n = l(t);
	if (n !== s && n !== c) return t;
	var r = /* @__PURE__ */ new Map(), i = e(t), o = /* @__PURE__ */ P(0), u = null, d = hl, f = (e) => {
		if (hl === d) return e();
		var t = tl, n = hl;
		il(null), gl(d);
		var r = e();
		return il(t), gl(n), r;
	};
	i && r.set("length", /* @__PURE__ */ P(t.length, u));
	var p = (e, t) => f(() => {
		var e = t?.writable ? t.value : k, n = /* @__PURE__ */ P(e, u);
		try {
			n.v = aa(e);
		} catch {}
		return n;
	});
	return new Proxy(t, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || function() {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), hi(o);
			var i = r.get(t);
			return i === void 0 ? f(() => {
				var e = /* @__PURE__ */ P(n.value, u);
				return r.set(t, e), e;
			}) : gi(i, n.value, !0), !0;
		},
		deleteProperty(e, t) {
			hi(o);
			var n = r.get(t);
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && (gi(n, k), na(o)), !0;
		},
		get(e, n, i) {
			if (n === ee) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => /* @__PURE__ */ P(aa(s ? e[n] : k), u)), r.set(n, o)), o !== void 0) {
				var c = V(o);
				return c === k ? void 0 : c;
			}
			return Reflect.get(e, n, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var n = Reflect.getOwnPropertyDescriptor(e, t), i = r.get(t);
			if (i !== void 0) {
				var a = V(i);
				if (a === k) return;
				if (n && "value" in n) n.value = a;
				else return {
					enumerable: !0,
					configurable: !0,
					value: a,
					writable: !0
				};
			}
			return n;
		},
		has(e, t) {
			if (t === ee) return !0;
			var n = r.get(t), i = n === void 0 && Reflect.has(e, t);
			return n !== void 0 || (al !== null || tl !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => /* @__PURE__ */ P(i ? aa(e[t]) : k, u)), r.set(t, n)), V(n) !== k) : i;
		},
		set(e, t, n, s) {
			hi(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < ra(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && gi(d, k);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), gi(c, aa(n)), r.set(t, c));
			else {
				l = ra(c) !== k;
				var h = f(() => aa(n));
				gi(c, h);
			}
			if (m?.set && m.set.call(s, n), !l) {
				if (i && typeof t == "string") {
					var g = r.get("length"), _ = Number(t);
					Number.isInteger(_) && _ >= ra(g) && gi(g, _ + 1);
				}
				na(o);
			}
			return !0;
		},
		ownKeys(e) {
			V(o);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = r.get(e);
				return t === void 0 || ia(t) !== k;
			});
			for (var [n, i] of r) ia(i) !== k && !(n in e) && t.push(n);
			return t;
		},
		setPrototypeOf() {
			throw Error("https://svelte.dev/e/state_prototype_fixed");
		}
	});
}
function oa(e) {
	try {
		if (typeof e == "object" && e && ee in e) return e[ee];
	} catch {}
	return e;
}
function sa(e, t) {
	return Object.is(oa(e), oa(t));
}
// node_modules/svelte/src/internal/client/dom/operations.js
var ca, la = tt, ua = tt;
function da() {
	return document.createTextNode("");
}
function fa() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function pa(e) {
	return la.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function ma(e) {
	return ua.call(e);
}
function I(e, t) {
	if (!A) return /* @__PURE__ */ pa(e);
	var n = /* @__PURE__ */ pa(j);
	if (n === null) n = co(j, da());
	else if (t && io(n) !== 3) {
		var r = da();
		return lo(n, r), de(r), r;
	}
	return t && ro(n), de(n), n;
}
function L(e, t = !1) {
	if (!A) {
		var n = /* @__PURE__ */ pa(e);
		return n instanceof Comment && fo(n) === "" ? /* @__PURE__ */ ma(n) : n;
	}
	if (t) {
		if (io(j) !== 3) {
			var r = da();
			return j && lo(j, r), de(r), r;
		}
		ro(j);
	}
	return j;
}
function R(e, t = !1) {
	if (!A) return /* @__PURE__ */ pa(e);
	var n = I(e, t);
	return M(e), n;
}
function z(e, t = 1, n = !1) {
	let r = A ? j : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ ma(r);
	if (!A) return r;
	if (n) {
		if (io(r) !== 3) {
			var a = da();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : lo(r, a), de(a), a;
		}
		ro(r);
	}
	return de(r), r;
}
function ha(e) {
	e.textContent = "";
}
function ga() {
	return ii !== null && (al.f & v) !== 0;
}
function _a(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function eo() {
	return document.createDocumentFragment();
}
function to(e = "") {
	return document.createComment(e);
}
function no(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function ro(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && io(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function io(e) {
	if (e != null) return e.nodeType;
}
function ao(e) {
	return e.nodeName;
}
function oo(e) {
	return e.lastChild;
}
function so(e) {
	return e.parentNode;
}
function co(e, t) {
	return e.appendChild(t);
}
function lo(e, t) {
	e.before(t);
}
function uo(e) {
	e.remove();
}
function fo(e) {
	return e.nodeValue;
}
function po(e, t) {
	return e.getAttribute(t);
}
function mo(e, t) {
	e.removeAttribute(t);
}
function ho(e, t) {
	return e.hasAttribute(t);
}
function go(e, t) {
	return document.importNode(e, t);
}
function _o(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function es(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function ts(e, t) {
	e.style.removeProperty(t);
}
function ns(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/svelte/src/internal/client/error-handling.js
function rs(e) {
	var t = al;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	is(e, t);
}
function is(e, t) {
	if (e === se) throw e;
	if (!(t !== null && t.f & 16384)) {
		for (; t !== null;) {
			if (t.f & 128 && !(t.f & 33570816)) {
				if (!(t.f & 32768)) throw e;
				try {
					t.b.error(e);
					return;
				} catch (t) {
					e = t;
				}
			}
			t = t.parent;
		}
		throw e;
	}
}
// node_modules/svelte/src/internal/client/reactivity/effects.js
function as(e) {
	al === null && (tl === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}(e), function() {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), hc && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}(e);
}
function os(e, t) {
	var n = al;
	n !== null && n.f & 8192 && (e |= g);
	var r = {
		ctx: pt,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | m | 512,
		first: null,
		fn: t,
		last: null,
		next: null,
		parent: n,
		b: n && n.b,
		prev: null,
		teardown: null,
		wv: 0,
		ac: null,
		r: tn
	}, i = r;
	if (e & 4) or === null ? gr.ensure().schedule(r, m) : or.push(r);
	else if (t !== null) {
		try {
			cd(r);
		} catch (e) {
			throw nc(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= b));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), tl !== null && tl.f & 2 && !(e & 64))) {
		var a = tl;
		(a.effects ??= []).push(i);
	}
	return r;
}
function ss(e) {
	let t = os(8, null);
	return dt(t, p), t.teardown = e, t;
}
function cs(e) {
	as("$effect");
	var t = al.f;
	if (!tl && t & 32 && pt !== null && !pt.i) {
		var n = pt;
		(n.e ??= []).push(e);
	} else return ls(e);
}
function ls(e) {
	return os(4, e);
}
var us = !1;
function ds(e) {
	gr.ensure();
	let t = os(64 | x, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? ac(t, () => {
			nc(t), n(void 0);
		}) : (nc(t), n(void 0));
	});
}
function fs(e) {
	return os(4, e);
}
function ps(e, t = 0) {
	return os(8 | t, e);
}
function B(e, t = [], n = [], r = []) {
	(function(e, t, n, r) {
		r(t.map(en() ? rn : an));
	})(r, t, n, (t) => {
		os(8, () => {
			e(...t.map(V));
		});
	});
}
function ms(e, t = 0) {
	return os(16 | t, e);
}
function hs(e) {
	return os(32 | x, e);
}
function gs(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = hc, r = gc, i = hn, a = tl;
		_c(!0), il(null);
		try {
			t.call(null);
		} catch (t) {
			is(t, e.parent);
		} finally {
			_c(n, r), gn(i), il(a);
		}
	}
}
function _s(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && ic(r), tc(r)) : nc(r, t), r = i;
	}
}
function ec(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (ic(t), tc(t)) : t.f & 32 || nc(t), t = n;
	}
}
function tc(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = hr.length - 1; t >= 0; t--) e.wv >= hr[t] && mr[t].push(e);
	}(e);
}
function nc(e, t = !0) {
	var n = !1;
	try {
		(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (rc(e.nodes.start, e.nodes.end), n = !0), e.f |= y, _s(e, t && !n), sd(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		gs(e);
	} finally {}
	e.f ^= y, e.f |= _;
	var i = e.parent;
	i !== null && i.first !== null && ic(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function rc(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ ma(e);
		uo(e), e = n;
	}
}
function ic(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function ac(e, t, n = !0) {
	var r = [];
	e.f |= 256, oc(e, r, !0);
	var i = () => {
		n && nc(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = hn, s = () => {
			if (!--a) {
				var e = hn;
				try {
					o && (o.derived_cache.clear(), gn(o)), i();
				} finally {
					o && gn(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function oc(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= g;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 33554496)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				oc(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function sc(e) {
	if (e.f & 8448) {
		var t = (e.f & S) === 0;
		t && (e.f &= -257), cc(e, !0, t);
	}
}
function cc(e, t, n) {
	e.f &= ~g, e.f & 1024 || gr.ensure().schedule(e, h);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 33554752 || cc(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function lc(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ ma(n);
			co(t, n), n = i;
		}
	} finally {}
}
// node_modules/svelte/src/internal/client/legacy.js
var uc = null, dc = !1;
function fc() {
	dc || (dc = !0, _o(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[ae]?.();
		});
	}, { capture: !0 }));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function pc(e) {
	var t = tl, n = al;
	il(null), ol(null);
	try {
		return e();
	} finally {
		il(t), ol(n);
	}
}
function mc(e, t, n, r = n) {
	e.addEventListener(t, () => pc(n));
	let i = e[ae];
	e[ae] = i ? () => {
		i(), r(!0);
	} : () => r(!0), fc();
}
// node_modules/svelte/src/internal/client/runtime.js
var hc = !1, gc = 0;
function _c(e, t = pl) {
	hc = e, gc = t;
}
var el = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, tl = null, nl = null, rl = !1;
function il(e) {
	tl = e;
}
var al = null;
function ol(e) {
	al = e;
}
var sl = null;
function cl(e) {
	tl !== null && (tl.f & 2097152 || tl.f & 2) && (sl ??= /* @__PURE__ */ new Set()).add(e);
}
var ll = null, ul = 0, dl = null, fl = null, pl = 1, ml = 0, hl = ml;
function gl(e) {
	hl = e;
}
var _l = 0, eu = null, tu = 0;
function nu() {
	_l !== 0 && (eu?.clear(), tu++);
}
function ru() {
	_l = 0, eu = null;
}
function iu(e = !1) {
	return e || nu(), ++pl;
}
function au(e) {
	return tr === null ? (cn(e), e.wv) : e.f & 2 ? ln(e).wv : (tr.get(e) ?? e).wv;
}
function ou(e, t, n = null) {
	if (e !== null) {
		_l !== 0 && tr !== null && (_l += t.length) > 1e5 && (eu ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = au(e[r]);
			if (uu(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function su(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (uu(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (tr === null ? cn(a) : o = ln(a), uu(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (su(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (au(a) > t) return !0;
	}
	return !1;
}
function cu(e) {
	return !!(e.f & 4194320) && rr?.get_record(e) || e;
}
function lu(e) {
	var t = e.f & 2 ? e.parent : e;
	return uu(t) ? null : t;
}
function uu(e) {
	return e !== null && !!(e.f & 16384);
}
function du(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = lu(e);
	if (t & 67108864) {
		if (su(e.deps, e.wv, n)) return !0;
	} else {
		var r = cu(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (tr === null) {
			var o = _l !== 0, s = tu;
			if (o && (_l += a.length) > 1e5 && (eu ??= /* @__PURE__ */ new Map(), !(t & 512) && eu.get(e) === null)) return !1;
			if (!ou(i, a, n)) return !0;
			o && (t & 514) == 2 && s === tu && !uu(n) && eu?.set(e, null);
		} else if (!ou(i, a, n)) return !0;
	}
	return uu(n) || t & 512 && dt(e, p), !1;
}
function fu(e, t, n) {
	var r = e.reactions;
	if (r !== null && !(sl !== null && sl.has(e))) for (var i = n === void 0 ? m : h, a = 0; a < r.length; a++) {
		var o = r[a];
		if (o.f & 2) {
			var s = o;
			if ((n ??= /* @__PURE__ */ new Set()).has(s)) continue;
			n.add(s), fu(s, t, n);
		} else t === o && gr.ensure().schedule(t, i);
	}
}
var pu = null;
function mu(e) {
	var t = ll, n = ul, r = dl, i = fl, a = tl, o = nl, s = sl, c = pt, l = rl, u = hl, d = e.f;
	ll = null, ul = 0, fl = dl = null, tl = d & 96 ? null : e, sl = null, nl = e, mt(e.ctx), rl = !1, hl = ++ml;
	var f = pu;
	pu = null;
	try {
		e.f |= C;
		var p = (0, e.fn)();
		if (e.f |= v, hu(e, d, p, !1), en() && fl !== null && !rl && (ll !== null || ul > 0) && !(e.f & 6146)) for (var m = 0; m < fl.length; m++) fu(fl[m], e);
		return a !== null && a !== e && fl !== null && (i === null ? i = fl : i.push(...fl)), p;
	} catch (t) {
		var h = t;
		try {
			h = rs(t);
		} finally {
			hu(e, d, h, h === t);
		}
		return h;
	} finally {
		if (pu?.signal, o !== null && o !== e) {
			if (ml++, o.deps !== null) for (let e = 0; e < n; e += 1) o.deps[e].rv = ml;
			if (t !== null) for (let e of t) e.rv = ml;
		}
		e.f ^= C, ll = t, ul = n, dl = r, fl = i, tl = a, nl = o, sl = s, mt(c), rl = l, hl = u, pu = f;
	}
}
function hu(e, t, n, r) {
	var i = e.deps, a = ul + (ll === null ? 0 : ll.length), o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && hc) {
			for (var s = 0, c = 0; c < a; c++) {
				var l = c < ul ? i[c] : ll[c - ul];
				s = Math.max(s, fd(l));
			}
			el = {
				v: n,
				wv: s,
				e: r,
				assigned: (t & E) !== 0
			};
		} else if (t & 2 && tr === null && dn !== null && dn.next !== null && ed(e, t), ll === null && tr === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var u = 0; u < a; u++) o[u] = i[u].wv;
			o.length !== a && (o.length = a), t & 2 && gu(e, n, r);
		} else _u(e, t, a, n, r);
	}
}
function gu(e, t, n) {
	var r = e.f & ~E;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = iu(!0), r = n ? r | T : r & ~T), e.f = r, ft(e);
}
function _u(e, t, r, i, a) {
	var o = !(t & 4194304) && (t & 32784) != 32784 ? !1 : rr !== null && rr === pn;
	if (tr !== null && t & 2) {
		var s = tr.get(e);
		s !== void 0 && s.wv !== e.wv && (o = !0);
	}
	var c = e.deps, l = c;
	(ll !== null || ul !== c?.length) && (l = ul === 0 ? ll : c.slice(0, ul).concat(ll ?? []));
	for (var u = !o && tr === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
		var f = l[d];
		u[d] = td(f), tr !== null && t & 2 && (u[d] !== f.wv || (f.f & 1026) == 2) && (o = !0);
	}
	u.length !== r && (u.length = r), !o && tr !== null && t & 2 && ed(e, t);
	var p = o || rd(e), m = tl !== null && !rl && !!(e.f & 512), h = e.edges;
	if (o && h !== null) {
		if (ll !== null) {
			e.edges = h = h.slice();
			for (f of ll) n.call(h, f) || (h.push(f), m && (f.reactions ??= []).push(e));
		}
	} else if (!p && h === c) {
		if (h !== null) for (d = ul; d < h.length; d++) od(e, h[d]);
		if (m && ll !== null) for (f of ll) (f.reactions ??= []).push(e);
		e.edges = l;
	} else {
		var g = new Set(l);
		if (p) for (var _ = dn; _ !== null; _ = _.next) for (f of _.records?.get(e)?.deps ?? []) g.add(f);
		var v = p ? Array.from(g) : l;
		for (f of h ?? []) g.delete(f) || od(e, f);
		if (m) for (f of g) (f.reactions ??= []).push(e);
		e.edges = v;
	}
	if (o) {
		var y = rr;
		(y.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: l,
			dv: u,
			v: i,
			e: a,
			wv: function(e, t, n, r) {
				return e.wv;
			}(e, y, i, a),
			ac: pu
		} : {
			deps: l,
			dv: u,
			ac: pu
		});
	} else e.deps = l, e.dv = u, t & 2 && (gu(e, i, a), rr?.records?.delete(e));
}
function ed(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = dn; i !== null; i = i.next) i !== rr && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & T) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function td(e) {
	if (tr === null) return e.wv;
	if (e.f & 2) {
		var t = nr.get(e);
		return t === void 0 ? dl?.get(e) ?? -1 : t.wv;
	}
	return (tr.get(e) ?? e).wv;
}
function nd(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | T : n.f & ~T) & ~E, ft(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function rd(e) {
	for (var t = dn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function id(e) {
	var t = e.edges, r = e.deps;
	if (!(t === r || rd(e))) {
		for (var i of t) r !== null && n.call(r, i) || od(e, i);
		e.edges = r;
	}
}
function ad(e, t) {
	var r = e.reactions ??= [];
	n.call(r, t) || r.push(t);
}
function od(e, r) {
	let i = r.reactions;
	if (i !== null) {
		var a = t.call(i, e);
		if (a !== -1) {
			var o = i.length - 1;
			o === 0 ? i = r.reactions = null : (i[a] = i[o], i.pop());
		}
	}
	if (i === null && r.f & 2 && (ll === null || !n.call(ll, r))) {
		var s = r;
		s.f & 512 && (s.f ^= 512, nr?.delete(s)), s.v !== k && ft(s), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), sd(t), _s(t));
		}(s), sd(s);
	}
}
function sd(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) od(e, t[n]);
}
function cd(e) {
	var t = e.f;
	if (!(t & 16384)) {
		dt(e, p);
		var n = al;
		al = e;
		try {
			if (t & 16777232 ? ec(e) : _s(e), gs(e), e.f & 16384) return;
			var r = mu(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = pl);
		} finally {
			al = n;
		}
	}
}
async function ld() {
	await Promise.resolve(), function(e) {
		return _r(e);
	}();
}
function V(e) {
	var t = e.f, r = !!(t & 2), i = !1;
	uc?.add(e);
	var a = null;
	if (tl !== null && !rl && !(al !== null && al.f & 16384) && (sl === null || !sl.has(e))) {
		i = r && !(e.f & 512) && !!(tl.f & 512);
		var o = tl.deps;
		if (tl.f & 2097152) e.rv < ml && (e.rv = ml, ll === null && o !== null && o[ul] === e ? ul++ : ll === null ? ll = [e] : ll.push(e));
		else {
			a = tl;
			var s = tl.edges;
			s !== null && n.call(s, e) || (tl.edges = s === null ? [e] : [...s, e]), ad(e, tl);
		}
	}
	if (hc) {
		var c = dd(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (r) {
		var u = e, d = (u.f & v) === 0;
		if (i && (u.f |= 512), !(t & 512) && !d && _l === 0) {
			_l = 1;
			try {
				tr === null ? cn(u) : l = ln(u);
			} finally {
				ru();
			}
		} else tr === null ? cn(u) : l = ln(u);
		if (l !== void 0 && !(u.f & 512) && tl !== null && !rl && tl.f & 2097152) {
			var f = (dl ??= /* @__PURE__ */ new Map()).get(u);
			dl.set(u, f === void 0 || f === l.wv ? l.wv : -1);
		}
		i && !d && (un(u), ud(u));
	} else tr !== null && (l = tr.get(e));
	if (a !== null && function(e, t, r) {
		var i = cu(e), a = i.deps;
		i.dv === null || a !== null && n.call(a, t) || (i.deps = a === null ? [t] : [...a, t], i.dv.push(r));
	}(a, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function ud(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) ad(t, e), t.f & 2 && !(t.f & 512) && (un(t), ud(t));
}
function dd(e) {
	var t = e.wv > gc ? void 0 : hn?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (hn ?? _n()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? tr?.get(n), o = a === void 0 ? (n.f & E) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & T) !== 0,
		assigned: (n.f & E) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = fd(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (sn(n), i = el, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function fd(e) {
	return (dd(e) ?? tr?.get(e) ?? e).wv;
}
function pd(e) {
	var t = rl;
	try {
		return rl = !0, e();
	} finally {
		rl = t;
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var md = ["touchstart", "touchmove"];
function hd(e) {
	return md.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var gd = Symbol("events"), _d = Symbol("propagation stopped at"), ef = /* @__PURE__ */ new Set(), tf = /* @__PURE__ */ new Set();
function nf(e, t, n, r = {}) {
	var i = tn != null;
	function a(...e) {
		if (i) return pc(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || uf.call(t, a), r.capture || a[_d] !== t) return pc(() => n?.call(this, a));
	}
	return _o(t, e, a, r), a;
}
function rf(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = nf(e, t, n, a);
	tn == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && ss(() => {
		{
			let n = t, r = e, i = o, s = a;
			n.removeEventListener(r, i, s);
		}
	});
}
function H(e, t, n) {
	(t[gd] ??= {})[e] = n;
}
function af(e) {
	for (var t = 0; t < e.length; t++) ef.add(e[t]);
	for (var n of tf) n(e);
}
var of = /* @__PURE__ */ new Map();
function sf(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (!t.has(i)) {
				t.add(i);
				var a = hd(i);
				for (let t of [e, document]) {
					var o = of.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), of.set(t, o));
					var s = o.get(i);
					s === void 0 ? (t.addEventListener(i, uf, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(r(ef)), tf.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = of.get(t), a = i.get(r);
			--a == 0 ? (t.removeEventListener(r, uf), i.delete(r), i.size === 0 && of.delete(t)) : i.set(r, a);
		}
		tf.delete(n);
	};
}
var cf = null, lf = !1;
function uf(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[_d] === t)) {
		n || delete e[_d];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		cf = e, lf || (lf = !0, setTimeout(() => {
			lf = !1, cf = null;
		}));
		var c = 0, l = cf === e && e[gd];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[gd] = t;
				return;
			}
			var d = o.indexOf(t);
			if (d === -1) return;
			u <= d && (c = u);
		}
		if ((s = o[c] || e.target) !== t) {
			i(e, "currentTarget", {
				configurable: !0,
				get() {
					return s || r;
				}
			});
			var f = tl, p = al;
			il(null), ol(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[gd]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[_d] = t);
						break;
					}
					c++, s = c < o.length ? o[c] : null;
				}
				if (m) {
					for (let e of h) queueMicrotask(() => {
						throw e;
					});
					throw m;
				}
			} finally {
				s = null, e[gd] = t, delete e.currentTarget, il(f), ol(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var df = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function ff(e) {
	var t, n = _a("template");
	return function(e, t) {
		e.innerHTML = t;
	}(n, (t = e.replaceAll("<!>", "<!---->"), df?.createHTML(t) ?? t)), n.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function pf(e, t) {
	var n = al;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function U(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (A) return pf(j, null), j;
		r === void 0 && (r = ff(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ pa(r)));
		var t = go(r, !0);
		return n ? pf(/* @__PURE__ */ pa(t), oo(t)) : pf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function mf(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (A) return pf(j, null), j;
		if (!o) {
			var e = /* @__PURE__ */ pa(ff(a));
			if (i) for (o = eo(); /* @__PURE__ */ pa(e);) co(o, /* @__PURE__ */ pa(e));
			else o = /* @__PURE__ */ pa(e);
		}
		var t = go(o, !0);
		return i ? pf(/* @__PURE__ */ pa(t), oo(t)) : pf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function hf(e, t) {
	return /* @__PURE__ */ mf(e, t, "svg");
}
function gf(e = "") {
	if (!A) {
		var t = function(e) {
			return document.createTextNode(e);
		}(e + "");
		return pf(t, t), t;
	}
	var n = j;
	return io(n) === 3 ? ro(n) : (lo(n, n = da()), de(n)), pf(n, n), n;
}
function _f() {
	if (A) return pf(j, null), j;
	var e = eo(), t = to(""), n = fa();
	return co(e, t), co(e, n), pf(t, n), e;
}
function W(e, t) {
	if (A) {
		var n = al;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = j), fe();
	} else e !== null && lo(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var ep = b | x, tp = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = A ? j : null;
	#n;
	#r;
	#i;
	#a = null;
	#o = null;
	#s = null;
	#c = null;
	local_pending_count = 0;
	#l = [];
	effect_pending = null;
	effect_pending_subscriber = null;
	constructor(e, t, n, r) {
		this.#e = e, this.#n = t, this.#r = (e) => {
			var t = al;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = al.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = ms(() => {
			if (A) {
				let e = he(this.#t);
				if (fe(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, ep), A && (this.#e = j);
	}
	#u() {
		var e = A;
		try {
			this.#a = hs(() => this.#r(this.#e));
		} catch (t) {
			e && ue(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		ct(r), t && (this.#s = hs(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? le() : (t = !0, n && nt(), this.#s !== null && ac(this.#s, () => {
				this.#s = null;
			}), this.#h(() => {
				this.#m();
			})));
		};
		return {
			reset: r,
			invoke_onerror: () => {
				if (!this.#p()) try {
					n = !0, this.#n.onerror?.(e, r), n = !1;
				} catch (e) {
					is(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (_ | y)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = hs(() => {
				this.#r(this.#e);
			}), gr.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = al, n = tl, r = pt;
		ol(this.#i), il(this.#i), mt(this.#i.ctx);
		try {
			return gr.ensure().with_view(e);
		} finally {
			ol(t), il(n), mt(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && ac(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			lo(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) dt(t, m), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function G(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[ie] ??= fo(e)) && (e[ie] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function np(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = ds(() => {
		var o = n ?? co(t, fa());
		new tp(o, { pending: () => {} }, (t) => {
			ht({});
			var n = pt;
			if (a && (n.c = a), i && (r.$$events = i), A && pf(t, null), l = e(t, r) || _t(), A && (al.nodes.end = j, j === null || io(j) !== 8 || fo(j) !== "]")) throw ce(), se;
			gt();
		}, s);
		var u = c ? null : sf(t);
		return () => {
			if (u?.(), o !== n) {
				var e = so(o);
				e && function(e, t) {
					return e.removeChild(t);
				}(e, o);
			}
		};
	});
	return rp.set(l, u), l;
}
var rp = /* @__PURE__ */ new WeakMap(), ip = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = tn;
	}
	#o = (e) => {
		if (this.#e.has(e)) try {
			var t = this.#e.get(e), n = this.#t.get(t);
			if (n) sc(n), this.#r.delete(t);
			else {
				var r = this.#n.get(t);
				r && (this.#t.set(t, r.effect), this.#n.delete(t), uo(oo(r.fragment)), lo(this.anchor, r.fragment), n = r.effect, n.f &= ~S, sc(n));
			}
			this.#s(e);
			for (let [e, r] of this.#t) {
				if (e === t || this.#r.has(e)) continue;
				let i = () => {
					if (Array.from(this.#e.values()).includes(e)) {
						var t = eo();
						lc(r, t), r.f |= S, sc(r), co(t, fa()), this.#n.set(e, {
							effect: r,
							fragment: t
						});
					} else nc(r);
					this.#r.delete(e), this.#t.delete(e);
				};
				this.#i || !n ? (this.#r.add(e), ac(r, i, !1)) : i();
			}
		} finally {}
	};
	#s = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (nc(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = pn, r = ga();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = eo(), a = fa();
				co(i, a);
				var o = hs(() => t(a));
				o.f |= S, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, hs(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), A && (this.anchor = j), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			n.oncommit(this.#o), n.ondiscard(this.#s);
		} else if (this.#o(n), n !== null && n.has_skipped_branches) {
			var s = this.#t.get(e);
			s !== void 0 && n.unskip_effect(s);
		}
	}
};
// node_modules/svelte/src/internal/client/dom/blocks/if.js
function K(e, t, n = !1) {
	var r;
	A && (r = j, fe());
	var i = new ip(e);
	function a(e, t) {
		if (A) {
			var n = he(r);
			if (e !== parseInt(n.substring(1))) {
				var a = me();
				de(a), i.anchor = a, ue(!1), i.ensure(e, t), ue(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	ms(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? b : 0);
}
// node_modules/svelte/src/internal/client/dom/blocks/key.js
var ap = Symbol("NaN");
function op(e, t, n) {
	A && fe();
	var r = new ip(e), i = !en();
	ms(() => {
		var e = t();
		e !== e && (e = ap), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// node_modules/clsx/dist/clsx.mjs
function sp(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = sp(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
// node_modules/svelte/src/internal/shared/attributes.js
function cp(e) {
	return typeof e == "object" ? function() {
		for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = sp(e)) && (r && (r += " "), r += t);
		return r;
	}(e) : e ?? "";
}
var lp = [..." 	\n\r\f\xA0\v\ufeff"];
function up(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) {
		for (var i of Object.keys(n)) if (n[i]) r = r ? r + " " + i : i;
		else if (r.length) for (var a = i.length, o = 0; (o = r.indexOf(i, o)) >= 0;) {
			var s = o + a;
			(o === 0 || lp.includes(r[o - 1])) && (s === r.length || lp.includes(r[s])) ? r = (o === 0 ? "" : r.substring(0, o)) + r.substring(s + 1) : o = s;
		}
	}
	return r === "" ? null : r;
}
function dp(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function fp(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function pp(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
			var a = !1, o = 0, s = !1, c = [];
			r && c.push(...Object.keys(r).map(fp)), i && c.push(...Object.keys(i).map(fp));
			var l = 0, u = -1;
			let t = e.length;
			for (var d = 0; d < t; d++) {
				var f = e[d];
				if (s ? f === "/" && e[d - 1] === "*" && (s = !1) : a ? a === f && (a = !1) : f === "/" && e[d + 1] === "*" ? s = !0 : f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" && o--, !s && a === !1 && o === 0) {
					if (f === ":" && u === -1) u = d;
					else if (f === ";" || d === t - 1) {
						if (u !== -1) {
							var p = fp(e.substring(l, u).trim());
							if (!c.includes(p)) {
								f !== ";" && d++;
								var m = e.substring(l, d).trim();
								n += " " + m + ";";
							}
						}
						l = d + 1, u = -1;
					}
				}
			}
		}
		return r && (n += dp(r)), i && (n += dp(i, !0)), (n = n.trim()) === "" ? null : n;
	}
	return e == null ? null : String(e);
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function mp(e, t) {
	return t;
}
function hp(e, t, n) {
	for (var i = [], a = t.length, o, s = 0; s < a; s++) {
		let n = t[s];
		ac(n, () => {
			if (o) {
				if (o.pending.delete(n), o.done.add(n), o.pending.size === 0) {
					var t = e.outrogroups;
					_p(e, r(o.done)), t.delete(o), t.size === 0 && (e.outrogroups = null);
				}
			} else i.push(n);
		}, !1);
	}
	if (i.length === a) {
		var c = n !== null && e.pending.size === 0;
		if (c) {
			var l = n, u = so(l);
			ha(u), co(u, l), e.items.clear();
		}
		_p(e, t, !c);
	} else {
		o = {
			pending: new Set(t),
			done: new Set(i)
		};
		for (let e of i) o.pending.delete(e);
		(e.outrogroups ??= /* @__PURE__ */ new Set()).add(o);
	}
}
function gp(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function _p(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? gp(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= S, lc(a, eo()), sc(a), a !== e.effect.last && (cm(e, a.prev, a.next), cm(e, e.effect.last, a), cm(e, a, null))) : nc(t[i], n);
	}
}
function em(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var tm = /* @__PURE__ */ new WeakMap(), nm = {};
function rm() {
	var e = tm.get(tn ?? nm);
	if (e) return e;
	var t = fa();
	return tm.set(tn ?? nm, t), t;
}
function q(t, n, i, a, o, s = null) {
	var c = t, l = /* @__PURE__ */ new Map();
	if (n & 4) {
		var u = t;
		c = A ? de(/* @__PURE__ */ pa(u)) : co(u, fa());
	}
	A && fe();
	var d = null, f = /* @__PURE__ */ an(() => {
		var t = i();
		return e(t) ? t : t == null ? [] : r(t);
	}), p = /* @__PURE__ */ new Map(), m = 0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				if (v.pending.delete(e), m === 1) return;
				var t = V(f);
				v.fallback = d, am(v, t, c, n, a), d !== null && (t.length === 0 ? d.f & 33554432 ? (d.f ^= S, sm(d, null, c)) : sc(d) : ac(d, () => {
					d = null;
				}));
			} finally {}
			_();
		}
	}
	function g(e) {
		v.pending.delete(e), v.effect.f & 16384 || _();
	}
	function _() {
		for (var e, t = v.effect.last; t !== null;) {
			var n = t.prev;
			if (t.f & 32 && t !== d) {
				if (!(t.f & 33554432)) break;
				!(e ??= gp(v)).has(t) && !em(v, t) && nc(t);
			}
			t = n;
		}
	}
	var v = {
		effect: ms(() => {
			var e = ++m === 1, t = V(f), r = t.length;
			let u = !1;
			A && he(c) === "[!" != (r === 0) && (c = me(), de(c), ue(!1), u = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = pn, y = ga() || !1, b = 0; b < r; b += 1) {
				A && io(j) === 8 && fo(j) === "]" && (c = j, u = !0, ue(!1));
				var x = t[b], C = a(x, b), w = e ? null : l.get(C);
				w ? (w.v && _i(w.v, x), w.i && _i(w.i, b), y && v.unskip_effect(w.e)) : (w = om(l, e ? c : rm(), x, C, b, o, n, i), e || (w.e.f |= S), y && v.unskip_new_effect(w.e), l.set(C, w)), _.add(C);
			}
			if (r === 0 && s && !d && (e ? d = hs(() => s(c)) : (d = hs(() => s(rm())), d.f |= S, y && v.unskip_new_effect(d))), y && d !== null && (r === 0 ? v.unskip_effect(d) : v.skip_effect(d)), r > _.size && function(e, t, n) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}("", "", ""), A && r > 0 && de(me()), !e || y) {
				if (p.set(v, _), y) {
					if (l.size !== _.size) for (let [e, t] of l) _.has(e) || v.skip_effect(t.e);
					v.oncommit(h), v.ondiscard(g);
				} else if (h(v), v !== null && v.has_skipped_branches) {
					for (let e of _) {
						var T = l.get(e);
						T !== void 0 && v.unskip_effect(T.e);
					}
					r === 0 && d !== null && v.unskip_effect(d);
				}
			}
			u && ue(!0), V(f);
		}),
		flags: n,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	A && (c = j);
}
function im(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function am(e, t, n, i, a) {
	var o = !!(i & 8), s = t.length, c = e.items, l = im(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (o) for (v = 0; v < s; v += 1) h = t[v], g = a(h, v), (_ = c.get(g).e).f & 33554432 || (_.nodes?.a?.measure(), (f ??= /* @__PURE__ */ new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = a(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (sc(_), o && (_.nodes?.a?.unfix(), (f ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 33554432) {
			if (_.f ^= S, o && _.nodes?.a?.unfix(), _ === l) sm(_, null, n), sc(_);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), cm(e, d, _), cm(e, _, y), sm(_, y, n), sc(_), d = _, p = [], m = [], l = im(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var C = p[0], w = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) sm(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					cm(e, C.prev, w.next), cm(e, d, C), cm(e, w, b), l = b, d = w, --v, p = [], m = [];
				} else u.delete(_), sm(_, l, n), cm(e, _.prev, _.next), cm(e, _, d === null ? e.effect.first : d.next), cm(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= /* @__PURE__ */ new Set()).add(l), m.push(l), l = im(l.next);
			if (l === null) continue;
		}
		_.f & 33554432 || p.push(_), d = _, l = im(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (_p(e, r(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var T = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || T.push(_);
		for (; l !== null;) !(l.f & 33562624) && l !== e.fallback && T.push(l), l = im(l.next);
		var E = T.length;
		if (E > 0) {
			var ee = i & 4 && s === 0 ? n : null;
			if (o) {
				for (v = 0; v < E; v += 1) {
					var D = T[v].nodes?.a;
					D?.measure(), D?.capture_size();
				}
				for (v = 0; v < E; v += 1) T[v].nodes?.a?.set_position();
				for (v = 0; v < E; v += 1) T[v].nodes?.a?.set_transform();
			}
			hp(e, T, ee);
		}
	}
	o && ct(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function om(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? pi(n) : /* @__PURE__ */ mi(n, !1, !1) : null, l = o & 2 ? pi(i) : null;
	return {
		v: c,
		i: l,
		e: hs(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function sm(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ ma(r);
		if (lo(a, r), r === i) return;
		r = o;
	}
}
function cm(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function lm(e, t, ...n) {
	var r = new ip(e);
	ms(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, b);
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function J(e, t, n, r, i, a) {
	var o = e[ne];
	if (A || o !== n || o === void 0) {
		var s = up(n, r, a);
		A && s === po(e, "class") || (s == null ? mo(e, "class") : t ? e.className = s : no(e, "class", s)), e[ne] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && ns(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function um(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? ts(e, i) : es(e, i, a, r));
	}
}
function dm(e, t, n, r) {
	var i = e[re];
	if (A || i !== t) {
		var a = pp(t, r);
		A && a === po(e, "style") || (a == null ? mo(e, "style") : function(e, t) {
			e.style.cssText = t;
		}(e, a)), e[re] = t;
	} else r && (Array.isArray(r) ? (um(e, n?.[0], r[0]), um(e, n?.[1], r[1], "important")) : um(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function fm(e, t) {
	t ? ho(e, "selected") || no(e, "selected", "") : mo(e, "selected");
}
function pm(t, n) {
	var r = t.__defaultValue, i = t.multiple, a = i ? r ?? [] : null;
	if (!i || e(a)) {
		var o = t.selectedIndex, s = n && i ? new Set(t.selectedOptions) : null;
		for (var c of t.options) {
			var l = _m(c);
			fm(c, i ? a.includes(l) : sa(l, r));
		}
		if (n) {
			if (s !== null) for (c of t.options) {
				var u = s.has(c);
				c.selected !== u && (c.selected = u);
			}
			else t.selectedIndex !== o && (t.selectedIndex = o);
		}
	}
}
function mm(t, n, r = !1) {
	if (t.multiple) {
		if (n == null) return;
		if (!e(n)) return console.warn("https://svelte.dev/e/select_multiple_invalid_value"), void 0;
		for (var i of t.options) i.selected = n.includes(_m(i));
	} else {
		for (i of t.options) if (sa(_m(i), n)) {
			i.selected = !0;
			return;
		}
		r && n === void 0 || (t.selectedIndex = -1);
	}
}
function hm(e) {
	var t = new MutationObserver((t) => {
		t.every(eh) || ("__defaultValue" in e && pm(e, !1), "__value" in e && mm(e, e.__value));
	});
	t.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["value"]
	}), ss(() => {
		t.disconnect();
	});
}
function gm(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet(), i = !0;
	mc(e, "change", (t) => {
		var i = t ? "[selected]" : ":checked", a;
		if (e.multiple) a = [].map.call(e.querySelectorAll(i), _m);
		else {
			var o = e.querySelector(i) ?? e.querySelector("option:not([disabled])");
			a = o && _m(o);
		}
		n(a), e.__value = a, pn !== null && r.add(pn);
	}), fs(() => {
		var a = t();
		if (!(e === document.activeElement && r.has(rr))) {
			if (mm(e, a, i), i && a === void 0) {
				var o = e.querySelector(":checked");
				o !== null && (a = _m(o), n(a));
			}
			e.__value = a, i = !1;
		}
	});
}
function _m(e) {
	return "__value" in e ? e.__value : e.value;
}
function eh(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var th = Symbol("is custom element"), nh = Symbol("is html"), rh = oe ? "link" : "LINK";
function Y(e) {
	if (A) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, ho(e, "value")) {
					var n = e.value;
					X(e, "value", null), e.value = n;
				}
				if (ho(e, "checked")) {
					var r = e.checked;
					X(e, "checked", null), e.checked = r;
				}
			}
		};
		e[ae] = n, ct(n), fc();
	}
}
function ih(e, t) {
	var n = oh(e);
	n.value === (n.value = t ?? void 0) || tn == null && typeof t == "string" && e.value === t || function(e, t) {
		e.value = t ?? "";
	}(e, t);
}
function ah(e, t) {
	var n = oh(e);
	n.checked !== (n.checked = t ?? void 0) && function(e, t) {
		e.checked = t;
	}(e, t);
}
function X(e, t, n, r) {
	var i = oh(e);
	if (!(A && (i[t] = po(e, t), t === "src" || t === "srcset" || t === "href" && ao(e) === rh))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? mo(e, t) : typeof n != "string" && ch(e).has(t) ? e[t] = n : (!A || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && no(e, t, n));
	}
}
function oh(e) {
	return e[O] ??= {
		[th]: ao(e).includes("-"),
		[nh]: tn == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var sh = /* @__PURE__ */ new Map();
function ch(e) {
	var t = po(e, "is"), n = t || ao(e), r = sh.get(n);
	if (r) return r;
	r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || sh.set(n, r);
	for (var i, a = e, s = Element.prototype; s !== a;) {
		for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
		a = l(a);
	}
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function lh(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet();
	mc(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = mh(e) ? hh(a) : a, n(a), pn !== null && r.add(pn), await ld(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (A && e.defaultValue !== e.value || pd(t) == null && e.value) && (n(mh(e) ? hh(e.value) : e.value), pn !== null && r.add(pn)), ps(() => {
		var n = t();
		e === document.activeElement && r.has(rr) || mh(e) && n === hh(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
var uh = /* @__PURE__ */ new Set();
function dh(e, t, n, r, i = r) {
	var a = n.getAttribute("type") === "checkbox", o = e;
	let s = !1;
	if (t !== null) for (var c of t) o = o[c] ??= [];
	o.push(n), mc(n, "change", () => {
		var e = n.__value;
		a && (e = ph(o, e, n.checked)), i(e);
	}, () => i(a ? [] : null)), ps(() => {
		var e = r();
		A && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = sa(n.__value, e);
	}), ss(() => {
		var e = o.indexOf(n);
		e !== -1 && o.splice(e, 1);
	}), uh.has(o) || (uh.add(o), ct(() => {
		o.sort((e, t) => e.compareDocumentPosition(t) === 4 ? -1 : 1), uh.delete(o);
	})), ct(() => {
		if (s) {
			var e = a ? ph(o, e, n.checked) : o.find((e) => e.checked)?.__value;
			i(e);
		}
	});
}
function fh(e, t, n = t) {
	mc(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (A && e.defaultChecked !== e.checked || pd(t) == null) && n(e.checked), ps(() => {
		e.checked = !!t();
	});
}
function ph(e, t, n) {
	for (var r = /* @__PURE__ */ new Set(), i = 0; i < e.length; i += 1) e[i].checked && r.add(e[i].__value);
	return n || r.delete(t), Array.from(r);
}
function mh(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function hh(e) {
	return e === "" ? null : +e;
}
var gh = /* @__PURE__ */ new class e {
	#e = /* @__PURE__ */ new WeakMap();
	#t;
	#n;
	static entries = /* @__PURE__ */ new WeakMap();
	constructor(e) {
		this.#n = e;
	}
	observe(e, t) {
		var n = this.#e.get(e) || /* @__PURE__ */ new Set();
		return n.add(t), this.#e.set(e, n), this.#r().observe(e, this.#n), () => {
			var n = this.#e.get(e);
			n.delete(t), n.size === 0 && (this.#e.delete(e), this.#t.unobserve(e));
		};
	}
	#r() {
		return this.#t ??= new ResizeObserver((t) => {
			for (var n of t) {
				e.entries.set(n.target, n);
				for (var r of this.#e.get(n.target) || []) r(n);
			}
		});
	}
}({ box: "border-box" });
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function _h(e, t) {
	return e === t || e?.[ee] === t;
}
function eg(e = _t(), t, n, r) {
	var i = pt.r, a = al;
	return fs(() => {
		var o, s;
		return ps(() => {
			o = s, s = r?.() || [], pd(() => {
				_h(n(...s), e) || (t(e, ...s), o && _h(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && _h(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/svelte/src/internal/client/reactivity/store.js
var tg = !1;
function ng(e) {
	var t = tg;
	try {
		return tg = !1, [e(), tg];
	} finally {
		tg = t;
	}
}
// node_modules/svelte/src/internal/client/reactivity/props.js
function rg(e, t, n, r) {
	var i = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o ? (l ??= /* @__PURE__ */ rn(r), V(l)) : (c && (c = !1, s = o ? pd(r) : r), s);
	let d;
	if (i) {
		var f = ee in e || te in e;
		d = a(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = ng(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = u(), d && (function(e) {
		throw Error("https://svelte.dev/e/props_invalid_value");
	}(t), d(p)));
	var h = () => {
		var n = e[t];
		return n === void 0 ? u() : (c = !0, n);
	};
	if (!(n & 4)) return h;
	if (d) {
		var g = e.$$legacy;
		return (function(e, t) {
			return arguments.length > 0 ? ((!t || g || m) && d(t ? h() : e), e) : h();
		});
	}
	var _ = (n & 1 ? rn : an)(h);
	i && V(_);
	var v = al;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? V(_) : i ? aa(e) : e;
			return F(_, n), s !== void 0 && (s = n), e;
		}
		return v.f & 16384 ? _.v : V(_);
	});
}
// node_modules/svelte/src/index-client.js
function ig(e) {
	pt === null && function(e) {
		throw Error("https://svelte.dev/e/lifecycle_outside_component");
	}("onMount"), cs(() => {
		let t = pd(e);
		if (typeof t == "function") return t;
	});
}
// node_modules/svelte/src/internal/disclose-version.js
(function() {
	if (ca === void 0) {
		ca = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		la = a(t, "firstChild").get, ua = a(t, "nextSibling").get, u(e) && (e[ne] = void 0, e[O] = null, e[re] = void 0, e.__e = void 0), u(n) && (n[ie] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// src/lib/i18n.js
var ag = typeof document < "u" ? document.getElementById("ks-i18n") : null, og = {};
try {
	og = ag ? JSON.parse(ag.textContent) : {};
} catch {
	og = {};
}
var sg = typeof document < "u" && document.documentElement.lang || "en";
function Z(e, t) {
	let n = og[e];
	return (typeof n != "string" || n === "") && (n = e), t && (n = n.replace(/\{(\w+)\}/g, (e, n) => n in t ? String(t[n]) : e)), n;
}
var cg = (e) => typeof og[e] == "string" && og[e] !== "", lg = "/api/v1/contrib/sentinel", ug = "INSTANCE";
function dg(e, t) {
	lg = e, t && (ug = t);
}
async function fg(e, t, n) {
	let r = { Accept: "application/json" }, i;
	e !== "GET" && (r["CSRF-TOKEN"] = document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || ""), n !== void 0 && (r["Content-Type"] = "application/json");
	try {
		i = await fetch(lg + t, {
			method: e,
			headers: r,
			credentials: "same-origin",
			body: n === void 0 ? void 0 : JSON.stringify(n)
		});
	} catch {
		throw Error(Z("err_network"));
	}
	let a = null, o = "";
	try {
		o = await i.text(), a = JSON.parse(o);
	} catch {}
	if (i.ok && a?.sentinel_failed) throw Error(a.error || Z("err_status", { status: a.sentinel_failed }));
	if (!i.ok) {
		if (i.status === 404 && !a?.sentinel) throw Error(Z("err_routes", { instance: ug }));
		if (i.status === 401 || i.status === 403) throw Error(a?.error || Z("err_session"));
		let e = Array.isArray(a?.errors) ? a.errors.map((e) => [e.path, e.message].filter(Boolean).join(": ")).join("; ") : "", t = o.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
		throw Error(a?.error || a?.message || e || (t ? Z("err_status_text", {
			status: i.status,
			text: t
		}) : Z("err_status", { status: i.status })));
	}
	return a ?? {};
}
var pg = (e) => fg("GET", e), mg = (e, t = {}) => fg("POST", e, t), hg = (e) => fg("DELETE", e), gg = 2e3, _g = (e) => e_(e, !0);
async function e_(e, t = !1) {
	let n = new TextEncoder().encode(JSON.stringify(e)), r = "json";
	if (typeof CompressionStream == "function") try {
		let e = new Blob([n]).stream().pipeThrough(new CompressionStream("gzip"));
		n = new Uint8Array(await new Response(e).arrayBuffer()), r = "gzip";
	} catch {}
	let i = "";
	for (let e = 0; e < n.length; e += 32768) i += String.fromCharCode(...n.subarray(e, e + 32768));
	let a = btoa(i), o = Math.max(1, Math.ceil(a.length / gg)), s = Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(8)), (e) => e.toString(16).padStart(2, "0")).join(""), c;
	for (let e = 0; e < o; e++) c = await fg("POST", "/settings/part", {
		upload: s,
		index: e,
		count: o,
		format: r,
		...t ? { check: 1 } : {},
		data: a.slice(e * gg, (e + 1) * gg)
	});
	return c;
}
// src/lib/format.js
var t_ = new Intl.NumberFormat(sg), n_ = new Intl.NumberFormat(sg, {
	notation: "compact",
	maximumFractionDigits: 1
}), r_ = (e) => "/cgi-bin/koha/admin/preferences.pl?op=search&searchfield=" + e, Q = (e) => t_.format(e ?? 0), i_ = (e) => (e ?? 0) < 1e4 ? t_.format(e ?? 0) : n_.format(e);
function a_(e) {
	return new Date(e).toLocaleTimeString(sg, {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	});
}
function o_(e) {
	return (e = Math.max(0, e)) < 60 ? [Math.round(e), "second"] : e < 3600 ? [Math.round(e / 60), "minute"] : e < 86400 ? [Math.round(e / 3600), "hour"] : [Math.round(e / 86400), "day"];
}
function s_(e) {
	let [t, n] = o_(e);
	return new Intl.NumberFormat(sg, {
		style: "unit",
		unit: n,
		unitDisplay: "long"
	}).format(t);
}
var c_ = new Intl.RelativeTimeFormat(sg, {
	numeric: "auto",
	style: "short"
});
function l_(e) {
	let [t, n] = o_(e);
	return c_.format(-t, n);
}
function u_(e) {
	if (!e) return Z("ban_permanent");
	let t = e - Date.now() / 1e3;
	return t <= 0 ? Z("ban_expiring") : Z("ban_left", { duration: s_(t) });
}
var d_ = {
	allow: {
		key: "act_allow",
		tone: "ok"
	},
	pass: {
		key: "act_pass",
		tone: "ok"
	},
	notfound: {
		key: "act_notfound",
		tone: "idle"
	},
	solved: {
		key: "act_solved",
		tone: "ok"
	},
	challenge: {
		key: "act_challenge",
		tone: "check"
	},
	failed: {
		key: "act_failed",
		tone: "stop"
	},
	deny: {
		key: "act_deny",
		tone: "stop"
	},
	throttle: {
		key: "act_throttle",
		tone: "stop"
	}
};
function f_(e) {
	if (!e) return "";
	let t = e.match(/compatible;\s*([A-Za-z][\w.-]*?)(?:\/([\d.]+))?[;)]/) || e.match(/\b([A-Za-z][\w-]*(?:bot|spider|crawler|Bot|Spider|Crawler)[\w-]*)(?:\/([\d.]+))?/);
	if (t && !/^MSIE$/.test(t[1])) return t[2] ? `${t[1]} ${t[2]}` : t[1];
	if (!/^Mozilla\//.test(e)) return e.split(/[\s(]/)[0];
	let n = (t) => {
		let n = e.match(t);
		return n ? n[1].split(".")[0] : "";
	}, r = "", i = "";
	(i = n(/Edg(?:e|A|iOS)?\/([\d.]+)/)) ? r = "Edge" : (i = n(/OPR\/([\d.]+)/)) ? r = "Opera" : (i = n(/(?:Firefox|FxiOS)\/([\d.]+)/)) ? r = "Firefox" : (i = n(/HeadlessChrome\/([\d.]+)/)) ? r = "Headless Chrome" : (i = n(/(?:Chrome|CriOS)\/([\d.]+)/)) ? r = "Chrome" : (i = n(/Version\/([\d.]+).*Safari/)) && (r = "Safari");
	let a = /iPhone|iPad/.test(e) ? "iOS" : /Android/.test(e) ? "Android" : /Windows/.test(e) ? "Windows" : /Mac OS X|Macintosh/.test(e) ? "macOS" : /CrOS/.test(e) ? "ChromeOS" : /Linux/.test(e) ? "Linux" : "";
	return [r && (i ? `${r} ${i}` : r), a].filter(Boolean).join(" \u00b7 ") || e.slice(0, 40);
}
// src/lib/Chart.svelte
var p_ = /* @__PURE__ */ U("<span class=\"svelte-1knyfmf\"><i class=\"svelte-1knyfmf\"></i> </span>"), m_ = /* @__PURE__ */ U("<div class=\"quiet svelte-1knyfmf\"> </div>"), h_ = /* @__PURE__ */ hf("<line></line><text text-anchor=\"end\" class=\"tick svelte-1knyfmf\"> </text>", 1), g_ = /* @__PURE__ */ hf("<path></path>"), __ = /* @__PURE__ */ hf("<!><rect fill=\"transparent\" role=\"presentation\"></rect>", 1), e1 = /* @__PURE__ */ U("<span class=\"svelte-1knyfmf\"><i class=\"svelte-1knyfmf\"></i> <b class=\"svelte-1knyfmf\"> </b></span>"), t1 = /* @__PURE__ */ U("<div class=\"tip svelte-1knyfmf\"><strong> </strong> <!></div>"), n1 = /* @__PURE__ */ U("<th class=\"r\"> </th>"), r1 = /* @__PURE__ */ U("<td class=\"r\"> </td>"), i1 = /* @__PURE__ */ U("<tr><td> </td><!></tr>"), a1 = /* @__PURE__ */ U("<table class=\"ks-table\" style=\"margin-top:8px\"><thead><tr><th> </th><!></tr></thead><tbody></tbody></table>"), o1 = /* @__PURE__ */ U("<div class=\"legend svelte-1knyfmf\" aria-hidden=\"true\"><!> <span class=\"unit svelte-1knyfmf\"> </span></div> <div class=\"plot svelte-1knyfmf\"><!> <svg role=\"img\" class=\"svelte-1knyfmf\"><!><!><text class=\"tick svelte-1knyfmf\"> </text><text text-anchor=\"end\" class=\"tick svelte-1knyfmf\"> </text></svg> <!></div> <button type=\"button\" class=\"ks-btn link\"> </button> <!>", 1);
function s1(e, t) {
	ht(t, !0);
	let n = rg(t, "series", 19, () => []), r = [
		{
			key: "allowed",
			label: Z("chart_allowed"),
			color: "var(--ks-series-allowed)"
		},
		{
			key: "blocked",
			label: Z("chart_blocked"),
			color: "var(--ks-series-blocked)"
		},
		{
			key: "check",
			label: Z("chart_check"),
			color: "var(--ks-series-check)"
		}
	], i = /* @__PURE__ */ N(() => {
		let e = [], t = n().slice(0, -1), r = t.length % 5;
		for (let n = r; n + 5 <= t.length; n += 5) {
			let r = {
				t: t[n].t,
				allowed: 0,
				blocked: 0,
				check: 0
			};
			for (let e = n; e < n + 5; e++) {
				let n = t[e];
				r.allowed += n.allow + n.pass, r.blocked += n.deny + n.throttle, r.check += n.challenge;
			}
			r.total = r.allowed + r.blocked + r.check, e.push(r);
		}
		return e;
	}), a = /* @__PURE__ */ P(800), o = {
		l: 44,
		r: 8,
		t: 10,
		b: 24
	}, s = /* @__PURE__ */ N(() => Math.max(4, ...V(i).map((e) => e.total))), c = /* @__PURE__ */ N(() => {
		let e = V(s) / 3, t = 10 ** Math.floor(Math.log10(e)), n = [
			1,
			2,
			5,
			10
		].map((e) => e * t).find((t) => t >= e) || e, r = [];
		for (let e = 0; e <= V(s) + n * .999; e += n) r.push(Math.round(e));
		return r;
	}), l = /* @__PURE__ */ N(() => V(c)[V(c).length - 1] || 1), u = /* @__PURE__ */ N(() => Math.max(100, V(a) - o.l - o.r)), d = 190 - o.t - o.b, f = /* @__PURE__ */ N(() => V(u) / Math.max(1, V(i).length)), p = /* @__PURE__ */ N(() => Math.max(2, Math.min(14, V(f) - 2))), m = (e) => o.t + d - e / V(l) * d;
	function h(e) {
		let t = r.filter((t) => e[t.key] > 0), n = 0;
		return t.map((r, i) => {
			let a = m(n), o = m(n + e[r.key]);
			n += e[r.key];
			let s = i < t.length - 1 ? 2 : 0, c = Math.max(1, a - o - s);
			return {
				color: r.color,
				y: a - c,
				h: c,
				last: i === t.length - 1
			};
		});
	}
	function g(e, t) {
		let n = t.last ? Math.min(4, V(p) / 2, t.h) : 0;
		return `M${e},${t.y + t.h}V${t.y + n}Q${e},${t.y} ${e + n},${t.y}H${e + V(p) - n}Q${e + V(p)},${t.y} ${e + V(p)},${t.y + n}V${t.y + t.h}Z`;
	}
	let _ = /* @__PURE__ */ P(-1), v = /* @__PURE__ */ N(() => V(_) >= 0 ? V(i)[V(_)] : null), y = /* @__PURE__ */ P(!1), b = /* @__PURE__ */ N(() => V(i).reduce((e, t) => e + t.total, 0));
	var x = o1(), S = L(x), C = I(S);
	q(C, 17, () => r, (e) => e.key, (e, t) => {
		var n = p_(), r = I(n);
		let i;
		var a = z(r, 1, !0);
		M(n), B(() => {
			i = dm(r, "", i, { background: V(t).color }), G(a, V(t).label);
		}), W(e, n);
	});
	var w = R(z(C, 2), !0);
	M(S);
	var T = z(S, 2), E = I(T), ee = (e) => {
		var t = m_(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("chart_quiet")]), W(e, t);
	};
	K(E, (e) => {
		V(b) === 0 && e(ee);
	});
	var D = z(E, 2);
	X(D, "height", 190);
	var te = I(D);
	q(te, 16, () => V(c), (e) => e, (e, t) => {
		var n = h_(), r = L(n);
		let i;
		var s = z(r), c = R(s, !0);
		B((e, n, l, u) => {
			X(r, "x1", o.l), X(r, "x2", V(a) - o.r), X(r, "y1", e), X(r, "y2", n), i = J(r, 0, "grid svelte-1knyfmf", null, i, { base: t === 0 }), X(s, "x", o.l - 8), X(s, "y", l), G(c, u);
		}, [
			() => m(t),
			() => m(t),
			() => m(t) + 4,
			() => Q(t)
		]), W(e, n);
	});
	var O = z(te);
	q(O, 19, () => V(i), (e) => e.t, (e, t, n) => {
		let r = /* @__PURE__ */ N(() => o.l + V(n) * V(f) + (V(f) - V(p)) / 2);
		var i = __(), a = L(i);
		q(a, 17, () => h(V(t)), mp, (e, t) => {
			var i = g_();
			B((e) => {
				X(i, "d", e), X(i, "fill", V(t).color), X(i, "opacity", V(_) >= 0 && V(_) !== V(n) ? .45 : 1);
			}, [() => g(V(r), V(t))]), W(e, i);
		});
		var s = z(a);
		B(() => {
			X(s, "x", o.l + V(n) * V(f)), X(s, "y", o.t), X(s, "width", V(f)), X(s, "height", d);
		}), rf("mouseenter", s, () => F(_, V(n), !0)), rf("mouseleave", s, () => F(_, -1)), W(e, i);
	});
	var ne = z(O);
	X(ne, "y", 184);
	var re = R(ne, !0), ie = z(ne);
	X(ie, "y", 184);
	var ae = R(ie, !0);
	M(D);
	var oe = z(D, 2), se = (e) => {
		var t = t1();
		let n;
		var i = I(t), s = R(i, !0);
		q(z(i, 2), 17, () => r, (e) => e.key, (e, t) => {
			var n = e1(), r = I(n);
			let i;
			var a = z(r, 1, !0), o = R(z(a), !0);
			M(n), B((e) => {
				i = dm(r, "", i, { background: V(t).color }), G(a, V(t).label), G(o, e);
			}, [() => Q(V(v)[V(t).key])]), W(e, n);
		}), M(t), B((e, r) => {
			n = dm(t, "", n, { left: e }), G(s, r);
		}, [() => `${Math.min(Math.max(o.l + V(_) * V(f) + V(f) / 2, 110), V(a) - 110)}px`, () => a_(V(v).t * 1e3)]), W(e, t);
	};
	K(oe, (e) => {
		V(v) && e(se);
	}), M(T);
	var k = z(T, 2), ce = R(k, !0), le = z(k, 2), A = (e) => {
		var t = a1(), n = I(t), a = I(n), o = I(a), s = R(o, !0);
		q(z(o), 17, () => r, (e) => e.key, (e, t) => {
			var n = n1(), r = R(n, !0);
			B(() => G(r, V(t).label)), W(e, n);
		}), M(a), M(n);
		var c = z(n);
		q(c, 21, () => Array.from({ length: Math.ceil(V(i).length / 12) }, (e, t) => V(i).slice(t * 12, t * 12 + 12)), mp, (e, t) => {
			var n = i1(), i = I(n), a = R(i, !0);
			q(z(i), 17, () => r, (e) => e.key, (e, n) => {
				var r = r1(), i = R(r, !0);
				B((e) => G(i, e), [() => Q(V(t).reduce((e, t) => e + t[V(n).key], 0))]), W(e, r);
			}), M(n), B((e) => G(a, e), [() => a_(V(t)[0].t * 1e3)]), W(e, n);
		}), M(c), M(t), B((e) => G(s, e), [() => Z("chart_minute")]), W(e, t);
	};
	K(le, (e) => {
		V(y) && e(A);
	}), B((e, t, n, r, i) => {
		G(w, e), X(D, "width", V(a)), X(D, "aria-label", t), X(ne, "x", o.l), G(re, n), X(ie, "x", V(a) - o.r), G(ae, r), X(k, "aria-expanded", V(y)), G(ce, i);
	}, [
		() => Z("chart_unit", { n: 5 }),
		() => Z("chart_aria"),
		() => Z("chart_start"),
		() => Z("chart_now"),
		() => V(y) ? Z("hide_table") : Z("show_table")
	]), function(e, t, n) {
		var r = gh.observe(e, () => n(e[t]));
		fs(() => (pd(() => n(e[t])), r));
	}(T, "clientWidth", (e) => F(a, e)), H("click", k, () => F(y, !V(y))), W(e, x), gt();
}
af(["click"]);
// src/lib/Help.svelte
var c1 = /* @__PURE__ */ U("<span class=\"bubble svelte-ymr6bo\" role=\"tooltip\"> </span>"), l1 = /* @__PURE__ */ U("<span class=\"help svelte-ymr6bo\" role=\"presentation\"><button type=\"button\" class=\"q svelte-ymr6bo\">?</button> <!></span>");
function u1(e, t) {
	ht(t, !0);
	let n = rg(t, "label", 19, () => Z("help_default")), r = /* @__PURE__ */ P(!1), i = /* @__PURE__ */ P(!1), a = "ks-help-" + Math.random().toString(36).slice(2, 9);
	var o = l1(), s = I(o), c = z(s, 2), l = (e) => {
		var n = c1(), r = R(n, !0);
		B(() => {
			X(n, "id", a), G(r, t.text);
		}), W(e, n);
	};
	K(c, (e) => {
		V(r) && e(l);
	}), M(o), B(() => {
		X(s, "aria-label", n()), X(s, "aria-expanded", V(r)), X(s, "aria-describedby", V(r) ? a : void 0);
	}), rf("mouseenter", o, () => F(r, !0)), rf("mouseleave", o, () => F(r, V(i), !0)), H("click", s, () => {
		F(i, !V(i)), F(r, V(i), !0);
	}), rf("focus", s, () => F(r, !0)), rf("blur", s, () => {
		F(i, !1), F(r, !1);
	}), H("keydown", s, (e) => {
		e.key === "Escape" && (F(i, !1), F(r, !1));
	}), W(e, o), gt();
}
af(["click", "keydown"]);
// src/Live.svelte
var d1 = /* @__PURE__ */ U("<div class=\"ks-note error\" style=\"margin-bottom:14px\"> </div>"), f1 = /* @__PURE__ */ U("<div class=\"ks-card\"><h2> </h2> <p style=\"margin:8px 0 14px\"> </p> <button type=\"button\" class=\"ks-btn primary\"> </button></div>"), p1 = /* @__PURE__ */ U("<div class=\"ks-empty\"> </div>"), m1 = /* @__PURE__ */ U("<div class=\"ks-note warn\" style=\"margin-bottom:14px\"> <button type=\"button\" class=\"ks-btn link\"> </button></div>"), h1 = /* @__PURE__ */ U("<div class=\"ks-note warn\" style=\"margin-bottom:14px\"><strong> </strong> </div>"), g1 = /* @__PURE__ */ U("<div class=\"ks-note good\" style=\"margin-bottom:14px\"> </div>"), _1 = /* @__PURE__ */ U("<div class=\"ks-note warn proxy svelte-tr1x4p\" style=\"margin-bottom:14px\"><div><strong> </strong> </div> <button type=\"button\" class=\"ks-btn small primary\"> </button></div>"), e0 = /* @__PURE__ */ U("<span class=\"s svelte-tr1x4p\"> </span>"), t0 = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn small\"> </button>"), n0 = /* @__PURE__ */ U("<tr><td> </td><td class=\"ua svelte-tr1x4p\"> </td><td class=\"bar svelte-tr1x4p\"><span class=\"svelte-tr1x4p\"></span></td><td class=\"r\"> </td></tr>"), r0 = /* @__PURE__ */ U("<table class=\"ks-table reached svelte-tr1x4p\"><tbody></tbody></table>"), i0 = /* @__PURE__ */ U("<span class=\"cc svelte-tr1x4p\"> </span>"), a0 = /* @__PURE__ */ U("<tr><td><div class=\"ks-mono gua svelte-tr1x4p\"> </div> <div class=\"ua svelte-tr1x4p\"> <!></div> <div></div></td><td class=\"r svelte-tr1x4p\"><div> </div> <div class=\"ua svelte-tr1x4p\"> </div></td></tr>"), o0 = /* @__PURE__ */ U("<div class=\"ks-card\" style=\"margin-bottom:16px\"><div class=\"ks-card-head\"><h2> <!></h2></div> <table class=\"ks-table groups svelte-tr1x4p\"><tbody></tbody></table></div>"), s0 = /* @__PURE__ */ U("<span class=\"ks-badge check\"> </span>"), c0 = /* @__PURE__ */ U("<span class=\"ks-badge stop\"> </span>"), l0 = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn small danger\"> </button>"), u0 = /* @__PURE__ */ U("<tr><td><span class=\"ks-mono\"> </span><!> <div class=\"ua svelte-tr1x4p\"> </div></td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td> </td><td class=\"r\"><!></td></tr>"), d0 = /* @__PURE__ */ U("<table class=\"ks-table\"><thead><tr><th> </th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th> </th><th></th></tr></thead><tbody></tbody></table>"), f0 = /* @__PURE__ */ U("<tr><td><span class=\"ks-mono\"> </span><div class=\"ua svelte-tr1x4p\"> <!></div></td><td class=\"r\"><button type=\"button\" class=\"ks-btn small\"> </button></td></tr>"), p0 = /* @__PURE__ */ U("<table class=\"ks-table\"><tbody></tbody></table>"), m0 = /* @__PURE__ */ U("<tr><td> </td><td class=\"r\"> </td></tr>"), h0 = /* @__PURE__ */ U("<h3 style=\"margin:18px 0 6px\"> </h3> <table class=\"ks-table\"><tbody></tbody></table>", 1), g0 = /* @__PURE__ */ U("<button type=\"button\"> </button>"), _0 = /* @__PURE__ */ U("<span> </span>"), ev = /* @__PURE__ */ U("<div class=\"place svelte-tr1x4p\"> </div>"), tv = /* @__PURE__ */ U("<span class=\"would svelte-tr1x4p\"> </span>"), nv = /* @__PURE__ */ U("<span class=\"attack svelte-tr1x4p\"> </span>"), rv = /* @__PURE__ */ U("<span class=\"ks-sub\"> </span>"), iv = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn small danger svelte-tr1x4p\"> </button>"), av = /* @__PURE__ */ U("<tr><td class=\"ks-mono\"> </td><td><span class=\"ks-mono\"> </span><!><!><!></td><td><span> </span><!></td><td> <!></td><td class=\"ks-clip ks-mono\"> </td><td class=\"ks-clip\"> </td><td class=\"nowrap acts svelte-tr1x4p\"><button type=\"button\" class=\"ks-btn small svelte-tr1x4p\"> </button> <!></td></tr>"), ov = /* @__PURE__ */ U("<p class=\"ks-note good\" style=\"margin-top:8px\"> </p>"), sv = /* @__PURE__ */ U("<div class=\"feed svelte-tr1x4p\"><table class=\"ks-table\"><thead><tr><th> </th><th> </th><th> </th><th> </th><th style=\"width:34%\"> </th><th style=\"width:22%\"> </th><th><span class=\"visually-hidden svelte-tr1x4p\"> </span></th></tr></thead><tbody></tbody></table></div> <!> <p class=\"ks-sub\" style=\"margin-top:8px\"> </p>", 1), cv = /* @__PURE__ */ U("<!> <!> <!> <!> <!> <section class=\"tiles svelte-tr1x4p\"><div class=\"tile stopped svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span> <!></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> </span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span> <!></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> </span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v small svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"><!></span></div></section> <p class=\"ks-sub\" style=\"margin:6px 2px 16px\"> </p> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!></div> <div class=\"ks-card\" style=\"margin-bottom:16px\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!></div> <!> <div class=\"ks-grid2\"><div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!> <!></div></div> <div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2> </h2> <div class=\"ks-inline\"><div class=\"chips svelte-tr1x4p\" role=\"group\"></div> <button type=\"button\" class=\"ks-btn small\"> </button></div></div> <!></div>", 1), lv = /* @__PURE__ */ U("<!> <!>", 1);
function uv(e, t) {
	ht(t, !0);
	let n = /* @__PURE__ */ P(aa([])), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ P(aa([])), a = (e) => e.action === "allow" || e.action === "pass", o = (e) => /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1$|f[cd]|fe[89ab])/i.test(e), s = /* @__PURE__ */ P(""), c = /* @__PURE__ */ P(null), l = /* @__PURE__ */ P(aa([])), u = (e) => [e.city, e.region ? e.region.split(":").slice(1).join(":") : ""].filter(Boolean).join(", "), d = /* @__PURE__ */ P(""), f = /* @__PURE__ */ P(!1), p = /* @__PURE__ */ P("stopped"), m = /* @__PURE__ */ P(""), h = /* @__PURE__ */ P(""), g = 0, _ = [
		{
			id: "stopped",
			label: Z("filter_stopped"),
			match: (e) => [
				"deny",
				"throttle",
				"failed"
			].includes(e.action) || e.action === "challenge"
		},
		{
			id: "checks",
			label: Z("filter_checks"),
			match: (e) => [
				"challenge",
				"solved",
				"failed"
			].includes(e.action)
		},
		{
			id: "allowed",
			label: Z("filter_allowed"),
			match: (e) => ["allow", "pass"].includes(e.action)
		},
		{
			id: "notfound",
			label: Z("act_notfound"),
			match: (e) => e.action === "notfound"
		},
		{
			id: "all",
			label: Z("filter_all"),
			match: (e) => e.action !== "notfound"
		}
	], v = !1;
	async function y() {
		if (!(V(f) || document.hidden || v)) {
			v = !0;
			try {
				let e = await pg(`/dashboard?since=${g}&window=300`);
				F(d, ""), F(c, e, !0);
				let t = (e.events ?? []).filter((e) => e.seq > g);
				e.running && t.length && (g = t[t.length - 1].seq, F(l, [...t.reverse(), ...V(l)].slice(0, 400), !0)), e.running && e.status?.last_seq < g && (g = 0, F(l, [], !0));
			} catch (e) {
				F(d, e.message, !0);
			} finally {
				v = !1;
			}
		}
	}
	ig(() => {
		y();
		let e = setInterval(y, 2e3);
		return () => clearInterval(e);
	});
	let b = /* @__PURE__ */ N(() => V(c)?.stats?.totals), x = /* @__PURE__ */ N(() => {
		let e = {
			reached: 0,
			checks: 0,
			solved: 0,
			blocked: 0,
			slowed: 0
		};
		for (let t of V(c)?.stats?.series ?? []) e.reached += t.allow + t.pass, e.checks += t.challenge, e.solved += t.solved, e.blocked += t.deny, e.slowed += t.throttle;
		return e.stopped = Math.max(0, e.checks - e.solved) + e.blocked + e.slowed, e;
	}), S = /* @__PURE__ */ N(() => Math.max(0, (V(b)?.challenge ?? 0) - (V(b)?.solved ?? 0)) + (V(b)?.deny ?? 0) + (V(b)?.throttle ?? 0)), C = /* @__PURE__ */ N(() => V(c)?.stats?.reached ?? []), w = /* @__PURE__ */ N(() => V(C).reduce((e, t) => e + t.count, 0)), T = {
		"sql-injection": "atk_sql",
		xss: "atk_xss",
		"exploit-probe": "atk_probe",
		"known-bad": "atk_bad"
	}, E = {
		pass: "reach_pass",
		default: "reach_default",
		"allow-list": "reach_allow_list",
		api: "reach_api",
		"verified-search-engines": "reach_verified",
		monitor: "reach_monitor"
	}, ee = (e) => E[e] ? Z(E[e]) : String(e).startsWith("app: ") ? Z("why_app", { name: String(e).slice(5) }) : e, D = (e) => ({
		home: Z("page_home"),
		search: Z("page_search"),
		record: Z("page_record"),
		api: Z("page_api"),
		account: Z("page_account")
	})[e] || Z("page_other"), te = /* @__PURE__ */ N(() => V(l).filter(_.find((e) => e.id === V(p)).match).filter((e) => !(a(e) && V(i).includes(e.ip))).slice(0, 120)), O = /* @__PURE__ */ N(() => V(c)?.status?.mode === "monitor"), ne = /* @__PURE__ */ N(() => V(c)?.status?.mode === "off"), re = /* @__PURE__ */ N(() => new Set((V(c)?.bans ?? []).map((e) => e.net.replace(/\/(32|128)$/, ""))));
	async function ie(e, t) {
		F(m, e, !0), F(h, "");
		try {
			for (await t(); v;) await new Promise((e) => setTimeout(e, 50));
			await y();
		} catch (e) {
			F(h, e.message, !0);
		} finally {
			F(m, "");
		}
	}
	let ae = (e, t) => ie("ban:" + e, () => mg("/bans", {
		target: e,
		ttl_secs: t * 3600,
		reason: Z("ban_reason")
	})), oe = /* @__PURE__ */ N(() => V(c)?.stats?.proxy_suspect), se = /* @__PURE__ */ N(() => V(c)?.stats?.crawler_groups || []), k = /* @__PURE__ */ N(() => new Set(V(se).map((e) => e.user_agent))), ce = (e) => ie("trust", async () => {
		await t.trustProxy(e), F(s, Z("proxy_trusted", { ip: e }), !0);
	}), le = (e) => ie("always:" + e, async () => {
		let a = await t.alwaysBlock(e);
		F(n, [...V(n), e], !0), F(r, Z("always_blocked_note", { entry: a }), !0), setTimeout(() => {
			F(i, [...V(i), e], !0);
		}, 4e3);
	}), A = (e) => ie("unban:" + e, () => hg("/bans?target=" + encodeURIComponent(e))), ue = (e) => ie("attack", () => mg("/attack", {
		on: e,
		secs: 0
	}));
	function j(e) {
		return e.action === "solved" ? e.rule?.includes(": ") ? Z("why_solved_noted", { signs: e.rule.split(": ")[1] }) : Z("why_solved") : e.action === "failed" && e.rule?.startsWith("automation") ? Z("why_automation", { signs: e.rule.split(": ")[1] ?? "" }) : e.action === "failed" ? {
			expired: Z("why_expired"),
			replayed: Z("why_replayed"),
			wrong_answer: Z("why_wrong"),
			bad_signature: Z("why_bad_sig"),
			malformed: Z("why_malformed")
		}[e.rule] || e.rule : e.rule?.startsWith("app: ") ? Z("why_app", { name: e.rule.slice(5) }) : e.rule;
	}
	var de = lv(), fe = L(de), me = (e) => {
		var t = d1(), n = R(t, !0);
		B(() => G(n, V(d))), W(e, t);
	};
	K(fe, (e) => {
		V(d) && e(me);
	});
	var he = z(fe, 2), ge = (e) => {
		var n = f1(), r = I(n), i = R(r, !0), a = z(r, 2), o = R(a, !0), s = z(a, 2), c = R(s, !0);
		M(n), B((e, t, n) => {
			G(i, e), G(o, t), G(c, n);
		}, [
			() => Z("not_running_title"),
			() => Z("not_running_text"),
			() => Z("open_setup")
		]), H("click", s, function(...e) {
			t.goSetup?.apply(this, e);
		}), W(e, n);
	}, _e = (e) => {
		var t = p1(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("connecting")]), W(e, t);
	}, et = (e) => {
		var i = cv(), d = L(i), g = (e) => {
			var n = m1(), r = I(n), i = z(r), a = R(i, !0);
			M(n), B((e, t) => {
				G(r, `${e ?? ""} `), G(a, t);
			}, [() => Z("not_connected_note"), () => Z("finish_setup")]), H("click", i, function(...e) {
				t.goSetup?.apply(this, e);
			}), W(e, n);
		}, v = (e) => {
			var t = h1(), n = I(t), r = R(n, !0), i = z(n);
			M(t), B((e, t) => {
				G(r, e), G(i, ` ${t ?? ""}`);
			}, [() => Z("monitor_title"), () => Z("monitor_text")]), W(e, t);
		}, y = (e) => {
			var t = h1(), n = I(t), r = R(n, !0), i = z(n);
			M(t), B((e, t) => {
				G(r, e), G(i, ` ${t ?? ""}`);
			}, [() => Z("off_title"), () => Z("off_text")]), W(e, t);
		};
		K(d, (e) => {
			t.setup?.status?.apache_enabled === 0 ? e(g) : V(O) ? e(v, 1) : V(ne) && e(y, 2);
		});
		var E = z(d, 2), ie = (e) => {
			var t = d1(), n = R(t, !0);
			B(() => G(n, V(h))), W(e, t);
		};
		K(E, (e) => {
			V(h) && e(ie);
		});
		var de = z(E, 2), fe = (e) => {
			var t = g1(), n = R(t, !0);
			B(() => G(n, V(s))), W(e, t);
		};
		K(de, (e) => {
			V(s) && e(fe);
		});
		var me = z(de, 2), he = (e) => {
			var t = g1(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("auto_trusted_note", { ip: V(c).status.auto_trusted.join(", ") })]), W(e, t);
		};
		K(me, (e) => {
			V(c).status.auto_trusted?.length && e(he);
		});
		var ge = z(me, 2), _e = (e) => {
			var t = _1(), n = I(t), r = I(n), i = R(r, !0), a = z(r);
			M(n);
			var o = z(n, 2), s = R(o, !0);
			M(t), B((e, t, n) => {
				G(i, e), G(a, ` ${t ?? ""}`), o.disabled = V(m) === "trust", G(s, n);
			}, [
				() => Z("proxy_title", {
					ip: V(oe).ip,
					share: Math.round(V(oe).share * 100)
				}),
				() => Z("proxy_text"),
				() => Z("proxy_trust", { ip: V(oe).ip })
			]), H("click", o, () => ce(V(oe).ip)), W(e, t);
		};
		K(ge, (e) => {
			V(oe) && e(_e);
		});
		var et = z(ge, 2), tt = I(et), nt = I(tt), rt = I(nt), it = z(rt);
		{
			let e = /* @__PURE__ */ N(() => Z("stopped_help"));
			u1(it, { get text() {
				return V(e);
			} });
		}
		M(nt);
		var at = z(nt, 2), ot = R(at, !0), st = z(at, 2), ct = R(st, !0), lt = z(st, 2), ut = (e) => {
			var t = e0(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("stopped_m_note")]), W(e, t);
		};
		K(lt, (e) => {
			V(O) && e(ut);
		}), M(tt);
		var dt = z(tt, 2), ft = I(dt), pt = R(ft, !0), mt = z(ft, 2), ht = R(mt, !0), gt = z(mt, 2), _t = R(gt, !0), en = z(gt, 2), tn = (e) => {
			var t = e0(), n = R(t, !0);
			B((e, r) => {
				X(t, "title", e), G(n, r);
			}, [() => Z("notfound_help"), () => Z("notfound_sub", { count: i_(V(b).not_found) })]), W(e, t);
		};
		K(en, (e) => {
			V(b)?.not_found && e(tn);
		}), M(dt);
		var nn = z(dt, 2), rn = I(nn), an = R(rn, !0), on = z(rn, 2), sn = R(on, !0), cn = R(z(on, 2), !0);
		M(nn);
		var ln = z(nn, 2), un = I(ln), dn = I(un), fn = z(dn);
		{
			let e = /* @__PURE__ */ N(() => Z("blocked_help"));
			u1(fn, { get text() {
				return V(e);
			} });
		}
		M(un);
		var pn = z(un, 2), mn = R(pn, !0), hn = R(z(pn, 2), !0);
		M(ln);
		var gn = z(ln, 2), _n = I(gn), er = I(_n), tr = z(er);
		{
			let e = /* @__PURE__ */ N(() => Z("slowed_help"));
			u1(tr, { get text() {
				return V(e);
			} });
		}
		M(_n);
		var nr = z(_n, 2), rr = R(nr, !0), ir = R(z(nr, 2), !0);
		M(gn);
		var ar = z(gn, 2);
		let or;
		var sr = I(ar), cr = I(sr), lr = z(cr);
		{
			let e = /* @__PURE__ */ N(() => Z("attack_help"));
			u1(lr, { get text() {
				return V(e);
			} });
		}
		M(sr);
		var ur = z(sr, 2), dr = R(ur, !0), fr = z(ur, 2), pr = I(fr), mr = (e) => {
			var t = t0(), n = R(t, !0);
			B((e) => {
				t.disabled = V(m) === "attack", G(n, e);
			}, [() => Z("turn_off")]), H("click", t, () => ue(!1)), W(e, t);
		}, hr = (e) => {
			var t = gf();
			B((e) => G(t, e), [() => Z("auto_on")]), W(e, t);
		}, gr = (e) => {
			var t = t0(), n = R(t, !0);
			B((e) => {
				t.disabled = V(m) === "attack", G(n, e);
			}, [() => Z("turn_on")]), H("click", t, () => ue(!0)), W(e, t);
		};
		K(pr, (e) => {
			V(c).status.under_attack_forced ? e(mr) : V(c).status.under_attack ? e(hr, 1) : e(gr, -1);
		}), M(fr), M(ar), M(et);
		var _r = z(et, 2), ei = R(_r, !0), ti = z(_r, 2), ni = I(ti), ri = R(I(ni), !0);
		M(ni), s1(z(ni, 2), { get series() {
			return V(c).stats.series;
		} }), M(ti);
		var ii = z(ti, 2), ai = I(ii), oi = I(ai), si = I(oi), ci = z(si);
		{
			let e = /* @__PURE__ */ N(() => Z("reached_help"));
			u1(ci, { get text() {
				return V(e);
			} });
		}
		M(oi), M(ai);
		var li = z(ai, 2), ui = (e) => {
			var t = p1(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("reached_empty")]), W(e, t);
		}, di = (e) => {
			var t = r0(), n = I(t);
			q(n, 21, () => V(C), (e) => e.why + e.page, (e, t) => {
				var n = n0(), r = I(n), i = R(r, !0), a = z(r), o = R(a, !0), s = z(a), c = R(s), l = R(z(s), !0);
				M(n), B((e, t, n, r) => {
					G(i, e), G(o, t), dm(c, `width:${n ?? ""}%`), G(l, r);
				}, [
					() => ee(V(t).why),
					() => D(V(t).page),
					() => Math.max(2, Math.round(V(t).count / V(w) * 100)),
					() => Q(V(t).count)
				]), W(e, n);
			}), M(n), M(t), W(e, t);
		};
		K(li, (e) => {
			V(C).length === 0 ? e(ui) : e(di, -1);
		}), M(ii);
		var fi = z(ii, 2), pi = (e) => {
			var t = o0(), n = I(t), r = I(n), i = I(r), a = z(i);
			{
				let e = /* @__PURE__ */ N(() => Z("groups_help"));
				u1(a, { get text() {
					return V(e);
				} });
			}
			M(r), M(n);
			var o = z(n, 2), s = I(o);
			q(s, 21, () => V(se), (e) => e.user_agent, (e, t) => {
				var n = a0(), r = I(n), i = I(r), a = R(i, !0), o = z(i, 2), s = I(o, !0), l = z(s), u = (e) => {
					var n = gf();
					B((e) => G(n, `\u00b7 ${e ?? ""}`), [() => Z("group_countries", { countries: Q(V(t).country_count) })]), W(e, n);
				};
				K(l, (e) => {
					V(t).country_count && e(u);
				}), M(o);
				var d = z(o, 2);
				q(d, 21, () => V(t).countries, (e) => e[0], (e, t) => {
					var n = i0(), r = R(n, !0);
					B((e) => {
						X(n, "title", e), G(r, V(t)[0]);
					}, [() => Q(V(t)[1])]), W(e, n);
				}), M(d), M(r);
				var f = z(r), p = I(f), m = R(p, !0), h = R(z(p, 2), !0);
				M(f), M(n), B((e, n, r) => {
					X(i, "title", V(t).user_agent), G(a, V(t).user_agent), G(s, e), G(m, n), G(h, r);
				}, [
					() => Z("group_summary", {
						addresses: Q(V(t).addresses),
						networks: Q(V(t).networks)
					}),
					() => Z("group_counts", {
						requests: Q(V(t).requests),
						stopped: Q(V(t).stopped),
						solved: Q(V(t).solved)
					}),
					() => l_(V(c).stats.now - V(t).last_seen)
				]), W(e, n);
			}), M(s), M(o), M(t), B((e) => G(i, `${e ?? ""} `), [() => Z("groups_title")]), W(e, t);
		};
		K(fi, (e) => {
			V(se).length && e(pi);
		});
		var P = z(fi, 2), mi = I(P), hi = I(mi), gi = I(hi), _i = I(gi), ea = z(_i);
		{
			let e = /* @__PURE__ */ N(() => Z("top_help"));
			u1(ea, { get text() {
				return V(e);
			} });
		}
		M(gi), M(hi);
		var ta = z(hi, 2), na = (e) => {
			var t = p1(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("top_empty")]), W(e, t);
		}, ra = (e) => {
			var t = d0(), n = I(t), r = I(n), i = I(r), a = R(i, !0), o = z(i), s = R(o, !0), l = z(o), u = R(l, !0), d = z(l), f = R(d, !0), p = R(z(d), !0);
			pe(), M(r), M(n);
			var h = z(n);
			q(h, 21, () => V(c).stats.top_ips.slice(0, 10), (e) => e.ip, (e, t) => {
				var n = u0(), r = I(n), i = I(r), a = R(i, !0), o = z(i), s = (e) => {
					var n = i0(), r = R(n, !0);
					B(() => G(r, V(t).country)), W(e, n);
				};
				K(o, (e) => {
					V(t).country && e(s);
				});
				var l = z(o, 2), u = R(l, !0);
				M(r);
				var d = z(r), f = R(d, !0), p = z(d), h = R(p, !0), g = z(p), _ = R(g, !0), v = z(g), y = R(v, !0), b = z(v), x = I(b), S = (e) => {
					var t = s0(), n = R(t, !0);
					B((e, r) => {
						X(t, "title", e), G(n, r);
					}, [() => Z("proxy_badge_title"), () => Z("proxy_badge")]), W(e, t);
				}, C = (e) => {
					var t = s0(), n = R(t, !0);
					B((e, r) => {
						X(t, "title", e), G(n, r);
					}, [() => Z("group_badge_title"), () => Z("group_badge")]), W(e, t);
				}, w = /* @__PURE__ */ N(() => V(k).has(V(t).user_agent)), T = (e) => {
					var t = c0(), n = R(t, !0);
					B((e) => G(n, e), [() => Z("badge_blocked")]), W(e, t);
				}, E = /* @__PURE__ */ N(() => V(re).has(V(t).ip)), ee = (e) => {
					var n = l0(), r = R(n, !0);
					B((e, i) => {
						n.disabled = V(m) === "ban:" + V(t).ip, X(n, "title", e), G(r, i);
					}, [() => Z("block24_title"), () => Z("block24")]), H("click", n, () => ae(V(t).ip, 24)), W(e, n);
				};
				K(x, (e) => {
					V(oe)?.ip === V(t).ip ? e(S) : V(w) ? e(C, 1) : V(E) ? e(T, 2) : e(ee, -1);
				}), M(b), M(n), B((e, n, r, i, o, s) => {
					G(a, V(t).ip), X(l, "title", V(t).user_agent), G(u, e), G(f, n), G(h, r), X(g, "title", i), G(_, o), G(y, s);
				}, [
					() => V(t).user_agent || Z("no_ua"),
					() => Q(V(t).denied),
					() => Q(V(t).throttled),
					() => Z("n_passed", { count: Q(V(t).solved) }),
					() => Q(V(t).challenged),
					() => l_(V(c).stats.now - V(t).last_seen)
				]), W(e, n);
			}), M(h), M(t), B((e, t, n, r, i) => {
				G(a, e), G(s, t), G(u, n), G(f, r), G(p, i);
			}, [
				() => Z("col_address"),
				() => Z("col_blocked"),
				() => Z("col_slowed"),
				() => Z("col_checks"),
				() => Z("col_last_seen")
			]), W(e, t);
		};
		K(ta, (e) => {
			V(c).stats.top_ips.length === 0 ? e(na) : e(ra, -1);
		}), M(mi);
		var ia = z(mi, 2), aa = I(ia), oa = I(aa), sa = I(oa), ca = z(sa);
		{
			let e = /* @__PURE__ */ N(() => Z("bans_help"));
			u1(ca, { get text() {
				return V(e);
			} });
		}
		M(oa), M(aa);
		var la = z(aa, 2), ua = (e) => {
			var t = p1(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("bans_empty")]), W(e, t);
		}, da = (e) => {
			var t = p0(), n = I(t);
			q(n, 21, () => V(c).bans, (e) => e.net, (e, t) => {
				var n = f0(), r = I(n), i = I(r), a = R(i, !0), o = z(i), s = I(o, !0), c = z(s), l = (e) => {
					var n = gf();
					B(() => G(n, `\u00b7 ${V(t).reason ?? ""}`)), W(e, n);
				};
				K(c, (e) => {
					V(t).reason && e(l);
				}), M(o), M(r);
				var u = z(r), d = I(u), f = R(d, !0);
				M(u), M(n), B((e, n, r) => {
					G(a, e), G(s, n), d.disabled = V(m) === "unban:" + V(t).net, G(f, r);
				}, [
					() => V(t).net.replace(/\/(32|128)$/, ""),
					() => u_(V(t).expires),
					() => Z("unblock")
				]), H("click", d, () => A(V(t).net)), W(e, n);
			}), M(n), M(t), W(e, t);
		};
		K(la, (e) => {
			V(c).bans.length === 0 ? e(ua) : e(da, -1);
		});
		var fa = z(la, 2), pa = (e) => {
			var t = h0(), n = L(t), r = R(n, !0), i = z(n, 2), a = I(i);
			q(a, 21, () => V(c).stats.top_rules.slice(0, 6), (e) => e.rule, (e, t) => {
				var n = m0(), r = I(n), i = R(r, !0), a = R(z(r), !0);
				M(n), B((e) => {
					G(i, V(t).rule), G(a, e);
				}, [() => Q(V(t).count)]), W(e, n);
			}), M(a), M(i), B((e) => G(r, e), [() => Z("top_rules")]), W(e, t);
		};
		K(fa, (e) => {
			V(c).stats.top_rules.length && e(pa);
		}), M(ia), M(P);
		var ma = z(P, 2), ha = I(ma), ga = I(ha), _a = R(ga, !0), eo = z(ga, 2), to = I(eo);
		q(to, 21, () => _, (e) => e.id, (e, t) => {
			var n = g0();
			let r;
			var i = R(n, !0);
			B(() => {
				X(n, "aria-pressed", V(p) === V(t).id), r = J(n, 1, "svelte-tr1x4p", null, r, { active: V(p) === V(t).id }), G(i, V(t).label);
			}), H("click", n, () => F(p, V(t).id, !0)), W(e, n);
		}), M(to);
		var no = z(to, 2), ro = R(no, !0);
		M(eo), M(ha);
		var io = z(ha, 2), ao = (e) => {
			var t = p1(), n = R(t, !0);
			B((e) => G(n, e), [() => V(l).length ? Z("feed_none_kind") : Z("feed_waiting")]), W(e, t);
		}, oo = (e) => {
			var i = sv(), s = L(i), c = I(s), l = I(c), d = I(l), f = I(d), p = R(f, !0), h = z(f), g = R(h, !0), _ = z(h), v = R(_, !0), y = z(_), b = R(y, !0), x = z(y), S = R(x, !0), C = z(x), w = R(C, !0), E = z(C), ee = R(I(E), !0);
			M(E), M(d), M(l);
			var D = z(l);
			q(D, 21, () => V(te), (e) => e.seq, (e, r) => {
				let i = /* @__PURE__ */ N(() => d_[V(r).action] ?? {
					key: V(r).action,
					tone: "idle"
				});
				var s = av();
				let c;
				var l = I(s), d = R(l, !0), f = z(l), p = I(f), h = R(p, !0), g = z(p), _ = (e) => {
					var t = i0(), n = R(t, !0);
					B((e) => {
						X(t, "title", e), G(n, V(r).country);
					}, [() => u(V(r))]), W(e, t);
				};
				K(g, (e) => {
					V(r).country && e(_);
				});
				var v = z(g), y = (e) => {
					var t = _0();
					let n;
					var i = R(t, !0);
					B((e, a) => {
						n = J(t, 1, "vpn svelte-tr1x4p", null, n, { sure: V(r).vpn.sure }), X(t, "title", e), G(i, a);
					}, [() => Z(V(r).vpn.sure ? "vpn_title" : "vpn_maybe_title", { network: V(r).vpn.network }), () => Z(V(r).vpn.sure ? "vpn_tag" : "vpn_maybe_tag")]), W(e, t);
				};
				K(v, (e) => {
					V(r).vpn && e(y);
				});
				var b = z(v), x = (e) => {
					var t = ev(), n = R(t, !0);
					B((e) => G(n, e), [() => u(V(r))]), W(e, t);
				};
				K(b, (e) => {
					(V(r).city || V(r).region) && e(x);
				}), M(f);
				var S = z(f), C = I(S), w = R(C, !0), E = z(C), ee = (e) => {
					var t = tv(), n = R(t, !0);
					B((e, r) => {
						X(t, "title", e), G(n, r);
					}, [() => Z("not_enforced_title"), () => Z("not_enforced")]), W(e, t);
				};
				K(E, (e) => {
					V(r).monitor && e(ee);
				}), M(S);
				var D = z(S), te = I(D, !0), O = z(te), ne = (e) => {
					var t = nv(), n = R(t, !0);
					B((e, r) => {
						X(t, "title", e), G(n, r);
					}, [() => Z(V(r).rule === "exploit-probe" || V(r).rule === "known-bad" ? "atk_title_probe" : "atk_title", { type: Z(T[V(r).rule]) }), () => Z("atk_tag")]), W(e, t);
				};
				K(O, (e) => {
					T[V(r).rule] && e(ne);
				}), M(D);
				var re = z(D), ie = R(re), ae = z(re), oe = R(ae, !0), se = z(ae), k = I(se), ce = R(k, !0), A = z(k, 2), ue = (e) => {
					var t = _f(), i = L(t), a = (e) => {
						var t = rv(), n = R(t, !0);
						B((e) => G(n, e), [() => Z("always_blocked_done")]), W(e, t);
					}, o = /* @__PURE__ */ N(() => V(n).includes(V(r).ip)), s = (e) => {
						var t = iv(), n = R(t, !0);
						B((e, i) => {
							t.disabled = V(m) === "always:" + V(r).ip, X(t, "title", e), G(n, i);
						}, [() => Z("always_block_title", { ip: V(r).ip }), () => Z("always_block")]), H("click", t, () => le(V(r).ip)), W(e, t);
					};
					K(i, (e) => {
						V(o) ? e(a) : e(s, -1);
					}), W(e, t);
				}, de = /* @__PURE__ */ N(() => a(V(r)) && !o(V(r).ip));
				K(A, (e) => {
					V(de) && e(ue);
				}), M(se), M(s), B((e, t, n, a, o, l, u, p) => {
					c = J(s, 1, "svelte-tr1x4p", null, c, { leaving: e }), G(d, t), X(f, "title", n), G(h, V(r).ip), J(C, 1, `ks-badge ${V(i).tone ?? ""}`, "svelte-tr1x4p"), G(w, a), G(te, o), X(re, "title", `${V(r).method ?? ""} ${V(r).path ?? ""}${V(r).query ? "?" + V(r).query : ""}`), G(ie, `${V(r).method ?? ""} ${V(r).path ?? ""}${V(r).query ? "?" + V(r).query : ""}`), X(ae, "title", V(r).user_agent), G(oe, l), X(k, "title", u), G(ce, p);
				}, [
					() => a(V(r)) && V(n).includes(V(r).ip),
					() => a_(V(r).ts),
					() => V(r).forwarded ? Z("forwarded_title", { chain: V(r).forwarded }) : "",
					() => Z(V(i).key),
					() => j(V(r)),
					() => V(r).user_agent || Z("none_sent"),
					() => Z("view_log_title", { ip: V(r).ip }),
					() => Z("view_log")
				]), H("click", k, () => t.openLogs(V(r).ip, V(r).action === "notfound" ? "notfound" : "")), W(e, s);
			}), M(D), M(c), M(s);
			var O = z(s, 2), ne = (e) => {
				var t = ov(), n = R(t, !0);
				B(() => G(n, V(r))), W(e, t);
			};
			K(O, (e) => {
				V(r) && e(ne);
			});
			var re = R(z(O, 2), !0);
			B((e, t, n, r, i, a, o, s) => {
				G(p, e), G(g, t), G(v, n), G(b, r), G(S, i), G(w, a), G(ee, o), G(re, s);
			}, [
				() => Z("col_time"),
				() => Z("col_address"),
				() => Z("col_outcome"),
				() => Z("col_why"),
				() => Z("col_request"),
				() => Z("col_browser"),
				() => Z("col_actions"),
				() => Z("feed_note")
			]), W(e, i);
		};
		K(io, (e) => {
			V(te).length === 0 ? e(ao) : e(oo, -1);
		}), M(ma), B((e, t, n, r, i, a, o, s, l, u, d, p, m, h, g, _, v, y, b, x, S, C, w, T, E, ee) => {
			X(et, "aria-label", e), G(rt, `${t ?? ""} `), G(ot, n), G(ct, r), G(pt, i), G(ht, a), G(_t, o), G(an, s), G(sn, l), G(cn, u), G(dn, `${d ?? ""} `), G(mn, p), G(hn, m), G(er, `${h ?? ""} `), G(rr, g), G(ir, _), or = J(ar, 1, "tile attack svelte-tr1x4p", null, or, { on: V(c).status.under_attack }), G(cr, `${v ?? ""} `), G(dr, y), G(ei, b), G(ri, x), G(si, `${S ?? ""} `), G(_i, `${C ?? ""} `), G(sa, `${w ?? ""} `), G(_a, T), X(to, "aria-label", E), X(no, "aria-pressed", V(f)), G(ro, ee);
		}, [
			() => Z("tiles_label"),
			() => V(O) ? Z("tile_stopped_m") : Z("tile_stopped"),
			() => i_(V(x).stopped),
			() => Z("since_start", { count: i_(V(S)) }),
			() => Z("tile_reached"),
			() => i_(V(x).reached),
			() => Z("since_start", { count: i_((V(b)?.allow ?? 0) + (V(b)?.pass ?? 0)) }),
			() => Z("tile_checks"),
			() => i_(V(x).checks),
			() => Z("checks_sub", {
				passed: i_(V(x).solved),
				count: i_(V(b)?.challenge)
			}),
			() => Z("tile_blocked"),
			() => i_(V(x).blocked),
			() => Z("since_start", { count: i_(V(b)?.deny) }),
			() => Z("tile_slowed"),
			() => i_(V(x).slowed),
			() => Z("since_start", { count: i_(V(b)?.throttle) }),
			() => Z("tile_attack"),
			() => V(c).status.under_attack ? Z("on") : Z("off"),
			() => Z("tiles_note", { duration: s_(V(c).status.uptime_secs) }),
			() => Z("chart_title"),
			() => Z("reached_title"),
			() => Z("top_title"),
			() => Z("bans_title"),
			() => Z("feed_title"),
			() => Z("feed_show"),
			() => V(f) ? Z("resume") : Z("pause")
		]), H("click", no, () => F(f, !V(f))), W(e, i);
	};
	K(he, (e) => {
		V(c) && !V(c).running ? e(ge) : V(c) ? e(et, -1) : e(_e, 1);
	}), W(e, de), gt();
}
af(["click"]);
// src/lib/Field.svelte
var dv = /* @__PURE__ */ U("<p class=\"hint svelte-4fnvw7\"> </p>"), fv = /* @__PURE__ */ U("<div><div class=\"label svelte-4fnvw7\"><span> </span> <!></div> <div class=\"control svelte-4fnvw7\"><!> <!></div></div>");
function $(e, t) {
	ht(t, !0);
	let n = rg(t, "hint", 3, ""), r = rg(t, "wide", 3, !1);
	var i = fv();
	let a;
	var o = I(i), s = I(o), c = R(s, !0), l = z(s, 2), u = (e) => {
		{
			let n = /* @__PURE__ */ N(() => Z("about", { label: t.label }));
			u1(e, {
				get text() {
					return t.help;
				},
				get label() {
					return V(n);
				}
			});
		}
	};
	K(l, (e) => {
		t.help && e(u);
	}), M(o);
	var d = z(o, 2), f = I(d);
	lm(f, () => t.children);
	var p = z(f, 2), m = (e) => {
		var t = dv(), r = R(t, !0);
		B(() => G(r, n())), W(e, t);
	};
	K(p, (e) => {
		n() && e(m);
	}), M(d), M(i), B(() => {
		a = J(i, 1, "field svelte-4fnvw7", null, a, { wide: r() }), G(c, t.label);
	}), W(e, i), gt();
}
// src/lib/Lines.svelte
var pv = /* @__PURE__ */ U("<textarea class=\"ks-textarea\" spellcheck=\"false\"></textarea>");
function mv(e, t) {
	ht(t, !0);
	let n = rg(t, "value", 31, () => aa([])), r = rg(t, "placeholder", 3, ""), i = rg(t, "rows", 3, 3), a = /* @__PURE__ */ P(aa((n() ?? []).join("\n"))), o = JSON.stringify(n() ?? []);
	cs(() => {
		let e = JSON.stringify(n() ?? []);
		e !== o && (o = e, F(a, (n() ?? []).join("\n"), !0));
	});
	var s = pv();
	(function(e) {
		A && /* @__PURE__ */ pa(e) !== null && ha(e);
	})(s), B(() => {
		X(s, "rows", i()), X(s, "placeholder", r()), X(s, "aria-label", t.label), ih(s, V(a));
	}), H("input", s, function(e) {
		F(a, e.currentTarget.value, !0);
		let r = V(a).split(/[\n,]+/).map((e) => e.trim()).filter(Boolean);
		o = JSON.stringify(r), n(r), t.onchange?.(r);
	}), W(e, s), gt();
}
af(["input"]);
// src/assets/flags.woff2?inline
var hv = "data:font/woff2;base64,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", gv = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(" "), _v = (e) => /^[A-Z]{2}$/.test(e) ? String.fromCodePoint(...[...e].map((e) => 127397 + e.charCodeAt(0))) : "", ey;
try {
	ey = new Intl.DisplayNames([sg, "en"], { type: "region" });
} catch {
	ey = null;
}
var ty = (e) => {
	try {
		return ey?.of(e) || e;
	} catch {
		return e;
	}
}, ny = !1;
function ry() {
	if (ny || typeof document > "u") return;
	ny = !0;
	let e = document.createElement("style");
	e.textContent = `@font-face{font-family:"KS Flags";unicode-range:U+1F1E6-1F1FF;src:url(${hv}) format("woff2");font-display:swap}`, document.head.appendChild(e);
}
// src/lib/CountryPicker.svelte
var iy = /* @__PURE__ */ U("<button type=\"button\"><span class=\"flag svelte-apsy5f\" aria-hidden=\"true\"> </span><span class=\"code svelte-apsy5f\"> </span><span class=\"n svelte-apsy5f\"> </span></button>"), ay = /* @__PURE__ */ U("<h3 class=\"svelte-apsy5f\"> </h3> <div class=\"bubbles svelte-apsy5f\"></div>", 1), oy = /* @__PURE__ */ U("<button type=\"button\"><span class=\"flag svelte-apsy5f\" aria-hidden=\"true\"> </span><span class=\"code svelte-apsy5f\"> </span></button>"), sy = /* @__PURE__ */ U("<input class=\"ks-input svelte-apsy5f\" type=\"search\"/>"), cy = /* @__PURE__ */ U("<div class=\"bubbles all svelte-apsy5f\"></div>"), ly = /* @__PURE__ */ U("<div class=\"picker svelte-apsy5f\"><p class=\"how svelte-apsy5f\"> </p> <div class=\"legend svelte-apsy5f\"><span class=\"bubble svelte-apsy5f\"><span class=\"code svelte-apsy5f\">AA</span></span> <span class=\"bubble check svelte-apsy5f\"><span class=\"code svelte-apsy5f\">AA</span></span> <span class=\"bubble block svelte-apsy5f\"><span class=\"code svelte-apsy5f\">AA</span></span> </div> <!> <!> <div class=\"setall svelte-apsy5f\" role=\"group\"><span> </span> <button type=\"button\" class=\"ks-btn small\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button></div> <p class=\"ks-sub setall-note svelte-apsy5f\"> </p> <div class=\"allhead svelte-apsy5f\"><button type=\"button\" class=\"ks-btn small\"> </button> <!></div> <!></div>");
function uy(e, t) {
	ht(t, !0);
	let n = rg(t, "block", 31, () => aa([])), r = rg(t, "check", 31, () => aa([])), i = rg(t, "traffic", 19, () => []), a = rg(t, "home", 19, () => []), o = /* @__PURE__ */ N(() => a().length ? a() : i().slice(0, 1).map((e) => e.cc)), s = (e) => V(o).includes(e);
	ry();
	let c = /* @__PURE__ */ P(""), l = /* @__PURE__ */ P(!1), u = (e) => n().includes(e) ? "block" : r().includes(e) ? "check" : "";
	function d(e) {
		let t = u(e);
		n(n().filter((t) => t !== e)), r(r().filter((t) => t !== e)), t === "" ? r([...r(), e]) : t === "check" && !s(e) && n([...n(), e]);
	}
	function f(e) {
		n(e === "block" ? gv.filter((e) => !s(e)) : []), r(e === "check" ? [...gv] : []);
	}
	let p = /* @__PURE__ */ N(() => i().filter((e) => gv.includes(e.cc))), m = /* @__PURE__ */ N(() => new Set(V(p).map((e) => e.cc))), h = /* @__PURE__ */ N(() => [...n(), ...r()].filter((e) => !V(m).has(e))), g = /* @__PURE__ */ N(() => V(c).trim().toLowerCase()), _ = /* @__PURE__ */ N(() => gv.filter((e) => !V(g) || e.toLowerCase() === V(g) || ty(e).toLowerCase().includes(V(g)))), v = (e) => {
		let t = u(e);
		return `${ty(e)} (${e}): ${Z(t === "block" ? "cc_state_block" : t === "check" ? "cc_state_check" : "cc_state_off")}` + (s(e) ? `. ${Z("cc_home_never_block")}` : "");
	};
	var y = ly(), b = I(y), x = R(b, !0), S = z(b, 2), C = z(I(S)), w = z(C, 2), T = z(w, 2, !0);
	M(S);
	var E = z(S, 2), ee = (e) => {
		var t = ay(), n = L(t), r = R(n, !0), i = z(n, 2);
		q(i, 21, () => V(p), (e) => e.cc, (e, t) => {
			var n = iy(), r = I(n), i = R(r, !0), a = z(r), o = R(a, !0), s = R(z(a), !0);
			M(n), B((e, r, a, c, l) => {
				J(n, 1, `bubble ${e ?? ""}`, "svelte-apsy5f"), X(n, "aria-label", r), X(n, "title", a), G(i, c), G(o, V(t).cc), G(s, l);
			}, [
				() => u(V(t).cc),
				() => v(V(t).cc) + ". " + Z("cc_requests", { n: i_(V(t).requests) }),
				() => v(V(t).cc) + "\n" + Z("cc_requests", { n: i_(V(t).requests) }),
				() => _v(V(t).cc),
				() => i_(V(t).requests)
			]), H("click", n, () => d(V(t).cc)), W(e, n);
		}), M(i), B((e) => G(r, e), [() => Z("cc_seen")]), W(e, t);
	};
	K(E, (e) => {
		V(p).length && e(ee);
	});
	var D = z(E, 2), te = (e) => {
		var t = ay(), n = L(t), r = R(n, !0), i = z(n, 2);
		q(i, 20, () => V(h), (e) => e, (e, t) => {
			var n = oy(), r = I(n), i = R(r, !0), a = R(z(r), !0);
			M(n), B((e, r, o, s) => {
				J(n, 1, `bubble ${e ?? ""}`, "svelte-apsy5f"), X(n, "aria-label", r), X(n, "title", o), G(i, s), G(a, t);
			}, [
				() => u(t),
				() => v(t),
				() => v(t),
				() => _v(t)
			]), H("click", n, () => d(t)), W(e, n);
		}), M(i), B((e) => G(r, e), [() => Z("cc_chosen")]), W(e, t);
	};
	K(D, (e) => {
		V(h).length && e(te);
	});
	var O = z(D, 2), ne = I(O), re = R(ne, !0), ie = z(ne, 2), ae = R(ie, !0), oe = z(ie, 2), se = R(oe, !0), k = z(oe, 2), ce = R(k, !0);
	M(O);
	var le = z(O, 2), A = R(le, !0), ue = z(le, 2), j = I(ue), de = R(j, !0), fe = z(j, 2), pe = (e) => {
		var t = sy();
		Y(t), B((e, n) => {
			X(t, "placeholder", e), X(t, "aria-label", n);
		}, [() => Z("cc_search"), () => Z("cc_search")]), lh(t, () => V(c), (e) => F(c, e)), W(e, t);
	};
	K(fe, (e) => {
		V(l) && e(pe);
	}), M(ue);
	var me = z(ue, 2), he = (e) => {
		var t = cy();
		q(t, 20, () => V(_), (e) => e, (e, t) => {
			var n = oy(), r = I(n), i = R(r, !0), a = R(z(r), !0);
			M(n), B((e, r, o, s) => {
				J(n, 1, `bubble ${e ?? ""}`, "svelte-apsy5f"), X(n, "aria-label", r), X(n, "title", o), G(i, s), G(a, t);
			}, [
				() => u(t),
				() => v(t),
				() => v(t),
				() => _v(t)
			]), H("click", n, () => d(t)), W(e, n);
		}), M(t), W(e, t);
	};
	K(me, (e) => {
		V(l) && e(he);
	}), M(y), B((e, t, i, a, o, s, c, u, d, f, p) => {
		G(x, e), G(C, `${t ?? ""} `), G(w, `${i ?? ""} `), G(T, a), X(O, "aria-label", o), G(re, s), G(ae, c), G(se, u), k.disabled = !n().length && !r().length, G(ce, d), G(A, f), X(j, "aria-expanded", V(l)), G(de, p);
	}, [
		() => Z("cc_how"),
		() => Z("cc_state_off"),
		() => Z("cc_state_check"),
		() => Z("cc_state_block"),
		() => Z("cc_set_all"),
		() => Z("cc_set_all"),
		() => Z("cc_all_check"),
		() => Z("cc_all_block"),
		() => Z("cc_all_clear"),
		() => V(o).length ? Z("cc_set_all_home", { list: V(o).join(", ") }) : Z("cc_set_all_note"),
		() => V(l) ? Z("cc_hide_all") : Z("cc_show_all")
	]), H("click", ie, () => f("check")), H("click", oe, () => f("block")), H("click", k, () => f("")), H("click", j, () => F(l, !V(l))), W(e, y), gt();
}
af(["click"]);
// src/lib/RegionPicker.svelte
var dy = /* @__PURE__ */ U("<button type=\"button\"><span class=\"flag svelte-x2sdz9\" aria-hidden=\"true\"> </span><span class=\"code svelte-x2sdz9\"> </span><span class=\"n svelte-x2sdz9\"> </span></button>"), fy = /* @__PURE__ */ U("<h3 class=\"svelte-x2sdz9\"> </h3> <div class=\"bubbles svelte-x2sdz9\"></div>", 1), py = /* @__PURE__ */ U("<button type=\"button\"><span class=\"flag svelte-x2sdz9\" aria-hidden=\"true\"> </span><span class=\"code svelte-x2sdz9\"> </span></button>"), my = /* @__PURE__ */ U("<option> </option>"), hy = /* @__PURE__ */ U("<p class=\"how svelte-x2sdz9\"> </p>"), gy = /* @__PURE__ */ U("<div class=\"picker svelte-x2sdz9\"><p class=\"how svelte-x2sdz9\"> </p> <div class=\"legend svelte-x2sdz9\"><span class=\"bubble check svelte-x2sdz9\"> </span> <span class=\"bubble block svelte-x2sdz9\"> </span> <span class=\"bubble allow svelte-x2sdz9\"> </span></div> <!> <!> <div class=\"addrow svelte-x2sdz9\"><input class=\"ks-input cc svelte-x2sdz9\" type=\"text\" maxlength=\"2\" placeholder=\"US\"/> <select class=\"ks-input svelte-x2sdz9\"><option> </option><!></select> <button type=\"button\" class=\"ks-btn small\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button></div> <!></div>");
function _y(e, t) {
	ht(t, !0);
	let n = rg(t, "block", 31, () => aa([])), r = rg(t, "check", 31, () => aa([])), i = rg(t, "allow", 31, () => aa([])), a = rg(t, "traffic", 19, () => []), o = (e, t) => e.toLowerCase() === t.toLowerCase(), s = (e, t) => e.some((e) => o(e, t)), c = (e) => s(n(), e) ? "block" : s(r(), e) ? "check" : s(i(), e) ? "allow" : "";
	function l(e, t) {
		n(n().filter((t) => !o(t, e))), r(r().filter((t) => !o(t, e))), i(i().filter((t) => !o(t, e))), t === "check" ? r([...r(), e]) : t === "block" ? n([...n(), e]) : t === "allow" && i([...i(), e]);
	}
	let u = {
		"": "check",
		check: "block",
		block: "allow",
		allow: ""
	}, d = (e) => l(e, u[c(e)]), f = (e) => {
		let t = e.indexOf(":");
		return [e.slice(0, t).toUpperCase(), e.slice(t + 1)];
	}, p = (e) => Z(e === "block" ? "rg_state_block" : e === "check" ? "rg_state_check" : e === "allow" ? "rg_state_allow" : "cc_state_off"), m = (e) => {
		let [t, n] = f(e);
		return `${n}, ${ty(t)}: ${p(c(e))}`;
	}, h = /* @__PURE__ */ N(() => a().slice(0, 40)), g = /* @__PURE__ */ N(() => new Set(V(h).map((e) => e.region.toLowerCase()))), _ = /* @__PURE__ */ N(() => [
		...n(),
		...r(),
		...i()
	].filter((e) => !V(g).has(e.toLowerCase()))), v = /* @__PURE__ */ P(""), y = /* @__PURE__ */ P(aa([])), b = /* @__PURE__ */ P(""), x = /* @__PURE__ */ P("");
	function S(e) {
		let t = V(v).trim().toUpperCase();
		V(b) && /^[A-Z]{2}$/.test(t) && (l(`${t}:${V(b)}`, e), F(b, ""));
	}
	var C = gy(), w = I(C), T = R(w, !0), E = z(w, 2), ee = I(E), D = R(ee, !0), te = z(ee, 2), O = R(te, !0), ne = R(z(te, 2), !0);
	M(E);
	var re = z(E, 2), ie = (e) => {
		var t = fy(), n = L(t), r = R(n, !0), i = z(n, 2);
		q(i, 21, () => V(h), (e) => e.region, (e, t) => {
			let n = /* @__PURE__ */ N(() => {
				let [e, n] = f(V(t).region);
				return {
					c: e,
					name: n
				};
			});
			var r = dy(), i = I(r), a = R(i, !0), o = z(i), s = R(o, !0), l = R(z(o), !0);
			M(r), B((e, t, i, o, c) => {
				J(r, 1, `bubble ${e ?? ""}`, "svelte-x2sdz9"), X(r, "aria-label", t), X(r, "title", i), G(a, o), G(s, V(n).name), G(l, c);
			}, [
				() => c(V(t).region),
				() => m(V(t).region) + ". " + Z("cc_requests", { n: i_(V(t).requests) }),
				() => m(V(t).region) + "\n" + Z("cc_requests", { n: i_(V(t).requests) }),
				() => _v(V(n).c),
				() => i_(V(t).requests)
			]), H("click", r, () => d(V(t).region)), W(e, r);
		}), M(i), B((e) => G(r, e), [() => Z("rg_seen")]), W(e, t);
	};
	K(re, (e) => {
		V(h).length && e(ie);
	});
	var ae = z(re, 2), oe = (e) => {
		var t = fy(), n = L(t), r = R(n, !0), i = z(n, 2);
		q(i, 20, () => V(_), (e) => e, (e, t) => {
			let n = /* @__PURE__ */ N(() => {
				let [e, n] = f(t);
				return {
					c: e,
					name: n
				};
			});
			var r = py(), i = I(r), a = R(i, !0), o = R(z(i), !0);
			M(r), B((e, t, i, s) => {
				J(r, 1, `bubble ${e ?? ""}`, "svelte-x2sdz9"), X(r, "aria-label", t), X(r, "title", i), G(a, s), G(o, V(n).name);
			}, [
				() => c(t),
				() => m(t),
				() => m(t),
				() => _v(V(n).c)
			]), H("click", r, () => d(t)), W(e, r);
		}), M(i), B((e) => G(r, e), [() => Z("cc_chosen")]), W(e, t);
	};
	K(ae, (e) => {
		V(_).length && e(oe);
	});
	var se = z(ae, 2), k = I(se);
	Y(k);
	var ce = z(k, 2), le = I(ce), A = R(le, !0);
	le.value = le.__value = "", q(z(le), 16, () => V(y), (e) => e, (e, t) => {
		var n = my(), r = R(n, !0), i = {};
		B(() => {
			G(r, t), i !== (i = t) && (n.value = (n.__value = i) ?? "");
		}), W(e, n);
	}), M(ce), hm(ce);
	var ue = z(ce, 2), j = R(ue, !0), de = z(ue, 2), fe = R(de, !0), pe = z(de, 2), me = R(pe, !0);
	M(se);
	var he = z(se, 2), ge = (e) => {
		var t = hy(), n = R(t, !0);
		B(() => G(n, V(x))), W(e, t);
	};
	K(he, (e) => {
		V(x) && e(ge);
	}), M(C), B((e, t, n, r, i, a, o, s, c, l) => {
		G(T, e), G(D, t), G(O, n), G(ne, r), X(k, "aria-label", i), ce.disabled = !V(y).length, X(ce, "aria-label", a), G(A, o), ue.disabled = !V(b), G(j, s), de.disabled = !V(b), G(fe, c), pe.disabled = !V(b), G(me, l);
	}, [
		() => Z("rg_how"),
		() => Z("rg_state_check"),
		() => Z("rg_state_block"),
		() => Z("rg_state_allow"),
		() => Z("rg_country"),
		() => Z("rg_region"),
		() => V(y).length ? Z("rg_choose") : Z("rg_type_country"),
		() => Z("rg_state_check"),
		() => Z("rg_state_block"),
		() => Z("rg_state_allow")
	]), H("change", k, async function() {
		let e = V(v).trim().toUpperCase();
		if (F(y, [], !0), F(b, ""), F(x, ""), /^[A-Z]{2}$/.test(e)) try {
			let t = await pg("/regions?cc=" + e);
			F(y, t.regions ?? [], !0), V(y).length || F(x, Z("rg_no_names"), !0);
		} catch (e) {
			F(x, e.message, !0);
		}
	}), lh(k, () => V(v), (e) => F(v, e)), gm(ce, () => V(b), (e) => F(b, e)), H("click", ue, () => S("check")), H("click", de, () => S("block")), H("click", pe, () => S("allow")), W(e, C), gt();
}
af(["click", "change"]);
// src/lib/Apps.svelte
var e2 = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn small\"> </button>"), t2 = /* @__PURE__ */ U("<a target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), n2 = /* @__PURE__ */ U("<p> </p>"), r2 = /* @__PURE__ */ U("<p class=\"ks-note warn\"> </p>"), i2 = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn small ks-mono\"> </button>"), a2 = /* @__PURE__ */ U("<p class=\"ks-sub\"> </p>"), o2 = /* @__PURE__ */ U("<div class=\"own svelte-ul6v9f\"><!> <!> <p><button type=\"button\" class=\"ks-btn small\"> </button> <!></p> <!></div>"), s2 = /* @__PURE__ */ U("<div class=\"svc svelte-ul6v9f\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span class=\"name svelte-ul6v9f\"> </span></label> <span class=\"meta svelte-ul6v9f\"><!></span> <span class=\"acts svelte-ul6v9f\"><!> <!></span></div> <!> <!>", 1), c2 = /* @__PURE__ */ U("<p class=\"ks-note error\"> </p>"), l2 = /* @__PURE__ */ U("<div class=\"own svelte-ul6v9f\"><div class=\"ownhead svelte-ul6v9f\"><input class=\"ks-input svelte-ul6v9f\" type=\"text\" maxlength=\"60\"/> <label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <button type=\"button\" class=\"ks-btn small danger\"> </button></div> <!> <p class=\"ks-sub\"> </p></div>"), u2 = /* @__PURE__ */ U("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2><span class=\"ks-sub\"> </span></div> <h3 class=\"svelte-ul6v9f\"> </h3> <!> <!> <p class=\"ks-sub nightly svelte-ul6v9f\"> </p> <h3 class=\"svelte-ul6v9f\"> </h3> <!> <p class=\"ks-sub nightly svelte-ul6v9f\"> </p> <h3 class=\"svelte-ul6v9f\"> <!></h3> <!> <p><button type=\"button\" class=\"ks-btn\"> </button></p></div>");
function d2(e, t) {
	ht(t, !0);
	let n = (e, t = d) => {
		let n = /* @__PURE__ */ N(() => u(t().id));
		var r = s2(), i = L(r), a = I(i), c = I(a);
		Y(c);
		var l = R(z(c, 4), !0);
		M(a);
		var f = z(a, 2), h = I(f), b = (e) => {
			var n = gf();
			B((e) => G(n, e), [() => Z("apps_self", { name: t().name })]), W(e, n);
		}, x = (e) => {
			var t = gf();
			B((e) => G(t, e), [() => Z("apps_downloading")]), W(e, t);
		}, S = (e) => {
			var t = gf();
			B((e) => G(t, e), [() => V(n).updated ? Z("apps_count_updated", {
				count: V(n).cidrs.length,
				date: V(n).updated
			}) : Z("apps_count_builtin", { count: V(n).cidrs.length })]), W(e, t);
		}, C = (e) => {
			var n = gf();
			B((e) => G(n, e), [() => Z("apps_has_builtin", { count: t().addresses.length })]), W(e, n);
		}, w = (e) => {
			var t = gf();
			B((e) => G(t, e), [() => Z("apps_needs_download")]), W(e, t);
		};
		K(h, (e) => {
			t().kind === "own" ? e(b) : V(o) === t().id ? e(x, 1) : V(n)?.cidrs?.length ? e(S, 2) : t().addresses?.length ? e(C, 3) : e(w, -1);
		}), M(f);
		var T = z(f, 2), E = I(T), ee = (e) => {
			var n = e2(), r = R(n, !0);
			B((e) => {
				n.disabled = V(o) === t().id, G(r, e);
			}, [() => Z("apps_update")]), H("click", n, () => g(t())), W(e, n);
		};
		K(E, (e) => {
			V(n) && t().kind === "monitor" && e(ee);
		});
		var D = z(E, 2), te = (e) => {
			var n = t2(), r = R(n, !0);
			B((e) => {
				X(n, "href", t().about), G(r, e);
			}, [() => Z("apps_source")]), W(e, n);
		};
		K(D, (e) => {
			t().kind !== "own" && e(te);
		}), M(T), M(i);
		var O = z(i, 2), ne = (e) => {
			var n = n2(), r = R(n, !0);
			B(() => {
				J(n, 1, `ks-note ${V(s)[t().id].error ? "error" : "good"}`), G(r, V(s)[t().id].text);
			}), W(e, n);
		};
		K(O, (e) => {
			V(s)[t().id] && e(ne);
		});
		var re = z(O, 2), ie = (e) => {
			var r = o2(), i = I(r), a = () => V(n).cidrs, s = (e) => p(t(), { cidrs: e });
			{
				let e = /* @__PURE__ */ N(() => Z("apps_addresses", { name: t().name }));
				mv(i, {
					get value() {
						return a();
					},
					set value(e) {
						s(e);
					},
					rows: 2,
					placeholder: "192.0.2.10",
					get label() {
						return V(e);
					}
				});
			}
			var c = z(i, 2), l = (e) => {
				var n = r2(), r = R(n, !0);
				B((e) => G(r, e), [() => Z("apps_self_empty", { name: t().name })]), W(e, n);
			};
			K(c, (e) => {
				V(n).cidrs.length || e(l);
			});
			var u = z(c, 2), d = I(u), f = R(d, !0);
			q(z(d, 2), 16, () => (V(_)[t().id] ?? []).filter((e) => !V(n).cidrs.includes(e)), (e) => e, (e, n) => {
				var r = i2(), i = R(r);
				B(() => G(i, `+ ${n ?? ""}`)), H("click", r, () => y(t(), n)), W(e, r);
			}), M(u);
			var m = z(u, 2), h = (e) => {
				var n = a2(), r = R(n, !0);
				B((e) => G(r, e), [() => V(_)[t().id].length ? Z("apps_self_found") : Z("apps_self_none", { name: t().name })]), W(e, n);
			};
			K(m, (e) => {
				V(_)[t().id] && e(h);
			}), M(r), B((e) => {
				X(r, "data-id", t().id), d.disabled = V(o) === t().id, G(f, e);
			}, [() => Z("apps_self_find")]), H("click", d, () => v(t())), W(e, r);
		};
		K(re, (e) => {
			t().kind === "own" && V(n)?.enabled && e(ie);
		}), B(() => {
			ah(c, !!V(n)?.enabled), c.disabled = V(o) === t().id, G(l, t().name);
		}), H("change", c, (e) => m(t(), e.currentTarget)), W(e, r);
	}, r = rg(t, "draft", 15), i = /* @__PURE__ */ P(aa([])), a = /* @__PURE__ */ P(""), o = /* @__PURE__ */ P(""), s = /* @__PURE__ */ P(aa({})), c = /* @__PURE__ */ N(() => r().policy.apps ?? []), l = /* @__PURE__ */ N(() => V(c).filter((e) => !e.preset)), u = (e) => V(c).find((t) => t.preset === e);
	cs(() => {
		pg("/apps/services").then((e) => F(i, e.services ?? [], !0)).catch((e) => F(a, e.message, !0));
	});
	async function f(e) {
		F(o, e.id, !0), F(s, {
			...V(s),
			[e.id]: null
		}, !0);
		try {
			return await mg("/apps/fetch", { id: e.id });
		} catch (t) {
			return F(s, {
				...V(s),
				[e.id]: {
					text: t.message,
					error: !0
				}
			}, !0), null;
		} finally {
			F(o, "");
		}
	}
	function p(e, t) {
		let n = r().policy.apps ?? [], i = n.findIndex((t) => t.preset === e.id);
		i >= 0 ? n[i] = {
			...n[i],
			...t
		} : n.push({
			name: e.name,
			preset: e.id,
			enabled: !0,
			cidrs: [],
			updated: "",
			...t
		}), r(r().policy.apps = n, !0);
	}
	async function m(e, t) {
		await h(e, t.checked), t.checked = !!u(e.id)?.enabled;
	}
	async function h(e, t) {
		let n = u(e.id);
		if (!t) {
			n && p(e, { enabled: !1 });
			return;
		}
		if (e.kind === "own" || n?.cidrs?.length) {
			p(e, { enabled: !0 });
			return;
		}
		if (e.addresses?.length) {
			p(e, {
				enabled: !0,
				cidrs: [...e.addresses]
			});
			return;
		}
		let r = await f(e);
		r && (p(e, {
			enabled: !0,
			cidrs: r.addresses,
			updated: r.updated
		}), F(s, {
			...V(s),
			[e.id]: { text: Z("apps_downloaded", { count: r.addresses.length }) }
		}, !0));
	}
	async function g(e) {
		let t = await f(e);
		t && (p(e, {
			cidrs: t.addresses,
			updated: t.updated
		}), F(s, {
			...V(s),
			[e.id]: { text: Z("apps_downloaded", { count: t.addresses.length }) }
		}, !0));
	}
	let _ = /* @__PURE__ */ P(aa({}));
	async function v(e) {
		F(o, e.id, !0), F(s, {
			...V(s),
			[e.id]: null
		}, !0);
		try {
			let t = ((await pg("/logs?limit=200&text=" + encodeURIComponent(e.agent + "/"))).result?.events ?? []).filter((t) => (t.user_agent ?? "").startsWith(e.agent + "/")).map((e) => e.ip);
			F(_, {
				...V(_),
				[e.id]: [...new Set(t)].slice(0, 10)
			}, !0);
		} catch (t) {
			F(s, {
				...V(s),
				[e.id]: {
					text: t.message,
					error: !0
				}
			}, !0);
		} finally {
			F(o, "");
		}
	}
	let y = (e, t) => p(e, { cidrs: [.../* @__PURE__ */ new Set([...u(e.id)?.cidrs ?? [], t])] });
	var b = u2(), x = I(b), S = I(x), C = I(S), w = z(C);
	{
		let e = /* @__PURE__ */ N(() => Z("apps_help"));
		u1(w, { get text() {
			return V(e);
		} });
	}
	M(S);
	var T = R(z(S), !0);
	M(x);
	var E = z(x, 2), ee = R(E, !0), D = z(E, 2), te = (e) => {
		var t = c2(), n = R(t, !0);
		B(() => G(n, V(a))), W(e, t);
	};
	K(D, (e) => {
		V(a) && e(te);
	});
	var O = z(D, 2);
	q(O, 17, () => V(i).filter((e) => e.kind !== "harvester"), (e) => e.id, (e, t) => {
		n(e, () => V(t));
	});
	var ne = z(O, 2), re = R(ne, !0), ie = z(ne, 2), ae = R(ie, !0), oe = z(ie, 2);
	q(oe, 17, () => V(i).filter((e) => e.kind === "harvester"), (e) => e.id, (e, t) => {
		n(e, () => V(t));
	});
	var se = z(oe, 2), k = R(se, !0), ce = z(se, 2), le = I(ce), A = z(le);
	{
		let e = /* @__PURE__ */ N(() => Z("apps_own_help"));
		u1(A, { get text() {
			return V(e);
		} });
	}
	M(ce);
	var ue = z(ce, 2);
	q(ue, 18, () => V(l), (e) => e, (e, t, n) => {
		var i = l2(), a = I(i), o = I(a);
		Y(o);
		var s = z(o, 2), c = I(s);
		Y(c);
		var l = R(z(c, 4), !0);
		M(s);
		var u = z(s, 2), d = R(u, !0);
		M(a);
		var f = z(a, 2);
		{
			let e = /* @__PURE__ */ N(() => Z("apps_addresses", { name: t.name || "#" + (V(n) + 1) }));
			mv(f, {
				placeholder: "192.0.2.10",
				get label() {
					return V(e);
				},
				get value() {
					return t.cidrs;
				},
				set value(e) {
					t.cidrs = e;
				}
			});
		}
		var p = R(z(f, 2), !0);
		M(i), B((e, t, n, r, i) => {
			X(o, "placeholder", e), X(o, "aria-label", t), G(l, n), G(d, r), G(p, i);
		}, [
			() => Z("apps_name_ph"),
			() => Z("apps_name"),
			() => Z("apps_on"),
			() => Z("apps_remove"),
			() => Z("one_per_line")
		]), lh(o, () => t.name, (e) => t.name = e), fh(c, () => t.enabled, (e) => t.enabled = e), H("click", u, () => function(e) {
			r(r().policy.apps = (r().policy.apps ?? []).filter((t) => t !== e), !0);
		}(t)), W(e, i);
	});
	var j = z(ue, 2), de = I(j), fe = R(de, !0);
	M(j), M(b), B((e, t, n, r, i, a, o, s) => {
		G(C, `${e ?? ""} `), G(T, t), G(ee, n), G(re, r), G(ae, i), G(k, a), G(le, `${o ?? ""} `), G(fe, s);
	}, [
		() => Z("apps_title"),
		() => Z("apps_sub"),
		() => Z("apps_services"),
		() => Z("apps_nightly"),
		() => Z("apps_harvesters"),
		() => Z("apps_harvesters_note"),
		() => Z("apps_own"),
		() => Z("apps_add")
	]), H("click", de, function() {
		r(r().policy.apps = [...r().policy.apps ?? [], {
			name: "",
			preset: "",
			enabled: !0,
			cidrs: [],
			updated: ""
		}], !0);
	}), W(e, b), gt();
}
af(["change", "click"]);
// src/lib/KohaCheck.svelte
var f2 = /* @__PURE__ */ U("<p class=\"act svelte-35yq2i\"><button type=\"button\" class=\"ks-btn small\"> </button> <span class=\"ks-sub svelte-35yq2i\"> </span></p>"), p2 = /* @__PURE__ */ U("<p class=\"ks-sub svelte-35yq2i\"> </p>"), m2 = /* @__PURE__ */ U(" <a target=\"_blank\" rel=\"noopener noreferrer\"> </a>", 1), h2 = /* @__PURE__ */ U("<p class=\"ks-sub svelte-35yq2i\"> <!></p>"), g2 = /* @__PURE__ */ U("<div class=\"item svelte-35yq2i\"><h3 class=\"svelte-35yq2i\"><span> </span> </h3> <p class=\"svelte-35yq2i\"> </p> <!> <!> <!></div>"), _2 = /* @__PURE__ */ U("<div class=\"ks-card kc\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!></div>");
function e4(e, t) {
	ht(t, !0);
	let n = rg(t, "draft", 15), r = /* @__PURE__ */ P(aa([]));
	cs(() => {
		pg("/koha-check").then((e) => F(r, (e.items ?? []).filter((e) => o[e.id]), !0)).catch(() => F(r, [], !0));
	});
	let i = (e) => "/cgi-bin/koha/admin/preferences.pl?op=search&searchfield=" + encodeURIComponent(e), a = {
		ilsdi: Z("kc_app_ilsdi"),
		selfcheck: Z("kc_app_selfcheck")
	}, o = {
		relay: ["kc_relay", (e) => Z("kc_relay_text", { relays: (e.relays ?? []).join(", ") })],
		ilsdi: ["kc_ilsdi", () => Z("kc_ilsdi_text")],
		ilsdi_open: ["kc_ilsdi_open", () => Z("kc_ilsdi_open_text")],
		selfcheck: ["kc_selfcheck", () => Z("kc_selfcheck_text")],
		oai: ["kc_oai", () => Z("kc_oai_text")],
		reports: ["kc_reports", () => Z("kc_reports_text")],
		rest: ["kc_rest", () => Z("kc_rest_text")],
		rss: ["kc_rss", () => Z("kc_rss_text")]
	}, s = (e) => {
		let t = new Set([...n().policy.allow_cidrs ?? [], ...(n().policy.apps ?? []).filter((e) => e.enabled).flatMap((e) => e.cidrs ?? [])].map((e) => String(e).trim().toLowerCase()));
		return e.addresses.filter((e) => !t.has(e.toLowerCase()));
	};
	function c(e) {
		let t = a[e.id], r = s(e), i = n().policy.apps ?? [], o = i.findIndex((e) => !e.preset && e.name.trim().toLowerCase() === t.toLowerCase());
		o >= 0 ? i[o] = {
			...i[o],
			enabled: !0,
			cidrs: [.../* @__PURE__ */ new Set([...(i[o].cidrs ?? []).filter((e) => String(e).trim()), ...r])]
		} : i.push({
			name: t,
			preset: "",
			enabled: !0,
			cidrs: r,
			updated: ""
		}), n(n().policy.apps = [...i], !0);
	}
	var l = _f(), u = L(l), d = (e) => {
		var t = _2(), n = I(t), a = I(n), l = R(a, !0), u = R(z(a), !0);
		M(n), q(z(n, 2), 17, () => V(r), (e) => e.id, (e, t) => {
			let n = /* @__PURE__ */ N(() => s(V(t))), r = /* @__PURE__ */ N(() => V(t).id === "ilsdi" && V(t).addresses.length > 0 && !V(n).length && !V(t).other.length);
			var a = g2(), l = I(a), u = I(l), d = R(u, !0), f = z(u);
			M(l);
			var p = z(l, 2), m = R(p, !0), h = z(p, 2), g = (e) => {
				var r = _f(), i = L(r), a = (e) => {
					var r = f2(), i = I(r), a = R(i, !0), o = R(z(i, 2), !0);
					M(r), B((e, t) => {
						G(a, e), G(o, t);
					}, [() => Z("kc_trust", { count: V(n).length }), () => V(n).join(", ")]), H("click", i, () => c(V(t))), W(e, r);
				}, o = (e) => {
					var t = p2(), n = R(t, !0);
					B((e) => G(n, e), [() => Z("kc_trusted")]), W(e, t);
				};
				K(i, (e) => {
					V(n).length ? e(a) : e(o, -1);
				}), W(e, r);
			};
			K(h, (e) => {
				V(t).addresses.length && e(g);
			});
			var _ = z(h, 2), v = (e) => {
				var n = p2(), r = R(n, !0);
				B((e) => G(r, e), [() => Z("kc_other", { list: V(t).other.join(", ") })]), W(e, n);
			};
			K(_, (e) => {
				V(t).other.length && e(v);
			});
			var y = z(_, 2), b = (e) => {
				var n = h2(), r = I(n);
				q(z(r), 18, () => V(t).prefs, (e) => e, (e, t, n) => {
					pe();
					var r = m2(), a = L(r, !0), o = z(a), s = R(o, !0);
					B((e) => {
						G(a, V(n) ? ", " : ""), X(o, "href", e), G(s, t);
					}, [() => i(t)]), W(e, r);
				}), M(n), B((e) => G(r, `${e ?? ""} `), [() => Z("kc_prefs")]), W(e, n);
			};
			K(y, (e) => {
				V(t).prefs.length && e(b);
			}), M(a), B((e, n, i) => {
				X(a, "data-id", V(t).id), J(u, 1, `ks-badge ${V(r) ? "ok" : V(t).level === "todo" ? "check" : "idle"}`), G(d, e), G(f, ` ${n ?? ""}`), G(m, i);
			}, [
				() => V(r) ? Z("kc_done") : V(t).level === "todo" ? Z("kc_todo") : Z("kc_info"),
				() => Z(o[V(t).id][0], { count: V(t).count ?? 0 }),
				() => o[V(t).id][1](V(t))
			]), W(e, a);
		}), M(t), B((e, t) => {
			G(l, e), G(u, t);
		}, [() => Z("kc_title"), () => Z("kc_sub")]), W(e, t);
	};
	K(u, (e) => {
		V(r).length && e(d);
	}), W(e, l), gt();
}
af(["click"]);
// src/lib/AiKey.svelte
var t4 = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn danger\"> </button>"), n4 = /* @__PURE__ */ U("<p style=\"margin-top:8px\" role=\"status\"> </p>"), r4 = /* @__PURE__ */ U("<form class=\"ks-inline\"><input class=\"ks-input\" type=\"password\" autocomplete=\"new-password\" spellcheck=\"false\"/> <button type=\"submit\" class=\"ks-btn primary\"> </button> <!></form> <!> <p class=\"sent svelte-qou3t8\"> </p>", 1), i4 = /* @__PURE__ */ U("<div class=\"ks-card aikey\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!></div>");
function a4(e, t) {
	ht(t, !0);
	let n = /* @__PURE__ */ P(!1), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ P(!1), a = /* @__PURE__ */ P(""), o = /* @__PURE__ */ P(!1);
	pg("/ai").then((e) => F(n, !!e.key_set)).catch(() => {});
	async function s(e) {
		F(i, !0), F(a, ""), F(o, !1);
		try {
			F(n, !!(await mg("/ai/key", { key: e })).key_set), F(r, ""), F(a, V(n) ? Z("ai_key_saved") : Z("ai_key_removed"), !0);
		} catch (e) {
			F(a, e.message, !0), F(o, !0);
		} finally {
			F(i, !1);
		}
	}
	var c = i4(), l = I(c), u = I(l), d = R(u, !0), f = R(z(u), !0);
	M(l);
	var p = z(l, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_ai_key")), t = /* @__PURE__ */ N(() => Z("f_ai_key_help"));
		$(p, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var c = r4(), l = L(c), u = I(l);
				Y(u);
				var d = z(u, 2), f = R(d, !0), p = z(d, 2), m = (e) => {
					var t = t4(), n = R(t, !0);
					B((e) => {
						t.disabled = V(i), G(n, e);
					}, [() => Z("ai_key_remove")]), H("click", t, () => s("")), W(e, t);
				};
				K(p, (e) => {
					V(n) && e(m);
				}), M(l);
				var h = z(l, 2), g = (e) => {
					var t = n4(), n = R(t, !0);
					B(() => {
						J(t, 1, `ks-note ${V(o) ? "error" : "good"}`), G(n, V(a));
					}), W(e, t);
				};
				K(h, (e) => {
					V(a) && e(g);
				});
				var _ = R(z(h, 2), !0);
				B((e, t, r, i) => {
					X(u, "aria-label", e), X(u, "placeholder", V(n) ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" : "sk-\u2026"), d.disabled = t, G(f, r), G(_, i);
				}, [
					() => Z("f_ai_key"),
					() => V(i) || !V(r).trim(),
					() => V(i) ? Z("saving") : Z("ai_key_save"),
					() => Z("ai_sent")
				]), rf("submit", l, (e) => {
					e.preventDefault(), V(r).trim() && s(V(r).trim());
				}), lh(u, () => V(r), (e) => F(r, e)), W(e, c);
			},
			$$slots: { default: !0 }
		});
	}
	M(c), B((e, t) => {
		G(d, e), G(f, t);
	}, [() => Z("ai_title"), () => Z("ai_sub")]), W(e, c), gt();
}
af(["click"]);
// src/lib/profiles.js
var o4 = 86400, s4 = (e, t, n, r, i, a, o, s, c, l, u) => ({
	challenge: e,
	deny: t,
	difficulty: n,
	attack: r,
	ttl: i * o4,
	budget: a,
	search: o,
	catalog: s,
	everything: c,
	notFound: l,
	spike: u
}), c4 = [
	s4(20, 50, 14, 18, 14, 1e3, 40, 180, 600, 6, 60),
	s4(15, 40, 16, 19, 10, 500, 30, 120, 400, 4, 40),
	s4(10, 30, 16, 19, 7, 300, 20, 90, 300, 3, 25),
	s4(10, 25, 18, 20, 3, 150, 12, 60, 200, 2, 15),
	s4(5, 20, 18, 21, 1, 60, 8, 40, 150, 2, 10)
], l4 = (e, t) => e.rate_limits?.find((e) => e.name === t), u4 = (e) => e ? Math.round(e.requests / e.per_secs * 60) : null;
function d4(e, t) {
	if (!e) return;
	let n = e.burst && e.requests ? e.burst / e.requests : .5;
	e.requests = t, e.per_secs = 60, e.burst = Math.max(1, Math.round(t * n));
}
function f4(e) {
	return {
		challenge: e.policy?.challenge_threshold,
		deny: e.policy?.deny_threshold,
		difficulty: e.challenge?.difficulty,
		attack: e.challenge?.attack_difficulty,
		ttl: e.challenge?.cookie_ttl_secs,
		budget: e.challenge?.pass_budget ?? 300,
		search: u4(l4(e, "search")),
		catalog: u4(l4(e, "catalog")),
		everything: u4(l4(e, "everything")),
		notFound: e.policy?.not_found_block?.after,
		spike: e.adaptive?.hot_rps_threshold
	};
}
var p4 = (e) => e?.policy?.strictness >= 1 && e.policy.strictness <= 5 ? e.policy.strictness : 3, m4 = (e, t) => h4(e) === t;
function h4(e) {
	if (!e) return 0;
	let t = f4(e);
	return c4.findIndex((e) => Object.keys(e).every((n) => t[n] == null || t[n] === e[n])) + 1;
}
function g4(e, t) {
	let n = c4[t - 1];
	e.policy.strictness = t, e.policy.challenge_threshold = n.challenge, e.policy.deny_threshold = n.deny, e.challenge.difficulty = n.difficulty, e.challenge.attack_difficulty = n.attack, e.challenge.cookie_ttl_secs = n.ttl, e.challenge.pass_budget = n.budget, d4(l4(e, "search"), n.search), d4(l4(e, "catalog"), n.catalog), d4(l4(e, "everything"), n.everything), e.policy.not_found_block.after = n.notFound, e.adaptive.hot_rps_threshold = n.spike;
}
// src/Settings.svelte
var _4 = /* @__PURE__ */ U("<label><input type=\"radio\" name=\"ks-mode\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), e3 = /* @__PURE__ */ U("<p class=\"ks-note warn\" style=\"margin:12px 0 0\"><strong> </strong> </p>"), t3 = /* @__PURE__ */ U("<label><input type=\"radio\" name=\"ks-profile\" class=\"svelte-1v8xn86\"/> <span class=\"num svelte-1v8xn86\"> </span> <span class=\"t svelte-1v8xn86\"> </span></label>"), n3 = /* @__PURE__ */ U("<input class=\"ks-input\" type=\"text\" maxlength=\"80\"/>"), r3 = /* @__PURE__ */ U("<input class=\"ks-input\" type=\"text\"/>"), i3 = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"0.1\" max=\"365\" step=\"0.5\"/> <span> </span></div>"), a3 = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"0\" max=\"100000\" step=\"10\"/> <span> </span></div>"), o3 = /* @__PURE__ */ U("<div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label></div>"), s3 = /* @__PURE__ */ U("<div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div>"), c3 = /* @__PURE__ */ U("<label><input type=\"radio\" name=\"ks-injection\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), l3 = /* @__PURE__ */ U("<label><input type=\"radio\" name=\"ks-probes\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), u3 = /* @__PURE__ */ U("<p class=\"ks-note warn\" style=\"margin:12px 0 0\"> </p>"), d3 = /* @__PURE__ */ U("<!> <p class=\"ks-note\" style=\"margin:12px 0 0\"> </p>", 1), f3 = /* @__PURE__ */ U("<label><input type=\"radio\" name=\"ks-knownbad\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), p3 = /* @__PURE__ */ U("<p> </p>"), m3 = /* @__PURE__ */ U("<p> <button type=\"button\" class=\"ks-btn small\"> </button> <a href=\"https://www.spamhaus.org/drop/\" target=\"_blank\" rel=\"noopener noreferrer\">The Spamhaus Project</a></p> <!> <p class=\"ks-note\" style=\"margin:12px 0 0\"> </p>", 1), h3 = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span> </span></div>"), g3 = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"3\"/><span> </span></div>"), _3 = /* @__PURE__ */ U("<!> <div class=\"switchrow svelte-1v8xn86\" style=\"margin-top:8px\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <p> <button type=\"button\" class=\"ks-btn small\"> </button></p> <!>", 1), e6 = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn small\"> </button>"), t6 = /* @__PURE__ */ U("<input class=\"ks-input\" type=\"text\" placeholder=\"16509 8075\"/>"), n6 = /* @__PURE__ */ U("<input class=\"ks-input\" type=\"text\" placeholder=\"AS64500\"/>"), r6 = /* @__PURE__ */ U("<p> <!></p> <!> <!> <!>", 1), i6 = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"1000\"/><span> </span></div>"), a6 = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"1440\"/><span> </span></div>"), o6 = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"720\"/><span> </span></div>"), s6 = /* @__PURE__ */ U("<p class=\"ks-note error\"> </p>"), c6 = /* @__PURE__ */ U("<p class=\"dbline svelte-1v8xn86\"><!> <button type=\"button\" class=\"ks-btn small\"> </button> <a href=\"https://db-ip.com\" target=\"_blank\" rel=\"noopener\">IP Geolocation by DB-IP</a></p> <!> <!>", 1), l6 = /* @__PURE__ */ U("<p> </p> <div class=\"switchrow dbswitch svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!>", 1), u6 = /* @__PURE__ */ U("<p class=\"ks-note warn\"> </p>"), d6 = /* @__PURE__ */ U("<p class=\"ks-note warn\"> <button type=\"button\" class=\"ks-btn small\"> </button></p>"), f6 = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"50\" step=\"50\"/><span> </span></div>"), p6 = /* @__PURE__ */ U("<p class=\"src svelte-1v8xn86\"> </p>"), m6 = /* @__PURE__ */ U("<input class=\"ks-input\" type=\"text\" placeholder=\"CA GB MX\"/> <!>", 1), h6 = /* @__PURE__ */ U("<span class=\"cpill svelte-1v8xn86\"><span class=\"cflag svelte-1v8xn86\" aria-hidden=\"true\"> </span> <span class=\"n svelte-1v8xn86\"> </span> <button type=\"button\" class=\"ks-btn small\"> </button></span>"), g6 = /* @__PURE__ */ U("<p class=\"src warnline svelte-1v8xn86\"> <!></p>"), _6 = /* @__PURE__ */ U("<span class=\"cpill blocked svelte-1v8xn86\"><span class=\"cflag svelte-1v8xn86\" aria-hidden=\"true\"> </span> <span class=\"n svelte-1v8xn86\"> </span> <button type=\"button\" class=\"ks-btn small\"> </button></span>"), eb = /* @__PURE__ */ U("<h3 class=\"autoh svelte-1v8xn86\"> </h3> <div class=\"cpills svelte-1v8xn86\"></div>", 1), tb = /* @__PURE__ */ U("<p class=\"src err svelte-1v8xn86\" role=\"alert\"> </p>"), nb = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"30\"/><span> </span></div>"), rb = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\" max=\"5000\"/><span> </span></div>"), ib = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\"/><span> </span><span class=\"ks-sub\"> </span></div>"), ab = /* @__PURE__ */ U("<!> <p class=\"dbline svelte-1v8xn86\"><button type=\"button\" class=\"ks-btn small\"> </button></p> <!>", 1), ob = /* @__PURE__ */ U("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"modes svelte-1v8xn86\" role=\"radiogroup\"></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2><span class=\"ks-sub\"> </span></div> <div class=\"profiles svelte-1v8xn86\" role=\"radiogroup\"></div> <p class=\"ptext svelte-1v8xn86\"> </p></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2><span class=\"ks-sub\"> </span></div> <div class=\"modes svelte-1v8xn86\" role=\"radiogroup\"></div> <p class=\"ks-note\" style=\"margin:12px 0 0\"> </p></div> <div class=\"ks-card probes\"><div class=\"ks-card-head\"><h2> <!></h2><span class=\"ks-sub\"> </span></div> <div class=\"modes svelte-1v8xn86\" role=\"radiogroup\"></div> <!></div> <div class=\"ks-card knownbad\"><div class=\"ks-card-head\"><h2> <!></h2><span class=\"ks-sub\"> </span></div> <div class=\"modes four svelte-1v8xn86\" role=\"radiogroup\"></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <div class=\"switchrow cloudswitch svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!></div> <!> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"switchrow apiswitch svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <div class=\"ks-note warn\"><b> </b> <ul><li> </li> <li> </li> <li> </li></ul></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!> <!> <!> <div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <div class=\"autoc svelte-1v8xn86\"><h3 class=\"autoh svelte-1v8xn86\"> <!></h3> <!> <!> <!></div> <div class=\"autoc svelte-1v8xn86\"><div class=\"switchrow cabswitch svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!> <!> <!> <!> <!></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!></div> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!></div> <div class=\"ks-card alerts\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <div class=\"switchrow alertswitch svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!></div>", 1);
function sb(e, t) {
	ht(t, !0);
	let n = [], r = [], i = [], a = [], o = rg(t, "draft", 15), s = rg(t, "live", 3, null), c = /* @__PURE__ */ N(() => ({
		seen: s()?.country?.cloudflare_seen ?? 0,
		ranges: s()?.country?.db_ranges ?? 0,
		built: s()?.country?.db_built ?? 0,
		error: s()?.country?.db_error ?? ""
	})), l = /* @__PURE__ */ P(!1), u = /* @__PURE__ */ P(""), d = /* @__PURE__ */ P(!1), f = /* @__PURE__ */ P(""), p = /* @__PURE__ */ P(!1), m = /* @__PURE__ */ P(""), h = /* @__PURE__ */ P(!1), g = /* @__PURE__ */ P(null), _ = /* @__PURE__ */ N(() => V(g) ?? s()?.auto_trusted ?? []);
	async function v() {
		F(p, !0), F(m, ""), F(h, !1);
		try {
			let e = await mg("/relays/recheck");
			F(g, e.auto_trusted ?? [], !0), F(m, e.found ? Z("relay_found", { ip: e.found }) : e.enabled === !1 ? Z("relay_off") : Z("relay_not_found"), !0), t.refresh?.();
		} catch (e) {
			F(m, e.message, !0), F(h, !0);
		} finally {
			F(p, !1);
		}
	}
	async function y(e = "country") {
		F(l, !0), F(u, ""), F(d, !1), F(f, e, !0);
		try {
			let e = await mg("/country-db", {});
			F(u, e.busy ? Z("db_busy") : e.fresh ? Z("db_fresh") : Z("db_downloaded", { month: e.month ?? "" }), !0), setTimeout(() => t.refresh?.(), 35e3);
		} catch (e) {
			F(u, e.message, !0), F(d, !0);
		} finally {
			F(l, !1);
		}
	}
	let b = [
		{
			id: "monitor",
			title: Z("mode_monitor"),
			text: Z("mode_monitor_text")
		},
		{
			id: "enforce",
			title: Z("mode_enforce"),
			text: Z("mode_enforce_text")
		},
		{
			id: "off",
			title: Z("mode_off"),
			text: Z("mode_off_text")
		}
	], x = [
		{
			id: "watch",
			title: Z("mode_monitor"),
			text: Z("inj_watch_text")
		},
		{
			id: "block",
			title: Z("inj_block"),
			text: Z("inj_block_text")
		},
		{
			id: "off",
			title: Z("mode_off"),
			text: Z("inj_off_text")
		}
	], S = [
		{
			id: "off",
			title: Z("mode_off"),
			text: Z("pr_off_text")
		},
		{
			id: "watch",
			title: Z("mode_monitor"),
			text: Z("pr_watch_text")
		},
		{
			id: "block",
			title: Z("inj_block"),
			text: Z("pr_block_text")
		}
	], C = [
		{
			id: "off",
			title: Z("mode_off"),
			text: Z("kb_off_text")
		},
		{
			id: "watch",
			title: Z("mode_monitor"),
			text: Z("kb_watch_text")
		},
		{
			id: "check",
			title: Z("kb_check"),
			text: Z("kb_check_text")
		},
		{
			id: "block",
			title: Z("inj_block"),
			text: Z("kb_block_text")
		}
	], w = /* @__PURE__ */ N(() => s()?.known_bad ?? {}), T = /* @__PURE__ */ P(!1), E = /* @__PURE__ */ P(""), ee = /* @__PURE__ */ P(!1);
	async function D() {
		F(T, !0), F(E, ""), F(ee, !1);
		try {
			let e = await mg("/known-bad");
			F(E, e.busy ? Z("kb_busy") : e.fresh ? Z("kb_fresh") : Z("kb_downloaded", { count: i_(e.entries ?? 0) }), !0), setTimeout(() => t.refresh?.(), 35e3);
		} catch (e) {
			F(E, e.message, !0), F(ee, !0);
		} finally {
			F(T, !1);
		}
	}
	let te = /* @__PURE__ */ P(!1), O = /* @__PURE__ */ P(""), ne = /* @__PURE__ */ P(!1);
	async function re() {
		F(te, !0), F(O, ""), F(ne, !1);
		try {
			await mg("/alerts/test", { to: it(o().alerts.to) }), F(O, Z("al_tested"), !0);
		} catch (e) {
			F(O, e.message, !0), F(ne, !0);
		} finally {
			F(te, !1);
		}
	}
	let ie = [
		{
			name: "catalog-check",
			label: Z("sw_catalog_check")
		},
		{
			name: "ai-crawlers",
			label: Z("sw_ai")
		},
		{
			name: "verified-search-engines",
			label: Z("sw_search_engines")
		},
		{
			name: "scripted-clients",
			label: Z("sw_scripted")
		},
		{
			name: "no-user-agent",
			label: Z("sw_no_ua")
		},
		{
			name: "browser-headers",
			label: Z("sw_browser_headers")
		},
		{
			name: "login-rate",
			label: Z("sw_logins")
		},
		{
			name: "facet-explosion",
			label: Z("sw_facets")
		},
		{
			name: "deep-paging",
			label: Z("sw_deep_paging")
		}
	], ae = (e) => "rule_" + e.name.replaceAll("-", "_"), oe = (e, t) => !sg.startsWith("en") && cg(ae(e)) ? Z(ae(e)) : e.description || t.label, se = (e) => o().rules?.find((t) => t.name === e), k = (e) => o().rate_limits?.find((t) => t.name === e), ce = (e) => Math.round(e.requests / e.per_secs * 60);
	function le(e, t) {
		let n = Math.max(1, Math.round(Number(t) || 1)), r = e.burst && e.requests ? e.burst / e.requests : .5;
		e.requests = n, e.per_secs = 60, e.burst = Math.max(1, Math.round(n * r));
	}
	let A = (e) => Math.round(e.requests / e.per_secs * 300), ue = /* @__PURE__ */ N(() => p4(o())), j = /* @__PURE__ */ N(() => !m4(o(), V(ue))), de = /* @__PURE__ */ N(() => s()?.geo ?? {}), fe = /* @__PURE__ */ N(() => o().policy.cloud_check), me = (e) => (e ?? []).join(" "), he = (e) => [...new Set(e.toUpperCase().split(/[^0-9A-Z]+/).map((e) => Number(e.replace(/^AS/, ""))).filter((e) => Number.isInteger(e) && e > 0))], ge = /* @__PURE__ */ N(() => [...new Set((s()?.cloud_networks ?? []).map((e) => e.name))].join(", ")), _e = /* @__PURE__ */ N(() => o().policy.country_auto_block), et = /* @__PURE__ */ N(() => s()?.country_auto ?? []), tt = /* @__PURE__ */ N(() => s()?.country_main ?? []), nt = /* @__PURE__ */ N(() => (V(_e).exempt ?? []).join(" ")), rt = /* @__PURE__ */ N(() => (s()?.country_day ?? []).filter((e) => e.requests > (V(_e).requests || 0) && !V(tt).includes(e.cc) && !(V(_e).exempt ?? []).includes(e.cc) && !o().policy.block_countries.includes(e.cc) && !V(et).some((t) => t.cc === e.cc))), at = /* @__PURE__ */ P(""), ot = /* @__PURE__ */ P("");
	async function st(e) {
		F(at, e, !0), F(ot, "");
		try {
			await hg("/country-blocks?cc=" + encodeURIComponent(e)), await t.refresh?.();
		} catch (e) {
			F(ot, e.message, !0);
		} finally {
			F(at, "");
		}
	}
	let ct = [
		{
			n: 1,
			title: Z("profile_1"),
			text: Z("profile_1_text")
		},
		{
			n: 2,
			title: Z("profile_2"),
			text: Z("profile_2_text")
		},
		{
			n: 3,
			title: Z("profile_3"),
			text: Z("profile_3_text")
		},
		{
			n: 4,
			title: Z("profile_4"),
			text: Z("profile_4_text")
		},
		{
			n: 5,
			title: Z("profile_5"),
			text: Z("profile_5_text")
		}
	], lt = /* @__PURE__ */ N(() => Math.round(o().challenge.cookie_ttl_secs / 86400 * 10) / 10);
	var ut = ob(), dt = L(ut), ft = I(dt), pt = R(I(ft), !0);
	M(ft);
	var mt = z(ft, 2);
	q(mt, 21, () => b, (e) => e.id, (e, t) => {
		var r = _4();
		let i;
		var a = I(r);
		Y(a);
		var s, c = z(a, 2), l = R(c, !0), u = R(z(c, 2), !0);
		M(r), B(() => {
			i = J(r, 1, "mode svelte-1v8xn86", null, i, { active: o().server.mode === V(t).id }), s !== (s = V(t).id) && (a.value = (a.__value = s) ?? ""), G(l, V(t).title), G(u, V(t).text);
		}), dh(n, [], a, () => (V(t).id, o().server.mode), (e) => o(o().server.mode = e, !0)), W(e, r);
	}), M(mt);
	var _t = z(mt, 2), en = (e) => {
		var t = e3(), n = I(t), r = R(n, !0), i = z(n);
		M(t), B((e, t) => {
			G(r, e), G(i, ` ${t ?? ""}`);
		}, [() => Z("protect_first"), () => Z("protect_first_text")]), W(e, t);
	};
	K(_t, (e) => {
		s() && s().mode !== "enforce" && o().server.mode !== "off" && e(en);
	}), M(dt);
	var tn = z(dt, 2), nn = I(tn), rn = I(nn), an = I(rn), on = z(an);
	{
		let e = /* @__PURE__ */ N(() => Z("profile_help"));
		u1(on, { get text() {
			return V(e);
		} });
	}
	M(rn);
	var sn = R(z(rn), !0);
	M(nn);
	var cn = z(nn, 2);
	q(cn, 21, () => ct, (e) => e.n, (e, t) => {
		var n = t3();
		let r;
		var i = I(n);
		Y(i);
		var a = z(i, 2), s = R(a, !0), c = R(z(a, 2), !0);
		M(n), B(() => {
			r = J(n, 1, "profile svelte-1v8xn86", null, r, { active: V(ue) === V(t).n }), ah(i, V(ue) === V(t).n), G(s, V(t).n), G(c, V(t).title);
		}), H("change", i, () => g4(o(), V(t).n)), W(e, n);
	}), M(cn);
	var ln = R(z(cn, 2), !0);
	M(tn);
	var un = z(tn, 2), dn = I(un), fn = I(dn), pn = R(fn, !0), mn = R(z(fn), !0);
	M(dn);
	var hn = z(dn, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_brand")), t = /* @__PURE__ */ N(() => Z("f_brand_help"));
		$(hn, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = n3();
				Y(n), lh(n, () => o().challenge.brand, (e) => o(o().challenge.brand = e, !0)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var gn = z(hn, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_logo")), t = /* @__PURE__ */ N(() => Z("f_logo_help"));
		$(gn, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = r3();
				Y(n), B((e) => X(n, "placeholder", e), [() => Z("none")]), lh(n, () => o().challenge.logo_url, (e) => o(o().challenge.logo_url = e, !0)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var _n = z(gn, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_remember")), t = /* @__PURE__ */ N(() => Z("f_remember_help"));
		$(_n, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = i3(), r = I(n);
				Y(r);
				var i = R(z(r, 2), !0);
				M(n), B((e) => {
					ih(r, V(lt)), G(i, e);
				}, [() => Z("unit_days")]), H("change", r, (e) => o(o().challenge.cookie_ttl_secs = Math.max(600, Math.round(Number(e.currentTarget.value) * 86400)), !0)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var er = z(_n, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_pass_budget")), t = /* @__PURE__ */ N(() => Z("f_pass_budget_help"));
		$(er, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = a3(), r = I(n);
				Y(r);
				var i = R(z(r, 2), !0);
				M(n), B((e) => {
					ih(r, o().challenge.pass_budget ?? 300), G(i, e);
				}, [() => Z("unit_pages")]), H("input", r, (e) => o(o().challenge.pass_budget = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)), !0)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var tr = z(er, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_automation")), t = /* @__PURE__ */ N(() => Z("f_automation_help"));
		$(tr, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = o3(), r = I(n), i = I(r);
				Y(i);
				var a = R(z(i, 4), !0);
				M(r), M(n), B((e) => {
					ah(i, o().challenge.reject_automation !== !1), G(a, e);
				}, [() => Z("reject_automation")]), H("change", i, (e) => o(o().challenge.reject_automation = e.currentTarget.checked, !0)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	M(un);
	var nr = z(un, 2), rr = I(nr), ir = R(I(rr), !0);
	M(rr), q(z(rr, 2), 17, () => ie, (e) => e.name, (e, t) => {
		let n = /* @__PURE__ */ N(() => se(V(t).name));
		var r = _f(), i = L(r), a = (e) => {
			var r = s3(), i = I(r), a = I(i);
			Y(a);
			var o = R(z(a, 4), !0);
			M(i);
			var s = z(i, 2);
			{
				let e = /* @__PURE__ */ N(() => oe(V(n), V(t))), r = /* @__PURE__ */ N(() => Z("about", { label: V(t).label }));
				u1(s, {
					get text() {
						return V(e);
					},
					get label() {
						return V(r);
					}
				});
			}
			M(r), B(() => G(o, V(t).label)), fh(a, () => V(n).enabled, (e) => V(n).enabled = e), W(e, r);
		};
		K(i, (e) => {
			V(n) && e(a);
		}), W(e, r);
	}), M(nr);
	var ar = z(nr, 2), or = I(ar), sr = I(or), cr = I(sr), lr = z(cr);
	{
		let e = /* @__PURE__ */ N(() => Z("inj_help"));
		u1(lr, { get text() {
			return V(e);
		} });
	}
	M(sr);
	var ur = R(z(sr), !0);
	M(or);
	var dr = z(or, 2);
	q(dr, 21, () => x, (e) => e.id, (e, t) => {
		var n = c3();
		let i;
		var a = I(n);
		Y(a);
		var s, c = z(a, 2), l = R(c, !0), u = R(z(c, 2), !0);
		M(n), B(() => {
			i = J(n, 1, "mode svelte-1v8xn86", null, i, { active: o().policy.injection.mode === V(t).id }), s !== (s = V(t).id) && (a.value = (a.__value = s) ?? ""), G(l, V(t).title), G(u, V(t).text);
		}), dh(r, [], a, () => (V(t).id, o().policy.injection.mode), (e) => o(o().policy.injection.mode = e, !0)), W(e, n);
	}), M(dr);
	var fr = R(z(dr, 2), !0);
	M(ar);
	var pr = z(ar, 2), mr = I(pr), hr = I(mr), gr = I(hr), _r = z(gr);
	{
		let e = /* @__PURE__ */ N(() => Z("pr_help"));
		u1(_r, { get text() {
			return V(e);
		} });
	}
	M(hr);
	var ei = R(z(hr), !0);
	M(mr);
	var ti = z(mr, 2);
	q(ti, 21, () => S, (e) => e.id, (e, t) => {
		var n = l3();
		let r;
		var a = I(n);
		Y(a);
		var s, c = z(a, 2), l = R(c, !0), u = R(z(c, 2), !0);
		M(n), B(() => {
			r = J(n, 1, "mode svelte-1v8xn86", null, r, { active: o().policy.probes.mode === V(t).id }), s !== (s = V(t).id) && (a.value = (a.__value = s) ?? ""), G(l, V(t).title), G(u, V(t).text);
		}), dh(i, [], a, () => (V(t).id, o().policy.probes.mode), (e) => o(o().policy.probes.mode = e, !0)), W(e, n);
	}), M(ti);
	var ni = z(ti, 2), ri = (e) => {
		var t = d3(), n = L(t), r = (e) => {
			var t = u3(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("pr_apache", {
				tab: Z("tab_setup"),
				button: Z("script_show")
			})]), W(e, t);
		};
		K(n, (e) => {
			s()?.needs_apache_lines && e(r);
		});
		var i = R(z(n, 2), !0);
		B((e) => G(i, e), [() => Z("pr_note")]), W(e, t);
	};
	K(ni, (e) => {
		o().policy.probes.mode !== "off" && e(ri);
	}), M(pr);
	var ii = z(pr, 2), ai = I(ii), oi = I(ai), si = I(oi), ci = z(si);
	{
		let e = /* @__PURE__ */ N(() => Z("kb_help"));
		u1(ci, { get text() {
			return V(e);
		} });
	}
	M(oi);
	var li = R(z(oi), !0);
	M(ai);
	var ui = z(ai, 2);
	q(ui, 21, () => C, (e) => e.id, (e, t) => {
		var n = f3();
		let r;
		var i = I(n);
		Y(i);
		var s, c = z(i, 2), l = R(c, !0), u = R(z(c, 2), !0);
		M(n), B(() => {
			r = J(n, 1, "mode svelte-1v8xn86", null, r, { active: o().policy.known_bad.mode === V(t).id }), s !== (s = V(t).id) && (i.value = (i.__value = s) ?? ""), G(l, V(t).title), G(u, V(t).text);
		}), dh(a, [], i, () => (V(t).id, o().policy.known_bad.mode), (e) => o(o().policy.known_bad.mode = e, !0)), W(e, n);
	}), M(ui);
	var di = z(ui, 2), fi = (e) => {
		var t = m3(), n = L(t);
		let r;
		var i = I(n), a = z(i), o = R(a, !0);
		pe(2), M(n);
		var s = z(n, 2), c = (e) => {
			var t = p3(), n = R(t, !0);
			B(() => {
				J(t, 1, `ks-note ${V(ee) ? "error" : "good"}`), G(n, V(E));
			}), W(e, t);
		};
		K(s, (e) => {
			V(E) && e(c);
		});
		var l = R(z(s, 2), !0);
		B((e, t, s) => {
			r = J(n, 1, "src dbline svelte-1v8xn86", null, r, { on: V(w).ready }), G(i, `${e ?? ""} `), a.disabled = V(T), G(o, t), G(l, s);
		}, [
			() => V(w).entries ? V(w).ready ? Z("kb_ready", {
				count: i_(V(w).entries),
				when: (/* @__PURE__ */ new Date(V(w).updated * 1e3)).toLocaleString(sg, {
					dateStyle: "medium",
					timeStyle: "short"
				})
			}) : Z("kb_old") : Z("kb_missing"),
			() => V(T) ? Z("db_downloading") : Z("db_download"),
			() => Z("kb_note")
		]), H("click", a, D), W(e, t);
	};
	K(di, (e) => {
		o().policy.known_bad.mode !== "off" && e(fi);
	}), M(ii);
	var pi = z(ii, 2), mi = I(pi), hi = I(mi), gi = R(hi, !0), _i = R(z(hi), !0);
	M(mi);
	var ea = z(mi, 2), ta = (e) => {
		{
			let t = /* @__PURE__ */ N(() => Z("f_searches")), n = /* @__PURE__ */ N(() => Z("f_searches_help"));
			$(e, {
				get label() {
					return V(t);
				},
				get help() {
					return V(n);
				},
				children: (e, t) => {
					var n = h3(), r = I(n);
					Y(r);
					var i = R(z(r), !0);
					M(n), B((e, t) => {
						ih(r, e), G(i, t);
					}, [() => ce(k("search")), () => Z("unit_per_minute")]), H("change", r, (e) => le(k("search"), e.currentTarget.value)), W(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, na = /* @__PURE__ */ N(() => k("search"));
	K(ea, (e) => {
		V(na) && e(ta);
	});
	var ra = z(ea, 2), ia = (e) => {
		{
			let t = /* @__PURE__ */ N(() => Z("f_records")), n = /* @__PURE__ */ N(() => Z("f_records_help"));
			$(e, {
				get label() {
					return V(t);
				},
				get help() {
					return V(n);
				},
				children: (e, t) => {
					var n = h3(), r = I(n);
					Y(r);
					var i = R(z(r), !0);
					M(n), B((e, t) => {
						ih(r, e), G(i, t);
					}, [() => ce(k("catalog")), () => Z("unit_per_minute")]), H("change", r, (e) => le(k("catalog"), e.currentTarget.value)), W(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, aa = /* @__PURE__ */ N(() => k("catalog"));
	K(ra, (e) => {
		V(aa) && e(ia);
	});
	var oa = z(ra, 2), sa = (e) => {
		{
			let t = /* @__PURE__ */ N(() => Z("f_logins")), n = /* @__PURE__ */ N(() => Z("f_logins_help"));
			$(e, {
				get label() {
					return V(t);
				},
				get help() {
					return V(n);
				},
				children: (e, t) => {
					var n = g3(), r = I(n);
					Y(r);
					var i = R(z(r), !0);
					M(n), B((e, t, n) => {
						ih(r, e), r.disabled = t, G(i, n);
					}, [
						() => A(k("login")),
						() => !se("login-rate").enabled,
						() => Z("unit_per_five")
					]), H("change", r, (e) => function(e, t) {
						e.requests = e.burst = Math.max(3, Math.round(Number(t) || 1)), e.per_secs = 300;
					}(k("login"), e.currentTarget.value)), W(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, ca = /* @__PURE__ */ N(() => k("login") && se("login-rate"));
	K(oa, (e) => {
		V(ca) && e(sa);
	});
	var la = z(oa, 2), ua = (e) => {
		{
			let t = /* @__PURE__ */ N(() => Z("f_everything")), n = /* @__PURE__ */ N(() => Z("f_everything_help"));
			$(e, {
				get label() {
					return V(t);
				},
				get help() {
					return V(n);
				},
				children: (e, t) => {
					var n = h3(), r = I(n);
					Y(r);
					var i = R(z(r), !0);
					M(n), B((e, t) => {
						ih(r, e), G(i, t);
					}, [() => ce(k("everything")), () => Z("unit_per_minute")]), H("change", r, (e) => le(k("everything"), e.currentTarget.value)), W(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, da = /* @__PURE__ */ N(() => k("everything"));
	K(la, (e) => {
		V(da) && e(ua);
	}), M(pi);
	var fa = z(pi, 2), pa = I(fa), ma = R(I(pa), !0);
	M(pa);
	var ha = z(pa, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_allow")), t = /* @__PURE__ */ N(() => Z("f_allow_help")), n = /* @__PURE__ */ N(() => Z("one_per_line"));
		$(ha, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			get hint() {
				return V(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ N(() => Z("allow_label"));
					mv(e, {
						placeholder: "192.0.2.0/24",
						get label() {
							return V(t);
						},
						get value() {
							return o().policy.allow_cidrs;
						},
						set value(e) {
							o(o().policy.allow_cidrs = e, !0);
						}
					});
				}
			},
			$$slots: { default: !0 }
		});
	}
	var ga = z(ha, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_relays")), t = /* @__PURE__ */ N(() => Z("f_relays_help")), n = /* @__PURE__ */ N(() => Z("one_per_line"));
		$(ga, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			get hint() {
				return V(n);
			},
			children: (e, t) => {
				var n = _3(), r = L(n);
				{
					let e = /* @__PURE__ */ N(() => Z("f_relays"));
					mv(r, {
						placeholder: "10.0.0.5",
						get label() {
							return V(e);
						},
						get value() {
							return o().client_ip.trusted_proxies;
						},
						set value(e) {
							o(o().client_ip.trusted_proxies = e, !0);
						}
					});
				}
				var i = z(r, 2), a = I(i), s = I(a);
				Y(s);
				var c = R(z(s, 4), !0);
				M(a);
				var l = z(a, 2);
				{
					let e = /* @__PURE__ */ N(() => Z("auto_relay_help"));
					u1(l, { get text() {
						return V(e);
					} });
				}
				M(i);
				var u = z(i, 2);
				let d;
				var f = I(u), g = z(f), y = R(g, !0);
				M(u);
				var b = z(u, 2), x = (e) => {
					var t = p3(), n = R(t, !0);
					B(() => {
						J(t, 1, `ks-note ${V(h) ? "error" : "good"}`), G(n, V(m));
					}), W(e, t);
				};
				K(b, (e) => {
					V(m) && e(x);
				}), B((e, t, n) => {
					ah(s, o().client_ip.auto_trust_relay !== !1), G(c, e), d = J(u, 1, "src relayline svelte-1v8xn86", null, d, { on: V(_).length }), G(f, `${t ?? ""} `), g.disabled = V(p), G(y, n);
				}, [
					() => Z("auto_relay"),
					() => V(_).length ? Z("relay_trusted_now", { ip: V(_).join(", ") }) : Z("relay_none_yet"),
					() => V(p) ? Z("relay_checking") : Z("relay_recheck")
				]), H("change", s, (e) => o(o().client_ip.auto_trust_relay = e.currentTarget.checked, !0)), H("click", g, v), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var _a = z(ga, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_deny")), t = /* @__PURE__ */ N(() => Z("f_deny_help")), n = /* @__PURE__ */ N(() => Z("one_per_line"));
		$(_a, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			get hint() {
				return V(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ N(() => Z("deny_label"));
					mv(e, {
						placeholder: "203.0.113.0/24",
						get label() {
							return V(t);
						},
						get value() {
							return o().policy.deny_cidrs;
						},
						set value(e) {
							o(o().policy.deny_cidrs = e, !0);
						}
					});
				}
			},
			$$slots: { default: !0 }
		});
	}
	var eo = z(_a, 2), to = I(eo), no = I(to);
	Y(no);
	var ro = R(z(no, 4), !0);
	M(to);
	var io = z(to, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("cloud_auto_help", { list: V(ge) }));
		u1(io, { get text() {
			return V(e);
		} });
	}
	M(eo);
	var ao = z(eo, 2), oo = (e) => {
		var t = r6(), n = L(t);
		let r;
		var i = I(n), a = z(i), o = (e) => {
			var t = e6(), n = R(t, !0);
			B((e) => {
				t.disabled = V(l), G(n, e);
			}, [() => V(l) ? Z("db_downloading") : Z("db_download")]), H("click", t, () => y("cloud")), W(e, t);
		};
		K(a, (e) => {
			V(de).asn?.ranges || e(o);
		}), M(n);
		var s = z(n, 2), c = (e) => {
			var t = p3(), n = R(t, !0);
			B(() => {
				J(t, 1, `ks-note ${V(d) ? "error" : "good"}`), G(n, V(u));
			}), W(e, t);
		};
		K(s, (e) => {
			V(u) && V(f) === "cloud" && e(c);
		});
		var p = z(s, 2);
		{
			let e = /* @__PURE__ */ N(() => Z("f_cloud_exempt")), t = /* @__PURE__ */ N(() => Z("f_cloud_exempt_help"));
			$(p, {
				get label() {
					return V(e);
				},
				get help() {
					return V(t);
				},
				children: (e, t) => {
					var n = t6();
					Y(n), B((e, t) => {
						ih(n, e), X(n, "aria-label", t);
					}, [() => me(V(fe).exempt_asns), () => Z("f_cloud_exempt")]), H("change", n, (e) => V(fe).exempt_asns = he(e.currentTarget.value)), W(e, n);
				},
				$$slots: { default: !0 }
			});
		}
		var m = z(p, 2);
		{
			let e = /* @__PURE__ */ N(() => Z("f_cloud_extra")), t = /* @__PURE__ */ N(() => Z("f_cloud_extra_help"));
			$(m, {
				get label() {
					return V(e);
				},
				get help() {
					return V(t);
				},
				children: (e, t) => {
					var n = n6();
					Y(n), B((e, t) => {
						ih(n, e), X(n, "aria-label", t);
					}, [() => me(V(fe).extra_asns), () => Z("f_cloud_extra")]), H("change", n, (e) => V(fe).extra_asns = he(e.currentTarget.value)), W(e, n);
				},
				$$slots: { default: !0 }
			});
		}
		B((e) => {
			r = J(n, 1, "src svelte-1v8xn86", null, r, { on: V(de).asn?.ranges }), G(i, `${e ?? ""} `);
		}, [() => V(de).asn?.ranges ? Z("cloud_ready", { count: i_(V(de).asn.ranges) }) : Z("cloud_missing")]), W(e, t);
	};
	K(ao, (e) => {
		V(fe).enabled && e(oo);
	}), M(fa);
	var so = z(fa, 2);
	e4(so, {
		get draft() {
			return o();
		},
		set draft(e) {
			o(e);
		}
	});
	var co = z(so, 2);
	d2(co, {
		get draft() {
			return o();
		},
		set draft(e) {
			o(e);
		}
	});
	var lo = z(co, 2), uo = I(lo), fo = R(I(uo), !0);
	M(uo);
	var po = z(uo, 2), mo = I(po), ho = I(mo);
	Y(ho);
	var go = R(z(ho, 4), !0);
	M(mo);
	var _o = z(mo, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("pa_auto_help"));
		u1(_o, { get text() {
			return V(e);
		} });
	}
	M(po);
	var es = z(po, 2), ts = I(es), ns = R(ts, !0), rs = z(ts, 2), is = I(rs), as = R(is, !0), os = z(is, 2), ss = R(os, !0), cs = R(z(os, 2), !0);
	M(rs), M(es), M(lo);
	var ls = z(lo, 2), us = I(ls), ds = I(us), fs = R(ds, !0), ps = R(z(ds), !0);
	M(us);
	var ms = z(us, 2), hs = I(ms), gs = I(hs);
	Y(gs);
	var _s = R(z(gs, 4), !0);
	M(hs);
	var ec = z(hs, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("nf_auto_help"));
		u1(ec, { get text() {
			return V(e);
		} });
	}
	M(ms);
	var tc = z(ms, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_nf_after")), t = /* @__PURE__ */ N(() => Z("f_nf_after_help"));
		$(tc, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = i6(), r = I(n);
				Y(r);
				var i = R(z(r), !0);
				M(n), B((e) => {
					ih(r, o().policy.not_found_block.after), r.disabled = !o().policy.not_found_block.enabled, G(i, e);
				}, [() => Z("unit_pages")]), H("input", r, (e) => o(o().policy.not_found_block.after = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)), !0)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var nc = z(tc, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_nf_window")), t = /* @__PURE__ */ N(() => Z("f_nf_window_help"));
		$(nc, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = a6(), r = I(n);
				Y(r);
				var i = R(z(r), !0);
				M(n), B((e, t) => {
					ih(r, e), r.disabled = !o().policy.not_found_block.enabled, G(i, t);
				}, [() => Math.round(o().policy.not_found_block.window_secs / 60), () => Z("unit_minutes")]), H("input", r, (e) => o(o().policy.not_found_block.window_secs = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)) * 60, !0)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var rc = z(nc, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_nf_block")), t = /* @__PURE__ */ N(() => Z("f_nf_block_help"));
		$(rc, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = o6(), r = I(n);
				Y(r);
				var i = R(z(r), !0);
				M(n), B((e, t) => {
					ih(r, e), r.disabled = !o().policy.not_found_block.enabled, G(i, t);
				}, [() => Math.round(o().policy.not_found_block.block_secs / 3600), () => Z("unit_hours")]), H("input", r, (e) => o(o().policy.not_found_block.block_secs = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)) * 3600, !0)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var ic = z(rc, 2), ac = I(ic), oc = I(ac);
	Y(oc);
	var sc = R(z(oc, 4), !0);
	M(ac);
	var cc = z(ac, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("trap_auto_help"));
		u1(cc, { get text() {
			return V(e);
		} });
	}
	M(ic), M(ls);
	var lc = z(ls, 2), uc = I(lc), dc = R(I(uc), !0);
	M(uc);
	var fc = z(uc, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_country_source")), t = /* @__PURE__ */ N(() => Z("f_country_source_help"));
		$(fc, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = l6(), r = L(n);
				let i;
				var a = R(r, !0), s = z(r, 2), p = I(s), m = I(p);
				Y(m);
				var h = R(z(m, 4), !0);
				M(p);
				var g = z(p, 2);
				{
					let e = /* @__PURE__ */ N(() => Z("country_db_help"));
					u1(g, { get text() {
						return V(e);
					} });
				}
				M(s);
				var _ = z(s, 2), v = (e) => {
					var t = c6(), n = L(t), r = I(n), i = (e) => {
						var t = gf();
						B((e) => G(t, e), [() => Z("db_ready", {
							count: i_(V(c).ranges),
							date: V(c).built ? (/* @__PURE__ */ new Date(V(c).built * 1e3)).toLocaleDateString() : ""
						})]), W(e, t);
					}, a = (e) => {
						var t = gf();
						B((e) => G(t, e), [() => Z("db_missing")]), W(e, t);
					};
					K(r, (e) => {
						V(c).ranges ? e(i) : e(a, -1);
					});
					var o = z(r, 2), s = R(o, !0);
					pe(2), M(n);
					var p = z(n, 2), m = (e) => {
						var t = p3(), n = R(t, !0);
						B(() => {
							J(t, 1, `ks-note ${V(d) ? "error" : "good"}`), G(n, V(u));
						}), W(e, t);
					};
					K(p, (e) => {
						V(u) && V(f) === "country" && e(m);
					});
					var h = z(p, 2), g = (e) => {
						var t = s6(), n = R(t, !0);
						B(() => G(n, V(c).error)), W(e, t);
					};
					K(h, (e) => {
						V(c).error && e(g);
					}), B((e) => {
						o.disabled = V(l), G(s, e);
					}, [() => V(l) ? Z("db_downloading") : Z("db_download")]), H("click", o, () => y("country")), W(e, t);
				};
				K(_, (e) => {
					o().client_ip.country_db && e(v);
				}), B((e, t) => {
					i = J(r, 1, "src cfsrc svelte-1v8xn86", null, i, { on: V(c).seen }), G(a, e), ah(m, !!o().client_ip.country_db), G(h, t);
				}, [() => V(c).seen ? Z("cf_detected", { count: i_(V(c).seen) }) : Z("cf_not_detected"), () => Z("country_db")]), H("change", m, (e) => o(o().client_ip.country_db = e.currentTarget.checked, !0)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var pc = z(fc, 2), mc = (e) => {
		var t = u6(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("cc_no_source")]), W(e, t);
	};
	K(pc, (e) => {
		!V(c).seen && !o().client_ip.country_db && (o().policy.block_countries.length || o().policy.check_countries.length) && e(mc);
	});
	var hc = z(pc, 2);
	{
		let e = /* @__PURE__ */ N(() => s()?.country_traffic ?? []), t = /* @__PURE__ */ N(() => s()?.country_main ?? []);
		uy(hc, {
			get traffic() {
				return V(e);
			},
			get home() {
				return V(t);
			},
			get block() {
				return o().policy.block_countries;
			},
			set block(e) {
				o(o().policy.block_countries = e, !0);
			},
			get check() {
				return o().policy.check_countries;
			},
			set check(e) {
				o(o().policy.check_countries = e, !0);
			}
		});
	}
	var gc = z(hc, 2), _c = I(gc), el = I(_c), tl = z(el);
	{
		let e = /* @__PURE__ */ N(() => Z("rg_help"));
		u1(tl, { get text() {
			return V(e);
		} });
	}
	M(_c);
	var nl = z(_c, 2), rl = (e) => {
		var t = d6(), n = I(t), r = z(n), i = R(r, !0);
		M(t), B((e, t) => {
			G(n, `${e ?? ""} `), r.disabled = V(l), G(i, t);
		}, [() => Z("rg_no_source"), () => V(l) ? Z("db_downloading") : Z("db_download")]), H("click", r, () => y("region")), W(e, t);
	};
	K(nl, (e) => {
		!V(de).city?.ranges && !(s()?.region_day ?? []).length && e(rl);
	});
	var il = z(nl, 2), al = (e) => {
		var t = p3(), n = R(t, !0);
		B(() => {
			J(t, 1, `ks-note ${V(d) ? "error" : "good"}`), G(n, V(u));
		}), W(e, t);
	};
	K(il, (e) => {
		V(u) && V(f) === "region" && e(al);
	});
	var ol = z(il, 2);
	{
		let e = /* @__PURE__ */ N(() => s()?.region_day ?? []);
		_y(ol, {
			get traffic() {
				return V(e);
			},
			get block() {
				return o().policy.block_regions;
			},
			set block(e) {
				o(o().policy.block_regions = e, !0);
			},
			get check() {
				return o().policy.check_regions;
			},
			set check(e) {
				o(o().policy.check_regions = e, !0);
			},
			get allow() {
				return o().policy.allow_regions;
			},
			set allow(e) {
				o(o().policy.allow_regions = e, !0);
			}
		});
	}
	M(gc);
	var sl = z(gc, 2), cl = I(sl), ll = I(cl), ul = I(ll);
	Y(ul);
	var dl = R(z(ul, 4), !0);
	M(ll);
	var fl = z(ll, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("cab_auto_help"));
		u1(fl, { get text() {
			return V(e);
		} });
	}
	M(cl);
	var pl = z(cl, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_cab_requests")), t = /* @__PURE__ */ N(() => Z("f_cab_requests_help"));
		$(pl, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = f6(), r = I(n);
				Y(r);
				var i = R(z(r), !0);
				M(n), B((e) => {
					ih(r, V(_e).requests), r.disabled = !V(_e).enabled, G(i, e);
				}, [() => Z("unit_requests_day")]), H("input", r, (e) => V(_e).requests = Math.max(0, Math.round(Number(e.currentTarget.value) || 0))), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var ml = z(pl, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_cab_exempt")), t = /* @__PURE__ */ N(() => Z("f_cab_exempt_help"));
		$(ml, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = m6(), r = L(n);
				Y(r);
				var i = z(r, 2), a = (e) => {
					var t = p6(), n = R(t, !0);
					B((e) => G(n, e), [() => Z("cab_main", { list: V(tt).join(", ") })]), W(e, t);
				};
				K(i, (e) => {
					V(tt).length && e(a);
				}), B((e) => {
					ih(r, V(nt)), X(r, "aria-label", e);
				}, [() => Z("f_cab_exempt")]), H("change", r, (e) => function(e) {
					V(_e).exempt = [...new Set(e.toUpperCase().split(/[^A-Z0-9]+/).filter((e) => e.length === 2))];
				}(e.currentTarget.value)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var hl = z(ml, 2), gl = (e) => {
		var t = g6(), n = I(t);
		q(z(n), 17, () => V(rt), (e) => e.cc, (e, t) => {
			var n = h6(), r = I(n), i = R(r, !0), a = z(r), o = z(a), s = R(o, !0), c = z(o, 2), l = R(c, !0);
			M(n), B((e, r, o, c) => {
				X(n, "title", e), G(i, r), G(a, ` ${V(t).cc ?? ""} `), G(s, o), G(l, c);
			}, [
				() => ty(V(t).cc),
				() => _v(V(t).cc),
				() => i_(V(t).requests),
				() => Z("cab_exempt_btn")
			]), H("click", c, () => V(_e).exempt = [...V(_e).exempt ?? [], V(t).cc]), W(e, n);
		}), M(t), B((e) => G(n, `${e ?? ""} `), [() => V(_e).enabled ? Z("cab_will_block") : Z("cab_would_block", { n: i_(V(_e).requests) })]), W(e, t);
	};
	K(hl, (e) => {
		V(rt).length && e(gl);
	});
	var _l = z(hl, 2), eu = (e) => {
		var t = eb(), n = L(t), r = R(n, !0), i = z(n, 2);
		q(i, 21, () => V(et), (e) => e.cc, (e, t) => {
			var n = _6(), r = I(n), i = R(r, !0), a = z(r), o = z(a), s = R(o, !0), c = z(o, 2), l = R(c, !0);
			M(n), B((e, r, o, u) => {
				X(n, "title", e), G(i, r), G(a, ` ${V(t).cc ?? ""} `), G(s, o), c.disabled = V(at) === V(t).cc, G(l, u);
			}, [
				() => ty(V(t).cc) + " \u00b7 " + Z("cab_blocked_when", {
					n: i_(V(t).requests),
					date: (/* @__PURE__ */ new Date(V(t).created * 1e3)).toLocaleString()
				}),
				() => _v(V(t).cc),
				() => i_(V(t).requests),
				() => Z("unblock")
			]), H("click", c, () => st(V(t).cc)), W(e, n);
		}), M(i), B((e) => G(r, e), [() => Z("cab_blocked")]), W(e, t);
	};
	K(_l, (e) => {
		V(et).length && e(eu);
	});
	var tu = z(_l, 2), nu = (e) => {
		var t = tb(), n = R(t, !0);
		B(() => G(n, V(ot))), W(e, t);
	};
	K(tu, (e) => {
		V(ot) && e(nu);
	}), M(sl), M(lc);
	var ru = z(lc, 2), iu = I(ru), au = R(I(iu), !0);
	M(iu);
	var ou = z(iu, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_hist_days")), t = /* @__PURE__ */ N(() => Z("f_hist_days_help"));
		$(ou, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = nb(), r = I(n);
				Y(r);
				var i = R(z(r), !0);
				M(n), B((e) => {
					ih(r, o().events?.history_days ?? 5), G(i, e);
				}, [() => Z("unit_days")]), H("input", r, (e) => {
					o(o().events ??= {}, !0), o(o().events.history_days = Number(e.currentTarget.value), !0);
				}), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var su = z(ou, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_hist_mb")), t = /* @__PURE__ */ N(() => Z("f_hist_mb_help"));
		$(su, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = rb(), r = I(n);
				Y(r);
				var i = R(z(r), !0);
				M(n), B((e) => {
					ih(r, o().events?.history_mb ?? 100), G(i, e);
				}, [() => Z("unit_mb")]), H("input", r, (e) => {
					o(o().events ??= {}, !0), o(o().events.history_mb = Number(e.currentTarget.value), !0);
				}), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	M(ru);
	var cu = z(ru, 2);
	a4(cu, {});
	var lu = z(cu, 2), uu = I(lu), du = R(I(uu), !0);
	M(uu);
	var fu = z(uu, 2), pu = I(fu), mu = I(pu);
	Y(mu);
	var hu = R(z(mu, 4), !0);
	M(pu);
	var gu = z(pu, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("attack_auto_help"));
		u1(gu, { get text() {
			return V(e);
		} });
	}
	M(fu);
	var _u = z(fu, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_spike")), t = /* @__PURE__ */ N(() => Z("f_spike_help"));
		$(_u, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var n = ib(), r = I(n);
				Y(r);
				var i = z(r), a = R(i, !0), s = R(z(i), !0);
				M(n), B((e, t) => {
					r.disabled = !o().adaptive.enabled, G(a, e), G(s, t);
				}, [() => Z("unit_rps"), () => Z("spike_min")]), lh(r, () => o().adaptive.hot_rps_threshold, (e) => o(o().adaptive.hot_rps_threshold = e, !0)), W(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	M(lu);
	var ed = z(lu, 2), td = I(ed), nd = I(td), rd = R(nd, !0), id = R(z(nd), !0);
	M(td);
	var ad = z(td, 2), od = I(ad), sd = I(od);
	Y(sd);
	var cd = R(z(sd, 4), !0);
	M(od);
	var ld = z(od, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("al_help"));
		u1(ld, { get text() {
			return V(e);
		} });
	}
	M(ad);
	var ud = z(ad, 2), dd = (e) => {
		var t = d3(), n = L(t);
		{
			let e = /* @__PURE__ */ N(() => Z("al_to")), t = /* @__PURE__ */ N(() => Z("al_to_help"));
			$(n, {
				get label() {
					return V(e);
				},
				get help() {
					return V(t);
				},
				children: (e, t) => {
					var n = ab(), r = L(n);
					{
						let e = /* @__PURE__ */ N(() => Z("al_to"));
						mv(r, {
							placeholder: "it@library.example.org",
							get label() {
								return V(e);
							},
							get value() {
								return o().alerts.to;
							},
							set value(e) {
								o(o().alerts.to = e, !0);
							}
						});
					}
					var i = z(r, 2), a = I(i), s = R(a, !0);
					M(i);
					var c = z(i, 2), l = (e) => {
						var t = p3(), n = R(t, !0);
						B(() => {
							J(t, 1, `ks-note ${V(ne) ? "error" : "good"}`), G(n, V(O));
						}), W(e, t);
					};
					K(c, (e) => {
						V(O) && e(l);
					}), B((e) => {
						a.disabled = V(te) || !o().alerts.to.length, G(s, e);
					}, [() => V(te) ? Z("al_testing") : Z("al_test")]), H("click", a, re), W(e, n);
				},
				$$slots: { default: !0 }
			});
		}
		var r = R(z(n, 2), !0);
		B((e) => G(r, e), [() => Z("al_note")]), W(e, t);
	};
	K(ud, (e) => {
		o().alerts.enabled && e(dd);
	}), M(ed), B((e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T, E, ee, D, te, O, ne, re, ie, ae, oe, se, k, ce, le, A) => {
		G(pt, e), X(mt, "aria-label", t), G(an, `${n ?? ""} `), G(sn, r), X(cn, "aria-label", i), G(ln, ct[V(ue) - 1].text), G(pn, a), G(mn, o), G(ir, s), G(cr, `${c ?? ""} `), G(ur, l), X(dr, "aria-label", u), G(fr, d), G(gr, `${f ?? ""} `), G(ei, p), X(ti, "aria-label", m), G(si, `${h ?? ""} `), G(li, g), X(ui, "aria-label", _), G(gi, v), G(_i, y), G(ma, b), G(ro, x), G(fo, S), G(go, C), G(ns, w), G(as, T), G(ss, E), G(cs, ee), G(fs, D), G(ps, te), G(_s, O), G(sc, ne), G(dc, re), G(el, `${ie ?? ""} `), G(dl, ae), G(au, oe), G(du, se), G(hu, k), G(rd, ce), G(id, le), G(cd, A);
	}, [
		() => Z("protection"),
		() => Z("protection_mode"),
		() => Z("profile_title"),
		() => V(j) ? Z("profile_adjusted", { level: ct[V(ue) - 1].title }) : Z("profile_sub"),
		() => Z("profile_title"),
		() => Z("check_title"),
		() => Z("check_sub"),
		() => Z("look_for"),
		() => Z("inj_title"),
		() => Z("inj_sub"),
		() => Z("inj_title"),
		() => Z("inj_note"),
		() => Z("pr_title"),
		() => Z("pr_sub"),
		() => Z("pr_title"),
		() => Z("kb_title"),
		() => Z("kb_sub"),
		() => Z("kb_title"),
		() => Z("speed_limits"),
		() => Z("speed_sub"),
		() => Z("networks"),
		() => Z("cloud_auto"),
		() => Z("pa_title"),
		() => Z("pa_auto"),
		() => Z("pa_warn_title"),
		() => Z("pa_warn_apps"),
		() => Z("pa_warn_trust"),
		() => Z("pa_warn_watch"),
		() => Z("nf_title"),
		() => Z("nf_sub"),
		() => Z("nf_auto"),
		() => Z("trap_auto"),
		() => Z("countries_title"),
		() => Z("rg_title"),
		() => Z("cab_auto"),
		() => Z("hist_title"),
		() => Z("attack_title"),
		() => Z("attack_auto"),
		() => Z("al_title"),
		() => Z("al_sub"),
		() => Z("al_switch")
	]), fh(no, () => V(fe).enabled, (e) => V(fe).enabled = e), fh(ho, () => o().policy.public_api.enabled, (e) => o(o().policy.public_api.enabled = e, !0)), fh(gs, () => o().policy.not_found_block.enabled, (e) => o(o().policy.not_found_block.enabled = e, !0)), fh(oc, () => o().policy.trap.enabled, (e) => o(o().policy.trap.enabled = e, !0)), fh(ul, () => V(_e).enabled, (e) => V(_e).enabled = e), fh(mu, () => o().adaptive.enabled, (e) => o(o().adaptive.enabled = e, !0)), fh(sd, () => o().alerts.enabled, (e) => o(o().alerts.enabled = e, !0)), W(e, ut), gt();
}
af([
	"change",
	"input",
	"click"
]);
// src/lib/transfer.js
var cb = "koha-sentinel-settings", lb = (e, t) => Object.fromEntries(t.filter((t) => e?.[t] !== void 0).map((t) => [t, structuredClone(e[t])])), ub = {
	rules: {
		read: (e) => ({
			rules: structuredClone(e.rules ?? []),
			rate_limits: structuredClone(e.rate_limits ?? []),
			policy: lb(e.policy, [
				"challenge_threshold",
				"deny_threshold",
				"strictness",
				"not_found_block",
				"trap",
				"injection",
				"probes",
				"known_bad"
			]),
			challenge: lb(e.challenge, [
				"difficulty",
				"attack_difficulty",
				"cookie_ttl_secs",
				"pass_budget",
				"reject_automation"
			]),
			adaptive: lb(e.adaptive, [
				"enabled",
				"hot_rps_threshold",
				"hold_secs"
			])
		}),
		lists: []
	},
	places: {
		read: (e) => ({ policy: lb(e.policy, [
			"block_countries",
			"check_countries",
			"block_regions",
			"check_regions",
			"allow_regions",
			"country_auto_block"
		]) }),
		lists: [
			"block_countries",
			"check_countries",
			"block_regions",
			"check_regions",
			"allow_regions"
		]
	},
	networks: {
		read: (e) => ({ policy: lb(e.policy, [
			"allow_cidrs",
			"deny_cidrs",
			"cloud_check",
			"public_api",
			"apps"
		]) }),
		lists: [
			"allow_cidrs",
			"deny_cidrs",
			"apps"
		]
	}
};
function db(e, { version: t = "", sections: n = Object.keys(ub), now: r = /* @__PURE__ */ new Date() } = {}) {
	let i = {
		format: cb,
		version: 1,
		plugin_version: t,
		instance: e.instance ?? "",
		exported: r.toISOString(),
		sections: {}
	};
	for (let t of n) ub[t] && (i.sections[t] = ub[t].read(e));
	return i;
}
function fb(e = "", t = "") {
	let n = String(e).split(".").map((e) => parseInt(e, 10) || 0), r = String(t).split(".").map((e) => parseInt(e, 10) || 0);
	for (let e = 0; e < Math.max(n.length, r.length); e++) if ((n[e] ?? 0) !== (r[e] ?? 0)) return (n[e] ?? 0) - (r[e] ?? 0);
	return 0;
}
function pb(e, { version: t = "" } = {}) {
	let n;
	try {
		n = typeof e == "string" ? JSON.parse(e) : e;
	} catch {
		throw Error("not_json");
	}
	if (!n || typeof n != "object" || n.format !== "koha-sentinel-settings" || typeof n.sections != "object" || !n.sections) throw Error("not_export");
	if (n.version > 1 || t && n.plugin_version && fb(n.plugin_version, t) > 0) throw Error("too_new");
	let r = Object.keys(ub).filter((e) => n.sections[e] && typeof n.sections[e] == "object");
	if (!r.length) throw Error("empty");
	let i = n.sections;
	if (i.rules && (!Array.isArray(i.rules.rules) || !Array.isArray(i.rules.rate_limits ?? []))) throw Error("not_export");
	for (let e of ["places", "networks"]) for (let t of ub[e].lists) {
		let n = i[e]?.policy?.[t], r = t === "apps" ? (e) => e && typeof e == "object" && typeof e.name == "string" && Array.isArray(e.cidrs) : (e) => typeof e == "string";
		if (n !== void 0 && (!Array.isArray(n) || !n.every(r))) throw Error("not_export");
	}
	return {
		sections: r,
		from: String(n.instance ?? ""),
		exported: String(n.exported ?? ""),
		plugin_version: String(n.plugin_version ?? ""),
		data: n
	};
}
var mb = (e = [], t = []) => {
	if ([...e, ...t].some((e) => e && typeof e == "object")) {
		let n = (e) => String(e?.name ?? "").trim().toLowerCase();
		return [...e.filter((e) => !t.some((t) => n(t) === n(e))), ...structuredClone(t)];
	}
	return [.../* @__PURE__ */ new Set([...e, ...t])];
};
function hb(e, t, { sections: n = t.sections, add: r = !1 } = {}) {
	for (let i of n) {
		let n = t.data.sections[i];
		if (n) {
			i === "rules" && (Array.isArray(n.rules) && (e.rules = structuredClone(n.rules)), Array.isArray(n.rate_limits) && (e.rate_limits = structuredClone(n.rate_limits)));
			for (let t of [
				"policy",
				"challenge",
				"adaptive"
			]) {
				let a = n[t];
				if (a && typeof a == "object") {
					e[t] ??= {};
					for (let [n, o] of Object.entries(a)) r && ub[i].lists.includes(n) ? e[t][n] = mb(e[t][n], o) : o && typeof o == "object" && !Array.isArray(o) ? e[t][n] = {
						...e[t][n] ?? {},
						...structuredClone(o)
					} : e[t][n] = structuredClone(o);
				}
			}
		}
	}
	return e;
}
// src/lib/Transfer.svelte
var gb = /* @__PURE__ */ U("<label class=\"ks-check svelte-1pdaaeg\"><input type=\"checkbox\"/> </label>"), _b = /* @__PURE__ */ U("<p class=\"ks-note warn\"> </p>"), e8 = /* @__PURE__ */ U("<p class=\"ks-note error\"> </p>"), t8 = /* @__PURE__ */ U("<p class=\"ks-sub\"> </p>"), n8 = /* @__PURE__ */ U("<div class=\"lists svelte-1pdaaeg\" role=\"radiogroup\"><label class=\"ks-check svelte-1pdaaeg\"><input type=\"radio\" name=\"ks-xf-add\"/> </label> <label class=\"ks-check svelte-1pdaaeg\"><input type=\"radio\" name=\"ks-xf-add\"/> </label></div>"), r8 = /* @__PURE__ */ U("<p class=\"from svelte-1pdaaeg\"> </p> <!> <!> <!> <p><button type=\"button\" class=\"ks-btn primary\"> </button></p>", 1), i8 = /* @__PURE__ */ U("<p class=\"ks-note good\"> </p>"), a8 = /* @__PURE__ */ U("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2></div> <div class=\"cols svelte-1pdaaeg\"><section><h3 class=\"svelte-1pdaaeg\"> </h3> <!> <p><button type=\"button\" class=\"ks-btn\"> </button></p> <!></section> <section><h3 class=\"svelte-1pdaaeg\"> </h3> <label class=\"ks-btn filebtn svelte-1pdaaeg\"> <input type=\"file\" accept=\".json,application/json\" class=\"svelte-1pdaaeg\"/></label> <!> <!> <!></section></div></div>");
function o8(e, t) {
	ht(t, !0);
	let n = rg(t, "draft", 15), r = rg(t, "version", 3, ""), i = rg(t, "dirty", 3, !1), a = Object.keys(ub), o = {
		rules: Z("xf_rules"),
		places: Z("xf_places"),
		networks: Z("xf_networks")
	}, s = (e) => o[e] ?? e, c = aa(Object.fromEntries(a.map((e) => [e, !0]))), l = /* @__PURE__ */ P(null), u = /* @__PURE__ */ P(aa({})), d = /* @__PURE__ */ P(!0), f = /* @__PURE__ */ P(""), p = /* @__PURE__ */ P("");
	function m() {
		F(f, ""), F(p, "");
		try {
			let e = it(V(l));
			n(hb(structuredClone(it(n())), e, {
				sections: e.sections.filter((e) => V(u)[e]),
				add: V(d)
			})), F(f, Z("xf_done"), !0), F(l, null);
		} catch (e) {
			F(p, Z("xf_err_apply", { reason: e?.message ?? String(e) }), !0);
		}
	}
	let h = (e) => {
		let t = new Date(e);
		return isNaN(t) ? "" : t.toLocaleString();
	}, g = /* @__PURE__ */ N(() => V(l) && V(l).sections.some((e) => e !== "rules" && V(u)[e]));
	var _ = a8(), v = I(_), y = I(v), b = I(y), x = z(b);
	{
		let e = /* @__PURE__ */ N(() => Z("xf_help"));
		u1(x, { get text() {
			return V(e);
		} });
	}
	M(y), M(v);
	var S = z(v, 2), C = I(S), w = I(C), T = R(w, !0), E = z(w, 2);
	q(E, 16, () => a, (e) => e, (e, t) => {
		var n = gb(), r = I(n);
		Y(r);
		var i = z(r);
		M(n), B((e) => G(i, ` ${e ?? ""}`), [() => s(t)]), fh(r, () => c[t], (e) => c[t] = e), W(e, n);
	});
	var ee = z(E, 2), D = I(ee), te = R(D, !0);
	M(ee);
	var O = z(ee, 2), ne = (e) => {
		var t = _b(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("xf_unsaved")]), W(e, t);
	};
	K(O, (e) => {
		i() && e(ne);
	}), M(C);
	var re = z(C, 2), ie = I(re), ae = R(ie, !0), oe = z(ie, 2), se = I(oe, !0), k = z(se);
	M(oe);
	var ce = z(oe, 2), le = (e) => {
		var t = e8(), n = R(t, !0);
		B(() => G(n, V(p))), W(e, t);
	};
	K(ce, (e) => {
		V(p) && e(le);
	});
	var A = z(ce, 2), ue = (e) => {
		var t = r8(), n = L(t), r = R(n, !0), i = z(n, 2);
		q(i, 16, () => V(l).sections, (e) => e, (e, t) => {
			var n = gb(), r = I(n);
			Y(r);
			var i = z(r);
			M(n), B((e) => G(i, ` ${e ?? ""}`), [() => s(t)]), fh(r, () => V(u)[t], (e) => V(u)[t] = e), W(e, n);
		});
		var a = z(i, 2), o = (e) => {
			var t = t8(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("xf_rules_note")]), W(e, t);
		};
		K(a, (e) => {
			V(u).rules && e(o);
		});
		var c = z(a, 2), f = (e) => {
			var t = n8(), n = I(t), r = I(n);
			Y(r);
			var i = z(r);
			M(n);
			var a = z(n, 2), o = I(a);
			Y(o);
			var s = z(o);
			M(a), M(t), B((e, n, a) => {
				X(t, "aria-label", e), ah(r, V(d)), G(i, ` ${n ?? ""}`), ah(o, !V(d)), G(s, ` ${a ?? ""}`);
			}, [
				() => Z("xf_lists"),
				() => Z("xf_add"),
				() => Z("xf_replace")
			]), H("change", r, () => F(d, !0)), H("change", o, () => F(d, !1)), W(e, t);
		};
		K(c, (e) => {
			V(g) && e(f);
		});
		var p = z(c, 2), _ = I(p), v = R(_, !0);
		M(p), B((e, t, n) => {
			G(r, e), _.disabled = t, G(v, n);
		}, [
			() => Z("xf_from", {
				instance: V(l).from || "?",
				date: h(V(l).exported)
			}),
			() => !V(l).sections.some((e) => V(u)[e]),
			() => Z("xf_apply")
		]), H("click", _, m), W(e, t);
	};
	K(A, (e) => {
		V(l) && e(ue);
	});
	var j = z(A, 2), de = (e) => {
		var t = i8(), n = R(t, !0);
		B(() => G(n, V(f))), W(e, t);
	};
	K(j, (e) => {
		V(f) && e(de);
	}), M(re), M(S), M(_), B((e, t, n, r, i, a) => {
		G(b, `${e ?? ""} `), G(T, t), D.disabled = n, G(te, r), G(ae, i), G(se, a);
	}, [
		() => Z("xf_title"),
		() => Z("xf_export"),
		() => !a.some((e) => c[e]),
		() => Z("xf_export_btn"),
		() => Z("xf_import"),
		() => Z("xf_choose")
	]), H("click", D, function() {
		let e = a.filter((e) => c[e]), n = db(it(t.saved), {
			version: r(),
			sections: e
		}), i = new Blob([JSON.stringify(n, null, 2) + "\n"], { type: "application/json" }), o = document.createElement("a");
		o.href = URL.createObjectURL(i), o.download = `sentinel-settings-${(t.saved.instance || "koha").replace(/[^A-Za-z0-9_-]/g, "")}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`, o.click(), setTimeout(() => URL.revokeObjectURL(o.href), 1e3);
	}), H("change", k, async function(e) {
		let t = e.currentTarget.files?.[0];
		if (e.currentTarget.value = "", F(l, null), F(f, ""), F(p, ""), t) {
			if (t.size > 2e6) F(p, Z("xf_err_not_export"), !0);
			else try {
				F(l, pb(await t.text(), { version: r() }), !0), F(u, Object.fromEntries(V(l).sections.map((e) => [e, !0])), !0);
			} catch (e) {
				let t = {
					not_json: Z("xf_err_not_json"),
					too_new: Z("xf_err_too_new", { version: r() || "?" }),
					empty: Z("xf_err_empty")
				};
				F(p, t[e.message] ?? Z("xf_err_not_export"), !0);
			}
		}
	}), W(e, _), gt();
}
af(["click", "change"]);
// src/Advanced.svelte
var s8 = /* @__PURE__ */ U("<input class=\"ks-input mono\" type=\"text\"/>"), c8 = /* @__PURE__ */ U("<input class=\"ks-input\" style=\"max-width:100%\" type=\"text\"/>"), l8 = /* @__PURE__ */ U("<option> </option>"), u8 = /* @__PURE__ */ U("<input class=\"ks-input num\" type=\"number\"/><span> </span>", 1), d8 = /* @__PURE__ */ U("<select class=\"ks-select\" style=\"max-width:200px\"></select>"), f8 = /* @__PURE__ */ U("<div class=\"ks-inline\"><select class=\"ks-select\" style=\"max-width:200px\"></select> <!></div>"), p8 = /* @__PURE__ */ U("<input class=\"ks-input mono\" style=\"max-width:100%\" type=\"text\"/>"), m8 = /* @__PURE__ */ U("<div class=\"opts svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label></div>"), h8 = /* @__PURE__ */ U("<div class=\"edit svelte-2kdfzl\"><!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <button type=\"button\" class=\"ks-btn danger\"> </button></div>"), g8 = /* @__PURE__ */ U("<div><div class=\"row svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span></label> <button type=\"button\" class=\"name svelte-2kdfzl\"><span class=\"n svelte-2kdfzl\"> </span> <span class=\"sum svelte-2kdfzl\"> </span></button> <span> </span> <span class=\"order svelte-2kdfzl\"><button type=\"button\" class=\"ks-btn small\">\u2191</button> <button type=\"button\" class=\"ks-btn small\">\u2193</button></span></div> <!></div>"), _8 = /* @__PURE__ */ U("<tr><td><input class=\"ks-input mono\" style=\"min-width:130px\" type=\"text\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"1\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"1\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"0\"/></td><td><select class=\"ks-select\" style=\"min-width:110px\"><option> </option><option> </option></select></td><td><select class=\"ks-select\" style=\"min-width:140px\"><option> </option><option> </option></select></td><td><input class=\"ks-input num\" style=\"max-width:70px\" type=\"number\" min=\"1\"/></td><td><button type=\"button\" class=\"ks-btn small danger\"> </button></td></tr>"), ex = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span> </span></div>"), tx = /* @__PURE__ */ U("<div class=\"ks-inline\"><span>/</span><input class=\"ks-input num\" type=\"number\" min=\"8\" max=\"32\"/></div>"), nx = /* @__PURE__ */ U("<div class=\"ks-inline\"><span>/</span><input class=\"ks-input num\" type=\"number\" min=\"16\" max=\"128\"/></div>"), rx = /* @__PURE__ */ U("<input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"32\"/>"), ix = /* @__PURE__ */ U("<select class=\"ks-select\" style=\"max-width:220px\"><option> </option><option> </option><option> </option></select>"), ax = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"30\"/><span> </span></div>"), ox = /* @__PURE__ */ U("<input class=\"ks-input mono\" style=\"max-width:220px\" type=\"text\"/>"), sx = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"10\"/><span> </span></div>"), cx = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"100\" max=\"50000\"/><span> </span></div>"), lx = /* @__PURE__ */ U("<div class=\"ks-inline\"><span> </span><input class=\"ks-input num\" type=\"number\" min=\"1\"/></div>"), ux = /* @__PURE__ */ U("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\"/><span> </span></div>"), dx = /* @__PURE__ */ U("<div class=\"ks-note\" style=\"margin-bottom:16px\"> </div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <div class=\"rules svelte-2kdfzl\"></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <div style=\"overflow-x:auto\"><table class=\"ks-table limits svelte-2kdfzl\"><thead><tr><th> </th><th> <!></th><th> </th><th> <!></th><th> <!></th><th> <!></th><th> <!></th><th></th></tr></thead><tbody></tbody></table></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"switchline svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <!></div> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <!></div> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn danger\"> </button></div> <p class=\"ks-sub\"> </p></div>", 1);
function fx(e, t) {
	ht(t, !0);
	let n = rg(t, "draft", 15), r = rg(t, "version", 3, ""), i = rg(t, "dirty", 3, !1), a = /* @__PURE__ */ P(-1), o = [
		{
			id: "allow",
			label: Z("a_allow"),
			help: Z("a_allow_help")
		},
		{
			id: "deny",
			label: Z("a_deny"),
			help: Z("a_deny_help")
		},
		{
			id: "challenge",
			label: Z("a_challenge"),
			help: Z("a_challenge_help")
		},
		{
			id: "weigh",
			label: Z("a_weigh"),
			help: Z("a_weigh_help")
		},
		{
			id: "limit",
			label: Z("a_limit"),
			help: Z("a_limit_help")
		}
	], s = (e) => o.find((t) => t.id === e)?.label ?? e;
	function c(e, t) {
		let r = e + t;
		if (r < 0 || r >= n().rules.length) return;
		let [i] = n().rules.splice(e, 1);
		n().rules.splice(r, 0, i), F(a, V(a) === e ? r : V(a) === r ? e : V(a), !0);
	}
	let l = (e) => n().rules.some((t) => t.action === "limit" && t.limit === e), u = (e, t) => e[t] ?? "";
	function d(e, t, n) {
		n.trim() === "" ? delete e[t] : e[t] = n;
	}
	function f(e, t, n) {
		n.length === 0 ? delete e[t] : e[t] = n;
	}
	function p(e) {
		let t = [];
		return e.path_prefix?.length && t.push(Z("sum_path", { paths: e.path_prefix.join(", ") })), e.path_regex && t.push(Z("sum_path_regex")), e.query_regex && t.push(Z("sum_query")), e.query_param_min && t.push(Z("sum_param", {
			name: e.query_param_min.name,
			min: e.query_param_min.min
		})), e.user_agent_regex && t.push(Z("sum_ua")), e.login_attempt && t.push(Z("sum_login")), e.user_agent_missing && t.push(Z("sum_no_ua")), e.cidrs?.length && t.push(Z("sum_networks", { count: e.cidrs.length })), e.countries?.length && t.push(Z("sum_country", { list: e.countries.join(", ") })), e.verify_dns_suffixes?.length && t.push(Z("sum_dns")), e.only_under_attack && t.push(Z("sum_attack")), t.length ? t.join("; ") : Z("sum_every");
	}
	var m = dx(), h = L(m), g = R(h, !0), _ = z(h, 2), v = I(_), y = I(v), b = I(y), x = z(b);
	{
		let e = /* @__PURE__ */ N(() => Z("rules_help"));
		u1(x, { get text() {
			return V(e);
		} });
	}
	M(y);
	var S = z(y, 2), C = R(S, !0);
	M(v);
	var w = z(v, 2);
	q(w, 22, () => n().rules, (e) => e, (e, t, r) => {
		var i = g8();
		let l;
		var m = I(i), h = I(m), g = I(h);
		Y(g), pe(2), M(h);
		var _ = z(h, 2), v = I(_), y = R(v, !0), b = R(z(v, 2), !0);
		M(_);
		var x = z(_, 2), S = R(x), C = z(x, 2), w = I(C), T = z(w, 2);
		M(C), M(m);
		var E = z(m, 2), ee = (e) => {
			var i = h8(), s = I(i);
			{
				let e = /* @__PURE__ */ N(() => Z("f_name")), n = /* @__PURE__ */ N(() => Z("f_name_help"));
				$(s, {
					get label() {
						return V(e);
					},
					get help() {
						return V(n);
					},
					children: (e, n) => {
						var r = s8();
						Y(r), lh(r, () => t.name, (e) => t.name = e), W(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var c = z(s, 2);
			{
				let e = /* @__PURE__ */ N(() => Z("f_expl")), n = /* @__PURE__ */ N(() => Z("f_expl_help"));
				$(c, {
					get label() {
						return V(e);
					},
					get help() {
						return V(n);
					},
					children: (e, n) => {
						var r = c8();
						Y(r), lh(r, () => t.description, (e) => t.description = e), W(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var l = z(c, 2);
			{
				let e = /* @__PURE__ */ N(() => Z("f_action")), r = /* @__PURE__ */ N(() => o.map((e) => `${e.label}: ${e.help}`).join(" "));
				$(l, {
					get label() {
						return V(e);
					},
					get help() {
						return V(r);
					},
					children: (e, r) => {
						var i = f8(), a = I(i);
						q(a, 21, () => o, (e) => e.id, (e, t) => {
							var n = l8(), r = R(n, !0), i = {};
							B(() => {
								G(r, V(t).label), i !== (i = V(t).id) && (n.value = (n.__value = i) ?? "");
							}), W(e, n);
						}), M(a), hm(a);
						var s = z(a, 2), c = (e) => {
							var n = u8(), r = L(n);
							Y(r);
							var i = R(z(r), !0);
							B((e, t) => {
								X(r, "aria-label", e), G(i, t);
							}, [() => Z("suspicion_aria"), () => Z("unit_points")]), lh(r, () => t.weight, (e) => t.weight = e), W(e, n);
						}, l = (e) => {
							var r = d8();
							q(r, 20, () => n().rate_limits, (e) => e, (e, t) => {
								var n = l8(), r = R(n, !0), i = {};
								B(() => {
									G(r, t.name), i !== (i = t.name) && (n.value = (n.__value = i) ?? "");
								}), W(e, n);
							}), M(r), hm(r), B((e) => X(r, "aria-label", e), [() => Z("limit_aria")]), gm(r, () => t.limit, (e) => t.limit = e), W(e, r);
						};
						K(s, (e) => {
							t.action === "weigh" ? e(c) : t.action === "limit" && e(l, 1);
						}), M(i), gm(a, () => t.action, (e) => t.action = e), W(e, i);
					},
					$$slots: { default: !0 }
				});
			}
			var p = z(l, 2);
			{
				let e = /* @__PURE__ */ N(() => Z("f_prefix")), n = /* @__PURE__ */ N(() => Z("f_prefix_help"));
				$(p, {
					get label() {
						return V(e);
					},
					get help() {
						return V(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ N(() => t.path_prefix ?? []), r = /* @__PURE__ */ N(() => Z("prefix_label")), i = /* @__PURE__ */ N(() => Z("any_page"));
							mv(e, {
								get value() {
									return V(n);
								},
								onchange: (e) => f(t, "path_prefix", e),
								rows: 2,
								get label() {
									return V(r);
								},
								get placeholder() {
									return V(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var m = z(p, 2);
			{
				let e = /* @__PURE__ */ N(() => Z("f_path_re")), n = /* @__PURE__ */ N(() => Z("f_path_re_help"));
				$(m, {
					get label() {
						return V(e);
					},
					get help() {
						return V(n);
					},
					children: (e, n) => {
						var r = p8();
						Y(r), B((e, t) => {
							X(r, "placeholder", e), ih(r, t);
						}, [() => Z("any"), () => u(t, "path_regex")]), H("input", r, (e) => d(t, "path_regex", e.currentTarget.value)), W(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var h = z(m, 2);
			{
				let e = /* @__PURE__ */ N(() => Z("f_query_re")), n = /* @__PURE__ */ N(() => Z("f_query_re_help"));
				$(h, {
					get label() {
						return V(e);
					},
					get help() {
						return V(n);
					},
					children: (e, n) => {
						var r = p8();
						Y(r), B((e, t) => {
							X(r, "placeholder", e), ih(r, t);
						}, [() => Z("any"), () => u(t, "query_regex")]), H("input", r, (e) => d(t, "query_regex", e.currentTarget.value)), W(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var g = z(h, 2);
			{
				let e = /* @__PURE__ */ N(() => Z("f_ua_re")), n = /* @__PURE__ */ N(() => Z("f_ua_re_help"));
				$(g, {
					get label() {
						return V(e);
					},
					get help() {
						return V(n);
					},
					children: (e, n) => {
						var r = p8();
						Y(r), B((e, t) => {
							X(r, "placeholder", e), ih(r, t);
						}, [() => Z("any"), () => u(t, "user_agent_regex")]), H("input", r, (e) => d(t, "user_agent_regex", e.currentTarget.value)), W(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var _ = z(g, 2);
			{
				let e = /* @__PURE__ */ N(() => Z("f_networks")), n = /* @__PURE__ */ N(() => Z("f_networks_help"));
				$(_, {
					get label() {
						return V(e);
					},
					get help() {
						return V(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ N(() => t.cidrs ?? []), r = /* @__PURE__ */ N(() => Z("f_networks")), i = /* @__PURE__ */ N(() => Z("everyone"));
							mv(e, {
								get value() {
									return V(n);
								},
								onchange: (e) => f(t, "cidrs", e),
								rows: 2,
								get label() {
									return V(r);
								},
								get placeholder() {
									return V(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var v = z(_, 2);
			{
				let e = /* @__PURE__ */ N(() => Z("f_dns")), n = /* @__PURE__ */ N(() => Z("f_dns_help"));
				$(v, {
					get label() {
						return V(e);
					},
					get help() {
						return V(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ N(() => t.verify_dns_suffixes ?? []), r = /* @__PURE__ */ N(() => Z("dns_label")), i = /* @__PURE__ */ N(() => Z("not_required"));
							mv(e, {
								get value() {
									return V(n);
								},
								onchange: (e) => f(t, "verify_dns_suffixes", e),
								rows: 2,
								get label() {
									return V(r);
								},
								get placeholder() {
									return V(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var y = z(v, 2);
			{
				let e = /* @__PURE__ */ N(() => Z("f_options"));
				$(y, {
					get label() {
						return V(e);
					},
					children: (e, n) => {
						var r = m8(), i = I(r), a = I(i);
						Y(a);
						var o = R(z(a, 2), !0);
						M(i);
						var s = z(i, 2), c = I(s);
						Y(c);
						var l = R(z(c, 2), !0);
						M(s);
						var u = z(s, 2), d = I(u);
						Y(d);
						var f = R(z(d, 2), !0);
						M(u);
						var p = z(u, 2), m = I(p);
						Y(m);
						var h = R(z(m, 2), !0);
						M(p), M(r), B((e, n, r, i) => {
							ah(a, !!t.user_agent_missing), G(o, e), ah(c, !!t.only_under_attack), G(l, n), ah(d, !!t.hot), G(f, r), ah(m, !!t.negate), G(h, i);
						}, [
							() => Z("opt_no_ua"),
							() => Z("opt_attack"),
							() => Z("opt_hot"),
							() => Z("opt_negate")
						]), H("change", a, (e) => t.user_agent_missing = e.currentTarget.checked), H("change", c, (e) => t.only_under_attack = e.currentTarget.checked), H("change", d, (e) => t.hot = e.currentTarget.checked), H("change", m, (e) => t.negate = e.currentTarget.checked), W(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var b = z(y, 2), x = R(b, !0);
			M(i), B((e) => G(x, e), [() => Z("delete_rule")]), H("click", b, () => function(e) {
				n().rules.splice(e, 1), F(a, -1);
			}(V(r))), W(e, i);
		};
		K(E, (e) => {
			V(a) === V(r) && e(ee);
		}), M(i), B((e, o, s, c, u, d) => {
			l = J(i, 1, "rule svelte-2kdfzl", null, l, {
				off: !t.enabled,
				open: V(a) === V(r)
			}), X(h, "title", e), X(g, "aria-label", o), X(_, "aria-expanded", V(a) === V(r)), G(y, t.name), G(b, s), J(x, 1, `ks-badge ${t.action === "allow" ? "ok" : t.action === "deny" ? "stop" : t.action === "challenge" ? "check" : "idle"}`), G(S, `${c ?? ""}${t.action === "weigh" ? ` ${t.weight > 0 ? "+" : ""}${t.weight ?? 0}` : ""}${t.action === "limit" ? `: ${t.limit ?? "?"}` : ""}`), w.disabled = V(r) === 0, X(w, "aria-label", u), T.disabled = V(r) === n().rules.length - 1, X(T, "aria-label", d);
		}, [
			() => t.enabled ? Z("on") : Z("off"),
			() => Z("rule_enabled", { name: t.name }),
			() => p(t),
			() => s(t.action),
			() => Z("move_up"),
			() => Z("move_down")
		]), fh(g, () => t.enabled, (e) => t.enabled = e), H("click", _, () => F(a, V(a) === V(r) ? -1 : V(r), !0)), H("click", w, () => c(V(r), -1)), H("click", T, () => c(V(r), 1)), W(e, i);
	}), M(w), M(_);
	var T = z(_, 2), E = I(T), ee = I(E), D = I(ee), te = z(D);
	{
		let e = /* @__PURE__ */ N(() => Z("limits_help"));
		u1(te, { get text() {
			return V(e);
		} });
	}
	M(ee);
	var O = z(ee, 2), ne = R(O, !0);
	M(E);
	var re = z(E, 2), ie = I(re), ae = I(ie), oe = I(ae), se = I(oe), k = R(se, !0), ce = z(se), le = I(ce), A = z(le);
	{
		let e = /* @__PURE__ */ N(() => Z("col_requests_help"));
		u1(A, { get text() {
			return V(e);
		} });
	}
	M(ce);
	var ue = z(ce), j = R(ue, !0), de = z(ue), fe = I(de), me = z(fe);
	{
		let e = /* @__PURE__ */ N(() => Z("col_burst_help"));
		u1(me, { get text() {
			return V(e);
		} });
	}
	M(de);
	var he = z(de), ge = I(he), _e = z(ge);
	{
		let e = /* @__PURE__ */ N(() => Z("col_key_help"));
		u1(_e, { get text() {
			return V(e);
		} });
	}
	M(he);
	var et = z(he), tt = I(et), nt = z(tt);
	{
		let e = /* @__PURE__ */ N(() => Z("col_exceed_help"));
		u1(nt, { get text() {
			return V(e);
		} });
	}
	M(et);
	var rt = z(et), it = I(rt), at = z(it);
	{
		let e = /* @__PURE__ */ N(() => Z("col_mult_help"));
		u1(at, { get text() {
			return V(e);
		} });
	}
	M(rt), pe(), M(oe), M(ae);
	var ot = z(ae);
	q(ot, 22, () => n().rate_limits, (e) => e, (e, t, r) => {
		var i = _8(), a = I(i), o = I(a);
		Y(o), M(a);
		var s = z(a), c = I(s);
		Y(c), M(s);
		var u = z(s), d = I(u);
		Y(d), M(u);
		var f = z(u), p = I(f);
		Y(p), M(f);
		var m = z(f), h = I(m), g = I(h), _ = R(g, !0);
		g.value = g.__value = "ip";
		var v = z(g), y = R(v, !0);
		v.value = v.__value = "subnet", M(h), hm(h), M(m);
		var b = z(m), x = I(b), S = I(x), C = R(S, !0);
		S.value = S.__value = "challenge";
		var w = z(S), T = R(w, !0);
		w.value = w.__value = "block", M(x), hm(x), M(b);
		var E = z(b), ee = I(E);
		Y(ee), M(E);
		var D = z(E), te = I(D), O = R(te, !0);
		M(D), M(i), B((e, t, n, r, i, a, s, l, u, f, m, g, v, b) => {
			X(o, "aria-label", e), X(c, "aria-label", t), X(d, "aria-label", n), X(p, "aria-label", r), X(h, "aria-label", i), G(_, a), G(y, s), X(x, "aria-label", l), G(C, u), G(T, f), X(ee, "aria-label", m), te.disabled = g, X(te, "title", v), G(O, b);
		}, [
			() => Z("limit_name"),
			() => Z("requests_aria"),
			() => Z("period_aria"),
			() => Z("burst_aria"),
			() => Z("key_aria"),
			() => Z("per_address"),
			() => Z("per_network"),
			() => Z("exceed_aria"),
			() => Z("exceed_check"),
			() => Z("exceed_slow"),
			() => Z("mult_aria"),
			() => l(t.name),
			() => l(t.name) ? Z("limit_in_use") : Z("delete"),
			() => Z("delete_btn")
		]), lh(o, () => t.name, (e) => t.name = e), lh(c, () => t.requests, (e) => t.requests = e), lh(d, () => t.per_secs, (e) => t.per_secs = e), lh(p, () => t.burst, (e) => t.burst = e), gm(h, () => t.key, (e) => t.key = e), gm(x, () => t.on_exceed, (e) => t.on_exceed = e), lh(ee, () => t.verified_multiplier, (e) => t.verified_multiplier = e), H("click", te, () => function(e) {
			n().rate_limits.splice(e, 1);
		}(V(r))), W(e, i);
	}), M(ot), M(ie), M(re), M(T);
	var st = z(T, 2), ct = I(st), lt = R(I(ct), !0);
	M(ct);
	var ut = z(ct, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_check_at")), t = /* @__PURE__ */ N(() => Z("f_check_at_help"));
		$(ut, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = ex(), i = I(r);
				Y(i);
				var a = R(z(i), !0);
				M(r), B((e) => G(a, e), [() => Z("unit_points")]), lh(i, () => n().policy.challenge_threshold, (e) => n(n().policy.challenge_threshold = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var dt = z(ut, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_block_at")), t = /* @__PURE__ */ N(() => Z("f_block_at_help"));
		$(dt, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = ex(), i = I(r);
				Y(i);
				var a = R(z(i), !0);
				M(r), B((e) => G(a, e), [() => Z("unit_points")]), lh(i, () => n().policy.deny_threshold, (e) => n(n().policy.deny_threshold = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	M(st);
	var ft = z(st, 2), pt = I(ft), mt = R(I(pt), !0);
	M(pt);
	var _t = z(pt, 2), en = I(_t), tn = I(en);
	Y(tn);
	var nn = R(z(tn, 2), !0);
	M(en);
	var rn = z(en, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("cf_help"));
		u1(rn, { get text() {
			return V(e);
		} });
	}
	M(_t);
	var an = z(_t, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_proxies")), t = /* @__PURE__ */ N(() => Z("f_proxies_help"));
		$(an, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ N(() => Z("f_proxies"));
					mv(e, {
						rows: 2,
						get label() {
							return V(t);
						},
						get value() {
							return n().client_ip.trusted_proxies;
						},
						set value(e) {
							n(n().client_ip.trusted_proxies = e, !0);
						}
					});
				}
			},
			$$slots: { default: !0 }
		});
	}
	var on = z(an, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_v4")), t = /* @__PURE__ */ N(() => Z("f_v4_help"));
		$(on, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = tx(), i = z(I(r));
				Y(i), M(r), lh(i, () => n().client_ip.ipv4_subnet, (e) => n(n().client_ip.ipv4_subnet = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var sn = z(on, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_v6")), t = /* @__PURE__ */ N(() => Z("f_v6_help"));
		$(sn, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = nx(), i = z(I(r));
				Y(i), M(r), lh(i, () => n().client_ip.ipv6_subnet, (e) => n(n().client_ip.ipv6_subnet = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	M(ft);
	var cn = z(ft, 2), ln = I(cn), un = R(I(ln), !0);
	M(ln);
	var dn = z(ln, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_diff")), t = /* @__PURE__ */ N(() => Z("f_diff_help"));
		$(dn, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = rx();
				Y(r), lh(r, () => n().challenge.difficulty, (e) => n(n().challenge.difficulty = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var fn = z(dn, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_attack_diff")), t = /* @__PURE__ */ N(() => Z("f_attack_diff_help"));
		$(fn, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = rx();
				Y(r), lh(r, () => n().challenge.attack_difficulty, (e) => n(n().challenge.attack_difficulty = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var pn = z(fn, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_bind")), t = /* @__PURE__ */ N(() => Z("f_bind_help"));
		$(pn, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = ix(), i = I(r), a = R(i, !0);
				i.value = i.__value = "subnet";
				var o = z(i), s = R(o, !0);
				o.value = o.__value = "ip";
				var c = z(o), l = R(c, !0);
				c.value = c.__value = "none", M(r), hm(r), B((e, t, n) => {
					G(a, e), G(s, t), G(l, n);
				}, [
					() => Z("bind_subnet"),
					() => Z("bind_ip"),
					() => Z("bind_none")
				]), gm(r, () => n().challenge.bind, (e) => n(n().challenge.bind = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var mn = z(pn, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_solve_ttl")), t = /* @__PURE__ */ N(() => Z("f_solve_ttl_help"));
		$(mn, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = ax(), i = I(r);
				Y(i);
				var a = R(z(i), !0);
				M(r), B((e) => G(a, e), [() => Z("unit_seconds")]), lh(i, () => n().challenge.challenge_ttl_secs, (e) => n(n().challenge.challenge_ttl_secs = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var hn = z(mn, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_cookie")), t = /* @__PURE__ */ N(() => Z("f_cookie_help"));
		$(hn, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = ox();
				Y(r), lh(r, () => n().challenge.cookie_name, (e) => n(n().challenge.cookie_name = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	M(cn);
	var gn = z(cn, 2), _n = I(gn), er = R(I(_n), !0);
	M(_n);
	var tr = z(_n, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_hold")), t = /* @__PURE__ */ N(() => Z("f_hold_help"));
		$(tr, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = sx(), i = I(r);
				Y(i);
				var a = R(z(i), !0);
				M(r), B((e) => G(a, e), [() => Z("unit_seconds")]), lh(i, () => n().adaptive.hold_secs, (e) => n(n().adaptive.hold_secs = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var nr = z(tr, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_feed")), t = /* @__PURE__ */ N(() => Z("f_feed_help"));
		$(nr, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = cx(), i = I(r);
				Y(i);
				var a = R(z(i), !0);
				M(r), B((e) => G(a, e), [() => Z("unit_events")]), lh(i, () => n().events.capacity, (e) => n(n().events.capacity = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var rr = z(nr, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_sample")), t = /* @__PURE__ */ N(() => Z("f_sample_help"));
		$(rr, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = lx(), i = I(r), a = R(i, !0), o = z(i);
				Y(o), M(r), B((e) => G(a, e), [() => Z("one_in")]), lh(o, () => n().events.allow_sample, (e) => n(n().events.allow_sample = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var ir = z(rr, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("f_timeout")), t = /* @__PURE__ */ N(() => Z("f_timeout_help"));
		$(ir, {
			get label() {
				return V(e);
			},
			get help() {
				return V(t);
			},
			children: (e, t) => {
				var r = ux(), i = I(r);
				Y(i);
				var a = R(z(i), !0);
				M(r), B((e) => G(a, e), [() => Z("unit_seconds")]), lh(i, () => n().server.upstream_timeout_secs, (e) => n(n().server.upstream_timeout_secs = e, !0)), W(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	M(gn);
	var ar = z(gn, 2);
	o8(ar, {
		get saved() {
			return t.saved;
		},
		get version() {
			return r();
		},
		get dirty() {
			return i();
		},
		get draft() {
			return n();
		},
		set draft(e) {
			n(e);
		}
	});
	var or = z(ar, 2), sr = I(or), cr = I(sr), lr = R(cr, !0), ur = z(cr, 2), dr = R(ur, !0);
	M(sr);
	var fr = R(z(sr, 2), !0);
	M(or), B((e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, _, v, y, x) => {
		G(g, e), G(b, `${t ?? ""} `), G(C, n), G(D, `${r ?? ""} `), G(ne, i), G(k, a), G(le, `${o ?? ""} `), G(j, s), G(fe, `${c ?? ""} `), G(ge, `${l ?? ""} `), G(tt, `${u ?? ""} `), G(it, `${d ?? ""} `), G(lt, f), G(mt, p), G(nn, m), G(un, h), G(er, _), G(lr, v), G(dr, y), G(fr, x);
	}, [
		() => Z("adv_intro"),
		() => Z("rules"),
		() => Z("add_rule"),
		() => Z("limits_title"),
		() => Z("add_limit"),
		() => Z("col_name"),
		() => Z("col_requests"),
		() => Z("col_every"),
		() => Z("col_burst"),
		() => Z("col_key"),
		() => Z("col_exceed"),
		() => Z("col_mult"),
		() => Z("points_title"),
		() => Z("real_ip"),
		() => Z("cf"),
		() => Z("check_details"),
		() => Z("other"),
		() => Z("start_over"),
		() => Z("load_recommended"),
		() => Z("start_over_text")
	]), H("click", S, function() {
		n().rules.push({
			name: "new-rule-" + (n().rules.length + 1),
			description: "",
			enabled: !1,
			action: "weigh",
			weight: 5
		}), F(a, n().rules.length - 1);
	}), H("click", O, function() {
		n().rate_limits.push({
			name: "limit-" + (n().rate_limits.length + 1),
			requests: 60,
			per_secs: 60,
			burst: 30,
			key: "ip",
			on_exceed: "challenge",
			verified_multiplier: 3
		});
	}), fh(tn, () => n().client_ip.cloudflare, (e) => n(n().client_ip.cloudflare = e, !0)), H("click", ur, function(...e) {
		t.reset?.apply(this, e);
	}), W(e, m), gt();
}
af([
	"click",
	"input",
	"change"
]);
// src/Setup.svelte
var px = /* @__PURE__ */ U("<nav class=\"ks-card guides svelte-1wxc8fs\"><p> </p> <div class=\"ks-inline\"><a class=\"ks-btn primary\" target=\"_blank\" rel=\"noopener\"> </a> <a class=\"ks-btn\" target=\"_blank\" rel=\"noopener\"> </a></div></nav>"), mx = /* @__PURE__ */ U("<div class=\"ks-empty\"> </div>"), hx = /* @__PURE__ */ U("<div class=\"ks-note error\" style=\"margin-bottom:14px\"> </div>"), gx = /* @__PURE__ */ U("<div class=\"ks-note good\" style=\"margin-bottom:14px\"> </div>"), _x = /* @__PURE__ */ U("<p class=\"bad svelte-1wxc8fs\"> </p>"), e5 = /* @__PURE__ */ U("<p> <code class=\"ks-code\"> </code></p>"), t5 = /* @__PURE__ */ U("<p> </p> <button type=\"button\" class=\"ks-btn primary\"> </button>", 1), n5 = /* @__PURE__ */ U("<span class=\"ks-badge ok\"> </span>"), r5 = /* @__PURE__ */ U("<span class=\"ks-badge stop\"> </span>"), i5 = /* @__PURE__ */ U("<p class=\"target svelte-1wxc8fs\"> <!></p> <p> </p> <div class=\"cmd svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small svelte-1wxc8fs\"> </button> <pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div> <p class=\"ks-sub\"> </p>", 1), a5 = /* @__PURE__ */ U("<span class=\"ks-sub\"> </span>"), o5 = /* @__PURE__ */ U("<p> </p> <div class=\"cmd svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small svelte-1wxc8fs\"> </button> <pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div>", 1), s5 = /* @__PURE__ */ U("<p class=\"ks-inline script svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small\"> </button> <!></p> <!>", 1), c5 = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn primary\"> </button>"), l5 = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn\"> </button>"), u5 = /* @__PURE__ */ U("<p class=\"ks-note good\" role=\"status\" style=\"margin-top:12px\"> </p>"), d5 = /* @__PURE__ */ U("<p class=\"ks-note warn\" style=\"margin-top:12px\"> </p>"), f5 = /* @__PURE__ */ U("<p class=\"ks-sub\"> </p>"), p5 = /* @__PURE__ */ U("<!> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <p class=\"ks-sub\" style=\"margin-bottom:6px\"> </p> <ol class=\"steps svelte-1wxc8fs\"><li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> <!></h3> <!></div></li> <li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> <!></h3> <ul class=\"checks svelte-1wxc8fs\"><li> </li> <li> </li> <li> </li></ul> <!></div></li> <li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> </h3> <p> </p></div></li></ol></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <table class=\"ks-table\"><tbody><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr></tbody></table> <div class=\"ks-inline\" style=\"margin-top:14px\"><!> <!> <!></div> <!> <p class=\"ks-sub\" style=\"margin-top:12px\"> </p></div> <div class=\"ks-card emergency svelte-1wxc8fs\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn small\"> </button></div> <p> </p> <div class=\"cmd svelte-1wxc8fs\"><pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <!></div>", 1), m5 = /* @__PURE__ */ U("<!> <!>", 1);
function h5(e, t) {
	ht(t, !0);
	let n = rg(t, "version", 3, ""), r = rg(t, "guides", 3, ""), i = /* @__PURE__ */ P(""), a = /* @__PURE__ */ P(""), o = /* @__PURE__ */ P(""), s = /* @__PURE__ */ P(""), c = /* @__PURE__ */ P(!1), l = /* @__PURE__ */ P(!1), u = /* @__PURE__ */ N(() => t.setup?.status), d = /* @__PURE__ */ N(() => V(u) && V(u).bundled_version && V(u).installed_version && V(u).bundled_version !== V(u).installed_version), f = /* @__PURE__ */ N(() => V(u) && V(u).running && V(u).running_version && V(u).installed_version && V(u).running_version !== V(u).installed_version);
	async function p(e, n, r) {
		F(i, e, !0), F(a, ""), F(o, "");
		try {
			let e = await mg(n);
			F(o, r(e), !0), await new Promise((e) => setTimeout(e, 1500)), await t.reload();
		} catch (e) {
			F(a, e.message, !0);
		} finally {
			F(i, "");
		}
	}
	let m = () => p("deploy", "/setup/deploy", (e) => Z(e.restarted ? "deployed_running" : "deployed", { version: e.version })), h = () => p("rollback", "/setup/rollback", (e) => Z("rolled_back", { version: e.version })), g = () => p("restart", "/setup/restart", () => Z("restarted"));
	async function _() {
		F(i, "check"), F(a, ""), await t.reload(), F(i, "");
	}
	async function v(e, t) {
		try {
			await navigator.clipboard.writeText(t), F(s, e, !0), setTimeout(() => F(s, ""), 2500);
		} catch {
			F(a, Z("copy_failed"), !0);
		}
	}
	var y = m5(), b = L(y), x = (e) => {
		var t = px(), n = I(t), i = R(n, !0), a = z(n, 2), o = I(a), s = R(o, !0), c = z(o, 2), l = R(c, !0);
		M(a), M(t), B((e, n, a, u) => {
			X(t, "aria-label", e), G(i, n), X(o, "href", r() + "quick-start"), G(s, a), X(c, "href", r() + "owners-manual"), G(l, u);
		}, [
			() => Z("guides"),
			() => Z("guides_text"),
			() => Z("guide_quick"),
			() => Z("guide_manual")
		]), W(e, t);
	};
	K(b, (e) => {
		r() && e(x);
	});
	var S = z(b, 2), C = (e) => {
		var t = mx(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("checking_server")]), W(e, t);
	}, w = (e) => {
		var r = p5(), p = L(r), y = (e) => {
			var t = hx(), n = R(t, !0);
			B(() => G(n, V(a))), W(e, t);
		};
		K(p, (e) => {
			V(a) && e(y);
		});
		var b = z(p, 2), x = (e) => {
			var t = gx(), n = R(t, !0);
			B(() => G(n, V(o))), W(e, t);
		};
		K(b, (e) => {
			V(o) && e(x);
		});
		var S = z(b, 2), C = I(S), w = I(C), T = R(w, !0), E = z(w, 2), ee = R(E, !0);
		M(C);
		var D = z(C, 2), te = R(D, !0), O = z(D, 2), ne = I(O);
		let re;
		var ie = I(ne), ae = R(ie, !0), oe = z(ie, 2), se = I(oe), k = I(se), ce = z(k);
		{
			let e = /* @__PURE__ */ N(() => Z("step_install_help"));
			u1(ce, { get text() {
				return V(e);
			} });
		}
		M(se);
		var le = z(se, 2), A = (e) => {
			var t = _x(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("unsupported_arch")]), W(e, t);
		}, ue = (e) => {
			var t = _x(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("no_binary", { arch: V(u).arch })]), W(e, t);
		}, j = (e) => {
			var t = e5(), n = I(t), r = R(z(n), !0);
			M(t), B((e) => {
				G(n, `${e ?? ""} `), G(r, V(u).state_dir);
			}, [() => Z("installed_in", { version: V(u).installed_version })]), W(e, t);
		}, de = (e) => {
			var t = t5(), n = L(t), r = R(n, !0), a = z(n, 2), o = R(a, !0);
			B((e, t) => {
				G(r, e), a.disabled = V(i) !== "", G(o, t);
			}, [() => Z("not_installed_yet"), () => V(i) === "deploy" ? Z("installing") : Z("install_now")]), H("click", a, m), W(e, t);
		};
		K(le, (e) => {
			V(u).arch ? V(u).bundled_version ? V(u).installed_version ? e(j, 2) : e(de, -1) : e(ue, 1) : e(A);
		}), M(oe), M(ne);
		var fe = z(ne, 2);
		let pe;
		var me = I(fe), he = R(me, !0), ge = z(me, 2), _e = I(ge), et = I(_e), tt = z(et);
		{
			let e = /* @__PURE__ */ N(() => Z("step_connect_help"));
			u1(tt, { get text() {
				return V(e);
			} });
		}
		M(_e);
		var nt = z(_e, 2), rt = I(nt);
		let it;
		var at = R(rt, !0), ot = z(rt, 2);
		let st;
		var ct = R(ot, !0), lt = z(ot, 2);
		let ut;
		var dt = R(lt, !0);
		M(nt);
		var ft = z(nt, 2), pt = (e) => {
			var n = i5(), r = L(n), i = I(r), a = z(i), o = (e) => {
				var t = n5(), n = R(t, !0);
				B((e) => G(n, e), [() => Z("in_koha_list")]), W(e, t);
			}, c = (e) => {
				var t = r5(), n = R(t, !0);
				B((e) => G(n, e), [() => Z("not_in_koha_list")]), W(e, t);
			};
			K(a, (e) => {
				V(u).instance_listed === 1 ? e(o) : V(u).instance_listed === 0 && e(c, 1);
			}), M(r);
			var l = z(r, 2), d = R(l, !0), f = z(l, 2), p = I(f), m = R(p, !0), h = R(z(p, 2), !0);
			M(f);
			var g = R(z(f, 2), !0);
			B((e, n, r, a) => {
				G(i, `${e ?? ""} `), G(d, n), G(m, r), G(h, t.setup.setup_commands), G(g, a);
			}, [
				() => Z("commands_for", { instance: V(u).instance }),
				() => Z("ask_admin"),
				() => V(s) === "setup" ? Z("copied") : Z("copy"),
				() => Z("then_check")
			]), H("click", p, () => v("setup", t.setup.setup_commands)), W(e, n);
		}, mt = (e) => {
			var n = s5(), r = L(n), i = I(r), a = R(i, !0), o = z(i, 2), l = (e) => {
				var t = a5(), n = R(t, !0);
				B((e) => G(n, e), [() => Z("script_again")]), W(e, t);
			};
			K(o, (e) => {
				V(u).live?.needs_apache_lines && e(l);
			}), M(r);
			var d = z(r, 2), f = (e) => {
				var n = o5(), r = L(n), i = R(r, !0), a = z(r, 2), o = I(a), c = R(o, !0), l = R(z(o, 2), !0);
				M(a), B((e, n) => {
					G(i, e), G(c, n), G(l, t.setup.setup_commands);
				}, [() => Z("ask_admin"), () => V(s) === "setup" ? Z("copied") : Z("copy")]), H("click", o, () => v("setup", t.setup.setup_commands)), W(e, n);
			};
			K(d, (e) => {
				V(c) && e(f);
			}), B((e) => {
				X(i, "aria-expanded", V(c)), G(a, e);
			}, [() => V(c) ? Z("script_hide") : Z("script_show")]), H("click", i, () => F(c, !V(c))), W(e, n);
		};
		K(ft, (e) => {
			V(u).running && V(u).apache_enabled === 1 ? e(mt, -1) : e(pt);
		}), M(ge), M(fe);
		var ht = z(fe, 2);
		let gt;
		var _t = I(ht), en = R(_t, !0), tn = z(_t, 2), nn = I(tn), rn = R(nn, !0), an = R(z(nn, 2), !0);
		M(tn), M(ht), M(O), M(S);
		var on = z(S, 2), sn = I(on), cn = R(I(sn), !0);
		M(sn);
		var ln = z(sn, 2), un = I(ln), dn = I(un), fn = I(dn), pn = R(fn, !0), mn = R(z(fn), !0);
		M(dn);
		var hn = z(dn), gn = I(hn), _n = R(gn, !0), er = R(z(gn), !0);
		M(hn);
		var tr = z(hn), nr = I(tr), rr = R(nr, !0), ir = R(z(nr), !0);
		M(tr);
		var ar = z(tr), or = I(ar), sr = R(or, !0), cr = R(z(or), !0);
		M(ar), M(un), M(ln);
		var lr = z(ln, 2), ur = I(lr), dr = (e) => {
			var t = c5(), n = R(t, !0);
			B((e) => {
				t.disabled = V(i) !== "", G(n, e);
			}, [() => V(i) === "deploy" ? Z("updating") : Z("update_to", { version: V(u).bundled_version })]), H("click", t, m), W(e, t);
		};
		K(ur, (e) => {
			V(d) && !t.setup.updating && e(dr);
		});
		var fr = z(ur, 2), pr = (e) => {
			var t = l5(), n = R(t, !0);
			B((e) => {
				t.disabled = V(i) !== "", G(n, e);
			}, [() => V(i) === "restart" ? Z("restarting") : Z("restart")]), H("click", t, g), W(e, t);
		};
		K(fr, (e) => {
			V(u).running && !t.setup.updating && e(pr);
		});
		var mr = z(fr, 2), hr = (e) => {
			var t = l5(), n = R(t, !0);
			B((e) => {
				t.disabled = V(i) !== "", G(n, e);
			}, [() => V(i) === "rollback" ? Z("going_back") : Z("go_back_to", { version: V(u).previous_version })]), H("click", t, h), W(e, t);
		};
		K(mr, (e) => {
			V(u).previous_version && e(hr);
		}), M(lr);
		var gr = z(lr, 2), _r = (e) => {
			var t = u5(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("gk_updating", { version: V(u).installed_version })]), W(e, t);
		}, ei = (e) => {
			var t = d5(), n = R(t);
			B((e, t) => G(n, `${e ?? ""} ${t ?? ""}`), [() => Z("running_old", {
				installed: V(u).installed_version,
				running: V(u).running_version
			}), () => Z("choose_restart")]), W(e, t);
		};
		K(gr, (e) => {
			t.setup.updating ? e(_r) : V(f) && e(ei, 1);
		});
		var ti = R(z(gr, 2), !0);
		M(on);
		var ni = z(on, 2), ri = I(ni), ii = I(ri), ai = I(ii), oi = z(ai);
		{
			let e = /* @__PURE__ */ N(() => Z("locked_out_help"));
			u1(oi, { get text() {
				return V(e);
			} });
		}
		M(ii);
		var si = z(ii, 2), ci = R(si, !0);
		M(ri);
		var li = z(ri, 2), ui = R(li, !0), di = z(li, 2), fi = R(I(di), !0);
		M(di), M(ni);
		var pi = z(ni, 2), P = I(pi), mi = I(P), hi = R(mi, !0), gi = z(mi, 2), _i = R(gi, !0);
		M(P);
		var ea = z(P, 2), ta = (e) => {
			var n = o5(), r = L(n), i = R(r, !0), a = z(r, 2), o = I(a), c = R(o, !0), l = R(z(o, 2), !0);
			M(a), B((e, n) => {
				G(i, e), G(c, n), G(l, t.setup.removal_commands);
			}, [() => Z("removal_text"), () => V(s) === "remove" ? Z("copied") : Z("copy")]), H("click", o, () => v("remove", t.setup.removal_commands)), W(e, n);
		}, na = (e) => {
			var t = f5(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("removal_note")]), W(e, t);
		};
		K(ea, (e) => {
			V(l) ? e(ta) : e(na, -1);
		}), M(pi), B((e, r, a, o, s, c, d, f, p, m, h, g, _, v, y, b, x, S, C, w, D, O, ie, oe) => {
			G(T, e), E.disabled = V(i) !== "", G(ee, r), G(te, a), re = J(ne, 1, "svelte-1wxc8fs", null, re, { done: V(u).installed_version }), G(ae, V(u).installed_version ? "\u2713" : "1"), G(k, `${o ?? ""} `), pe = J(fe, 1, "svelte-1wxc8fs", null, pe, { done: V(u).running && V(u).apache_enabled !== 0 }), G(he, V(u).running && V(u).apache_enabled !== 0 ? "\u2713" : "2"), G(et, `${s ?? ""} `), it = J(rt, 1, "svelte-1wxc8fs", null, it, { ok: V(u).plack_socket }), G(at, c), st = J(ot, 1, "svelte-1wxc8fs", null, st, { ok: V(u).running }), G(ct, d), ut = J(lt, 1, "svelte-1wxc8fs", null, ut, {
				ok: V(u).apache_enabled === 1,
				unknown: V(u).apache_enabled == null
			}), G(dt, f), gt = J(ht, 1, "svelte-1wxc8fs", null, gt, { done: V(u).live?.mode === "enforce" }), G(en, V(u).live?.mode === "enforce" ? "\u2713" : "3"), G(rn, p), G(an, m), G(cn, h), G(pn, g), G(mn, t.setup.plugin_version || n()), G(_n, _), G(er, v), G(rr, y), G(ir, b), G(sr, x), G(cr, S), G(ti, C), G(ai, `${w ?? ""} `), G(ci, D), G(ui, O), G(fi, t.setup.emergency_commands), G(hi, ie), X(gi, "aria-expanded", V(l)), G(_i, oe);
		}, [
			() => Z("setup_title", { instance: V(u).instance }),
			() => V(i) === "check" ? Z("checking") : Z("check_again"),
			() => Z("only_this"),
			() => Z("step_install"),
			() => Z("step_connect"),
			() => V(u).plack_socket ? Z("plack_ok") : Z("plack_bad"),
			() => V(u).running ? Z("svc_ok") : Z("svc_bad"),
			() => V(u).apache_enabled === 1 ? Z("apache_ok") : V(u).apache_enabled === 0 ? Z("apache_bad") : Z("apache_unknown"),
			() => Z("step_watch"),
			() => Z("step_watch_text"),
			() => Z("versions"),
			() => Z("v_plugin"),
			() => Z("v_bundled"),
			() => V(u).bundled_version ?? Z("none_for_server"),
			() => Z("v_installed"),
			() => V(u).installed_version ?? Z("not_installed"),
			() => Z("v_running"),
			() => V(u).running ? V(u).running_version ?? Z("unknown") : Z("not_running"),
			() => Z("updates_note"),
			() => Z("locked_out"),
			() => V(s) === "emergency" ? Z("copied") : Z("copy"),
			() => Z("locked_out_text"),
			() => Z("removing"),
			() => V(l) ? Z("hide") : Z("show_removal")
		]), H("click", E, _), H("click", si, () => v("emergency", t.setup.emergency_commands)), H("click", gi, () => F(l, !V(l))), W(e, r);
	};
	K(S, (e) => {
		t.setup ? e(w, -1) : e(C);
	}), W(e, y), gt();
}
af(["click"]);
// src/lib/ai.js
async function g5(e, { path: t = "/ai/report", every: n = 2500, limit: r = 3e5 } = {}) {
	let i = await mg(t, {
		secs: e,
		lang: sg
	}), a = Date.now() + r;
	for (; Date.now() < a;) {
		await new Promise((e) => setTimeout(e, n));
		let e = await pg(t + "?id=" + encodeURIComponent(i.id));
		if (e.status === "done") return {
			..._5(e.report, i.labels),
			from: i.from,
			to: i.to,
			requests: i.requests,
			compared: i.compared
		};
	}
	throw Error(Z("ai_slow"));
}
function _5(e, t) {
	let n = (e) => e.replace(/\b(?:ADDR|NET|PROG)-\d+\b/g, (e) => t[e] ?? e);
	return {
		...e,
		headline: n(e.headline),
		summary: n(e.summary),
		findings: e.findings.map((e) => ({
			...e,
			title: n(e.title),
			detail: n(e.detail),
			addresses: [...new Set(e.addresses.map((e) => t[e]).filter(Boolean))]
		})),
		recommendations: (e.recommendations ?? []).map((e) => ({
			...e,
			reason: n(e.reason)
		})),
		advice: (e.advice ?? []).map((e) => ({
			...e,
			title: n(e.title),
			detail: n(e.detail)
		}))
	};
}
var e7 = {
	"catalog-check": "sw_catalog_check",
	"ai-crawlers": "sw_ai",
	"verified-search-engines": "sw_search_engines",
	"scripted-clients": "sw_scripted",
	"no-user-agent": "sw_no_ua",
	"browser-headers": "sw_browser_headers",
	"facet-explosion": "sw_facets",
	"deep-paging": "sw_deep_paging",
	"login-rate": "sw_logins"
}, t7 = {
	mode: "protection",
	strictness: "profile_title",
	pass_budget: "f_pass_budget",
	reject_automation: "reject_automation",
	"limit:search": "ai_limit_search",
	"limit:catalog": "ai_limit_catalog",
	"limit:everything": "ai_limit_everything",
	not_found_block: "nf_auto",
	not_found_after: "ai_not_found_after",
	trap: "trap_auto",
	cloud_check: "cloud_auto",
	public_api: "pa_auto",
	injection: "inj_title",
	probes: "pr_title",
	known_bad: "kb_title",
	country_auto_block: "cab_auto",
	country_daily_limit: "ai_country_limit",
	under_attack_auto: "attack_auto",
	spike_level: "f_spike",
	check_country: "ai_check_country",
	block_country: "ai_block_country"
}, n7 = (e) => Z(e.startsWith("rule:") ? e7[e.slice(5)] : t7[e]);
function r7(e, t) {
	return e === "mode" ? Z({
		monitor: "mode_monitor",
		enforce: "mode_enforce"
	}[t] ?? "mode_off") : e === "injection" || e === "probes" || e === "known_bad" ? Z({
		watch: "mode_monitor",
		check: "kb_check",
		block: "inj_block"
	}[t] ?? "mode_off") : e === "strictness" ? `${t} (${Z(`profile_${t}`)})` : e.endsWith("_country") ? `${ty(t)} (${t})` : t === "on" || t === "off" ? Z(`ai_${t}`) : Number(t).toLocaleString();
}
function i7(e, t) {
	for (let { setting: n, value: r } of [...t].sort((e, t) => (t.setting === "strictness") - (e.setting === "strictness"))) {
		let t = r === "on", i = Number(r);
		if (n === "mode") e.server.mode = r;
		else if (n === "strictness") g4(e, i);
		else if (n.startsWith("rule:")) {
			let r = e.rules?.find((e) => e.name === n.slice(5));
			r && (r.enabled = t);
		} else if (n.startsWith("limit:")) {
			let t = e.rate_limits?.find((e) => e.name === n.slice(6));
			if (!t) continue;
			let r = t.burst && t.requests ? t.burst / t.requests : .5;
			t.requests = i, t.per_secs = 60, t.burst = Math.max(3, Math.round(i * r));
		} else if (n === "pass_budget") e.challenge.pass_budget = i;
		else if (n === "reject_automation") e.challenge.reject_automation = t;
		else if (n === "not_found_block") e.policy.not_found_block.enabled = t;
		else if (n === "not_found_after") e.policy.not_found_block.after = i;
		else if (n === "trap") e.policy.trap.enabled = t;
		else if (n === "cloud_check") e.policy.cloud_check.enabled = t;
		else if (n === "public_api") e.policy.public_api.enabled = t;
		else if (n === "injection" || n === "probes" || n === "known_bad") e.policy[n].mode = r;
		else if (n === "country_auto_block") e.policy.country_auto_block.enabled = t;
		else if (n === "country_daily_limit") e.policy.country_auto_block.requests = i;
		else if (n === "under_attack_auto") e.adaptive.enabled = t;
		else if (n === "spike_level") e.adaptive.hot_rps_threshold = i;
		else if (n === "check_country" || n === "block_country") {
			for (let t of ["check_countries", "block_countries"]) e.policy[t] = e.policy[t].filter((e) => e.toUpperCase() !== r);
			e.policy[n === "check_country" ? "check_countries" : "block_countries"].push(r);
		}
	}
}
// src/lib/AiReport.svelte
var a7 = /* @__PURE__ */ U("<p class=\"ks-sub\"> </p>"), o7 = /* @__PURE__ */ U("<span class=\"addr ks-mono svelte-taggyn\"> </span>"), s7 = /* @__PURE__ */ U("<span class=\"ks-sub\"> </span>"), c7 = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn small danger\"> </button>"), l7 = /* @__PURE__ */ U("<span class=\"addr svelte-taggyn\"><button type=\"button\" class=\"ks-btn link ks-mono\"> </button> <!></span>"), u7 = /* @__PURE__ */ U("<div class=\"addrs svelte-taggyn\"></div>"), d7 = /* @__PURE__ */ U("<li><div class=\"line svelte-taggyn\"><strong> </strong><span> </span></div> <p class=\"svelte-taggyn\"> </p> <!></li>"), f7 = /* @__PURE__ */ U("<p class=\"ks-note error\" role=\"alert\"> </p>"), p7 = /* @__PURE__ */ U("<a target=\"_blank\" rel=\"noopener\"> </a> <span class=\"ks-sub\"> </span>", 1), m7 = /* @__PURE__ */ U("<li class=\"svelte-taggyn\"><strong> </strong> <p class=\"svelte-taggyn\"> </p> <!></li>"), h7 = /* @__PURE__ */ U("<h3 class=\"svelte-taggyn\"> </h3> <!> <ul class=\"advice svelte-taggyn\"></ul> <p class=\"foot svelte-taggyn\"> </p>", 1), g7 = /* @__PURE__ */ U("<input type=\"checkbox\" class=\"svelte-taggyn\"/>"), _7 = /* @__PURE__ */ U(" <span aria-hidden=\"true\">\u2192</span> ", 1), e9 = /* @__PURE__ */ U("<li class=\"svelte-taggyn\"><label class=\"svelte-taggyn\"><!> <span><strong> </strong> <span class=\"change svelte-taggyn\"><!><b class=\"svelte-taggyn\"> </b></span> <span class=\"why svelte-taggyn\"> </span></span></label></li>"), t9 = /* @__PURE__ */ U("<p class=\"go svelte-taggyn\"><button type=\"button\" class=\"ks-btn primary\"> </button> <span class=\"ks-sub\"> </span></p>"), n9 = /* @__PURE__ */ U("<ul class=\"recs svelte-taggyn\"></ul> <!>", 1), r9 = /* @__PURE__ */ U("<h3 class=\"svelte-taggyn\"> </h3> <!> <p class=\"foot svelte-taggyn\"> </p>", 1), i9 = /* @__PURE__ */ U("<section><div class=\"ks-card-head svelte-taggyn\"><span> </span> <span class=\"ks-sub\"> </span> <button type=\"button\" class=\"ks-btn small close svelte-taggyn\"> </button></div> <h2 class=\"headline svelte-taggyn\"> </h2> <p class=\"summary svelte-taggyn\"> </p> <!> <h3 class=\"svelte-taggyn\"> </h3> <!> <ul class=\"svelte-taggyn\"></ul> <!> <!></section>");
function a9(e, t) {
	ht(t, !0);
	let n = rg(t, "staff", 3, !1), r = {
		calm: "ok",
		watch: "check",
		act: "stop"
	}, i = {
		low: "idle",
		medium: "check",
		high: "stop"
	}, a = /* @__PURE__ */ P(aa([])), o = /* @__PURE__ */ P(aa([])), s = /* @__PURE__ */ P(""), c = /* @__PURE__ */ N(() => t.report.recommendations.filter((e) => !V(a).includes(e))), l = (e) => (/* @__PURE__ */ new Date(e * 1e3)).toLocaleString(void 0, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit"
	}), u = (e) => F(a, V(a).includes(e) ? V(a).filter((t) => t !== e) : [...V(a), e], !0);
	async function d(e) {
		F(s, "");
		try {
			await mg("/bans", {
				target: e,
				ttl_secs: 86400,
				reason: Z("ban_reason")
			}), F(o, [...V(o), e], !0);
		} catch (e) {
			F(s, e.message, !0);
		}
	}
	var f = i9(), p = I(f), m = I(p), h = R(m, !0), g = z(m, 2), _ = R(g, !0), v = z(g, 2), y = R(v, !0);
	M(p);
	var b = z(p, 2), x = R(b, !0), S = z(b, 2), C = R(S, !0), w = z(S, 2), T = (e) => {
		var t = a7(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("ai_not_compared")]), W(e, t);
	};
	K(w, (e) => {
		t.report.compared || e(T);
	});
	var E = z(w, 2), ee = R(E, !0), D = z(E, 2), te = (e) => {
		var t = a7(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("ai_no_findings")]), W(e, t);
	};
	K(D, (e) => {
		t.report.findings.length || e(te);
	});
	var O = z(D, 2);
	q(O, 21, () => t.report.findings, mp, (e, r) => {
		var a = d7(), s = I(a), c = I(s), l = R(c, !0), u = z(c), f = R(u, !0);
		M(s);
		var p = z(s, 2), m = R(p, !0), h = z(p, 2), g = (e) => {
			var i = u7();
			q(i, 20, () => V(r).addresses, (e) => e, (e, r) => {
				var i = _f(), a = L(i), s = (e) => {
					var t = o7(), n = R(t, !0);
					B(() => G(n, r)), W(e, t);
				}, c = (e) => {
					var n = l7(), i = I(n), a = R(i, !0), s = z(i, 2), c = (e) => {
						var t = s7(), n = R(t, !0);
						B((e) => G(n, e), [() => Z("ai_blocked")]), W(e, t);
					}, l = /* @__PURE__ */ N(() => V(o).includes(r)), u = (e) => {
						var t = c7(), n = R(t, !0);
						B((e, r) => {
							X(t, "title", e), G(n, r);
						}, [() => Z("block24_title"), () => Z("block24")]), H("click", t, () => d(r)), W(e, t);
					}, f = /* @__PURE__ */ N(() => !r.includes("/"));
					K(s, (e) => {
						V(l) ? e(c) : V(f) && e(u, 1);
					}), M(n), B(() => G(a, r)), H("click", i, () => t.showAddress(r)), W(e, n);
				};
				K(a, (e) => {
					n() ? e(s) : e(c, -1);
				}), W(e, i);
			}), M(i), W(e, i);
		};
		K(h, (e) => {
			V(r).addresses.length && e(g);
		}), M(a), B((e) => {
			J(a, 1, cp(i[V(r).severity]), "svelte-taggyn"), G(l, V(r).title), J(u, 1, `ks-badge ${i[V(r).severity] ?? ""}`, "svelte-taggyn"), G(f, e), G(m, V(r).detail);
		}, [() => Z(`ai_kind_${V(r).kind}`)]), W(e, a);
	}), M(O);
	var ne = z(O, 2), re = (e) => {
		var t = f7(), n = R(t, !0);
		B(() => G(n, V(s))), W(e, t);
	};
	K(ne, (e) => {
		V(s) && e(re);
	});
	var ie = z(ne, 2), ae = (e) => {
		var n = h7(), r = L(n), i = R(r, !0), a = z(r, 2), o = (e) => {
			var t = a7(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("sr_no_advice")]), W(e, t);
		};
		K(a, (e) => {
			t.report.advice.length || e(o);
		});
		var s = z(a, 2);
		q(s, 21, () => t.report.advice, mp, (e, t) => {
			var n = m7(), r = I(n), i = R(r, !0), a = z(r, 2), o = R(a, !0), s = z(a, 2), c = (e) => {
				var n = p7(), r = L(n), i = R(r), a = R(z(r, 2), !0);
				B((e, n, o) => {
					X(r, "href", e), G(i, `${n ?? ""}: ${V(t).preference ?? ""}`), G(a, o);
				}, [
					() => r_(V(t).preference),
					() => Z("si_open"),
					() => Z("sr_now", { value: V(t).current })
				]), W(e, n);
			};
			K(s, (e) => {
				V(t).preference && e(c);
			}), M(n), B(() => {
				G(i, V(t).title), G(o, V(t).detail);
			}), W(e, n);
		}), M(s);
		var c = R(z(s, 2), !0);
		B((e, t) => {
			G(i, e), G(c, t);
		}, [() => Z("sr_advice"), () => Z("sr_caution")]), W(e, n);
	}, oe = (e) => {
		var n = r9(), r = L(n), i = R(r, !0), o = z(r, 2), s = (e) => {
			var t = a7(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("ai_no_recommendations")]), W(e, t);
		}, l = (e) => {
			var n = n9(), r = L(n);
			q(r, 21, () => t.report.recommendations, mp, (e, n) => {
				var r = e9(), i = I(r), o = I(i), s = (e) => {
					var t = g7();
					Y(t), B((e) => ah(t, e), [() => !V(a).includes(V(n))]), H("change", t, () => u(V(n))), W(e, t);
				};
				K(o, (e) => {
					t.review && e(s);
				});
				var c = z(o, 2), l = I(c), d = R(l, !0), f = z(l, 2), p = I(f), m = (e) => {
					var t = _7(), r = L(t), i = z(r, 2, !0);
					i.nodeValue = " ", B((e) => G(r, `${e ?? ""} `), [() => r7(V(n).setting, V(n).current)]), W(e, t);
				};
				K(p, (e) => {
					V(n).current && e(m);
				});
				var h = R(z(p), !0);
				M(f);
				var g = R(z(f, 2), !0);
				M(c), M(i), M(r), B((e, t) => {
					G(d, e), G(h, t), G(g, V(n).reason);
				}, [() => n7(V(n).setting), () => r7(V(n).setting, V(n).value)]), W(e, r);
			}), M(r);
			var i = z(r, 2), o = (e) => {
				var n = t9(), r = I(n), i = R(r, !0), a = R(z(r, 2), !0);
				M(n), B((e, t) => {
					r.disabled = !V(c).length, G(i, e), G(a, t);
				}, [() => Z("ai_review"), () => Z("ai_review_note")]), H("click", r, () => t.review(it(V(c)))), W(e, n);
			};
			K(i, (e) => {
				t.review && e(o);
			}), W(e, n);
		};
		K(o, (e) => {
			t.report.recommendations.length ? e(l, -1) : e(s);
		});
		var d = R(z(o, 2));
		B((e, t, n) => {
			G(i, e), G(d, `${t ?? ""} ${n ?? ""}`);
		}, [
			() => Z("ai_recommendations"),
			() => Z("ai_caution"),
			() => Z("ai_sent")
		]), W(e, n);
	};
	K(ie, (e) => {
		n() ? e(ae) : e(oe, -1);
	}), M(f), B((e, i, a, o) => {
		J(f, 1, `ks-card ai ${r[t.report.verdict] ?? ""}`, "svelte-taggyn"), X(f, "aria-label", n() ? "Ai Staff Log Analysis" : "Ai Log Analysis"), J(m, 1, `ks-badge ${r[t.report.verdict] ?? ""}`, "svelte-taggyn"), G(h, e), G(_, i), G(y, a), G(x, t.report.headline), G(C, t.report.summary), G(ee, o);
	}, [
		() => Z(`ai_verdict_${t.report.verdict}`),
		() => Z("ai_period", {
			from: l(t.report.from),
			to: l(t.report.to),
			count: Q(t.report.requests)
		}),
		() => Z("ai_close"),
		() => Z("ai_findings")
	]), H("click", v, function(...e) {
		t.close?.apply(this, e);
	}), W(e, f), gt();
}
af(["click", "change"]);
// src/Logs.svelte
var o9 = /* @__PURE__ */ U("<p style=\"margin:0 0 10px\"><button type=\"button\" class=\"ks-btn small\"> </button></p>"), s9 = /* @__PURE__ */ U("<span class=\"ks-sub\"> </span>"), c9 = /* @__PURE__ */ U("<option> </option>"), l9 = /* @__PURE__ */ U("<p class=\"chip-line svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn small danger\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button> <!></p>"), u9 = /* @__PURE__ */ U("<p class=\"chip-line svelte-1dmgykc\"> <button type=\"button\" class=\"ks-btn small\"> </button></p>"), d9 = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn small\"> </button>"), f9 = /* @__PURE__ */ U("<p class=\"chip-line svelte-1dmgykc\"> <!> <!></p>"), p9 = /* @__PURE__ */ U("<div class=\"ks-note\" style=\"margin:14px 0\" role=\"status\"> </div>"), m9 = /* @__PURE__ */ U("<div class=\"ks-note error\" style=\"margin:14px 0\" role=\"alert\"> </div>"), h9 = /* @__PURE__ */ U("<div class=\"ks-note error\" style=\"margin:14px 0\"> </div>"), g9 = /* @__PURE__ */ U("<div class=\"ks-note good\" style=\"margin:14px 0\"> </div>"), _9 = /* @__PURE__ */ U("<div class=\"col svelte-1dmgykc\"><span class=\"ok svelte-1dmgykc\"></span><span class=\"stop svelte-1dmgykc\"></span></div>"), eS = /* @__PURE__ */ U("<span class=\"cc svelte-1dmgykc\"> </span>"), tS = /* @__PURE__ */ U("<tr><td class=\"addr svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn link ks-mono svelte-1dmgykc\"> </button><!></td><td class=\"r count svelte-1dmgykc\"> </td><td class=\"r act svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn small danger\"> </button></td></tr>"), nS = /* @__PURE__ */ U("<tr><td><button type=\"button\" class=\"ks-btn link\"> </button></td><td class=\"r count svelte-1dmgykc\"> </td></tr>"), rS = /* @__PURE__ */ U("<button type=\"button\"> <b class=\"svelte-1dmgykc\"> </b></button>"), iS = /* @__PURE__ */ U("<h3 class=\"svelte-1dmgykc\"> </h3> <div class=\"pills svelte-1dmgykc\"></div>", 1), aS = /* @__PURE__ */ U("<tr><td class=\"ua-name svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn link\"> </button></td><td class=\"ua-full ks-mono svelte-1dmgykc\"> </td><td class=\"r count svelte-1dmgykc\"> </td></tr>"), oS = /* @__PURE__ */ U("<div class=\"agents svelte-1dmgykc\"><h3 class=\"svelte-1dmgykc\"> </h3> <table class=\"ks-table fixed svelte-1dmgykc\"><tbody></tbody></table></div>"), sS = /* @__PURE__ */ U("<div class=\"facets svelte-1dmgykc\"><div><h3 class=\"svelte-1dmgykc\"> </h3> <table class=\"ks-table\"><tbody></tbody></table></div> <div><h3 class=\"svelte-1dmgykc\"> </h3> <table class=\"ks-table\"><tbody></tbody></table> <!> <!> <!> <h3 class=\"svelte-1dmgykc\"> </h3> <div class=\"pills svelte-1dmgykc\"></div></div></div> <!>", 1), cS = /* @__PURE__ */ U("<div class=\"ks-empty\"> </div>"), lS = /* @__PURE__ */ U("<div class=\"place svelte-1dmgykc\"> </div>"), uS = /* @__PURE__ */ U("<span class=\"would svelte-1dmgykc\"> </span>"), dS = /* @__PURE__ */ U("<tr><td class=\"ks-mono nowrap svelte-1dmgykc\"> </td><td class=\"nowrap svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn link ks-mono\"> </button><!><!></td><td class=\"nowrap svelte-1dmgykc\"><span> </span><!></td><td class=\"svelte-1dmgykc\"> </td><td class=\"ks-clip ks-mono svelte-1dmgykc\"> </td><td class=\"ks-clip svelte-1dmgykc\"> </td></tr>"), fS = /* @__PURE__ */ U("<div class=\"more svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn\"> </button></div>"), pS = /* @__PURE__ */ U("<div class=\"results svelte-1dmgykc\"><table class=\"ks-table svelte-1dmgykc\"><thead><tr><th class=\"svelte-1dmgykc\"> </th><th class=\"svelte-1dmgykc\"> </th><th class=\"svelte-1dmgykc\"> </th><th class=\"svelte-1dmgykc\"> </th><th class=\"svelte-1dmgykc\"> </th><th class=\"svelte-1dmgykc\"> </th></tr></thead><tbody></tbody></table></div> <!>", 1), mS = /* @__PURE__ */ U("<div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2> </h2> <span class=\"legend svelte-1dmgykc\"><i class=\"stop svelte-1dmgykc\"></i> <i class=\"ok svelte-1dmgykc\"></i> </span></div> <div class=\"timeline svelte-1dmgykc\" role=\"img\"></div> <!></div> <div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn small\"> </button></div> <!></div>", 1), hS = /* @__PURE__ */ U("<!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <!> <span class=\"aibar svelte-1dmgykc\"><!> <button type=\"button\" class=\"ks-btn primary aibtn svelte-1dmgykc\"> </button> <!></span></div> <form class=\"filters svelte-1dmgykc\"><label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select svelte-1dmgykc\"></select></label> <label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select svelte-1dmgykc\"></select></label> <label class=\"svelte-1dmgykc\"><span> </span><input class=\"ks-input svelte-1dmgykc\" placeholder=\"198.51.100.0/24\"/></label> <label class=\"svelte-1dmgykc\"><span> </span><input class=\"ks-input svelte-1dmgykc\"/></label> <label class=\"svelte-1dmgykc\"><span> </span><input class=\"ks-input cc-in svelte-1dmgykc\" maxlength=\"2\" placeholder=\"US\"/></label> <label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select svelte-1dmgykc\"><option> </option><!></select></label> <label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select attack-in svelte-1dmgykc\"><option> </option><!></select></label> <div class=\"buttons svelte-1dmgykc\"><button type=\"submit\" class=\"ks-btn primary\"> </button> <button type=\"button\" class=\"ks-btn\"> </button></div></form> <!> <!> <!></div> <!> <!> <!> <!> <!> <!>", 1);
function gS(e, t) {
	ht(t, !0);
	let n = rg(t, "start", 3, null), r = rg(t, "ai", 15), i = rg(t, "review", 3, null), a = /* @__PURE__ */ P(!1);
	pg("/ai").then((e) => F(a, !!e.key_set)).catch(() => {});
	function o(e) {
		F(p, {
			ip: e,
			action: "",
			rule: "",
			country: "",
			region: "",
			city: "",
			page: "",
			text: ""
		}, !0), S();
	}
	let s = [
		{
			id: "1h",
			secs: 3600,
			label: Z("range_1h")
		},
		{
			id: "6h",
			secs: 21600,
			label: Z("range_6h")
		},
		{
			id: "24h",
			secs: 86400,
			label: Z("range_24h")
		},
		{
			id: "all",
			secs: 2592e3,
			label: Z("range_all")
		}
	], c = [
		{
			id: "!notfound",
			label: Z("out_all")
		},
		{
			id: "challenge,deny,throttle,failed",
			label: Z("out_stopped")
		},
		{
			id: "challenge",
			label: Z("act_challenge")
		},
		{
			id: "deny",
			label: Z("act_deny")
		},
		{
			id: "throttle",
			label: Z("act_throttle")
		},
		{
			id: "failed",
			label: Z("act_failed")
		},
		{
			id: "solved",
			label: Z("act_solved")
		},
		{
			id: "allow,pass",
			label: Z("out_allowed")
		},
		{
			id: "notfound",
			label: Z("act_notfound")
		},
		{
			id: "monitor",
			label: Z("out_monitor")
		}
	], l = [
		"home",
		"search",
		"record",
		"api",
		"account",
		"other"
	], u = (e) => ({
		home: Z("page_home"),
		search: Z("page_search"),
		record: Z("page_record"),
		api: Z("page_api"),
		account: Z("page_account")
	})[e] || Z("page_other"), d = [
		{
			id: "sql-injection,xss",
			label: Z("atk_any")
		},
		{
			id: "sql-injection",
			label: Z("atk_sql")
		},
		{
			id: "xss",
			label: Z("atk_xss")
		},
		{
			id: "exploit-probe",
			label: Z("atk_probe")
		},
		{
			id: "known-bad",
			label: Z("atk_bad")
		}
	], f = /* @__PURE__ */ P("24h"), p = /* @__PURE__ */ P(aa({
		ip: n()?.ip ?? "",
		action: n()?.action || "!notfound",
		rule: "",
		country: "",
		region: "",
		city: "",
		page: "",
		text: ""
	})), m = /* @__PURE__ */ N(() => d.some((e) => e.id === V(p).rule) ? V(p).rule : ""), h = /* @__PURE__ */ P(null), g = /* @__PURE__ */ P(aa([])), _ = /* @__PURE__ */ P(""), v = /* @__PURE__ */ P(!1), y = /* @__PURE__ */ P(!1), b = /* @__PURE__ */ P("");
	function x(e) {
		let t = Math.floor(Date.now() / 1e3), n = s.find((e) => e.id === V(f)).secs, r = new URLSearchParams({
			from: String(t - n),
			to: String(t),
			limit: "200"
		});
		for (let [e, t] of Object.entries(V(p))) t.trim() && r.set(e, t.trim());
		return e && r.set("before", String(e)), r.toString();
	}
	async function S(e) {
		F(v, !0), F(_, ""), F(b, "");
		try {
			let t = await pg("/logs?" + x(e));
			e ? F(g, [...V(g), ...t.result.events], !0) : (F(h, t, !0), F(g, t.result.events, !0)), F(y, t.result.events.length === 200);
		} catch (e) {
			F(_, e.message, !0);
		} finally {
			F(v, !1);
		}
	}
	let C = () => S(V(g)[V(g).length - 1]?.ts);
	function w(e, t) {
		V(p)[e] = V(p)[e] === t ? "" : t, S();
	}
	let T = (e, t) => e.split(":").slice(t).join(":");
	function E(e, t) {
		if (V(p)[e] === t) {
			V(p)[e] = "", e === "region" && (V(p).city = ""), S();
			return;
		}
		let n = t.split(":");
		V(p).country = n[0], e === "region" && (V(p).region = t, V(p).city = ""), e === "city" && (V(p).region = n.length > 2 ? n.slice(0, 2).join(":") : "", V(p).city = t), S();
	}
	let ee = (e) => [e.city, e.region ? T(e.region, 1) : ""].filter(Boolean).join(", ");
	async function D(e) {
		let n = V(p).country.trim().toUpperCase();
		F(_, ""), F(b, "");
		try {
			await t.setCountry(n, e), F(b, Z(e === "block_countries" ? "cc_blocked_note" : "cc_checked_note", { cc: n }), !0);
		} catch (e) {
			F(_, e.message, !0);
		}
	}
	async function te(e) {
		try {
			await mg("/bans", {
				target: e,
				ttl_secs: 86400,
				reason: Z("ban_reason")
			}), F(b, Z("blocked_note", { ip: e }), !0);
		} catch (e) {
			F(_, e.message, !0);
		}
	}
	function O() {
		let e = [
			"time",
			"address",
			"country",
			"region",
			"city",
			"outcome",
			"watch_only",
			"rule",
			"method",
			"path",
			"query",
			"status",
			"browser",
			"forwarded"
		], t = (e) => {
			let t = String(e ?? "");
			return /^[=+\-@\t\r]/.test(t) && (t = "'" + t), "\"" + t.replace(/"/g, "\"\"") + "\"";
		}, n = V(g).map((e) => [
			new Date(e.ts).toISOString(),
			e.ip,
			e.country,
			e.region ? T(e.region, 1) : "",
			e.city ?? "",
			e.action,
			e.monitor ? "yes" : "",
			e.rule,
			e.method,
			e.path,
			e.query,
			e.status,
			e.user_agent,
			e.forwarded
		].map(t).join(",")), r = new Blob([e.join(",") + "\n" + n.join("\n") + "\n"], { type: "text/csv" }), i = document.createElement("a");
		i.href = URL.createObjectURL(r), i.download = "sentinel-log-" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 16).replace(/[:T]/g, "-") + ".csv", i.click(), setTimeout(() => URL.revokeObjectURL(i.href), 1e3);
	}
	let ne = (e) => new Date(e).toLocaleString(void 0, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	}), re = /* @__PURE__ */ N(() => Math.max(1, ...(V(h)?.result.timeline ?? []).map((e) => e[0] + e[1]))), ie = (e) => (e / 1048576).toLocaleString(void 0, { maximumFractionDigits: 1 });
	S();
	var ae = hS(), oe = L(ae), se = (e) => {
		var n = o9(), r = I(n), i = R(r);
		M(n), B((e) => G(i, `\u2190 ${e ?? ""}`), [() => Z("tab_live")]), H("click", r, function(...e) {
			t.back?.apply(this, e);
		}), W(e, n);
	};
	K(oe, (e) => {
		n() && e(se);
	});
	var k = z(oe, 2), ce = I(k), le = I(ce), A = I(le), ue = z(A);
	{
		let e = /* @__PURE__ */ N(() => Z("logs_help"));
		u1(ue, { get text() {
			return V(e);
		} });
	}
	M(le);
	var j = z(le, 2), de = (e) => {
		var t = s9(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("logs_usage", {
			days: Q(V(h).usage.days),
			max: Q(V(h).history_days ?? 5),
			size: ie(V(h).usage.bytes)
		})]), W(e, t);
	};
	K(j, (e) => {
		V(h) && e(de);
	});
	var fe = z(j, 2), pe = I(fe), me = (e) => {
		var t = s9(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("ai_need_key")]), W(e, t);
	};
	K(pe, (e) => {
		V(a) || e(me);
	});
	var he = z(pe, 2), ge = R(he, !0), _e = z(he, 2);
	{
		let e = /* @__PURE__ */ N(() => Z("ai_btn_help"));
		u1(_e, { get text() {
			return V(e);
		} });
	}
	M(fe), M(ce);
	var et = z(ce, 2), tt = I(et), nt = I(tt), rt = R(nt, !0), it = z(nt, 2);
	q(it, 21, () => s, (e) => e.id, (e, t) => {
		var n = c9(), r = R(n, !0), i = {};
		B(() => {
			G(r, V(t).label), i !== (i = V(t).id) && (n.value = (n.__value = i) ?? "");
		}), W(e, n);
	}), M(it), hm(it), M(tt);
	var at = z(tt, 2), ot = I(at), st = R(ot, !0), ct = z(ot, 2);
	q(ct, 21, () => c, (e) => e.id, (e, t) => {
		var n = c9(), r = R(n, !0), i = {};
		B(() => {
			G(r, V(t).label), i !== (i = V(t).id) && (n.value = (n.__value = i) ?? "");
		}), W(e, n);
	}), M(ct), hm(ct), M(at);
	var lt = z(at, 2), ut = I(lt), dt = R(ut, !0), ft = z(ut);
	Y(ft), M(lt);
	var pt = z(lt, 2), mt = I(pt), _t = R(mt, !0), en = z(mt);
	Y(en), M(pt);
	var tn = z(pt, 2), nn = I(tn), rn = R(nn, !0), an = z(nn);
	Y(an), M(tn);
	var on = z(tn, 2), sn = I(on), cn = R(sn, !0), ln = z(sn, 2), un = I(ln), dn = R(un, !0);
	un.value = un.__value = "", q(z(un), 16, () => l, (e) => e, (e, t) => {
		var n = c9(), r = R(n, !0), i = {};
		B((e) => {
			G(r, e), i !== (i = t) && (n.value = (n.__value = i) ?? "");
		}, [() => u(t)]), W(e, n);
	}), M(ln), hm(ln), M(on);
	var fn = z(on, 2), pn = I(fn), mn = R(pn, !0), hn = z(pn, 2), gn = I(hn), _n = R(gn, !0);
	gn.value = gn.__value = "", q(z(gn), 17, () => d, (e) => e.id, (e, t) => {
		var n = c9(), r = R(n, !0), i = {};
		B(() => {
			G(r, V(t).label), i !== (i = V(t).id) && (n.value = (n.__value = i) ?? "");
		}), W(e, n);
	}), M(hn);
	var er;
	hm(hn), M(fn);
	var tr = z(fn, 2), nr = I(tr), rr = R(nr, !0), ir = z(nr, 2), ar = R(ir, !0);
	M(tr), M(et);
	var or = z(et, 2), sr = (e) => {
		var t = l9(), n = I(t), r = R(n, !0), i = z(n, 2), a = R(i, !0), o = z(i, 2);
		{
			let e = /* @__PURE__ */ N(() => Z("cc_btn_help"));
			u1(o, { get text() {
				return V(e);
			} });
		}
		M(t), B((e, t) => {
			G(r, e), G(a, t);
		}, [() => Z("cc_block_btn", { cc: V(p).country.trim().toUpperCase() }), () => Z("cc_check_btn", { cc: V(p).country.trim().toUpperCase() })]), H("click", n, () => D("block_countries")), H("click", i, () => D("check_countries")), W(e, t);
	}, cr = /* @__PURE__ */ N(() => t.setCountry && /^[A-Za-z0-9]{2}$/.test(V(p).country.trim()) && V(h));
	K(or, (e) => {
		V(cr) && e(sr);
	});
	var lr = z(or, 2), ur = (e) => {
		var t = u9(), n = I(t), r = z(n), i = R(r);
		M(t), B((e) => {
			G(n, `${e ?? ""}: `), G(i, `${V(p).rule ?? ""} \u2715`);
		}, [() => Z("f_rule")]), H("click", r, () => w("rule", V(p).rule)), W(e, t);
	};
	K(lr, (e) => {
		V(p).rule && !V(m) && e(ur);
	});
	var dr = z(lr, 2), fr = (e) => {
		var t = f9(), n = I(t), r = z(n), i = (e) => {
			var t = d9(), n = R(t);
			B((e) => G(n, `${e ?? ""} \u2715`), [() => T(V(p).region, 1)]), H("click", t, () => E("region", V(p).region)), W(e, t);
		};
		K(r, (e) => {
			V(p).region && e(i);
		});
		var a = z(r, 2), o = (e) => {
			var t = d9(), n = R(t);
			B((e) => G(n, `${e ?? ""} \u2715`), [() => T(V(p).city, V(p).city.split(":").length > 2 ? 2 : 1)]), H("click", t, () => E("city", V(p).city)), W(e, t);
		};
		K(a, (e) => {
			V(p).city && e(o);
		}), M(t), B((e) => G(n, `${e ?? ""}: `), [() => Z("f_place")]), W(e, t);
	};
	K(dr, (e) => {
		(V(p).region || V(p).city) && e(fr);
	}), M(k);
	var pr = z(k, 2), mr = (e) => {
		var t = p9(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("ai_wait")]), W(e, t);
	};
	K(pr, (e) => {
		r().busy && e(mr);
	});
	var hr = z(pr, 2), gr = (e) => {
		var t = m9(), n = R(t, !0);
		B(() => G(n, r().error)), W(e, t);
	};
	K(hr, (e) => {
		r().error && e(gr);
	});
	var _r = z(hr, 2), ei = (e) => {
		var t = _f();
		op(L(t), () => r().report, (e) => {
			a9(e, {
				get report() {
					return r().report;
				},
				showAddress: o,
				get review() {
					return i();
				},
				close: () => r(r().report = null, !0)
			});
		}), W(e, t);
	};
	K(_r, (e) => {
		r().report && e(ei);
	});
	var ti = z(_r, 2), ni = (e) => {
		var t = h9(), n = R(t, !0);
		B(() => G(n, V(_))), W(e, t);
	};
	K(ti, (e) => {
		V(_) && e(ni);
	});
	var ri = z(ti, 2), ii = (e) => {
		var t = g9(), n = R(t, !0);
		B(() => G(n, V(b))), W(e, t);
	};
	K(ri, (e) => {
		V(b) && e(ii);
	});
	var ai = z(ri, 2), oi = (e) => {
		let t = /* @__PURE__ */ N(() => V(h).result);
		var n = mS(), r = L(n), i = I(r), a = I(i), o = R(a, !0), s = z(a, 2), c = z(I(s)), l = z(c, 2, !0);
		M(s), M(i);
		var d = z(i, 2);
		q(d, 21, () => V(t).timeline, mp, (e, t) => {
			var n = _9(), r = I(n), i = z(r);
			M(n), B((e) => {
				X(n, "title", e), dm(r, `height:${V(t)[0] / V(re) * 100}%`), dm(i, `height:${V(t)[1] / V(re) * 100}%`);
			}, [() => Z("logs_bucket", {
				stopped: Q(V(t)[1]),
				allowed: Q(V(t)[0])
			})]), W(e, n);
		}), M(d);
		var f = z(d, 2), m = (e) => {
			var n = sS(), r = L(n), i = I(r), a = I(i), o = R(a, !0), s = z(a, 2), c = I(s);
			q(c, 21, () => V(t).top_ips, (e) => e.key, (e, t) => {
				var n = tS(), r = I(n), i = I(r), a = R(i, !0), o = z(i), s = (e) => {
					var n = eS(), r = R(n, !0);
					B(() => G(r, V(t).country)), W(e, n);
				};
				K(o, (e) => {
					V(t).country && e(s);
				}), M(r);
				var c = z(r), l = R(c, !0), u = z(c), d = I(u), f = R(d, !0);
				M(u), M(n), B((e, n, r) => {
					G(a, V(t).key), G(l, e), X(d, "title", n), G(f, r);
				}, [
					() => Q(V(t).count),
					() => Z("block24_title"),
					() => Z("block24")
				]), H("click", i, () => w("ip", V(t).key)), H("click", d, () => te(V(t).key)), W(e, n);
			}), M(c), M(s), M(i);
			var l = z(i, 2), d = I(l), f = R(d, !0), m = z(d, 2), h = I(m);
			q(h, 21, () => V(t).top_rules, (e) => e.key, (e, t) => {
				var n = nS(), r = I(n), i = I(r), a = R(i, !0);
				M(r);
				var o = R(z(r), !0);
				M(n), B((e) => {
					G(a, V(t).key), G(o, e);
				}, [() => Q(V(t).count)]), H("click", i, () => w("rule", V(t).key)), W(e, n);
			}), M(h), M(m);
			var g = z(m, 2), _ = (e) => {
				var n = iS(), r = L(n), i = R(r, !0), a = z(r, 2);
				q(a, 21, () => V(t).top_countries, (e) => e.key, (e, t) => {
					var n = rS();
					let r;
					var i = I(n), a = R(z(i), !0);
					M(n), B((e) => {
						r = J(n, 1, "pill svelte-1dmgykc", null, r, { on: V(p).country === V(t).key }), G(i, `${V(t).key ?? ""} `), G(a, e);
					}, [() => Q(V(t).count)]), H("click", n, () => {
						V(p).region = "", V(p).city = "", w("country", V(t).key);
					}), W(e, n);
				}), M(a), B((e) => G(i, e), [() => Z("top_countries")]), W(e, n);
			};
			K(g, (e) => {
				V(t).top_countries.length && e(_);
			});
			var v = z(g, 2), y = (e) => {
				var n = iS(), r = L(n), i = R(r, !0), a = z(r, 2);
				q(a, 21, () => V(t).top_regions, (e) => e.key, (e, t) => {
					var n = rS();
					let r;
					var i = I(n), a = R(z(i), !0);
					M(n), B((e, o) => {
						r = J(n, 1, "pill svelte-1dmgykc", null, r, { on: V(p).region === V(t).key }), X(n, "title", V(t).key), G(i, `${e ?? ""} `), G(a, o);
					}, [() => T(V(t).key, 1), () => Q(V(t).count)]), H("click", n, () => E("region", V(t).key)), W(e, n);
				}), M(a), B((e) => G(i, e), [() => Z("top_regions")]), W(e, n);
			};
			K(v, (e) => {
				V(t).top_regions?.length && e(y);
			});
			var b = z(v, 2), x = (e) => {
				var n = iS(), r = L(n), i = R(r, !0), a = z(r, 2);
				q(a, 21, () => V(t).top_cities, (e) => e.key, (e, t) => {
					var n = rS();
					let r;
					var i = I(n), a = R(z(i), !0);
					M(n), B((e, o, s) => {
						r = J(n, 1, "pill svelte-1dmgykc", null, r, { on: V(p).city === V(t).key }), X(n, "title", e), G(i, `${o ?? ""} `), G(a, s);
					}, [
						() => V(t).key.split(":").reverse().join(", "),
						() => T(V(t).key, V(t).key.split(":").length > 2 ? 2 : 1),
						() => Q(V(t).count)
					]), H("click", n, () => E("city", V(t).key)), W(e, n);
				}), M(a), B((e) => G(i, e), [() => Z("top_cities")]), W(e, n);
			};
			K(b, (e) => {
				V(t).top_cities?.length && e(x);
			});
			var C = z(b, 2), ee = R(C, !0), D = z(C, 2);
			q(D, 21, () => V(t).pages, (e) => e.key, (e, t) => {
				var n = rS();
				let r;
				var i = I(n), a = R(z(i), !0);
				M(n), B((e, o) => {
					r = J(n, 1, "pill svelte-1dmgykc", null, r, { on: V(p).page === V(t).key }), G(i, `${e ?? ""} `), G(a, o);
				}, [() => u(V(t).key), () => Q(V(t).count)]), H("click", n, () => w("page", V(t).key)), W(e, n);
			}), M(D), M(l), M(r);
			var O = z(r, 2), ne = (e) => {
				var n = oS(), r = I(n), i = R(r, !0), a = z(r, 2), o = I(a);
				q(o, 21, () => V(t).top_agents, (e) => e.key, (e, t) => {
					var n = aS(), r = I(n), i = I(r), a = R(i, !0);
					M(r);
					var o = z(r), s = R(o, !0), c = R(z(o), !0);
					M(n), B((e, n) => {
						X(i, "title", V(t).key), G(a, e), X(o, "title", V(t).key), G(s, V(t).key), G(c, n);
					}, [() => f_(V(t).key) || Z("none_sent"), () => Q(V(t).count)]), H("click", i, () => {
						V(p).text = V(t).key, S();
					}), W(e, n);
				}), M(o), M(a), M(n), B((e) => G(i, e), [() => Z("top_browsers")]), W(e, n);
			};
			K(O, (e) => {
				V(t).top_agents.length && e(ne);
			}), B((e, t, n) => {
				G(o, e), G(f, t), G(ee, n);
			}, [
				() => Z("top_addresses"),
				() => Z("f_rule"),
				() => Z("f_page")
			]), W(e, n);
		};
		K(f, (e) => {
			V(t).total && e(m);
		}), M(r);
		var _ = z(r, 2), b = I(_), x = I(b), D = R(x, !0), ie = z(x, 2), ae = R(ie, !0);
		M(b);
		var oe = z(b, 2), se = (e) => {
			var t = cS(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("logs_empty")]), W(e, t);
		}, k = (e) => {
			var t = pS(), n = L(t), r = I(n), i = I(r), a = I(i), o = I(a), s = R(o, !0), c = z(o), l = R(c, !0), u = z(c), d = R(u, !0), f = z(u), p = R(f, !0), m = z(f), h = R(m, !0), _ = R(z(m), !0);
			M(a), M(i);
			var b = z(i);
			q(b, 23, () => V(g), (e, t) => e.ts + ":" + e.seq + ":" + t, (e, t) => {
				let n = /* @__PURE__ */ N(() => d_[V(t).action] ?? {
					key: V(t).action,
					tone: "idle"
				});
				var r = dS(), i = I(r), a = R(i, !0), o = z(i), s = I(o), c = R(s, !0), l = z(s), u = (e) => {
					var n = eS(), r = R(n, !0);
					B((e) => {
						X(n, "title", e), G(r, V(t).country);
					}, [() => ee(V(t))]), W(e, n);
				};
				K(l, (e) => {
					V(t).country && e(u);
				});
				var d = z(l), f = (e) => {
					var n = lS(), r = R(n, !0);
					B((e) => G(r, e), [() => ee(V(t))]), W(e, n);
				};
				K(d, (e) => {
					(V(t).city || V(t).region) && e(f);
				}), M(o);
				var p = z(o), m = I(p), h = R(m, !0), g = z(m), _ = (e) => {
					var t = uS(), n = R(t, !0);
					B((e, r) => {
						X(t, "title", e), G(n, r);
					}, [() => Z("not_enforced_title"), () => Z("not_enforced")]), W(e, t);
				};
				K(g, (e) => {
					V(t).monitor && e(_);
				}), M(p);
				var v = z(p), y = R(v, !0), b = z(v), x = R(b), S = z(b), C = R(S, !0);
				M(r), B((e, r, i, s) => {
					G(a, e), X(o, "title", r), G(c, V(t).ip), J(m, 1, `ks-badge ${V(n).tone ?? ""}`, "svelte-1dmgykc"), G(h, i), G(y, V(t).rule), X(b, "title", `${V(t).method ?? ""} ${V(t).path ?? ""}${V(t).query ? "?" + V(t).query : ""}`), G(x, `${V(t).method ?? ""} ${V(t).path ?? ""}${V(t).query ? "?" + V(t).query : ""}`), X(S, "title", V(t).user_agent), G(C, s);
				}, [
					() => ne(V(t).ts),
					() => V(t).forwarded ? Z("forwarded_title", { chain: V(t).forwarded }) : "",
					() => Z(V(n).key),
					() => f_(V(t).user_agent) || Z("none_sent")
				]), H("click", s, () => w("ip", V(t).ip)), W(e, r);
			}), M(b), M(r), M(n);
			var x = z(n, 2), S = (e) => {
				var t = fS(), n = I(t), r = R(n, !0);
				M(t), B((e) => {
					n.disabled = V(v), G(r, e);
				}, [() => Z("load_older")]), H("click", n, C), W(e, t);
			};
			K(x, (e) => {
				V(y) && e(S);
			}), B((e, t, n, r, i, a) => {
				G(s, e), G(l, t), G(d, n), G(p, r), G(h, i), G(_, a);
			}, [
				() => Z("col_time"),
				() => Z("col_address"),
				() => Z("col_outcome"),
				() => Z("col_why"),
				() => Z("col_request"),
				() => Z("col_browser")
			]), W(e, t);
		};
		K(oe, (e) => {
			V(g).length ? e(k, -1) : e(se);
		}), M(_), B((e, t, n, r, i, a, s) => {
			G(o, e), G(c, `${t ?? ""} `), G(l, n), X(d, "aria-label", r), X(d, "title", i), G(D, a), ie.disabled = !V(g).length, G(ae, s);
		}, [
			() => Z("logs_found", { count: Q(V(t).total) }),
			() => Z("filter_stopped"),
			() => Z("out_allowed"),
			() => Z("logs_timeline"),
			() => Z("logs_since", { time: ne(V(t).timeline_from_ms) }),
			() => Z("logs_events"),
			() => Z("export_csv")
		]), H("click", ie, O), W(e, n);
	};
	K(ai, (e) => {
		V(h) && e(oi);
	}), B((e, t, n, i, o, s, c, l, u, d, f, p, h, g) => {
		G(A, `${e ?? ""} `), he.disabled = !V(a) || r().busy, G(ge, t), G(rt, n), G(st, i), G(dt, o), G(_t, s), X(en, "placeholder", c), G(rn, l), G(cn, u), G(dn, d), G(mn, f), G(_n, p), er !== (er = V(m)) && (hn.value = (hn.__value = er) ?? "", mm(hn, er)), nr.disabled = V(v), G(rr, h), G(ar, g);
	}, [
		() => Z("logs_title"),
		() => r().busy ? Z("ai_busy") : "Ai Log Analysis",
		() => Z("f_range"),
		() => Z("f_outcome"),
		() => Z("f_address"),
		() => Z("f_text"),
		() => Z("f_text_ph"),
		() => Z("f_country"),
		() => Z("f_page"),
		() => Z("out_all"),
		() => Z("f_attack"),
		() => Z("out_all"),
		() => V(v) ? Z("searching") : Z("search"),
		() => Z("clear")
	]), H("click", he, async function() {
		r(r().busy = !0, !0), r(r().error = "", !0), r(r().report = null, !0);
		try {
			r(r().report = await g5(s.find((e) => e.id === V(f)).secs), !0);
		} catch (e) {
			r(r().error = e.message, !0);
		} finally {
			r(r().busy = !1, !0);
		}
	}), rf("submit", et, (e) => {
		e.preventDefault(), S();
	}), H("change", it, () => S()), gm(it, () => V(f), (e) => F(f, e)), H("change", ct, () => S()), gm(ct, () => V(p).action, (e) => V(p).action = e), lh(ft, () => V(p).ip, (e) => V(p).ip = e), lh(en, () => V(p).text, (e) => V(p).text = e), lh(an, () => V(p).country, (e) => V(p).country = e), H("change", ln, () => S()), gm(ln, () => V(p).page, (e) => V(p).page = e), H("change", hn, (e) => {
		V(p).rule = e.currentTarget.value, S();
	}), H("click", ir, function() {
		F(p, {
			ip: "",
			action: "!notfound",
			rule: "",
			country: "",
			region: "",
			city: "",
			page: "",
			text: ""
		}, !0), S();
	}), W(e, ae), gt();
}
af(["click", "change"]);
// src/Staff.svelte
var _S = /* @__PURE__ */ U("<option> </option>"), eC = /* @__PURE__ */ U("<div class=\"ks-note warn svelte-mb0asx\"> </div>"), tC = /* @__PURE__ */ U("<p class=\"ks-sub\"> <!></p>"), nC = /* @__PURE__ */ U("<div class=\"ks-note error svelte-mb0asx\" style=\"margin:14px 0\" role=\"alert\"> </div>"), rC = /* @__PURE__ */ U("<span class=\"ks-sub\"> </span>"), iC = /* @__PURE__ */ U("<p class=\"ks-sub svelte-mb0asx\"> </p><pre class=\"preview svelte-mb0asx\"> </pre>", 1), aC = /* @__PURE__ */ U("<div class=\"ks-note svelte-mb0asx\" style=\"margin:14px 0\" role=\"status\"> </div>"), oC = /* @__PURE__ */ U("<p class=\"ks-note warn svelte-mb0asx\"> </p>"), sC = /* @__PURE__ */ U("<a target=\"_blank\" rel=\"noopener\"> </a>"), cC = /* @__PURE__ */ U("<div class=\"setting svelte-mb0asx\"><div class=\"what svelte-mb0asx\"><b> </b><span> </span></div> <div><p class=\"svelte-mb0asx\"> <!></p> <!> <!></div></div>"), lC = /* @__PURE__ */ U("<div class=\"ks-card signin svelte-mb0asx\"><div class=\"ks-card-head\"><h2> </h2></div> <p class=\"ks-sub\"> </p> <!></div>"), uC = /* @__PURE__ */ U("<p class=\"ks-note svelte-mb0asx\"> </p>"), dC = /* @__PURE__ */ U("<p> </p>"), fC = /* @__PURE__ */ U("<div class=\"setting svelte-mb0asx\"><div class=\"what svelte-mb0asx\"><label class=\"ks-switch\"><input type=\"checkbox\" class=\"svelte-mb0asx\"/><span class=\"track svelte-mb0asx\"></span><b class=\"svelte-mb0asx\"> </b></label></div> <div><p class=\"svelte-mb0asx\"> </p> <!></div></div>"), pC = /* @__PURE__ */ U("<p class=\"ks-note error svelte-mb0asx\" role=\"alert\"> </p>"), mC = /* @__PURE__ */ U("<div class=\"ks-card staffalerts svelte-mb0asx\"><div class=\"ks-card-head\"><h2> </h2></div> <p class=\"ks-sub\"> </p> <!> <!> <!> <p class=\"ks-sub\"> </p></div>"), hC = /* @__PURE__ */ U("<p class=\"ks-sub\"> </p>"), gC = /* @__PURE__ */ U("<div class=\"ks-empty\"> </div>"), _C = /* @__PURE__ */ U("<div class=\"ks-sub small svelte-mb0asx\"> </div>"), ew = /* @__PURE__ */ U("<tr><td class=\"ks-mono\"> </td><td> </td><td> </td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td><span> </span><!></td><td class=\"nowrap svelte-mb0asx\"> </td></tr>"), tw = /* @__PURE__ */ U("<div class=\"scroll svelte-mb0asx\"><table class=\"ks-table\"><thead><tr><th> </th><th> </th><th> <!></th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th> </th><th> </th></tr></thead><tbody></tbody></table></div> <!>", 1), nw = /* @__PURE__ */ U("<span class=\"pill svelte-mb0asx\"> <b> </b></span>"), rw = /* @__PURE__ */ U("<h3 class=\"sep svelte-mb0asx\"> </h3> <div class=\"pills svelte-mb0asx\"></div>", 1), iw = /* @__PURE__ */ U("<div class=\"tiles svelte-mb0asx\"><div class=\"ks-card tile svelte-mb0asx\"><h3 class=\"svelte-mb0asx\"> </h3><div class=\"v svelte-mb0asx\"> </div></div> <div class=\"ks-card tile svelte-mb0asx\"><h3 class=\"svelte-mb0asx\"> </h3><div class=\"v svelte-mb0asx\"> </div></div> <div class=\"ks-card tile svelte-mb0asx\"><h3 class=\"svelte-mb0asx\"> </h3><div class=\"v svelte-mb0asx\"> </div><p class=\"ks-sub\"> </p></div> <div class=\"ks-card tile svelte-mb0asx\"><h3 class=\"svelte-mb0asx\"> </h3><div class=\"v svelte-mb0asx\"> </div><p class=\"ks-sub\"> </p></div></div> <div class=\"ks-card clients svelte-mb0asx\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!> <!> <!> <!></div>", 1), aw = /* @__PURE__ */ U("<tr><td> </td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td> </td><td class=\"nowrap svelte-mb0asx\"> </td></tr>"), ow = /* @__PURE__ */ U("<div class=\"scroll svelte-mb0asx\"><table class=\"ks-table\"><thead><tr><th> </th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th> </th></tr></thead><tbody></tbody></table></div>"), sw = /* @__PURE__ */ U("<div class=\"ks-card jobs svelte-mb0asx\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!></div>"), cw = /* @__PURE__ */ U("<div class=\"ks-note svelte-mb0asx\"> </div>"), lw = /* @__PURE__ */ U("<span class=\"ks-badge ok\"> </span>"), uw = /* @__PURE__ */ U("<tr><td class=\"ks-mono\"> </td><td> </td><td><!></td></tr>"), dw = /* @__PURE__ */ U("<h3 class=\"sep svelte-mb0asx\"> </h3> <div class=\"scroll svelte-mb0asx\"><table class=\"ks-table fixed svelte-mb0asx\"><colgroup><col style=\"width:30%\"/><col style=\"width:43%\"/><col style=\"width:27%\"/></colgroup><tbody></tbody></table></div>", 1), fw = /* @__PURE__ */ U("<!> <!> <!> <!> <div class=\"ks-card programs svelte-mb0asx\"><div class=\"ks-card-head\"><h2> </h2> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span> </label></div> <p class=\"ks-sub\"> </p> <!> <!> <!></div>", 1), pw = /* @__PURE__ */ U("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <span class=\"ks-inline\"><select class=\"ks-select range svelte-mb0asx\"></select> <button type=\"button\" class=\"ks-btn\"> </button></span></div> <p class=\"ks-sub\"> </p> <!> <!> <!></div> <!> <div class=\"ks-card staffai svelte-mb0asx\"><div class=\"ks-card-head\"><h2> </h2> <span class=\"aibar svelte-mb0asx\"><!> <button type=\"button\" class=\"ks-btn primary aibtn\"> </button></span></div> <p class=\"svelte-mb0asx\"> </p> <p class=\"ks-sub svelte-mb0asx\"><b> </b> </p> <p class=\"ks-sub svelte-mb0asx\"><b> </b> </p> <p class=\"more svelte-mb0asx\"><button type=\"button\" class=\"ks-btn small svelte-mb0asx\"> </button></p> <!></div> <!> <!> <!> <!>", 1);
function mw(e, t) {
	ht(t, !0);
	let n = rg(t, "ai", 15), r = [
		{
			secs: 3600,
			label: Z("range_1h")
		},
		{
			secs: 86400,
			label: Z("range_24h")
		},
		{
			secs: 604800,
			label: Z("range_7d")
		}
	], i = [
		"services",
		"imports",
		"notices",
		"circulation",
		"patrons",
		"system",
		"other"
	], a = {
		staff: "st_via_staff",
		catalog: "st_via_catalog",
		unknown: "st_via_unknown"
	}, o = {
		none: {
			key: "st_none",
			tone: "ok"
		},
		trusted: {
			key: "st_trusted",
			tone: "ok"
		},
		under: {
			key: "st_under",
			tone: "ok"
		},
		near: {
			key: "st_near",
			tone: "check"
		},
		over: {
			key: "st_over",
			tone: "stop"
		}
	}, s = /* @__PURE__ */ P(86400), c = /* @__PURE__ */ P(null), l = /* @__PURE__ */ P(""), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P(!1);
	async function f() {
		F(u, !0), F(l, "");
		try {
			F(c, await pg("/staff-activity?secs=" + V(s)), !0);
		} catch (e) {
			F(l, e.message, !0);
		} finally {
			F(u, !1);
		}
	}
	f();
	let p = /* @__PURE__ */ N(() => V(c)?.koha), m = /* @__PURE__ */ N(() => V(p) ? [
		{
			id: "two",
			title: Z("si_2fa"),
			pref: V(p).two_factor === "absent" ? "" : "TwoFactorAuthentication",
			state: Z(`si_2fa_${V(p).two_factor}`),
			tone: {
				enforced: "ok",
				enabled: "ok",
				disabled: "check",
				absent: "idle"
			}[V(p).two_factor],
			text: Z(`si_2fa_${V(p).two_factor}_text`),
			more: V(p).staff_accounts != null && ["enabled", "enforced"].includes(V(p).two_factor) ? Z("si_2fa_count", {
				count: Q(V(p).staff_two_factor),
				total: Q(V(p).staff_accounts)
			}) : "",
			warn: V(p).two_factor !== "absent" && !V(p).two_factor_key ? Z("si_2fa_key") : ""
		},
		{
			id: "lock",
			title: Z("si_lock"),
			pref: "FailedLoginAttempts",
			state: V(p).lock_after ? Z("si_lock_on", { count: Q(V(p).lock_after) }) : Z("si_off"),
			tone: V(p).lock_after ? "ok" : "check",
			text: Z(V(p).lock_after ? "si_lock_on_text" : "si_lock_off_text")
		},
		{
			id: "log",
			title: Z("si_log"),
			pref: "AuthFailureLog",
			state: Z(V(p).failure_log ? "si_on" : "si_off"),
			tone: V(p).failure_log ? "ok" : "check",
			text: Z(V(p).failure_log ? "si_log_on_text" : "si_log_off_text")
		},
		{
			id: "version",
			title: Z("si_version"),
			state: V(p).version || Z("st_via_unknown"),
			tone: "idle",
			text: Z("si_version_text")
		},
		{
			id: "reach",
			title: Z("si_reach"),
			state: Z("st_via_unknown"),
			tone: "idle",
			text: Z("si_reach_text")
		}
	] : []), h = /* @__PURE__ */ P(!1), g = /* @__PURE__ */ P(""), _ = /* @__PURE__ */ P(!1);
	pg("/ai").then((e) => F(h, !!e.key_set)).catch(() => {});
	let v = [
		"logins",
		"addresses",
		"burst"
	], y = /* @__PURE__ */ P(!1), b = /* @__PURE__ */ P("");
	async function x(e, t) {
		F(y, !0), F(b, "");
		try {
			V(c).alerts = await mg("/staff-alerts", {
				kind: e,
				on: t.checked
			});
		} catch (n) {
			F(b, n.message, !0), t.checked = !!V(c).alerts.on[e];
		} finally {
			F(y, !1);
		}
	}
	let S = (e) => (/* @__PURE__ */ new Date(e * 1e3)).toLocaleString(sg, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit"
	}), C = (e) => l_(Math.max(0, V(c).now - e)), w = (e) => e.running > 0 || e.runs > 0, T = /* @__PURE__ */ N(() => (V(c)?.programs ?? []).filter((e) => !V(d) || w(e))), E = (e) => {
		let t = "sp_" + e.name.replace(/\.p[lm]$/, "").replace(/-/g, "_").toLowerCase();
		return e.group !== "other" && cg(t) ? Z(t) : Z("st_other_text");
	}, ee = (e) => {
		let t = e.replace(/_/g, " ");
		return t.charAt(0).toUpperCase() + t.slice(1);
	}, D = /* @__PURE__ */ N(() => (V(c)?.clients ?? []).some((e) => e.via === "catalog" && ["near", "over"].includes(e.standing)));
	var te = pw(), O = L(te), ne = I(O), re = I(ne), ie = I(re), ae = z(ie);
	{
		let e = /* @__PURE__ */ N(() => Z("st_help"));
		u1(ae, { get text() {
			return V(e);
		} });
	}
	M(re);
	var oe = z(re, 2), se = I(oe);
	q(se, 21, () => r, (e) => e.secs, (e, t) => {
		var n = _S(), r = R(n, !0), i = {};
		B(() => {
			G(r, V(t).label), i !== (i = V(t).secs) && (n.value = (n.__value = i) ?? "");
		}), W(e, n);
	}), M(se), hm(se);
	var k = z(se, 2), ce = R(k, !0);
	M(oe), M(ne);
	var le = z(ne, 2), A = R(le, !0), ue = z(le, 2), j = (e) => {
		var t = eC(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("st_log_missing")]), W(e, t);
	}, de = (e) => {
		var t = eC(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("st_log_unreadable")]), W(e, t);
	};
	K(ue, (e) => {
		V(c)?.log.state === "missing" ? e(j) : V(c)?.log.state === "unreadable" && e(de, 1);
	});
	var fe = z(ue, 2), pe = (e) => {
		var t = eC(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("st_no_addresses")]), W(e, t);
	};
	K(fe, (e) => {
		V(c)?.log.no_addresses && e(pe);
	});
	var me = z(fe, 2), he = (e) => {
		var t = tC(), n = I(t, !0), r = z(n), i = (e) => {
			var t = gf();
			B((e) => G(t, `. ${e ?? ""}`), [() => Z("st_log_capped")]), W(e, t);
		};
		K(r, (e) => {
			V(c).log.capped && e(i);
		}), M(t), B((e) => G(n, e), [() => Z("st_since", { time: S(V(c).log.from) })]), W(e, t);
	};
	K(me, (e) => {
		V(c)?.log.from && e(he);
	}), M(O);
	var ge = z(O, 2), _e = (e) => {
		var t = nC(), n = R(t, !0);
		B(() => G(n, V(l))), W(e, t);
	};
	K(ge, (e) => {
		V(l) && e(_e);
	});
	var et = z(ge, 2), tt = I(et), nt = I(tt), rt = R(nt, !0), it = z(nt, 2), at = I(it), ot = (e) => {
		var t = rC(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("ai_need_key")]), W(e, t);
	};
	K(at, (e) => {
		V(h) || e(ot);
	});
	var st = z(at, 2), ct = R(st, !0);
	M(it), M(tt);
	var lt = z(tt, 2), ut = R(lt, !0), dt = z(lt, 2), ft = I(dt), pt = R(ft, !0), mt = z(ft);
	M(dt);
	var _t = z(dt, 2), en = I(_t), tn = R(en, !0), nn = z(en);
	M(_t);
	var rn = z(_t, 2), an = I(rn), on = R(an, !0);
	M(rn);
	var sn = z(rn, 2), cn = (e) => {
		var t = iC(), n = L(t), r = R(n, !0), i = R(z(n), !0);
		B((e) => {
			G(r, e), G(i, V(g));
		}, [() => Z("sr_preview_note")]), W(e, t);
	};
	K(sn, (e) => {
		V(g) && e(cn);
	}), M(et);
	var ln = z(et, 2), un = (e) => {
		var t = aC(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("ai_wait")]), W(e, t);
	};
	K(ln, (e) => {
		n().busy && e(un);
	});
	var dn = z(ln, 2), fn = (e) => {
		var t = nC(), r = R(t, !0);
		B(() => G(r, n().error)), W(e, t);
	};
	K(dn, (e) => {
		n().error && e(fn);
	});
	var pn = z(dn, 2), mn = (e) => {
		var t = _f();
		op(L(t), () => n().report, (e) => {
			a9(e, {
				staff: !0,
				get report() {
					return n().report;
				},
				close: () => n(n().report = null, !0)
			});
		}), W(e, t);
	};
	K(pn, (e) => {
		n().report && e(mn);
	});
	var hn = z(pn, 2), gn = (e) => {
		var t = fw(), n = L(t), r = (e) => {
			var t = lC(), n = I(t), r = R(I(n), !0);
			M(n);
			var i = z(n, 2), a = R(i, !0);
			q(z(i, 2), 17, () => V(m), (e) => e.id, (e, t) => {
				var n = cC(), r = I(n), i = I(r), a = R(i, !0), o = z(i), s = R(o, !0);
				M(r);
				var c = z(r, 2), l = I(c), u = I(l, !0), d = z(u), f = (e) => {
					var n = gf();
					B(() => G(n, ` ${V(t).more ?? ""}`)), W(e, n);
				};
				K(d, (e) => {
					V(t).more && e(f);
				}), M(l);
				var p = z(l, 2), m = (e) => {
					var n = oC(), r = R(n, !0);
					B(() => G(r, V(t).warn)), W(e, n);
				};
				K(p, (e) => {
					V(t).warn && e(m);
				});
				var h = z(p, 2), g = (e) => {
					var n = sC(), r = R(n);
					B((e, i) => {
						X(n, "href", e), G(r, `${i ?? ""}: ${V(t).pref ?? ""}`);
					}, [() => r_(V(t).pref), () => Z("si_open")]), W(e, n);
				};
				K(h, (e) => {
					V(t).pref && e(g);
				}), M(c), M(n), B(() => {
					X(n, "data-setting", V(t).id), G(a, V(t).title), J(o, 1, `ks-badge ${V(t).tone ?? ""}`, "svelte-mb0asx"), G(s, V(t).state), G(u, V(t).text);
				}), W(e, n);
			}), M(t), B((e, t) => {
				G(r, e), G(a, t);
			}, [() => Z("si_title"), () => Z("si_sub")]), W(e, t);
		};
		K(n, (e) => {
			V(p) && e(r);
		});
		var s = z(n, 2), l = (e) => {
			var t = mC(), n = I(t), r = R(I(n), !0);
			M(n);
			var i = z(n, 2), a = R(i, !0), o = z(i, 2), s = (e) => {
				var t = uC(), n = R(t, !0);
				B((e) => G(n, e), [() => Z("sn_no_mail")]), W(e, t);
			};
			K(o, (e) => {
				V(c).alerts.mail || e(s);
			});
			var l = z(o, 2);
			q(l, 16, () => v, (e) => e, (e, t) => {
				let n = /* @__PURE__ */ N(() => V(c).alerts.ready[t]), r = /* @__PURE__ */ N(() => !!V(c).alerts.on[t]);
				var i = fC(), a = I(i), o = I(a), s = I(o);
				Y(s);
				var l = R(z(s, 2), !0);
				M(o), M(a);
				var u = z(a, 2), d = I(u), f = R(d, !0), p = z(d, 2), m = (e) => {
					var t = dC(), i = R(t, !0);
					B((e) => {
						J(t, 1, `ks-note ${V(r) ? "warn" : ""}`, "svelte-mb0asx"), G(i, e);
					}, [() => Z(`sn_${V(n)}`)]), W(e, t);
				};
				K(p, (e) => {
					V(n) && e(m);
				}), M(u), M(i), B((e, a) => {
					X(i, "data-alert", t), ah(s, V(r)), s.disabled = V(y) || !V(r) && (!V(c).alerts.mail || !!V(n)), G(l, e), G(f, a);
				}, [() => Z(`sn_${t}`), () => Z(`sn_${t}_text`)]), H("change", s, (e) => x(t, e.currentTarget)), W(e, i);
			});
			var u = z(l, 2), d = (e) => {
				var t = pC(), n = R(t, !0);
				B(() => G(n, V(b))), W(e, t);
			};
			K(u, (e) => {
				V(b) && e(d);
			});
			var f = R(z(u, 2), !0);
			M(t), B((e, t, n) => {
				G(r, e), G(a, t), G(f, n);
			}, [
				() => Z("sn_title"),
				() => Z("sn_sub"),
				() => Z("al_note")
			]), W(e, t);
		};
		K(s, (e) => {
			V(c).alerts && e(l);
		});
		var u = z(s, 2), f = (e) => {
			var t = iw(), n = L(t), r = I(n), i = I(r), s = R(i, !0), l = R(z(i), !0);
			M(r);
			var u = z(r, 2), d = I(u), f = R(d, !0), p = R(z(d), !0);
			M(u);
			var m = z(u, 2), h = I(m), g = R(h, !0), _ = z(h), v = R(_, !0), y = R(z(_), !0);
			M(m);
			var b = z(m, 2), x = I(b), S = R(x, !0), w = z(x), T = R(w, !0), E = R(z(w), !0);
			M(b), M(n);
			var ee = z(n, 2), te = I(ee), O = I(te), ne = I(O), re = z(ne);
			{
				let e = /* @__PURE__ */ N(() => Z("st_clients_help"));
				u1(re, { get text() {
					return V(e);
				} });
			}
			M(O), M(te);
			var ie = z(te, 2), ae = (e) => {
				var t = hC(), n = R(t, !0);
				B((e) => G(n, e), [() => Z("st_limits", {
					api: Q(V(c).limits.api),
					all: Q(V(c).limits.all)
				})]), W(e, t);
			};
			K(ie, (e) => {
				V(c).limits.api && V(c).limits.all && e(ae);
			});
			var oe = z(ie, 2), se = (e) => {
				var t = eC(), n = R(t, !0);
				B((e) => G(n, e), [() => Z("st_warn")]), W(e, t);
			};
			K(oe, (e) => {
				V(D) && e(se);
			});
			var k = z(oe, 2), ce = (e) => {
				var t = gC(), n = R(t, !0);
				B((e) => G(n, e), [() => Z("st_no_clients")]), W(e, t);
			}, le = (e) => {
				var t = tw(), n = L(t), r = I(n), i = I(r), s = I(i), l = I(s), u = R(l, !0), d = z(l), f = R(d, !0), p = z(d), m = I(p), h = z(m);
				{
					let e = /* @__PURE__ */ N(() => Z("st_via_unknown_help"));
					u1(h, { get text() {
						return V(e);
					} });
				}
				M(p);
				var g = z(p), _ = R(g, !0), v = z(g), y = R(v, !0), b = z(v), x = R(b, !0), S = z(b), w = R(S, !0), T = R(z(S), !0);
				M(s), M(i);
				var E = z(i);
				q(E, 21, () => V(c).clients, mp, (e, t) => {
					let n = /* @__PURE__ */ N(() => o[V(t).standing]);
					var r = ew(), i = I(r), s = R(i, !0), c = z(i), l = R(c, !0), u = z(c), d = R(u, !0), f = z(u), p = R(f, !0), m = z(f), h = R(m, !0), g = z(m), _ = R(g, !0), v = z(g), y = I(v), b = R(y, !0), x = z(y), S = (e) => {
						var t = _C(), n = R(t, !0);
						B((e) => G(n, e), [() => Z("st_if_catalog")]), W(e, t);
					};
					K(x, (e) => {
						V(t).via === "unknown" && V(t).standing !== "trusted" && e(S);
					}), M(v);
					var w = R(z(v), !0);
					M(r), B((e, r, i, a, o, c, u) => {
						G(s, V(t).ip), G(l, e), G(d, r), G(p, i), G(h, a), G(_, o), J(y, 1, `ks-badge ${(V(t).via === "unknown" && V(t).standing !== "trusted" ? V(t).standing === "under" ? "idle" : "check" : V(n).tone) ?? ""}`, "svelte-mb0asx"), G(b, c), G(w, u);
					}, [
						() => V(t).program === "browser" ? Z("st_browser") : V(t).program || Z("none_sent"),
						() => Z(a[V(t).via]),
						() => Q(V(t).pages),
						() => Q(V(t).api),
						() => Q(V(t).peak),
						() => Z(V(n).key),
						() => C(V(t).last)
					]), W(e, r);
				}), M(E), M(r), M(n);
				var ee = z(n, 2), D = (e) => {
					var t = hC(), n = R(t, !0);
					B((e) => G(n, e), [() => Z("st_more", {
						shown: Q(V(c).clients.length),
						total: Q(V(c).clients_total)
					})]), W(e, t);
				};
				K(ee, (e) => {
					V(c).clients_total > V(c).clients.length && e(D);
				}), B((e, t, n, r, i, a, o, s) => {
					G(u, e), G(f, t), G(m, `${n ?? ""} `), G(_, r), G(y, i), G(x, a), G(w, o), G(T, s);
				}, [
					() => Z("col_address"),
					() => Z("st_program"),
					() => Z("st_via"),
					() => Z("st_col_pages"),
					() => Z("st_col_api"),
					() => Z("st_col_peak"),
					() => Z("st_col_limit"),
					() => Z("st_last")
				]), W(e, t);
			};
			K(k, (e) => {
				V(c).clients.length ? e(le, -1) : e(ce);
			});
			var A = z(k, 2), ue = (e) => {
				var t = rw(), n = L(t), r = R(n, !0), i = z(n, 2);
				q(i, 21, () => V(c).areas, (e) => e.id, (e, t) => {
					var n = nw(), r = I(n), i = R(z(r), !0);
					M(n), B((e, t) => {
						G(r, `${e ?? ""} `), G(i, t);
					}, [() => Z(`sa_${V(t).id}`), () => Q(V(t).count)]), W(e, n);
				}), M(i), B((e) => G(r, e), [() => Z("st_areas")]), W(e, t);
			};
			K(A, (e) => {
				V(c).areas.length && e(ue);
			}), M(ee), B((e, t, n, r, i, a, o, c, u, d, m) => {
				G(s, e), G(l, t), G(f, n), G(p, r), G(g, i), G(v, a), G(y, o), G(S, c), G(T, u), G(E, d), G(ne, `${m ?? ""} `);
			}, [
				() => Z("st_pages"),
				() => Q(V(c).staff.pages),
				() => Z("st_api"),
				() => Q(V(c).staff.api),
				() => Z("st_peak_staff"),
				() => Q(V(c).staff.pages + V(c).staff.api),
				() => Z("st_peak", { count: Q(V(c).staff.peak) }),
				() => Z("st_catalog"),
				() => Q(V(c).catalog.requests),
				() => Z("st_peak", { count: Q(V(c).catalog.peak) }),
				() => Z("st_clients")
			]), W(e, t);
		};
		K(u, (e) => {
			V(c).log.state === "ok" && e(f);
		});
		var h = z(u, 2), g = (e) => {
			var t = sw(), n = I(t), r = I(n), i = I(r), a = z(i);
			{
				let e = /* @__PURE__ */ N(() => Z("st_jobs_help"));
				u1(a, { get text() {
					return V(e);
				} });
			}
			M(r), M(n);
			var o = z(n, 2), s = (e) => {
				var t = gC(), n = R(t, !0);
				B((e) => G(n, e), [() => Z("st_no_jobs")]), W(e, t);
			}, l = (e) => {
				var t = ow(), n = I(t), r = I(n), i = I(r), a = I(i), o = R(a, !0), s = z(a), l = R(s, !0), u = z(s), d = R(u, !0), f = z(u), p = R(f, !0), m = z(f), h = R(m, !0), g = z(m), _ = R(g, !0), v = R(z(g), !0);
				M(i), M(r);
				var y = z(r);
				q(y, 21, () => V(c).jobs, (e) => e.type, (e, t) => {
					var n = aw(), r = I(n), i = R(r, !0), a = z(r), o = R(a, !0), s = z(a), c = R(s, !0), l = z(s), u = R(l, !0), d = z(l), f = R(d, !0), p = z(d);
					let m;
					var h = R(p, !0), g = R(z(p), !0);
					M(n), B((e, n, r, a, s, l, d) => {
						G(i, e), G(o, n), G(c, r), G(u, a), G(f, s), m = J(p, 1, "r svelte-mb0asx", null, m, { bad: V(t).failed > 0 }), G(h, l), G(g, d);
					}, [
						() => ee(V(t).type),
						() => Q(V(t).jobs),
						() => Q(V(t).records),
						() => Q(V(t).waiting),
						() => Q(V(t).running),
						() => Q(V(t).failed),
						() => C(V(t).last)
					]), W(e, n);
				}), M(y), M(n), M(t), B((e, t, n, r, i, a, s) => {
					G(o, e), G(l, t), G(d, n), G(p, r), G(h, i), G(_, a), G(v, s);
				}, [
					() => Z("st_job"),
					() => Z("st_job_count"),
					() => Z("st_records"),
					() => Z("st_waiting"),
					() => Z("st_running"),
					() => Z("st_failed"),
					() => Z("st_last")
				]), W(e, t);
			};
			K(o, (e) => {
				V(c).jobs.length ? e(l, -1) : e(s);
			}), M(t), B((e) => G(i, `${e ?? ""} `), [() => Z("st_jobs")]), W(e, t);
		};
		K(h, (e) => {
			V(c).jobs && e(g);
		});
		var _ = z(h, 2), S = I(_), w = I(S), te = R(w, !0), O = z(w, 2), ne = I(O);
		Y(ne);
		var re = z(ne, 2, !0);
		M(O), M(S);
		var ie = z(S, 2), ae = R(ie, !0), oe = z(ie, 2), se = (e) => {
			var t = cw(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("st_cron_off")]), W(e, t);
		};
		K(oe, (e) => {
			V(c).cron_log || e(se);
		});
		var k = z(oe, 2), ce = (e) => {
			var t = gC(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("st_none_seen")]), W(e, t);
		};
		K(k, (e) => {
			V(T).length || e(ce);
		}), q(z(k, 2), 16, () => i, (e) => e, (e, t) => {
			let n = /* @__PURE__ */ N(() => V(T).filter((e) => e.group === t));
			var r = _f(), i = L(r), a = (e) => {
				var r = dw(), i = L(r), a = R(i, !0), o = z(i, 2), s = I(o), c = z(I(s));
				q(c, 21, () => V(n), (e) => e.name, (e, t) => {
					var n = uw(), r = I(n), i = R(r, !0), a = z(r), o = R(a, !0), s = z(a), c = I(s), l = (e) => {
						var t = lw(), n = R(t, !0);
						B((e) => G(n, e), [() => Z("st_now")]), W(e, t);
					}, u = (e) => {
						var n = gf();
						B((e) => G(n, e), [() => Z("st_ran", {
							count: Q(V(t).runs),
							ago: C(V(t).last)
						})]), W(e, n);
					}, d = (e) => {
						var t = rC(), n = R(t, !0);
						B((e) => G(n, e), [() => Z("st_unseen")]), W(e, t);
					};
					K(c, (e) => {
						V(t).running ? e(l) : V(t).runs ? e(u, 1) : e(d, -1);
					}), M(s), M(n), B((e) => {
						G(i, V(t).name), G(o, e);
					}, [() => E(V(t))]), W(e, n);
				}), M(c), M(s), M(o), B((e) => G(a, e), [() => Z(`sg_${t}`)]), W(e, r);
			};
			K(i, (e) => {
				V(n).length && e(a);
			}), W(e, r);
		}), M(_), B((e, t, n) => {
			G(te, e), G(re, t), G(ae, n);
		}, [
			() => Z("st_programs"),
			() => Z("st_seen_only"),
			() => Z("st_programs_text")
		]), fh(ne, () => V(d), (e) => F(d, e)), W(e, t);
	};
	K(hn, (e) => {
		V(c) && e(gn);
	}), B((e, t, r, i, a, o, s, c, l, d, f, p) => {
		G(ie, `${e ?? ""} `), X(se, "aria-label", t), k.disabled = V(u), G(ce, r), G(A, i), G(rt, a), st.disabled = !V(h) || n().busy, G(ct, o), G(ut, s), G(pt, c), G(mt, ` ${l ?? ""}`), G(tn, d), G(nn, ` ${f ?? ""}`), an.disabled = V(_), G(on, p);
	}, [
		() => Z("st_title"),
		() => Z("f_range"),
		() => V(u) ? Z("searching") : Z("st_refresh"),
		() => Z("st_intro"),
		() => Z("sr_title"),
		() => n().busy ? Z("ai_busy") : "Ai Staff Log Analysis",
		() => Z("sr_sub"),
		() => Z("sr_sent_title"),
		() => Z("sr_sent"),
		() => Z("sr_not_sent_title"),
		() => Z("sr_not_sent"),
		() => V(_) ? Z("searching") : Z(V(g) ? "sr_preview_hide" : "sr_preview")
	]), H("change", se, () => {
		F(g, ""), f();
	}), gm(se, () => V(s), (e) => F(s, e)), H("click", k, f), H("click", st, async function() {
		n(n().busy = !0, !0), n(n().error = "", !0), n(n().report = null, !0);
		try {
			n(n().report = await g5(V(s), { path: "/staff-ai" }), !0);
		} catch (e) {
			n(n().error = e.message, !0);
		} finally {
			n(n().busy = !1, !0);
		}
	}), H("click", an, async function() {
		if (V(g)) F(g, "");
		else {
			F(_, !0), n(n().error = "", !0);
			try {
				F(g, JSON.stringify((await mg("/staff-ai", {
					secs: V(s),
					preview: 1
				})).preview, null, 1), !0);
			} catch (e) {
				n(n().error = e.message, !0);
			} finally {
				F(_, !1);
			}
		}
	}), W(e, te), gt();
}
af(["change", "click"]);
// src/lib/checks.js
var hw = {
	staff: ["n"],
	staff_blocked: ["ip", "rule"],
	staff_still_blocked: ["ip", "rule"],
	staff_would_block: ["ip", "rule"],
	staff_banned: ["net"],
	watched_known_bad: ["n"],
	watched_probes: ["n"],
	people_known_bad: ["n", "list"],
	people_probes: ["n", "list"]
};
function gw(e) {
	let t = "chk_" + e.code;
	if (!cg(t)) return e.text;
	let n = Object.fromEntries((hw[e.code] ?? []).map((t, n) => [t, e.args?.[n] ?? ""]));
	return n.n === "1" && cg(t + "_one") && (t += "_one"), Z(t, {
		...n,
		tab: Z("tab_setup"),
		button: Z("script_show")
	});
}
var _w = (e) => e.code + "|" + (e.args ?? []).join("|"), eT = /* @__PURE__ */ U("<li><span class=\"mark svelte-q59ikx\" aria-hidden=\"true\"> </span><span> </span></li>"), tT = /* @__PURE__ */ U("<span class=\"ask svelte-q59ikx\"> </span> <button type=\"button\" class=\"ks-btn\"> </button> <button type=\"button\" class=\"ks-btn primary\"> </button>", 1), nT = /* @__PURE__ */ U("<button type=\"button\" class=\"ks-btn small\"> </button>"), rT = /* @__PURE__ */ U("<div tabindex=\"-1\" role=\"region\"><h2 class=\"svelte-q59ikx\"> </h2> <p class=\"svelte-q59ikx\"> </p> <ul class=\"svelte-q59ikx\"></ul> <div class=\"ks-inline\"><!></div></div>");
function iT(e, t) {
	ht(t, !0);
	let n = rg(t, "saving", 3, !1), r = /* @__PURE__ */ P(void 0);
	ig(() => {
		V(r).scrollIntoView({ block: "center" }), V(r).focus({ preventScroll: !0 });
	});
	let i = /* @__PURE__ */ N(() => t.report.checks ?? []), a = /* @__PURE__ */ N(() => V(i).some((e) => e.level === "stop")), o = /* @__PURE__ */ N(() => V(i).some((e) => e.level === "warn")), s = {
		ok: "\u2713",
		warn: "!",
		stop: "\u2715"
	}, c = {
		stop: 0,
		warn: 1,
		ok: 2
	}, l = /* @__PURE__ */ N(() => [...V(i)].sort((e, t) => c[e.level] - c[t.level]));
	var u = rT(), d = I(u), f = R(d, !0), p = z(d, 2), m = R(p, !0), h = z(p, 2);
	q(h, 21, () => V(l), (e) => e.code + (e.args ?? []).join(), (e, t) => {
		var n = eT(), r = I(n), i = R(r, !0), a = R(z(r), !0);
		M(n), B((e) => {
			J(n, 1, cp(V(t).level), "svelte-q59ikx"), G(i, s[V(t).level]), G(a, e);
		}, [() => gw(V(t))]), W(e, n);
	}), M(h);
	var g = z(h, 2), _ = I(g), v = (e) => {
		var r = tT(), i = L(r), a = R(i, !0), o = z(i, 2), s = R(o, !0), c = z(o, 2), l = R(c, !0);
		B((e, t, r) => {
			G(a, e), G(s, t), c.disabled = n(), G(l, r);
		}, [
			() => Z("sc_ask"),
			() => Z("sc_back"),
			() => Z("sc_anyway")
		]), H("click", o, function(...e) {
			t.close?.apply(this, e);
		}), H("click", c, function(...e) {
			t.saveAnyway?.apply(this, e);
		}), W(e, r);
	}, y = (e) => {
		var n = nT(), r = R(n, !0);
		B((e) => G(r, e), [() => Z("sc_back")]), H("click", n, function(...e) {
			t.close?.apply(this, e);
		}), W(e, n);
	};
	K(_, (e) => {
		t.report.ask && !V(a) ? e(v) : e(y, -1);
	}), M(g), M(u), eg(u, (e) => F(r, e), () => V(r)), B((e, t, n) => {
		J(u, 1, `report ${V(a) ? "stop" : V(o) ? "warn" : "ok"}`, "svelte-q59ikx"), X(u, "aria-label", e), G(f, t), G(m, n);
	}, [
		() => Z("sc_title"),
		() => Z("sc_title"),
		() => V(a) ? Z("sc_stop") : V(o) ? Z("sc_warn") : Z("sc_ok")
	]), W(e, u), gt();
}
af(["click"]);
// src/lib/validate.js
var aT = /^[A-Za-z0-9]{2}$/, oT = /^(\d{1,3})(\.\d{1,3}){3}(\/\d{1,2})?$/, sT = /^[0-9A-Fa-f:]+(\/\d{1,3})?$/;
function cT(e) {
	let t = e.trim();
	if (oT.test(t)) {
		let [e, n] = t.split("/");
		return e.split(".").every((e) => Number(e) <= 255) && (n === void 0 || Number(n) <= 32);
	}
	return t.includes(":") && sT.test(t) && (!t.includes("/") || Number(t.split("/")[1]) <= 128);
}
function lT(e, { home: t = [] } = {}) {
	let n = [], r = e?.policy ?? {}, i = (e) => (e ?? []).map((e) => String(e).trim().toUpperCase()), a = i(r.block_countries), o = i(r.check_countries);
	for (let e of [...a, ...o]) aT.test(e) || n.push({
		key: "v_country",
		vars: { value: e }
	});
	let s = a.find((e) => o.includes(e));
	s && n.push({
		key: "v_country_both",
		vars: { value: s }
	});
	let c = (e) => (e ?? []).map((e) => String(e).trim().toLowerCase()), l = c(r.block_regions), u = c(r.check_regions), d = c(r.allow_regions);
	for (let e of [
		...r.block_regions ?? [],
		...r.check_regions ?? [],
		...r.allow_regions ?? []
	]) /^[A-Za-z0-9]{2}:.+/.test(String(e).trim()) || n.push({
		key: "v_region",
		vars: { value: e }
	});
	let f = l.find((e) => d.includes(e) || u.includes(e));
	f && n.push({
		key: "v_region_both",
		vars: { value: f }
	});
	for (let e of i(t)) a.includes(e) && ([...u, ...d].some((t) => t.startsWith(e.toLowerCase() + ":")) || n.push({
		key: "v_home_blocked",
		vars: { value: e }
	}));
	for (let [t, i] of [
		[r.allow_cidrs, "f_allow"],
		[r.deny_cidrs, "f_deny"],
		[e?.client_ip?.trusted_proxies, "f_relays"]
	]) {
		let e = (t ?? []).find((e) => String(e).trim() && !cT(String(e)));
		e && n.push({
			key: "v_address",
			vars: {
				value: e,
				field: i
			}
		});
	}
	let p = e?.alerts ?? {};
	p.enabled && !(p.to ?? []).length && n.push({
		key: "v_email_none",
		vars: {}
	});
	for (let e of p.to ?? []) /^[^\s@,;<>"]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(String(e)) || n.push({
		key: "v_email",
		vars: { value: e }
	});
	let m = [];
	for (let e of r.apps ?? []) {
		let t = String(e?.name ?? "").trim();
		if (!t) {
			n.push({
				key: "v_app_name",
				vars: {}
			});
			continue;
		}
		m.includes(t.toLowerCase()) && n.push({
			key: "v_app_dup",
			vars: { value: t }
		}), m.push(t.toLowerCase());
		let r = (e.cidrs ?? []).find((e) => String(e).trim() && !cT(String(e)));
		if (r) {
			n.push({
				key: "v_address",
				vars: {
					value: r,
					field: t
				}
			});
			continue;
		}
		let i = (e.cidrs ?? []).find((e) => {
			let [t, n] = String(e).trim().split("/");
			return n !== void 0 && Number(n) < (t.includes(":") ? 32 : 16);
		});
		i && n.push({
			key: "v_app_wide",
			vars: {
				value: i,
				field: t
			}
		});
	}
	r.strictness !== void 0 && !(r.strictness >= 1 && r.strictness <= 5) && n.push({
		key: "v_strictness",
		vars: {}
	});
	for (let t of e?.rate_limits ?? []) {
		let r = (e.rules ?? []).filter((e) => e.limit === t.name), i = r.length > 0 && r.every((e) => e.login_attempt && !e.negate);
		(t.per_secs > 0 ? t.requests / t.per_secs * 60 : 0) >= (i ? .1 : 6) ? t.burst >= 3 || n.push({
			key: "v_limit_burst",
			vars: { value: t.name }
		}) : n.push({
			key: "v_limit_slow",
			vars: { value: t.name }
		});
	}
	return n;
}
// src/assets/mascot.svg
var uT = "data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20400%20500'%20role='img'%20aria-labelledby='t'%3e%3ctitle%20id='t'%3eThe%20Koha%20Sentinel,%20a%20sly%20hedgehog%20with%20an%20S%20emblem%20on%20his%20chest%3c/title%3e%3cellipse%20cx='205'%20cy='478'%20rx='92'%20ry='10'%20fill='%2314211f'%20opacity='.12'/%3e%3cpath%20d='M141.4,360.5%20L128.0,402.5%20L125.8,334.0%20L107.1,369.4%20L114.4,301.9%20L91.3,328.7%20L107.7,266.1%20L81.5,282.8%20L106.1,228.6%20L78.4,234.2%20L109.7,191.6%20L82.0,185.7%20L118.3,157.0%20L92.2,140.1%20L131.5,126.9%20L108.4,99.9%20L148.3,103.0%20L129.7,67.4%20L168.0,86.6%20L154.8,44.5%20L189.4,78.7%20L182.4,32.4%20L211.3,79.7%20L210.8,31.8%20L232.5,89.5%20Z'%20fill='%23123a33'/%3e%3cpath%20d='M149.8,343.5%20L136.3,367.2%20L136.1,314.1%20L119.6,330.3%20L127.3,279.0%20L109.0,286.5%20L124.0,241.0%20L105.3,239.2%20L126.5,202.7%20L108.7,191.8%20L134.5,167.0%20L118.9,147.8%20L147.4,136.5%20L135.3,110.5%20L164.4,113.6%20L156.6,82.5%20L184.2,99.8%20L181.2,66.0%20L205.3,96.1%20L207.4,62.2%20L226.1,102.9%20Z'%20fill='%231d6f5c'/%3e%3cpath%20d='M170,268%20C132,258%20104,276%2076,262%20C90,286%2084,300%2066,314%20C104,320%20138,304%20176,292%20Z'%20fill='%23b97514'/%3e%3cpath%20d='M172,262%20C136,246%20112,258%2084,240%20C94,264%2090,280%2072,292%20C110,300%20142,286%20178,284%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M236,300%20C262,304%20282,286%20286,258'%20stroke='%23123a33'%20stroke-width='20'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M222,388%20L228,446'%20stroke='%23123a33'%20stroke-width='20'%20stroke-linecap='round'/%3e%3cpath%20d='M210,452%20C210,438%20228,432%20246,436%20C264,440%20276,452%20274,464%20C254,470%20226,470%20210,464%20Z'%20fill='%23123a33'/%3e%3cpath%20d='M214,440%20C222,432%20240,432%20250,438%20L246,448%20C236,444%20224,444%20214,450%20Z'%20fill='%23b97514'/%3e%3cpath%20d='M186,390%20L180,448'%20stroke='%231d6f5c'%20stroke-width='22'%20stroke-linecap='round'/%3e%3cpath%20d='M160,456%20C160,440%20180,434%20200,438%20C220,442%20234,456%20232,470%20C210,476%20178,476%20160,470%20Z'%20fill='%2314211f'/%3e%3cpath%20d='M164,444%20C174,434%20194,434%20206,440%20L202,452%20C190,448%20176,448%20164,454%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M204,262%20C240,262%20256,296%20252,340%20C250,376%20236,402%20206,404%20C176,406%20160,380%20160,344%20C160,300%20172,262%20204,262%20Z'%20fill='%231d6f5c'/%3e%3cpath%20d='M216,280%20C240,282%20250,308%20246,342%20C244,372%20232,392%20212,394%20C194,394%20186,372%20186,344%20C186,310%20196,280%20216,280%20Z'%20fill='%23f7ecd6'/%3e%3cg%20transform='translate(219,334)%20skewY(-4)'%3e%3cpath%20d='M0,-36%20L24,-27%20C24,2%2015,22%200,31%20C-15,22%20-24,2%20-24,-27%20Z'%20fill='%23e9a23b'%20stroke='%23b97514'%20stroke-width='3.5'%20stroke-linejoin='round'/%3e%3cpath%20d='M10,-15%20C7,-22%20-11,-22%20-11,-12%20C-11,-2%2011,-5%2011,6%20C11,17%20-9,16%20-12,9'%20stroke='%23123a33'%20stroke-width='6.5'%20stroke-linecap='round'%20fill='none'/%3e%3c/g%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%23123a33'%20stroke-width='27'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%231d6f5c'%20stroke-width='21'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%232a8a73'%20stroke-width='5'%20stroke-linecap='round'%20fill='none'%20opacity='.5'%20transform='translate(-6,-2)'/%3e%3ccircle%20cx='162'%20cy='356'%20r='14'%20fill='%23f7ecd6'/%3e%3cpath%20d='M162,254%20C186,276%20236,278%20262,256%20C264,272%20256,286%20242,290%20C218,298%20190,296%20172,288%20C162,282%20158,268%20162,254%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M172,272%20C196,286%20230,286%20252,272'%20stroke='%23b97514'%20stroke-width='3'%20fill='none'%20stroke-linecap='round'%20opacity='.7'/%3e%3cg%20transform='translate(262,92)%20rotate(22)'%3e%3cellipse%20rx='15'%20ry='20'%20fill='%23123a33'/%3e%3c/g%3e%3cpath%20d='M131.8,211.0%20L109.6,225.0%20L121.7,184.8%20L96.0,191.0%20L120.8,156.8%20L94.4,154.6%20L129.1,130.0%20L104.9,119.6%20L145.8,107.2%20L126.2,89.8%20L169.1,90.9%20L156.3,68.3%20L196.5,82.7%20L191.8,57.3%20L225.2,83.7%20L229.1,58.1%20L252.0,93.5%20Z'%20fill='%232a8a73'/%3e%3cg%20transform='translate(160,104)%20rotate(-28)'%3e%3cellipse%20rx='21'%20ry='26'%20fill='%231d6f5c'/%3e%3cellipse%20cx='2'%20cy='4'%20rx='11'%20ry='15'%20fill='%23e7a48f'/%3e%3c/g%3e%3cellipse%20cx='212'%20cy='172'%20rx='90'%20ry='82'%20fill='%231d6f5c'/%3e%3cpath%20d='M214,122%20C236,104%20280,112%20296,150%20C300,162%20302,172%20306,180%20C322,186%20334,196%20332,208%20C330,222%20312,228%20298,232%20C286,252%20262,264%20236,264%20C196,264%20166,236%20164,196%20C162,158%20186,128%20214,122%20Z'%20fill='%23f7ecd6'/%3e%3cpath%20d='M176,226%20C196,256%20258,262%20292,236%20C280,256%20258,266%20236,266%20C208,266%20186,250%20176,226%20Z'%20fill='%23e9d8b8'/%3e%3cellipse%20cx='226'%20cy='170'%20rx='24'%20ry='27'%20fill='%23fff'%20stroke='%2314211f'%20stroke-width='3'/%3e%3ccircle%20cx='236'%20cy='176'%20r='12'%20fill='%2314211f'/%3e%3ccircle%20cx='240'%20cy='171'%20r='3.6'%20fill='%23fff'/%3e%3cellipse%20cx='278'%20cy='168'%20rx='15'%20ry='23'%20fill='%23fff'%20stroke='%2314211f'%20stroke-width='3'/%3e%3ccircle%20cx='284'%20cy='174'%20r='9'%20fill='%2314211f'/%3e%3ccircle%20cx='287'%20cy='170'%20r='2.8'%20fill='%23fff'/%3e%3cpath%20d='M199,168%20C201,138%20251,138%20253,168%20C240,154%20212,154%20199,168%20Z'%20fill='%23f7ecd6'%20stroke='%23f7ecd6'%20stroke-width='5'/%3e%3cpath%20d='M200,168%20C213,154%20240,154%20252,168'%20stroke='%2314211f'%20stroke-width='5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M261,162%20C263,138%20293,136%20295,158%20C286,148%20270,150%20261,162%20Z'%20fill='%23f7ecd6'%20stroke='%23f7ecd6'%20stroke-width='5'/%3e%3cpath%20d='M262,162%20C270,150%20286,148%20294,158'%20stroke='%2314211f'%20stroke-width='4.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M196,148%20C212,138%20236,140%20254,152'%20stroke='%23123a33'%20stroke-width='7.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M264,136%20C276,122%20290,122%20300,132'%20stroke='%23123a33'%20stroke-width='7'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M318,190%20C328,188%20338,196%20336,206%20C334,214%20320,214%20314,206%20C310,200%20312,192%20318,190%20Z'%20fill='%2314211f'/%3e%3cellipse%20cx='324'%20cy='196'%20rx='4'%20ry='2.2'%20fill='%23fff'%20opacity='.6'/%3e%3cpath%20d='M238,238%20C258,246%20284,242%20304,228'%20stroke='%2314211f'%20stroke-width='4.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M236,230%20C232,234%20232,240%20236,246'%20stroke='%2314211f'%20stroke-width='4'%20fill='none'%20stroke-linecap='round'/%3e%3cellipse%20cx='204'%20cy='212'%20rx='12'%20ry='7'%20fill='%23e7a48f'%20opacity='.45'/%3e%3ccircle%20cx='288'%20cy='256'%20r='13'%20fill='%23f7ecd6'/%3e%3cpath%20d='M290,248%20C294,242%20298,238%20304,236'%20stroke='%23f7ecd6'%20stroke-width='8'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M278,262%20C284,268%20294,268%20300,260'%20stroke='%23e9d8b8'%20stroke-width='2.5'%20stroke-linecap='round'%20fill='none'/%3e%3c/svg%3e", dT = /* @__PURE__ */ U("<button type=\"button\" role=\"tab\"> </button>"), fT = /* @__PURE__ */ U("<div class=\"ks-note error\"><b> </b> </div>"), pT = /* @__PURE__ */ U("<div class=\"ks-note warn\"> <button type=\"button\" class=\"ks-btn small primary\"> </button></div>"), mT = /* @__PURE__ */ U("<div class=\"ks-note error\"> <button type=\"button\" class=\"ks-btn small\"> </button></div>"), hT = /* @__PURE__ */ U("<div class=\"ks-empty\"> </div>"), gT = /* @__PURE__ */ U("<span class=\"err svelte-1n46o8q\"> </span>"), _T = /* @__PURE__ */ U("<span class=\"good svelte-1n46o8q\"> </span>"), eE = /* @__PURE__ */ U("<!> <div><div class=\"msg svelte-1n46o8q\" aria-live=\"polite\"><!></div> <button type=\"button\" class=\"ks-btn\"> </button> <button type=\"button\" class=\"ks-btn\"> </button> <button type=\"button\" class=\"ks-btn primary\"> </button></div>", 1), tE = /* @__PURE__ */ U("<header class=\"top svelte-1n46o8q\"><div class=\"brand svelte-1n46o8q\"><img alt=\"\" width=\"44\" height=\"55\"/> <div><h1 class=\"svelte-1n46o8q\">Koha Sentinel</h1> <p class=\"ks-sub\"> </p></div></div> <span> </span></header> <div class=\"tabs svelte-1n46o8q\" role=\"tablist\" tabindex=\"-1\"></div> <!> <div role=\"tabpanel\"><!></div> <!>", 1);
af(["keydown", "click"]);
// src/main.js
var nE = document.getElementById("koha-sentinel");
nE && (nE.replaceChildren(), function(e, t) {
	return function(e, t) {
		return np(e, t);
	}(e, t);
}(function(e, t) {
	ht(t, !0);
	let n = rg(t, "view", 3, "live"), r = rg(t, "version", 3, ""), i = rg(t, "instance", 3, ""), a = rg(t, "guides", 3, "");
	dg(t.api, i());
	let o = [
		{
			id: "live",
			label: Z("tab_live")
		},
		{
			id: "logs",
			label: Z("tab_logs")
		},
		{
			id: "staff",
			label: Z("tab_staff")
		},
		{
			id: "settings",
			label: Z("tab_settings")
		},
		{
			id: "advanced",
			label: Z("tab_advanced")
		},
		{
			id: "setup",
			label: Z("tab_setup")
		}
	], s = /* @__PURE__ */ P(aa(o.some((e) => e.id === n()) ? n() : "live")), c = /* @__PURE__ */ P(null);
	function l(e, t) {
		F(c, {
			ip: e,
			action: t
		}, !0), F(s, "logs"), window.scrollTo(0, 0);
	}
	cs(() => {
		V(s) !== "logs" && F(c, null);
	});
	let u = /* @__PURE__ */ P(aa({
		report: null,
		busy: !1,
		error: ""
	})), d = /* @__PURE__ */ P(aa({
		report: null,
		busy: !1,
		error: ""
	}));
	function f(e) {
		i7(V(h), e), F(_, ""), F(y, ""), F(s, "settings"), window.scrollTo(0, 0);
	}
	function p(e) {
		if (!e) return e;
		e.policy ??= {}, e.client_ip ??= {};
		for (let t of [
			"apps",
			"allow_cidrs",
			"deny_cidrs",
			"block_countries",
			"check_countries",
			"block_regions",
			"check_regions",
			"allow_regions"
		]) e.policy[t] ??= [];
		return e.policy.strictness ??= 3, e.policy.trap = {
			enabled: !0,
			block_secs: 86400,
			...e.policy.trap ?? {}
		}, e.policy.cloud_check = {
			enabled: !0,
			extra_asns: [],
			exempt_asns: [],
			...e.policy.cloud_check ?? {}
		}, e.policy.public_api = {
			enabled: !1,
			...e.policy.public_api ?? {}
		}, e.policy.injection = {
			mode: "watch",
			...e.policy.injection ?? {}
		}, e.policy.known_bad = {
			mode: "off",
			...e.policy.known_bad ?? {}
		}, e.policy.probes = {
			mode: "off",
			...e.policy.probes ?? {}
		}, e.alerts = {
			enabled: !1,
			to: [],
			...e.alerts ?? {}
		}, e.client_ip.trusted_proxies ??= [], e.policy.country_auto_block = {
			enabled: !1,
			requests: 300,
			exempt: [],
			...e.policy.country_auto_block ?? {}
		}, e.policy.not_found_block = {
			enabled: !0,
			after: 3,
			window_secs: 600,
			block_secs: 86400,
			...e.policy.not_found_block ?? {}
		}, e;
	}
	let m = /* @__PURE__ */ P(null), h = /* @__PURE__ */ P(null), g = /* @__PURE__ */ P(""), _ = /* @__PURE__ */ P(""), v = /* @__PURE__ */ P(!1), y = /* @__PURE__ */ P(""), b = /* @__PURE__ */ P(null), x = /* @__PURE__ */ N(() => V(m) !== null && JSON.stringify(V(m)) !== JSON.stringify(V(h)));
	async function S() {
		try {
			let e = await pg("/settings");
			F(m, p(e.settings), !0), F(h, structuredClone(p(e.settings)), !0), F(g, "");
		} catch (e) {
			F(g, e.message, !0);
		}
	}
	let C = 0;
	async function w() {
		try {
			F(b, await pg("/setup"), !0);
		} catch {
			return;
		}
		V(b).updating ? ++C > 8 ? (V(b).updating = 0, C = 0) : setTimeout(w, 2e3) : C = 0;
	}
	let T = /* @__PURE__ */ P(null), E = /* @__PURE__ */ P(!1), ee = /* @__PURE__ */ new Set();
	cs(() => {
		JSON.stringify(V(h)), F(T, null);
	});
	async function D() {
		let e = it(V(h));
		if (e.policy.known_bad.mode !== "off" && V(b)?.status?.live && !V(b).status.live.known_bad?.ready) try {
			await mg("/known-bad");
		} catch {}
		return _g(e);
	}
	async function te() {
		F(E, !0), F(_, ""), F(y, "");
		try {
			F(T, {
				...await D(),
				ask: !1
			}, !0);
		} catch (e) {
			F(_, e.message, !0);
		} finally {
			F(E, !1);
		}
	}
	async function O(e = !1) {
		let t = lT(it(V(h)), { home: V(b)?.status?.live?.country_main ?? [] });
		if (t.length) F(_, t.map((e) => Z(e.key, {
			...e.vars,
			field: e.vars.field ? Z(e.vars.field) : ""
		})).join(" "), !0), F(y, "");
		else {
			F(v, !0), F(_, ""), F(y, "");
			try {
				let t = (e) => (e.checks ?? []).filter((e) => e.level === "warn");
				e && t(V(T) ?? {}).forEach((e) => ee.add(_w(e)));
				let n = await D(), r = (n.checks ?? []).find((e) => e.level === "stop");
				if (r) {
					F(T, n, !0), F(_, gw(r), !0);
					return;
				}
				if (t(n).some((e) => !ee.has(_w(e)))) {
					F(T, {
						...n,
						ask: !0
					}, !0);
					return;
				}
				F(T, null);
				let i = await e_(it(V(h)));
				F(m, p(i.settings), !0), F(h, structuredClone(p(i.settings)), !0), F(y, i.live ? Z("saved_live") : Z("saved_later"), !0), setTimeout(() => F(y, ""), 6e3), w();
			} catch (e) {
				F(_, e.message, !0);
			} finally {
				F(v, !1);
			}
		}
	}
	function ne() {
		F(h, structuredClone(it(V(m))), !0), F(_, "");
	}
	async function re() {
		try {
			let e = await pg("/settings/defaults"), t = V(h)?.server?.mode;
			F(h, structuredClone(p(e.settings)), !0), t && (V(h).server.mode = t), V(m)?.alerts && (V(h).alerts = structuredClone(it(V(m).alerts))), F(_, "");
		} catch (e) {
			F(_, e.message, !0);
			return;
		}
		if (await O(), !(V(_) || V(T))) {
			try {
				await mg("/start-over"), F(y, Z("start_over_done"), !0);
			} catch {
				F(y, Z("start_over_saved_only"), !0);
			}
			setTimeout(() => F(y, ""), 8e3);
		}
	}
	async function ie(e) {
		let t = await pg("/settings"), n = structuredClone(p(t.settings));
		n.client_ip.trusted_proxies = [.../* @__PURE__ */ new Set([...n.client_ip.trusted_proxies ?? [], e])];
		let r = await e_(n);
		F(m, p(r.settings), !0), F(h, structuredClone(p(r.settings)), !0);
	}
	async function ae(e) {
		let t = await pg("/settings"), n = structuredClone(p(t.settings)), r = e + (e.includes(":") ? "/128" : "/32");
		n.policy.deny_cidrs = [.../* @__PURE__ */ new Set([...n.policy.deny_cidrs ?? [], r])];
		let i = await e_(n);
		return F(m, p(i.settings), !0), F(h, structuredClone(p(i.settings)), !0), r;
	}
	async function oe(e, t) {
		let n = await pg("/settings"), r = structuredClone(p(n.settings)), i = e.toUpperCase();
		for (let e of ["block_countries", "check_countries"]) r.policy[e] = (r.policy[e] ?? []).filter((e) => e.toUpperCase() !== i);
		r.policy[t] = [...r.policy[t], i];
		let a = await e_(r);
		F(m, p(a.settings), !0), F(h, structuredClone(p(a.settings)), !0);
	}
	ig(() => {
		S(), w();
	});
	let se = /* @__PURE__ */ N(() => {
		let e = V(b)?.status;
		if (!e) return {
			tone: "idle",
			text: Z("state_checking")
		};
		if (!e.installed_version) return {
			tone: "stop",
			text: Z("state_not_installed")
		};
		if (!e.running) return {
			tone: "stop",
			text: Z("state_not_running")
		};
		if (e.apache_enabled === 0) return {
			tone: "check",
			text: Z("state_not_connected")
		};
		let t = e.live?.mode;
		return t === "enforce" ? {
			tone: "ok",
			text: Z("state_protecting")
		} : t === "monitor" ? {
			tone: "check",
			text: Z("state_watching")
		} : {
			tone: "idle",
			text: Z("state_off")
		};
	});
	var k = tE(), ce = L(k), le = I(ce), A = I(le), ue = z(A, 2), j = R(z(I(ue), 2), !0);
	M(ue), M(le);
	var de = z(le, 2), fe = R(de, !0);
	M(ce);
	var pe = z(ce, 2);
	q(pe, 21, () => o, (e) => e.id, (e, t) => {
		var n = dT();
		let r;
		var i = R(n, !0);
		B(() => {
			X(n, "id", `ks-tab-${V(t).id ?? ""}`), X(n, "aria-selected", V(s) === V(t).id), X(n, "tabindex", V(s) === V(t).id ? 0 : -1), r = J(n, 1, "svelte-1n46o8q", null, r, { active: V(s) === V(t).id }), G(i, V(t).label);
		}), H("click", n, () => F(s, V(t).id, !0)), W(e, n);
	}), M(pe);
	var me = z(pe, 2), he = (e) => {
		var t = fT(), n = I(t), r = R(n, !0), i = z(n);
		M(t), B((e) => {
			G(r, e), G(i, ` ${V(b).status.live.problem ?? ""}`);
		}, [() => Z("sc_problem")]), W(e, t);
	};
	K(me, (e) => {
		V(b)?.status?.live?.problem && e(he);
	});
	var ge = z(me, 2), _e = I(ge), et = (e) => {
		uv(e, {
			get setup() {
				return V(b);
			},
			goSetup: () => F(s, "setup"),
			trustProxy: ie,
			alwaysBlock: ae,
			openLogs: l
		});
	}, tt = (e) => {
		{
			let t = /* @__PURE__ */ N(() => V(h) ? f : null);
			gS(e, {
				setCountry: oe,
				get review() {
					return V(t);
				},
				get start() {
					return V(c);
				},
				back: () => F(s, "live"),
				get ai() {
					return V(u);
				},
				set ai(e) {
					F(u, e, !0);
				}
			});
		}
	}, nt = (e) => {
		mw(e, {
			get ai() {
				return V(d);
			},
			set ai(e) {
				F(d, e, !0);
			}
		});
	}, rt = (e) => {
		h5(e, {
			get version() {
				return r();
			},
			get guides() {
				return a();
			},
			reload: w,
			get setup() {
				return V(b);
			},
			set setup(e) {
				F(b, e, !0);
			}
		});
	}, at = (e) => {
		var t = pT(), n = I(t), r = z(n), i = R(r, !0);
		M(t), B((e, t) => {
			G(n, `${e ?? ""} `), G(i, t);
		}, [() => Z("install_first"), () => Z("open_setup")]), H("click", r, () => F(s, "setup")), W(e, t);
	}, ot = (e) => {
		var t = mT(), n = I(t), r = z(n), i = R(r, !0);
		M(t), B((e) => {
			G(n, `${V(g) ?? ""} `), G(i, e);
		}, [() => Z("try_again")]), H("click", r, S), W(e, t);
	}, st = (e) => {
		var t = hT(), n = R(t, !0);
		B((e) => G(n, e), [() => Z("loading_settings")]), W(e, t);
	}, ct = (e) => {
		{
			let t = /* @__PURE__ */ N(() => V(b)?.status?.live);
			sb(e, {
				get live() {
					return V(t);
				},
				refresh: w,
				get draft() {
					return V(h);
				},
				set draft(e) {
					F(h, e, !0);
				}
			});
		}
	}, lt = (e) => {
		{
			let t = /* @__PURE__ */ N(() => V(b)?.plugin_version ?? "");
			fx(e, {
				reset: re,
				get saved() {
					return V(m);
				},
				get dirty() {
					return V(x);
				},
				get version() {
					return V(t);
				},
				get draft() {
					return V(h);
				},
				set draft(e) {
					F(h, e, !0);
				}
			});
		}
	};
	K(_e, (e) => {
		V(s) === "live" ? e(et) : V(s) === "logs" ? e(tt, 1) : V(s) === "staff" ? e(nt, 2) : V(s) === "setup" ? e(rt, 3) : V(g) && V(b)?.status && !V(b).status.installed_version ? e(at, 4) : V(g) ? e(ot, 5) : V(h) ? V(s) === "settings" ? e(ct, 7) : e(lt, -1) : e(st, 6);
	}), M(ge);
	var ut = z(ge, 2), dt = (e) => {
		var t = eE(), n = L(t), r = (e) => {
			iT(e, {
				get report() {
					return V(T);
				},
				get saving() {
					return V(v);
				},
				saveAnyway: () => O(!0),
				close: () => F(T, null)
			});
		};
		K(n, (e) => {
			V(T) && e(r);
		});
		var i = z(n, 2);
		let a;
		var o = I(i), s = I(o), c = (e) => {
			var t = gT(), n = R(t, !0);
			B((e) => G(n, e), [() => Z("not_saved", { reason: V(_) })]), W(e, t);
		}, l = (e) => {
			var t = _T(), n = R(t, !0);
			B(() => G(n, V(y))), W(e, t);
		}, u = (e) => {
			var t = gf();
			B((e) => G(t, e), [() => Z("unsaved")]), W(e, t);
		}, d = (e) => {
			var t = gf();
			B((e) => G(t, e), [() => Z("all_saved")]), W(e, t);
		};
		K(s, (e) => {
			V(_) ? e(c) : V(y) ? e(l, 1) : V(x) ? e(u, 2) : e(d, -1);
		}), M(o);
		var f = z(o, 2), p = R(f, !0), m = z(f, 2), h = R(m, !0), g = z(m, 2), b = R(g, !0);
		M(i), B((e, t, n) => {
			a = J(i, 1, "savebar svelte-1n46o8q", null, a, { dirty: V(x) }), f.disabled = V(E) || V(v), G(p, e), m.disabled = !V(x) || V(v), G(h, t), g.disabled = !V(x) || V(v), G(b, n);
		}, [
			() => V(E) ? Z("sc_running") : Z("sc_run"),
			() => Z("discard"),
			() => V(v) ? Z("saving") : Z("save")
		]), H("click", f, te), H("click", m, ne), H("click", g, () => O()), W(e, t);
	};
	K(ut, (e) => {
		(V(s) === "settings" || V(s) === "advanced") && V(h) && e(dt);
	}), B((e, t) => {
		X(A, "src", uT), G(j, e), J(de, 1, `ks-badge ${V(se).tone ?? ""}`, "svelte-1n46o8q"), G(fe, V(se).text), X(pe, "aria-label", t), X(ge, "aria-labelledby", `ks-tab-${V(s) ?? ""}`);
	}, [() => i() ? Z("subtitle", { instance: i() }) : Z("subtitle_any"), () => Z("tabs_label")]), H("keydown", pe, function(e) {
		let t = o.findIndex((e) => e.id === V(s));
		if (e.key === "ArrowRight") F(s, o[(t + 1) % o.length].id, !0);
		else if (e.key === "ArrowLeft") F(s, o[(t + o.length - 1) % o.length].id, !0);
		else return;
		document.getElementById("ks-tab-" + V(s))?.focus();
	}), W(e, k), gt();
}, {
	target: nE,
	props: {
		view: nE.dataset.view || "live",
		api: nE.dataset.api || "/api/v1/contrib/sentinel",
		version: nE.dataset.version || "",
		instance: nE.dataset.instance || "",
		guides: nE.dataset.guides || ""
	}
}));
