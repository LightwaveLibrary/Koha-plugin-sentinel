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
var p = 1024, m = 2048, h = 4096, g = 8192, _ = 16384, v = 32768, y = 1 << 25, b = 65536, x = 1 << 19, S = 1 << 25, C = 1 << 21, w = 1 << 22, T = 1 << 23, E = 1 << 26, D = Symbol("$state"), ee = Symbol("component"), te = Symbol("legacy props"), ne = Symbol("attributes"), re = Symbol("class"), ie = Symbol("style"), ae = Symbol("text"), oe = Symbol("form reset"), se = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml"), ce = {}, O = Symbol("uninitialized");
function le(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function ue() {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var k = !1;
function de(e) {
	k = e;
}
var A;
function fe(e) {
	if (e === null) throw le(), ce;
	return A = e;
}
function pe() {
	return fe(/* @__PURE__ */ pa(A));
}
function j(e) {
	if (k) {
		if (/* @__PURE__ */ pa(A) !== null) throw le(), ce;
		A = e;
	}
}
function me(e = 1) {
	if (k) {
		for (var t = e, n = A; t--;) n = /* @__PURE__ */ pa(n);
		A = n;
	}
}
function he(e = !0) {
	for (var t = 0, n = A;;) {
		if (io(n) === 8) {
			var r = fo(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ pa(n);
		e && uo(n), n = i;
	}
}
function ge(e) {
	if (!e || io(e) !== 8) throw le(), ce;
	return fo(e) ?? "";
}
// node_modules/svelte/src/internal/client/reactivity/equality.js
function _e(e) {
	return e === this.v;
}
function et(e) {
	return !function(e, t) {
		return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
	}(e, this.v);
}
function tt() {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function nt() {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function rt() {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/svelte/src/internal/shared/clone.js
var it = [];
function at(e, t = !1, n = !1) {
	return ot(e, /* @__PURE__ */ new Map(), "", it, null, n);
}
function ot(t, n, r, i, a = null, o = !1) {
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
				d in t && (u[d] = ot(f, n, r, i, null, o));
			}
			return u;
		}
		if (l(t) === s) {
			u = {}, n.set(t, u), a !== null && n.set(a, u);
			for (var p of Object.keys(t)) u[p] = ot(t[p], n, r, i, null, o);
			return u;
		}
		if (t instanceof Date) return t.getTime(), structuredClone(t);
		if (typeof t.toJSON == "function" && !o) return ot(t.toJSON(), n, r, i, t);
	}
	if (t instanceof EventTarget) return t;
	try {
		return structuredClone(t);
	} catch {
		return t;
	}
}
// node_modules/svelte/src/internal/client/dom/task.js
var st = [];
function ct() {
	var e = st;
	st = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function lt(e) {
	if (st.length === 0 && !ir) {
		var t = st;
		queueMicrotask(() => {
			t === st && ct();
		});
	}
	st.push(e);
}
function ut() {
	for (; st.length > 0;) ct();
}
// node_modules/svelte/src/internal/client/reactivity/status.js
var dt = ~(m | h | p);
function ft(e, t) {
	e.f = e.f & dt | t;
}
function pt(e) {
	e.f & 512 || e.edges === null ? ft(e, p) : ft(e, h);
}
// node_modules/svelte/src/internal/client/context.js
var mt = null;
function ht(e) {
	mt = e;
}
function gt(e, t = !1, n) {
	mt = {
		p: mt,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: H,
		l: null
	};
}
function _t(e) {
	var t = mt, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) ls(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, mt = t.p, en(e);
}
function en(e = {}) {
	return i(e, ee, { value: !0 }), e;
}
function tn() {
	return !0;
}
// node_modules/svelte/src/internal/client/custom-renderer/state.js
var nn = null;
function rn(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function an(e) {
	var t = 2 | m;
	return H !== null && (H.f |= x), {
		ctx: mt,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: _e,
		f: t,
		fn: e,
		reactions: null,
		rv: 0,
		v: O,
		wv: 0,
		parent: H,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function M(e) {
	let t = /* @__PURE__ */ an(e);
	return ol(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function on(e) {
	let t = /* @__PURE__ */ an(e);
	return t.equals = et, t;
}
function sn(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) nc(t[n]);
	}
}
function cn(e) {
	var t = H, n = e.parent;
	if (!hc && n !== null && e.v !== O && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), pt(e), e.v;
	il(n);
	try {
		return sn(e), fu(e);
	} finally {
		il(t);
	}
}
function ln(e) {
	var t = e;
	if (lu(t)) {
		var n = nr?.records, r = n?.get(t), i = r === void 0 ? null : su(t);
		if (r !== void 0 && iu(r.deps, r.dv, i)) {
			if (cu(i)) return;
			n.delete(t), ed(t, r);
		} else cn(t);
	}
}
function un(e) {
	return e;
}
function dn(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && od(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var fn = null, pn = null, N = null, mn = null, hn = null;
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
var P = null, tr = null, nr = null, rr = null, ir = !1, ar = null, or = null, sr = 0, cr = null, lr = 0, ur = 1, dr = null, fr = 0, pr = [], mr = [], hr = class e {
	id = ur++;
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
		pn === null ? fn = pn = this : (pn.next = this, this.prev = pn), pn = this;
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
		if (N = mn = this, this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (hn?.derived_cache.clear(), this.started = !0, dr = this.id, this.#a.size > 0) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = ar = [], r = [], i = or = [];
		for (fr + 1; this.#o.length > 0;) {
			sr++ > 1e3 && (this.#C(), _r());
			var a = ++fr, o = this.#d(a);
			pr.push(o), mr.push(a);
			try {
				for (let e = 0; e < o.length; e++) {
					var s = o[e];
					s.f & 16384 || this.#m(s, n, r, a);
				}
			} catch (e) {
				let t = this.#l();
				if (t) this.#y(r), this.#y(n), this.#y(this.#o), this.#y(i);
				else {
					for (let e of this.#o) ft(e, p);
					for (let e of i) ft(e, p);
				}
				this.#o = [];
				for (let e of o) li(e, 0);
				throw t || this.discard(), e;
			} finally {
				pr.pop(), mr.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (N = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 1024 || c.schedule(e, h);
		}
		if (or = ar = null, this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, rn).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
		var m = ei, g = ti;
		try {
			ei = !0, ai(n, ai(r));
		} finally {
			ei = m, ti = g;
		}
		this.#i?.resolve();
		var _ = N;
		if (this.#n.size === 0 && (this.#o.length === 0 || _ !== null) && this.#C(), _ !== null && hn !== null) for (let [e, t] of hn.reverted_values) _.previous.get(e)?.wv !== t.wv && hn.reverted_values.delete(e);
		return _;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : lu(i) && od(i);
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
			r !== 0 && (this.#v(n, n.dv === null ? h : r), ft(n, p));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = oi(this, e);
		a === void 0 && ((a = o?.previous.get(e)) !== void 0 || e.v === O && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & T) !== 0,
			assigned: (e.f & E) !== 0
		}), a !== void 0 && this.previous.set(e, a)), hc ? er(e) : a !== void 0 && (hn?.reverted_values.set(e, a), hn?.derived_cache.clear());
		var s = {
			v: t,
			wv: n ? e.wv : nu(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & w) !== 0
		};
		this.current.set(e, s), ei && (ti ??= /* @__PURE__ */ new Set()).add(e), P?.set(e, s), n && eu(), tr?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && si(e, s), n || (cr = null, lr = 0, this.mark(e, m, i), cr = null, us && ui.size > 0 && di === 0 && _i());
	}
	deactivate() {
		N = mn = P = tr = nr = null;
	}
	flush() {
		var e = _n(this.previous);
		try {
			this.#f();
		} finally {
			sr = 0, or = ar = rr = null, hn = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, ri?.size ? ri : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, ri?.size ? ri : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (dd(() => {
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
		if (N === null) {
			let t = N = new e();
			mn === null && !ir && lt(() => {
				t.started || t.flush();
			});
		}
		return N;
	}
	activate() {
		N = this, nr = this, dr !== this.id && (dr = null), P = tr = null;
	}
	with_view(e) {
		return nr === this ? e() : ci(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) {
			var i = tn(), a = r.length;
			if ((lr += a) > 1e5 && cr === null && (cr = /* @__PURE__ */ new Set()), cr !== null) {
				if (cr.has(e)) return;
				cr.add(e);
			}
			for (var o = 0; o < a; o++) {
				var s = r[o], c = s.f;
				if (i || s !== H) {
					var l = (c & m) === 0;
					if (us && c & 131072) this.is_fork || (l && ft(s, t), ui.add(s));
					else if (c & 2) {
						l && ft(s, t);
						var u = s;
						tr?.delete(u), this.mark(u, h, n);
					} else if (l) {
						var d = s;
						c & 16 && ni !== null && (ft(d, t), ni.add(d)), n === null ? this.schedule(d, t) : (ft(d, t), n.push(d));
					}
				}
			}
		}
	}
	schedule(e, t) {
		rr = e, mn === this || !this.started && !this.is_fork && e === V || !this.started && !this.is_fork && this.prev === null && this.next === null && nr === null ? this.#x(e, t) : (e.f & 2097152 || (t = h), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || ft(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && ed(n, r), nd(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? fn = t : e.next = t, t === null ? pn = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function gr(e) {
	var t = ir, n = nr === N ? null : nr;
	ir = !0;
	try {
		var r;
		for (e && (gr(), r = e());;) {
			if (ut(), N === null) return r;
			N.flush();
		}
	} finally {
		ir = t, nr = n;
	}
}
function _r() {
	try {
		tt();
	} catch (e) {
		is(e, rr);
	}
}
var ei = !1, ti = null, ni = null, ri = null;
function ii(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function ai(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !N?.is_skipped(i) && !ii(i) && lu(i)) {
			ni = /* @__PURE__ */ new Set();
			var a = dl;
			if (od(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && ic(i), ni?.size > 0) {
				var o = hn;
				t !== null && _n(t);
				var s = ri;
				ri = new Map(t);
				try {
					for (let e of ni) {
						if (e.f & 24576 || N?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) ni.has(n) && (ni.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || N?.is_skipped(n) || od(n);
						}
					}
				} finally {
					ri = s, ni?.clear(), hn = o;
				}
			}
			if (dl !== a && N !== null && ti !== null) for (let e of ti) {
				var c = N.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		ti?.clear();
	}
	return ni = null, t;
}
function oi(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function si(e, t) {
	eu(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | T : e.f & ~T, e.f & 2 && (e.f |= E, pt(e));
}
function ci(e) {
	var t = P, n = tr, r = nr;
	P = tr = nr = null;
	try {
		return e();
	} finally {
		P = t, tr = n, nr = r;
	}
}
function li(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		ft(e, p);
		for (var n = e.first; n !== null;) li(n, t), n = n.next;
	}
}
// node_modules/svelte/src/internal/client/reactivity/sources.js
var ui = /* @__PURE__ */ new Set(), di = 0;
function fi(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: _e,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function F(e, t) {
	let n = fi(e, t);
	return ol(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function pi(e, t = !1, n = !0) {
	let r = fi(e);
	return t || (r.equals = et), r;
}
function mi(e) {
	V !== null && (!nl || V.f & 131072) && tn() && V.f & 4325394 && (al === null || !al.has(e)) && function() {
		throw Error("https://svelte.dev/e/state_unsafe_mutation");
	}();
}
function I(e, t, n = !1) {
	return mi(e), hi(e, t, n);
}
function hi(e, t, n = !1) {
	return gi(e, n ? ia(t) : t, or);
}
function gi(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = P?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = hr.ensure();
		(e.f & 67110914) == 2050 && cn(e), a.capture(e, t, r, !1, n), tn() && H !== null && H.f & 1024 && !(H.f & 96) && (ul === null ? function(e) {
			ul = e;
		}([e]) : ul.push(e));
	} else hc && er(e);
	return t;
}
function _i() {
	ci(ea);
}
function ea() {
	for (let e of ui) {
		e.f & 1024 && ft(e, h);
		let t;
		try {
			t = lu(e);
		} catch {
			t = !0;
		}
		t && od(e);
	}
	ui.clear();
}
function ta(e) {
	hi(e, e.v + 1);
}
function na(e) {
	return (P?.get(e) ?? e).v;
}
function ra(e) {
	return ((hc && e.wv <= gc ? hn?.reverted_values.get(e) : void 0) ?? P?.get(e) ?? e).v;
}
function ia(t) {
	if (typeof t != "object" || !t || D in t || ee in t) return t;
	let n = l(t);
	if (n !== s && n !== c) return t;
	var r = /* @__PURE__ */ new Map(), i = e(t), o = /* @__PURE__ */ F(0), u = null, d = pl, f = (e) => {
		if (pl === d) return e();
		var t = V, n = pl;
		rl(null), ml(d);
		var r = e();
		return rl(t), ml(n), r;
	};
	i && r.set("length", /* @__PURE__ */ F(t.length, u));
	var p = (e, t) => f(() => {
		var e = t?.writable ? t.value : O, n = /* @__PURE__ */ F(e, u);
		try {
			n.v = ia(e);
		} catch {}
		return n;
	});
	return new Proxy(t, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || function() {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), mi(o);
			var i = r.get(t);
			return i === void 0 ? f(() => {
				var e = /* @__PURE__ */ F(n.value, u);
				return r.set(t, e), e;
			}) : hi(i, n.value, !0), !0;
		},
		deleteProperty(e, t) {
			mi(o);
			var n = r.get(t);
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && (hi(n, O), ta(o)), !0;
		},
		get(e, n, i) {
			if (n === D) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => /* @__PURE__ */ F(ia(s ? e[n] : O), u)), r.set(n, o)), o !== void 0) {
				var c = U(o);
				return c === O ? void 0 : c;
			}
			return Reflect.get(e, n, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var n = Reflect.getOwnPropertyDescriptor(e, t), i = r.get(t);
			if (i !== void 0) {
				var a = U(i);
				if (a === O) return;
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
			if (t === D) return !0;
			var n = r.get(t), i = n === void 0 && Reflect.has(e, t);
			return n !== void 0 || (H !== null || V !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => /* @__PURE__ */ F(i ? ia(e[t]) : O, u)), r.set(t, n)), U(n) !== O) : i;
		},
		set(e, t, n, s) {
			mi(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < na(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && hi(d, O);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), hi(c, ia(n)), r.set(t, c));
			else {
				l = na(c) !== O;
				var h = f(() => ia(n));
				hi(c, h);
			}
			if (m?.set && m.set.call(s, n), !l) {
				if (i && typeof t == "string") {
					var g = r.get("length"), _ = Number(t);
					Number.isInteger(_) && _ >= na(g) && hi(g, _ + 1);
				}
				ta(o);
			}
			return !0;
		},
		ownKeys(e) {
			U(o);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = r.get(e);
				return t === void 0 || ra(t) !== O;
			});
			for (var [n, i] of r) ra(i) !== O && !(n in e) && t.push(n);
			return t;
		},
		setPrototypeOf() {
			throw Error("https://svelte.dev/e/state_prototype_fixed");
		}
	});
}
function aa(e) {
	try {
		if (typeof e == "object" && e && D in e) return e[D];
	} catch {}
	return e;
}
function oa(e, t) {
	return Object.is(aa(e), aa(t));
}
// node_modules/svelte/src/internal/client/dom/operations.js
var sa, ca = nt, la = nt;
function ua() {
	return document.createTextNode("");
}
function da() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function fa(e) {
	return ca.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function pa(e) {
	return la.call(e);
}
function L(e, t) {
	if (!k) return /* @__PURE__ */ fa(e);
	var n = /* @__PURE__ */ fa(A);
	if (n === null) n = co(A, ua());
	else if (t && io(n) !== 3) {
		var r = ua();
		return lo(n, r), fe(r), r;
	}
	return t && ro(n), fe(n), n;
}
function ma(e, t = !1) {
	if (!k) {
		var n = /* @__PURE__ */ fa(e);
		return n instanceof Comment && fo(n) === "" ? /* @__PURE__ */ pa(n) : n;
	}
	if (t) {
		if (io(A) !== 3) {
			var r = ua();
			return A && lo(A, r), fe(r), r;
		}
		ro(A);
	}
	return A;
}
function R(e, t = !1) {
	if (!k) return /* @__PURE__ */ fa(e);
	var n = L(e, t);
	return j(e), n;
}
function z(e, t = 1, n = !1) {
	let r = k ? A : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ pa(r);
	if (!k) return r;
	if (n) {
		if (io(r) !== 3) {
			var a = ua();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : lo(r, a), fe(a), a;
		}
		ro(r);
	}
	return fe(r), r;
}
function ha(e) {
	e.textContent = "";
}
function ga() {
	return ri !== null && (H.f & v) !== 0;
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
	var t = H;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	is(e, t);
}
function is(e, t) {
	if (e === ce) throw e;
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
	H === null && (V === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}(e), function() {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), hc && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}(e);
}
function os(e, t) {
	var n = H;
	n !== null && n.f & 8192 && (e |= g);
	var r = {
		ctx: mt,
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
		r: nn
	}, i = r;
	if (e & 4) ar === null ? hr.ensure().schedule(r, m) : ar.push(r);
	else if (t !== null) {
		try {
			od(r);
		} catch (e) {
			throw nc(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= b));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), V !== null && V.f & 2 && !(e & 64))) {
		var a = V;
		(a.effects ??= []).push(i);
	}
	return r;
}
function ss(e) {
	let t = os(8, null);
	return ft(t, p), t.teardown = e, t;
}
function cs(e) {
	as("$effect");
	var t = H.f;
	if (!V && t & 32 && mt !== null && !mt.i) {
		var n = mt;
		(n.e ??= []).push(e);
	} else return ls(e);
}
function ls(e) {
	return os(4, e);
}
var us = !1;
function ds(e) {
	hr.ensure();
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
		r(t.map(tn() ? an : on));
	})(r, t, n, (t) => {
		os(8, () => {
			e(...t.map(U));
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
		let n = hc, r = gc, i = hn, a = V;
		_c(!0), rl(null);
		try {
			t.call(null);
		} catch (t) {
			is(t, e.parent);
		} finally {
			_c(n, r), gn(i), rl(a);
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
		for (let t = mr.length - 1; t >= 0; t--) e.wv >= mr[t] && pr[t].push(e);
	}(e);
}
function nc(e, t = !0) {
	var n = !1;
	try {
		(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (rc(e.nodes.start, e.nodes.end), n = !0), e.f |= y, _s(e, t && !n), ad(e);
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
		var n = e === t ? null : /* @__PURE__ */ pa(e);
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
	e.f &= ~g, e.f & 1024 || hr.ensure().schedule(e, h);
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
			var i = n === r ? null : /* @__PURE__ */ pa(n);
			co(t, n), n = i;
		}
	} finally {}
}
// node_modules/svelte/src/internal/client/legacy.js
var uc = null, dc = !1;
function fc() {
	dc || (dc = !0, _o(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[oe]?.();
		});
	}, { capture: !0 }));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function pc(e) {
	var t = V, n = H;
	rl(null), il(null);
	try {
		return e();
	} finally {
		rl(t), il(n);
	}
}
function mc(e, t, n, r = n) {
	e.addEventListener(t, () => pc(n));
	let i = e[oe];
	e[oe] = i ? () => {
		i(), r(!0);
	} : () => r(!0), fc();
}
// node_modules/svelte/src/internal/client/runtime.js
var hc = !1, gc = 0;
function _c(e, t = dl) {
	hc = e, gc = t;
}
var el = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, V = null, tl = null, nl = !1;
function rl(e) {
	V = e;
}
var H = null;
function il(e) {
	H = e;
}
var al = null;
function ol(e) {
	V !== null && (V.f & 2097152 || V.f & 2) && (al ??= /* @__PURE__ */ new Set()).add(e);
}
var sl = null, cl = 0, ll = null, ul = null, dl = 1, fl = 0, pl = fl;
function ml(e) {
	pl = e;
}
var hl = 0, gl = null, _l = 0;
function eu() {
	hl !== 0 && (gl?.clear(), _l++);
}
function tu() {
	hl = 0, gl = null;
}
function nu(e = !1) {
	return e || eu(), ++dl;
}
function ru(e) {
	return P === null ? (ln(e), e.wv) : e.f & 2 ? un(e).wv : (P.get(e) ?? e).wv;
}
function iu(e, t, n = null) {
	if (e !== null) {
		hl !== 0 && P !== null && (hl += t.length) > 1e5 && (gl ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = ru(e[r]);
			if (cu(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function au(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (cu(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (P === null ? ln(a) : o = un(a), cu(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (au(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (ru(a) > t) return !0;
	}
	return !1;
}
function ou(e) {
	return !!(e.f & 4194320) && nr?.get_record(e) || e;
}
function su(e) {
	var t = e.f & 2 ? e.parent : e;
	return cu(t) ? null : t;
}
function cu(e) {
	return e !== null && !!(e.f & 16384);
}
function lu(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = su(e);
	if (t & 67108864) {
		if (au(e.deps, e.wv, n)) return !0;
	} else {
		var r = ou(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (P === null) {
			var o = hl !== 0, s = _l;
			if (o && (hl += a.length) > 1e5 && (gl ??= /* @__PURE__ */ new Map(), !(t & 512) && gl.get(e) === null)) return !1;
			if (!iu(i, a, n)) return !0;
			o && (t & 514) == 2 && s === _l && !cu(n) && gl?.set(e, null);
		} else if (!iu(i, a, n)) return !0;
	}
	return cu(n) || t & 512 && ft(e, p), !1;
}
function uu(e, t, n) {
	var r = e.reactions;
	if (r !== null && !(al !== null && al.has(e))) for (var i = n === void 0 ? m : h, a = 0; a < r.length; a++) {
		var o = r[a];
		if (o.f & 2) {
			var s = o;
			if ((n ??= /* @__PURE__ */ new Set()).has(s)) continue;
			n.add(s), uu(s, t, n);
		} else t === o && hr.ensure().schedule(t, i);
	}
}
var du = null;
function fu(e) {
	var t = sl, n = cl, r = ll, i = ul, a = V, o = tl, s = al, c = mt, l = nl, u = pl, d = e.f;
	sl = null, cl = 0, ul = ll = null, V = d & 96 ? null : e, al = null, tl = e, ht(e.ctx), nl = !1, pl = ++fl;
	var f = du;
	du = null;
	try {
		e.f |= C;
		var p = (0, e.fn)();
		if (e.f |= v, pu(e, d, p, !1), tn() && ul !== null && !nl && (sl !== null || cl > 0) && !(e.f & 6146)) for (var m = 0; m < ul.length; m++) uu(ul[m], e);
		return a !== null && a !== e && ul !== null && (i === null ? i = ul : i.push(...ul)), p;
	} catch (t) {
		var h = t;
		try {
			h = rs(t);
		} finally {
			pu(e, d, h, h === t);
		}
		return h;
	} finally {
		if (du?.signal, o !== null && o !== e) {
			if (fl++, o.deps !== null) for (let e = 0; e < n; e += 1) o.deps[e].rv = fl;
			if (t !== null) for (let e of t) e.rv = fl;
		}
		e.f ^= C, sl = t, cl = n, ll = r, ul = i, V = a, tl = o, al = s, ht(c), nl = l, pl = u, du = f;
	}
}
function pu(e, t, n, r) {
	var i = e.deps, a = cl + (sl === null ? 0 : sl.length), o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && hc) {
			for (var s = 0, c = 0; c < a; c++) {
				var l = c < cl ? i[c] : sl[c - cl];
				s = Math.max(s, ud(l));
			}
			el = {
				v: n,
				wv: s,
				e: r,
				assigned: (t & E) !== 0
			};
		} else if (t & 2 && P === null && fn !== null && fn.next !== null && gu(e, t), sl === null && P === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var u = 0; u < a; u++) o[u] = i[u].wv;
			o.length !== a && (o.length = a), t & 2 && mu(e, n, r);
		} else hu(e, t, a, n, r);
	}
}
function mu(e, t, n) {
	var r = e.f & ~E;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = nu(!0), r = n ? r | T : r & ~T), e.f = r, pt(e);
}
function hu(e, t, r, i, a) {
	var o = !(t & 4194304) && (t & 32784) != 32784 ? !1 : nr !== null && nr === N;
	if (P !== null && t & 2) {
		var s = P.get(e);
		s !== void 0 && s.wv !== e.wv && (o = !0);
	}
	var c = e.deps, l = c;
	(sl !== null || cl !== c?.length) && (l = cl === 0 ? sl : c.slice(0, cl).concat(sl ?? []));
	for (var u = !o && P === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
		var f = l[d];
		u[d] = _u(f), P !== null && t & 2 && (u[d] !== f.wv || (f.f & 1026) == 2) && (o = !0);
	}
	u.length !== r && (u.length = r), !o && P !== null && t & 2 && gu(e, t);
	var p = o || td(e), m = V !== null && !nl && !!(e.f & 512), h = e.edges;
	if (o && h !== null) {
		if (sl !== null) {
			e.edges = h = h.slice();
			for (f of sl) n.call(h, f) || (h.push(f), m && (f.reactions ??= []).push(e));
		}
	} else if (!p && h === c) {
		if (h !== null) for (d = cl; d < h.length; d++) id(e, h[d]);
		if (m && sl !== null) for (f of sl) (f.reactions ??= []).push(e);
		e.edges = l;
	} else {
		var g = new Set(l);
		if (p) for (var _ = fn; _ !== null; _ = _.next) for (f of _.records?.get(e)?.deps ?? []) g.add(f);
		var v = p ? Array.from(g) : l;
		for (f of h ?? []) g.delete(f) || id(e, f);
		if (m) for (f of g) (f.reactions ??= []).push(e);
		e.edges = v;
	}
	if (o) {
		var y = nr;
		(y.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: l,
			dv: u,
			v: i,
			e: a,
			wv: function(e, t, n, r) {
				return e.wv;
			}(e, y, i, a),
			ac: du
		} : {
			deps: l,
			dv: u,
			ac: du
		});
	} else e.deps = l, e.dv = u, t & 2 && (mu(e, i, a), nr?.records?.delete(e));
}
function gu(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = fn; i !== null; i = i.next) i !== nr && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & T) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function _u(e) {
	if (P === null) return e.wv;
	if (e.f & 2) {
		var t = tr.get(e);
		return t === void 0 ? ll?.get(e) ?? -1 : t.wv;
	}
	return (P.get(e) ?? e).wv;
}
function ed(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | T : n.f & ~T) & ~E, pt(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function td(e) {
	for (var t = fn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function nd(e) {
	var t = e.edges, r = e.deps;
	if (!(t === r || td(e))) {
		for (var i of t) r !== null && n.call(r, i) || id(e, i);
		e.edges = r;
	}
}
function rd(e, t) {
	var r = e.reactions ??= [];
	n.call(r, t) || r.push(t);
}
function id(e, r) {
	let i = r.reactions;
	if (i !== null) {
		var a = t.call(i, e);
		if (a !== -1) {
			var o = i.length - 1;
			o === 0 ? i = r.reactions = null : (i[a] = i[o], i.pop());
		}
	}
	if (i === null && r.f & 2 && (sl === null || !n.call(sl, r))) {
		var s = r;
		s.f & 512 && (s.f ^= 512, tr?.delete(s)), s.v !== O && pt(s), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), ad(t), _s(t));
		}(s), ad(s);
	}
}
function ad(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) id(e, t[n]);
}
function od(e) {
	var t = e.f;
	if (!(t & 16384)) {
		ft(e, p);
		var n = H;
		H = e;
		try {
			if (t & 16777232 ? ec(e) : _s(e), gs(e), e.f & 16384) return;
			var r = fu(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = dl);
		} finally {
			H = n;
		}
	}
}
async function sd() {
	await Promise.resolve(), function(e) {
		return gr(e);
	}();
}
function U(e) {
	var t = e.f, r = !!(t & 2), i = !1;
	uc?.add(e);
	var a = null;
	if (V !== null && !nl && !(H !== null && H.f & 16384) && (al === null || !al.has(e))) {
		i = r && !(e.f & 512) && !!(V.f & 512);
		var o = V.deps;
		if (V.f & 2097152) e.rv < fl && (e.rv = fl, sl === null && o !== null && o[cl] === e ? cl++ : sl === null ? sl = [e] : sl.push(e));
		else {
			a = V;
			var s = V.edges;
			s !== null && n.call(s, e) || (V.edges = s === null ? [e] : [...s, e]), rd(e, V);
		}
	}
	if (hc) {
		var c = ld(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (r) {
		var u = e, d = (u.f & v) === 0;
		if (i && (u.f |= 512), !(t & 512) && !d && hl === 0) {
			hl = 1;
			try {
				P === null ? ln(u) : l = un(u);
			} finally {
				tu();
			}
		} else P === null ? ln(u) : l = un(u);
		if (l !== void 0 && !(u.f & 512) && V !== null && !nl && V.f & 2097152) {
			var f = (ll ??= /* @__PURE__ */ new Map()).get(u);
			ll.set(u, f === void 0 || f === l.wv ? l.wv : -1);
		}
		i && !d && (dn(u), cd(u));
	} else P !== null && (l = P.get(e));
	if (a !== null && function(e, t, r) {
		var i = ou(e), a = i.deps;
		i.dv === null || a !== null && n.call(a, t) || (i.deps = a === null ? [t] : [...a, t], i.dv.push(r));
	}(a, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function cd(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) rd(t, e), t.f & 2 && !(t.f & 512) && (dn(t), cd(t));
}
function ld(e) {
	var t = e.wv > gc ? void 0 : hn?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (hn ?? _n()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? P?.get(n), o = a === void 0 ? (n.f & E) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & T) !== 0,
		assigned: (n.f & E) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = ud(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (cn(n), i = el, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function ud(e) {
	return (ld(e) ?? P?.get(e) ?? e).wv;
}
function dd(e) {
	var t = nl;
	try {
		return nl = !0, e();
	} finally {
		nl = t;
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var fd = ["touchstart", "touchmove"];
function pd(e) {
	return fd.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var md = Symbol("events"), hd = Symbol("propagation stopped at"), gd = /* @__PURE__ */ new Set(), _d = /* @__PURE__ */ new Set();
function ef(e, t, n, r = {}) {
	var i = nn != null;
	function a(...e) {
		if (i) return pc(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || cf.call(t, a), r.capture || a[hd] !== t) return pc(() => n?.call(this, a));
	}
	return _o(t, e, a, r), a;
}
function tf(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = ef(e, t, n, a);
	nn == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && ss(() => {
		{
			let n = t, r = e, i = o, s = a;
			n.removeEventListener(r, i, s);
		}
	});
}
function W(e, t, n) {
	(t[md] ??= {})[e] = n;
}
function nf(e) {
	for (var t = 0; t < e.length; t++) gd.add(e[t]);
	for (var n of _d) n(e);
}
var rf = /* @__PURE__ */ new Map();
function af(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (!t.has(i)) {
				t.add(i);
				var a = pd(i);
				for (let t of [e, document]) {
					var o = rf.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), rf.set(t, o));
					var s = o.get(i);
					s === void 0 ? (t.addEventListener(i, cf, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(r(gd)), _d.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = rf.get(t), a = i.get(r);
			--a == 0 ? (t.removeEventListener(r, cf), i.delete(r), i.size === 0 && rf.delete(t)) : i.set(r, a);
		}
		_d.delete(n);
	};
}
var of = null, sf = !1;
function cf(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[hd] === t)) {
		n || delete e[hd];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		of = e, sf || (sf = !0, setTimeout(() => {
			sf = !1, of = null;
		}));
		var c = 0, l = of === e && e[md];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[md] = t;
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
			var f = V, p = H;
			rl(null), il(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[md]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[hd] = t);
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
				s = null, e[md] = t, delete e.currentTarget, rl(f), il(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var lf = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function uf(e) {
	var t, n = _a("template");
	return function(e, t) {
		e.innerHTML = t;
	}(n, (t = e.replaceAll("<!>", "<!---->"), lf?.createHTML(t) ?? t)), n.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function df(e, t) {
	var n = H;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function G(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (k) return df(A, null), A;
		r === void 0 && (r = uf(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ fa(r)));
		var t = go(r, !0);
		return n ? df(/* @__PURE__ */ fa(t), oo(t)) : df(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function ff(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (k) return df(A, null), A;
		if (!o) {
			var e = /* @__PURE__ */ fa(uf(a));
			if (i) for (o = eo(); /* @__PURE__ */ fa(e);) co(o, /* @__PURE__ */ fa(e));
			else o = /* @__PURE__ */ fa(e);
		}
		var t = go(o, !0);
		return i ? df(/* @__PURE__ */ fa(t), oo(t)) : df(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function pf(e, t) {
	return /* @__PURE__ */ ff(e, t, "svg");
}
function mf(e = "") {
	if (!k) {
		var t = function(e) {
			return document.createTextNode(e);
		}(e + "");
		return df(t, t), t;
	}
	var n = A;
	return io(n) === 3 ? ro(n) : (lo(n, n = ua()), fe(n)), df(n, n), n;
}
function hf() {
	if (k) return df(A, null), A;
	var e = eo(), t = to(""), n = da();
	return co(e, t), co(e, n), df(t, n), e;
}
function K(e, t) {
	if (k) {
		var n = H;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = A), pe();
	} else e !== null && lo(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var gf = b | x, _f = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = k ? A : null;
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
			var t = H;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = H.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = ms(() => {
			if (k) {
				let e = ge(this.#t);
				if (pe(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, gf), k && (this.#e = A);
	}
	#u() {
		var e = k;
		try {
			this.#a = hs(() => this.#r(this.#e));
		} catch (t) {
			e && de(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		lt(r), t && (this.#s = hs(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? ue() : (t = !0, n && rt(), this.#s !== null && ac(this.#s, () => {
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
			}), hr.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = H, n = V, r = mt;
		il(this.#i), rl(this.#i), ht(this.#i.ctx);
		try {
			return hr.ensure().with_view(e);
		} finally {
			il(t), rl(n), ht(r);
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
		for (let t of this.#l) ft(t, m), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function q(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[ae] ??= fo(e)) && (e[ae] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function ep(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = ds(() => {
		var o = n ?? co(t, da());
		new _f(o, { pending: () => {} }, (t) => {
			gt({});
			var n = mt;
			if (a && (n.c = a), i && (r.$$events = i), k && df(t, null), l = e(t, r) || en(), k && (H.nodes.end = A, A === null || io(A) !== 8 || fo(A) !== "]")) throw le(), ce;
			_t();
		}, s);
		var u = c ? null : af(t);
		return () => {
			if (u?.(), o !== n) {
				var e = so(o);
				e && function(e, t) {
					return e.removeChild(t);
				}(e, o);
			}
		};
	});
	return tp.set(l, u), l;
}
var tp = /* @__PURE__ */ new WeakMap(), np = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = nn;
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
						lc(r, t), r.f |= S, sc(r), co(t, da()), this.#n.set(e, {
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
		var n = N, r = ga();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = eo(), a = da();
				co(i, a);
				var o = hs(() => t(a));
				o.f |= S, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, hs(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), k && (this.anchor = A), r) {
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
function J(e, t, n = !1) {
	var r;
	k && (r = A, pe());
	var i = new np(e);
	function a(e, t) {
		if (k) {
			var n = ge(r);
			if (e !== parseInt(n.substring(1))) {
				var a = he();
				fe(a), i.anchor = a, de(!1), i.ensure(e, t), de(!0);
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
// node_modules/svelte/src/internal/shared/attributes.js
var rp = [..." 	\n\r\f\xA0\v\ufeff"];
function ip(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) {
		for (var i of Object.keys(n)) if (n[i]) r = r ? r + " " + i : i;
		else if (r.length) for (var a = i.length, o = 0; (o = r.indexOf(i, o)) >= 0;) {
			var s = o + a;
			(o === 0 || rp.includes(r[o - 1])) && (s === r.length || rp.includes(r[s])) ? r = (o === 0 ? "" : r.substring(0, o)) + r.substring(s + 1) : o = s;
		}
	}
	return r === "" ? null : r;
}
function ap(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function op(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function sp(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
			var a = !1, o = 0, s = !1, c = [];
			r && c.push(...Object.keys(r).map(op)), i && c.push(...Object.keys(i).map(op));
			var l = 0, u = -1;
			let t = e.length;
			for (var d = 0; d < t; d++) {
				var f = e[d];
				if (s ? f === "/" && e[d - 1] === "*" && (s = !1) : a ? a === f && (a = !1) : f === "/" && e[d + 1] === "*" ? s = !0 : f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" && o--, !s && a === !1 && o === 0) {
					if (f === ":" && u === -1) u = d;
					else if (f === ";" || d === t - 1) {
						if (u !== -1) {
							var p = op(e.substring(l, u).trim());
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
		return r && (n += ap(r)), i && (n += ap(i, !0)), (n = n.trim()) === "" ? null : n;
	}
	return e == null ? null : String(e);
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function cp(e, t) {
	return t;
}
function lp(e, t, n) {
	for (var i = [], a = t.length, o, s = 0; s < a; s++) {
		let n = t[s];
		ac(n, () => {
			if (o) {
				if (o.pending.delete(n), o.done.add(n), o.pending.size === 0) {
					var t = e.outrogroups;
					dp(e, r(o.done)), t.delete(o), t.size === 0 && (e.outrogroups = null);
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
		dp(e, t, !c);
	} else {
		o = {
			pending: new Set(t),
			done: new Set(i)
		};
		for (let e of i) o.pending.delete(e);
		(e.outrogroups ??= /* @__PURE__ */ new Set()).add(o);
	}
}
function up(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function dp(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? up(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= S, lc(a, eo()), sc(a), a !== e.effect.last && (nm(e, a.prev, a.next), nm(e, e.effect.last, a), nm(e, a, null))) : nc(t[i], n);
	}
}
function fp(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var pp = /* @__PURE__ */ new WeakMap(), mp = {};
function hp() {
	var e = pp.get(nn ?? mp);
	if (e) return e;
	var t = da();
	return pp.set(nn ?? mp, t), t;
}
function Y(t, n, i, a, o, s = null) {
	var c = t, l = /* @__PURE__ */ new Map();
	if (n & 4) {
		var u = t;
		c = k ? fe(/* @__PURE__ */ fa(u)) : co(u, da());
	}
	k && pe();
	var d = null, f = /* @__PURE__ */ on(() => {
		var t = i();
		return e(t) ? t : t == null ? [] : r(t);
	}), p = /* @__PURE__ */ new Map(), m = 0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				if (v.pending.delete(e), m === 1) return;
				var t = U(f);
				v.fallback = d, _p(v, t, c, n, a), d !== null && (t.length === 0 ? d.f & 33554432 ? (d.f ^= S, tm(d, null, c)) : sc(d) : ac(d, () => {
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
				!(e ??= up(v)).has(t) && !fp(v, t) && nc(t);
			}
			t = n;
		}
	}
	var v = {
		effect: ms(() => {
			var e = ++m === 1, t = U(f), r = t.length;
			let u = !1;
			k && ge(c) === "[!" != (r === 0) && (c = he(), fe(c), de(!1), u = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = N, y = ga() || !1, b = 0; b < r; b += 1) {
				k && io(A) === 8 && fo(A) === "]" && (c = A, u = !0, de(!1));
				var x = t[b], C = a(x, b), w = e ? null : l.get(C);
				w ? (w.v && gi(w.v, x), w.i && gi(w.i, b), y && v.unskip_effect(w.e)) : (w = em(l, e ? c : hp(), x, C, b, o, n, i), e || (w.e.f |= S), y && v.unskip_new_effect(w.e), l.set(C, w)), _.add(C);
			}
			if (r === 0 && s && !d && (e ? d = hs(() => s(c)) : (d = hs(() => s(hp())), d.f |= S, y && v.unskip_new_effect(d))), y && d !== null && (r === 0 ? v.unskip_effect(d) : v.skip_effect(d)), r > _.size && function(e, t, n) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}("", "", ""), k && r > 0 && fe(he()), !e || y) {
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
			u && de(!0), U(f);
		}),
		flags: n,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	k && (c = A);
}
function gp(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function _p(e, t, n, i, a) {
	var o = !!(i & 8), s = t.length, c = e.items, l = gp(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (o) for (v = 0; v < s; v += 1) h = t[v], g = a(h, v), (_ = c.get(g).e).f & 33554432 || (_.nodes?.a?.measure(), (f ??= /* @__PURE__ */ new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = a(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (sc(_), o && (_.nodes?.a?.unfix(), (f ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 33554432) {
			if (_.f ^= S, o && _.nodes?.a?.unfix(), _ === l) tm(_, null, n), sc(_);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), nm(e, d, _), nm(e, _, y), tm(_, y, n), sc(_), d = _, p = [], m = [], l = gp(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var C = p[0], w = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) tm(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					nm(e, C.prev, w.next), nm(e, d, C), nm(e, w, b), l = b, d = w, --v, p = [], m = [];
				} else u.delete(_), tm(_, l, n), nm(e, _.prev, _.next), nm(e, _, d === null ? e.effect.first : d.next), nm(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= /* @__PURE__ */ new Set()).add(l), m.push(l), l = gp(l.next);
			if (l === null) continue;
		}
		_.f & 33554432 || p.push(_), d = _, l = gp(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (dp(e, r(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var T = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || T.push(_);
		for (; l !== null;) !(l.f & 33562624) && l !== e.fallback && T.push(l), l = gp(l.next);
		var E = T.length;
		if (E > 0) {
			var D = i & 4 && s === 0 ? n : null;
			if (o) {
				for (v = 0; v < E; v += 1) {
					var ee = T[v].nodes?.a;
					ee?.measure(), ee?.capture_size();
				}
				for (v = 0; v < E; v += 1) T[v].nodes?.a?.set_position();
				for (v = 0; v < E; v += 1) T[v].nodes?.a?.set_transform();
			}
			lp(e, T, D);
		}
	}
	o && lt(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function em(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? fi(n) : /* @__PURE__ */ pi(n, !1, !1) : null, l = o & 2 ? fi(i) : null;
	return {
		v: c,
		i: l,
		e: hs(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function tm(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ pa(r);
		if (lo(a, r), r === i) return;
		r = o;
	}
}
function nm(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function rm(e, t, ...n) {
	var r = new np(e);
	ms(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, b);
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function im(e, t, n, r, i, a) {
	var o = e[re];
	if (k || o !== n || o === void 0) {
		var s = ip(n, r, a);
		k && s === po(e, "class") || (s == null ? mo(e, "class") : t ? e.className = s : no(e, "class", s)), e[re] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && ns(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function am(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? ts(e, i) : es(e, i, a, r));
	}
}
function om(e, t, n, r) {
	var i = e[ie];
	if (k || i !== t) {
		var a = sp(t, r);
		k && a === po(e, "style") || (a == null ? mo(e, "style") : function(e, t) {
			e.style.cssText = t;
		}(e, a)), e[ie] = t;
	} else r && (Array.isArray(r) ? (am(e, n?.[0], r[0]), am(e, n?.[1], r[1], "important")) : am(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function sm(e, t) {
	t ? ho(e, "selected") || no(e, "selected", "") : mo(e, "selected");
}
function cm(t, n) {
	var r = t.__defaultValue, i = t.multiple, a = i ? r ?? [] : null;
	if (!i || e(a)) {
		var o = t.selectedIndex, s = n && i ? new Set(t.selectedOptions) : null;
		for (var c of t.options) {
			var l = fm(c);
			sm(c, i ? a.includes(l) : oa(l, r));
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
function lm(t, n, r = !1) {
	if (t.multiple) {
		if (n == null) return;
		if (!e(n)) return console.warn("https://svelte.dev/e/select_multiple_invalid_value"), void 0;
		for (var i of t.options) i.selected = n.includes(fm(i));
	} else {
		for (i of t.options) if (oa(fm(i), n)) {
			i.selected = !0;
			return;
		}
		r && n === void 0 || (t.selectedIndex = -1);
	}
}
function um(e) {
	var t = new MutationObserver((t) => {
		t.every(pm) || ("__defaultValue" in e && cm(e, !1), "__value" in e && lm(e, e.__value));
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
function dm(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet(), i = !0;
	mc(e, "change", (t) => {
		var i = t ? "[selected]" : ":checked", a;
		if (e.multiple) a = [].map.call(e.querySelectorAll(i), fm);
		else {
			var o = e.querySelector(i) ?? e.querySelector("option:not([disabled])");
			a = o && fm(o);
		}
		n(a), e.__value = a, N !== null && r.add(N);
	}), fs(() => {
		var a = t();
		if (!(e === document.activeElement && r.has(nr))) {
			if (lm(e, a, i), i && a === void 0) {
				var o = e.querySelector(":checked");
				o !== null && (a = fm(o), n(a));
			}
			e.__value = a, i = !1;
		}
	});
}
function fm(e) {
	return "__value" in e ? e.__value : e.value;
}
function pm(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var mm = Symbol("is custom element"), hm = Symbol("is html"), gm = se ? "link" : "LINK";
function X(e) {
	if (k) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, ho(e, "value")) {
					var n = e.value;
					Z(e, "value", null), e.value = n;
				}
				if (ho(e, "checked")) {
					var r = e.checked;
					Z(e, "checked", null), e.checked = r;
				}
			}
		};
		e[oe] = n, lt(n), fc();
	}
}
function _m(e, t) {
	var n = th(e);
	n.value === (n.value = t ?? void 0) || nn == null && typeof t == "string" && e.value === t || function(e, t) {
		e.value = t ?? "";
	}(e, t);
}
function eh(e, t) {
	var n = th(e);
	n.checked !== (n.checked = t ?? void 0) && function(e, t) {
		e.checked = t;
	}(e, t);
}
function Z(e, t, n, r) {
	var i = th(e);
	if (!(k && (i[t] = po(e, t), t === "src" || t === "srcset" || t === "href" && ao(e) === gm))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? mo(e, t) : typeof n != "string" && rh(e).has(t) ? e[t] = n : (!k || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && no(e, t, n));
	}
}
function th(e) {
	return e[ne] ??= {
		[mm]: ao(e).includes("-"),
		[hm]: nn == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var nh = /* @__PURE__ */ new Map();
function rh(e) {
	var t = po(e, "is"), n = t || ao(e), r = nh.get(n);
	if (r) return r;
	r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || nh.set(n, r);
	for (var i, a = e, s = Element.prototype; s !== a;) {
		for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
		a = l(a);
	}
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function ih(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet();
	mc(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = lh(e) ? uh(a) : a, n(a), N !== null && r.add(N), await sd(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (k && e.defaultValue !== e.value || dd(t) == null && e.value) && (n(lh(e) ? uh(e.value) : e.value), N !== null && r.add(N)), ps(() => {
		var n = t();
		e === document.activeElement && r.has(nr) || lh(e) && n === uh(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
var ah = /* @__PURE__ */ new Set();
function oh(e, t, n, r, i = r) {
	var a = n.getAttribute("type") === "checkbox", o = e;
	let s = !1;
	if (t !== null) for (var c of t) o = o[c] ??= [];
	o.push(n), mc(n, "change", () => {
		var e = n.__value;
		a && (e = ch(o, e, n.checked)), i(e);
	}, () => i(a ? [] : null)), ps(() => {
		var e = r();
		k && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = oa(n.__value, e);
	}), ss(() => {
		var e = o.indexOf(n);
		e !== -1 && o.splice(e, 1);
	}), ah.has(o) || (ah.add(o), lt(() => {
		o.sort((e, t) => e.compareDocumentPosition(t) === 4 ? -1 : 1), ah.delete(o);
	})), lt(() => {
		if (s) {
			var e = a ? ch(o, e, n.checked) : o.find((e) => e.checked)?.__value;
			i(e);
		}
	});
}
function sh(e, t, n = t) {
	mc(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (k && e.defaultChecked !== e.checked || dd(t) == null) && n(e.checked), ps(() => {
		e.checked = !!t();
	});
}
function ch(e, t, n) {
	for (var r = /* @__PURE__ */ new Set(), i = 0; i < e.length; i += 1) e[i].checked && r.add(e[i].__value);
	return n || r.delete(t), Array.from(r);
}
function lh(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function uh(e) {
	return e === "" ? null : +e;
}
var dh = /* @__PURE__ */ new class e {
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
}({ box: "border-box" }), fh = !1;
function ph(e) {
	var t = fh;
	try {
		return fh = !1, [e(), fh];
	} finally {
		fh = t;
	}
}
// node_modules/svelte/src/internal/client/reactivity/props.js
function mh(e, t, n, r) {
	var i = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o ? (l ??= /* @__PURE__ */ an(r), U(l)) : (c && (c = !1, s = o ? dd(r) : r), s);
	let d;
	if (i) {
		var f = D in e || te in e;
		d = a(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = ph(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = u(), d && (function(e) {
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
	var _ = (n & 1 ? an : on)(h);
	i && U(_);
	var v = H;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? U(_) : i ? ia(e) : e;
			return I(_, n), s !== void 0 && (s = n), e;
		}
		return v.f & 16384 ? _.v : U(_);
	});
}
// node_modules/svelte/src/index-client.js
function hh(e) {
	mt === null && function(e) {
		throw Error("https://svelte.dev/e/lifecycle_outside_component");
	}("onMount"), cs(() => {
		let t = dd(e);
		if (typeof t == "function") return t;
	});
}
// node_modules/svelte/src/internal/disclose-version.js
(function() {
	if (sa === void 0) {
		sa = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		ca = a(t, "firstChild").get, la = a(t, "nextSibling").get, u(e) && (e[re] = void 0, e[ne] = null, e[ie] = void 0, e.__e = void 0), u(n) && (n[ae] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// src/lib/i18n.js
var gh = typeof document < "u" ? document.getElementById("ks-i18n") : null, _h = {};
try {
	_h = gh ? JSON.parse(gh.textContent) : {};
} catch {
	_h = {};
}
var eg = typeof document < "u" && document.documentElement.lang || "en";
function Q(e, t) {
	let n = _h[e];
	return (typeof n != "string" || n === "") && (n = e), t && (n = n.replace(/\{(\w+)\}/g, (e, n) => n in t ? String(t[n]) : e)), n;
}
var tg = (e) => typeof _h[e] == "string" && _h[e] !== "", ng = "/api/v1/contrib/sentinel", rg = "INSTANCE";
function ig(e, t) {
	ng = e, t && (rg = t);
}
async function ag(e, t, n) {
	let r = { Accept: "application/json" }, i;
	e !== "GET" && (r["CSRF-TOKEN"] = document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || ""), n !== void 0 && (r["Content-Type"] = "application/json");
	try {
		i = await fetch(ng + t, {
			method: e,
			headers: r,
			credentials: "same-origin",
			body: n === void 0 ? void 0 : JSON.stringify(n)
		});
	} catch {
		throw Error(Q("err_network"));
	}
	let a = null;
	try {
		a = await i.json();
	} catch {}
	if (!i.ok) {
		if (i.status === 404 && !a?.sentinel) throw Error(Q("err_routes", { instance: rg }));
		if (i.status === 401 || i.status === 403) throw Error(a?.error || Q("err_session"));
		let e = Array.isArray(a?.errors) ? a.errors.map((e) => [e.path, e.message].filter(Boolean).join(": ")).join("; ") : "";
		throw Error(a?.error || e || Q("err_status", { status: i.status }));
	}
	return a ?? {};
}
var og = (e) => ag("GET", e), sg = (e, t = {}) => ag("POST", e, t), cg = (e, t) => ag("PUT", e, t), lg = (e) => ag("DELETE", e), ug = new Intl.NumberFormat(eg), dg = new Intl.NumberFormat(eg, {
	notation: "compact",
	maximumFractionDigits: 1
}), fg = (e) => ug.format(e ?? 0), pg = (e) => (e ?? 0) < 1e4 ? ug.format(e ?? 0) : dg.format(e);
function mg(e) {
	return new Date(e).toLocaleTimeString(eg, {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	});
}
function hg(e) {
	return (e = Math.max(0, e)) < 60 ? [Math.round(e), "second"] : e < 3600 ? [Math.round(e / 60), "minute"] : e < 86400 ? [Math.round(e / 3600), "hour"] : [Math.round(e / 86400), "day"];
}
function gg(e) {
	let [t, n] = hg(e);
	return new Intl.NumberFormat(eg, {
		style: "unit",
		unit: n,
		unitDisplay: "long"
	}).format(t);
}
var _g = new Intl.RelativeTimeFormat(eg, {
	numeric: "auto",
	style: "short"
});
function e_(e) {
	let [t, n] = hg(e);
	return _g.format(-t, n);
}
function t_(e) {
	if (!e) return Q("ban_permanent");
	let t = e - Date.now() / 1e3;
	return t <= 0 ? Q("ban_expiring") : Q("ban_left", { duration: gg(t) });
}
var n_ = {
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
}, r_ = /* @__PURE__ */ G("<span class=\"svelte-1knyfmf\"><i class=\"svelte-1knyfmf\"></i> </span>"), i_ = /* @__PURE__ */ G("<div class=\"quiet svelte-1knyfmf\"> </div>"), a_ = /* @__PURE__ */ pf("<line></line><text text-anchor=\"end\" class=\"tick svelte-1knyfmf\"> </text>", 1), o_ = /* @__PURE__ */ pf("<path></path>"), s_ = /* @__PURE__ */ pf("<!><rect fill=\"transparent\" role=\"presentation\"></rect>", 1), c_ = /* @__PURE__ */ G("<span class=\"svelte-1knyfmf\"><i class=\"svelte-1knyfmf\"></i> <b class=\"svelte-1knyfmf\"> </b></span>"), l_ = /* @__PURE__ */ G("<div class=\"tip svelte-1knyfmf\"><strong> </strong> <!></div>"), u_ = /* @__PURE__ */ G("<th class=\"r\"> </th>"), d_ = /* @__PURE__ */ G("<td class=\"r\"> </td>"), f_ = /* @__PURE__ */ G("<tr><td> </td><!></tr>"), p_ = /* @__PURE__ */ G("<table class=\"ks-table\" style=\"margin-top:8px\"><thead><tr><th> </th><!></tr></thead><tbody></tbody></table>"), m_ = /* @__PURE__ */ G("<div class=\"legend svelte-1knyfmf\" aria-hidden=\"true\"><!> <span class=\"unit svelte-1knyfmf\"> </span></div> <div class=\"plot svelte-1knyfmf\"><!> <svg role=\"img\" class=\"svelte-1knyfmf\"><!><!><text class=\"tick svelte-1knyfmf\"> </text><text text-anchor=\"end\" class=\"tick svelte-1knyfmf\"> </text></svg> <!></div> <button type=\"button\" class=\"ks-btn link\"> </button> <!>", 1);
function h_(e, t) {
	gt(t, !0);
	let n = mh(t, "series", 19, () => []), r = [
		{
			key: "allowed",
			label: Q("chart_allowed"),
			color: "var(--ks-series-allowed)"
		},
		{
			key: "blocked",
			label: Q("chart_blocked"),
			color: "var(--ks-series-blocked)"
		},
		{
			key: "check",
			label: Q("chart_check"),
			color: "var(--ks-series-check)"
		}
	], i = /* @__PURE__ */ M(() => {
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
	}), a = /* @__PURE__ */ F(800), o = {
		l: 44,
		r: 8,
		t: 10,
		b: 24
	}, s = /* @__PURE__ */ M(() => Math.max(4, ...U(i).map((e) => e.total))), c = /* @__PURE__ */ M(() => {
		let e = U(s) / 3, t = 10 ** Math.floor(Math.log10(e)), n = [
			1,
			2,
			5,
			10
		].map((e) => e * t).find((t) => t >= e) || e, r = [];
		for (let e = 0; e <= U(s) + n * .999; e += n) r.push(Math.round(e));
		return r;
	}), l = /* @__PURE__ */ M(() => U(c)[U(c).length - 1] || 1), u = /* @__PURE__ */ M(() => Math.max(100, U(a) - o.l - o.r)), d = 190 - o.t - o.b, f = /* @__PURE__ */ M(() => U(u) / Math.max(1, U(i).length)), p = /* @__PURE__ */ M(() => Math.max(2, Math.min(14, U(f) - 2))), m = (e) => o.t + d - e / U(l) * d;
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
		let n = t.last ? Math.min(4, U(p) / 2, t.h) : 0;
		return `M${e},${t.y + t.h}V${t.y + n}Q${e},${t.y} ${e + n},${t.y}H${e + U(p) - n}Q${e + U(p)},${t.y} ${e + U(p)},${t.y + n}V${t.y + t.h}Z`;
	}
	let _ = /* @__PURE__ */ F(-1), v = /* @__PURE__ */ M(() => U(_) >= 0 ? U(i)[U(_)] : null), y = /* @__PURE__ */ F(!1), b = /* @__PURE__ */ M(() => U(i).reduce((e, t) => e + t.total, 0));
	var x = m_(), S = ma(x), C = L(S);
	Y(C, 17, () => r, (e) => e.key, (e, t) => {
		var n = r_(), r = L(n);
		let i;
		var a = z(r, 1, !0);
		j(n), B(() => {
			i = om(r, "", i, { background: U(t).color }), q(a, U(t).label);
		}), K(e, n);
	});
	var w = R(z(C, 2), !0);
	j(S);
	var T = z(S, 2), E = L(T), D = (e) => {
		var t = i_(), n = R(t, !0);
		B((e) => q(n, e), [() => Q("chart_quiet")]), K(e, t);
	};
	J(E, (e) => {
		U(b) === 0 && e(D);
	});
	var ee = z(E, 2);
	Z(ee, "height", 190);
	var te = L(ee);
	Y(te, 16, () => U(c), (e) => e, (e, t) => {
		var n = a_(), r = ma(n);
		let i;
		var s = z(r), c = R(s, !0);
		B((e, n, l, u) => {
			Z(r, "x1", o.l), Z(r, "x2", U(a) - o.r), Z(r, "y1", e), Z(r, "y2", n), i = im(r, 0, "grid svelte-1knyfmf", null, i, { base: t === 0 }), Z(s, "x", o.l - 8), Z(s, "y", l), q(c, u);
		}, [
			() => m(t),
			() => m(t),
			() => m(t) + 4,
			() => fg(t)
		]), K(e, n);
	});
	var ne = z(te);
	Y(ne, 19, () => U(i), (e) => e.t, (e, t, n) => {
		let r = /* @__PURE__ */ M(() => o.l + U(n) * U(f) + (U(f) - U(p)) / 2);
		var i = s_(), a = ma(i);
		Y(a, 17, () => h(U(t)), cp, (e, t) => {
			var i = o_();
			B((e) => {
				Z(i, "d", e), Z(i, "fill", U(t).color), Z(i, "opacity", U(_) >= 0 && U(_) !== U(n) ? .45 : 1);
			}, [() => g(U(r), U(t))]), K(e, i);
		});
		var s = z(a);
		B(() => {
			Z(s, "x", o.l + U(n) * U(f)), Z(s, "y", o.t), Z(s, "width", U(f)), Z(s, "height", d);
		}), tf("mouseenter", s, () => I(_, U(n), !0)), tf("mouseleave", s, () => I(_, -1)), K(e, i);
	});
	var re = z(ne);
	Z(re, "y", 184);
	var ie = R(re, !0), ae = z(re);
	Z(ae, "y", 184);
	var oe = R(ae, !0);
	j(ee);
	var se = z(ee, 2), ce = (e) => {
		var t = l_();
		let n;
		var i = L(t), s = R(i, !0);
		Y(z(i, 2), 17, () => r, (e) => e.key, (e, t) => {
			var n = c_(), r = L(n);
			let i;
			var a = z(r, 1, !0), o = R(z(a), !0);
			j(n), B((e) => {
				i = om(r, "", i, { background: U(t).color }), q(a, U(t).label), q(o, e);
			}, [() => fg(U(v)[U(t).key])]), K(e, n);
		}), j(t), B((e, r) => {
			n = om(t, "", n, { left: e }), q(s, r);
		}, [() => `${Math.min(Math.max(o.l + U(_) * U(f) + U(f) / 2, 110), U(a) - 110)}px`, () => mg(U(v).t * 1e3)]), K(e, t);
	};
	J(se, (e) => {
		U(v) && e(ce);
	}), j(T);
	var O = z(T, 2), le = R(O, !0), ue = z(O, 2), k = (e) => {
		var t = p_(), n = L(t), a = L(n), o = L(a), s = R(o, !0);
		Y(z(o), 17, () => r, (e) => e.key, (e, t) => {
			var n = u_(), r = R(n, !0);
			B(() => q(r, U(t).label)), K(e, n);
		}), j(a), j(n);
		var c = z(n);
		Y(c, 21, () => Array.from({ length: Math.ceil(U(i).length / 12) }, (e, t) => U(i).slice(t * 12, t * 12 + 12)), cp, (e, t) => {
			var n = f_(), i = L(n), a = R(i, !0);
			Y(z(i), 17, () => r, (e) => e.key, (e, n) => {
				var r = d_(), i = R(r, !0);
				B((e) => q(i, e), [() => fg(U(t).reduce((e, t) => e + t[U(n).key], 0))]), K(e, r);
			}), j(n), B((e) => q(a, e), [() => mg(U(t)[0].t * 1e3)]), K(e, n);
		}), j(c), j(t), B((e) => q(s, e), [() => Q("chart_minute")]), K(e, t);
	};
	J(ue, (e) => {
		U(y) && e(k);
	}), B((e, t, n, r, i) => {
		q(w, e), Z(ee, "width", U(a)), Z(ee, "aria-label", t), Z(re, "x", o.l), q(ie, n), Z(ae, "x", U(a) - o.r), q(oe, r), Z(O, "aria-expanded", U(y)), q(le, i);
	}, [
		() => Q("chart_unit", { n: 5 }),
		() => Q("chart_aria"),
		() => Q("chart_start"),
		() => Q("chart_now"),
		() => U(y) ? Q("hide_table") : Q("show_table")
	]), function(e, t, n) {
		var r = dh.observe(e, () => n(e[t]));
		fs(() => (dd(() => n(e[t])), r));
	}(T, "clientWidth", (e) => I(a, e)), W("click", O, () => I(y, !U(y))), K(e, x), _t();
}
nf(["click"]);
// src/lib/Help.svelte
var g_ = /* @__PURE__ */ G("<span class=\"bubble svelte-ymr6bo\" role=\"tooltip\"> </span>"), __ = /* @__PURE__ */ G("<span class=\"help svelte-ymr6bo\" role=\"presentation\"><button type=\"button\" class=\"q svelte-ymr6bo\">?</button> <!></span>");
function e1(e, t) {
	gt(t, !0);
	let n = mh(t, "label", 19, () => Q("help_default")), r = /* @__PURE__ */ F(!1), i = /* @__PURE__ */ F(!1), a = "ks-help-" + Math.random().toString(36).slice(2, 9);
	var o = __(), s = L(o), c = z(s, 2), l = (e) => {
		var n = g_(), r = R(n, !0);
		B(() => {
			Z(n, "id", a), q(r, t.text);
		}), K(e, n);
	};
	J(c, (e) => {
		U(r) && e(l);
	}), j(o), B(() => {
		Z(s, "aria-label", n()), Z(s, "aria-expanded", U(r)), Z(s, "aria-describedby", U(r) ? a : void 0);
	}), tf("mouseenter", o, () => I(r, !0)), tf("mouseleave", o, () => I(r, U(i), !0)), W("click", s, () => {
		I(i, !U(i)), I(r, U(i), !0);
	}), tf("focus", s, () => I(r, !0)), tf("blur", s, () => {
		I(i, !1), I(r, !1);
	}), W("keydown", s, (e) => {
		e.key === "Escape" && (I(i, !1), I(r, !1));
	}), K(e, o), _t();
}
nf(["click", "keydown"]);
// src/Live.svelte
var t1 = /* @__PURE__ */ G("<div class=\"ks-note error\" style=\"margin-bottom:14px\"> </div>"), n1 = /* @__PURE__ */ G("<div class=\"ks-card\"><h2> </h2> <p style=\"margin:8px 0 14px\"> </p> <button type=\"button\" class=\"ks-btn primary\"> </button></div>"), r1 = /* @__PURE__ */ G("<div class=\"ks-empty\"> </div>"), i1 = /* @__PURE__ */ G("<div class=\"ks-note warn\" style=\"margin-bottom:14px\"> <button type=\"button\" class=\"ks-btn link\"> </button></div>"), a1 = /* @__PURE__ */ G("<div class=\"ks-note warn\" style=\"margin-bottom:14px\"><strong> </strong> </div>"), o1 = /* @__PURE__ */ G("<div class=\"ks-note good\" style=\"margin-bottom:14px\"> </div>"), s1 = /* @__PURE__ */ G("<div class=\"ks-note warn proxy svelte-tr1x4p\" style=\"margin-bottom:14px\"><div><strong> </strong> </div> <button type=\"button\" class=\"ks-btn small primary\"> </button></div>"), c1 = /* @__PURE__ */ G("<span class=\"s svelte-tr1x4p\"> </span>"), l1 = /* @__PURE__ */ G("<button type=\"button\" class=\"ks-btn small\"> </button>"), u1 = /* @__PURE__ */ G("<tr><td> </td><td class=\"ua svelte-tr1x4p\"> </td><td class=\"bar svelte-tr1x4p\"><span class=\"svelte-tr1x4p\"></span></td><td class=\"r\"> </td></tr>"), d1 = /* @__PURE__ */ G("<table class=\"ks-table reached svelte-tr1x4p\"><tbody></tbody></table>"), f1 = /* @__PURE__ */ G("<span class=\"cc svelte-tr1x4p\"> </span>"), p1 = /* @__PURE__ */ G("<tr><td><div class=\"ks-mono gua svelte-tr1x4p\"> </div> <div class=\"ua svelte-tr1x4p\"> <!></div> <div></div></td><td class=\"r svelte-tr1x4p\"><div> </div> <div class=\"ua svelte-tr1x4p\"> </div></td></tr>"), m1 = /* @__PURE__ */ G("<div class=\"ks-card\" style=\"margin-bottom:16px\"><div class=\"ks-card-head\"><h2> <!></h2></div> <table class=\"ks-table groups svelte-tr1x4p\"><tbody></tbody></table></div>"), h1 = /* @__PURE__ */ G("<span class=\"ks-badge check\"> </span>"), g1 = /* @__PURE__ */ G("<span class=\"ks-badge stop\"> </span>"), _1 = /* @__PURE__ */ G("<button type=\"button\" class=\"ks-btn small danger\"> </button>"), e0 = /* @__PURE__ */ G("<tr><td><span class=\"ks-mono\"> </span><!> <div class=\"ua svelte-tr1x4p\"> </div></td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td> </td><td class=\"r\"><!></td></tr>"), t0 = /* @__PURE__ */ G("<table class=\"ks-table\"><thead><tr><th> </th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th> </th><th></th></tr></thead><tbody></tbody></table>"), n0 = /* @__PURE__ */ G("<tr><td><span class=\"ks-mono\"> </span><div class=\"ua svelte-tr1x4p\"> </div></td><td class=\"r\"><button type=\"button\" class=\"ks-btn small\"> </button></td></tr>"), r0 = /* @__PURE__ */ G("<table class=\"ks-table\"><tbody></tbody></table>"), i0 = /* @__PURE__ */ G("<tr><td> </td><td class=\"r\"> </td></tr>"), a0 = /* @__PURE__ */ G("<h3 style=\"margin:18px 0 6px\"> </h3> <table class=\"ks-table\"><tbody></tbody></table>", 1), o0 = /* @__PURE__ */ G("<button type=\"button\"> </button>"), s0 = /* @__PURE__ */ G("<span class=\"would svelte-tr1x4p\"> </span>"), c0 = /* @__PURE__ */ G("<tr><td class=\"ks-mono\"> </td><td><span class=\"ks-mono\"> </span><!></td><td><span> </span><!></td><td> </td><td class=\"ks-clip ks-mono\"> </td><td class=\"ks-clip\"> </td></tr>"), l0 = /* @__PURE__ */ G("<div class=\"feed svelte-tr1x4p\"><table class=\"ks-table\"><thead><tr><th> </th><th> </th><th> </th><th> </th><th style=\"width:34%\"> </th><th style=\"width:22%\"> </th></tr></thead><tbody></tbody></table></div> <p class=\"ks-sub\" style=\"margin-top:8px\"> </p>", 1), u0 = /* @__PURE__ */ G("<!> <!> <!> <!> <!> <section class=\"tiles svelte-tr1x4p\"><div class=\"tile stopped svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> </span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span> <!></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> </span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v small svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"><!></span></div></section> <p class=\"ks-sub\" style=\"margin:6px 2px 16px\"> </p> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!></div> <div class=\"ks-card\" style=\"margin-bottom:16px\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!></div> <!> <div class=\"ks-grid2\"><div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!> <!></div></div> <div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2> </h2> <div class=\"ks-inline\"><div class=\"chips svelte-tr1x4p\" role=\"group\"></div> <button type=\"button\" class=\"ks-btn small\"> </button></div></div> <!></div>", 1), d0 = /* @__PURE__ */ G("<!> <!>", 1);
function f0(e, t) {
	gt(t, !0);
	let n = /* @__PURE__ */ F(""), r = /* @__PURE__ */ F(null), i = /* @__PURE__ */ F(ia([])), a = /* @__PURE__ */ F(""), o = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ F("stopped"), c = /* @__PURE__ */ F(""), l = /* @__PURE__ */ F(""), u = 0, d = [
		{
			id: "stopped",
			label: Q("filter_stopped"),
			match: (e) => [
				"deny",
				"throttle",
				"failed"
			].includes(e.action) || e.action === "challenge"
		},
		{
			id: "checks",
			label: Q("filter_checks"),
			match: (e) => [
				"challenge",
				"solved",
				"failed"
			].includes(e.action)
		},
		{
			id: "allowed",
			label: Q("filter_allowed"),
			match: (e) => ["allow", "pass"].includes(e.action)
		},
		{
			id: "all",
			label: Q("filter_all"),
			match: () => !0
		}
	], f = !1;
	async function p() {
		if (!(U(o) || document.hidden || f)) {
			f = !0;
			try {
				let e = await og(`/dashboard?since=${u}&window=300`);
				I(a, ""), I(r, e, !0);
				let t = (e.events ?? []).filter((e) => e.seq > u);
				e.running && t.length && (u = t[t.length - 1].seq, I(i, [...t.reverse(), ...U(i)].slice(0, 400), !0)), e.running && e.status?.last_seq < u && (u = 0, I(i, [], !0));
			} catch (e) {
				I(a, e.message, !0);
			} finally {
				f = !1;
			}
		}
	}
	hh(() => {
		p();
		let e = setInterval(p, 2e3);
		return () => clearInterval(e);
	});
	let m = /* @__PURE__ */ M(() => U(r)?.stats?.totals), h = /* @__PURE__ */ M(() => {
		let e = {
			reached: 0,
			checks: 0,
			solved: 0,
			blocked: 0,
			slowed: 0
		};
		for (let t of U(r)?.stats?.series ?? []) e.reached += t.allow + t.pass, e.checks += t.challenge, e.solved += t.solved, e.blocked += t.deny, e.slowed += t.throttle;
		return e.stopped = Math.max(0, e.checks - e.solved) + e.blocked + e.slowed, e;
	}), g = /* @__PURE__ */ M(() => Math.max(0, (U(m)?.challenge ?? 0) - (U(m)?.solved ?? 0)) + (U(m)?.deny ?? 0) + (U(m)?.throttle ?? 0)), _ = /* @__PURE__ */ M(() => U(r)?.stats?.reached ?? []), v = /* @__PURE__ */ M(() => U(_).reduce((e, t) => e + t.count, 0)), y = {
		pass: "reach_pass",
		default: "reach_default",
		"allow-list": "reach_allow_list",
		api: "reach_api",
		"verified-search-engines": "reach_verified",
		monitor: "reach_monitor"
	}, b = (e) => y[e] ? Q(y[e]) : e, x = (e) => ({
		home: Q("page_home"),
		search: Q("page_search"),
		record: Q("page_record"),
		api: Q("page_api"),
		account: Q("page_account")
	})[e] || Q("page_other"), S = /* @__PURE__ */ M(() => U(i).filter(d.find((e) => e.id === U(s)).match).slice(0, 120)), C = /* @__PURE__ */ M(() => U(r)?.status?.mode === "monitor"), w = /* @__PURE__ */ M(() => U(r)?.status?.mode === "off"), T = /* @__PURE__ */ M(() => new Set((U(r)?.bans ?? []).map((e) => e.net.replace(/\/(32|128)$/, ""))));
	async function E(e, t) {
		I(c, e, !0), I(l, "");
		try {
			for (await t(); f;) await new Promise((e) => setTimeout(e, 50));
			await p();
		} catch (e) {
			I(l, e.message, !0);
		} finally {
			I(c, "");
		}
	}
	let D = (e, t) => E("ban:" + e, () => sg("/bans", {
		target: e,
		ttl_secs: t * 3600,
		reason: Q("ban_reason")
	})), ee = /* @__PURE__ */ M(() => U(r)?.stats?.proxy_suspect), te = /* @__PURE__ */ M(() => U(r)?.stats?.crawler_groups || []), ne = /* @__PURE__ */ M(() => new Set(U(te).map((e) => e.user_agent))), re = (e) => E("trust", async () => {
		await t.trustProxy(e), I(n, Q("proxy_trusted", { ip: e }), !0);
	}), ie = (e) => E("unban:" + e, () => lg("/bans?target=" + encodeURIComponent(e))), ae = (e) => E("attack", () => sg("/attack", {
		on: e,
		secs: 0
	}));
	function oe(e) {
		return e.action === "solved" ? Q("why_solved") : e.action === "failed" && {
			expired: Q("why_expired"),
			replayed: Q("why_replayed"),
			wrong_answer: Q("why_wrong"),
			bad_signature: Q("why_bad_sig"),
			malformed: Q("why_malformed")
		}[e.rule] || e.rule;
	}
	var se = d0(), ce = ma(se), O = (e) => {
		var t = t1(), n = R(t, !0);
		B(() => q(n, U(a))), K(e, t);
	};
	J(ce, (e) => {
		U(a) && e(O);
	});
	var le = z(ce, 2), ue = (e) => {
		var n = n1(), r = L(n), i = R(r, !0), a = z(r, 2), o = R(a, !0), s = z(a, 2), c = R(s, !0);
		j(n), B((e, t, n) => {
			q(i, e), q(o, t), q(c, n);
		}, [
			() => Q("not_running_title"),
			() => Q("not_running_text"),
			() => Q("open_setup")
		]), W("click", s, function(...e) {
			t.goSetup?.apply(this, e);
		}), K(e, n);
	}, k = (e) => {
		var t = r1(), n = R(t, !0);
		B((e) => q(n, e), [() => Q("connecting")]), K(e, t);
	}, de = (e) => {
		var a = u0(), u = ma(a), f = (e) => {
			var n = i1(), r = L(n), i = z(r), a = R(i, !0);
			j(n), B((e, t) => {
				q(r, `${e ?? ""} `), q(a, t);
			}, [() => Q("not_connected_note"), () => Q("finish_setup")]), W("click", i, function(...e) {
				t.goSetup?.apply(this, e);
			}), K(e, n);
		}, p = (e) => {
			var t = a1(), n = L(t), r = R(n, !0), i = z(n);
			j(t), B((e, t) => {
				q(r, e), q(i, ` ${t ?? ""}`);
			}, [() => Q("monitor_title"), () => Q("monitor_text")]), K(e, t);
		}, y = (e) => {
			var t = a1(), n = L(t), r = R(n, !0), i = z(n);
			j(t), B((e, t) => {
				q(r, e), q(i, ` ${t ?? ""}`);
			}, [() => Q("off_title"), () => Q("off_text")]), K(e, t);
		};
		J(u, (e) => {
			t.setup?.status?.apache_enabled === 0 ? e(f) : U(C) ? e(p, 1) : U(w) && e(y, 2);
		});
		var E = z(u, 2), se = (e) => {
			var t = t1(), n = R(t, !0);
			B(() => q(n, U(l))), K(e, t);
		};
		J(E, (e) => {
			U(l) && e(se);
		});
		var ce = z(E, 2), O = (e) => {
			var t = o1(), r = R(t, !0);
			B(() => q(r, U(n))), K(e, t);
		};
		J(ce, (e) => {
			U(n) && e(O);
		});
		var le = z(ce, 2), ue = (e) => {
			var t = o1(), n = R(t, !0);
			B((e) => q(n, e), [() => Q("auto_trusted_note", { ip: U(r).status.auto_trusted.join(", ") })]), K(e, t);
		};
		J(le, (e) => {
			U(r).status.auto_trusted?.length && e(ue);
		});
		var k = z(le, 2), de = (e) => {
			var t = s1(), n = L(t), r = L(n), i = R(r, !0), a = z(r);
			j(n);
			var o = z(n, 2), s = R(o, !0);
			j(t), B((e, t, n) => {
				q(i, e), q(a, ` ${t ?? ""}`), o.disabled = U(c) === "trust", q(s, n);
			}, [
				() => Q("proxy_title", {
					ip: U(ee).ip,
					share: Math.round(U(ee).share * 100)
				}),
				() => Q("proxy_text"),
				() => Q("proxy_trust", { ip: U(ee).ip })
			]), W("click", o, () => re(U(ee).ip)), K(e, t);
		};
		J(k, (e) => {
			U(ee) && e(de);
		});
		var A = z(k, 2), fe = L(A), pe = L(fe), he = L(pe), ge = z(he);
		{
			let e = /* @__PURE__ */ M(() => Q("stopped_help"));
			e1(ge, { get text() {
				return U(e);
			} });
		}
		j(pe);
		var _e = z(pe, 2), et = R(_e, !0), tt = R(z(_e, 2), !0);
		j(fe);
		var nt = z(fe, 2), rt = L(nt), it = R(rt, !0), at = z(rt, 2), ot = R(at, !0), st = z(at, 2), ct = R(st, !0), lt = z(st, 2), ut = (e) => {
			var t = c1(), n = R(t, !0);
			B((e, r) => {
				Z(t, "title", e), q(n, r);
			}, [() => Q("notfound_help"), () => Q("notfound_sub", { count: pg(U(m).not_found) })]), K(e, t);
		};
		J(lt, (e) => {
			U(m)?.not_found && e(ut);
		}), j(nt);
		var dt = z(nt, 2), ft = L(dt), pt = R(ft, !0), mt = z(ft, 2), ht = R(mt, !0), gt = R(z(mt, 2), !0);
		j(dt);
		var _t = z(dt, 2), en = L(_t), tn = L(en), nn = z(tn);
		{
			let e = /* @__PURE__ */ M(() => Q("blocked_help"));
			e1(nn, { get text() {
				return U(e);
			} });
		}
		j(en);
		var rn = z(en, 2), an = R(rn, !0), on = R(z(rn, 2), !0);
		j(_t);
		var sn = z(_t, 2), cn = L(sn), ln = L(cn), un = z(ln);
		{
			let e = /* @__PURE__ */ M(() => Q("slowed_help"));
			e1(un, { get text() {
				return U(e);
			} });
		}
		j(cn);
		var dn = z(cn, 2), fn = R(dn, !0), pn = R(z(dn, 2), !0);
		j(sn);
		var N = z(sn, 2);
		let mn;
		var hn = L(N), gn = L(hn), _n = z(gn);
		{
			let e = /* @__PURE__ */ M(() => Q("attack_help"));
			e1(_n, { get text() {
				return U(e);
			} });
		}
		j(hn);
		var er = z(hn, 2), P = R(er, !0), tr = z(er, 2), nr = L(tr), rr = (e) => {
			var t = l1(), n = R(t, !0);
			B((e) => {
				t.disabled = U(c) === "attack", q(n, e);
			}, [() => Q("turn_off")]), W("click", t, () => ae(!1)), K(e, t);
		}, ir = (e) => {
			var t = mf();
			B((e) => q(t, e), [() => Q("auto_on")]), K(e, t);
		}, ar = (e) => {
			var t = l1(), n = R(t, !0);
			B((e) => {
				t.disabled = U(c) === "attack", q(n, e);
			}, [() => Q("turn_on")]), W("click", t, () => ae(!0)), K(e, t);
		};
		J(nr, (e) => {
			U(r).status.under_attack_forced ? e(rr) : U(r).status.under_attack ? e(ir, 1) : e(ar, -1);
		}), j(tr), j(N), j(A);
		var or = z(A, 2), sr = R(or, !0), cr = z(or, 2), lr = L(cr), ur = R(L(lr), !0);
		j(lr), h_(z(lr, 2), { get series() {
			return U(r).stats.series;
		} }), j(cr);
		var dr = z(cr, 2), fr = L(dr), pr = L(fr), mr = L(pr), hr = z(mr);
		{
			let e = /* @__PURE__ */ M(() => Q("reached_help"));
			e1(hr, { get text() {
				return U(e);
			} });
		}
		j(pr), j(fr);
		var gr = z(fr, 2), _r = (e) => {
			var t = r1(), n = R(t, !0);
			B((e) => q(n, e), [() => Q("reached_empty")]), K(e, t);
		}, ei = (e) => {
			var t = d1(), n = L(t);
			Y(n, 21, () => U(_), (e) => e.why + e.page, (e, t) => {
				var n = u1(), r = L(n), i = R(r, !0), a = z(r), o = R(a, !0), s = z(a), c = R(s), l = R(z(s), !0);
				j(n), B((e, t, n, r) => {
					q(i, e), q(o, t), om(c, `width:${n ?? ""}%`), q(l, r);
				}, [
					() => b(U(t).why),
					() => x(U(t).page),
					() => Math.max(2, Math.round(U(t).count / U(v) * 100)),
					() => fg(U(t).count)
				]), K(e, n);
			}), j(n), j(t), K(e, t);
		};
		J(gr, (e) => {
			U(_).length === 0 ? e(_r) : e(ei, -1);
		}), j(dr);
		var ti = z(dr, 2), ni = (e) => {
			var t = m1(), n = L(t), i = L(n), a = L(i), o = z(a);
			{
				let e = /* @__PURE__ */ M(() => Q("groups_help"));
				e1(o, { get text() {
					return U(e);
				} });
			}
			j(i), j(n);
			var s = z(n, 2), c = L(s);
			Y(c, 21, () => U(te), (e) => e.user_agent, (e, t) => {
				var n = p1(), i = L(n), a = L(i), o = R(a, !0), s = z(a, 2), c = L(s, !0), l = z(c), u = (e) => {
					var n = mf();
					B((e) => q(n, `\u00b7 ${e ?? ""}`), [() => Q("group_countries", { countries: fg(U(t).country_count) })]), K(e, n);
				};
				J(l, (e) => {
					U(t).country_count && e(u);
				}), j(s);
				var d = z(s, 2);
				Y(d, 21, () => U(t).countries, (e) => e[0], (e, t) => {
					var n = f1(), r = R(n, !0);
					B((e) => {
						Z(n, "title", e), q(r, U(t)[0]);
					}, [() => fg(U(t)[1])]), K(e, n);
				}), j(d), j(i);
				var f = z(i), p = L(f), m = R(p, !0), h = R(z(p, 2), !0);
				j(f), j(n), B((e, n, r) => {
					Z(a, "title", U(t).user_agent), q(o, U(t).user_agent), q(c, e), q(m, n), q(h, r);
				}, [
					() => Q("group_summary", {
						addresses: fg(U(t).addresses),
						networks: fg(U(t).networks)
					}),
					() => Q("group_counts", {
						requests: fg(U(t).requests),
						stopped: fg(U(t).stopped),
						solved: fg(U(t).solved)
					}),
					() => e_(U(r).stats.now - U(t).last_seen)
				]), K(e, n);
			}), j(c), j(s), j(t), B((e) => q(a, `${e ?? ""} `), [() => Q("groups_title")]), K(e, t);
		};
		J(ti, (e) => {
			U(te).length && e(ni);
		});
		var ri = z(ti, 2), ii = L(ri), ai = L(ii), oi = L(ai), si = L(oi), ci = z(si);
		{
			let e = /* @__PURE__ */ M(() => Q("top_help"));
			e1(ci, { get text() {
				return U(e);
			} });
		}
		j(oi), j(ai);
		var li = z(ai, 2), ui = (e) => {
			var t = r1(), n = R(t, !0);
			B((e) => q(n, e), [() => Q("top_empty")]), K(e, t);
		}, di = (e) => {
			var t = t0(), n = L(t), i = L(n), a = L(i), o = R(a, !0), s = z(a), l = R(s, !0), u = z(s), d = R(u, !0), f = z(u), p = R(f, !0), m = R(z(f), !0);
			me(), j(i), j(n);
			var h = z(n);
			Y(h, 21, () => U(r).stats.top_ips.slice(0, 10), (e) => e.ip, (e, t) => {
				var n = e0(), i = L(n), a = L(i), o = R(a, !0), s = z(a), l = (e) => {
					var n = f1(), r = R(n, !0);
					B(() => q(r, U(t).country)), K(e, n);
				};
				J(s, (e) => {
					U(t).country && e(l);
				});
				var u = z(s, 2), d = R(u, !0);
				j(i);
				var f = z(i), p = R(f, !0), m = z(f), h = R(m, !0), g = z(m), _ = R(g, !0), v = z(g), y = R(v, !0), b = z(v), x = L(b), S = (e) => {
					var t = h1(), n = R(t, !0);
					B((e, r) => {
						Z(t, "title", e), q(n, r);
					}, [() => Q("proxy_badge_title"), () => Q("proxy_badge")]), K(e, t);
				}, C = (e) => {
					var t = h1(), n = R(t, !0);
					B((e, r) => {
						Z(t, "title", e), q(n, r);
					}, [() => Q("group_badge_title"), () => Q("group_badge")]), K(e, t);
				}, w = /* @__PURE__ */ M(() => U(ne).has(U(t).user_agent)), E = (e) => {
					var t = g1(), n = R(t, !0);
					B((e) => q(n, e), [() => Q("badge_blocked")]), K(e, t);
				}, te = /* @__PURE__ */ M(() => U(T).has(U(t).ip)), re = (e) => {
					var n = _1(), r = R(n, !0);
					B((e, i) => {
						n.disabled = U(c) === "ban:" + U(t).ip, Z(n, "title", e), q(r, i);
					}, [() => Q("block24_title"), () => Q("block24")]), W("click", n, () => D(U(t).ip, 24)), K(e, n);
				};
				J(x, (e) => {
					U(ee)?.ip === U(t).ip ? e(S) : U(w) ? e(C, 1) : U(te) ? e(E, 2) : e(re, -1);
				}), j(b), j(n), B((e, n, r, i, a, s) => {
					q(o, U(t).ip), Z(u, "title", U(t).user_agent), q(d, e), q(p, n), q(h, r), Z(g, "title", i), q(_, a), q(y, s);
				}, [
					() => U(t).user_agent || Q("no_ua"),
					() => fg(U(t).denied),
					() => fg(U(t).throttled),
					() => Q("n_passed", { count: fg(U(t).solved) }),
					() => fg(U(t).challenged),
					() => e_(U(r).stats.now - U(t).last_seen)
				]), K(e, n);
			}), j(h), j(t), B((e, t, n, r, i) => {
				q(o, e), q(l, t), q(d, n), q(p, r), q(m, i);
			}, [
				() => Q("col_address"),
				() => Q("col_blocked"),
				() => Q("col_slowed"),
				() => Q("col_checks"),
				() => Q("col_last_seen")
			]), K(e, t);
		};
		J(li, (e) => {
			U(r).stats.top_ips.length === 0 ? e(ui) : e(di, -1);
		}), j(ii);
		var fi = z(ii, 2), F = L(fi), pi = L(F), mi = L(pi), hi = z(mi);
		{
			let e = /* @__PURE__ */ M(() => Q("bans_help"));
			e1(hi, { get text() {
				return U(e);
			} });
		}
		j(pi), j(F);
		var gi = z(F, 2), _i = (e) => {
			var t = r1(), n = R(t, !0);
			B((e) => q(n, e), [() => Q("bans_empty")]), K(e, t);
		}, ea = (e) => {
			var t = r0(), n = L(t);
			Y(n, 21, () => U(r).bans, (e) => e.net, (e, t) => {
				var n = n0(), r = L(n), i = L(r), a = R(i, !0), o = R(z(i), !0);
				j(r);
				var s = z(r), l = L(s), u = R(l, !0);
				j(s), j(n), B((e, n, r) => {
					q(a, e), q(o, n), l.disabled = U(c) === "unban:" + U(t).net, q(u, r);
				}, [
					() => U(t).net.replace(/\/(32|128)$/, ""),
					() => t_(U(t).expires),
					() => Q("unblock")
				]), W("click", l, () => ie(U(t).net)), K(e, n);
			}), j(n), j(t), K(e, t);
		};
		J(gi, (e) => {
			U(r).bans.length === 0 ? e(_i) : e(ea, -1);
		});
		var ta = z(gi, 2), na = (e) => {
			var t = a0(), n = ma(t), i = R(n, !0), a = z(n, 2), o = L(a);
			Y(o, 21, () => U(r).stats.top_rules.slice(0, 6), (e) => e.rule, (e, t) => {
				var n = i0(), r = L(n), i = R(r, !0), a = R(z(r), !0);
				j(n), B((e) => {
					q(i, U(t).rule), q(a, e);
				}, [() => fg(U(t).count)]), K(e, n);
			}), j(o), j(a), B((e) => q(i, e), [() => Q("top_rules")]), K(e, t);
		};
		J(ta, (e) => {
			U(r).stats.top_rules.length && e(na);
		}), j(fi), j(ri);
		var ra = z(ri, 2), ia = L(ra), aa = L(ia), oa = R(aa, !0), sa = z(aa, 2), ca = L(sa);
		Y(ca, 21, () => d, (e) => e.id, (e, t) => {
			var n = o0();
			let r;
			var i = R(n, !0);
			B(() => {
				Z(n, "aria-pressed", U(s) === U(t).id), r = im(n, 1, "svelte-tr1x4p", null, r, { active: U(s) === U(t).id }), q(i, U(t).label);
			}), W("click", n, () => I(s, U(t).id, !0)), K(e, n);
		}), j(ca);
		var la = z(ca, 2), ua = R(la, !0);
		j(sa), j(ia);
		var da = z(ia, 2), fa = (e) => {
			var t = r1(), n = R(t, !0);
			B((e) => q(n, e), [() => U(i).length ? Q("feed_none_kind") : Q("feed_waiting")]), K(e, t);
		}, pa = (e) => {
			var t = l0(), n = ma(t), r = L(n), i = L(r), a = L(i), o = L(a), s = R(o, !0), c = z(o), l = R(c, !0), u = z(c), d = R(u, !0), f = z(u), p = R(f, !0), m = z(f), h = R(m, !0), g = R(z(m), !0);
			j(a), j(i);
			var _ = z(i);
			Y(_, 21, () => U(S), (e) => e.seq, (e, t) => {
				let n = /* @__PURE__ */ M(() => n_[U(t).action] ?? {
					key: U(t).action,
					tone: "idle"
				});
				var r = c0(), i = L(r), a = R(i, !0), o = z(i), s = L(o), c = R(s, !0), l = z(s), u = (e) => {
					var n = f1(), r = R(n, !0);
					B(() => q(r, U(t).country)), K(e, n);
				};
				J(l, (e) => {
					U(t).country && e(u);
				}), j(o);
				var d = z(o), f = L(d), p = R(f, !0), m = z(f), h = (e) => {
					var t = s0(), n = R(t, !0);
					B((e, r) => {
						Z(t, "title", e), q(n, r);
					}, [() => Q("not_enforced_title"), () => Q("not_enforced")]), K(e, t);
				};
				J(m, (e) => {
					U(t).monitor && e(h);
				}), j(d);
				var g = z(d), _ = R(g, !0), v = z(g), y = R(v), b = z(v), x = R(b, !0);
				j(r), B((e, r, i, s, l) => {
					q(a, e), Z(o, "title", r), q(c, U(t).ip), im(f, 1, `ks-badge ${U(n).tone ?? ""}`, "svelte-tr1x4p"), q(p, i), q(_, s), Z(v, "title", `${U(t).method ?? ""} ${U(t).path ?? ""}${U(t).query ? "?" + U(t).query : ""}`), q(y, `${U(t).method ?? ""} ${U(t).path ?? ""}${U(t).query ? "?" + U(t).query : ""}`), Z(b, "title", U(t).user_agent), q(x, l);
				}, [
					() => mg(U(t).ts),
					() => U(t).forwarded ? Q("forwarded_title", { chain: U(t).forwarded }) : "",
					() => Q(U(n).key),
					() => oe(U(t)),
					() => U(t).user_agent || Q("none_sent")
				]), K(e, r);
			}), j(_), j(r), j(n);
			var v = R(z(n, 2), !0);
			B((e, t, n, r, i, a, o) => {
				q(s, e), q(l, t), q(d, n), q(p, r), q(h, i), q(g, a), q(v, o);
			}, [
				() => Q("col_time"),
				() => Q("col_address"),
				() => Q("col_outcome"),
				() => Q("col_why"),
				() => Q("col_request"),
				() => Q("col_browser"),
				() => Q("feed_note")
			]), K(e, t);
		};
		J(da, (e) => {
			U(S).length === 0 ? e(fa) : e(pa, -1);
		}), j(ra), B((e, t, n, i, a, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T, E, D) => {
			Z(A, "aria-label", e), q(he, `${t ?? ""} `), q(et, n), q(tt, i), q(it, a), q(ot, s), q(ct, c), q(pt, l), q(ht, u), q(gt, d), q(tn, `${f ?? ""} `), q(an, p), q(on, m), q(ln, `${h ?? ""} `), q(fn, g), q(pn, _), mn = im(N, 1, "tile attack svelte-tr1x4p", null, mn, { on: U(r).status.under_attack }), q(gn, `${v ?? ""} `), q(P, y), q(sr, b), q(ur, x), q(mr, `${S ?? ""} `), q(si, `${C ?? ""} `), q(mi, `${w ?? ""} `), q(oa, T), Z(ca, "aria-label", E), Z(la, "aria-pressed", U(o)), q(ua, D);
		}, [
			() => Q("tiles_label"),
			() => U(C) ? Q("tile_stopped_m") : Q("tile_stopped"),
			() => pg(U(h).stopped),
			() => Q("since_start", { count: pg(U(g)) }),
			() => Q("tile_reached"),
			() => pg(U(h).reached),
			() => Q("since_start", { count: pg((U(m)?.allow ?? 0) + (U(m)?.pass ?? 0)) }),
			() => Q("tile_checks"),
			() => pg(U(h).checks),
			() => Q("checks_sub", {
				passed: pg(U(h).solved),
				count: pg(U(m)?.challenge)
			}),
			() => Q("tile_blocked"),
			() => pg(U(h).blocked),
			() => Q("since_start", { count: pg(U(m)?.deny) }),
			() => Q("tile_slowed"),
			() => pg(U(h).slowed),
			() => Q("since_start", { count: pg(U(m)?.throttle) }),
			() => Q("tile_attack"),
			() => U(r).status.under_attack ? Q("on") : Q("off"),
			() => Q("tiles_note", { duration: gg(U(r).status.uptime_secs) }),
			() => Q("chart_title"),
			() => Q("reached_title"),
			() => Q("top_title"),
			() => Q("bans_title"),
			() => Q("feed_title"),
			() => Q("feed_show"),
			() => U(o) ? Q("resume") : Q("pause")
		]), W("click", la, () => I(o, !U(o))), K(e, a);
	};
	J(le, (e) => {
		U(r) && !U(r).running ? e(ue) : U(r) ? e(de, -1) : e(k, 1);
	}), K(e, se), _t();
}
nf(["click"]);
// src/lib/Field.svelte
var p0 = /* @__PURE__ */ G("<p class=\"hint svelte-4fnvw7\"> </p>"), m0 = /* @__PURE__ */ G("<div><div class=\"label svelte-4fnvw7\"><span> </span> <!></div> <div class=\"control svelte-4fnvw7\"><!> <!></div></div>");
function $(e, t) {
	gt(t, !0);
	let n = mh(t, "hint", 3, ""), r = mh(t, "wide", 3, !1);
	var i = m0();
	let a;
	var o = L(i), s = L(o), c = R(s, !0), l = z(s, 2), u = (e) => {
		{
			let n = /* @__PURE__ */ M(() => Q("about", { label: t.label }));
			e1(e, {
				get text() {
					return t.help;
				},
				get label() {
					return U(n);
				}
			});
		}
	};
	J(l, (e) => {
		t.help && e(u);
	}), j(o);
	var d = z(o, 2), f = L(d);
	rm(f, () => t.children);
	var p = z(f, 2), m = (e) => {
		var t = p0(), r = R(t, !0);
		B(() => q(r, n())), K(e, t);
	};
	J(p, (e) => {
		n() && e(m);
	}), j(d), j(i), B(() => {
		a = im(i, 1, "field svelte-4fnvw7", null, a, { wide: r() }), q(c, t.label);
	}), K(e, i), _t();
}
// src/lib/Lines.svelte
var h0 = /* @__PURE__ */ G("<textarea class=\"ks-textarea\" spellcheck=\"false\"></textarea>");
function g0(e, t) {
	gt(t, !0);
	let n = mh(t, "value", 31, () => ia([])), r = mh(t, "placeholder", 3, ""), i = mh(t, "rows", 3, 3), a = /* @__PURE__ */ F(ia((n() ?? []).join("\n"))), o = JSON.stringify(n() ?? []);
	cs(() => {
		let e = JSON.stringify(n() ?? []);
		e !== o && (o = e, I(a, (n() ?? []).join("\n"), !0));
	});
	var s = h0();
	(function(e) {
		k && /* @__PURE__ */ fa(e) !== null && ha(e);
	})(s), B(() => {
		Z(s, "rows", i()), Z(s, "placeholder", r()), Z(s, "aria-label", t.label), _m(s, U(a));
	}), W("input", s, function(e) {
		I(a, e.currentTarget.value, !0);
		let r = U(a).split(/[\n,]+/).map((e) => e.trim()).filter(Boolean);
		o = JSON.stringify(r), n(r), t.onchange?.(r);
	}), K(e, s), _t();
}
nf(["input"]);
// src/Settings.svelte
var _0 = /* @__PURE__ */ G("<label><input type=\"radio\" name=\"ks-mode\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), ev = /* @__PURE__ */ G("<input class=\"ks-input\" type=\"text\" maxlength=\"80\"/>"), tv = /* @__PURE__ */ G("<input class=\"ks-input\" type=\"text\"/>"), nv = /* @__PURE__ */ G("<option> </option>"), rv = /* @__PURE__ */ G("<select class=\"ks-select\"><!><!></select>"), iv = /* @__PURE__ */ G("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"0.1\" max=\"365\" step=\"0.5\"/> <span> </span></div>"), av = /* @__PURE__ */ G("<div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div>"), ov = /* @__PURE__ */ G("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span> </span></div>"), sv = /* @__PURE__ */ G("<!> <div class=\"switchrow svelte-1v8xn86\" style=\"margin-top:8px\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div>", 1), cv = /* @__PURE__ */ G("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"30\"/><span> </span></div>"), lv = /* @__PURE__ */ G("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\" max=\"5000\"/><span> </span></div>"), uv = /* @__PURE__ */ G("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\"/><span> </span><span class=\"ks-sub\"> </span></div>"), dv = /* @__PURE__ */ G("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"modes svelte-1v8xn86\" role=\"radiogroup\"></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!> <!> <p class=\"ks-note\"> </p></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!></div>", 1);
function fv(e, t) {
	gt(t, !0);
	let n = [], r = mh(t, "draft", 15), i = [
		{
			id: "monitor",
			title: Q("mode_monitor"),
			text: Q("mode_monitor_text")
		},
		{
			id: "enforce",
			title: Q("mode_enforce"),
			text: Q("mode_enforce_text")
		},
		{
			id: "off",
			title: Q("mode_off"),
			text: Q("mode_off_text")
		}
	], a = [
		{
			bits: 14,
			label: Q("level_14")
		},
		{
			bits: 16,
			label: Q("level_16")
		},
		{
			bits: 18,
			label: Q("level_18")
		},
		{
			bits: 20,
			label: Q("level_20")
		}
	], o = [
		{
			name: "catalog-check",
			label: Q("sw_catalog_check")
		},
		{
			name: "ai-crawlers",
			label: Q("sw_ai")
		},
		{
			name: "verified-search-engines",
			label: Q("sw_search_engines")
		},
		{
			name: "scripted-clients",
			label: Q("sw_scripted")
		},
		{
			name: "no-user-agent",
			label: Q("sw_no_ua")
		},
		{
			name: "facet-explosion",
			label: Q("sw_facets")
		},
		{
			name: "deep-paging",
			label: Q("sw_deep_paging")
		}
	], s = (e) => "rule_" + e.name.replaceAll("-", "_"), c = (e, t) => !eg.startsWith("en") && tg(s(e)) ? Q(s(e)) : e.description || t.label, l = (e) => r().rules?.find((t) => t.name === e), u = (e) => r().rate_limits?.find((t) => t.name === e), d = (e) => Math.round(e.requests / e.per_secs * 60);
	function f(e, t) {
		let n = Math.max(1, Math.round(Number(t) || 1)), r = e.burst && e.requests ? e.burst / e.requests : .5;
		e.requests = n, e.per_secs = 60, e.burst = Math.max(1, Math.round(n * r));
	}
	let p = /* @__PURE__ */ M(() => Math.round(r().challenge.cookie_ttl_secs / 86400 * 10) / 10), m = /* @__PURE__ */ M(() => !a.some((e) => e.bits === r().challenge.difficulty));
	var h = dv(), g = ma(h), _ = L(g), v = R(L(_), !0);
	j(_);
	var y = z(_, 2);
	Y(y, 21, () => i, (e) => e.id, (e, t) => {
		var i = _0();
		let a;
		var o = L(i);
		X(o);
		var s, c = z(o, 2), l = R(c, !0), u = R(z(c, 2), !0);
		j(i), B(() => {
			a = im(i, 1, "mode svelte-1v8xn86", null, a, { active: r().server.mode === U(t).id }), s !== (s = U(t).id) && (o.value = (o.__value = s) ?? ""), q(l, U(t).title), q(u, U(t).text);
		}), oh(n, [], o, () => (U(t).id, r().server.mode), (e) => r(r().server.mode = e, !0)), K(e, i);
	}), j(y), j(g);
	var b = z(g, 2), x = L(b), S = L(x), C = R(S, !0), w = R(z(S), !0);
	j(x);
	var T = z(x, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_brand")), t = /* @__PURE__ */ M(() => Q("f_brand_help"));
		$(T, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var n = ev();
				X(n), ih(n, () => r().challenge.brand, (e) => r(r().challenge.brand = e, !0)), K(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var E = z(T, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_logo")), t = /* @__PURE__ */ M(() => Q("f_logo_help"));
		$(E, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var n = tv();
				X(n), B((e) => Z(n, "placeholder", e), [() => Q("none")]), ih(n, () => r().challenge.logo_url, (e) => r(r().challenge.logo_url = e, !0)), K(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var D = z(E, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_difficulty")), t = /* @__PURE__ */ M(() => Q("f_difficulty_help"));
		$(D, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var n = rv(), i = L(n);
				Y(i, 17, () => a, (e) => e.bits, (e, t) => {
					var n = nv(), r = R(n, !0), i = {};
					B(() => {
						q(r, U(t).label), i !== (i = U(t).bits) && (n.value = (n.__value = i) ?? "");
					}), K(e, n);
				});
				var o = z(i), s = (e) => {
					var t = nv(), n = R(t, !0), i = {};
					B((e) => {
						q(n, e), i !== (i = r().challenge.difficulty) && (t.value = (t.__value = i) ?? "");
					}, [() => Q("level_custom", { level: r().challenge.difficulty })]), K(e, t);
				};
				J(o, (e) => {
					U(m) && e(s);
				}), j(n);
				var c;
				um(n), B(() => {
					c !== (c = r().challenge.difficulty) && (n.value = (n.__value = c) ?? "", lm(n, c));
				}), W("change", n, (e) => r(r().challenge.difficulty = Number(e.currentTarget.value), !0)), K(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var ee = z(D, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_remember")), t = /* @__PURE__ */ M(() => Q("f_remember_help"));
		$(ee, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var n = iv(), i = L(n);
				X(i);
				var a = R(z(i, 2), !0);
				j(n), B((e) => {
					_m(i, U(p)), q(a, e);
				}, [() => Q("unit_days")]), W("change", i, (e) => r(r().challenge.cookie_ttl_secs = Math.max(600, Math.round(Number(e.currentTarget.value) * 86400)), !0)), K(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	j(b);
	var te = z(b, 2), ne = L(te), re = R(L(ne), !0);
	j(ne), Y(z(ne, 2), 17, () => o, (e) => e.name, (e, t) => {
		let n = /* @__PURE__ */ M(() => l(U(t).name));
		var r = hf(), i = ma(r), a = (e) => {
			var r = av(), i = L(r), a = L(i);
			X(a);
			var o = R(z(a, 4), !0);
			j(i);
			var s = z(i, 2);
			{
				let e = /* @__PURE__ */ M(() => c(U(n), U(t))), r = /* @__PURE__ */ M(() => Q("about", { label: U(t).label }));
				e1(s, {
					get text() {
						return U(e);
					},
					get label() {
						return U(r);
					}
				});
			}
			j(r), B(() => q(o, U(t).label)), sh(a, () => U(n).enabled, (e) => U(n).enabled = e), K(e, r);
		};
		J(i, (e) => {
			U(n) && e(a);
		}), K(e, r);
	}), j(te);
	var ie = z(te, 2), ae = L(ie), oe = L(ae), se = R(oe, !0), ce = R(z(oe), !0);
	j(ae);
	var O = z(ae, 2), le = (e) => {
		{
			let t = /* @__PURE__ */ M(() => Q("f_searches")), n = /* @__PURE__ */ M(() => Q("f_searches_help"));
			$(e, {
				get label() {
					return U(t);
				},
				get help() {
					return U(n);
				},
				children: (e, t) => {
					var n = ov(), r = L(n);
					X(r);
					var i = R(z(r), !0);
					j(n), B((e, t) => {
						_m(r, e), q(i, t);
					}, [() => d(u("search")), () => Q("unit_per_minute")]), W("change", r, (e) => f(u("search"), e.currentTarget.value)), K(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, ue = /* @__PURE__ */ M(() => u("search"));
	J(O, (e) => {
		U(ue) && e(le);
	});
	var k = z(O, 2), de = (e) => {
		{
			let t = /* @__PURE__ */ M(() => Q("f_records")), n = /* @__PURE__ */ M(() => Q("f_records_help"));
			$(e, {
				get label() {
					return U(t);
				},
				get help() {
					return U(n);
				},
				children: (e, t) => {
					var n = ov(), r = L(n);
					X(r);
					var i = R(z(r), !0);
					j(n), B((e, t) => {
						_m(r, e), q(i, t);
					}, [() => d(u("catalog")), () => Q("unit_per_minute")]), W("change", r, (e) => f(u("catalog"), e.currentTarget.value)), K(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, A = /* @__PURE__ */ M(() => u("catalog"));
	J(k, (e) => {
		U(A) && e(de);
	});
	var fe = z(k, 2), pe = (e) => {
		{
			let t = /* @__PURE__ */ M(() => Q("f_everything")), n = /* @__PURE__ */ M(() => Q("f_everything_help"));
			$(e, {
				get label() {
					return U(t);
				},
				get help() {
					return U(n);
				},
				children: (e, t) => {
					var n = ov(), r = L(n);
					X(r);
					var i = R(z(r), !0);
					j(n), B((e, t) => {
						_m(r, e), q(i, t);
					}, [() => d(u("everything")), () => Q("unit_per_minute")]), W("change", r, (e) => f(u("everything"), e.currentTarget.value)), K(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, me = /* @__PURE__ */ M(() => u("everything"));
	J(fe, (e) => {
		U(me) && e(pe);
	}), j(ie);
	var he = z(ie, 2), ge = L(he), _e = R(L(ge), !0);
	j(ge);
	var et = z(ge, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_allow")), t = /* @__PURE__ */ M(() => Q("f_allow_help")), n = /* @__PURE__ */ M(() => Q("one_per_line"));
		$(et, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			get hint() {
				return U(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ M(() => Q("allow_label"));
					g0(e, {
						placeholder: "192.0.2.0/24",
						get label() {
							return U(t);
						},
						get value() {
							return r().policy.allow_cidrs;
						},
						set value(e) {
							r(r().policy.allow_cidrs = e, !0);
						}
					});
				}
			},
			$$slots: { default: !0 }
		});
	}
	var tt = z(et, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_relays")), t = /* @__PURE__ */ M(() => Q("f_relays_help")), n = /* @__PURE__ */ M(() => Q("one_per_line"));
		$(tt, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			get hint() {
				return U(n);
			},
			children: (e, t) => {
				var n = sv(), i = ma(n);
				{
					let e = /* @__PURE__ */ M(() => Q("f_relays"));
					g0(i, {
						placeholder: "10.0.0.5",
						get label() {
							return U(e);
						},
						get value() {
							return r().client_ip.trusted_proxies;
						},
						set value(e) {
							r(r().client_ip.trusted_proxies = e, !0);
						}
					});
				}
				var a = z(i, 2), o = L(a), s = L(o);
				X(s);
				var c = R(z(s, 4), !0);
				j(o);
				var l = z(o, 2);
				{
					let e = /* @__PURE__ */ M(() => Q("auto_relay_help"));
					e1(l, { get text() {
						return U(e);
					} });
				}
				j(a), B((e) => {
					eh(s, r().client_ip.auto_trust_relay !== !1), q(c, e);
				}, [() => Q("auto_relay")]), W("change", s, (e) => r(r().client_ip.auto_trust_relay = e.currentTarget.checked, !0)), K(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var nt = z(tt, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_deny")), t = /* @__PURE__ */ M(() => Q("f_deny_help")), n = /* @__PURE__ */ M(() => Q("one_per_line"));
		$(nt, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			get hint() {
				return U(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ M(() => Q("deny_label"));
					g0(e, {
						placeholder: "203.0.113.0/24",
						get label() {
							return U(t);
						},
						get value() {
							return r().policy.deny_cidrs;
						},
						set value(e) {
							r(r().policy.deny_cidrs = e, !0);
						}
					});
				}
			},
			$$slots: { default: !0 }
		});
	}
	j(he);
	var rt = z(he, 2), it = L(rt), at = L(it), ot = R(at, !0), st = R(z(at), !0);
	j(it);
	var ct = z(it, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_block_countries")), t = /* @__PURE__ */ M(() => Q("f_block_countries_help")), n = /* @__PURE__ */ M(() => Q("cc_hint"));
		$(ct, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			get hint() {
				return U(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ M(() => Q("f_block_countries"));
					g0(e, {
						placeholder: "FR",
						get label() {
							return U(t);
						},
						get value() {
							return r().policy.block_countries;
						},
						set value(e) {
							r(r().policy.block_countries = e, !0);
						}
					});
				}
			},
			$$slots: { default: !0 }
		});
	}
	var lt = z(ct, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_check_countries")), t = /* @__PURE__ */ M(() => Q("f_check_countries_help")), n = /* @__PURE__ */ M(() => Q("cc_hint"));
		$(lt, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			get hint() {
				return U(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ M(() => Q("f_check_countries"));
					g0(e, {
						placeholder: "FR",
						get label() {
							return U(t);
						},
						get value() {
							return r().policy.check_countries;
						},
						set value(e) {
							r(r().policy.check_countries = e, !0);
						}
					});
				}
			},
			$$slots: { default: !0 }
		});
	}
	var ut = R(z(lt, 2), !0);
	j(rt);
	var dt = z(rt, 2), ft = L(dt), pt = R(L(ft), !0);
	j(ft);
	var mt = z(ft, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_hist_days")), t = /* @__PURE__ */ M(() => Q("f_hist_days_help"));
		$(mt, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var n = cv(), i = L(n);
				X(i);
				var a = R(z(i), !0);
				j(n), B((e) => {
					_m(i, r().events?.history_days ?? 5), q(a, e);
				}, [() => Q("unit_days")]), W("input", i, (e) => {
					r(r().events ??= {}, !0), r(r().events.history_days = Number(e.currentTarget.value), !0);
				}), K(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var ht = z(mt, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_hist_mb")), t = /* @__PURE__ */ M(() => Q("f_hist_mb_help"));
		$(ht, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var n = lv(), i = L(n);
				X(i);
				var a = R(z(i), !0);
				j(n), B((e) => {
					_m(i, r().events?.history_mb ?? 100), q(a, e);
				}, [() => Q("unit_mb")]), W("input", i, (e) => {
					r(r().events ??= {}, !0), r(r().events.history_mb = Number(e.currentTarget.value), !0);
				}), K(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	j(dt);
	var en = z(dt, 2), tn = L(en), nn = R(L(tn), !0);
	j(tn);
	var rn = z(tn, 2), an = L(rn), on = L(an);
	X(on);
	var sn = R(z(on, 4), !0);
	j(an);
	var cn = z(an, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("attack_auto_help"));
		e1(cn, { get text() {
			return U(e);
		} });
	}
	j(rn);
	var ln = z(rn, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_spike")), t = /* @__PURE__ */ M(() => Q("f_spike_help"));
		$(ln, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var n = uv(), i = L(n);
				X(i);
				var a = z(i), o = R(a, !0), s = R(z(a), !0);
				j(n), B((e, t) => {
					i.disabled = !r().adaptive.enabled, q(o, e), q(s, t);
				}, [() => Q("unit_rps"), () => Q("spike_min")]), ih(i, () => r().adaptive.hot_rps_threshold, (e) => r(r().adaptive.hot_rps_threshold = e, !0)), K(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	j(en), B((e, t, n, r, i, a, o, s, c, l, u, d, f, p) => {
		q(v, e), Z(y, "aria-label", t), q(C, n), q(w, r), q(re, i), q(se, a), q(ce, o), q(_e, s), q(ot, c), q(st, l), q(ut, u), q(pt, d), q(nn, f), q(sn, p);
	}, [
		() => Q("protection"),
		() => Q("protection_mode"),
		() => Q("check_title"),
		() => Q("check_sub"),
		() => Q("look_for"),
		() => Q("speed_limits"),
		() => Q("speed_sub"),
		() => Q("networks"),
		() => Q("countries_title"),
		() => Q("countries_sub"),
		() => Q("countries_note"),
		() => Q("hist_title"),
		() => Q("attack_title"),
		() => Q("attack_auto")
	]), sh(on, () => r().adaptive.enabled, (e) => r(r().adaptive.enabled = e, !0)), K(e, h), _t();
}
nf(["change", "input"]);
// src/Advanced.svelte
var pv = /* @__PURE__ */ G("<input class=\"ks-input mono\" type=\"text\"/>"), mv = /* @__PURE__ */ G("<input class=\"ks-input\" style=\"max-width:100%\" type=\"text\"/>"), hv = /* @__PURE__ */ G("<option> </option>"), gv = /* @__PURE__ */ G("<input class=\"ks-input num\" type=\"number\"/><span> </span>", 1), _v = /* @__PURE__ */ G("<select class=\"ks-select\" style=\"max-width:200px\"></select>"), ey = /* @__PURE__ */ G("<div class=\"ks-inline\"><select class=\"ks-select\" style=\"max-width:200px\"></select> <!></div>"), ty = /* @__PURE__ */ G("<input class=\"ks-input mono\" style=\"max-width:100%\" type=\"text\"/>"), ny = /* @__PURE__ */ G("<div class=\"opts svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label></div>"), ry = /* @__PURE__ */ G("<div class=\"edit svelte-2kdfzl\"><!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <button type=\"button\" class=\"ks-btn danger\"> </button></div>"), iy = /* @__PURE__ */ G("<div><div class=\"row svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span></label> <button type=\"button\" class=\"name svelte-2kdfzl\"><span class=\"n svelte-2kdfzl\"> </span> <span class=\"sum svelte-2kdfzl\"> </span></button> <span> </span> <span class=\"order svelte-2kdfzl\"><button type=\"button\" class=\"ks-btn small\">\u2191</button> <button type=\"button\" class=\"ks-btn small\">\u2193</button></span></div> <!></div>"), ay = /* @__PURE__ */ G("<tr><td><input class=\"ks-input mono\" style=\"min-width:130px\" type=\"text\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"1\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"1\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"0\"/></td><td><select class=\"ks-select\" style=\"min-width:110px\"><option> </option><option> </option></select></td><td><select class=\"ks-select\" style=\"min-width:140px\"><option> </option><option> </option></select></td><td><input class=\"ks-input num\" style=\"max-width:70px\" type=\"number\" min=\"1\"/></td><td><button type=\"button\" class=\"ks-btn small danger\"> </button></td></tr>"), oy = /* @__PURE__ */ G("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span> </span></div>"), sy = /* @__PURE__ */ G("<div class=\"ks-inline\"><span>/</span><input class=\"ks-input num\" type=\"number\" min=\"8\" max=\"32\"/></div>"), cy = /* @__PURE__ */ G("<div class=\"ks-inline\"><span>/</span><input class=\"ks-input num\" type=\"number\" min=\"16\" max=\"128\"/></div>"), ly = /* @__PURE__ */ G("<input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"32\"/>"), uy = /* @__PURE__ */ G("<select class=\"ks-select\" style=\"max-width:220px\"><option> </option><option> </option><option> </option></select>"), dy = /* @__PURE__ */ G("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"30\"/><span> </span></div>"), fy = /* @__PURE__ */ G("<input class=\"ks-input mono\" style=\"max-width:220px\" type=\"text\"/>"), py = /* @__PURE__ */ G("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"10\"/><span> </span></div>"), my = /* @__PURE__ */ G("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"100\" max=\"50000\"/><span> </span></div>"), hy = /* @__PURE__ */ G("<div class=\"ks-inline\"><span> </span><input class=\"ks-input num\" type=\"number\" min=\"1\"/></div>"), gy = /* @__PURE__ */ G("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\"/><span> </span></div>"), _y = /* @__PURE__ */ G("<div class=\"ks-note\" style=\"margin-bottom:16px\"> </div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <div class=\"rules svelte-2kdfzl\"></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <div style=\"overflow-x:auto\"><table class=\"ks-table limits svelte-2kdfzl\"><thead><tr><th> </th><th> <!></th><th> </th><th> <!></th><th> <!></th><th> <!></th><th> <!></th><th></th></tr></thead><tbody></tbody></table></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"switchline svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <!></div> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn danger\"> </button></div> <p class=\"ks-sub\"> </p></div>", 1);
function e2(e, t) {
	gt(t, !0);
	let n = mh(t, "draft", 15), r = /* @__PURE__ */ F(-1), i = [
		{
			id: "allow",
			label: Q("a_allow"),
			help: Q("a_allow_help")
		},
		{
			id: "deny",
			label: Q("a_deny"),
			help: Q("a_deny_help")
		},
		{
			id: "challenge",
			label: Q("a_challenge"),
			help: Q("a_challenge_help")
		},
		{
			id: "weigh",
			label: Q("a_weigh"),
			help: Q("a_weigh_help")
		},
		{
			id: "limit",
			label: Q("a_limit"),
			help: Q("a_limit_help")
		}
	], a = (e) => i.find((t) => t.id === e)?.label ?? e;
	function o(e, t) {
		let i = e + t;
		if (i < 0 || i >= n().rules.length) return;
		let [a] = n().rules.splice(e, 1);
		n().rules.splice(i, 0, a), I(r, U(r) === e ? i : U(r) === i ? e : U(r), !0);
	}
	let s = (e) => n().rules.some((t) => t.action === "limit" && t.limit === e), c = (e, t) => e[t] ?? "";
	function l(e, t, n) {
		n.trim() === "" ? delete e[t] : e[t] = n;
	}
	function u(e, t, n) {
		n.length === 0 ? delete e[t] : e[t] = n;
	}
	function d(e) {
		let t = [];
		return e.path_prefix?.length && t.push(Q("sum_path", { paths: e.path_prefix.join(", ") })), e.path_regex && t.push(Q("sum_path_regex")), e.query_regex && t.push(Q("sum_query")), e.query_param_min && t.push(Q("sum_param", {
			name: e.query_param_min.name,
			min: e.query_param_min.min
		})), e.user_agent_regex && t.push(Q("sum_ua")), e.user_agent_missing && t.push(Q("sum_no_ua")), e.cidrs?.length && t.push(Q("sum_networks", { count: e.cidrs.length })), e.countries?.length && t.push(Q("sum_country", { list: e.countries.join(", ") })), e.verify_dns_suffixes?.length && t.push(Q("sum_dns")), e.only_under_attack && t.push(Q("sum_attack")), t.length ? t.join("; ") : Q("sum_every");
	}
	var f = _y(), p = ma(f), m = R(p, !0), h = z(p, 2), g = L(h), _ = L(g), v = L(_), y = z(v);
	{
		let e = /* @__PURE__ */ M(() => Q("rules_help"));
		e1(y, { get text() {
			return U(e);
		} });
	}
	j(_);
	var b = z(_, 2), x = R(b, !0);
	j(g);
	var S = z(g, 2);
	Y(S, 22, () => n().rules, (e) => e, (e, t, s) => {
		var f = iy();
		let p;
		var m = L(f), h = L(m), g = L(h);
		X(g), me(2), j(h);
		var _ = z(h, 2), v = L(_), y = R(v, !0), b = R(z(v, 2), !0);
		j(_);
		var x = z(_, 2), S = R(x), C = z(x, 2), w = L(C), T = z(w, 2);
		j(C), j(m);
		var E = z(m, 2), D = (e) => {
			var a = ry(), o = L(a);
			{
				let e = /* @__PURE__ */ M(() => Q("f_name")), n = /* @__PURE__ */ M(() => Q("f_name_help"));
				$(o, {
					get label() {
						return U(e);
					},
					get help() {
						return U(n);
					},
					children: (e, n) => {
						var r = pv();
						X(r), ih(r, () => t.name, (e) => t.name = e), K(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var d = z(o, 2);
			{
				let e = /* @__PURE__ */ M(() => Q("f_expl")), n = /* @__PURE__ */ M(() => Q("f_expl_help"));
				$(d, {
					get label() {
						return U(e);
					},
					get help() {
						return U(n);
					},
					children: (e, n) => {
						var r = mv();
						X(r), ih(r, () => t.description, (e) => t.description = e), K(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var f = z(d, 2);
			{
				let e = /* @__PURE__ */ M(() => Q("f_action")), r = /* @__PURE__ */ M(() => i.map((e) => `${e.label}: ${e.help}`).join(" "));
				$(f, {
					get label() {
						return U(e);
					},
					get help() {
						return U(r);
					},
					children: (e, r) => {
						var a = ey(), o = L(a);
						Y(o, 21, () => i, (e) => e.id, (e, t) => {
							var n = hv(), r = R(n, !0), i = {};
							B(() => {
								q(r, U(t).label), i !== (i = U(t).id) && (n.value = (n.__value = i) ?? "");
							}), K(e, n);
						}), j(o), um(o);
						var s = z(o, 2), c = (e) => {
							var n = gv(), r = ma(n);
							X(r);
							var i = R(z(r), !0);
							B((e, t) => {
								Z(r, "aria-label", e), q(i, t);
							}, [() => Q("suspicion_aria"), () => Q("unit_points")]), ih(r, () => t.weight, (e) => t.weight = e), K(e, n);
						}, l = (e) => {
							var r = _v();
							Y(r, 20, () => n().rate_limits, (e) => e, (e, t) => {
								var n = hv(), r = R(n, !0), i = {};
								B(() => {
									q(r, t.name), i !== (i = t.name) && (n.value = (n.__value = i) ?? "");
								}), K(e, n);
							}), j(r), um(r), B((e) => Z(r, "aria-label", e), [() => Q("limit_aria")]), dm(r, () => t.limit, (e) => t.limit = e), K(e, r);
						};
						J(s, (e) => {
							t.action === "weigh" ? e(c) : t.action === "limit" && e(l, 1);
						}), j(a), dm(o, () => t.action, (e) => t.action = e), K(e, a);
					},
					$$slots: { default: !0 }
				});
			}
			var p = z(f, 2);
			{
				let e = /* @__PURE__ */ M(() => Q("f_prefix")), n = /* @__PURE__ */ M(() => Q("f_prefix_help"));
				$(p, {
					get label() {
						return U(e);
					},
					get help() {
						return U(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ M(() => t.path_prefix ?? []), r = /* @__PURE__ */ M(() => Q("prefix_label")), i = /* @__PURE__ */ M(() => Q("any_page"));
							g0(e, {
								get value() {
									return U(n);
								},
								onchange: (e) => u(t, "path_prefix", e),
								rows: 2,
								get label() {
									return U(r);
								},
								get placeholder() {
									return U(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var m = z(p, 2);
			{
				let e = /* @__PURE__ */ M(() => Q("f_path_re")), n = /* @__PURE__ */ M(() => Q("f_path_re_help"));
				$(m, {
					get label() {
						return U(e);
					},
					get help() {
						return U(n);
					},
					children: (e, n) => {
						var r = ty();
						X(r), B((e, t) => {
							Z(r, "placeholder", e), _m(r, t);
						}, [() => Q("any"), () => c(t, "path_regex")]), W("input", r, (e) => l(t, "path_regex", e.currentTarget.value)), K(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var h = z(m, 2);
			{
				let e = /* @__PURE__ */ M(() => Q("f_query_re")), n = /* @__PURE__ */ M(() => Q("f_query_re_help"));
				$(h, {
					get label() {
						return U(e);
					},
					get help() {
						return U(n);
					},
					children: (e, n) => {
						var r = ty();
						X(r), B((e, t) => {
							Z(r, "placeholder", e), _m(r, t);
						}, [() => Q("any"), () => c(t, "query_regex")]), W("input", r, (e) => l(t, "query_regex", e.currentTarget.value)), K(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var g = z(h, 2);
			{
				let e = /* @__PURE__ */ M(() => Q("f_ua_re")), n = /* @__PURE__ */ M(() => Q("f_ua_re_help"));
				$(g, {
					get label() {
						return U(e);
					},
					get help() {
						return U(n);
					},
					children: (e, n) => {
						var r = ty();
						X(r), B((e, t) => {
							Z(r, "placeholder", e), _m(r, t);
						}, [() => Q("any"), () => c(t, "user_agent_regex")]), W("input", r, (e) => l(t, "user_agent_regex", e.currentTarget.value)), K(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var _ = z(g, 2);
			{
				let e = /* @__PURE__ */ M(() => Q("f_networks")), n = /* @__PURE__ */ M(() => Q("f_networks_help"));
				$(_, {
					get label() {
						return U(e);
					},
					get help() {
						return U(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ M(() => t.cidrs ?? []), r = /* @__PURE__ */ M(() => Q("f_networks")), i = /* @__PURE__ */ M(() => Q("everyone"));
							g0(e, {
								get value() {
									return U(n);
								},
								onchange: (e) => u(t, "cidrs", e),
								rows: 2,
								get label() {
									return U(r);
								},
								get placeholder() {
									return U(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var v = z(_, 2);
			{
				let e = /* @__PURE__ */ M(() => Q("f_dns")), n = /* @__PURE__ */ M(() => Q("f_dns_help"));
				$(v, {
					get label() {
						return U(e);
					},
					get help() {
						return U(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ M(() => t.verify_dns_suffixes ?? []), r = /* @__PURE__ */ M(() => Q("dns_label")), i = /* @__PURE__ */ M(() => Q("not_required"));
							g0(e, {
								get value() {
									return U(n);
								},
								onchange: (e) => u(t, "verify_dns_suffixes", e),
								rows: 2,
								get label() {
									return U(r);
								},
								get placeholder() {
									return U(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var y = z(v, 2);
			{
				let e = /* @__PURE__ */ M(() => Q("f_options"));
				$(y, {
					get label() {
						return U(e);
					},
					children: (e, n) => {
						var r = ny(), i = L(r), a = L(i);
						X(a);
						var o = R(z(a, 2), !0);
						j(i);
						var s = z(i, 2), c = L(s);
						X(c);
						var l = R(z(c, 2), !0);
						j(s);
						var u = z(s, 2), d = L(u);
						X(d);
						var f = R(z(d, 2), !0);
						j(u);
						var p = z(u, 2), m = L(p);
						X(m);
						var h = R(z(m, 2), !0);
						j(p), j(r), B((e, n, r, i) => {
							eh(a, !!t.user_agent_missing), q(o, e), eh(c, !!t.only_under_attack), q(l, n), eh(d, !!t.hot), q(f, r), eh(m, !!t.negate), q(h, i);
						}, [
							() => Q("opt_no_ua"),
							() => Q("opt_attack"),
							() => Q("opt_hot"),
							() => Q("opt_negate")
						]), W("change", a, (e) => t.user_agent_missing = e.currentTarget.checked), W("change", c, (e) => t.only_under_attack = e.currentTarget.checked), W("change", d, (e) => t.hot = e.currentTarget.checked), W("change", m, (e) => t.negate = e.currentTarget.checked), K(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var b = z(y, 2), x = R(b, !0);
			j(a), B((e) => q(x, e), [() => Q("delete_rule")]), W("click", b, () => function(e) {
				n().rules.splice(e, 1), I(r, -1);
			}(U(s))), K(e, a);
		};
		J(E, (e) => {
			U(r) === U(s) && e(D);
		}), j(f), B((e, i, a, o, c, l) => {
			p = im(f, 1, "rule svelte-2kdfzl", null, p, {
				off: !t.enabled,
				open: U(r) === U(s)
			}), Z(h, "title", e), Z(g, "aria-label", i), Z(_, "aria-expanded", U(r) === U(s)), q(y, t.name), q(b, a), im(x, 1, `ks-badge ${t.action === "allow" ? "ok" : t.action === "deny" ? "stop" : t.action === "challenge" ? "check" : "idle"}`), q(S, `${o ?? ""}${t.action === "weigh" ? ` ${t.weight > 0 ? "+" : ""}${t.weight ?? 0}` : ""}${t.action === "limit" ? `: ${t.limit ?? "?"}` : ""}`), w.disabled = U(s) === 0, Z(w, "aria-label", c), T.disabled = U(s) === n().rules.length - 1, Z(T, "aria-label", l);
		}, [
			() => t.enabled ? Q("on") : Q("off"),
			() => Q("rule_enabled", { name: t.name }),
			() => d(t),
			() => a(t.action),
			() => Q("move_up"),
			() => Q("move_down")
		]), sh(g, () => t.enabled, (e) => t.enabled = e), W("click", _, () => I(r, U(r) === U(s) ? -1 : U(s), !0)), W("click", w, () => o(U(s), -1)), W("click", T, () => o(U(s), 1)), K(e, f);
	}), j(S), j(h);
	var C = z(h, 2), w = L(C), T = L(w), E = L(T), D = z(E);
	{
		let e = /* @__PURE__ */ M(() => Q("limits_help"));
		e1(D, { get text() {
			return U(e);
		} });
	}
	j(T);
	var ee = z(T, 2), te = R(ee, !0);
	j(w);
	var ne = z(w, 2), re = L(ne), ie = L(re), ae = L(ie), oe = L(ae), se = R(oe, !0), ce = z(oe), O = L(ce), le = z(O);
	{
		let e = /* @__PURE__ */ M(() => Q("col_requests_help"));
		e1(le, { get text() {
			return U(e);
		} });
	}
	j(ce);
	var ue = z(ce), k = R(ue, !0), de = z(ue), A = L(de), fe = z(A);
	{
		let e = /* @__PURE__ */ M(() => Q("col_burst_help"));
		e1(fe, { get text() {
			return U(e);
		} });
	}
	j(de);
	var pe = z(de), he = L(pe), ge = z(he);
	{
		let e = /* @__PURE__ */ M(() => Q("col_key_help"));
		e1(ge, { get text() {
			return U(e);
		} });
	}
	j(pe);
	var _e = z(pe), et = L(_e), tt = z(et);
	{
		let e = /* @__PURE__ */ M(() => Q("col_exceed_help"));
		e1(tt, { get text() {
			return U(e);
		} });
	}
	j(_e);
	var nt = z(_e), rt = L(nt), it = z(rt);
	{
		let e = /* @__PURE__ */ M(() => Q("col_mult_help"));
		e1(it, { get text() {
			return U(e);
		} });
	}
	j(nt), me(), j(ae), j(ie);
	var at = z(ie);
	Y(at, 22, () => n().rate_limits, (e) => e, (e, t, r) => {
		var i = ay(), a = L(i), o = L(a);
		X(o), j(a);
		var c = z(a), l = L(c);
		X(l), j(c);
		var u = z(c), d = L(u);
		X(d), j(u);
		var f = z(u), p = L(f);
		X(p), j(f);
		var m = z(f), h = L(m), g = L(h), _ = R(g, !0);
		g.value = g.__value = "ip";
		var v = z(g), y = R(v, !0);
		v.value = v.__value = "subnet", j(h), um(h), j(m);
		var b = z(m), x = L(b), S = L(x), C = R(S, !0);
		S.value = S.__value = "challenge";
		var w = z(S), T = R(w, !0);
		w.value = w.__value = "block", j(x), um(x), j(b);
		var E = z(b), D = L(E);
		X(D), j(E);
		var ee = z(E), te = L(ee), ne = R(te, !0);
		j(ee), j(i), B((e, t, n, r, i, a, s, c, u, f, m, g, v, b) => {
			Z(o, "aria-label", e), Z(l, "aria-label", t), Z(d, "aria-label", n), Z(p, "aria-label", r), Z(h, "aria-label", i), q(_, a), q(y, s), Z(x, "aria-label", c), q(C, u), q(T, f), Z(D, "aria-label", m), te.disabled = g, Z(te, "title", v), q(ne, b);
		}, [
			() => Q("limit_name"),
			() => Q("requests_aria"),
			() => Q("period_aria"),
			() => Q("burst_aria"),
			() => Q("key_aria"),
			() => Q("per_address"),
			() => Q("per_network"),
			() => Q("exceed_aria"),
			() => Q("exceed_check"),
			() => Q("exceed_slow"),
			() => Q("mult_aria"),
			() => s(t.name),
			() => s(t.name) ? Q("limit_in_use") : Q("delete"),
			() => Q("delete_btn")
		]), ih(o, () => t.name, (e) => t.name = e), ih(l, () => t.requests, (e) => t.requests = e), ih(d, () => t.per_secs, (e) => t.per_secs = e), ih(p, () => t.burst, (e) => t.burst = e), dm(h, () => t.key, (e) => t.key = e), dm(x, () => t.on_exceed, (e) => t.on_exceed = e), ih(D, () => t.verified_multiplier, (e) => t.verified_multiplier = e), W("click", te, () => function(e) {
			n().rate_limits.splice(e, 1);
		}(U(r))), K(e, i);
	}), j(at), j(re), j(ne), j(C);
	var ot = z(C, 2), st = L(ot), ct = R(L(st), !0);
	j(st);
	var lt = z(st, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_check_at")), t = /* @__PURE__ */ M(() => Q("f_check_at_help"));
		$(lt, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = oy(), i = L(r);
				X(i);
				var a = R(z(i), !0);
				j(r), B((e) => q(a, e), [() => Q("unit_points")]), ih(i, () => n().policy.challenge_threshold, (e) => n(n().policy.challenge_threshold = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var ut = z(lt, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_block_at")), t = /* @__PURE__ */ M(() => Q("f_block_at_help"));
		$(ut, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = oy(), i = L(r);
				X(i);
				var a = R(z(i), !0);
				j(r), B((e) => q(a, e), [() => Q("unit_points")]), ih(i, () => n().policy.deny_threshold, (e) => n(n().policy.deny_threshold = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	j(ot);
	var dt = z(ot, 2), ft = L(dt), pt = R(L(ft), !0);
	j(ft);
	var mt = z(ft, 2), ht = L(mt), en = L(ht);
	X(en);
	var tn = R(z(en, 2), !0);
	j(ht);
	var nn = z(ht, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("cf_help"));
		e1(nn, { get text() {
			return U(e);
		} });
	}
	j(mt);
	var rn = z(mt, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_proxies")), t = /* @__PURE__ */ M(() => Q("f_proxies_help"));
		$(rn, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ M(() => Q("f_proxies"));
					g0(e, {
						rows: 2,
						get label() {
							return U(t);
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
	var an = z(rn, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_v4")), t = /* @__PURE__ */ M(() => Q("f_v4_help"));
		$(an, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = sy(), i = z(L(r));
				X(i), j(r), ih(i, () => n().client_ip.ipv4_subnet, (e) => n(n().client_ip.ipv4_subnet = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var on = z(an, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_v6")), t = /* @__PURE__ */ M(() => Q("f_v6_help"));
		$(on, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = cy(), i = z(L(r));
				X(i), j(r), ih(i, () => n().client_ip.ipv6_subnet, (e) => n(n().client_ip.ipv6_subnet = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	j(dt);
	var sn = z(dt, 2), cn = L(sn), ln = R(L(cn), !0);
	j(cn);
	var un = z(cn, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_diff")), t = /* @__PURE__ */ M(() => Q("f_diff_help"));
		$(un, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = ly();
				X(r), ih(r, () => n().challenge.difficulty, (e) => n(n().challenge.difficulty = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var dn = z(un, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_attack_diff")), t = /* @__PURE__ */ M(() => Q("f_attack_diff_help"));
		$(dn, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = ly();
				X(r), ih(r, () => n().challenge.attack_difficulty, (e) => n(n().challenge.attack_difficulty = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var fn = z(dn, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_bind")), t = /* @__PURE__ */ M(() => Q("f_bind_help"));
		$(fn, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = uy(), i = L(r), a = R(i, !0);
				i.value = i.__value = "subnet";
				var o = z(i), s = R(o, !0);
				o.value = o.__value = "ip";
				var c = z(o), l = R(c, !0);
				c.value = c.__value = "none", j(r), um(r), B((e, t, n) => {
					q(a, e), q(s, t), q(l, n);
				}, [
					() => Q("bind_subnet"),
					() => Q("bind_ip"),
					() => Q("bind_none")
				]), dm(r, () => n().challenge.bind, (e) => n(n().challenge.bind = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var pn = z(fn, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_solve_ttl")), t = /* @__PURE__ */ M(() => Q("f_solve_ttl_help"));
		$(pn, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = dy(), i = L(r);
				X(i);
				var a = R(z(i), !0);
				j(r), B((e) => q(a, e), [() => Q("unit_seconds")]), ih(i, () => n().challenge.challenge_ttl_secs, (e) => n(n().challenge.challenge_ttl_secs = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var N = z(pn, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_cookie")), t = /* @__PURE__ */ M(() => Q("f_cookie_help"));
		$(N, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = fy();
				X(r), ih(r, () => n().challenge.cookie_name, (e) => n(n().challenge.cookie_name = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	j(sn);
	var mn = z(sn, 2), hn = L(mn), gn = R(L(hn), !0);
	j(hn);
	var _n = z(hn, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_hold")), t = /* @__PURE__ */ M(() => Q("f_hold_help"));
		$(_n, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = py(), i = L(r);
				X(i);
				var a = R(z(i), !0);
				j(r), B((e) => q(a, e), [() => Q("unit_seconds")]), ih(i, () => n().adaptive.hold_secs, (e) => n(n().adaptive.hold_secs = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var er = z(_n, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_feed")), t = /* @__PURE__ */ M(() => Q("f_feed_help"));
		$(er, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = my(), i = L(r);
				X(i);
				var a = R(z(i), !0);
				j(r), B((e) => q(a, e), [() => Q("unit_events")]), ih(i, () => n().events.capacity, (e) => n(n().events.capacity = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var P = z(er, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_sample")), t = /* @__PURE__ */ M(() => Q("f_sample_help"));
		$(P, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = hy(), i = L(r), a = R(i, !0), o = z(i);
				X(o), j(r), B((e) => q(a, e), [() => Q("one_in")]), ih(o, () => n().events.allow_sample, (e) => n(n().events.allow_sample = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var tr = z(P, 2);
	{
		let e = /* @__PURE__ */ M(() => Q("f_timeout")), t = /* @__PURE__ */ M(() => Q("f_timeout_help"));
		$(tr, {
			get label() {
				return U(e);
			},
			get help() {
				return U(t);
			},
			children: (e, t) => {
				var r = gy(), i = L(r);
				X(i);
				var a = R(z(i), !0);
				j(r), B((e) => q(a, e), [() => Q("unit_seconds")]), ih(i, () => n().server.upstream_timeout_secs, (e) => n(n().server.upstream_timeout_secs = e, !0)), K(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	j(mn);
	var nr = z(mn, 2), rr = L(nr), ir = L(rr), ar = R(ir, !0), or = z(ir, 2), sr = R(or, !0);
	j(rr);
	var cr = R(z(rr, 2), !0);
	j(nr), B((e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, y, b, S) => {
		q(m, e), q(v, `${t ?? ""} `), q(x, n), q(E, `${r ?? ""} `), q(te, i), q(se, a), q(O, `${o ?? ""} `), q(k, s), q(A, `${c ?? ""} `), q(he, `${l ?? ""} `), q(et, `${u ?? ""} `), q(rt, `${d ?? ""} `), q(ct, f), q(pt, p), q(tn, h), q(ln, g), q(gn, _), q(ar, y), q(sr, b), q(cr, S);
	}, [
		() => Q("adv_intro"),
		() => Q("rules"),
		() => Q("add_rule"),
		() => Q("limits_title"),
		() => Q("add_limit"),
		() => Q("col_name"),
		() => Q("col_requests"),
		() => Q("col_every"),
		() => Q("col_burst"),
		() => Q("col_key"),
		() => Q("col_exceed"),
		() => Q("col_mult"),
		() => Q("points_title"),
		() => Q("real_ip"),
		() => Q("cf"),
		() => Q("check_details"),
		() => Q("other"),
		() => Q("start_over"),
		() => Q("load_recommended"),
		() => Q("start_over_text")
	]), W("click", b, function() {
		n().rules.push({
			name: "new-rule-" + (n().rules.length + 1),
			description: "",
			enabled: !1,
			action: "weigh",
			weight: 5
		}), I(r, n().rules.length - 1);
	}), W("click", ee, function() {
		n().rate_limits.push({
			name: "limit-" + (n().rate_limits.length + 1),
			requests: 60,
			per_secs: 60,
			burst: 30,
			key: "ip",
			on_exceed: "challenge",
			verified_multiplier: 3
		});
	}), sh(en, () => n().client_ip.cloudflare, (e) => n(n().client_ip.cloudflare = e, !0)), W("click", or, function(...e) {
		t.reset?.apply(this, e);
	}), K(e, f), _t();
}
nf([
	"click",
	"input",
	"change"
]);
// src/Setup.svelte
var t2 = /* @__PURE__ */ G("<div class=\"ks-empty\"> </div>"), n2 = /* @__PURE__ */ G("<div class=\"ks-note error\" style=\"margin-bottom:14px\"> </div>"), r2 = /* @__PURE__ */ G("<div class=\"ks-note good\" style=\"margin-bottom:14px\"> </div>"), i2 = /* @__PURE__ */ G("<p class=\"bad svelte-1wxc8fs\"> </p>"), a2 = /* @__PURE__ */ G("<p> <code class=\"ks-code\"> </code></p>"), o2 = /* @__PURE__ */ G("<p> </p> <button type=\"button\" class=\"ks-btn primary\"> </button>", 1), s2 = /* @__PURE__ */ G("<span class=\"ks-badge ok\"> </span>"), c2 = /* @__PURE__ */ G("<span class=\"ks-badge stop\"> </span>"), l2 = /* @__PURE__ */ G("<p class=\"target svelte-1wxc8fs\"> <!></p> <p> </p> <div class=\"cmd svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small svelte-1wxc8fs\"> </button> <pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div> <p class=\"ks-sub\"> </p>", 1), u2 = /* @__PURE__ */ G("<button type=\"button\" class=\"ks-btn primary\"> </button>"), d2 = /* @__PURE__ */ G("<button type=\"button\" class=\"ks-btn\"> </button>"), f2 = /* @__PURE__ */ G("<p class=\"ks-note warn\" style=\"margin-top:12px\"> </p>"), p2 = /* @__PURE__ */ G("<p> </p> <div class=\"cmd svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small svelte-1wxc8fs\"> </button> <pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div>", 1), m2 = /* @__PURE__ */ G("<p class=\"ks-sub\"> </p>"), h2 = /* @__PURE__ */ G("<!> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <p class=\"ks-sub\" style=\"margin-bottom:6px\"> </p> <ol class=\"steps svelte-1wxc8fs\"><li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> <!></h3> <!></div></li> <li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> <!></h3> <ul class=\"checks svelte-1wxc8fs\"><li> </li> <li> </li> <li> </li></ul> <!></div></li> <li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> </h3> <p> </p></div></li></ol></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <table class=\"ks-table\"><tbody><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr></tbody></table> <div class=\"ks-inline\" style=\"margin-top:14px\"><!> <!> <!></div> <!> <p class=\"ks-sub\" style=\"margin-top:12px\"> </p></div> <div class=\"ks-card emergency svelte-1wxc8fs\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn small\"> </button></div> <p> </p> <div class=\"cmd svelte-1wxc8fs\"><pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <!></div>", 1);
function g2(e, t) {
	gt(t, !0);
	let n = mh(t, "version", 3, ""), r = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(""), a = /* @__PURE__ */ F(""), o = /* @__PURE__ */ F(""), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ M(() => t.setup?.status), l = /* @__PURE__ */ M(() => U(c) && U(c).bundled_version && U(c).installed_version && U(c).bundled_version !== U(c).installed_version), u = /* @__PURE__ */ M(() => U(c) && U(c).running && U(c).running_version && U(c).installed_version && U(c).running_version !== U(c).installed_version);
	async function d(e, n, o) {
		I(r, e, !0), I(i, ""), I(a, "");
		try {
			let e = await sg(n);
			I(a, o(e), !0), await new Promise((e) => setTimeout(e, 1500)), await t.reload();
		} catch (e) {
			I(i, e.message, !0);
		} finally {
			I(r, "");
		}
	}
	let f = () => d("deploy", "/setup/deploy", (e) => Q(e.restarted ? "deployed_running" : "deployed", { version: e.version })), p = () => d("rollback", "/setup/rollback", (e) => Q("rolled_back", { version: e.version })), m = () => d("restart", "/setup/restart", () => Q("restarted"));
	async function h() {
		I(r, "check"), I(i, ""), await t.reload(), I(r, "");
	}
	async function g(e, t) {
		try {
			await navigator.clipboard.writeText(t), I(o, e, !0), setTimeout(() => I(o, ""), 2500);
		} catch {
			I(i, Q("copy_failed"), !0);
		}
	}
	var _ = hf(), v = ma(_), y = (e) => {
		var t = t2(), n = R(t, !0);
		B((e) => q(n, e), [() => Q("checking_server")]), K(e, t);
	}, b = (e) => {
		var d = h2(), _ = ma(d), v = (e) => {
			var t = n2(), n = R(t, !0);
			B(() => q(n, U(i))), K(e, t);
		};
		J(_, (e) => {
			U(i) && e(v);
		});
		var y = z(_, 2), b = (e) => {
			var t = r2(), n = R(t, !0);
			B(() => q(n, U(a))), K(e, t);
		};
		J(y, (e) => {
			U(a) && e(b);
		});
		var x = z(y, 2), S = L(x), C = L(S), w = R(C, !0), T = z(C, 2), E = R(T, !0);
		j(S);
		var D = z(S, 2), ee = R(D, !0), te = z(D, 2), ne = L(te);
		let re;
		var ie = L(ne), ae = R(ie, !0), oe = z(ie, 2), se = L(oe), ce = L(se), O = z(ce);
		{
			let e = /* @__PURE__ */ M(() => Q("step_install_help"));
			e1(O, { get text() {
				return U(e);
			} });
		}
		j(se);
		var le = z(se, 2), ue = (e) => {
			var t = i2(), n = R(t, !0);
			B((e) => q(n, e), [() => Q("unsupported_arch")]), K(e, t);
		}, k = (e) => {
			var t = i2(), n = R(t, !0);
			B((e) => q(n, e), [() => Q("no_binary", { arch: U(c).arch })]), K(e, t);
		}, de = (e) => {
			var t = a2(), n = L(t), r = R(z(n), !0);
			j(t), B((e) => {
				q(n, `${e ?? ""} `), q(r, U(c).state_dir);
			}, [() => Q("installed_in", { version: U(c).installed_version })]), K(e, t);
		}, A = (e) => {
			var t = o2(), n = ma(t), i = R(n, !0), a = z(n, 2), o = R(a, !0);
			B((e, t) => {
				q(i, e), a.disabled = U(r) !== "", q(o, t);
			}, [() => Q("not_installed_yet"), () => U(r) === "deploy" ? Q("installing") : Q("install_now")]), W("click", a, f), K(e, t);
		};
		J(le, (e) => {
			U(c).arch ? U(c).bundled_version ? U(c).installed_version ? e(de, 2) : e(A, -1) : e(k, 1) : e(ue);
		}), j(oe), j(ne);
		var fe = z(ne, 2);
		let pe;
		var me = L(fe), he = R(me, !0), ge = z(me, 2), _e = L(ge), et = L(_e), tt = z(et);
		{
			let e = /* @__PURE__ */ M(() => Q("step_connect_help"));
			e1(tt, { get text() {
				return U(e);
			} });
		}
		j(_e);
		var nt = z(_e, 2), rt = L(nt);
		let it;
		var at = R(rt, !0), ot = z(rt, 2);
		let st;
		var ct = R(ot, !0), lt = z(ot, 2);
		let ut;
		var dt = R(lt, !0);
		j(nt);
		var ft = z(nt, 2), pt = (e) => {
			var n = l2(), r = ma(n), i = L(r), a = z(i), s = (e) => {
				var t = s2(), n = R(t, !0);
				B((e) => q(n, e), [() => Q("in_koha_list")]), K(e, t);
			}, l = (e) => {
				var t = c2(), n = R(t, !0);
				B((e) => q(n, e), [() => Q("not_in_koha_list")]), K(e, t);
			};
			J(a, (e) => {
				U(c).instance_listed === 1 ? e(s) : U(c).instance_listed === 0 && e(l, 1);
			}), j(r);
			var u = z(r, 2), d = R(u, !0), f = z(u, 2), p = L(f), m = R(p, !0), h = R(z(p, 2), !0);
			j(f);
			var _ = R(z(f, 2), !0);
			B((e, n, r, a) => {
				q(i, `${e ?? ""} `), q(d, n), q(m, r), q(h, t.setup.setup_commands), q(_, a);
			}, [
				() => Q("commands_for", { instance: U(c).instance }),
				() => Q("ask_admin"),
				() => U(o) === "setup" ? Q("copied") : Q("copy"),
				() => Q("then_check")
			]), W("click", p, () => g("setup", t.setup.setup_commands)), K(e, n);
		};
		J(ft, (e) => {
			U(c).running && U(c).apache_enabled === 1 || e(pt);
		}), j(ge), j(fe);
		var mt = z(fe, 2);
		let ht;
		var gt = L(mt), _t = R(gt, !0), en = z(gt, 2), tn = L(en), nn = R(tn, !0), rn = R(z(tn, 2), !0);
		j(en), j(mt), j(te), j(x);
		var an = z(x, 2), on = L(an), sn = R(L(on), !0);
		j(on);
		var cn = z(on, 2), ln = L(cn), un = L(ln), dn = L(un), fn = R(dn, !0), pn = R(z(dn), !0);
		j(un);
		var N = z(un), mn = L(N), hn = R(mn, !0), gn = R(z(mn), !0);
		j(N);
		var _n = z(N), er = L(_n), P = R(er, !0), tr = R(z(er), !0);
		j(_n);
		var nr = z(_n), rr = L(nr), ir = R(rr, !0), ar = R(z(rr), !0);
		j(nr), j(ln), j(cn);
		var or = z(cn, 2), sr = L(or), cr = (e) => {
			var t = u2(), n = R(t, !0);
			B((e) => {
				t.disabled = U(r) !== "", q(n, e);
			}, [() => U(r) === "deploy" ? Q("updating") : Q("update_to", { version: U(c).bundled_version })]), W("click", t, f), K(e, t);
		};
		J(sr, (e) => {
			U(l) && e(cr);
		});
		var lr = z(sr, 2), ur = (e) => {
			var t = d2(), n = R(t, !0);
			B((e) => {
				t.disabled = U(r) !== "", q(n, e);
			}, [() => U(r) === "restart" ? Q("restarting") : Q("restart")]), W("click", t, m), K(e, t);
		};
		J(lr, (e) => {
			U(c).running && e(ur);
		});
		var dr = z(lr, 2), fr = (e) => {
			var t = d2(), n = R(t, !0);
			B((e) => {
				t.disabled = U(r) !== "", q(n, e);
			}, [() => U(r) === "rollback" ? Q("going_back") : Q("go_back_to", { version: U(c).previous_version })]), W("click", t, p), K(e, t);
		};
		J(dr, (e) => {
			U(c).previous_version && e(fr);
		}), j(or);
		var pr = z(or, 2), mr = (e) => {
			var t = f2(), n = R(t);
			B((e, t) => q(n, `${e ?? ""} ${t ?? ""}`), [() => Q("running_old", {
				installed: U(c).installed_version,
				running: U(c).running_version
			}), () => Q("choose_restart")]), K(e, t);
		};
		J(pr, (e) => {
			U(u) && e(mr);
		});
		var hr = R(z(pr, 2), !0);
		j(an);
		var gr = z(an, 2), _r = L(gr), ei = L(_r), ti = L(ei), ni = z(ti);
		{
			let e = /* @__PURE__ */ M(() => Q("locked_out_help"));
			e1(ni, { get text() {
				return U(e);
			} });
		}
		j(ei);
		var ri = z(ei, 2), ii = R(ri, !0);
		j(_r);
		var ai = z(_r, 2), oi = R(ai, !0), si = z(ai, 2), ci = R(L(si), !0);
		j(si), j(gr);
		var li = z(gr, 2), ui = L(li), di = L(ui), fi = R(di, !0), F = z(di, 2), pi = R(F, !0);
		j(ui);
		var mi = z(ui, 2), hi = (e) => {
			var n = p2(), r = ma(n), i = R(r, !0), a = z(r, 2), s = L(a), c = R(s, !0), l = R(z(s, 2), !0);
			j(a), B((e, n) => {
				q(i, e), q(c, n), q(l, t.setup.removal_commands);
			}, [() => Q("removal_text"), () => U(o) === "remove" ? Q("copied") : Q("copy")]), W("click", s, () => g("remove", t.setup.removal_commands)), K(e, n);
		}, gi = (e) => {
			var t = m2(), n = R(t, !0);
			B((e) => q(n, e), [() => Q("removal_note")]), K(e, t);
		};
		J(mi, (e) => {
			U(s) ? e(hi) : e(gi, -1);
		}), j(li), B((e, i, a, o, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, D, te, ie, oe, se) => {
			q(w, e), T.disabled = U(r) !== "", q(E, i), q(ee, a), re = im(ne, 1, "svelte-1wxc8fs", null, re, { done: U(c).installed_version }), q(ae, U(c).installed_version ? "\u2713" : "1"), q(ce, `${o ?? ""} `), pe = im(fe, 1, "svelte-1wxc8fs", null, pe, { done: U(c).running && U(c).apache_enabled !== 0 }), q(he, U(c).running && U(c).apache_enabled !== 0 ? "\u2713" : "2"), q(et, `${l ?? ""} `), it = im(rt, 1, "svelte-1wxc8fs", null, it, { ok: U(c).plack_socket }), q(at, u), st = im(ot, 1, "svelte-1wxc8fs", null, st, { ok: U(c).running }), q(ct, d), ut = im(lt, 1, "svelte-1wxc8fs", null, ut, {
				ok: U(c).apache_enabled === 1,
				unknown: U(c).apache_enabled == null
			}), q(dt, f), ht = im(mt, 1, "svelte-1wxc8fs", null, ht, { done: U(c).live?.mode === "enforce" }), q(_t, U(c).live?.mode === "enforce" ? "\u2713" : "3"), q(nn, p), q(rn, m), q(sn, h), q(fn, g), q(pn, t.setup.plugin_version || n()), q(hn, _), q(gn, v), q(P, y), q(tr, b), q(ir, x), q(ar, S), q(hr, C), q(ti, `${D ?? ""} `), q(ii, te), q(oi, ie), q(ci, t.setup.emergency_commands), q(fi, oe), Z(F, "aria-expanded", U(s)), q(pi, se);
		}, [
			() => Q("setup_title", { instance: U(c).instance }),
			() => U(r) === "check" ? Q("checking") : Q("check_again"),
			() => Q("only_this"),
			() => Q("step_install"),
			() => Q("step_connect"),
			() => U(c).plack_socket ? Q("plack_ok") : Q("plack_bad"),
			() => U(c).running ? Q("svc_ok") : Q("svc_bad"),
			() => U(c).apache_enabled === 1 ? Q("apache_ok") : U(c).apache_enabled === 0 ? Q("apache_bad") : Q("apache_unknown"),
			() => Q("step_watch"),
			() => Q("step_watch_text"),
			() => Q("versions"),
			() => Q("v_plugin"),
			() => Q("v_bundled"),
			() => U(c).bundled_version ?? Q("none_for_server"),
			() => Q("v_installed"),
			() => U(c).installed_version ?? Q("not_installed"),
			() => Q("v_running"),
			() => U(c).running ? U(c).running_version ?? Q("unknown") : Q("not_running"),
			() => Q("updates_note"),
			() => Q("locked_out"),
			() => U(o) === "emergency" ? Q("copied") : Q("copy"),
			() => Q("locked_out_text"),
			() => Q("removing"),
			() => U(s) ? Q("hide") : Q("show_removal")
		]), W("click", T, h), W("click", ri, () => g("emergency", t.setup.emergency_commands)), W("click", F, () => I(s, !U(s))), K(e, d);
	};
	J(v, (e) => {
		t.setup ? e(b, -1) : e(y);
	}), K(e, _), _t();
}
nf(["click"]);
// src/Logs.svelte
var _2 = /* @__PURE__ */ G("<span class=\"ks-sub\"> </span>"), e4 = /* @__PURE__ */ G("<option> </option>"), t4 = /* @__PURE__ */ G("<p class=\"chip-line svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn small danger\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button> <!></p>"), n4 = /* @__PURE__ */ G("<p class=\"chip-line svelte-1dmgykc\"> <button type=\"button\" class=\"ks-btn small\"> </button></p>"), r4 = /* @__PURE__ */ G("<div class=\"ks-note error\" style=\"margin:14px 0\"> </div>"), i4 = /* @__PURE__ */ G("<div class=\"ks-note good\" style=\"margin:14px 0\"> </div>"), a4 = /* @__PURE__ */ G("<div class=\"col svelte-1dmgykc\"><span class=\"ok svelte-1dmgykc\"></span><span class=\"stop svelte-1dmgykc\"></span></div>"), o4 = /* @__PURE__ */ G("<span class=\"cc svelte-1dmgykc\"> </span>"), s4 = /* @__PURE__ */ G("<tr><td><button type=\"button\" class=\"ks-btn link ks-mono\"> </button><!></td><td class=\"r\"> </td><td class=\"r\"><button type=\"button\" class=\"ks-btn small danger\"> </button></td></tr>"), c4 = /* @__PURE__ */ G("<tr><td><button type=\"button\" class=\"ks-btn link\"> </button></td><td class=\"r\"> </td></tr>"), l4 = /* @__PURE__ */ G("<button type=\"button\"> <b class=\"svelte-1dmgykc\"> </b></button>"), u4 = /* @__PURE__ */ G("<h3 class=\"svelte-1dmgykc\"> </h3> <div class=\"pills svelte-1dmgykc\"></div>", 1), d4 = /* @__PURE__ */ G("<tr><td class=\"ks-clip\"><button type=\"button\" class=\"ks-btn link ua-link svelte-1dmgykc\"> </button></td><td class=\"r\"> </td></tr>"), f4 = /* @__PURE__ */ G("<div class=\"facets svelte-1dmgykc\"><div><h3 class=\"svelte-1dmgykc\"> </h3> <table class=\"ks-table\"><tbody></tbody></table></div> <div><h3 class=\"svelte-1dmgykc\"> </h3> <table class=\"ks-table\"><tbody></tbody></table> <!> <h3 class=\"svelte-1dmgykc\"> </h3> <div class=\"pills svelte-1dmgykc\"></div></div> <div><h3 class=\"svelte-1dmgykc\"> </h3> <table class=\"ks-table\"><tbody></tbody></table></div></div>"), p4 = /* @__PURE__ */ G("<div class=\"ks-empty\"> </div>"), m4 = /* @__PURE__ */ G("<span class=\"would svelte-1dmgykc\"> </span>"), h4 = /* @__PURE__ */ G("<tr><td class=\"ks-mono nowrap svelte-1dmgykc\"> </td><td class=\"nowrap svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn link ks-mono\"> </button><!></td><td class=\"nowrap svelte-1dmgykc\"><span> </span><!></td><td> </td><td class=\"ks-clip ks-mono\"> </td><td class=\"ks-clip\"> </td></tr>"), g4 = /* @__PURE__ */ G("<div class=\"more svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn\"> </button></div>"), _4 = /* @__PURE__ */ G("<div class=\"results svelte-1dmgykc\"><table class=\"ks-table\"><thead><tr><th> </th><th> </th><th> </th><th> </th><th> </th><th> </th></tr></thead><tbody></tbody></table></div> <!>", 1), e3 = /* @__PURE__ */ G("<div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2> </h2> <span class=\"legend svelte-1dmgykc\"><i class=\"stop svelte-1dmgykc\"></i> <i class=\"ok svelte-1dmgykc\"></i> </span></div> <div class=\"timeline svelte-1dmgykc\" role=\"img\"></div> <!></div> <div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn small\"> </button></div> <!></div>", 1), t3 = /* @__PURE__ */ G("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <!></div> <form class=\"filters svelte-1dmgykc\"><label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select svelte-1dmgykc\"></select></label> <label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select svelte-1dmgykc\"></select></label> <label class=\"svelte-1dmgykc\"><span> </span><input class=\"ks-input svelte-1dmgykc\" placeholder=\"198.51.100.0/24\"/></label> <label class=\"svelte-1dmgykc\"><span> </span><input class=\"ks-input svelte-1dmgykc\"/></label> <label class=\"svelte-1dmgykc\"><span> </span><input class=\"ks-input cc-in svelte-1dmgykc\" maxlength=\"2\" placeholder=\"US\"/></label> <label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select svelte-1dmgykc\"><option> </option><!></select></label> <div class=\"buttons svelte-1dmgykc\"><button type=\"submit\" class=\"ks-btn primary\"> </button> <button type=\"button\" class=\"ks-btn\"> </button></div></form> <!> <!></div> <!> <!> <!>", 1);
function n3(e, t) {
	gt(t, !0);
	let n = [
		{
			id: "1h",
			secs: 3600,
			label: Q("range_1h")
		},
		{
			id: "6h",
			secs: 21600,
			label: Q("range_6h")
		},
		{
			id: "24h",
			secs: 86400,
			label: Q("range_24h")
		},
		{
			id: "all",
			secs: 2592e3,
			label: Q("range_all")
		}
	], r = [
		{
			id: "",
			label: Q("out_all")
		},
		{
			id: "challenge,deny,throttle,failed",
			label: Q("out_stopped")
		},
		{
			id: "challenge",
			label: Q("act_challenge")
		},
		{
			id: "deny",
			label: Q("act_deny")
		},
		{
			id: "throttle",
			label: Q("act_throttle")
		},
		{
			id: "failed",
			label: Q("act_failed")
		},
		{
			id: "solved",
			label: Q("act_solved")
		},
		{
			id: "allow,pass",
			label: Q("out_allowed")
		},
		{
			id: "notfound",
			label: Q("act_notfound")
		},
		{
			id: "monitor",
			label: Q("out_monitor")
		}
	], i = [
		"home",
		"search",
		"record",
		"api",
		"account",
		"other"
	], a = (e) => ({
		home: Q("page_home"),
		search: Q("page_search"),
		record: Q("page_record"),
		api: Q("page_api"),
		account: Q("page_account")
	})[e] || Q("page_other"), o = /* @__PURE__ */ F("24h"), s = /* @__PURE__ */ F(ia({
		ip: "",
		action: "",
		rule: "",
		country: "",
		page: "",
		text: ""
	})), c = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(ia([])), u = /* @__PURE__ */ F(""), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F("");
	function m(e) {
		let t = Math.floor(Date.now() / 1e3), r = n.find((e) => e.id === U(o)).secs, i = new URLSearchParams({
			from: String(t - r),
			to: String(t),
			limit: "200"
		});
		for (let [e, t] of Object.entries(U(s))) t.trim() && i.set(e, t.trim());
		return e && i.set("before", String(e)), i.toString();
	}
	async function h(e) {
		I(d, !0), I(u, ""), I(p, "");
		try {
			let t = await og("/logs?" + m(e));
			e ? I(l, [...U(l), ...t.result.events], !0) : (I(c, t, !0), I(l, t.result.events, !0)), I(f, t.result.events.length === 200);
		} catch (e) {
			I(u, e.message, !0);
		} finally {
			I(d, !1);
		}
	}
	let g = () => h(U(l)[U(l).length - 1]?.ts);
	function _(e, t) {
		U(s)[e] = U(s)[e] === t ? "" : t, h();
	}
	async function v(e) {
		let n = U(s).country.trim().toUpperCase();
		I(u, ""), I(p, "");
		try {
			await t.setCountry(n, e), I(p, Q(e === "block_countries" ? "cc_blocked_note" : "cc_checked_note", { cc: n }), !0);
		} catch (e) {
			I(u, e.message, !0);
		}
	}
	async function y(e) {
		try {
			await sg("/bans", {
				target: e,
				ttl_secs: 86400,
				reason: Q("ban_reason")
			}), I(p, Q("blocked_note", { ip: e }), !0);
		} catch (e) {
			I(u, e.message, !0);
		}
	}
	function b() {
		let e = [
			"time",
			"address",
			"country",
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
		}, n = U(l).map((e) => [
			new Date(e.ts).toISOString(),
			e.ip,
			e.country,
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
	let x = (e) => new Date(e).toLocaleString(void 0, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	}), S = /* @__PURE__ */ M(() => Math.max(1, ...(U(c)?.result.timeline ?? []).map((e) => e[0] + e[1]))), C = (e) => (e / 1048576).toLocaleString(void 0, { maximumFractionDigits: 1 });
	h();
	var w = t3(), T = ma(w), E = L(T), D = L(E), ee = L(D), te = z(ee);
	{
		let e = /* @__PURE__ */ M(() => Q("logs_help"));
		e1(te, { get text() {
			return U(e);
		} });
	}
	j(D);
	var ne = z(D, 2), re = (e) => {
		var t = _2(), n = R(t, !0);
		B((e) => q(n, e), [() => Q("logs_usage", {
			days: fg(U(c).usage.days),
			max: fg(U(c).history_days ?? 5),
			size: C(U(c).usage.bytes)
		})]), K(e, t);
	};
	J(ne, (e) => {
		U(c) && e(re);
	}), j(E);
	var ie = z(E, 2), ae = L(ie), oe = L(ae), se = R(oe, !0), ce = z(oe, 2);
	Y(ce, 21, () => n, (e) => e.id, (e, t) => {
		var n = e4(), r = R(n, !0), i = {};
		B(() => {
			q(r, U(t).label), i !== (i = U(t).id) && (n.value = (n.__value = i) ?? "");
		}), K(e, n);
	}), j(ce), um(ce), j(ae);
	var O = z(ae, 2), le = L(O), ue = R(le, !0), k = z(le, 2);
	Y(k, 21, () => r, (e) => e.id, (e, t) => {
		var n = e4(), r = R(n, !0), i = {};
		B(() => {
			q(r, U(t).label), i !== (i = U(t).id) && (n.value = (n.__value = i) ?? "");
		}), K(e, n);
	}), j(k), um(k), j(O);
	var de = z(O, 2), A = L(de), fe = R(A, !0), pe = z(A);
	X(pe), j(de);
	var me = z(de, 2), he = L(me), ge = R(he, !0), _e = z(he);
	X(_e), j(me);
	var et = z(me, 2), tt = L(et), nt = R(tt, !0), rt = z(tt);
	X(rt), j(et);
	var it = z(et, 2), at = L(it), ot = R(at, !0), st = z(at, 2), ct = L(st), lt = R(ct, !0);
	ct.value = ct.__value = "", Y(z(ct), 16, () => i, (e) => e, (e, t) => {
		var n = e4(), r = R(n, !0), i = {};
		B((e) => {
			q(r, e), i !== (i = t) && (n.value = (n.__value = i) ?? "");
		}, [() => a(t)]), K(e, n);
	}), j(st), um(st), j(it);
	var ut = z(it, 2), dt = L(ut), ft = R(dt, !0), pt = z(dt, 2), mt = R(pt, !0);
	j(ut), j(ie);
	var ht = z(ie, 2), en = (e) => {
		var t = t4(), n = L(t), r = R(n, !0), i = z(n, 2), a = R(i, !0), o = z(i, 2);
		{
			let e = /* @__PURE__ */ M(() => Q("cc_btn_help"));
			e1(o, { get text() {
				return U(e);
			} });
		}
		j(t), B((e, t) => {
			q(r, e), q(a, t);
		}, [() => Q("cc_block_btn", { cc: U(s).country.trim().toUpperCase() }), () => Q("cc_check_btn", { cc: U(s).country.trim().toUpperCase() })]), W("click", n, () => v("block_countries")), W("click", i, () => v("check_countries")), K(e, t);
	}, tn = /* @__PURE__ */ M(() => t.setCountry && /^[A-Za-z0-9]{2}$/.test(U(s).country.trim()) && U(c));
	J(ht, (e) => {
		U(tn) && e(en);
	});
	var nn = z(ht, 2), rn = (e) => {
		var t = n4(), n = L(t), r = z(n), i = R(r);
		j(t), B((e) => {
			q(n, `${e ?? ""}: `), q(i, `${U(s).rule ?? ""} \u2715`);
		}, [() => Q("f_rule")]), W("click", r, () => _("rule", U(s).rule)), K(e, t);
	};
	J(nn, (e) => {
		U(s).rule && e(rn);
	}), j(T);
	var an = z(T, 2), on = (e) => {
		var t = r4(), n = R(t, !0);
		B(() => q(n, U(u))), K(e, t);
	};
	J(an, (e) => {
		U(u) && e(on);
	});
	var sn = z(an, 2), cn = (e) => {
		var t = i4(), n = R(t, !0);
		B(() => q(n, U(p))), K(e, t);
	};
	J(sn, (e) => {
		U(p) && e(cn);
	});
	var ln = z(sn, 2), un = (e) => {
		let t = /* @__PURE__ */ M(() => U(c).result);
		var n = e3(), r = ma(n), i = L(r), o = L(i), u = R(o, !0), p = z(o, 2), m = z(L(p)), v = z(m, 2, !0);
		j(p), j(i);
		var C = z(i, 2);
		Y(C, 21, () => U(t).timeline, cp, (e, t) => {
			var n = a4(), r = L(n), i = z(r);
			j(n), B((e) => {
				Z(n, "title", e), om(r, `height:${U(t)[0] / U(S) * 100}%`), om(i, `height:${U(t)[1] / U(S) * 100}%`);
			}, [() => Q("logs_bucket", {
				stopped: fg(U(t)[1]),
				allowed: fg(U(t)[0])
			})]), K(e, n);
		}), j(C);
		var w = z(C, 2), T = (e) => {
			var n = f4(), r = L(n), i = L(r), o = R(i, !0), c = z(i, 2), l = L(c);
			Y(l, 21, () => U(t).top_ips, (e) => e.key, (e, t) => {
				var n = s4(), r = L(n), i = L(r), a = R(i, !0), o = z(i), s = (e) => {
					var n = o4(), r = R(n, !0);
					B(() => q(r, U(t).country)), K(e, n);
				};
				J(o, (e) => {
					U(t).country && e(s);
				}), j(r);
				var c = z(r), l = R(c, !0), u = z(c), d = L(u), f = R(d, !0);
				j(u), j(n), B((e, n, r) => {
					q(a, U(t).key), q(l, e), Z(d, "title", n), q(f, r);
				}, [
					() => fg(U(t).count),
					() => Q("block24_title"),
					() => Q("block24")
				]), W("click", i, () => _("ip", U(t).key)), W("click", d, () => y(U(t).key)), K(e, n);
			}), j(l), j(c), j(r);
			var u = z(r, 2), d = L(u), f = R(d, !0), p = z(d, 2), m = L(p);
			Y(m, 21, () => U(t).top_rules, (e) => e.key, (e, t) => {
				var n = c4(), r = L(n), i = L(r), a = R(i, !0);
				j(r);
				var o = R(z(r), !0);
				j(n), B((e) => {
					q(a, U(t).key), q(o, e);
				}, [() => fg(U(t).count)]), W("click", i, () => _("rule", U(t).key)), K(e, n);
			}), j(m), j(p);
			var g = z(p, 2), v = (e) => {
				var n = u4(), r = ma(n), i = R(r, !0), a = z(r, 2);
				Y(a, 21, () => U(t).top_countries, (e) => e.key, (e, t) => {
					var n = l4();
					let r;
					var i = L(n), a = R(z(i), !0);
					j(n), B((e) => {
						r = im(n, 1, "pill svelte-1dmgykc", null, r, { on: U(s).country === U(t).key }), q(i, `${U(t).key ?? ""} `), q(a, e);
					}, [() => fg(U(t).count)]), W("click", n, () => _("country", U(t).key)), K(e, n);
				}), j(a), B((e) => q(i, e), [() => Q("top_countries")]), K(e, n);
			};
			J(g, (e) => {
				U(t).top_countries.length && e(v);
			});
			var b = z(g, 2), x = R(b, !0), S = z(b, 2);
			Y(S, 21, () => U(t).pages, (e) => e.key, (e, t) => {
				var n = l4();
				let r;
				var i = L(n), o = R(z(i), !0);
				j(n), B((e, a) => {
					r = im(n, 1, "pill svelte-1dmgykc", null, r, { on: U(s).page === U(t).key }), q(i, `${e ?? ""} `), q(o, a);
				}, [() => a(U(t).key), () => fg(U(t).count)]), W("click", n, () => _("page", U(t).key)), K(e, n);
			}), j(S), j(u);
			var C = z(u, 2), w = L(C), T = R(w, !0), E = z(w, 2), D = L(E);
			Y(D, 21, () => U(t).top_agents, (e) => e.key, (e, t) => {
				var n = d4(), r = L(n), i = L(r), a = R(i, !0);
				j(r);
				var o = R(z(r), !0);
				j(n), B((e, n) => {
					Z(i, "title", U(t).key), q(a, e), q(o, n);
				}, [() => U(t).key || Q("none_sent"), () => fg(U(t).count)]), W("click", i, () => {
					U(s).text = U(t).key, h();
				}), K(e, n);
			}), j(D), j(E), j(C), j(n), B((e, t, n, r) => {
				q(o, e), q(f, t), q(x, n), q(T, r);
			}, [
				() => Q("top_addresses"),
				() => Q("f_rule"),
				() => Q("f_page"),
				() => Q("top_browsers")
			]), K(e, n);
		};
		J(w, (e) => {
			U(t).total && e(T);
		}), j(r);
		var E = z(r, 2), D = L(E), ee = L(D), te = R(ee, !0), ne = z(ee, 2), re = R(ne, !0);
		j(D);
		var ie = z(D, 2), ae = (e) => {
			var t = p4(), n = R(t, !0);
			B((e) => q(n, e), [() => Q("logs_empty")]), K(e, t);
		}, oe = (e) => {
			var t = _4(), n = ma(t), r = L(n), i = L(r), a = L(i), o = L(a), s = R(o, !0), c = z(o), u = R(c, !0), p = z(c), m = R(p, !0), h = z(p), v = R(h, !0), y = z(h), b = R(y, !0), S = R(z(y), !0);
			j(a), j(i);
			var C = z(i);
			Y(C, 23, () => U(l), (e, t) => e.ts + ":" + e.seq + ":" + t, (e, t) => {
				let n = /* @__PURE__ */ M(() => n_[U(t).action] ?? {
					key: U(t).action,
					tone: "idle"
				});
				var r = h4(), i = L(r), a = R(i, !0), o = z(i), s = L(o), c = R(s, !0), l = z(s), u = (e) => {
					var n = o4(), r = R(n, !0);
					B(() => q(r, U(t).country)), K(e, n);
				};
				J(l, (e) => {
					U(t).country && e(u);
				}), j(o);
				var d = z(o), f = L(d), p = R(f, !0), m = z(f), h = (e) => {
					var t = m4(), n = R(t, !0);
					B((e, r) => {
						Z(t, "title", e), q(n, r);
					}, [() => Q("not_enforced_title"), () => Q("not_enforced")]), K(e, t);
				};
				J(m, (e) => {
					U(t).monitor && e(h);
				}), j(d);
				var g = z(d), v = R(g, !0), y = z(g), b = R(y), S = z(y), C = R(S, !0);
				j(r), B((e, r, i, s) => {
					q(a, e), Z(o, "title", r), q(c, U(t).ip), im(f, 1, `ks-badge ${U(n).tone ?? ""}`, "svelte-1dmgykc"), q(p, i), q(v, U(t).rule), Z(y, "title", `${U(t).method ?? ""} ${U(t).path ?? ""}${U(t).query ? "?" + U(t).query : ""}`), q(b, `${U(t).method ?? ""} ${U(t).path ?? ""}${U(t).query ? "?" + U(t).query : ""}`), Z(S, "title", U(t).user_agent), q(C, s);
				}, [
					() => x(U(t).ts),
					() => U(t).forwarded ? Q("forwarded_title", { chain: U(t).forwarded }) : "",
					() => Q(U(n).key),
					() => U(t).user_agent || Q("none_sent")
				]), W("click", s, () => _("ip", U(t).ip)), K(e, r);
			}), j(C), j(r), j(n);
			var w = z(n, 2), T = (e) => {
				var t = g4(), n = L(t), r = R(n, !0);
				j(t), B((e) => {
					n.disabled = U(d), q(r, e);
				}, [() => Q("load_older")]), W("click", n, g), K(e, t);
			};
			J(w, (e) => {
				U(f) && e(T);
			}), B((e, t, n, r, i, a) => {
				q(s, e), q(u, t), q(m, n), q(v, r), q(b, i), q(S, a);
			}, [
				() => Q("col_time"),
				() => Q("col_address"),
				() => Q("col_outcome"),
				() => Q("col_why"),
				() => Q("col_request"),
				() => Q("col_browser")
			]), K(e, t);
		};
		J(ie, (e) => {
			U(l).length ? e(oe, -1) : e(ae);
		}), j(E), B((e, t, n, r, i, a, o) => {
			q(u, e), q(m, `${t ?? ""} `), q(v, n), Z(C, "aria-label", r), Z(C, "title", i), q(te, a), ne.disabled = !U(l).length, q(re, o);
		}, [
			() => Q("logs_found", { count: fg(U(t).total) }),
			() => Q("filter_stopped"),
			() => Q("out_allowed"),
			() => Q("logs_timeline"),
			() => Q("logs_since", { time: x(U(t).timeline_from_ms) }),
			() => Q("logs_events"),
			() => Q("export_csv")
		]), W("click", ne, b), K(e, n);
	};
	J(ln, (e) => {
		U(c) && e(un);
	}), B((e, t, n, r, i, a, o, s, c, l, u) => {
		q(ee, `${e ?? ""} `), q(se, t), q(ue, n), q(fe, r), q(ge, i), Z(_e, "placeholder", a), q(nt, o), q(ot, s), q(lt, c), dt.disabled = U(d), q(ft, l), q(mt, u);
	}, [
		() => Q("logs_title"),
		() => Q("f_range"),
		() => Q("f_outcome"),
		() => Q("f_address"),
		() => Q("f_text"),
		() => Q("f_text_ph"),
		() => Q("f_country"),
		() => Q("f_page"),
		() => Q("out_all"),
		() => U(d) ? Q("searching") : Q("search"),
		() => Q("clear")
	]), tf("submit", ie, (e) => {
		e.preventDefault(), h();
	}), W("change", ce, () => h()), dm(ce, () => U(o), (e) => I(o, e)), W("change", k, () => h()), dm(k, () => U(s).action, (e) => U(s).action = e), ih(pe, () => U(s).ip, (e) => U(s).ip = e), ih(_e, () => U(s).text, (e) => U(s).text = e), ih(rt, () => U(s).country, (e) => U(s).country = e), W("change", st, () => h()), dm(st, () => U(s).page, (e) => U(s).page = e), W("click", pt, function() {
		I(s, {
			ip: "",
			action: "",
			rule: "",
			country: "",
			page: "",
			text: ""
		}, !0), h();
	}), K(e, w), _t();
}
nf(["change", "click"]);
// src/assets/mascot.svg
var r3 = "data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20400%20500'%20role='img'%20aria-labelledby='t'%3e%3ctitle%20id='t'%3eThe%20Koha%20Sentinel,%20a%20sly%20hedgehog%20with%20an%20S%20emblem%20on%20his%20chest%3c/title%3e%3cellipse%20cx='205'%20cy='478'%20rx='92'%20ry='10'%20fill='%2314211f'%20opacity='.12'/%3e%3cpath%20d='M141.4,360.5%20L128.0,402.5%20L125.8,334.0%20L107.1,369.4%20L114.4,301.9%20L91.3,328.7%20L107.7,266.1%20L81.5,282.8%20L106.1,228.6%20L78.4,234.2%20L109.7,191.6%20L82.0,185.7%20L118.3,157.0%20L92.2,140.1%20L131.5,126.9%20L108.4,99.9%20L148.3,103.0%20L129.7,67.4%20L168.0,86.6%20L154.8,44.5%20L189.4,78.7%20L182.4,32.4%20L211.3,79.7%20L210.8,31.8%20L232.5,89.5%20Z'%20fill='%23123a33'/%3e%3cpath%20d='M149.8,343.5%20L136.3,367.2%20L136.1,314.1%20L119.6,330.3%20L127.3,279.0%20L109.0,286.5%20L124.0,241.0%20L105.3,239.2%20L126.5,202.7%20L108.7,191.8%20L134.5,167.0%20L118.9,147.8%20L147.4,136.5%20L135.3,110.5%20L164.4,113.6%20L156.6,82.5%20L184.2,99.8%20L181.2,66.0%20L205.3,96.1%20L207.4,62.2%20L226.1,102.9%20Z'%20fill='%231d6f5c'/%3e%3cpath%20d='M170,268%20C132,258%20104,276%2076,262%20C90,286%2084,300%2066,314%20C104,320%20138,304%20176,292%20Z'%20fill='%23b97514'/%3e%3cpath%20d='M172,262%20C136,246%20112,258%2084,240%20C94,264%2090,280%2072,292%20C110,300%20142,286%20178,284%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M236,300%20C262,304%20282,286%20286,258'%20stroke='%23123a33'%20stroke-width='20'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M222,388%20L228,446'%20stroke='%23123a33'%20stroke-width='20'%20stroke-linecap='round'/%3e%3cpath%20d='M210,452%20C210,438%20228,432%20246,436%20C264,440%20276,452%20274,464%20C254,470%20226,470%20210,464%20Z'%20fill='%23123a33'/%3e%3cpath%20d='M214,440%20C222,432%20240,432%20250,438%20L246,448%20C236,444%20224,444%20214,450%20Z'%20fill='%23b97514'/%3e%3cpath%20d='M186,390%20L180,448'%20stroke='%231d6f5c'%20stroke-width='22'%20stroke-linecap='round'/%3e%3cpath%20d='M160,456%20C160,440%20180,434%20200,438%20C220,442%20234,456%20232,470%20C210,476%20178,476%20160,470%20Z'%20fill='%2314211f'/%3e%3cpath%20d='M164,444%20C174,434%20194,434%20206,440%20L202,452%20C190,448%20176,448%20164,454%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M204,262%20C240,262%20256,296%20252,340%20C250,376%20236,402%20206,404%20C176,406%20160,380%20160,344%20C160,300%20172,262%20204,262%20Z'%20fill='%231d6f5c'/%3e%3cpath%20d='M216,280%20C240,282%20250,308%20246,342%20C244,372%20232,392%20212,394%20C194,394%20186,372%20186,344%20C186,310%20196,280%20216,280%20Z'%20fill='%23f7ecd6'/%3e%3cg%20transform='translate(219,334)%20skewY(-4)'%3e%3cpath%20d='M0,-36%20L24,-27%20C24,2%2015,22%200,31%20C-15,22%20-24,2%20-24,-27%20Z'%20fill='%23e9a23b'%20stroke='%23b97514'%20stroke-width='3.5'%20stroke-linejoin='round'/%3e%3cpath%20d='M10,-15%20C7,-22%20-11,-22%20-11,-12%20C-11,-2%2011,-5%2011,6%20C11,17%20-9,16%20-12,9'%20stroke='%23123a33'%20stroke-width='6.5'%20stroke-linecap='round'%20fill='none'/%3e%3c/g%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%23123a33'%20stroke-width='27'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%231d6f5c'%20stroke-width='21'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%232a8a73'%20stroke-width='5'%20stroke-linecap='round'%20fill='none'%20opacity='.5'%20transform='translate(-6,-2)'/%3e%3ccircle%20cx='162'%20cy='356'%20r='14'%20fill='%23f7ecd6'/%3e%3cpath%20d='M162,254%20C186,276%20236,278%20262,256%20C264,272%20256,286%20242,290%20C218,298%20190,296%20172,288%20C162,282%20158,268%20162,254%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M172,272%20C196,286%20230,286%20252,272'%20stroke='%23b97514'%20stroke-width='3'%20fill='none'%20stroke-linecap='round'%20opacity='.7'/%3e%3cg%20transform='translate(262,92)%20rotate(22)'%3e%3cellipse%20rx='15'%20ry='20'%20fill='%23123a33'/%3e%3c/g%3e%3cpath%20d='M131.8,211.0%20L109.6,225.0%20L121.7,184.8%20L96.0,191.0%20L120.8,156.8%20L94.4,154.6%20L129.1,130.0%20L104.9,119.6%20L145.8,107.2%20L126.2,89.8%20L169.1,90.9%20L156.3,68.3%20L196.5,82.7%20L191.8,57.3%20L225.2,83.7%20L229.1,58.1%20L252.0,93.5%20Z'%20fill='%232a8a73'/%3e%3cg%20transform='translate(160,104)%20rotate(-28)'%3e%3cellipse%20rx='21'%20ry='26'%20fill='%231d6f5c'/%3e%3cellipse%20cx='2'%20cy='4'%20rx='11'%20ry='15'%20fill='%23e7a48f'/%3e%3c/g%3e%3cellipse%20cx='212'%20cy='172'%20rx='90'%20ry='82'%20fill='%231d6f5c'/%3e%3cpath%20d='M214,122%20C236,104%20280,112%20296,150%20C300,162%20302,172%20306,180%20C322,186%20334,196%20332,208%20C330,222%20312,228%20298,232%20C286,252%20262,264%20236,264%20C196,264%20166,236%20164,196%20C162,158%20186,128%20214,122%20Z'%20fill='%23f7ecd6'/%3e%3cpath%20d='M176,226%20C196,256%20258,262%20292,236%20C280,256%20258,266%20236,266%20C208,266%20186,250%20176,226%20Z'%20fill='%23e9d8b8'/%3e%3cellipse%20cx='226'%20cy='170'%20rx='24'%20ry='27'%20fill='%23fff'%20stroke='%2314211f'%20stroke-width='3'/%3e%3ccircle%20cx='236'%20cy='176'%20r='12'%20fill='%2314211f'/%3e%3ccircle%20cx='240'%20cy='171'%20r='3.6'%20fill='%23fff'/%3e%3cellipse%20cx='278'%20cy='168'%20rx='15'%20ry='23'%20fill='%23fff'%20stroke='%2314211f'%20stroke-width='3'/%3e%3ccircle%20cx='284'%20cy='174'%20r='9'%20fill='%2314211f'/%3e%3ccircle%20cx='287'%20cy='170'%20r='2.8'%20fill='%23fff'/%3e%3cpath%20d='M199,168%20C201,138%20251,138%20253,168%20C240,154%20212,154%20199,168%20Z'%20fill='%23f7ecd6'%20stroke='%23f7ecd6'%20stroke-width='5'/%3e%3cpath%20d='M200,168%20C213,154%20240,154%20252,168'%20stroke='%2314211f'%20stroke-width='5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M261,162%20C263,138%20293,136%20295,158%20C286,148%20270,150%20261,162%20Z'%20fill='%23f7ecd6'%20stroke='%23f7ecd6'%20stroke-width='5'/%3e%3cpath%20d='M262,162%20C270,150%20286,148%20294,158'%20stroke='%2314211f'%20stroke-width='4.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M196,148%20C212,138%20236,140%20254,152'%20stroke='%23123a33'%20stroke-width='7.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M264,136%20C276,122%20290,122%20300,132'%20stroke='%23123a33'%20stroke-width='7'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M318,190%20C328,188%20338,196%20336,206%20C334,214%20320,214%20314,206%20C310,200%20312,192%20318,190%20Z'%20fill='%2314211f'/%3e%3cellipse%20cx='324'%20cy='196'%20rx='4'%20ry='2.2'%20fill='%23fff'%20opacity='.6'/%3e%3cpath%20d='M238,238%20C258,246%20284,242%20304,228'%20stroke='%2314211f'%20stroke-width='4.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M236,230%20C232,234%20232,240%20236,246'%20stroke='%2314211f'%20stroke-width='4'%20fill='none'%20stroke-linecap='round'/%3e%3cellipse%20cx='204'%20cy='212'%20rx='12'%20ry='7'%20fill='%23e7a48f'%20opacity='.45'/%3e%3ccircle%20cx='288'%20cy='256'%20r='13'%20fill='%23f7ecd6'/%3e%3cpath%20d='M290,248%20C294,242%20298,238%20304,236'%20stroke='%23f7ecd6'%20stroke-width='8'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M278,262%20C284,268%20294,268%20300,260'%20stroke='%23e9d8b8'%20stroke-width='2.5'%20stroke-linecap='round'%20fill='none'/%3e%3c/svg%3e", i3 = /* @__PURE__ */ G("<button type=\"button\" role=\"tab\"> </button>"), a3 = /* @__PURE__ */ G("<div class=\"ks-note warn\"> <button type=\"button\" class=\"ks-btn small primary\"> </button></div>"), o3 = /* @__PURE__ */ G("<div class=\"ks-note error\"> <button type=\"button\" class=\"ks-btn small\"> </button></div>"), s3 = /* @__PURE__ */ G("<div class=\"ks-empty\"> </div>"), c3 = /* @__PURE__ */ G("<span class=\"err svelte-1n46o8q\"> </span>"), l3 = /* @__PURE__ */ G("<span class=\"good svelte-1n46o8q\"> </span>"), u3 = /* @__PURE__ */ G("<div><div class=\"msg svelte-1n46o8q\" aria-live=\"polite\"><!></div> <button type=\"button\" class=\"ks-btn\"> </button> <button type=\"button\" class=\"ks-btn primary\"> </button></div>"), d3 = /* @__PURE__ */ G("<header class=\"top svelte-1n46o8q\"><div class=\"brand svelte-1n46o8q\"><img alt=\"\" width=\"44\" height=\"55\"/> <div><h1 class=\"svelte-1n46o8q\">Koha Sentinel</h1> <p class=\"ks-sub\"> </p></div></div> <span> </span></header> <div class=\"tabs svelte-1n46o8q\" role=\"tablist\" tabindex=\"-1\"></div> <div role=\"tabpanel\"><!></div> <!>", 1);
nf(["keydown", "click"]);
// src/main.js
var f3 = document.getElementById("koha-sentinel");
f3 && (f3.replaceChildren(), function(e, t) {
	return function(e, t) {
		return ep(e, t);
	}(e, t);
}(function(e, t) {
	gt(t, !0);
	let n = mh(t, "view", 3, "live"), r = mh(t, "version", 3, ""), i = mh(t, "instance", 3, "");
	ig(t.api, i());
	let a = [
		{
			id: "live",
			label: Q("tab_live")
		},
		{
			id: "logs",
			label: Q("tab_logs")
		},
		{
			id: "settings",
			label: Q("tab_settings")
		},
		{
			id: "advanced",
			label: Q("tab_advanced")
		},
		{
			id: "setup",
			label: Q("tab_setup")
		}
	], o = /* @__PURE__ */ F(ia(a.some((e) => e.id === n()) ? n() : "live"));
	function s(e) {
		if (!e) return e;
		e.policy ??= {}, e.client_ip ??= {};
		for (let t of [
			"allow_cidrs",
			"deny_cidrs",
			"block_countries",
			"check_countries"
		]) e.policy[t] ??= [];
		return e.client_ip.trusted_proxies ??= [], e;
	}
	let c = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(null), u = /* @__PURE__ */ F(""), d = /* @__PURE__ */ F(""), f = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(""), m = /* @__PURE__ */ F(null), h = /* @__PURE__ */ M(() => U(c) !== null && JSON.stringify(U(c)) !== JSON.stringify(U(l)));
	async function g() {
		try {
			let e = await og("/settings");
			I(c, s(e.settings), !0), I(l, structuredClone(s(e.settings)), !0), I(u, "");
		} catch (e) {
			I(u, e.message, !0);
		}
	}
	async function _() {
		try {
			I(m, await og("/setup"), !0);
		} catch {}
	}
	async function v() {
		I(f, !0), I(d, ""), I(p, "");
		try {
			let e = await cg("/settings", at(U(l)));
			I(c, s(e.settings), !0), I(l, structuredClone(s(e.settings)), !0), I(p, e.live ? Q("saved_live") : Q("saved_later"), !0), setTimeout(() => I(p, ""), 6e3), _();
		} catch (e) {
			I(d, e.message, !0);
		} finally {
			I(f, !1);
		}
	}
	function y() {
		I(l, structuredClone(at(U(c))), !0), I(d, "");
	}
	async function b() {
		try {
			let e = await og("/settings/defaults"), t = U(l)?.server?.mode;
			I(l, structuredClone(s(e.settings)), !0), t && (U(l).server.mode = t), I(d, "");
		} catch (e) {
			I(d, e.message, !0);
		}
	}
	async function x(e) {
		let t = await og("/settings"), n = structuredClone(s(t.settings));
		n.client_ip.trusted_proxies = [.../* @__PURE__ */ new Set([...n.client_ip.trusted_proxies ?? [], e])];
		let r = await cg("/settings", n);
		I(c, s(r.settings), !0), I(l, structuredClone(s(r.settings)), !0);
	}
	async function S(e, t) {
		let n = await og("/settings"), r = structuredClone(s(n.settings)), i = e.toUpperCase();
		for (let e of ["block_countries", "check_countries"]) r.policy[e] = (r.policy[e] ?? []).filter((e) => e.toUpperCase() !== i);
		r.policy[t] = [...r.policy[t], i];
		let a = await cg("/settings", r);
		I(c, s(a.settings), !0), I(l, structuredClone(s(a.settings)), !0);
	}
	hh(() => {
		g(), _();
	});
	let C = /* @__PURE__ */ M(() => {
		let e = U(m)?.status;
		if (!e) return {
			tone: "idle",
			text: Q("state_checking")
		};
		if (!e.installed_version) return {
			tone: "stop",
			text: Q("state_not_installed")
		};
		if (!e.running) return {
			tone: "stop",
			text: Q("state_not_running")
		};
		if (e.apache_enabled === 0) return {
			tone: "check",
			text: Q("state_not_connected")
		};
		let t = e.live?.mode;
		return t === "enforce" ? {
			tone: "ok",
			text: Q("state_protecting")
		} : t === "monitor" ? {
			tone: "check",
			text: Q("state_watching")
		} : {
			tone: "idle",
			text: Q("state_off")
		};
	});
	var w = d3(), T = ma(w), E = L(T), D = L(E), ee = z(D, 2), te = R(z(L(ee), 2), !0);
	j(ee), j(E);
	var ne = z(E, 2), re = R(ne, !0);
	j(T);
	var ie = z(T, 2);
	Y(ie, 21, () => a, (e) => e.id, (e, t) => {
		var n = i3();
		let r;
		var i = R(n, !0);
		B(() => {
			Z(n, "id", `ks-tab-${U(t).id ?? ""}`), Z(n, "aria-selected", U(o) === U(t).id), Z(n, "tabindex", U(o) === U(t).id ? 0 : -1), r = im(n, 1, "svelte-1n46o8q", null, r, { active: U(o) === U(t).id }), q(i, U(t).label);
		}), W("click", n, () => I(o, U(t).id, !0)), K(e, n);
	}), j(ie);
	var ae = z(ie, 2), oe = L(ae), se = (e) => {
		f0(e, {
			get setup() {
				return U(m);
			},
			goSetup: () => I(o, "setup"),
			trustProxy: x
		});
	}, ce = (e) => {
		n3(e, { setCountry: S });
	}, O = (e) => {
		g2(e, {
			get version() {
				return r();
			},
			reload: _,
			get setup() {
				return U(m);
			},
			set setup(e) {
				I(m, e, !0);
			}
		});
	}, le = (e) => {
		var t = a3(), n = L(t), r = z(n), i = R(r, !0);
		j(t), B((e, t) => {
			q(n, `${e ?? ""} `), q(i, t);
		}, [() => Q("install_first"), () => Q("open_setup")]), W("click", r, () => I(o, "setup")), K(e, t);
	}, ue = (e) => {
		var t = o3(), n = L(t), r = z(n), i = R(r, !0);
		j(t), B((e) => {
			q(n, `${U(u) ?? ""} `), q(i, e);
		}, [() => Q("try_again")]), W("click", r, g), K(e, t);
	}, k = (e) => {
		var t = s3(), n = R(t, !0);
		B((e) => q(n, e), [() => Q("loading_settings")]), K(e, t);
	}, de = (e) => {
		fv(e, {
			get draft() {
				return U(l);
			},
			set draft(e) {
				I(l, e, !0);
			}
		});
	}, A = (e) => {
		e2(e, {
			reset: b,
			get draft() {
				return U(l);
			},
			set draft(e) {
				I(l, e, !0);
			}
		});
	};
	J(oe, (e) => {
		U(o) === "live" ? e(se) : U(o) === "logs" ? e(ce, 1) : U(o) === "setup" ? e(O, 2) : U(u) && U(m)?.status && !U(m).status.installed_version ? e(le, 3) : U(u) ? e(ue, 4) : U(l) ? U(o) === "settings" ? e(de, 6) : e(A, -1) : e(k, 5);
	}), j(ae);
	var fe = z(ae, 2), pe = (e) => {
		var t = u3();
		let n;
		var r = L(t), i = L(r), a = (e) => {
			var t = c3(), n = R(t, !0);
			B((e) => q(n, e), [() => Q("not_saved", { reason: U(d) })]), K(e, t);
		}, o = (e) => {
			var t = l3(), n = R(t, !0);
			B(() => q(n, U(p))), K(e, t);
		}, s = (e) => {
			var t = mf();
			B((e) => q(t, e), [() => Q("unsaved")]), K(e, t);
		}, c = (e) => {
			var t = mf();
			B((e) => q(t, e), [() => Q("all_saved")]), K(e, t);
		};
		J(i, (e) => {
			U(d) ? e(a) : U(p) ? e(o, 1) : U(h) ? e(s, 2) : e(c, -1);
		}), j(r);
		var l = z(r, 2), u = R(l, !0), m = z(l, 2), g = R(m, !0);
		j(t), B((e, r) => {
			n = im(t, 1, "savebar svelte-1n46o8q", null, n, { dirty: U(h) }), l.disabled = !U(h) || U(f), q(u, e), m.disabled = !U(h) || U(f), q(g, r);
		}, [() => Q("discard"), () => U(f) ? Q("saving") : Q("save")]), W("click", l, y), W("click", m, v), K(e, t);
	};
	J(fe, (e) => {
		(U(o) === "settings" || U(o) === "advanced") && U(l) && e(pe);
	}), B((e, t) => {
		Z(D, "src", r3), q(te, e), im(ne, 1, `ks-badge ${U(C).tone ?? ""}`, "svelte-1n46o8q"), q(re, U(C).text), Z(ie, "aria-label", t), Z(ae, "aria-labelledby", `ks-tab-${U(o) ?? ""}`);
	}, [() => i() ? Q("subtitle", { instance: i() }) : Q("subtitle_any"), () => Q("tabs_label")]), W("keydown", ie, function(e) {
		let t = a.findIndex((e) => e.id === U(o));
		if (e.key === "ArrowRight") I(o, a[(t + 1) % a.length].id, !0);
		else if (e.key === "ArrowLeft") I(o, a[(t + a.length - 1) % a.length].id, !0);
		else return;
		document.getElementById("ks-tab-" + U(o))?.focus();
	}), K(e, w), _t();
}, {
	target: f3,
	props: {
		view: f3.dataset.view || "live",
		api: f3.dataset.api || "/api/v1/contrib/sentinel",
		version: f3.dataset.version || "",
		instance: f3.dataset.instance || ""
	}
}));
