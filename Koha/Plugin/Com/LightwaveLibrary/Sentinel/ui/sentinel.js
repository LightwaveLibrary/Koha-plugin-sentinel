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
var p = 1024, m = 2048, h = 4096, g = 8192, _ = 16384, v = 32768, y = 1 << 25, b = 65536, x = 1 << 19, S = 1 << 25, C = 1 << 21, w = 1 << 22, T = 1 << 23, E = 1 << 26, ee = Symbol("$state"), te = Symbol("component"), ne = Symbol("legacy props"), re = Symbol("attributes"), ie = Symbol("class"), ae = Symbol("style"), oe = Symbol("text"), se = Symbol("form reset"), ce = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml"), le = {}, D = Symbol("uninitialized");
function ue(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function de() {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var O = !1;
function fe(e) {
	O = e;
}
var k;
function pe(e) {
	if (e === null) throw ue(), le;
	return k = e;
}
function me() {
	return pe(/* @__PURE__ */ fa(k));
}
function A(e) {
	if (O) {
		if (/* @__PURE__ */ fa(k) !== null) throw ue(), le;
		k = e;
	}
}
function he(e = 1) {
	if (O) {
		for (var t = e, n = k; t--;) n = /* @__PURE__ */ fa(n);
		k = n;
	}
}
function ge(e = !0) {
	for (var t = 0, n = k;;) {
		if (ro(n) === 8) {
			var r = uo(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ fa(n);
		e && lo(n), n = i;
	}
}
function _e(e) {
	if (!e || ro(e) !== 8) throw ue(), le;
	return uo(e) ?? "";
}
// node_modules/svelte/src/internal/client/reactivity/equality.js
function et(e) {
	return e === this.v;
}
function tt(e) {
	return !function(e, t) {
		return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
	}(e, this.v);
}
function nt() {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function rt() {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function it() {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/svelte/src/internal/shared/clone.js
var at = [];
function ot(e, t = !1, n = !1) {
	return st(e, /* @__PURE__ */ new Map(), "", at, null, n);
}
function st(t, n, r, i, a = null, o = !1) {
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
				d in t && (u[d] = st(f, n, r, i, null, o));
			}
			return u;
		}
		if (l(t) === s) {
			u = {}, n.set(t, u), a !== null && n.set(a, u);
			for (var p of Object.keys(t)) u[p] = st(t[p], n, r, i, null, o);
			return u;
		}
		if (t instanceof Date) return t.getTime(), structuredClone(t);
		if (typeof t.toJSON == "function" && !o) return st(t.toJSON(), n, r, i, t);
	}
	if (t instanceof EventTarget) return t;
	try {
		return structuredClone(t);
	} catch {
		return t;
	}
}
// node_modules/svelte/src/internal/client/dom/task.js
var ct = [];
function lt() {
	var e = ct;
	ct = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function ut(e) {
	if (ct.length === 0 && !rr) {
		var t = ct;
		queueMicrotask(() => {
			t === ct && lt();
		});
	}
	ct.push(e);
}
function dt() {
	for (; ct.length > 0;) lt();
}
// node_modules/svelte/src/internal/client/reactivity/status.js
var ft = ~(m | h | p);
function pt(e, t) {
	e.f = e.f & ft | t;
}
function mt(e) {
	e.f & 512 || e.edges === null ? pt(e, p) : pt(e, h);
}
// node_modules/svelte/src/internal/client/context.js
var ht = null;
function gt(e) {
	ht = e;
}
function _t(e, t = !1, n) {
	ht = {
		p: ht,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: U,
		l: null
	};
}
function en(e) {
	var t = ht, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) cs(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, ht = t.p, tn(e);
}
function tn(e = {}) {
	return i(e, te, { value: !0 }), e;
}
function nn() {
	return !0;
}
// node_modules/svelte/src/internal/client/custom-renderer/state.js
var rn = null;
function an(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function on(e) {
	var t = 2 | m;
	return U !== null && (U.f |= x), {
		ctx: ht,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: et,
		f: t,
		fn: e,
		reactions: null,
		rv: 0,
		v: D,
		wv: 0,
		parent: U,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function j(e) {
	let t = /* @__PURE__ */ on(e);
	return al(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function sn(e) {
	let t = /* @__PURE__ */ on(e);
	return t.equals = tt, t;
}
function cn(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) tc(t[n]);
	}
}
function ln(e) {
	var t = U, n = e.parent;
	if (!mc && n !== null && e.v !== D && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), mt(e), e.v;
	rl(n);
	try {
		return cn(e), du(e);
	} finally {
		rl(t);
	}
}
function un(e) {
	var t = e;
	if (cu(t)) {
		var n = F?.records, r = n?.get(t), i = r === void 0 ? null : ou(t);
		if (r !== void 0 && ru(r.deps, r.dv, i)) {
			if (su(i)) return;
			n.delete(t), _u(t, r);
		} else ln(t);
	}
}
function dn(e) {
	return e;
}
function fn(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && ad(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var pn = null, mn = null, M = null, hn = null, N = null;
function gn(e) {
	N = e;
}
function _n(e) {
	var t = N = {
		reverted_values: new Map(N?.reverted_values),
		derived_cache: /* @__PURE__ */ new Map(),
		parent: N
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function er(e) {
	for (var t = N; t !== null; t = t.parent) t.reverted_values.delete(e), t.derived_cache.clear();
}
var P = null, tr = null, F = null, nr = null, rr = !1, ir = null, ar = null, or = 0, sr = null, cr = 0, lr = 1, ur = null, dr = 0, fr = [], pr = [], mr = class e {
	id = lr++;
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
		mn === null ? pn = mn = this : (mn.next = this, this.prev = mn), mn = this;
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
		if (M = hn = this, this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (N?.derived_cache.clear(), this.started = !0, ur = this.id, this.#a.size > 0) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = ir = [], r = [], i = ar = [];
		for (dr + 1; this.#o.length > 0;) {
			or++ > 1e3 && (this.#C(), gr());
			var a = ++dr, o = this.#d(a);
			fr.push(o), pr.push(a);
			try {
				for (let e = 0; e < o.length; e++) {
					var s = o[e];
					s.f & 16384 || this.#m(s, n, r, a);
				}
			} catch (e) {
				let t = this.#l();
				if (t) this.#y(r), this.#y(n), this.#y(this.#o), this.#y(i);
				else {
					for (let e of this.#o) pt(e, p);
					for (let e of i) pt(e, p);
				}
				this.#o = [];
				for (let e of o) ci(e, 0);
				throw t || this.discard(), e;
			} finally {
				fr.pop(), pr.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (M = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 1024 || c.schedule(e, h);
		}
		if (ar = ir = null, this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, an).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
		var m = _r, g = ei;
		try {
			_r = !0, ii(n, ii(r));
		} finally {
			_r = m, ei = g;
		}
		this.#i?.resolve();
		var _ = M;
		if (this.#n.size === 0 && (this.#o.length === 0 || _ !== null) && this.#C(), _ !== null && N !== null) for (let [e, t] of N.reverted_values) _.previous.get(e)?.wv !== t.wv && N.reverted_values.delete(e);
		return _;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : cu(i) && ad(i);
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
			r !== 0 && (this.#v(n, n.dv === null ? h : r), pt(n, p));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = ai(this, e);
		a === void 0 && ((a = o?.previous.get(e)) !== void 0 || e.v === D && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & T) !== 0,
			assigned: (e.f & E) !== 0
		}), a !== void 0 && this.previous.set(e, a)), mc ? er(e) : a !== void 0 && (N?.reverted_values.set(e, a), N?.derived_cache.clear());
		var s = {
			v: t,
			wv: n ? e.wv : tu(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & w) !== 0
		};
		this.current.set(e, s), _r && (ei ??= /* @__PURE__ */ new Set()).add(e), P?.set(e, s), n && _l(), tr?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && oi(e, s), n || (sr = null, cr = 0, this.mark(e, m, i), sr = null, ls && li.size > 0 && ui === 0 && gi());
	}
	deactivate() {
		M = hn = P = tr = F = null;
	}
	flush() {
		var e = _n(this.previous);
		try {
			this.#f();
		} finally {
			or = 0, ar = ir = nr = null, N = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, ni?.size ? ni : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, ni?.size ? ni : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (ud(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = _n();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					N = t.parent;
				}
			}
		}), e.clear());
	}
	settled() {
		return (this.#i ??= f()).promise;
	}
	static ensure() {
		if (M === null) {
			let t = M = new e();
			hn === null && !rr && ut(() => {
				t.started || t.flush();
			});
		}
		return M;
	}
	activate() {
		M = this, F = this, ur !== this.id && (ur = null), P = tr = null;
	}
	with_view(e) {
		return F === this ? e() : si(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) {
			var i = nn(), a = r.length;
			if ((cr += a) > 1e5 && sr === null && (sr = /* @__PURE__ */ new Set()), sr !== null) {
				if (sr.has(e)) return;
				sr.add(e);
			}
			for (var o = 0; o < a; o++) {
				var s = r[o], c = s.f;
				if (i || s !== U) {
					var l = (c & m) === 0;
					if (ls && c & 131072) this.is_fork || (l && pt(s, t), li.add(s));
					else if (c & 2) {
						l && pt(s, t);
						var u = s;
						tr?.delete(u), this.mark(u, h, n);
					} else if (l) {
						var d = s;
						c & 16 && ti !== null && (pt(d, t), ti.add(d)), n === null ? this.schedule(d, t) : (pt(d, t), n.push(d));
					}
				}
			}
		}
	}
	schedule(e, t) {
		nr = e, hn === this || !this.started && !this.is_fork && e === H || !this.started && !this.is_fork && this.prev === null && this.next === null && F === null ? this.#x(e, t) : (e.f & 2097152 || (t = h), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || pt(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && _u(n, r), td(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? pn = t : e.next = t, t === null ? mn = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function hr(e) {
	var t = rr, n = F === M ? null : F;
	rr = !0;
	try {
		var r;
		for (e && (hr(), r = e());;) {
			if (dt(), M === null) return r;
			M.flush();
		}
	} finally {
		rr = t, F = n;
	}
}
function gr() {
	try {
		nt();
	} catch (e) {
		rs(e, nr);
	}
}
var _r = !1, ei = null, ti = null, ni = null;
function ri(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function ii(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !M?.is_skipped(i) && !ri(i) && cu(i)) {
			ti = /* @__PURE__ */ new Set();
			var a = ul;
			if (ad(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && rc(i), ti?.size > 0) {
				var o = N;
				t !== null && _n(t);
				var s = ni;
				ni = new Map(t);
				try {
					for (let e of ti) {
						if (e.f & 24576 || M?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) ti.has(n) && (ti.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || M?.is_skipped(n) || ad(n);
						}
					}
				} finally {
					ni = s, ti?.clear(), N = o;
				}
			}
			if (ul !== a && M !== null && ei !== null) for (let e of ei) {
				var c = M.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		ei?.clear();
	}
	return ti = null, t;
}
function ai(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function oi(e, t) {
	_l(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | T : e.f & ~T, e.f & 2 && (e.f |= E, mt(e));
}
function si(e) {
	var t = P, n = tr, r = F;
	P = tr = F = null;
	try {
		return e();
	} finally {
		P = t, tr = n, F = r;
	}
}
function ci(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		pt(e, p);
		for (var n = e.first; n !== null;) ci(n, t), n = n.next;
	}
}
// node_modules/svelte/src/internal/client/reactivity/sources.js
var li = /* @__PURE__ */ new Set(), ui = 0;
function di(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: et,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function I(e, t) {
	let n = di(e, t);
	return al(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function fi(e, t = !1, n = !0) {
	let r = di(e);
	return t || (r.equals = tt), r;
}
function pi(e) {
	H !== null && (!tl || H.f & 131072) && nn() && H.f & 4325394 && (il === null || !il.has(e)) && function() {
		throw Error("https://svelte.dev/e/state_unsafe_mutation");
	}();
}
function L(e, t, n = !1) {
	return pi(e), mi(e, t, n);
}
function mi(e, t, n = !1) {
	return hi(e, n ? ra(t) : t, ar);
}
function hi(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = P?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = mr.ensure();
		(e.f & 67110914) == 2050 && ln(e), a.capture(e, t, r, !1, n), nn() && U !== null && U.f & 1024 && !(U.f & 96) && (ll === null ? function(e) {
			ll = e;
		}([e]) : ll.push(e));
	} else mc && er(e);
	return t;
}
function gi() {
	si(_i);
}
function _i() {
	for (let e of li) {
		e.f & 1024 && pt(e, h);
		let t;
		try {
			t = cu(e);
		} catch {
			t = !0;
		}
		t && ad(e);
	}
	li.clear();
}
function ea(e) {
	mi(e, e.v + 1);
}
function ta(e) {
	return (P?.get(e) ?? e).v;
}
function na(e) {
	return ((mc && e.wv <= hc ? N?.reverted_values.get(e) : void 0) ?? P?.get(e) ?? e).v;
}
function ra(t) {
	if (typeof t != "object" || !t || ee in t || te in t) return t;
	let n = l(t);
	if (n !== s && n !== c) return t;
	var r = /* @__PURE__ */ new Map(), i = e(t), o = /* @__PURE__ */ I(0), u = null, d = fl, f = (e) => {
		if (fl === d) return e();
		var t = H, n = fl;
		nl(null), pl(d);
		var r = e();
		return nl(t), pl(n), r;
	};
	i && r.set("length", /* @__PURE__ */ I(t.length, u));
	var p = (e, t) => f(() => {
		var e = t?.writable ? t.value : D, n = /* @__PURE__ */ I(e, u);
		try {
			n.v = ra(e);
		} catch {}
		return n;
	});
	return new Proxy(t, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || function() {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), pi(o);
			var i = r.get(t);
			return i === void 0 ? f(() => {
				var e = /* @__PURE__ */ I(n.value, u);
				return r.set(t, e), e;
			}) : mi(i, n.value, !0), !0;
		},
		deleteProperty(e, t) {
			pi(o);
			var n = r.get(t);
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && (mi(n, D), ea(o)), !0;
		},
		get(e, n, i) {
			if (n === ee) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => /* @__PURE__ */ I(ra(s ? e[n] : D), u)), r.set(n, o)), o !== void 0) {
				var c = W(o);
				return c === D ? void 0 : c;
			}
			return Reflect.get(e, n, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var n = Reflect.getOwnPropertyDescriptor(e, t), i = r.get(t);
			if (i !== void 0) {
				var a = W(i);
				if (a === D) return;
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
			return n !== void 0 || (U !== null || H !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => /* @__PURE__ */ I(i ? ra(e[t]) : D, u)), r.set(t, n)), W(n) !== D) : i;
		},
		set(e, t, n, s) {
			pi(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < ta(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && mi(d, D);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), mi(c, ra(n)), r.set(t, c));
			else {
				l = ta(c) !== D;
				var h = f(() => ra(n));
				mi(c, h);
			}
			if (m?.set && m.set.call(s, n), !l) {
				if (i && typeof t == "string") {
					var g = r.get("length"), _ = Number(t);
					Number.isInteger(_) && _ >= ta(g) && mi(g, _ + 1);
				}
				ea(o);
			}
			return !0;
		},
		ownKeys(e) {
			W(o);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = r.get(e);
				return t === void 0 || na(t) !== D;
			});
			for (var [n, i] of r) na(i) !== D && !(n in e) && t.push(n);
			return t;
		},
		setPrototypeOf() {
			throw Error("https://svelte.dev/e/state_prototype_fixed");
		}
	});
}
function ia(e) {
	try {
		if (typeof e == "object" && e && ee in e) return e[ee];
	} catch {}
	return e;
}
function aa(e, t) {
	return Object.is(ia(e), ia(t));
}
// node_modules/svelte/src/internal/client/dom/operations.js
var oa, sa = rt, ca = rt;
function la() {
	return document.createTextNode("");
}
function ua() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function da(e) {
	return sa.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function fa(e) {
	return ca.call(e);
}
function R(e, t) {
	if (!O) return /* @__PURE__ */ da(e);
	var n = /* @__PURE__ */ da(k);
	if (n === null) n = so(k, la());
	else if (t && ro(n) !== 3) {
		var r = la();
		return co(n, r), pe(r), r;
	}
	return t && no(n), pe(n), n;
}
function pa(e, t = !1) {
	if (!O) {
		var n = /* @__PURE__ */ da(e);
		return n instanceof Comment && uo(n) === "" ? /* @__PURE__ */ fa(n) : n;
	}
	if (t) {
		if (ro(k) !== 3) {
			var r = la();
			return k && co(k, r), pe(r), r;
		}
		no(k);
	}
	return k;
}
function z(e, t = !1) {
	if (!O) return /* @__PURE__ */ da(e);
	var n = R(e, t);
	return A(e), n;
}
function B(e, t = 1, n = !1) {
	let r = O ? k : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ fa(r);
	if (!O) return r;
	if (n) {
		if (ro(r) !== 3) {
			var a = la();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : co(r, a), pe(a), a;
		}
		no(r);
	}
	return pe(r), r;
}
function ma(e) {
	e.textContent = "";
}
function ha() {
	return ni !== null && (U.f & v) !== 0;
}
function ga(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function _a() {
	return document.createDocumentFragment();
}
function eo(e = "") {
	return document.createComment(e);
}
function to(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function no(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && ro(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function ro(e) {
	if (e != null) return e.nodeType;
}
function io(e) {
	return e.nodeName;
}
function ao(e) {
	return e.lastChild;
}
function oo(e) {
	return e.parentNode;
}
function so(e, t) {
	return e.appendChild(t);
}
function co(e, t) {
	e.before(t);
}
function lo(e) {
	e.remove();
}
function uo(e) {
	return e.nodeValue;
}
function fo(e, t) {
	return e.getAttribute(t);
}
function po(e, t) {
	e.removeAttribute(t);
}
function mo(e, t) {
	return e.hasAttribute(t);
}
function ho(e, t) {
	return document.importNode(e, t);
}
function go(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function _o(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function es(e, t) {
	e.style.removeProperty(t);
}
function ts(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/svelte/src/internal/client/error-handling.js
function ns(e) {
	var t = U;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	rs(e, t);
}
function rs(e, t) {
	if (e === le) throw e;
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
function is(e) {
	U === null && (H === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}(e), function() {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), mc && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}(e);
}
function as(e, t) {
	var n = U;
	n !== null && n.f & 8192 && (e |= g);
	var r = {
		ctx: ht,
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
		r: rn
	}, i = r;
	if (e & 4) ir === null ? mr.ensure().schedule(r, m) : ir.push(r);
	else if (t !== null) {
		try {
			ad(r);
		} catch (e) {
			throw tc(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= b));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), H !== null && H.f & 2 && !(e & 64))) {
		var a = H;
		(a.effects ??= []).push(i);
	}
	return r;
}
function os(e) {
	let t = as(8, null);
	return pt(t, p), t.teardown = e, t;
}
function ss(e) {
	is("$effect");
	var t = U.f;
	if (!H && t & 32 && ht !== null && !ht.i) {
		var n = ht;
		(n.e ??= []).push(e);
	} else return cs(e);
}
function cs(e) {
	return as(4, e);
}
var ls = !1;
function us(e) {
	mr.ensure();
	let t = as(64 | x, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? ic(t, () => {
			tc(t), n(void 0);
		}) : (tc(t), n(void 0));
	});
}
function ds(e) {
	return as(4, e);
}
function fs(e, t = 0) {
	return as(8 | t, e);
}
function V(e, t = [], n = [], r = []) {
	(function(e, t, n, r) {
		r(t.map(nn() ? on : sn));
	})(r, t, n, (t) => {
		as(8, () => {
			e(...t.map(W));
		});
	});
}
function ps(e, t = 0) {
	return as(16 | t, e);
}
function ms(e) {
	return as(32 | x, e);
}
function hs(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = mc, r = hc, i = N, a = H;
		gc(!0), nl(null);
		try {
			t.call(null);
		} catch (t) {
			rs(t, e.parent);
		} finally {
			gc(n, r), gn(i), nl(a);
		}
	}
}
function gs(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && rc(r), ec(r)) : tc(r, t), r = i;
	}
}
function _s(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (rc(t), ec(t)) : t.f & 32 || tc(t), t = n;
	}
}
function ec(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = pr.length - 1; t >= 0; t--) e.wv >= pr[t] && fr[t].push(e);
	}(e);
}
function tc(e, t = !0) {
	var n = !1;
	try {
		(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (nc(e.nodes.start, e.nodes.end), n = !0), e.f |= y, gs(e, t && !n), id(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		hs(e);
	} finally {}
	e.f ^= y, e.f |= _;
	var i = e.parent;
	i !== null && i.first !== null && rc(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function nc(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ fa(e);
		lo(e), e = n;
	}
}
function rc(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function ic(e, t, n = !0) {
	var r = [];
	e.f |= 256, ac(e, r, !0);
	var i = () => {
		n && tc(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = N, s = () => {
			if (!--a) {
				var e = N;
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
function ac(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= g;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 33554496)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				ac(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function oc(e) {
	if (e.f & 8448) {
		var t = (e.f & S) === 0;
		t && (e.f &= -257), sc(e, !0, t);
	}
}
function sc(e, t, n) {
	e.f &= ~g, e.f & 1024 || mr.ensure().schedule(e, h);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 33554752 || sc(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function cc(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ fa(n);
			so(t, n), n = i;
		}
	} finally {}
}
// node_modules/svelte/src/internal/client/legacy.js
var lc = null, uc = !1;
function dc() {
	uc || (uc = !0, go(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[se]?.();
		});
	}, { capture: !0 }));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function fc(e) {
	var t = H, n = U;
	nl(null), rl(null);
	try {
		return e();
	} finally {
		nl(t), rl(n);
	}
}
function pc(e, t, n, r = n) {
	e.addEventListener(t, () => fc(n));
	let i = e[se];
	e[se] = i ? () => {
		i(), r(!0);
	} : () => r(!0), dc();
}
// node_modules/svelte/src/internal/client/runtime.js
var mc = !1, hc = 0;
function gc(e, t = ul) {
	mc = e, hc = t;
}
var _c = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, H = null, el = null, tl = !1;
function nl(e) {
	H = e;
}
var U = null;
function rl(e) {
	U = e;
}
var il = null;
function al(e) {
	H !== null && (H.f & 2097152 || H.f & 2) && (il ??= /* @__PURE__ */ new Set()).add(e);
}
var ol = null, sl = 0, cl = null, ll = null, ul = 1, dl = 0, fl = dl;
function pl(e) {
	fl = e;
}
var ml = 0, hl = null, gl = 0;
function _l() {
	ml !== 0 && (hl?.clear(), gl++);
}
function eu() {
	ml = 0, hl = null;
}
function tu(e = !1) {
	return e || _l(), ++ul;
}
function nu(e) {
	return P === null ? (un(e), e.wv) : e.f & 2 ? dn(e).wv : (P.get(e) ?? e).wv;
}
function ru(e, t, n = null) {
	if (e !== null) {
		ml !== 0 && P !== null && (ml += t.length) > 1e5 && (hl ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = nu(e[r]);
			if (su(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function iu(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (su(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (P === null ? un(a) : o = dn(a), su(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (iu(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (nu(a) > t) return !0;
	}
	return !1;
}
function au(e) {
	return !!(e.f & 4194320) && F?.get_record(e) || e;
}
function ou(e) {
	var t = e.f & 2 ? e.parent : e;
	return su(t) ? null : t;
}
function su(e) {
	return e !== null && !!(e.f & 16384);
}
function cu(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = ou(e);
	if (t & 67108864) {
		if (iu(e.deps, e.wv, n)) return !0;
	} else {
		var r = au(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (P === null) {
			var o = ml !== 0, s = gl;
			if (o && (ml += a.length) > 1e5 && (hl ??= /* @__PURE__ */ new Map(), !(t & 512) && hl.get(e) === null)) return !1;
			if (!ru(i, a, n)) return !0;
			o && (t & 514) == 2 && s === gl && !su(n) && hl?.set(e, null);
		} else if (!ru(i, a, n)) return !0;
	}
	return su(n) || t & 512 && pt(e, p), !1;
}
function lu(e, t, n) {
	var r = e.reactions;
	if (r !== null && !(il !== null && il.has(e))) for (var i = n === void 0 ? m : h, a = 0; a < r.length; a++) {
		var o = r[a];
		if (o.f & 2) {
			var s = o;
			if ((n ??= /* @__PURE__ */ new Set()).has(s)) continue;
			n.add(s), lu(s, t, n);
		} else t === o && mr.ensure().schedule(t, i);
	}
}
var uu = null;
function du(e) {
	var t = ol, n = sl, r = cl, i = ll, a = H, o = el, s = il, c = ht, l = tl, u = fl, d = e.f;
	ol = null, sl = 0, ll = cl = null, H = d & 96 ? null : e, il = null, el = e, gt(e.ctx), tl = !1, fl = ++dl;
	var f = uu;
	uu = null;
	try {
		e.f |= C;
		var p = (0, e.fn)();
		if (e.f |= v, fu(e, d, p, !1), nn() && ll !== null && !tl && (ol !== null || sl > 0) && !(e.f & 6146)) for (var m = 0; m < ll.length; m++) lu(ll[m], e);
		return a !== null && a !== e && ll !== null && (i === null ? i = ll : i.push(...ll)), p;
	} catch (t) {
		var h = t;
		try {
			h = ns(t);
		} finally {
			fu(e, d, h, h === t);
		}
		return h;
	} finally {
		if (uu?.signal, o !== null && o !== e) {
			if (dl++, o.deps !== null) for (let e = 0; e < n; e += 1) o.deps[e].rv = dl;
			if (t !== null) for (let e of t) e.rv = dl;
		}
		e.f ^= C, ol = t, sl = n, cl = r, ll = i, H = a, el = o, il = s, gt(c), tl = l, fl = u, uu = f;
	}
}
function fu(e, t, n, r) {
	var i = e.deps, a = sl + (ol === null ? 0 : ol.length), o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && mc) {
			for (var s = 0, c = 0; c < a; c++) {
				var l = c < sl ? i[c] : ol[c - sl];
				s = Math.max(s, ld(l));
			}
			_c = {
				v: n,
				wv: s,
				e: r,
				assigned: (t & E) !== 0
			};
		} else if (t & 2 && P === null && pn !== null && pn.next !== null && hu(e, t), ol === null && P === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var u = 0; u < a; u++) o[u] = i[u].wv;
			o.length !== a && (o.length = a), t & 2 && pu(e, n, r);
		} else mu(e, t, a, n, r);
	}
}
function pu(e, t, n) {
	var r = e.f & ~E;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = tu(!0), r = n ? r | T : r & ~T), e.f = r, mt(e);
}
function mu(e, t, r, i, a) {
	var o = !(t & 4194304) && (t & 32784) != 32784 ? !1 : F !== null && F === M;
	if (P !== null && t & 2) {
		var s = P.get(e);
		s !== void 0 && s.wv !== e.wv && (o = !0);
	}
	var c = e.deps, l = c;
	(ol !== null || sl !== c?.length) && (l = sl === 0 ? ol : c.slice(0, sl).concat(ol ?? []));
	for (var u = !o && P === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
		var f = l[d];
		u[d] = gu(f), P !== null && t & 2 && (u[d] !== f.wv || (f.f & 1026) == 2) && (o = !0);
	}
	u.length !== r && (u.length = r), !o && P !== null && t & 2 && hu(e, t);
	var p = o || ed(e), m = H !== null && !tl && !!(e.f & 512), h = e.edges;
	if (o && h !== null) {
		if (ol !== null) {
			e.edges = h = h.slice();
			for (f of ol) n.call(h, f) || (h.push(f), m && (f.reactions ??= []).push(e));
		}
	} else if (!p && h === c) {
		if (h !== null) for (d = sl; d < h.length; d++) rd(e, h[d]);
		if (m && ol !== null) for (f of ol) (f.reactions ??= []).push(e);
		e.edges = l;
	} else {
		var g = new Set(l);
		if (p) for (var _ = pn; _ !== null; _ = _.next) for (f of _.records?.get(e)?.deps ?? []) g.add(f);
		var v = p ? Array.from(g) : l;
		for (f of h ?? []) g.delete(f) || rd(e, f);
		if (m) for (f of g) (f.reactions ??= []).push(e);
		e.edges = v;
	}
	if (o) {
		var y = F;
		(y.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: l,
			dv: u,
			v: i,
			e: a,
			wv: function(e, t, n, r) {
				return e.wv;
			}(e, y, i, a),
			ac: uu
		} : {
			deps: l,
			dv: u,
			ac: uu
		});
	} else e.deps = l, e.dv = u, t & 2 && (pu(e, i, a), F?.records?.delete(e));
}
function hu(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = pn; i !== null; i = i.next) i !== F && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & T) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function gu(e) {
	if (P === null) return e.wv;
	if (e.f & 2) {
		var t = tr.get(e);
		return t === void 0 ? cl?.get(e) ?? -1 : t.wv;
	}
	return (P.get(e) ?? e).wv;
}
function _u(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | T : n.f & ~T) & ~E, mt(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function ed(e) {
	for (var t = pn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function td(e) {
	var t = e.edges, r = e.deps;
	if (!(t === r || ed(e))) {
		for (var i of t) r !== null && n.call(r, i) || rd(e, i);
		e.edges = r;
	}
}
function nd(e, t) {
	var r = e.reactions ??= [];
	n.call(r, t) || r.push(t);
}
function rd(e, r) {
	let i = r.reactions;
	if (i !== null) {
		var a = t.call(i, e);
		if (a !== -1) {
			var o = i.length - 1;
			o === 0 ? i = r.reactions = null : (i[a] = i[o], i.pop());
		}
	}
	if (i === null && r.f & 2 && (ol === null || !n.call(ol, r))) {
		var s = r;
		s.f & 512 && (s.f ^= 512, tr?.delete(s)), s.v !== D && mt(s), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), id(t), gs(t));
		}(s), id(s);
	}
}
function id(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) rd(e, t[n]);
}
function ad(e) {
	var t = e.f;
	if (!(t & 16384)) {
		pt(e, p);
		var n = U;
		U = e;
		try {
			if (t & 16777232 ? _s(e) : gs(e), hs(e), e.f & 16384) return;
			var r = du(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = ul);
		} finally {
			U = n;
		}
	}
}
async function od() {
	await Promise.resolve(), function(e) {
		return hr(e);
	}();
}
function W(e) {
	var t = e.f, r = !!(t & 2), i = !1;
	lc?.add(e);
	var a = null;
	if (H !== null && !tl && !(U !== null && U.f & 16384) && (il === null || !il.has(e))) {
		i = r && !(e.f & 512) && !!(H.f & 512);
		var o = H.deps;
		if (H.f & 2097152) e.rv < dl && (e.rv = dl, ol === null && o !== null && o[sl] === e ? sl++ : ol === null ? ol = [e] : ol.push(e));
		else {
			a = H;
			var s = H.edges;
			s !== null && n.call(s, e) || (H.edges = s === null ? [e] : [...s, e]), nd(e, H);
		}
	}
	if (mc) {
		var c = cd(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (r) {
		var u = e, d = (u.f & v) === 0;
		if (i && (u.f |= 512), !(t & 512) && !d && ml === 0) {
			ml = 1;
			try {
				P === null ? un(u) : l = dn(u);
			} finally {
				eu();
			}
		} else P === null ? un(u) : l = dn(u);
		if (l !== void 0 && !(u.f & 512) && H !== null && !tl && H.f & 2097152) {
			var f = (cl ??= /* @__PURE__ */ new Map()).get(u);
			cl.set(u, f === void 0 || f === l.wv ? l.wv : -1);
		}
		i && !d && (fn(u), sd(u));
	} else P !== null && (l = P.get(e));
	if (a !== null && function(e, t, r) {
		var i = au(e), a = i.deps;
		i.dv === null || a !== null && n.call(a, t) || (i.deps = a === null ? [t] : [...a, t], i.dv.push(r));
	}(a, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function sd(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) nd(t, e), t.f & 2 && !(t.f & 512) && (fn(t), sd(t));
}
function cd(e) {
	var t = e.wv > hc ? void 0 : N?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (N ?? _n()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? P?.get(n), o = a === void 0 ? (n.f & E) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & T) !== 0,
		assigned: (n.f & E) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = ld(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (ln(n), i = _c, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function ld(e) {
	return (cd(e) ?? P?.get(e) ?? e).wv;
}
function ud(e) {
	var t = tl;
	try {
		return tl = !0, e();
	} finally {
		tl = t;
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var dd = ["touchstart", "touchmove"];
function fd(e) {
	return dd.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var pd = Symbol("events"), md = Symbol("propagation stopped at"), hd = /* @__PURE__ */ new Set(), gd = /* @__PURE__ */ new Set();
function _d(e, t, n, r = {}) {
	var i = rn != null;
	function a(...e) {
		if (i) return fc(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || sf.call(t, a), r.capture || a[md] !== t) return fc(() => n?.call(this, a));
	}
	return go(t, e, a, r), a;
}
function ef(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = _d(e, t, n, a);
	rn == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && os(() => {
		{
			let n = t, r = e, i = o, s = a;
			n.removeEventListener(r, i, s);
		}
	});
}
function G(e, t, n) {
	(t[pd] ??= {})[e] = n;
}
function tf(e) {
	for (var t = 0; t < e.length; t++) hd.add(e[t]);
	for (var n of gd) n(e);
}
var nf = /* @__PURE__ */ new Map();
function rf(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (!t.has(i)) {
				t.add(i);
				var a = fd(i);
				for (let t of [e, document]) {
					var o = nf.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), nf.set(t, o));
					var s = o.get(i);
					s === void 0 ? (t.addEventListener(i, sf, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(r(hd)), gd.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = nf.get(t), a = i.get(r);
			--a == 0 ? (t.removeEventListener(r, sf), i.delete(r), i.size === 0 && nf.delete(t)) : i.set(r, a);
		}
		gd.delete(n);
	};
}
var af = null, of = !1;
function sf(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[md] === t)) {
		n || delete e[md];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		af = e, of || (of = !0, setTimeout(() => {
			of = !1, af = null;
		}));
		var c = 0, l = af === e && e[pd];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[pd] = t;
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
			var f = H, p = U;
			nl(null), rl(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[pd]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[md] = t);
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
				s = null, e[pd] = t, delete e.currentTarget, nl(f), rl(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var cf = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function lf(e) {
	var t, n = ga("template");
	return function(e, t) {
		e.innerHTML = t;
	}(n, (t = e.replaceAll("<!>", "<!---->"), cf?.createHTML(t) ?? t)), n.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function uf(e, t) {
	var n = U;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function K(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (O) return uf(k, null), k;
		r === void 0 && (r = lf(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ da(r)));
		var t = ho(r, !0);
		return n ? uf(/* @__PURE__ */ da(t), ao(t)) : uf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function df(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (O) return uf(k, null), k;
		if (!o) {
			var e = /* @__PURE__ */ da(lf(a));
			if (i) for (o = _a(); /* @__PURE__ */ da(e);) so(o, /* @__PURE__ */ da(e));
			else o = /* @__PURE__ */ da(e);
		}
		var t = ho(o, !0);
		return i ? uf(/* @__PURE__ */ da(t), ao(t)) : uf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function ff(e, t) {
	return /* @__PURE__ */ df(e, t, "svg");
}
function pf(e = "") {
	if (!O) {
		var t = function(e) {
			return document.createTextNode(e);
		}(e + "");
		return uf(t, t), t;
	}
	var n = k;
	return ro(n) === 3 ? no(n) : (co(n, n = la()), pe(n)), uf(n, n), n;
}
function mf() {
	if (O) return uf(k, null), k;
	var e = _a(), t = eo(""), n = ua();
	return so(e, t), so(e, n), uf(t, n), e;
}
function q(e, t) {
	if (O) {
		var n = U;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = k), me();
	} else e !== null && co(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var hf = b | x, gf = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = O ? k : null;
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
			var t = U;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = U.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = ps(() => {
			if (O) {
				let e = _e(this.#t);
				if (me(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, hf), O && (this.#e = k);
	}
	#u() {
		var e = O;
		try {
			this.#a = ms(() => this.#r(this.#e));
		} catch (t) {
			e && fe(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		ut(r), t && (this.#s = ms(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? de() : (t = !0, n && it(), this.#s !== null && ic(this.#s, () => {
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
					rs(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (_ | y)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = ms(() => {
				this.#r(this.#e);
			}), mr.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = U, n = H, r = ht;
		rl(this.#i), nl(this.#i), gt(this.#i.ctx);
		try {
			return mr.ensure().with_view(e);
		} finally {
			rl(t), nl(n), gt(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && ic(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			co(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) pt(t, m), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function J(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[oe] ??= uo(e)) && (e[oe] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function _f(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = us(() => {
		var o = n ?? so(t, ua());
		new gf(o, { pending: () => {} }, (t) => {
			_t({});
			var n = ht;
			if (a && (n.c = a), i && (r.$$events = i), O && uf(t, null), l = e(t, r) || tn(), O && (U.nodes.end = k, k === null || ro(k) !== 8 || uo(k) !== "]")) throw ue(), le;
			en();
		}, s);
		var u = c ? null : rf(t);
		return () => {
			if (u?.(), o !== n) {
				var e = oo(o);
				e && function(e, t) {
					return e.removeChild(t);
				}(e, o);
			}
		};
	});
	return ep.set(l, u), l;
}
var ep = /* @__PURE__ */ new WeakMap(), tp = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = rn;
	}
	#o = (e) => {
		if (this.#e.has(e)) try {
			var t = this.#e.get(e), n = this.#t.get(t);
			if (n) oc(n), this.#r.delete(t);
			else {
				var r = this.#n.get(t);
				r && (this.#t.set(t, r.effect), this.#n.delete(t), lo(ao(r.fragment)), co(this.anchor, r.fragment), n = r.effect, n.f &= ~S, oc(n));
			}
			this.#s(e);
			for (let [e, r] of this.#t) {
				if (e === t || this.#r.has(e)) continue;
				let i = () => {
					if (Array.from(this.#e.values()).includes(e)) {
						var t = _a();
						cc(r, t), r.f |= S, oc(r), so(t, ua()), this.#n.set(e, {
							effect: r,
							fragment: t
						});
					} else tc(r);
					this.#r.delete(e), this.#t.delete(e);
				};
				this.#i || !n ? (this.#r.add(e), ic(r, i, !1)) : i();
			}
		} finally {}
	};
	#s = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (tc(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = M, r = ha();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = _a(), a = ua();
				so(i, a);
				var o = ms(() => t(a));
				o.f |= S, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, ms(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), O && (this.anchor = k), r) {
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
function Y(e, t, n = !1) {
	var r;
	O && (r = k, me());
	var i = new tp(e);
	function a(e, t) {
		if (O) {
			var n = _e(r);
			if (e !== parseInt(n.substring(1))) {
				var a = ge();
				pe(a), i.anchor = a, fe(!1), i.ensure(e, t), fe(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	ps(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? b : 0);
}
// node_modules/svelte/src/internal/shared/attributes.js
var np = [..." 	\n\r\f\xA0\v\ufeff"];
function rp(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) {
		for (var i of Object.keys(n)) if (n[i]) r = r ? r + " " + i : i;
		else if (r.length) for (var a = i.length, o = 0; (o = r.indexOf(i, o)) >= 0;) {
			var s = o + a;
			(o === 0 || np.includes(r[o - 1])) && (s === r.length || np.includes(r[s])) ? r = (o === 0 ? "" : r.substring(0, o)) + r.substring(s + 1) : o = s;
		}
	}
	return r === "" ? null : r;
}
function ip(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function ap(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function op(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
			var a = !1, o = 0, s = !1, c = [];
			r && c.push(...Object.keys(r).map(ap)), i && c.push(...Object.keys(i).map(ap));
			var l = 0, u = -1;
			let t = e.length;
			for (var d = 0; d < t; d++) {
				var f = e[d];
				if (s ? f === "/" && e[d - 1] === "*" && (s = !1) : a ? a === f && (a = !1) : f === "/" && e[d + 1] === "*" ? s = !0 : f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" && o--, !s && a === !1 && o === 0) {
					if (f === ":" && u === -1) u = d;
					else if (f === ";" || d === t - 1) {
						if (u !== -1) {
							var p = ap(e.substring(l, u).trim());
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
		return r && (n += ip(r)), i && (n += ip(i, !0)), (n = n.trim()) === "" ? null : n;
	}
	return e == null ? null : String(e);
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function sp(e, t) {
	return t;
}
function cp(e, t, n) {
	for (var i = [], a = t.length, o, s = 0; s < a; s++) {
		let n = t[s];
		ic(n, () => {
			if (o) {
				if (o.pending.delete(n), o.done.add(n), o.pending.size === 0) {
					var t = e.outrogroups;
					up(e, r(o.done)), t.delete(o), t.size === 0 && (e.outrogroups = null);
				}
			} else i.push(n);
		}, !1);
	}
	if (i.length === a) {
		var c = n !== null && e.pending.size === 0;
		if (c) {
			var l = n, u = oo(l);
			ma(u), so(u, l), e.items.clear();
		}
		up(e, t, !c);
	} else {
		o = {
			pending: new Set(t),
			done: new Set(i)
		};
		for (let e of i) o.pending.delete(e);
		(e.outrogroups ??= /* @__PURE__ */ new Set()).add(o);
	}
}
function lp(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function up(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? lp(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= S, cc(a, _a()), oc(a), a !== e.effect.last && (nm(e, a.prev, a.next), nm(e, e.effect.last, a), nm(e, a, null))) : tc(t[i], n);
	}
}
function dp(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var fp = /* @__PURE__ */ new WeakMap(), pp = {};
function mp() {
	var e = fp.get(rn ?? pp);
	if (e) return e;
	var t = ua();
	return fp.set(rn ?? pp, t), t;
}
function hp(t, n, i, a, o, s = null) {
	var c = t, l = /* @__PURE__ */ new Map();
	if (n & 4) {
		var u = t;
		c = O ? pe(/* @__PURE__ */ da(u)) : so(u, ua());
	}
	O && me();
	var d = null, f = /* @__PURE__ */ sn(() => {
		var t = i();
		return e(t) ? t : t == null ? [] : r(t);
	}), p = /* @__PURE__ */ new Map(), m = 0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				if (v.pending.delete(e), m === 1) return;
				var t = W(f);
				v.fallback = d, _p(v, t, c, n, a), d !== null && (t.length === 0 ? d.f & 33554432 ? (d.f ^= S, tm(d, null, c)) : oc(d) : ic(d, () => {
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
				!(e ??= lp(v)).has(t) && !dp(v, t) && tc(t);
			}
			t = n;
		}
	}
	var v = {
		effect: ps(() => {
			var e = ++m === 1, t = W(f), r = t.length;
			let u = !1;
			O && _e(c) === "[!" != (r === 0) && (c = ge(), pe(c), fe(!1), u = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = M, y = ha() || !1, b = 0; b < r; b += 1) {
				O && ro(k) === 8 && uo(k) === "]" && (c = k, u = !0, fe(!1));
				var x = t[b], C = a(x, b), w = e ? null : l.get(C);
				w ? (w.v && hi(w.v, x), w.i && hi(w.i, b), y && v.unskip_effect(w.e)) : (w = em(l, e ? c : mp(), x, C, b, o, n, i), e || (w.e.f |= S), y && v.unskip_new_effect(w.e), l.set(C, w)), _.add(C);
			}
			if (r === 0 && s && !d && (e ? d = ms(() => s(c)) : (d = ms(() => s(mp())), d.f |= S, y && v.unskip_new_effect(d))), y && d !== null && (r === 0 ? v.unskip_effect(d) : v.skip_effect(d)), r > _.size && function(e, t, n) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}("", "", ""), O && r > 0 && pe(ge()), !e || y) {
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
			u && fe(!0), W(f);
		}),
		flags: n,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	O && (c = k);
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
		if (_.f & 8192 && (oc(_), o && (_.nodes?.a?.unfix(), (f ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 33554432) {
			if (_.f ^= S, o && _.nodes?.a?.unfix(), _ === l) tm(_, null, n), oc(_);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), nm(e, d, _), nm(e, _, y), tm(_, y, n), oc(_), d = _, p = [], m = [], l = gp(d.next);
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
		for (let t of e.outrogroups) t.pending.size === 0 && (up(e, r(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var T = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || T.push(_);
		for (; l !== null;) !(l.f & 33562624) && l !== e.fallback && T.push(l), l = gp(l.next);
		var E = T.length;
		if (E > 0) {
			var ee = i & 4 && s === 0 ? n : null;
			if (o) {
				for (v = 0; v < E; v += 1) {
					var te = T[v].nodes?.a;
					te?.measure(), te?.capture_size();
				}
				for (v = 0; v < E; v += 1) T[v].nodes?.a?.set_position();
				for (v = 0; v < E; v += 1) T[v].nodes?.a?.set_transform();
			}
			cp(e, T, ee);
		}
	}
	o && ut(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function em(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? di(n) : /* @__PURE__ */ fi(n, !1, !1) : null, l = o & 2 ? di(i) : null;
	return {
		v: c,
		i: l,
		e: ms(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function tm(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ fa(r);
		if (co(a, r), r === i) return;
		r = o;
	}
}
function nm(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function rm(e, t, ...n) {
	var r = new tp(e);
	ps(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, b);
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function im(e, t, n, r, i, a) {
	var o = e[ie];
	if (O || o !== n || o === void 0) {
		var s = rp(n, r, a);
		O && s === fo(e, "class") || (s == null ? po(e, "class") : t ? e.className = s : to(e, "class", s)), e[ie] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && ts(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function am(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? es(e, i) : _o(e, i, a, r));
	}
}
function om(e, t, n, r) {
	var i = e[ae];
	if (O || i !== t) {
		var a = op(t, r);
		O && a === fo(e, "style") || (a == null ? po(e, "style") : function(e, t) {
			e.style.cssText = t;
		}(e, a)), e[ae] = t;
	} else r && (Array.isArray(r) ? (am(e, n?.[0], r[0]), am(e, n?.[1], r[1], "important")) : am(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function sm(e, t) {
	t ? mo(e, "selected") || to(e, "selected", "") : po(e, "selected");
}
function cm(t, n) {
	var r = t.__defaultValue, i = t.multiple, a = i ? r ?? [] : null;
	if (!i || e(a)) {
		var o = t.selectedIndex, s = n && i ? new Set(t.selectedOptions) : null;
		for (var c of t.options) {
			var l = fm(c);
			sm(c, i ? a.includes(l) : aa(l, r));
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
		for (i of t.options) if (aa(fm(i), n)) {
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
	}), os(() => {
		t.disconnect();
	});
}
function dm(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet(), i = !0;
	pc(e, "change", (t) => {
		var i = t ? "[selected]" : ":checked", a;
		if (e.multiple) a = [].map.call(e.querySelectorAll(i), fm);
		else {
			var o = e.querySelector(i) ?? e.querySelector("option:not([disabled])");
			a = o && fm(o);
		}
		n(a), e.__value = a, M !== null && r.add(M);
	}), ds(() => {
		var a = t();
		if (!(e === document.activeElement && r.has(F))) {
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
var mm = Symbol("is custom element"), hm = Symbol("is html"), gm = ce ? "link" : "LINK";
function X(e) {
	if (O) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, mo(e, "value")) {
					var n = e.value;
					Z(e, "value", null), e.value = n;
				}
				if (mo(e, "checked")) {
					var r = e.checked;
					Z(e, "checked", null), e.checked = r;
				}
			}
		};
		e[se] = n, ut(n), dc();
	}
}
function _m(e, t) {
	var n = th(e);
	n.value === (n.value = t ?? void 0) || rn == null && typeof t == "string" && e.value === t || function(e, t) {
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
	if (!(O && (i[t] = fo(e, t), t === "src" || t === "srcset" || t === "href" && io(e) === gm))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? po(e, t) : typeof n != "string" && rh(e).has(t) ? e[t] = n : (!O || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && to(e, t, n));
	}
}
function th(e) {
	return e[re] ??= {
		[mm]: io(e).includes("-"),
		[hm]: rn == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var nh = /* @__PURE__ */ new Map();
function rh(e) {
	var t = fo(e, "is"), n = t || io(e), r = nh.get(n);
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
	pc(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = lh(e) ? uh(a) : a, n(a), M !== null && r.add(M), await od(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (O && e.defaultValue !== e.value || ud(t) == null && e.value) && (n(lh(e) ? uh(e.value) : e.value), M !== null && r.add(M)), fs(() => {
		var n = t();
		e === document.activeElement && r.has(F) || lh(e) && n === uh(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
var ah = /* @__PURE__ */ new Set();
function oh(e, t, n, r, i = r) {
	var a = n.getAttribute("type") === "checkbox", o = e;
	let s = !1;
	if (t !== null) for (var c of t) o = o[c] ??= [];
	o.push(n), pc(n, "change", () => {
		var e = n.__value;
		a && (e = ch(o, e, n.checked)), i(e);
	}, () => i(a ? [] : null)), fs(() => {
		var e = r();
		O && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = aa(n.__value, e);
	}), os(() => {
		var e = o.indexOf(n);
		e !== -1 && o.splice(e, 1);
	}), ah.has(o) || (ah.add(o), ut(() => {
		o.sort((e, t) => e.compareDocumentPosition(t) === 4 ? -1 : 1), ah.delete(o);
	})), ut(() => {
		if (s) {
			var e = a ? ch(o, e, n.checked) : o.find((e) => e.checked)?.__value;
			i(e);
		}
	});
}
function sh(e, t, n = t) {
	pc(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (O && e.defaultChecked !== e.checked || ud(t) == null) && n(e.checked), fs(() => {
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
	var i = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o ? (l ??= /* @__PURE__ */ on(r), W(l)) : (c && (c = !1, s = o ? ud(r) : r), s);
	let d;
	if (i) {
		var f = ee in e || ne in e;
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
	var _ = (n & 1 ? on : sn)(h);
	i && W(_);
	var v = U;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? W(_) : i ? ra(e) : e;
			return L(_, n), s !== void 0 && (s = n), e;
		}
		return v.f & 16384 ? _.v : W(_);
	});
}
// node_modules/svelte/src/index-client.js
function hh(e) {
	ht === null && function(e) {
		throw Error("https://svelte.dev/e/lifecycle_outside_component");
	}("onMount"), ss(() => {
		let t = ud(e);
		if (typeof t == "function") return t;
	});
}
// node_modules/svelte/src/internal/disclose-version.js
(function() {
	if (oa === void 0) {
		oa = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		sa = a(t, "firstChild").get, ca = a(t, "nextSibling").get, u(e) && (e[ie] = void 0, e[re] = null, e[ae] = void 0, e.__e = void 0), u(n) && (n[oe] = void 0);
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
	if (!i.ok) throw i.status === 404 && !a?.sentinel ? Error(Q("err_routes", { instance: rg })) : i.status === 401 || i.status === 403 ? Error(a?.error || Q("err_session")) : Error(a?.error || Q("err_status", { status: i.status }));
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
}, r_ = /* @__PURE__ */ K("<span class=\"svelte-1knyfmf\"><i class=\"svelte-1knyfmf\"></i> </span>"), i_ = /* @__PURE__ */ K("<div class=\"quiet svelte-1knyfmf\"> </div>"), a_ = /* @__PURE__ */ ff("<line></line><text text-anchor=\"end\" class=\"tick svelte-1knyfmf\"> </text>", 1), o_ = /* @__PURE__ */ ff("<path></path>"), s_ = /* @__PURE__ */ ff("<!><rect fill=\"transparent\" role=\"presentation\"></rect>", 1), c_ = /* @__PURE__ */ K("<span class=\"svelte-1knyfmf\"><i class=\"svelte-1knyfmf\"></i> <b class=\"svelte-1knyfmf\"> </b></span>"), l_ = /* @__PURE__ */ K("<div class=\"tip svelte-1knyfmf\"><strong> </strong> <!></div>"), u_ = /* @__PURE__ */ K("<th class=\"r\"> </th>"), d_ = /* @__PURE__ */ K("<td class=\"r\"> </td>"), f_ = /* @__PURE__ */ K("<tr><td> </td><!></tr>"), p_ = /* @__PURE__ */ K("<table class=\"ks-table\" style=\"margin-top:8px\"><thead><tr><th> </th><!></tr></thead><tbody></tbody></table>"), m_ = /* @__PURE__ */ K("<div class=\"legend svelte-1knyfmf\" aria-hidden=\"true\"><!> <span class=\"unit svelte-1knyfmf\"> </span></div> <div class=\"plot svelte-1knyfmf\"><!> <svg role=\"img\" class=\"svelte-1knyfmf\"><!><!><text class=\"tick svelte-1knyfmf\"> </text><text text-anchor=\"end\" class=\"tick svelte-1knyfmf\"> </text></svg> <!></div> <button type=\"button\" class=\"ks-btn link\"> </button> <!>", 1);
function h_(e, t) {
	_t(t, !0);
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
	], i = /* @__PURE__ */ j(() => {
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
	}), a = /* @__PURE__ */ I(800), o = {
		l: 44,
		r: 8,
		t: 10,
		b: 24
	}, s = /* @__PURE__ */ j(() => Math.max(4, ...W(i).map((e) => e.total))), c = /* @__PURE__ */ j(() => {
		let e = W(s) / 3, t = 10 ** Math.floor(Math.log10(e)), n = [
			1,
			2,
			5,
			10
		].map((e) => e * t).find((t) => t >= e) || e, r = [];
		for (let e = 0; e <= W(s) + n * .999; e += n) r.push(Math.round(e));
		return r;
	}), l = /* @__PURE__ */ j(() => W(c)[W(c).length - 1] || 1), u = /* @__PURE__ */ j(() => Math.max(100, W(a) - o.l - o.r)), d = 190 - o.t - o.b, f = /* @__PURE__ */ j(() => W(u) / Math.max(1, W(i).length)), p = /* @__PURE__ */ j(() => Math.max(2, Math.min(14, W(f) - 2))), m = (e) => o.t + d - e / W(l) * d;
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
		let n = t.last ? Math.min(4, W(p) / 2, t.h) : 0;
		return `M${e},${t.y + t.h}V${t.y + n}Q${e},${t.y} ${e + n},${t.y}H${e + W(p) - n}Q${e + W(p)},${t.y} ${e + W(p)},${t.y + n}V${t.y + t.h}Z`;
	}
	let _ = /* @__PURE__ */ I(-1), v = /* @__PURE__ */ j(() => W(_) >= 0 ? W(i)[W(_)] : null), y = /* @__PURE__ */ I(!1), b = /* @__PURE__ */ j(() => W(i).reduce((e, t) => e + t.total, 0));
	var x = m_(), S = pa(x), C = R(S);
	hp(C, 17, () => r, (e) => e.key, (e, t) => {
		var n = r_(), r = R(n);
		let i;
		var a = B(r, 1, !0);
		A(n), V(() => {
			i = om(r, "", i, { background: W(t).color }), J(a, W(t).label);
		}), q(e, n);
	});
	var w = z(B(C, 2), !0);
	A(S);
	var T = B(S, 2), E = R(T), ee = (e) => {
		var t = i_(), n = z(t, !0);
		V((e) => J(n, e), [() => Q("chart_quiet")]), q(e, t);
	};
	Y(E, (e) => {
		W(b) === 0 && e(ee);
	});
	var te = B(E, 2);
	Z(te, "height", 190);
	var ne = R(te);
	hp(ne, 16, () => W(c), (e) => e, (e, t) => {
		var n = a_(), r = pa(n);
		let i;
		var s = B(r), c = z(s, !0);
		V((e, n, l, u) => {
			Z(r, "x1", o.l), Z(r, "x2", W(a) - o.r), Z(r, "y1", e), Z(r, "y2", n), i = im(r, 0, "grid svelte-1knyfmf", null, i, { base: t === 0 }), Z(s, "x", o.l - 8), Z(s, "y", l), J(c, u);
		}, [
			() => m(t),
			() => m(t),
			() => m(t) + 4,
			() => fg(t)
		]), q(e, n);
	});
	var re = B(ne);
	hp(re, 19, () => W(i), (e) => e.t, (e, t, n) => {
		let r = /* @__PURE__ */ j(() => o.l + W(n) * W(f) + (W(f) - W(p)) / 2);
		var i = s_(), a = pa(i);
		hp(a, 17, () => h(W(t)), sp, (e, t) => {
			var i = o_();
			V((e) => {
				Z(i, "d", e), Z(i, "fill", W(t).color), Z(i, "opacity", W(_) >= 0 && W(_) !== W(n) ? .45 : 1);
			}, [() => g(W(r), W(t))]), q(e, i);
		});
		var s = B(a);
		V(() => {
			Z(s, "x", o.l + W(n) * W(f)), Z(s, "y", o.t), Z(s, "width", W(f)), Z(s, "height", d);
		}), ef("mouseenter", s, () => L(_, W(n), !0)), ef("mouseleave", s, () => L(_, -1)), q(e, i);
	});
	var ie = B(re);
	Z(ie, "y", 184);
	var ae = z(ie, !0), oe = B(ie);
	Z(oe, "y", 184);
	var se = z(oe, !0);
	A(te);
	var ce = B(te, 2), le = (e) => {
		var t = l_();
		let n;
		var i = R(t), s = z(i, !0);
		hp(B(i, 2), 17, () => r, (e) => e.key, (e, t) => {
			var n = c_(), r = R(n);
			let i;
			var a = B(r, 1, !0), o = z(B(a), !0);
			A(n), V((e) => {
				i = om(r, "", i, { background: W(t).color }), J(a, W(t).label), J(o, e);
			}, [() => fg(W(v)[W(t).key])]), q(e, n);
		}), A(t), V((e, r) => {
			n = om(t, "", n, { left: e }), J(s, r);
		}, [() => `${Math.min(Math.max(o.l + W(_) * W(f) + W(f) / 2, 110), W(a) - 110)}px`, () => mg(W(v).t * 1e3)]), q(e, t);
	};
	Y(ce, (e) => {
		W(v) && e(le);
	}), A(T);
	var D = B(T, 2), ue = z(D, !0), de = B(D, 2), O = (e) => {
		var t = p_(), n = R(t), a = R(n), o = R(a), s = z(o, !0);
		hp(B(o), 17, () => r, (e) => e.key, (e, t) => {
			var n = u_(), r = z(n, !0);
			V(() => J(r, W(t).label)), q(e, n);
		}), A(a), A(n);
		var c = B(n);
		hp(c, 21, () => Array.from({ length: Math.ceil(W(i).length / 12) }, (e, t) => W(i).slice(t * 12, t * 12 + 12)), sp, (e, t) => {
			var n = f_(), i = R(n), a = z(i, !0);
			hp(B(i), 17, () => r, (e) => e.key, (e, n) => {
				var r = d_(), i = z(r, !0);
				V((e) => J(i, e), [() => fg(W(t).reduce((e, t) => e + t[W(n).key], 0))]), q(e, r);
			}), A(n), V((e) => J(a, e), [() => mg(W(t)[0].t * 1e3)]), q(e, n);
		}), A(c), A(t), V((e) => J(s, e), [() => Q("chart_minute")]), q(e, t);
	};
	Y(de, (e) => {
		W(y) && e(O);
	}), V((e, t, n, r, i) => {
		J(w, e), Z(te, "width", W(a)), Z(te, "aria-label", t), Z(ie, "x", o.l), J(ae, n), Z(oe, "x", W(a) - o.r), J(se, r), Z(D, "aria-expanded", W(y)), J(ue, i);
	}, [
		() => Q("chart_unit", { n: 5 }),
		() => Q("chart_aria"),
		() => Q("chart_start"),
		() => Q("chart_now"),
		() => W(y) ? Q("hide_table") : Q("show_table")
	]), function(e, t, n) {
		var r = dh.observe(e, () => n(e[t]));
		ds(() => (ud(() => n(e[t])), r));
	}(T, "clientWidth", (e) => L(a, e)), G("click", D, () => L(y, !W(y))), q(e, x), en();
}
tf(["click"]);
// src/lib/Help.svelte
var g_ = /* @__PURE__ */ K("<span class=\"bubble svelte-ymr6bo\" role=\"tooltip\"> </span>"), __ = /* @__PURE__ */ K("<span class=\"help svelte-ymr6bo\" role=\"presentation\"><button type=\"button\" class=\"q svelte-ymr6bo\">?</button> <!></span>");
function e1(e, t) {
	_t(t, !0);
	let n = mh(t, "label", 19, () => Q("help_default")), r = /* @__PURE__ */ I(!1), i = /* @__PURE__ */ I(!1), a = "ks-help-" + Math.random().toString(36).slice(2, 9);
	var o = __(), s = R(o), c = B(s, 2), l = (e) => {
		var n = g_(), r = z(n, !0);
		V(() => {
			Z(n, "id", a), J(r, t.text);
		}), q(e, n);
	};
	Y(c, (e) => {
		W(r) && e(l);
	}), A(o), V(() => {
		Z(s, "aria-label", n()), Z(s, "aria-expanded", W(r)), Z(s, "aria-describedby", W(r) ? a : void 0);
	}), ef("mouseenter", o, () => L(r, !0)), ef("mouseleave", o, () => L(r, W(i), !0)), G("click", s, () => {
		L(i, !W(i)), L(r, W(i), !0);
	}), ef("focus", s, () => L(r, !0)), ef("blur", s, () => {
		L(i, !1), L(r, !1);
	}), G("keydown", s, (e) => {
		e.key === "Escape" && (L(i, !1), L(r, !1));
	}), q(e, o), en();
}
tf(["click", "keydown"]);
// src/Live.svelte
var t1 = /* @__PURE__ */ K("<div class=\"ks-note error\" style=\"margin-bottom:14px\"> </div>"), n1 = /* @__PURE__ */ K("<div class=\"ks-card\"><h2> </h2> <p style=\"margin:8px 0 14px\"> </p> <button type=\"button\" class=\"ks-btn primary\"> </button></div>"), r1 = /* @__PURE__ */ K("<div class=\"ks-empty\"> </div>"), i1 = /* @__PURE__ */ K("<div class=\"ks-note warn\" style=\"margin-bottom:14px\"> <button type=\"button\" class=\"ks-btn link\"> </button></div>"), a1 = /* @__PURE__ */ K("<div class=\"ks-note warn\" style=\"margin-bottom:14px\"><strong> </strong> </div>"), o1 = /* @__PURE__ */ K("<div class=\"ks-note good\" style=\"margin-bottom:14px\"> </div>"), s1 = /* @__PURE__ */ K("<div class=\"ks-note warn proxy svelte-tr1x4p\" style=\"margin-bottom:14px\"><div><strong> </strong> </div> <button type=\"button\" class=\"ks-btn small primary\"> </button></div>"), c1 = /* @__PURE__ */ K("<button type=\"button\" class=\"ks-btn small\"> </button>"), l1 = /* @__PURE__ */ K("<span class=\"cc svelte-tr1x4p\"> </span>"), u1 = /* @__PURE__ */ K("<tr><td><div class=\"ks-mono gua svelte-tr1x4p\"> </div> <div class=\"ua svelte-tr1x4p\"> <!></div> <div></div></td><td class=\"r svelte-tr1x4p\"><div> </div> <div class=\"ua svelte-tr1x4p\"> </div></td></tr>"), d1 = /* @__PURE__ */ K("<div class=\"ks-card\" style=\"margin-bottom:16px\"><div class=\"ks-card-head\"><h2> <!></h2></div> <table class=\"ks-table groups svelte-tr1x4p\"><tbody></tbody></table></div>"), f1 = /* @__PURE__ */ K("<span class=\"ks-badge check\"> </span>"), p1 = /* @__PURE__ */ K("<span class=\"ks-badge stop\"> </span>"), m1 = /* @__PURE__ */ K("<button type=\"button\" class=\"ks-btn small danger\"> </button>"), h1 = /* @__PURE__ */ K("<tr><td><span class=\"ks-mono\"> </span><!> <div class=\"ua svelte-tr1x4p\"> </div></td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td> </td><td class=\"r\"><!></td></tr>"), g1 = /* @__PURE__ */ K("<table class=\"ks-table\"><thead><tr><th> </th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th> </th><th></th></tr></thead><tbody></tbody></table>"), _1 = /* @__PURE__ */ K("<tr><td><span class=\"ks-mono\"> </span><div class=\"ua svelte-tr1x4p\"> </div></td><td class=\"r\"><button type=\"button\" class=\"ks-btn small\"> </button></td></tr>"), e0 = /* @__PURE__ */ K("<table class=\"ks-table\"><tbody></tbody></table>"), t0 = /* @__PURE__ */ K("<tr><td> </td><td class=\"r\"> </td></tr>"), n0 = /* @__PURE__ */ K("<h3 style=\"margin:18px 0 6px\"> </h3> <table class=\"ks-table\"><tbody></tbody></table>", 1), r0 = /* @__PURE__ */ K("<button type=\"button\"> </button>"), i0 = /* @__PURE__ */ K("<span class=\"would svelte-tr1x4p\"> </span>"), a0 = /* @__PURE__ */ K("<tr><td class=\"ks-mono\"> </td><td><span class=\"ks-mono\"> </span><!></td><td><span> </span><!></td><td> </td><td class=\"ks-clip ks-mono\"> </td><td class=\"ks-clip\"> </td></tr>"), o0 = /* @__PURE__ */ K("<div class=\"feed svelte-tr1x4p\"><table class=\"ks-table\"><thead><tr><th> </th><th> </th><th> </th><th> </th><th style=\"width:34%\"> </th><th style=\"width:22%\"> </th></tr></thead><tbody></tbody></table></div> <p class=\"ks-sub\" style=\"margin-top:8px\"> </p>", 1), s0 = /* @__PURE__ */ K("<!> <!> <!> <!> <section class=\"tiles svelte-tr1x4p\"><div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> </span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> </span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> </span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> </span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v small svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"><!></span></div></section> <p class=\"ks-sub\" style=\"margin:6px 2px 16px\"> </p> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!></div> <!> <div class=\"ks-grid2\"><div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!> <!></div></div> <div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2> </h2> <div class=\"ks-inline\"><div class=\"chips svelte-tr1x4p\" role=\"group\"></div> <button type=\"button\" class=\"ks-btn small\"> </button></div></div> <!></div>", 1), c0 = /* @__PURE__ */ K("<!> <!>", 1);
function l0(e, t) {
	_t(t, !0);
	let n = /* @__PURE__ */ I(""), r = /* @__PURE__ */ I(null), i = /* @__PURE__ */ I(ra([])), a = /* @__PURE__ */ I(""), o = /* @__PURE__ */ I(!1), s = /* @__PURE__ */ I("stopped"), c = /* @__PURE__ */ I(""), l = /* @__PURE__ */ I(""), u = 0, d = [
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
		if (!(W(o) || document.hidden || f)) {
			f = !0;
			try {
				let e = await og(`/dashboard?since=${u}&window=300`);
				L(a, ""), L(r, e, !0);
				let t = (e.events ?? []).filter((e) => e.seq > u);
				e.running && t.length && (u = t[t.length - 1].seq, L(i, [...t.reverse(), ...W(i)].slice(0, 400), !0)), e.running && e.status?.last_seq < u && (u = 0, L(i, [], !0));
			} catch (e) {
				L(a, e.message, !0);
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
	let m = /* @__PURE__ */ j(() => W(r)?.stats?.totals), h = /* @__PURE__ */ j(() => {
		let e = {
			reached: 0,
			checks: 0,
			solved: 0,
			blocked: 0,
			slowed: 0
		};
		for (let t of W(r)?.stats?.series ?? []) e.reached += t.allow + t.pass, e.checks += t.challenge, e.solved += t.solved, e.blocked += t.deny, e.slowed += t.throttle;
		return e;
	}), g = /* @__PURE__ */ j(() => W(i).filter(d.find((e) => e.id === W(s)).match).slice(0, 120)), _ = /* @__PURE__ */ j(() => W(r)?.status?.mode === "monitor"), v = /* @__PURE__ */ j(() => W(r)?.status?.mode === "off"), y = /* @__PURE__ */ j(() => new Set((W(r)?.bans ?? []).map((e) => e.net.replace(/\/(32|128)$/, ""))));
	async function b(e, t) {
		L(c, e, !0), L(l, "");
		try {
			for (await t(); f;) await new Promise((e) => setTimeout(e, 50));
			await p();
		} catch (e) {
			L(l, e.message, !0);
		} finally {
			L(c, "");
		}
	}
	let x = (e, t) => b("ban:" + e, () => sg("/bans", {
		target: e,
		ttl_secs: t * 3600,
		reason: Q("ban_reason")
	})), S = /* @__PURE__ */ j(() => W(r)?.stats?.proxy_suspect), C = /* @__PURE__ */ j(() => W(r)?.stats?.crawler_groups || []), w = /* @__PURE__ */ j(() => new Set(W(C).map((e) => e.user_agent))), T = (e) => b("trust", async () => {
		await t.trustProxy(e), L(n, Q("proxy_trusted", { ip: e }), !0);
	}), E = (e) => b("unban:" + e, () => lg("/bans?target=" + encodeURIComponent(e))), ee = (e) => b("attack", () => sg("/attack", {
		on: e,
		secs: 0
	}));
	function te(e) {
		return e.action === "solved" ? Q("why_solved") : e.action === "failed" && {
			expired: Q("why_expired"),
			replayed: Q("why_replayed"),
			wrong_answer: Q("why_wrong"),
			bad_signature: Q("why_bad_sig"),
			malformed: Q("why_malformed")
		}[e.rule] || e.rule;
	}
	var ne = c0(), re = pa(ne), ie = (e) => {
		var t = t1(), n = z(t, !0);
		V(() => J(n, W(a))), q(e, t);
	};
	Y(re, (e) => {
		W(a) && e(ie);
	});
	var ae = B(re, 2), oe = (e) => {
		var n = n1(), r = R(n), i = z(r, !0), a = B(r, 2), o = z(a, !0), s = B(a, 2), c = z(s, !0);
		A(n), V((e, t, n) => {
			J(i, e), J(o, t), J(c, n);
		}, [
			() => Q("not_running_title"),
			() => Q("not_running_text"),
			() => Q("open_setup")
		]), G("click", s, function(...e) {
			t.goSetup?.apply(this, e);
		}), q(e, n);
	}, se = (e) => {
		var t = r1(), n = z(t, !0);
		V((e) => J(n, e), [() => Q("connecting")]), q(e, t);
	}, ce = (e) => {
		var a = s0(), u = pa(a), f = (e) => {
			var n = i1(), r = R(n), i = B(r), a = z(i, !0);
			A(n), V((e, t) => {
				J(r, `${e ?? ""} `), J(a, t);
			}, [() => Q("not_connected_note"), () => Q("finish_setup")]), G("click", i, function(...e) {
				t.goSetup?.apply(this, e);
			}), q(e, n);
		}, p = (e) => {
			var t = a1(), n = R(t), r = z(n, !0), i = B(n);
			A(t), V((e, t) => {
				J(r, e), J(i, ` ${t ?? ""}`);
			}, [() => Q("monitor_title"), () => Q("monitor_text")]), q(e, t);
		}, b = (e) => {
			var t = a1(), n = R(t), r = z(n, !0), i = B(n);
			A(t), V((e, t) => {
				J(r, e), J(i, ` ${t ?? ""}`);
			}, [() => Q("off_title"), () => Q("off_text")]), q(e, t);
		};
		Y(u, (e) => {
			t.setup?.status?.apache_enabled === 0 ? e(f) : W(_) ? e(p, 1) : W(v) && e(b, 2);
		});
		var ne = B(u, 2), re = (e) => {
			var t = t1(), n = z(t, !0);
			V(() => J(n, W(l))), q(e, t);
		};
		Y(ne, (e) => {
			W(l) && e(re);
		});
		var ie = B(ne, 2), ae = (e) => {
			var t = o1(), r = z(t, !0);
			V(() => J(r, W(n))), q(e, t);
		};
		Y(ie, (e) => {
			W(n) && e(ae);
		});
		var oe = B(ie, 2), se = (e) => {
			var t = s1(), n = R(t), r = R(n), i = z(r, !0), a = B(r);
			A(n);
			var o = B(n, 2), s = z(o, !0);
			A(t), V((e, t, n) => {
				J(i, e), J(a, ` ${t ?? ""}`), o.disabled = W(c) === "trust", J(s, n);
			}, [
				() => Q("proxy_title", {
					ip: W(S).ip,
					share: Math.round(W(S).share * 100)
				}),
				() => Q("proxy_text"),
				() => Q("proxy_trust", { ip: W(S).ip })
			]), G("click", o, () => T(W(S).ip)), q(e, t);
		};
		Y(oe, (e) => {
			W(S) && e(se);
		});
		var ce = B(oe, 2), le = R(ce), D = R(le), ue = z(D, !0), de = B(D, 2), O = z(de, !0), fe = z(B(de, 2), !0);
		A(le);
		var k = B(le, 2), pe = R(k), me = z(pe, !0), ge = B(pe, 2), _e = z(ge, !0), et = z(B(ge, 2), !0);
		A(k);
		var tt = B(k, 2), nt = R(tt), rt = z(nt, !0), it = B(nt, 2), at = z(it, !0), ot = z(B(it, 2), !0);
		A(tt);
		var st = B(tt, 2), ct = R(st), lt = z(ct, !0), ut = B(ct, 2), dt = z(ut, !0), ft = z(B(ut, 2), !0);
		A(st);
		var pt = B(st, 2);
		let mt;
		var ht = R(pt), gt = R(ht), _t = B(gt);
		{
			let e = /* @__PURE__ */ j(() => Q("attack_help"));
			e1(_t, { get text() {
				return W(e);
			} });
		}
		A(ht);
		var en = B(ht, 2), tn = z(en, !0), nn = B(en, 2), rn = R(nn), an = (e) => {
			var t = c1(), n = z(t, !0);
			V((e) => {
				t.disabled = W(c) === "attack", J(n, e);
			}, [() => Q("turn_off")]), G("click", t, () => ee(!1)), q(e, t);
		}, on = (e) => {
			var t = pf();
			V((e) => J(t, e), [() => Q("auto_on")]), q(e, t);
		}, sn = (e) => {
			var t = c1(), n = z(t, !0);
			V((e) => {
				t.disabled = W(c) === "attack", J(n, e);
			}, [() => Q("turn_on")]), G("click", t, () => ee(!0)), q(e, t);
		};
		Y(rn, (e) => {
			W(r).status.under_attack_forced ? e(an) : W(r).status.under_attack ? e(on, 1) : e(sn, -1);
		}), A(nn), A(pt), A(ce);
		var cn = B(ce, 2), ln = z(cn, !0), un = B(cn, 2), dn = R(un), fn = z(R(dn), !0);
		A(dn), h_(B(dn, 2), { get series() {
			return W(r).stats.series;
		} }), A(un);
		var pn = B(un, 2), mn = (e) => {
			var t = d1(), n = R(t), i = R(n), a = R(i), o = B(a);
			{
				let e = /* @__PURE__ */ j(() => Q("groups_help"));
				e1(o, { get text() {
					return W(e);
				} });
			}
			A(i), A(n);
			var s = B(n, 2), c = R(s);
			hp(c, 21, () => W(C), (e) => e.user_agent, (e, t) => {
				var n = u1(), i = R(n), a = R(i), o = z(a, !0), s = B(a, 2), c = R(s, !0), l = B(c), u = (e) => {
					var n = pf();
					V((e) => J(n, `\u00b7 ${e ?? ""}`), [() => Q("group_countries", { countries: fg(W(t).country_count) })]), q(e, n);
				};
				Y(l, (e) => {
					W(t).country_count && e(u);
				}), A(s);
				var d = B(s, 2);
				hp(d, 21, () => W(t).countries, (e) => e[0], (e, t) => {
					var n = l1(), r = z(n, !0);
					V((e) => {
						Z(n, "title", e), J(r, W(t)[0]);
					}, [() => fg(W(t)[1])]), q(e, n);
				}), A(d), A(i);
				var f = B(i), p = R(f), m = z(p, !0), h = z(B(p, 2), !0);
				A(f), A(n), V((e, n, r) => {
					Z(a, "title", W(t).user_agent), J(o, W(t).user_agent), J(c, e), J(m, n), J(h, r);
				}, [
					() => Q("group_summary", {
						addresses: fg(W(t).addresses),
						networks: fg(W(t).networks)
					}),
					() => Q("group_counts", {
						requests: fg(W(t).requests),
						stopped: fg(W(t).stopped),
						solved: fg(W(t).solved)
					}),
					() => e_(W(r).stats.now - W(t).last_seen)
				]), q(e, n);
			}), A(c), A(s), A(t), V((e) => J(a, `${e ?? ""} `), [() => Q("groups_title")]), q(e, t);
		};
		Y(pn, (e) => {
			W(C).length && e(mn);
		});
		var M = B(pn, 2), hn = R(M), N = R(hn), gn = R(N), _n = R(gn), er = B(_n);
		{
			let e = /* @__PURE__ */ j(() => Q("top_help"));
			e1(er, { get text() {
				return W(e);
			} });
		}
		A(gn), A(N);
		var P = B(N, 2), tr = (e) => {
			var t = r1(), n = z(t, !0);
			V((e) => J(n, e), [() => Q("top_empty")]), q(e, t);
		}, F = (e) => {
			var t = g1(), n = R(t), i = R(n), a = R(i), o = z(a, !0), s = B(a), l = z(s, !0), u = B(s), d = z(u, !0), f = B(u), p = z(f, !0), m = z(B(f), !0);
			he(), A(i), A(n);
			var h = B(n);
			hp(h, 21, () => W(r).stats.top_ips.slice(0, 10), (e) => e.ip, (e, t) => {
				var n = h1(), i = R(n), a = R(i), o = z(a, !0), s = B(a), l = (e) => {
					var n = l1(), r = z(n, !0);
					V(() => J(r, W(t).country)), q(e, n);
				};
				Y(s, (e) => {
					W(t).country && e(l);
				});
				var u = B(s, 2), d = z(u, !0);
				A(i);
				var f = B(i), p = z(f, !0), m = B(f), h = z(m, !0), g = B(m), _ = z(g, !0), v = B(g), b = z(v, !0), C = B(v), T = R(C), E = (e) => {
					var t = f1(), n = z(t, !0);
					V((e, r) => {
						Z(t, "title", e), J(n, r);
					}, [() => Q("proxy_badge_title"), () => Q("proxy_badge")]), q(e, t);
				}, ee = (e) => {
					var t = f1(), n = z(t, !0);
					V((e, r) => {
						Z(t, "title", e), J(n, r);
					}, [() => Q("group_badge_title"), () => Q("group_badge")]), q(e, t);
				}, te = /* @__PURE__ */ j(() => W(w).has(W(t).user_agent)), ne = (e) => {
					var t = p1(), n = z(t, !0);
					V((e) => J(n, e), [() => Q("badge_blocked")]), q(e, t);
				}, re = /* @__PURE__ */ j(() => W(y).has(W(t).ip)), ie = (e) => {
					var n = m1(), r = z(n, !0);
					V((e, i) => {
						n.disabled = W(c) === "ban:" + W(t).ip, Z(n, "title", e), J(r, i);
					}, [() => Q("block24_title"), () => Q("block24")]), G("click", n, () => x(W(t).ip, 24)), q(e, n);
				};
				Y(T, (e) => {
					W(S)?.ip === W(t).ip ? e(E) : W(te) ? e(ee, 1) : W(re) ? e(ne, 2) : e(ie, -1);
				}), A(C), A(n), V((e, n, r, i, a, s) => {
					J(o, W(t).ip), Z(u, "title", W(t).user_agent), J(d, e), J(p, n), J(h, r), Z(g, "title", i), J(_, a), J(b, s);
				}, [
					() => W(t).user_agent || Q("no_ua"),
					() => fg(W(t).denied),
					() => fg(W(t).throttled),
					() => Q("n_passed", { count: fg(W(t).solved) }),
					() => fg(W(t).challenged),
					() => e_(W(r).stats.now - W(t).last_seen)
				]), q(e, n);
			}), A(h), A(t), V((e, t, n, r, i) => {
				J(o, e), J(l, t), J(d, n), J(p, r), J(m, i);
			}, [
				() => Q("col_address"),
				() => Q("col_blocked"),
				() => Q("col_slowed"),
				() => Q("col_checks"),
				() => Q("col_last_seen")
			]), q(e, t);
		};
		Y(P, (e) => {
			W(r).stats.top_ips.length === 0 ? e(tr) : e(F, -1);
		}), A(hn);
		var nr = B(hn, 2), rr = R(nr), ir = R(rr), ar = R(ir), or = B(ar);
		{
			let e = /* @__PURE__ */ j(() => Q("bans_help"));
			e1(or, { get text() {
				return W(e);
			} });
		}
		A(ir), A(rr);
		var sr = B(rr, 2), cr = (e) => {
			var t = r1(), n = z(t, !0);
			V((e) => J(n, e), [() => Q("bans_empty")]), q(e, t);
		}, lr = (e) => {
			var t = e0(), n = R(t);
			hp(n, 21, () => W(r).bans, (e) => e.net, (e, t) => {
				var n = _1(), r = R(n), i = R(r), a = z(i, !0), o = z(B(i), !0);
				A(r);
				var s = B(r), l = R(s), u = z(l, !0);
				A(s), A(n), V((e, n, r) => {
					J(a, e), J(o, n), l.disabled = W(c) === "unban:" + W(t).net, J(u, r);
				}, [
					() => W(t).net.replace(/\/(32|128)$/, ""),
					() => t_(W(t).expires),
					() => Q("unblock")
				]), G("click", l, () => E(W(t).net)), q(e, n);
			}), A(n), A(t), q(e, t);
		};
		Y(sr, (e) => {
			W(r).bans.length === 0 ? e(cr) : e(lr, -1);
		});
		var ur = B(sr, 2), dr = (e) => {
			var t = n0(), n = pa(t), i = z(n, !0), a = B(n, 2), o = R(a);
			hp(o, 21, () => W(r).stats.top_rules.slice(0, 6), (e) => e.rule, (e, t) => {
				var n = t0(), r = R(n), i = z(r, !0), a = z(B(r), !0);
				A(n), V((e) => {
					J(i, W(t).rule), J(a, e);
				}, [() => fg(W(t).count)]), q(e, n);
			}), A(o), A(a), V((e) => J(i, e), [() => Q("top_rules")]), q(e, t);
		};
		Y(ur, (e) => {
			W(r).stats.top_rules.length && e(dr);
		}), A(nr), A(M);
		var fr = B(M, 2), pr = R(fr), mr = R(pr), hr = z(mr, !0), gr = B(mr, 2), _r = R(gr);
		hp(_r, 21, () => d, (e) => e.id, (e, t) => {
			var n = r0();
			let r;
			var i = z(n, !0);
			V(() => {
				Z(n, "aria-pressed", W(s) === W(t).id), r = im(n, 1, "svelte-tr1x4p", null, r, { active: W(s) === W(t).id }), J(i, W(t).label);
			}), G("click", n, () => L(s, W(t).id, !0)), q(e, n);
		}), A(_r);
		var ei = B(_r, 2), ti = z(ei, !0);
		A(gr), A(pr);
		var ni = B(pr, 2), ri = (e) => {
			var t = r1(), n = z(t, !0);
			V((e) => J(n, e), [() => W(i).length ? Q("feed_none_kind") : Q("feed_waiting")]), q(e, t);
		}, ii = (e) => {
			var t = o0(), n = pa(t), r = R(n), i = R(r), a = R(i), o = R(a), s = z(o, !0), c = B(o), l = z(c, !0), u = B(c), d = z(u, !0), f = B(u), p = z(f, !0), m = B(f), h = z(m, !0), _ = z(B(m), !0);
			A(a), A(i);
			var v = B(i);
			hp(v, 21, () => W(g), (e) => e.seq, (e, t) => {
				let n = /* @__PURE__ */ j(() => n_[W(t).action] ?? {
					key: W(t).action,
					tone: "idle"
				});
				var r = a0(), i = R(r), a = z(i, !0), o = B(i), s = R(o), c = z(s, !0), l = B(s), u = (e) => {
					var n = l1(), r = z(n, !0);
					V(() => J(r, W(t).country)), q(e, n);
				};
				Y(l, (e) => {
					W(t).country && e(u);
				}), A(o);
				var d = B(o), f = R(d), p = z(f, !0), m = B(f), h = (e) => {
					var t = i0(), n = z(t, !0);
					V((e, r) => {
						Z(t, "title", e), J(n, r);
					}, [() => Q("not_enforced_title"), () => Q("not_enforced")]), q(e, t);
				};
				Y(m, (e) => {
					W(t).monitor && e(h);
				}), A(d);
				var g = B(d), _ = z(g, !0), v = B(g), y = z(v), b = B(v), x = z(b, !0);
				A(r), V((e, r, i, s, l) => {
					J(a, e), Z(o, "title", r), J(c, W(t).ip), im(f, 1, `ks-badge ${W(n).tone ?? ""}`, "svelte-tr1x4p"), J(p, i), J(_, s), Z(v, "title", `${W(t).method ?? ""} ${W(t).path ?? ""}${W(t).query ? "?" + W(t).query : ""}`), J(y, `${W(t).method ?? ""} ${W(t).path ?? ""}${W(t).query ? "?" + W(t).query : ""}`), Z(b, "title", W(t).user_agent), J(x, l);
				}, [
					() => mg(W(t).ts),
					() => W(t).forwarded ? Q("forwarded_title", { chain: W(t).forwarded }) : "",
					() => Q(W(n).key),
					() => te(W(t)),
					() => W(t).user_agent || Q("none_sent")
				]), q(e, r);
			}), A(v), A(r), A(n);
			var y = z(B(n, 2), !0);
			V((e, t, n, r, i, a, o) => {
				J(s, e), J(l, t), J(d, n), J(p, r), J(h, i), J(_, a), J(y, o);
			}, [
				() => Q("col_time"),
				() => Q("col_address"),
				() => Q("col_outcome"),
				() => Q("col_why"),
				() => Q("col_request"),
				() => Q("col_browser"),
				() => Q("feed_note")
			]), q(e, t);
		};
		Y(ni, (e) => {
			W(g).length === 0 ? e(ri) : e(ii, -1);
		}), A(fr), V((e, t, n, i, a, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C) => {
			Z(ce, "aria-label", e), J(ue, t), J(O, n), J(fe, i), J(me, a), J(_e, s), J(et, c), J(rt, l), J(at, u), J(ot, d), J(lt, f), J(dt, p), J(ft, m), mt = im(pt, 1, "tile attack svelte-tr1x4p", null, mt, { on: W(r).status.under_attack }), J(gt, `${h ?? ""} `), J(tn, g), J(ln, _), J(fn, v), J(_n, `${y ?? ""} `), J(ar, `${b ?? ""} `), J(hr, x), Z(_r, "aria-label", S), Z(ei, "aria-pressed", W(o)), J(ti, C);
		}, [
			() => Q("tiles_label"),
			() => Q("tile_reached"),
			() => pg(W(h).reached),
			() => Q("since_start", { count: pg((W(m)?.allow ?? 0) + (W(m)?.pass ?? 0)) }),
			() => Q("tile_checks"),
			() => pg(W(h).checks),
			() => Q("checks_sub", {
				passed: pg(W(h).solved),
				count: pg(W(m)?.challenge)
			}),
			() => Q("tile_blocked"),
			() => pg(W(h).blocked),
			() => Q("since_start", { count: pg(W(m)?.deny) }),
			() => Q("tile_slowed"),
			() => pg(W(h).slowed),
			() => Q("since_start", { count: pg(W(m)?.throttle) }),
			() => Q("tile_attack"),
			() => W(r).status.under_attack ? Q("on") : Q("off"),
			() => Q("tiles_note", { duration: gg(W(r).status.uptime_secs) }),
			() => Q("chart_title"),
			() => Q("top_title"),
			() => Q("bans_title"),
			() => Q("feed_title"),
			() => Q("feed_show"),
			() => W(o) ? Q("resume") : Q("pause")
		]), G("click", ei, () => L(o, !W(o))), q(e, a);
	};
	Y(ae, (e) => {
		W(r) && !W(r).running ? e(oe) : W(r) ? e(ce, -1) : e(se, 1);
	}), q(e, ne), en();
}
tf(["click"]);
// src/lib/Field.svelte
var u0 = /* @__PURE__ */ K("<p class=\"hint svelte-4fnvw7\"> </p>"), d0 = /* @__PURE__ */ K("<div><div class=\"label svelte-4fnvw7\"><span> </span> <!></div> <div class=\"control svelte-4fnvw7\"><!> <!></div></div>");
function $(e, t) {
	_t(t, !0);
	let n = mh(t, "hint", 3, ""), r = mh(t, "wide", 3, !1);
	var i = d0();
	let a;
	var o = R(i), s = R(o), c = z(s, !0), l = B(s, 2), u = (e) => {
		{
			let n = /* @__PURE__ */ j(() => Q("about", { label: t.label }));
			e1(e, {
				get text() {
					return t.help;
				},
				get label() {
					return W(n);
				}
			});
		}
	};
	Y(l, (e) => {
		t.help && e(u);
	}), A(o);
	var d = B(o, 2), f = R(d);
	rm(f, () => t.children);
	var p = B(f, 2), m = (e) => {
		var t = u0(), r = z(t, !0);
		V(() => J(r, n())), q(e, t);
	};
	Y(p, (e) => {
		n() && e(m);
	}), A(d), A(i), V(() => {
		a = im(i, 1, "field svelte-4fnvw7", null, a, { wide: r() }), J(c, t.label);
	}), q(e, i), en();
}
// src/lib/Lines.svelte
var f0 = /* @__PURE__ */ K("<textarea class=\"ks-textarea\" spellcheck=\"false\"></textarea>");
function p0(e, t) {
	_t(t, !0);
	let n = mh(t, "value", 31, () => ra([])), r = mh(t, "placeholder", 3, ""), i = mh(t, "rows", 3, 3), a = /* @__PURE__ */ I(ra((n() ?? []).join("\n"))), o = JSON.stringify(n() ?? []);
	ss(() => {
		let e = JSON.stringify(n() ?? []);
		e !== o && (o = e, L(a, (n() ?? []).join("\n"), !0));
	});
	var s = f0();
	(function(e) {
		O && /* @__PURE__ */ da(e) !== null && ma(e);
	})(s), V(() => {
		Z(s, "rows", i()), Z(s, "placeholder", r()), Z(s, "aria-label", t.label), _m(s, W(a));
	}), G("input", s, function(e) {
		L(a, e.currentTarget.value, !0);
		let r = W(a).split(/[\n,]+/).map((e) => e.trim()).filter(Boolean);
		o = JSON.stringify(r), n(r), t.onchange?.(r);
	}), q(e, s), en();
}
tf(["input"]);
// src/Settings.svelte
var m0 = /* @__PURE__ */ K("<label><input type=\"radio\" name=\"ks-mode\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), h0 = /* @__PURE__ */ K("<input class=\"ks-input\" type=\"text\" maxlength=\"80\"/>"), g0 = /* @__PURE__ */ K("<input class=\"ks-input\" type=\"text\"/>"), _0 = /* @__PURE__ */ K("<option> </option>"), ev = /* @__PURE__ */ K("<select class=\"ks-select\"><!><!></select>"), tv = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"0.1\" max=\"365\" step=\"0.5\"/> <span> </span></div>"), nv = /* @__PURE__ */ K("<div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div>"), rv = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span> </span></div>"), iv = /* @__PURE__ */ K("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"modes svelte-1v8xn86\" role=\"radiogroup\"></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!></div>", 1);
function av(e, t) {
	_t(t, !0);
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
	let p = /* @__PURE__ */ j(() => Math.round(r().challenge.cookie_ttl_secs / 86400 * 10) / 10), m = /* @__PURE__ */ j(() => !a.some((e) => e.bits === r().challenge.difficulty));
	var h = iv(), g = pa(h), _ = R(g), v = z(R(_), !0);
	A(_);
	var y = B(_, 2);
	hp(y, 21, () => i, (e) => e.id, (e, t) => {
		var i = m0();
		let a;
		var o = R(i);
		X(o);
		var s, c = B(o, 2), l = z(c, !0), u = z(B(c, 2), !0);
		A(i), V(() => {
			a = im(i, 1, "mode svelte-1v8xn86", null, a, { active: r().server.mode === W(t).id }), s !== (s = W(t).id) && (o.value = (o.__value = s) ?? ""), J(l, W(t).title), J(u, W(t).text);
		}), oh(n, [], o, () => (W(t).id, r().server.mode), (e) => r(r().server.mode = e, !0)), q(e, i);
	}), A(y), A(g);
	var b = B(g, 2), x = R(b), S = R(x), C = z(S, !0), w = z(B(S), !0);
	A(x);
	var T = B(x, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_brand")), t = /* @__PURE__ */ j(() => Q("f_brand_help"));
		$(T, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var n = h0();
				X(n), ih(n, () => r().challenge.brand, (e) => r(r().challenge.brand = e, !0)), q(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var E = B(T, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_logo")), t = /* @__PURE__ */ j(() => Q("f_logo_help"));
		$(E, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var n = g0();
				X(n), V((e) => Z(n, "placeholder", e), [() => Q("none")]), ih(n, () => r().challenge.logo_url, (e) => r(r().challenge.logo_url = e, !0)), q(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var ee = B(E, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_difficulty")), t = /* @__PURE__ */ j(() => Q("f_difficulty_help"));
		$(ee, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var n = ev(), i = R(n);
				hp(i, 17, () => a, (e) => e.bits, (e, t) => {
					var n = _0(), r = z(n, !0), i = {};
					V(() => {
						J(r, W(t).label), i !== (i = W(t).bits) && (n.value = (n.__value = i) ?? "");
					}), q(e, n);
				});
				var o = B(i), s = (e) => {
					var t = _0(), n = z(t, !0), i = {};
					V((e) => {
						J(n, e), i !== (i = r().challenge.difficulty) && (t.value = (t.__value = i) ?? "");
					}, [() => Q("level_custom", { level: r().challenge.difficulty })]), q(e, t);
				};
				Y(o, (e) => {
					W(m) && e(s);
				}), A(n);
				var c;
				um(n), V(() => {
					c !== (c = r().challenge.difficulty) && (n.value = (n.__value = c) ?? "", lm(n, c));
				}), G("change", n, (e) => r(r().challenge.difficulty = Number(e.currentTarget.value), !0)), q(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var te = B(ee, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_remember")), t = /* @__PURE__ */ j(() => Q("f_remember_help"));
		$(te, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var n = tv(), i = R(n);
				X(i);
				var a = z(B(i, 2), !0);
				A(n), V((e) => {
					_m(i, W(p)), J(a, e);
				}, [() => Q("unit_days")]), G("change", i, (e) => r(r().challenge.cookie_ttl_secs = Math.max(600, Math.round(Number(e.currentTarget.value) * 86400)), !0)), q(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	A(b);
	var ne = B(b, 2), re = R(ne), ie = z(R(re), !0);
	A(re), hp(B(re, 2), 17, () => o, (e) => e.name, (e, t) => {
		let n = /* @__PURE__ */ j(() => l(W(t).name));
		var r = mf(), i = pa(r), a = (e) => {
			var r = nv(), i = R(r), a = R(i);
			X(a);
			var o = z(B(a, 4), !0);
			A(i);
			var s = B(i, 2);
			{
				let e = /* @__PURE__ */ j(() => c(W(n), W(t))), r = /* @__PURE__ */ j(() => Q("about", { label: W(t).label }));
				e1(s, {
					get text() {
						return W(e);
					},
					get label() {
						return W(r);
					}
				});
			}
			A(r), V(() => J(o, W(t).label)), sh(a, () => W(n).enabled, (e) => W(n).enabled = e), q(e, r);
		};
		Y(i, (e) => {
			W(n) && e(a);
		}), q(e, r);
	}), A(ne);
	var ae = B(ne, 2), oe = R(ae), se = R(oe), ce = z(se, !0), le = z(B(se), !0);
	A(oe);
	var D = B(oe, 2), ue = (e) => {
		{
			let t = /* @__PURE__ */ j(() => Q("f_searches")), n = /* @__PURE__ */ j(() => Q("f_searches_help"));
			$(e, {
				get label() {
					return W(t);
				},
				get help() {
					return W(n);
				},
				children: (e, t) => {
					var n = rv(), r = R(n);
					X(r);
					var i = z(B(r), !0);
					A(n), V((e, t) => {
						_m(r, e), J(i, t);
					}, [() => d(u("search")), () => Q("unit_per_minute")]), G("change", r, (e) => f(u("search"), e.currentTarget.value)), q(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, de = /* @__PURE__ */ j(() => u("search"));
	Y(D, (e) => {
		W(de) && e(ue);
	});
	var O = B(D, 2), fe = (e) => {
		{
			let t = /* @__PURE__ */ j(() => Q("f_records")), n = /* @__PURE__ */ j(() => Q("f_records_help"));
			$(e, {
				get label() {
					return W(t);
				},
				get help() {
					return W(n);
				},
				children: (e, t) => {
					var n = rv(), r = R(n);
					X(r);
					var i = z(B(r), !0);
					A(n), V((e, t) => {
						_m(r, e), J(i, t);
					}, [() => d(u("catalog")), () => Q("unit_per_minute")]), G("change", r, (e) => f(u("catalog"), e.currentTarget.value)), q(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, k = /* @__PURE__ */ j(() => u("catalog"));
	Y(O, (e) => {
		W(k) && e(fe);
	});
	var pe = B(O, 2), me = (e) => {
		{
			let t = /* @__PURE__ */ j(() => Q("f_everything")), n = /* @__PURE__ */ j(() => Q("f_everything_help"));
			$(e, {
				get label() {
					return W(t);
				},
				get help() {
					return W(n);
				},
				children: (e, t) => {
					var n = rv(), r = R(n);
					X(r);
					var i = z(B(r), !0);
					A(n), V((e, t) => {
						_m(r, e), J(i, t);
					}, [() => d(u("everything")), () => Q("unit_per_minute")]), G("change", r, (e) => f(u("everything"), e.currentTarget.value)), q(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, he = /* @__PURE__ */ j(() => u("everything"));
	Y(pe, (e) => {
		W(he) && e(me);
	}), A(ae);
	var ge = B(ae, 2), _e = R(ge), et = z(R(_e), !0);
	A(_e);
	var tt = B(_e, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_allow")), t = /* @__PURE__ */ j(() => Q("f_allow_help")), n = /* @__PURE__ */ j(() => Q("one_per_line"));
		$(tt, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			get hint() {
				return W(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ j(() => Q("allow_label"));
					p0(e, {
						placeholder: "192.0.2.0/24",
						get label() {
							return W(t);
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
	var nt = B(tt, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_relays")), t = /* @__PURE__ */ j(() => Q("f_relays_help")), n = /* @__PURE__ */ j(() => Q("one_per_line"));
		$(nt, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			get hint() {
				return W(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ j(() => Q("f_relays"));
					p0(e, {
						placeholder: "10.68.51.5",
						get label() {
							return W(t);
						},
						get value() {
							return r().client_ip.trusted_proxies;
						},
						set value(e) {
							r(r().client_ip.trusted_proxies = e, !0);
						}
					});
				}
			},
			$$slots: { default: !0 }
		});
	}
	var rt = B(nt, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_deny")), t = /* @__PURE__ */ j(() => Q("f_deny_help")), n = /* @__PURE__ */ j(() => Q("one_per_line"));
		$(rt, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			get hint() {
				return W(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ j(() => Q("deny_label"));
					p0(e, {
						placeholder: "203.0.113.0/24",
						get label() {
							return W(t);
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
	A(ge);
	var it = B(ge, 2), at = R(it), ot = z(R(at), !0);
	A(at);
	var st = B(at, 2), ct = R(st), lt = R(ct);
	X(lt);
	var ut = z(B(lt, 4), !0);
	A(ct);
	var dt = B(ct, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("attack_auto_help"));
		e1(dt, { get text() {
			return W(e);
		} });
	}
	A(st);
	var ft = B(st, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_spike")), t = /* @__PURE__ */ j(() => Q("f_spike_help"));
		$(ft, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var n = rv(), i = R(n);
				X(i);
				var a = z(B(i), !0);
				A(n), V((e) => {
					i.disabled = !r().adaptive.enabled, J(a, e);
				}, [() => Q("unit_rps")]), ih(i, () => r().adaptive.hot_rps_threshold, (e) => r(r().adaptive.hot_rps_threshold = e, !0)), q(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	A(it), V((e, t, n, r, i, a, o, s, c, l) => {
		J(v, e), Z(y, "aria-label", t), J(C, n), J(w, r), J(ie, i), J(ce, a), J(le, o), J(et, s), J(ot, c), J(ut, l);
	}, [
		() => Q("protection"),
		() => Q("protection_mode"),
		() => Q("check_title"),
		() => Q("check_sub"),
		() => Q("look_for"),
		() => Q("speed_limits"),
		() => Q("speed_sub"),
		() => Q("networks"),
		() => Q("attack_title"),
		() => Q("attack_auto")
	]), sh(lt, () => r().adaptive.enabled, (e) => r(r().adaptive.enabled = e, !0)), q(e, h), en();
}
tf(["change"]);
// src/Advanced.svelte
var ov = /* @__PURE__ */ K("<input class=\"ks-input mono\" type=\"text\"/>"), sv = /* @__PURE__ */ K("<input class=\"ks-input\" style=\"max-width:100%\" type=\"text\"/>"), cv = /* @__PURE__ */ K("<option> </option>"), lv = /* @__PURE__ */ K("<input class=\"ks-input num\" type=\"number\"/><span> </span>", 1), uv = /* @__PURE__ */ K("<select class=\"ks-select\" style=\"max-width:200px\"></select>"), dv = /* @__PURE__ */ K("<div class=\"ks-inline\"><select class=\"ks-select\" style=\"max-width:200px\"></select> <!></div>"), fv = /* @__PURE__ */ K("<input class=\"ks-input mono\" style=\"max-width:100%\" type=\"text\"/>"), pv = /* @__PURE__ */ K("<div class=\"opts svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label></div>"), mv = /* @__PURE__ */ K("<div class=\"edit svelte-2kdfzl\"><!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <button type=\"button\" class=\"ks-btn danger\"> </button></div>"), hv = /* @__PURE__ */ K("<div><div class=\"row svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span></label> <button type=\"button\" class=\"name svelte-2kdfzl\"><span class=\"n svelte-2kdfzl\"> </span> <span class=\"sum svelte-2kdfzl\"> </span></button> <span> </span> <span class=\"order svelte-2kdfzl\"><button type=\"button\" class=\"ks-btn small\">\u2191</button> <button type=\"button\" class=\"ks-btn small\">\u2193</button></span></div> <!></div>"), gv = /* @__PURE__ */ K("<tr><td><input class=\"ks-input mono\" style=\"min-width:130px\" type=\"text\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"1\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"1\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"0\"/></td><td><select class=\"ks-select\" style=\"min-width:110px\"><option> </option><option> </option></select></td><td><select class=\"ks-select\" style=\"min-width:140px\"><option> </option><option> </option></select></td><td><input class=\"ks-input num\" style=\"max-width:70px\" type=\"number\" min=\"1\"/></td><td><button type=\"button\" class=\"ks-btn small danger\"> </button></td></tr>"), _v = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span> </span></div>"), ey = /* @__PURE__ */ K("<div class=\"ks-inline\"><span>/</span><input class=\"ks-input num\" type=\"number\" min=\"8\" max=\"32\"/></div>"), ty = /* @__PURE__ */ K("<div class=\"ks-inline\"><span>/</span><input class=\"ks-input num\" type=\"number\" min=\"16\" max=\"128\"/></div>"), ny = /* @__PURE__ */ K("<input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"32\"/>"), ry = /* @__PURE__ */ K("<select class=\"ks-select\" style=\"max-width:220px\"><option> </option><option> </option><option> </option></select>"), iy = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"30\"/><span> </span></div>"), ay = /* @__PURE__ */ K("<input class=\"ks-input mono\" style=\"max-width:220px\" type=\"text\"/>"), oy = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"10\"/><span> </span></div>"), sy = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"100\" max=\"50000\"/><span> </span></div>"), cy = /* @__PURE__ */ K("<div class=\"ks-inline\"><span> </span><input class=\"ks-input num\" type=\"number\" min=\"1\"/></div>"), ly = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\"/><span> </span></div>"), uy = /* @__PURE__ */ K("<div class=\"ks-note\" style=\"margin-bottom:16px\"> </div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <div class=\"rules svelte-2kdfzl\"></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <div style=\"overflow-x:auto\"><table class=\"ks-table limits svelte-2kdfzl\"><thead><tr><th> </th><th> <!></th><th> </th><th> <!></th><th> <!></th><th> <!></th><th> <!></th><th></th></tr></thead><tbody></tbody></table></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"switchline svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <!></div> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn danger\"> </button></div> <p class=\"ks-sub\"> </p></div>", 1);
function dy(e, t) {
	_t(t, !0);
	let n = mh(t, "draft", 15), r = /* @__PURE__ */ I(-1), i = [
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
		n().rules.splice(i, 0, a), L(r, W(r) === e ? i : W(r) === i ? e : W(r), !0);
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
	var f = uy(), p = pa(f), m = z(p, !0), h = B(p, 2), g = R(h), _ = R(g), v = R(_), y = B(v);
	{
		let e = /* @__PURE__ */ j(() => Q("rules_help"));
		e1(y, { get text() {
			return W(e);
		} });
	}
	A(_);
	var b = B(_, 2), x = z(b, !0);
	A(g);
	var S = B(g, 2);
	hp(S, 22, () => n().rules, (e) => e, (e, t, s) => {
		var f = hv();
		let p;
		var m = R(f), h = R(m), g = R(h);
		X(g), he(2), A(h);
		var _ = B(h, 2), v = R(_), y = z(v, !0), b = z(B(v, 2), !0);
		A(_);
		var x = B(_, 2), S = z(x), C = B(x, 2), w = R(C), T = B(w, 2);
		A(C), A(m);
		var E = B(m, 2), ee = (e) => {
			var a = mv(), o = R(a);
			{
				let e = /* @__PURE__ */ j(() => Q("f_name")), n = /* @__PURE__ */ j(() => Q("f_name_help"));
				$(o, {
					get label() {
						return W(e);
					},
					get help() {
						return W(n);
					},
					children: (e, n) => {
						var r = ov();
						X(r), ih(r, () => t.name, (e) => t.name = e), q(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var d = B(o, 2);
			{
				let e = /* @__PURE__ */ j(() => Q("f_expl")), n = /* @__PURE__ */ j(() => Q("f_expl_help"));
				$(d, {
					get label() {
						return W(e);
					},
					get help() {
						return W(n);
					},
					children: (e, n) => {
						var r = sv();
						X(r), ih(r, () => t.description, (e) => t.description = e), q(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var f = B(d, 2);
			{
				let e = /* @__PURE__ */ j(() => Q("f_action")), r = /* @__PURE__ */ j(() => i.map((e) => `${e.label}: ${e.help}`).join(" "));
				$(f, {
					get label() {
						return W(e);
					},
					get help() {
						return W(r);
					},
					children: (e, r) => {
						var a = dv(), o = R(a);
						hp(o, 21, () => i, (e) => e.id, (e, t) => {
							var n = cv(), r = z(n, !0), i = {};
							V(() => {
								J(r, W(t).label), i !== (i = W(t).id) && (n.value = (n.__value = i) ?? "");
							}), q(e, n);
						}), A(o), um(o);
						var s = B(o, 2), c = (e) => {
							var n = lv(), r = pa(n);
							X(r);
							var i = z(B(r), !0);
							V((e, t) => {
								Z(r, "aria-label", e), J(i, t);
							}, [() => Q("suspicion_aria"), () => Q("unit_points")]), ih(r, () => t.weight, (e) => t.weight = e), q(e, n);
						}, l = (e) => {
							var r = uv();
							hp(r, 20, () => n().rate_limits, (e) => e, (e, t) => {
								var n = cv(), r = z(n, !0), i = {};
								V(() => {
									J(r, t.name), i !== (i = t.name) && (n.value = (n.__value = i) ?? "");
								}), q(e, n);
							}), A(r), um(r), V((e) => Z(r, "aria-label", e), [() => Q("limit_aria")]), dm(r, () => t.limit, (e) => t.limit = e), q(e, r);
						};
						Y(s, (e) => {
							t.action === "weigh" ? e(c) : t.action === "limit" && e(l, 1);
						}), A(a), dm(o, () => t.action, (e) => t.action = e), q(e, a);
					},
					$$slots: { default: !0 }
				});
			}
			var p = B(f, 2);
			{
				let e = /* @__PURE__ */ j(() => Q("f_prefix")), n = /* @__PURE__ */ j(() => Q("f_prefix_help"));
				$(p, {
					get label() {
						return W(e);
					},
					get help() {
						return W(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ j(() => t.path_prefix ?? []), r = /* @__PURE__ */ j(() => Q("prefix_label")), i = /* @__PURE__ */ j(() => Q("any_page"));
							p0(e, {
								get value() {
									return W(n);
								},
								onchange: (e) => u(t, "path_prefix", e),
								rows: 2,
								get label() {
									return W(r);
								},
								get placeholder() {
									return W(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var m = B(p, 2);
			{
				let e = /* @__PURE__ */ j(() => Q("f_path_re")), n = /* @__PURE__ */ j(() => Q("f_path_re_help"));
				$(m, {
					get label() {
						return W(e);
					},
					get help() {
						return W(n);
					},
					children: (e, n) => {
						var r = fv();
						X(r), V((e, t) => {
							Z(r, "placeholder", e), _m(r, t);
						}, [() => Q("any"), () => c(t, "path_regex")]), G("input", r, (e) => l(t, "path_regex", e.currentTarget.value)), q(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var h = B(m, 2);
			{
				let e = /* @__PURE__ */ j(() => Q("f_query_re")), n = /* @__PURE__ */ j(() => Q("f_query_re_help"));
				$(h, {
					get label() {
						return W(e);
					},
					get help() {
						return W(n);
					},
					children: (e, n) => {
						var r = fv();
						X(r), V((e, t) => {
							Z(r, "placeholder", e), _m(r, t);
						}, [() => Q("any"), () => c(t, "query_regex")]), G("input", r, (e) => l(t, "query_regex", e.currentTarget.value)), q(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var g = B(h, 2);
			{
				let e = /* @__PURE__ */ j(() => Q("f_ua_re")), n = /* @__PURE__ */ j(() => Q("f_ua_re_help"));
				$(g, {
					get label() {
						return W(e);
					},
					get help() {
						return W(n);
					},
					children: (e, n) => {
						var r = fv();
						X(r), V((e, t) => {
							Z(r, "placeholder", e), _m(r, t);
						}, [() => Q("any"), () => c(t, "user_agent_regex")]), G("input", r, (e) => l(t, "user_agent_regex", e.currentTarget.value)), q(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var _ = B(g, 2);
			{
				let e = /* @__PURE__ */ j(() => Q("f_networks")), n = /* @__PURE__ */ j(() => Q("f_networks_help"));
				$(_, {
					get label() {
						return W(e);
					},
					get help() {
						return W(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ j(() => t.cidrs ?? []), r = /* @__PURE__ */ j(() => Q("f_networks")), i = /* @__PURE__ */ j(() => Q("everyone"));
							p0(e, {
								get value() {
									return W(n);
								},
								onchange: (e) => u(t, "cidrs", e),
								rows: 2,
								get label() {
									return W(r);
								},
								get placeholder() {
									return W(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var v = B(_, 2);
			{
				let e = /* @__PURE__ */ j(() => Q("f_dns")), n = /* @__PURE__ */ j(() => Q("f_dns_help"));
				$(v, {
					get label() {
						return W(e);
					},
					get help() {
						return W(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ j(() => t.verify_dns_suffixes ?? []), r = /* @__PURE__ */ j(() => Q("dns_label")), i = /* @__PURE__ */ j(() => Q("not_required"));
							p0(e, {
								get value() {
									return W(n);
								},
								onchange: (e) => u(t, "verify_dns_suffixes", e),
								rows: 2,
								get label() {
									return W(r);
								},
								get placeholder() {
									return W(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var y = B(v, 2);
			{
				let e = /* @__PURE__ */ j(() => Q("f_options"));
				$(y, {
					get label() {
						return W(e);
					},
					children: (e, n) => {
						var r = pv(), i = R(r), a = R(i);
						X(a);
						var o = z(B(a, 2), !0);
						A(i);
						var s = B(i, 2), c = R(s);
						X(c);
						var l = z(B(c, 2), !0);
						A(s);
						var u = B(s, 2), d = R(u);
						X(d);
						var f = z(B(d, 2), !0);
						A(u);
						var p = B(u, 2), m = R(p);
						X(m);
						var h = z(B(m, 2), !0);
						A(p), A(r), V((e, n, r, i) => {
							eh(a, !!t.user_agent_missing), J(o, e), eh(c, !!t.only_under_attack), J(l, n), eh(d, !!t.hot), J(f, r), eh(m, !!t.negate), J(h, i);
						}, [
							() => Q("opt_no_ua"),
							() => Q("opt_attack"),
							() => Q("opt_hot"),
							() => Q("opt_negate")
						]), G("change", a, (e) => t.user_agent_missing = e.currentTarget.checked), G("change", c, (e) => t.only_under_attack = e.currentTarget.checked), G("change", d, (e) => t.hot = e.currentTarget.checked), G("change", m, (e) => t.negate = e.currentTarget.checked), q(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var b = B(y, 2), x = z(b, !0);
			A(a), V((e) => J(x, e), [() => Q("delete_rule")]), G("click", b, () => function(e) {
				n().rules.splice(e, 1), L(r, -1);
			}(W(s))), q(e, a);
		};
		Y(E, (e) => {
			W(r) === W(s) && e(ee);
		}), A(f), V((e, i, a, o, c, l) => {
			p = im(f, 1, "rule svelte-2kdfzl", null, p, {
				off: !t.enabled,
				open: W(r) === W(s)
			}), Z(h, "title", e), Z(g, "aria-label", i), Z(_, "aria-expanded", W(r) === W(s)), J(y, t.name), J(b, a), im(x, 1, `ks-badge ${t.action === "allow" ? "ok" : t.action === "deny" ? "stop" : t.action === "challenge" ? "check" : "idle"}`), J(S, `${o ?? ""}${t.action === "weigh" ? ` ${t.weight > 0 ? "+" : ""}${t.weight ?? 0}` : ""}${t.action === "limit" ? `: ${t.limit ?? "?"}` : ""}`), w.disabled = W(s) === 0, Z(w, "aria-label", c), T.disabled = W(s) === n().rules.length - 1, Z(T, "aria-label", l);
		}, [
			() => t.enabled ? Q("on") : Q("off"),
			() => Q("rule_enabled", { name: t.name }),
			() => d(t),
			() => a(t.action),
			() => Q("move_up"),
			() => Q("move_down")
		]), sh(g, () => t.enabled, (e) => t.enabled = e), G("click", _, () => L(r, W(r) === W(s) ? -1 : W(s), !0)), G("click", w, () => o(W(s), -1)), G("click", T, () => o(W(s), 1)), q(e, f);
	}), A(S), A(h);
	var C = B(h, 2), w = R(C), T = R(w), E = R(T), ee = B(E);
	{
		let e = /* @__PURE__ */ j(() => Q("limits_help"));
		e1(ee, { get text() {
			return W(e);
		} });
	}
	A(T);
	var te = B(T, 2), ne = z(te, !0);
	A(w);
	var re = B(w, 2), ie = R(re), ae = R(ie), oe = R(ae), se = R(oe), ce = z(se, !0), le = B(se), D = R(le), ue = B(D);
	{
		let e = /* @__PURE__ */ j(() => Q("col_requests_help"));
		e1(ue, { get text() {
			return W(e);
		} });
	}
	A(le);
	var de = B(le), O = z(de, !0), fe = B(de), k = R(fe), pe = B(k);
	{
		let e = /* @__PURE__ */ j(() => Q("col_burst_help"));
		e1(pe, { get text() {
			return W(e);
		} });
	}
	A(fe);
	var me = B(fe), ge = R(me), _e = B(ge);
	{
		let e = /* @__PURE__ */ j(() => Q("col_key_help"));
		e1(_e, { get text() {
			return W(e);
		} });
	}
	A(me);
	var et = B(me), tt = R(et), nt = B(tt);
	{
		let e = /* @__PURE__ */ j(() => Q("col_exceed_help"));
		e1(nt, { get text() {
			return W(e);
		} });
	}
	A(et);
	var rt = B(et), it = R(rt), at = B(it);
	{
		let e = /* @__PURE__ */ j(() => Q("col_mult_help"));
		e1(at, { get text() {
			return W(e);
		} });
	}
	A(rt), he(), A(oe), A(ae);
	var ot = B(ae);
	hp(ot, 22, () => n().rate_limits, (e) => e, (e, t, r) => {
		var i = gv(), a = R(i), o = R(a);
		X(o), A(a);
		var c = B(a), l = R(c);
		X(l), A(c);
		var u = B(c), d = R(u);
		X(d), A(u);
		var f = B(u), p = R(f);
		X(p), A(f);
		var m = B(f), h = R(m), g = R(h), _ = z(g, !0);
		g.value = g.__value = "ip";
		var v = B(g), y = z(v, !0);
		v.value = v.__value = "subnet", A(h), um(h), A(m);
		var b = B(m), x = R(b), S = R(x), C = z(S, !0);
		S.value = S.__value = "challenge";
		var w = B(S), T = z(w, !0);
		w.value = w.__value = "block", A(x), um(x), A(b);
		var E = B(b), ee = R(E);
		X(ee), A(E);
		var te = B(E), ne = R(te), re = z(ne, !0);
		A(te), A(i), V((e, t, n, r, i, a, s, c, u, f, m, g, v, b) => {
			Z(o, "aria-label", e), Z(l, "aria-label", t), Z(d, "aria-label", n), Z(p, "aria-label", r), Z(h, "aria-label", i), J(_, a), J(y, s), Z(x, "aria-label", c), J(C, u), J(T, f), Z(ee, "aria-label", m), ne.disabled = g, Z(ne, "title", v), J(re, b);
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
		]), ih(o, () => t.name, (e) => t.name = e), ih(l, () => t.requests, (e) => t.requests = e), ih(d, () => t.per_secs, (e) => t.per_secs = e), ih(p, () => t.burst, (e) => t.burst = e), dm(h, () => t.key, (e) => t.key = e), dm(x, () => t.on_exceed, (e) => t.on_exceed = e), ih(ee, () => t.verified_multiplier, (e) => t.verified_multiplier = e), G("click", ne, () => function(e) {
			n().rate_limits.splice(e, 1);
		}(W(r))), q(e, i);
	}), A(ot), A(ie), A(re), A(C);
	var st = B(C, 2), ct = R(st), lt = z(R(ct), !0);
	A(ct);
	var ut = B(ct, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_check_at")), t = /* @__PURE__ */ j(() => Q("f_check_at_help"));
		$(ut, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = _v(), i = R(r);
				X(i);
				var a = z(B(i), !0);
				A(r), V((e) => J(a, e), [() => Q("unit_points")]), ih(i, () => n().policy.challenge_threshold, (e) => n(n().policy.challenge_threshold = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var dt = B(ut, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_block_at")), t = /* @__PURE__ */ j(() => Q("f_block_at_help"));
		$(dt, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = _v(), i = R(r);
				X(i);
				var a = z(B(i), !0);
				A(r), V((e) => J(a, e), [() => Q("unit_points")]), ih(i, () => n().policy.deny_threshold, (e) => n(n().policy.deny_threshold = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	A(st);
	var ft = B(st, 2), pt = R(ft), mt = z(R(pt), !0);
	A(pt);
	var ht = B(pt, 2), gt = R(ht), tn = R(gt);
	X(tn);
	var nn = z(B(tn, 2), !0);
	A(gt);
	var rn = B(gt, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("cf_help"));
		e1(rn, { get text() {
			return W(e);
		} });
	}
	A(ht);
	var an = B(ht, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_proxies")), t = /* @__PURE__ */ j(() => Q("f_proxies_help"));
		$(an, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ j(() => Q("f_proxies"));
					p0(e, {
						rows: 2,
						get label() {
							return W(t);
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
	var on = B(an, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_v4")), t = /* @__PURE__ */ j(() => Q("f_v4_help"));
		$(on, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = ey(), i = B(R(r));
				X(i), A(r), ih(i, () => n().client_ip.ipv4_subnet, (e) => n(n().client_ip.ipv4_subnet = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var sn = B(on, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_v6")), t = /* @__PURE__ */ j(() => Q("f_v6_help"));
		$(sn, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = ty(), i = B(R(r));
				X(i), A(r), ih(i, () => n().client_ip.ipv6_subnet, (e) => n(n().client_ip.ipv6_subnet = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	A(ft);
	var cn = B(ft, 2), ln = R(cn), un = z(R(ln), !0);
	A(ln);
	var dn = B(ln, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_diff")), t = /* @__PURE__ */ j(() => Q("f_diff_help"));
		$(dn, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = ny();
				X(r), ih(r, () => n().challenge.difficulty, (e) => n(n().challenge.difficulty = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var fn = B(dn, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_attack_diff")), t = /* @__PURE__ */ j(() => Q("f_attack_diff_help"));
		$(fn, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = ny();
				X(r), ih(r, () => n().challenge.attack_difficulty, (e) => n(n().challenge.attack_difficulty = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var pn = B(fn, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_bind")), t = /* @__PURE__ */ j(() => Q("f_bind_help"));
		$(pn, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = ry(), i = R(r), a = z(i, !0);
				i.value = i.__value = "subnet";
				var o = B(i), s = z(o, !0);
				o.value = o.__value = "ip";
				var c = B(o), l = z(c, !0);
				c.value = c.__value = "none", A(r), um(r), V((e, t, n) => {
					J(a, e), J(s, t), J(l, n);
				}, [
					() => Q("bind_subnet"),
					() => Q("bind_ip"),
					() => Q("bind_none")
				]), dm(r, () => n().challenge.bind, (e) => n(n().challenge.bind = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var mn = B(pn, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_solve_ttl")), t = /* @__PURE__ */ j(() => Q("f_solve_ttl_help"));
		$(mn, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = iy(), i = R(r);
				X(i);
				var a = z(B(i), !0);
				A(r), V((e) => J(a, e), [() => Q("unit_seconds")]), ih(i, () => n().challenge.challenge_ttl_secs, (e) => n(n().challenge.challenge_ttl_secs = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var M = B(mn, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_cookie")), t = /* @__PURE__ */ j(() => Q("f_cookie_help"));
		$(M, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = ay();
				X(r), ih(r, () => n().challenge.cookie_name, (e) => n(n().challenge.cookie_name = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	A(cn);
	var hn = B(cn, 2), N = R(hn), gn = z(R(N), !0);
	A(N);
	var _n = B(N, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_hold")), t = /* @__PURE__ */ j(() => Q("f_hold_help"));
		$(_n, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = oy(), i = R(r);
				X(i);
				var a = z(B(i), !0);
				A(r), V((e) => J(a, e), [() => Q("unit_seconds")]), ih(i, () => n().adaptive.hold_secs, (e) => n(n().adaptive.hold_secs = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var er = B(_n, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_feed")), t = /* @__PURE__ */ j(() => Q("f_feed_help"));
		$(er, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = sy(), i = R(r);
				X(i);
				var a = z(B(i), !0);
				A(r), V((e) => J(a, e), [() => Q("unit_events")]), ih(i, () => n().events.capacity, (e) => n(n().events.capacity = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var P = B(er, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_sample")), t = /* @__PURE__ */ j(() => Q("f_sample_help"));
		$(P, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = cy(), i = R(r), a = z(i, !0), o = B(i);
				X(o), A(r), V((e) => J(a, e), [() => Q("one_in")]), ih(o, () => n().events.allow_sample, (e) => n(n().events.allow_sample = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var tr = B(P, 2);
	{
		let e = /* @__PURE__ */ j(() => Q("f_timeout")), t = /* @__PURE__ */ j(() => Q("f_timeout_help"));
		$(tr, {
			get label() {
				return W(e);
			},
			get help() {
				return W(t);
			},
			children: (e, t) => {
				var r = ly(), i = R(r);
				X(i);
				var a = z(B(i), !0);
				A(r), V((e) => J(a, e), [() => Q("unit_seconds")]), ih(i, () => n().server.upstream_timeout_secs, (e) => n(n().server.upstream_timeout_secs = e, !0)), q(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	A(hn);
	var F = B(hn, 2), nr = R(F), rr = R(nr), ir = z(rr, !0), ar = B(rr, 2), or = z(ar, !0);
	A(nr);
	var sr = z(B(nr, 2), !0);
	A(F), V((e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, y, b, S) => {
		J(m, e), J(v, `${t ?? ""} `), J(x, n), J(E, `${r ?? ""} `), J(ne, i), J(ce, a), J(D, `${o ?? ""} `), J(O, s), J(k, `${c ?? ""} `), J(ge, `${l ?? ""} `), J(tt, `${u ?? ""} `), J(it, `${d ?? ""} `), J(lt, f), J(mt, p), J(nn, h), J(un, g), J(gn, _), J(ir, y), J(or, b), J(sr, S);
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
	]), G("click", b, function() {
		n().rules.push({
			name: "new-rule-" + (n().rules.length + 1),
			description: "",
			enabled: !1,
			action: "weigh",
			weight: 5
		}), L(r, n().rules.length - 1);
	}), G("click", te, function() {
		n().rate_limits.push({
			name: "limit-" + (n().rate_limits.length + 1),
			requests: 60,
			per_secs: 60,
			burst: 30,
			key: "ip",
			on_exceed: "challenge",
			verified_multiplier: 3
		});
	}), sh(tn, () => n().client_ip.cloudflare, (e) => n(n().client_ip.cloudflare = e, !0)), G("click", ar, function(...e) {
		t.reset?.apply(this, e);
	}), q(e, f), en();
}
tf([
	"click",
	"input",
	"change"
]);
// src/Setup.svelte
var fy = /* @__PURE__ */ K("<div class=\"ks-empty\"> </div>"), py = /* @__PURE__ */ K("<div class=\"ks-note error\" style=\"margin-bottom:14px\"> </div>"), my = /* @__PURE__ */ K("<div class=\"ks-note good\" style=\"margin-bottom:14px\"> </div>"), hy = /* @__PURE__ */ K("<p class=\"bad svelte-1wxc8fs\"> </p>"), gy = /* @__PURE__ */ K("<p> <code class=\"ks-code\"> </code></p>"), _y = /* @__PURE__ */ K("<p> </p> <button type=\"button\" class=\"ks-btn primary\"> </button>", 1), e2 = /* @__PURE__ */ K("<span class=\"ks-badge ok\"> </span>"), t2 = /* @__PURE__ */ K("<span class=\"ks-badge stop\"> </span>"), n2 = /* @__PURE__ */ K("<p class=\"target svelte-1wxc8fs\"> <!></p> <p> </p> <div class=\"cmd svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small svelte-1wxc8fs\"> </button> <pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div> <p class=\"ks-sub\"> </p>", 1), r2 = /* @__PURE__ */ K("<button type=\"button\" class=\"ks-btn primary\"> </button>"), i2 = /* @__PURE__ */ K("<button type=\"button\" class=\"ks-btn\"> </button>"), a2 = /* @__PURE__ */ K("<p class=\"ks-note warn\" style=\"margin-top:12px\"> </p>"), o2 = /* @__PURE__ */ K("<p> </p> <div class=\"cmd svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small svelte-1wxc8fs\"> </button> <pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div>", 1), s2 = /* @__PURE__ */ K("<p class=\"ks-sub\"> </p>"), c2 = /* @__PURE__ */ K("<!> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <p class=\"ks-sub\" style=\"margin-bottom:6px\"> </p> <ol class=\"steps svelte-1wxc8fs\"><li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> <!></h3> <!></div></li> <li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> <!></h3> <ul class=\"checks svelte-1wxc8fs\"><li> </li> <li> </li> <li> </li></ul> <!></div></li> <li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> </h3> <p> </p></div></li></ol></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <table class=\"ks-table\"><tbody><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr></tbody></table> <div class=\"ks-inline\" style=\"margin-top:14px\"><!> <!> <!></div> <!> <p class=\"ks-sub\" style=\"margin-top:12px\"> </p></div> <div class=\"ks-card emergency svelte-1wxc8fs\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn small\"> </button></div> <p> </p> <div class=\"cmd svelte-1wxc8fs\"><pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <!></div>", 1);
function l2(e, t) {
	_t(t, !0);
	let n = mh(t, "version", 3, ""), r = /* @__PURE__ */ I(""), i = /* @__PURE__ */ I(""), a = /* @__PURE__ */ I(""), o = /* @__PURE__ */ I(""), s = /* @__PURE__ */ I(!1), c = /* @__PURE__ */ j(() => t.setup?.status), l = /* @__PURE__ */ j(() => W(c) && W(c).bundled_version && W(c).installed_version && W(c).bundled_version !== W(c).installed_version), u = /* @__PURE__ */ j(() => W(c) && W(c).running && W(c).running_version && W(c).installed_version && W(c).running_version !== W(c).installed_version);
	async function d(e, n, o) {
		L(r, e, !0), L(i, ""), L(a, "");
		try {
			let e = await sg(n);
			L(a, o(e), !0), await new Promise((e) => setTimeout(e, 1500)), await t.reload();
		} catch (e) {
			L(i, e.message, !0);
		} finally {
			L(r, "");
		}
	}
	let f = () => d("deploy", "/setup/deploy", (e) => Q(e.restarted ? "deployed_running" : "deployed", { version: e.version })), p = () => d("rollback", "/setup/rollback", (e) => Q("rolled_back", { version: e.version })), m = () => d("restart", "/setup/restart", () => Q("restarted"));
	async function h() {
		L(r, "check"), L(i, ""), await t.reload(), L(r, "");
	}
	async function g(e, t) {
		try {
			await navigator.clipboard.writeText(t), L(o, e, !0), setTimeout(() => L(o, ""), 2500);
		} catch {
			L(i, Q("copy_failed"), !0);
		}
	}
	var _ = mf(), v = pa(_), y = (e) => {
		var t = fy(), n = z(t, !0);
		V((e) => J(n, e), [() => Q("checking_server")]), q(e, t);
	}, b = (e) => {
		var d = c2(), _ = pa(d), v = (e) => {
			var t = py(), n = z(t, !0);
			V(() => J(n, W(i))), q(e, t);
		};
		Y(_, (e) => {
			W(i) && e(v);
		});
		var y = B(_, 2), b = (e) => {
			var t = my(), n = z(t, !0);
			V(() => J(n, W(a))), q(e, t);
		};
		Y(y, (e) => {
			W(a) && e(b);
		});
		var x = B(y, 2), S = R(x), C = R(S), w = z(C, !0), T = B(C, 2), E = z(T, !0);
		A(S);
		var ee = B(S, 2), te = z(ee, !0), ne = B(ee, 2), re = R(ne);
		let ie;
		var ae = R(re), oe = z(ae, !0), se = B(ae, 2), ce = R(se), le = R(ce), D = B(le);
		{
			let e = /* @__PURE__ */ j(() => Q("step_install_help"));
			e1(D, { get text() {
				return W(e);
			} });
		}
		A(ce);
		var ue = B(ce, 2), de = (e) => {
			var t = hy(), n = z(t, !0);
			V((e) => J(n, e), [() => Q("unsupported_arch")]), q(e, t);
		}, O = (e) => {
			var t = hy(), n = z(t, !0);
			V((e) => J(n, e), [() => Q("no_binary", { arch: W(c).arch })]), q(e, t);
		}, fe = (e) => {
			var t = gy(), n = R(t), r = z(B(n), !0);
			A(t), V((e) => {
				J(n, `${e ?? ""} `), J(r, W(c).state_dir);
			}, [() => Q("installed_in", { version: W(c).installed_version })]), q(e, t);
		}, k = (e) => {
			var t = _y(), n = pa(t), i = z(n, !0), a = B(n, 2), o = z(a, !0);
			V((e, t) => {
				J(i, e), a.disabled = W(r) !== "", J(o, t);
			}, [() => Q("not_installed_yet"), () => W(r) === "deploy" ? Q("installing") : Q("install_now")]), G("click", a, f), q(e, t);
		};
		Y(ue, (e) => {
			W(c).arch ? W(c).bundled_version ? W(c).installed_version ? e(fe, 2) : e(k, -1) : e(O, 1) : e(de);
		}), A(se), A(re);
		var pe = B(re, 2);
		let me;
		var he = R(pe), ge = z(he, !0), _e = B(he, 2), et = R(_e), tt = R(et), nt = B(tt);
		{
			let e = /* @__PURE__ */ j(() => Q("step_connect_help"));
			e1(nt, { get text() {
				return W(e);
			} });
		}
		A(et);
		var rt = B(et, 2), it = R(rt);
		let at;
		var ot = z(it, !0), st = B(it, 2);
		let ct;
		var lt = z(st, !0), ut = B(st, 2);
		let dt;
		var ft = z(ut, !0);
		A(rt);
		var pt = B(rt, 2), mt = (e) => {
			var n = n2(), r = pa(n), i = R(r), a = B(i), s = (e) => {
				var t = e2(), n = z(t, !0);
				V((e) => J(n, e), [() => Q("in_koha_list")]), q(e, t);
			}, l = (e) => {
				var t = t2(), n = z(t, !0);
				V((e) => J(n, e), [() => Q("not_in_koha_list")]), q(e, t);
			};
			Y(a, (e) => {
				W(c).instance_listed === 1 ? e(s) : W(c).instance_listed === 0 && e(l, 1);
			}), A(r);
			var u = B(r, 2), d = z(u, !0), f = B(u, 2), p = R(f), m = z(p, !0), h = z(B(p, 2), !0);
			A(f);
			var _ = z(B(f, 2), !0);
			V((e, n, r, a) => {
				J(i, `${e ?? ""} `), J(d, n), J(m, r), J(h, t.setup.setup_commands), J(_, a);
			}, [
				() => Q("commands_for", { instance: W(c).instance }),
				() => Q("ask_admin"),
				() => W(o) === "setup" ? Q("copied") : Q("copy"),
				() => Q("then_check")
			]), G("click", p, () => g("setup", t.setup.setup_commands)), q(e, n);
		};
		Y(pt, (e) => {
			W(c).running && W(c).apache_enabled === 1 || e(mt);
		}), A(_e), A(pe);
		var ht = B(pe, 2);
		let gt;
		var _t = R(ht), en = z(_t, !0), tn = B(_t, 2), nn = R(tn), rn = z(nn, !0), an = z(B(nn, 2), !0);
		A(tn), A(ht), A(ne), A(x);
		var on = B(x, 2), sn = R(on), cn = z(R(sn), !0);
		A(sn);
		var ln = B(sn, 2), un = R(ln), dn = R(un), fn = R(dn), pn = z(fn, !0), mn = z(B(fn), !0);
		A(dn);
		var M = B(dn), hn = R(M), N = z(hn, !0), gn = z(B(hn), !0);
		A(M);
		var _n = B(M), er = R(_n), P = z(er, !0), tr = z(B(er), !0);
		A(_n);
		var F = B(_n), nr = R(F), rr = z(nr, !0), ir = z(B(nr), !0);
		A(F), A(un), A(ln);
		var ar = B(ln, 2), or = R(ar), sr = (e) => {
			var t = r2(), n = z(t, !0);
			V((e) => {
				t.disabled = W(r) !== "", J(n, e);
			}, [() => W(r) === "deploy" ? Q("updating") : Q("update_to", { version: W(c).bundled_version })]), G("click", t, f), q(e, t);
		};
		Y(or, (e) => {
			W(l) && e(sr);
		});
		var cr = B(or, 2), lr = (e) => {
			var t = i2(), n = z(t, !0);
			V((e) => {
				t.disabled = W(r) !== "", J(n, e);
			}, [() => W(r) === "restart" ? Q("restarting") : Q("restart")]), G("click", t, m), q(e, t);
		};
		Y(cr, (e) => {
			W(c).running && e(lr);
		});
		var ur = B(cr, 2), dr = (e) => {
			var t = i2(), n = z(t, !0);
			V((e) => {
				t.disabled = W(r) !== "", J(n, e);
			}, [() => W(r) === "rollback" ? Q("going_back") : Q("go_back_to", { version: W(c).previous_version })]), G("click", t, p), q(e, t);
		};
		Y(ur, (e) => {
			W(c).previous_version && e(dr);
		}), A(ar);
		var fr = B(ar, 2), pr = (e) => {
			var t = a2(), n = z(t);
			V((e, t) => J(n, `${e ?? ""} ${t ?? ""}`), [() => Q("running_old", {
				installed: W(c).installed_version,
				running: W(c).running_version
			}), () => Q("choose_restart")]), q(e, t);
		};
		Y(fr, (e) => {
			W(u) && e(pr);
		});
		var mr = z(B(fr, 2), !0);
		A(on);
		var hr = B(on, 2), gr = R(hr), _r = R(gr), ei = R(_r), ti = B(ei);
		{
			let e = /* @__PURE__ */ j(() => Q("locked_out_help"));
			e1(ti, { get text() {
				return W(e);
			} });
		}
		A(_r);
		var ni = B(_r, 2), ri = z(ni, !0);
		A(gr);
		var ii = B(gr, 2), ai = z(ii, !0), oi = B(ii, 2), si = z(R(oi), !0);
		A(oi), A(hr);
		var ci = B(hr, 2), li = R(ci), ui = R(li), di = z(ui, !0), I = B(ui, 2), fi = z(I, !0);
		A(li);
		var pi = B(li, 2), mi = (e) => {
			var n = o2(), r = pa(n), i = z(r, !0), a = B(r, 2), s = R(a), c = z(s, !0), l = z(B(s, 2), !0);
			A(a), V((e, n) => {
				J(i, e), J(c, n), J(l, t.setup.removal_commands);
			}, [() => Q("removal_text"), () => W(o) === "remove" ? Q("copied") : Q("copy")]), G("click", s, () => g("remove", t.setup.removal_commands)), q(e, n);
		}, hi = (e) => {
			var t = s2(), n = z(t, !0);
			V((e) => J(n, e), [() => Q("removal_note")]), q(e, t);
		};
		Y(pi, (e) => {
			W(s) ? e(mi) : e(hi, -1);
		}), A(ci), V((e, i, a, o, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, ee, ne, ae, se, ce) => {
			J(w, e), T.disabled = W(r) !== "", J(E, i), J(te, a), ie = im(re, 1, "svelte-1wxc8fs", null, ie, { done: W(c).installed_version }), J(oe, W(c).installed_version ? "\u2713" : "1"), J(le, `${o ?? ""} `), me = im(pe, 1, "svelte-1wxc8fs", null, me, { done: W(c).running && W(c).apache_enabled !== 0 }), J(ge, W(c).running && W(c).apache_enabled !== 0 ? "\u2713" : "2"), J(tt, `${l ?? ""} `), at = im(it, 1, "svelte-1wxc8fs", null, at, { ok: W(c).plack_socket }), J(ot, u), ct = im(st, 1, "svelte-1wxc8fs", null, ct, { ok: W(c).running }), J(lt, d), dt = im(ut, 1, "svelte-1wxc8fs", null, dt, {
				ok: W(c).apache_enabled === 1,
				unknown: W(c).apache_enabled == null
			}), J(ft, f), gt = im(ht, 1, "svelte-1wxc8fs", null, gt, { done: W(c).live?.mode === "enforce" }), J(en, W(c).live?.mode === "enforce" ? "\u2713" : "3"), J(rn, p), J(an, m), J(cn, h), J(pn, g), J(mn, t.setup.plugin_version || n()), J(N, _), J(gn, v), J(P, y), J(tr, b), J(rr, x), J(ir, S), J(mr, C), J(ei, `${ee ?? ""} `), J(ri, ne), J(ai, ae), J(si, t.setup.emergency_commands), J(di, se), Z(I, "aria-expanded", W(s)), J(fi, ce);
		}, [
			() => Q("setup_title", { instance: W(c).instance }),
			() => W(r) === "check" ? Q("checking") : Q("check_again"),
			() => Q("only_this"),
			() => Q("step_install"),
			() => Q("step_connect"),
			() => W(c).plack_socket ? Q("plack_ok") : Q("plack_bad"),
			() => W(c).running ? Q("svc_ok") : Q("svc_bad"),
			() => W(c).apache_enabled === 1 ? Q("apache_ok") : W(c).apache_enabled === 0 ? Q("apache_bad") : Q("apache_unknown"),
			() => Q("step_watch"),
			() => Q("step_watch_text"),
			() => Q("versions"),
			() => Q("v_plugin"),
			() => Q("v_bundled"),
			() => W(c).bundled_version ?? Q("none_for_server"),
			() => Q("v_installed"),
			() => W(c).installed_version ?? Q("not_installed"),
			() => Q("v_running"),
			() => W(c).running ? W(c).running_version ?? Q("unknown") : Q("not_running"),
			() => Q("updates_note"),
			() => Q("locked_out"),
			() => W(o) === "emergency" ? Q("copied") : Q("copy"),
			() => Q("locked_out_text"),
			() => Q("removing"),
			() => W(s) ? Q("hide") : Q("show_removal")
		]), G("click", T, h), G("click", ni, () => g("emergency", t.setup.emergency_commands)), G("click", I, () => L(s, !W(s))), q(e, d);
	};
	Y(v, (e) => {
		t.setup ? e(b, -1) : e(y);
	}), q(e, _), en();
}
tf(["click"]);
// src/assets/mascot.svg
var u2 = "data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20400%20500'%20role='img'%20aria-labelledby='t'%3e%3ctitle%20id='t'%3eThe%20Koha%20Sentinel,%20a%20sly%20hedgehog%20with%20an%20S%20emblem%20on%20his%20chest%3c/title%3e%3cellipse%20cx='205'%20cy='478'%20rx='92'%20ry='10'%20fill='%2314211f'%20opacity='.12'/%3e%3cpath%20d='M141.4,360.5%20L128.0,402.5%20L125.8,334.0%20L107.1,369.4%20L114.4,301.9%20L91.3,328.7%20L107.7,266.1%20L81.5,282.8%20L106.1,228.6%20L78.4,234.2%20L109.7,191.6%20L82.0,185.7%20L118.3,157.0%20L92.2,140.1%20L131.5,126.9%20L108.4,99.9%20L148.3,103.0%20L129.7,67.4%20L168.0,86.6%20L154.8,44.5%20L189.4,78.7%20L182.4,32.4%20L211.3,79.7%20L210.8,31.8%20L232.5,89.5%20Z'%20fill='%23123a33'/%3e%3cpath%20d='M149.8,343.5%20L136.3,367.2%20L136.1,314.1%20L119.6,330.3%20L127.3,279.0%20L109.0,286.5%20L124.0,241.0%20L105.3,239.2%20L126.5,202.7%20L108.7,191.8%20L134.5,167.0%20L118.9,147.8%20L147.4,136.5%20L135.3,110.5%20L164.4,113.6%20L156.6,82.5%20L184.2,99.8%20L181.2,66.0%20L205.3,96.1%20L207.4,62.2%20L226.1,102.9%20Z'%20fill='%231d6f5c'/%3e%3cpath%20d='M170,268%20C132,258%20104,276%2076,262%20C90,286%2084,300%2066,314%20C104,320%20138,304%20176,292%20Z'%20fill='%23b97514'/%3e%3cpath%20d='M172,262%20C136,246%20112,258%2084,240%20C94,264%2090,280%2072,292%20C110,300%20142,286%20178,284%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M236,300%20C262,304%20282,286%20286,258'%20stroke='%23123a33'%20stroke-width='20'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M222,388%20L228,446'%20stroke='%23123a33'%20stroke-width='20'%20stroke-linecap='round'/%3e%3cpath%20d='M210,452%20C210,438%20228,432%20246,436%20C264,440%20276,452%20274,464%20C254,470%20226,470%20210,464%20Z'%20fill='%23123a33'/%3e%3cpath%20d='M214,440%20C222,432%20240,432%20250,438%20L246,448%20C236,444%20224,444%20214,450%20Z'%20fill='%23b97514'/%3e%3cpath%20d='M186,390%20L180,448'%20stroke='%231d6f5c'%20stroke-width='22'%20stroke-linecap='round'/%3e%3cpath%20d='M160,456%20C160,440%20180,434%20200,438%20C220,442%20234,456%20232,470%20C210,476%20178,476%20160,470%20Z'%20fill='%2314211f'/%3e%3cpath%20d='M164,444%20C174,434%20194,434%20206,440%20L202,452%20C190,448%20176,448%20164,454%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M204,262%20C240,262%20256,296%20252,340%20C250,376%20236,402%20206,404%20C176,406%20160,380%20160,344%20C160,300%20172,262%20204,262%20Z'%20fill='%231d6f5c'/%3e%3cpath%20d='M216,280%20C240,282%20250,308%20246,342%20C244,372%20232,392%20212,394%20C194,394%20186,372%20186,344%20C186,310%20196,280%20216,280%20Z'%20fill='%23f7ecd6'/%3e%3cg%20transform='translate(219,334)%20skewY(-4)'%3e%3cpath%20d='M0,-36%20L24,-27%20C24,2%2015,22%200,31%20C-15,22%20-24,2%20-24,-27%20Z'%20fill='%23e9a23b'%20stroke='%23b97514'%20stroke-width='3.5'%20stroke-linejoin='round'/%3e%3cpath%20d='M10,-15%20C7,-22%20-11,-22%20-11,-12%20C-11,-2%2011,-5%2011,6%20C11,17%20-9,16%20-12,9'%20stroke='%23123a33'%20stroke-width='6.5'%20stroke-linecap='round'%20fill='none'/%3e%3c/g%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%23123a33'%20stroke-width='27'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%231d6f5c'%20stroke-width='21'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%232a8a73'%20stroke-width='5'%20stroke-linecap='round'%20fill='none'%20opacity='.5'%20transform='translate(-6,-2)'/%3e%3ccircle%20cx='162'%20cy='356'%20r='14'%20fill='%23f7ecd6'/%3e%3cpath%20d='M162,254%20C186,276%20236,278%20262,256%20C264,272%20256,286%20242,290%20C218,298%20190,296%20172,288%20C162,282%20158,268%20162,254%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M172,272%20C196,286%20230,286%20252,272'%20stroke='%23b97514'%20stroke-width='3'%20fill='none'%20stroke-linecap='round'%20opacity='.7'/%3e%3cg%20transform='translate(262,92)%20rotate(22)'%3e%3cellipse%20rx='15'%20ry='20'%20fill='%23123a33'/%3e%3c/g%3e%3cpath%20d='M131.8,211.0%20L109.6,225.0%20L121.7,184.8%20L96.0,191.0%20L120.8,156.8%20L94.4,154.6%20L129.1,130.0%20L104.9,119.6%20L145.8,107.2%20L126.2,89.8%20L169.1,90.9%20L156.3,68.3%20L196.5,82.7%20L191.8,57.3%20L225.2,83.7%20L229.1,58.1%20L252.0,93.5%20Z'%20fill='%232a8a73'/%3e%3cg%20transform='translate(160,104)%20rotate(-28)'%3e%3cellipse%20rx='21'%20ry='26'%20fill='%231d6f5c'/%3e%3cellipse%20cx='2'%20cy='4'%20rx='11'%20ry='15'%20fill='%23e7a48f'/%3e%3c/g%3e%3cellipse%20cx='212'%20cy='172'%20rx='90'%20ry='82'%20fill='%231d6f5c'/%3e%3cpath%20d='M214,122%20C236,104%20280,112%20296,150%20C300,162%20302,172%20306,180%20C322,186%20334,196%20332,208%20C330,222%20312,228%20298,232%20C286,252%20262,264%20236,264%20C196,264%20166,236%20164,196%20C162,158%20186,128%20214,122%20Z'%20fill='%23f7ecd6'/%3e%3cpath%20d='M176,226%20C196,256%20258,262%20292,236%20C280,256%20258,266%20236,266%20C208,266%20186,250%20176,226%20Z'%20fill='%23e9d8b8'/%3e%3cellipse%20cx='226'%20cy='170'%20rx='24'%20ry='27'%20fill='%23fff'%20stroke='%2314211f'%20stroke-width='3'/%3e%3ccircle%20cx='236'%20cy='176'%20r='12'%20fill='%2314211f'/%3e%3ccircle%20cx='240'%20cy='171'%20r='3.6'%20fill='%23fff'/%3e%3cellipse%20cx='278'%20cy='168'%20rx='15'%20ry='23'%20fill='%23fff'%20stroke='%2314211f'%20stroke-width='3'/%3e%3ccircle%20cx='284'%20cy='174'%20r='9'%20fill='%2314211f'/%3e%3ccircle%20cx='287'%20cy='170'%20r='2.8'%20fill='%23fff'/%3e%3cpath%20d='M199,168%20C201,138%20251,138%20253,168%20C240,154%20212,154%20199,168%20Z'%20fill='%23f7ecd6'%20stroke='%23f7ecd6'%20stroke-width='5'/%3e%3cpath%20d='M200,168%20C213,154%20240,154%20252,168'%20stroke='%2314211f'%20stroke-width='5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M261,162%20C263,138%20293,136%20295,158%20C286,148%20270,150%20261,162%20Z'%20fill='%23f7ecd6'%20stroke='%23f7ecd6'%20stroke-width='5'/%3e%3cpath%20d='M262,162%20C270,150%20286,148%20294,158'%20stroke='%2314211f'%20stroke-width='4.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M196,148%20C212,138%20236,140%20254,152'%20stroke='%23123a33'%20stroke-width='7.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M264,136%20C276,122%20290,122%20300,132'%20stroke='%23123a33'%20stroke-width='7'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M318,190%20C328,188%20338,196%20336,206%20C334,214%20320,214%20314,206%20C310,200%20312,192%20318,190%20Z'%20fill='%2314211f'/%3e%3cellipse%20cx='324'%20cy='196'%20rx='4'%20ry='2.2'%20fill='%23fff'%20opacity='.6'/%3e%3cpath%20d='M238,238%20C258,246%20284,242%20304,228'%20stroke='%2314211f'%20stroke-width='4.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M236,230%20C232,234%20232,240%20236,246'%20stroke='%2314211f'%20stroke-width='4'%20fill='none'%20stroke-linecap='round'/%3e%3cellipse%20cx='204'%20cy='212'%20rx='12'%20ry='7'%20fill='%23e7a48f'%20opacity='.45'/%3e%3ccircle%20cx='288'%20cy='256'%20r='13'%20fill='%23f7ecd6'/%3e%3cpath%20d='M290,248%20C294,242%20298,238%20304,236'%20stroke='%23f7ecd6'%20stroke-width='8'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M278,262%20C284,268%20294,268%20300,260'%20stroke='%23e9d8b8'%20stroke-width='2.5'%20stroke-linecap='round'%20fill='none'/%3e%3c/svg%3e", d2 = /* @__PURE__ */ K("<button type=\"button\" role=\"tab\"> </button>"), f2 = /* @__PURE__ */ K("<div class=\"ks-note warn\"> <button type=\"button\" class=\"ks-btn small primary\"> </button></div>"), p2 = /* @__PURE__ */ K("<div class=\"ks-note error\"> <button type=\"button\" class=\"ks-btn small\"> </button></div>"), m2 = /* @__PURE__ */ K("<div class=\"ks-empty\"> </div>"), h2 = /* @__PURE__ */ K("<span class=\"err svelte-1n46o8q\"> </span>"), g2 = /* @__PURE__ */ K("<span class=\"good svelte-1n46o8q\"> </span>"), _2 = /* @__PURE__ */ K("<div><div class=\"msg svelte-1n46o8q\" aria-live=\"polite\"><!></div> <button type=\"button\" class=\"ks-btn\"> </button> <button type=\"button\" class=\"ks-btn primary\"> </button></div>"), e4 = /* @__PURE__ */ K("<header class=\"top svelte-1n46o8q\"><div class=\"brand svelte-1n46o8q\"><img alt=\"\" width=\"44\" height=\"55\"/> <div><h1 class=\"svelte-1n46o8q\">Koha Sentinel</h1> <p class=\"ks-sub\"> </p></div></div> <span> </span></header> <div class=\"tabs svelte-1n46o8q\" role=\"tablist\" tabindex=\"-1\"></div> <div role=\"tabpanel\"><!></div> <!>", 1);
tf(["keydown", "click"]);
// src/main.js
var t4 = document.getElementById("koha-sentinel");
t4 && (t4.replaceChildren(), function(e, t) {
	return function(e, t) {
		return _f(e, t);
	}(e, t);
}(function(e, t) {
	_t(t, !0);
	let n = mh(t, "view", 3, "live"), r = mh(t, "version", 3, ""), i = mh(t, "instance", 3, "");
	ig(t.api, i());
	let a = [
		{
			id: "live",
			label: Q("tab_live")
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
	], o = /* @__PURE__ */ I(ra(a.some((e) => e.id === n()) ? n() : "live")), s = /* @__PURE__ */ I(null), c = /* @__PURE__ */ I(null), l = /* @__PURE__ */ I(""), u = /* @__PURE__ */ I(""), d = /* @__PURE__ */ I(!1), f = /* @__PURE__ */ I(""), p = /* @__PURE__ */ I(null), m = /* @__PURE__ */ j(() => W(s) !== null && JSON.stringify(W(s)) !== JSON.stringify(W(c)));
	async function h() {
		try {
			let e = await og("/settings");
			L(s, e.settings, !0), L(c, structuredClone(e.settings), !0), L(l, "");
		} catch (e) {
			L(l, e.message, !0);
		}
	}
	async function g() {
		try {
			L(p, await og("/setup"), !0);
		} catch {}
	}
	async function _() {
		L(d, !0), L(u, ""), L(f, "");
		try {
			let e = await cg("/settings", ot(W(c)));
			L(s, e.settings, !0), L(c, structuredClone(e.settings), !0), L(f, e.live ? Q("saved_live") : Q("saved_later"), !0), setTimeout(() => L(f, ""), 6e3), g();
		} catch (e) {
			L(u, e.message, !0);
		} finally {
			L(d, !1);
		}
	}
	function v() {
		L(c, structuredClone(ot(W(s))), !0), L(u, "");
	}
	async function y() {
		try {
			let e = await og("/settings/defaults"), t = W(c)?.server?.mode;
			L(c, structuredClone(e.settings), !0), t && (W(c).server.mode = t), L(u, "");
		} catch (e) {
			L(u, e.message, !0);
		}
	}
	async function b(e) {
		let t = await og("/settings"), n = structuredClone(t.settings);
		n.client_ip.trusted_proxies = [.../* @__PURE__ */ new Set([...n.client_ip.trusted_proxies ?? [], e])];
		let r = await cg("/settings", n);
		L(s, r.settings, !0), L(c, structuredClone(r.settings), !0);
	}
	hh(() => {
		h(), g();
	});
	let x = /* @__PURE__ */ j(() => {
		let e = W(p)?.status;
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
	var S = e4(), C = pa(S), w = R(C), T = R(w), E = B(T, 2), ee = z(B(R(E), 2), !0);
	A(E), A(w);
	var te = B(w, 2), ne = z(te, !0);
	A(C);
	var re = B(C, 2);
	hp(re, 21, () => a, (e) => e.id, (e, t) => {
		var n = d2();
		let r;
		var i = z(n, !0);
		V(() => {
			Z(n, "id", `ks-tab-${W(t).id ?? ""}`), Z(n, "aria-selected", W(o) === W(t).id), Z(n, "tabindex", W(o) === W(t).id ? 0 : -1), r = im(n, 1, "svelte-1n46o8q", null, r, { active: W(o) === W(t).id }), J(i, W(t).label);
		}), G("click", n, () => L(o, W(t).id, !0)), q(e, n);
	}), A(re);
	var ie = B(re, 2), ae = R(ie), oe = (e) => {
		l0(e, {
			get setup() {
				return W(p);
			},
			goSetup: () => L(o, "setup"),
			trustProxy: b
		});
	}, se = (e) => {
		l2(e, {
			get version() {
				return r();
			},
			reload: g,
			get setup() {
				return W(p);
			},
			set setup(e) {
				L(p, e, !0);
			}
		});
	}, ce = (e) => {
		var t = f2(), n = R(t), r = B(n), i = z(r, !0);
		A(t), V((e, t) => {
			J(n, `${e ?? ""} `), J(i, t);
		}, [() => Q("install_first"), () => Q("open_setup")]), G("click", r, () => L(o, "setup")), q(e, t);
	}, le = (e) => {
		var t = p2(), n = R(t), r = B(n), i = z(r, !0);
		A(t), V((e) => {
			J(n, `${W(l) ?? ""} `), J(i, e);
		}, [() => Q("try_again")]), G("click", r, h), q(e, t);
	}, D = (e) => {
		var t = m2(), n = z(t, !0);
		V((e) => J(n, e), [() => Q("loading_settings")]), q(e, t);
	}, ue = (e) => {
		av(e, {
			get draft() {
				return W(c);
			},
			set draft(e) {
				L(c, e, !0);
			}
		});
	}, de = (e) => {
		dy(e, {
			reset: y,
			get draft() {
				return W(c);
			},
			set draft(e) {
				L(c, e, !0);
			}
		});
	};
	Y(ae, (e) => {
		W(o) === "live" ? e(oe) : W(o) === "setup" ? e(se, 1) : W(l) && W(p)?.status && !W(p).status.installed_version ? e(ce, 2) : W(l) ? e(le, 3) : W(c) ? W(o) === "settings" ? e(ue, 5) : e(de, -1) : e(D, 4);
	}), A(ie);
	var O = B(ie, 2), fe = (e) => {
		var t = _2();
		let n;
		var r = R(t), i = R(r), a = (e) => {
			var t = h2(), n = z(t, !0);
			V((e) => J(n, e), [() => Q("not_saved", { reason: W(u) })]), q(e, t);
		}, o = (e) => {
			var t = g2(), n = z(t, !0);
			V(() => J(n, W(f))), q(e, t);
		}, s = (e) => {
			var t = pf();
			V((e) => J(t, e), [() => Q("unsaved")]), q(e, t);
		}, c = (e) => {
			var t = pf();
			V((e) => J(t, e), [() => Q("all_saved")]), q(e, t);
		};
		Y(i, (e) => {
			W(u) ? e(a) : W(f) ? e(o, 1) : W(m) ? e(s, 2) : e(c, -1);
		}), A(r);
		var l = B(r, 2), p = z(l, !0), h = B(l, 2), g = z(h, !0);
		A(t), V((e, r) => {
			n = im(t, 1, "savebar svelte-1n46o8q", null, n, { dirty: W(m) }), l.disabled = !W(m) || W(d), J(p, e), h.disabled = !W(m) || W(d), J(g, r);
		}, [() => Q("discard"), () => W(d) ? Q("saving") : Q("save")]), G("click", l, v), G("click", h, _), q(e, t);
	};
	Y(O, (e) => {
		(W(o) === "settings" || W(o) === "advanced") && W(c) && e(fe);
	}), V((e, t) => {
		Z(T, "src", u2), J(ee, e), im(te, 1, `ks-badge ${W(x).tone ?? ""}`, "svelte-1n46o8q"), J(ne, W(x).text), Z(re, "aria-label", t), Z(ie, "aria-labelledby", `ks-tab-${W(o) ?? ""}`);
	}, [() => i() ? Q("subtitle", { instance: i() }) : Q("subtitle_any"), () => Q("tabs_label")]), G("keydown", re, function(e) {
		let t = a.findIndex((e) => e.id === W(o));
		if (e.key === "ArrowRight") L(o, a[(t + 1) % a.length].id, !0);
		else if (e.key === "ArrowLeft") L(o, a[(t + a.length - 1) % a.length].id, !0);
		else return;
		document.getElementById("ks-tab-" + W(o))?.focus();
	}), q(e, S), en();
}, {
	target: t4,
	props: {
		view: t4.dataset.view || "live",
		api: t4.dataset.api || "/api/v1/contrib/sentinel",
		version: t4.dataset.version || "",
		instance: t4.dataset.instance || ""
	}
}));
