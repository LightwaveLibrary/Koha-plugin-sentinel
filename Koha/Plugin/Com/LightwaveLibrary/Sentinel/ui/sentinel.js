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
var p = 1024, m = 2048, h = 4096, g = 8192, _ = 16384, v = 32768, y = 1 << 25, b = 65536, x = 1 << 19, S = 1 << 25, C = 1 << 21, w = 1 << 22, T = 1 << 23, E = 1 << 26, ee = Symbol("$state"), te = Symbol("component"), ne = Symbol("legacy props"), re = Symbol("attributes"), ie = Symbol("class"), ae = Symbol("style"), oe = Symbol("text"), se = Symbol("form reset"), ce = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml"), le = {}, ue = Symbol("uninitialized");
function de(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function fe() {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var D = !1;
function pe(e) {
	D = e;
}
var O;
function me(e) {
	if (e === null) throw de(), le;
	return O = e;
}
function he() {
	return me(/* @__PURE__ */ fa(O));
}
function k(e) {
	if (D) {
		if (/* @__PURE__ */ fa(O) !== null) throw de(), le;
		O = e;
	}
}
function A(e = 1) {
	if (D) {
		for (var t = e, n = O; t--;) n = /* @__PURE__ */ fa(n);
		O = n;
	}
}
function ge(e = !0) {
	for (var t = 0, n = O;;) {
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
	if (!e || ro(e) !== 8) throw de(), le;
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
		v: ue,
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
	if (!mc && n !== null && e.v !== ue && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), mt(e), e.v;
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
		a === void 0 && ((a = o?.previous.get(e)) !== void 0 || e.v === ue && e.f & 4194306 || (a = {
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
		var e = t?.writable ? t.value : ue, n = /* @__PURE__ */ I(e, u);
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
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && (mi(n, ue), ea(o)), !0;
		},
		get(e, n, i) {
			if (n === ee) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => /* @__PURE__ */ I(ra(s ? e[n] : ue), u)), r.set(n, o)), o !== void 0) {
				var c = W(o);
				return c === ue ? void 0 : c;
			}
			return Reflect.get(e, n, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var n = Reflect.getOwnPropertyDescriptor(e, t), i = r.get(t);
			if (i !== void 0) {
				var a = W(i);
				if (a === ue) return;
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
			return n !== void 0 || (U !== null || H !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => /* @__PURE__ */ I(i ? ra(e[t]) : ue, u)), r.set(t, n)), W(n) !== ue) : i;
		},
		set(e, t, n, s) {
			pi(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < ta(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && mi(d, ue);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), mi(c, ra(n)), r.set(t, c));
			else {
				l = ta(c) !== ue;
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
				return t === void 0 || na(t) !== ue;
			});
			for (var [n, i] of r) na(i) !== ue && !(n in e) && t.push(n);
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
	if (!D) return /* @__PURE__ */ da(e);
	var n = /* @__PURE__ */ da(O);
	if (n === null) n = so(O, la());
	else if (t && ro(n) !== 3) {
		var r = la();
		return co(n, r), me(r), r;
	}
	return t && no(n), me(n), n;
}
function pa(e, t = !1) {
	if (!D) {
		var n = /* @__PURE__ */ da(e);
		return n instanceof Comment && uo(n) === "" ? /* @__PURE__ */ fa(n) : n;
	}
	if (t) {
		if (ro(O) !== 3) {
			var r = la();
			return O && co(O, r), me(r), r;
		}
		no(O);
	}
	return O;
}
function z(e, t = !1) {
	if (!D) return /* @__PURE__ */ da(e);
	var n = R(e, t);
	return k(e), n;
}
function B(e, t = 1, n = !1) {
	let r = D ? O : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ fa(r);
	if (!D) return r;
	if (n) {
		if (ro(r) !== 3) {
			var a = la();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : co(r, a), me(a), a;
		}
		no(r);
	}
	return me(r), r;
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
		s.f & 512 && (s.f ^= 512, tr?.delete(s)), s.v !== ue && mt(s), function(e) {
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
		if (D) return uf(O, null), O;
		r === void 0 && (r = lf(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ da(r)));
		var t = ho(r, !0);
		return n ? uf(/* @__PURE__ */ da(t), ao(t)) : uf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function df(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (D) return uf(O, null), O;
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
	if (!D) {
		var t = function(e) {
			return document.createTextNode(e);
		}(e + "");
		return uf(t, t), t;
	}
	var n = O;
	return ro(n) === 3 ? no(n) : (co(n, n = la()), me(n)), uf(n, n), n;
}
function mf() {
	if (D) return uf(O, null), O;
	var e = _a(), t = eo(""), n = ua();
	return so(e, t), so(e, n), uf(t, n), e;
}
function q(e, t) {
	if (D) {
		var n = U;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = O), he();
	} else e !== null && co(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var hf = b | x, gf = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = D ? O : null;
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
			if (D) {
				let e = _e(this.#t);
				if (he(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, hf), D && (this.#e = O);
	}
	#u() {
		var e = D;
		try {
			this.#a = ms(() => this.#r(this.#e));
		} catch (t) {
			e && pe(!0), this.error(t);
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
			this.#p() || (t ? fe() : (t = !0, n && it(), this.#s !== null && ic(this.#s, () => {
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
			if (a && (n.c = a), i && (r.$$events = i), D && uf(t, null), l = e(t, r) || tn(), D && (U.nodes.end = O, O === null || ro(O) !== 8 || uo(O) !== "]")) throw de(), le;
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
		if (this.#e.set(n, e), D && (this.anchor = O), r) {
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
	D && (r = O, he());
	var i = new tp(e);
	function a(e, t) {
		if (D) {
			var n = _e(r);
			if (e !== parseInt(n.substring(1))) {
				var a = ge();
				me(a), i.anchor = a, pe(!1), i.ensure(e, t), pe(!0);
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
var np = [..." 	\n\r\f\xA0\v﻿"];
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
		c = D ? me(/* @__PURE__ */ da(u)) : so(u, ua());
	}
	D && he();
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
			D && _e(c) === "[!" != (r === 0) && (c = ge(), me(c), pe(!1), u = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = M, y = ha() || !1, b = 0; b < r; b += 1) {
				D && ro(O) === 8 && uo(O) === "]" && (c = O, u = !0, pe(!1));
				var x = t[b], C = a(x, b), w = e ? null : l.get(C);
				w ? (w.v && hi(w.v, x), w.i && hi(w.i, b), y && v.unskip_effect(w.e)) : (w = em(l, e ? c : mp(), x, C, b, o, n, i), e || (w.e.f |= S), y && v.unskip_new_effect(w.e), l.set(C, w)), _.add(C);
			}
			if (r === 0 && s && !d && (e ? d = ms(() => s(c)) : (d = ms(() => s(mp())), d.f |= S, y && v.unskip_new_effect(d))), y && d !== null && (r === 0 ? v.unskip_effect(d) : v.skip_effect(d)), r > _.size && function(e, t, n) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}("", "", ""), D && r > 0 && me(ge()), !e || y) {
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
			u && pe(!0), W(f);
		}),
		flags: n,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	D && (c = O);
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
	if (D || o !== n || o === void 0) {
		var s = rp(n, r, a);
		D && s === fo(e, "class") || (s == null ? po(e, "class") : t ? e.className = s : to(e, "class", s)), e[ie] = n;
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
	if (D || i !== t) {
		var a = op(t, r);
		D && a === fo(e, "style") || (a == null ? po(e, "style") : function(e, t) {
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
	if (D) {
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
	if (!(D && (i[t] = fo(e, t), t === "src" || t === "srcset" || t === "href" && io(e) === gm))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? po(e, t) : typeof n != "string" && rh(e).has(t) ? e[t] = n : (!D || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && to(e, t, n));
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
function Q(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet();
	pc(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = ch(e) ? lh(a) : a, n(a), M !== null && r.add(M), await od(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (D && e.defaultValue !== e.value || ud(t) == null && e.value) && (n(ch(e) ? lh(e.value) : e.value), M !== null && r.add(M)), fs(() => {
		var n = t();
		e === document.activeElement && r.has(F) || ch(e) && n === lh(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
var ih = /* @__PURE__ */ new Set();
function ah(e, t, n, r, i = r) {
	var a = n.getAttribute("type") === "checkbox", o = e;
	let s = !1;
	if (t !== null) for (var c of t) o = o[c] ??= [];
	o.push(n), pc(n, "change", () => {
		var e = n.__value;
		a && (e = sh(o, e, n.checked)), i(e);
	}, () => i(a ? [] : null)), fs(() => {
		var e = r();
		D && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = aa(n.__value, e);
	}), os(() => {
		var e = o.indexOf(n);
		e !== -1 && o.splice(e, 1);
	}), ih.has(o) || (ih.add(o), ut(() => {
		o.sort((e, t) => e.compareDocumentPosition(t) === 4 ? -1 : 1), ih.delete(o);
	})), ut(() => {
		if (s) {
			var e = a ? sh(o, e, n.checked) : o.find((e) => e.checked)?.__value;
			i(e);
		}
	});
}
function oh(e, t, n = t) {
	pc(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (D && e.defaultChecked !== e.checked || ud(t) == null) && n(e.checked), fs(() => {
		e.checked = !!t();
	});
}
function sh(e, t, n) {
	for (var r = /* @__PURE__ */ new Set(), i = 0; i < e.length; i += 1) e[i].checked && r.add(e[i].__value);
	return n || r.delete(t), Array.from(r);
}
function ch(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function lh(e) {
	return e === "" ? null : +e;
}
var uh = /* @__PURE__ */ new class e {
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
}({ box: "border-box" }), dh = !1;
function fh(e) {
	var t = dh;
	try {
		return dh = !1, [e(), dh];
	} finally {
		dh = t;
	}
}
// node_modules/svelte/src/internal/client/reactivity/props.js
function ph(e, t, n, r) {
	var i = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o ? (l ??= /* @__PURE__ */ on(r), W(l)) : (c && (c = !1, s = o ? ud(r) : r), s);
	let d;
	if (i) {
		var f = ee in e || ne in e;
		d = a(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = fh(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = u(), d && (function(e) {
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
function mh(e) {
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
// src/lib/api.js
var hh = "/api/v1/contrib/sentinel";
async function gh(e, t, n) {
	let r = { Accept: "application/json" }, i;
	e !== "GET" && (r["CSRF-TOKEN"] = document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || ""), n !== void 0 && (r["Content-Type"] = "application/json");
	try {
		i = await fetch(hh + t, {
			method: e,
			headers: r,
			credentials: "same-origin",
			body: n === void 0 ? void 0 : JSON.stringify(n)
		});
	} catch {
		throw Error("Could not reach Koha. Check your connection and try again.");
	}
	let a = null;
	try {
		a = await i.json();
	} catch {}
	if (!i.ok) throw i.status === 401 || i.status === 403 ? Error(a?.error || "Your Koha session has expired or you lack permission. Sign in again.") : Error(a?.error || `Koha answered with an error (${i.status}).`);
	return a ?? {};
}
var _h = (e) => gh("GET", e), eg = (e, t = {}) => gh("POST", e, t), tg = (e, t) => gh("PUT", e, t), ng = (e) => gh("DELETE", e), rg = new Intl.NumberFormat(), ig = (e) => rg.format(e ?? 0);
function ag(e) {
	return (e ??= 0) >= 1e6 ? (e / 1e6).toFixed(e >= 1e7 ? 0 : 1) + "M" : e >= 1e4 ? (e / 1e3).toFixed(e >= 1e5 ? 0 : 1) + "k" : rg.format(e);
}
function og(e) {
	return new Date(e).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	});
}
function sg(e) {
	return e < 60 ? `${Math.max(0, Math.round(e))}s` : e < 3600 ? `${Math.round(e / 60)} min` : e < 86400 ? `${Math.round(e / 3600)} h` : `${Math.round(e / 86400)} d`;
}
function cg(e) {
	if (!e) return "until removed";
	let t = e - Date.now() / 1e3;
	return t <= 0 ? "expiring" : `for ${sg(t)} more`;
}
var lg = {
	allow: {
		label: "Allowed",
		tone: "ok"
	},
	pass: {
		label: "Verified reader",
		tone: "ok"
	},
	solved: {
		label: "Passed check",
		tone: "ok"
	},
	challenge: {
		label: "Browser check",
		tone: "check"
	},
	failed: {
		label: "Failed check",
		tone: "stop"
	},
	deny: {
		label: "Blocked",
		tone: "stop"
	},
	throttle: {
		label: "Slowed down",
		tone: "stop"
	}
}, ug = /* @__PURE__ */ K("<span class=\"svelte-1knyfmf\"><i class=\"svelte-1knyfmf\"></i> </span>"), dg = /* @__PURE__ */ K("<div class=\"quiet svelte-1knyfmf\">No requests in the last five minutes.</div>"), fg = /* @__PURE__ */ ff("<line></line><text text-anchor=\"end\" class=\"tick svelte-1knyfmf\"> </text>", 1), pg = /* @__PURE__ */ ff("<path></path>"), mg = /* @__PURE__ */ ff("<!><rect fill=\"transparent\" role=\"presentation\"></rect>", 1), hg = /* @__PURE__ */ K("<span class=\"svelte-1knyfmf\"><i class=\"svelte-1knyfmf\"></i> <b class=\"svelte-1knyfmf\"> </b></span>"), gg = /* @__PURE__ */ K("<div class=\"tip svelte-1knyfmf\"><strong> </strong> <!></div>"), _g = /* @__PURE__ */ K("<th class=\"r\"> </th>"), e_ = /* @__PURE__ */ K("<td class=\"r\"> </td>"), t_ = /* @__PURE__ */ K("<tr><td> </td><!></tr>"), n_ = /* @__PURE__ */ K("<table class=\"ks-table\" style=\"margin-top:8px\"><thead><tr><th>Minute starting</th><!></tr></thead><tbody></tbody></table>"), r_ = /* @__PURE__ */ K("<div class=\"legend svelte-1knyfmf\" aria-hidden=\"true\"><!> <span class=\"unit svelte-1knyfmf\"></span></div> <div class=\"plot svelte-1knyfmf\"><!> <svg role=\"img\" aria-label=\"Requests over the last five minutes, by outcome. Use Show as table for the numbers.\" class=\"svelte-1knyfmf\"><!><!><text class=\"tick svelte-1knyfmf\">5 minutes ago</text><text text-anchor=\"end\" class=\"tick svelte-1knyfmf\">now</text></svg> <!></div> <button type=\"button\" class=\"ks-btn link\"> </button> <!>", 1);
function i_(e, t) {
	_t(t, !0);
	let n = ph(t, "series", 19, () => []), r = [
		{
			key: "allowed",
			label: "Reached the catalog",
			color: "var(--ks-series-allowed)"
		},
		{
			key: "blocked",
			label: "Blocked or slowed",
			color: "var(--ks-series-blocked)"
		},
		{
			key: "check",
			label: "Shown the browser check",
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
	var x = r_(), S = pa(x), C = R(S);
	hp(C, 17, () => r, (e) => e.key, (e, t) => {
		var n = ug(), r = R(n);
		let i;
		var a = B(r, 1, !0);
		k(n), V(() => {
			i = om(r, "", i, { background: W(t).color }), J(a, W(t).label);
		}), q(e, n);
	});
	var w = B(C, 2);
	w.textContent = "requests per 5 seconds", k(S);
	var T = B(S, 2), E = R(T), ee = (e) => {
		q(e, dg());
	};
	Y(E, (e) => {
		W(b) === 0 && e(ee);
	});
	var te = B(E, 2);
	Z(te, "height", 190);
	var ne = R(te);
	hp(ne, 16, () => W(c), (e) => e, (e, t) => {
		var n = fg(), r = pa(n);
		let i;
		var s = B(r), c = z(s, !0);
		V((e, n, l, u) => {
			Z(r, "x1", o.l), Z(r, "x2", W(a) - o.r), Z(r, "y1", e), Z(r, "y2", n), i = im(r, 0, "grid svelte-1knyfmf", null, i, { base: t === 0 }), Z(s, "x", o.l - 8), Z(s, "y", l), J(c, u);
		}, [
			() => m(t),
			() => m(t),
			() => m(t) + 4,
			() => ig(t)
		]), q(e, n);
	});
	var re = B(ne);
	hp(re, 19, () => W(i), (e) => e.t, (e, t, n) => {
		let r = /* @__PURE__ */ j(() => o.l + W(n) * W(f) + (W(f) - W(p)) / 2);
		var i = mg(), a = pa(i);
		hp(a, 17, () => h(W(t)), sp, (e, t) => {
			var i = pg();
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
	var ae = B(ie);
	Z(ae, "y", 184), k(te);
	var oe = B(te, 2), se = (e) => {
		var t = gg();
		let n;
		var i = R(t), s = z(i, !0);
		hp(B(i, 2), 17, () => r, (e) => e.key, (e, t) => {
			var n = hg(), r = R(n);
			let i;
			var a = B(r, 1, !0), o = z(B(a), !0);
			k(n), V((e) => {
				i = om(r, "", i, { background: W(t).color }), J(a, W(t).label), J(o, e);
			}, [() => ig(W(v)[W(t).key])]), q(e, n);
		}), k(t), V((e, r) => {
			n = om(t, "", n, { left: e }), J(s, r);
		}, [() => `${Math.min(Math.max(o.l + W(_) * W(f) + W(f) / 2, 110), W(a) - 110)}px`, () => og(W(v).t * 1e3)]), q(e, t);
	};
	Y(oe, (e) => {
		W(v) && e(se);
	}), k(T);
	var ce = B(T, 2), le = z(ce, !0), ue = B(ce, 2), de = (e) => {
		var t = n_(), n = R(t), a = R(n);
		hp(B(R(a)), 17, () => r, (e) => e.key, (e, t) => {
			var n = _g(), r = z(n, !0);
			V(() => J(r, W(t).label)), q(e, n);
		}), k(a), k(n);
		var o = B(n);
		hp(o, 21, () => Array.from({ length: Math.ceil(W(i).length / 12) }, (e, t) => W(i).slice(t * 12, t * 12 + 12)), sp, (e, t) => {
			var n = t_(), i = R(n), a = z(i, !0);
			hp(B(i), 17, () => r, (e) => e.key, (e, n) => {
				var r = e_(), i = z(r, !0);
				V((e) => J(i, e), [() => ig(W(t).reduce((e, t) => e + t[W(n).key], 0))]), q(e, r);
			}), k(n), V((e) => J(a, e), [() => og(W(t)[0].t * 1e3)]), q(e, n);
		}), k(o), k(t), q(e, t);
	};
	Y(ue, (e) => {
		W(y) && e(de);
	}), V(() => {
		Z(te, "width", W(a)), Z(ie, "x", o.l), Z(ae, "x", W(a) - o.r), Z(ce, "aria-expanded", W(y)), J(le, W(y) ? "Hide table" : "Show as table");
	}), function(e, t, n) {
		var r = uh.observe(e, () => n(e[t]));
		ds(() => (ud(() => n(e[t])), r));
	}(T, "clientWidth", (e) => L(a, e)), G("click", ce, () => L(y, !W(y))), q(e, x), en();
}
tf(["click"]);
// src/lib/Help.svelte
var a_ = /* @__PURE__ */ K("<span class=\"bubble svelte-ymr6bo\" role=\"tooltip\"> </span>"), o_ = /* @__PURE__ */ K("<span class=\"help svelte-ymr6bo\" role=\"presentation\"><button type=\"button\" class=\"q svelte-ymr6bo\">?</button> <!></span>");
function s_(e, t) {
	_t(t, !0);
	let n = ph(t, "label", 3, "What is this?"), r = /* @__PURE__ */ I(!1), i = /* @__PURE__ */ I(!1), a = "ks-help-" + Math.random().toString(36).slice(2, 9);
	var o = o_(), s = R(o), c = B(s, 2), l = (e) => {
		var n = a_(), r = z(n, !0);
		V(() => {
			Z(n, "id", a), J(r, t.text);
		}), q(e, n);
	};
	Y(c, (e) => {
		W(r) && e(l);
	}), k(o), V(() => {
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
var c_ = /* @__PURE__ */ K("<div class=\"ks-note error\" style=\"margin-bottom:14px\"> </div>"), l_ = /* @__PURE__ */ K("<div class=\"ks-card\"><h2>The gatekeeper is not running yet</h2> <p style=\"margin:8px 0 14px\">Nothing is being checked or blocked for this catalog. Setup takes a few minutes and shows you exactly what to do.</p> <button type=\"button\" class=\"ks-btn primary\">Open setup</button></div>"), u_ = /* @__PURE__ */ K("<div class=\"ks-empty\">Connecting to the gatekeeper…</div>"), d_ = /* @__PURE__ */ K("<div class=\"ks-note warn\" style=\"margin-bottom:14px\">The gatekeeper is running, but the web server is not sending OPAC visitors through it yet. <button type=\"button\" class=\"ks-btn link\">Finish setup</button></div>"), f_ = /* @__PURE__ */ K("<div class=\"ks-note warn\" style=\"margin-bottom:14px\"><strong>Watching only.</strong> Sentinel is recording what it would stop, but letting everything through. Switch to \"Protect\" in Settings when you are happy with what you see.</div>"), p_ = /* @__PURE__ */ K("<div class=\"ks-note warn\" style=\"margin-bottom:14px\"><strong>Switched off.</strong> Requests pass straight through and nothing is recorded.</div>"), m_ = /* @__PURE__ */ K("<button type=\"button\" class=\"ks-btn small\">Turn off</button>"), h_ = /* @__PURE__ */ K("<button type=\"button\" class=\"ks-btn small\">Turn on now</button>"), g_ = /* @__PURE__ */ K("<div class=\"ks-empty\">Nobody has been stopped yet.</div>"), __ = /* @__PURE__ */ K("<span class=\"cc svelte-tr1x4p\"> </span>"), e1 = /* @__PURE__ */ K("<span class=\"ks-badge stop\">Blocked</span>"), t1 = /* @__PURE__ */ K("<button type=\"button\" class=\"ks-btn small danger\" title=\"Refuse everything from this address for 24 hours\">Block 24 h</button>"), n1 = /* @__PURE__ */ K("<tr><td><span class=\"ks-mono\"> </span><!> <div class=\"ua svelte-tr1x4p\"> </div></td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td> </td><td class=\"r\"><!></td></tr>"), r1 = /* @__PURE__ */ K("<table class=\"ks-table\"><thead><tr><th>Address</th><th class=\"r\">Blocked</th><th class=\"r\">Slowed</th><th class=\"r\">Checks</th><th>Last seen</th><th></th></tr></thead><tbody></tbody></table>"), i1 = /* @__PURE__ */ K("<div class=\"ks-empty\">No manual blocks.</div>"), a1 = /* @__PURE__ */ K("<tr><td><span class=\"ks-mono\"> </span><div class=\"ua svelte-tr1x4p\"> </div></td><td class=\"r\"><button type=\"button\" class=\"ks-btn small\">Unblock</button></td></tr>"), o1 = /* @__PURE__ */ K("<table class=\"ks-table\"><tbody></tbody></table>"), s1 = /* @__PURE__ */ K("<tr><td> </td><td class=\"r\"> </td></tr>"), c1 = /* @__PURE__ */ K("<h3 style=\"margin:18px 0 6px\">What is doing the stopping</h3> <table class=\"ks-table\"><tbody></tbody></table>", 1), l1 = /* @__PURE__ */ K("<button type=\"button\"> </button>"), u1 = /* @__PURE__ */ K("<div class=\"ks-empty\"> </div>"), d1 = /* @__PURE__ */ K("<span class=\"would svelte-tr1x4p\" title=\"Watching only: this request was let through\">not enforced</span>"), f1 = /* @__PURE__ */ K("<tr><td class=\"ks-mono\"> </td><td><span class=\"ks-mono\"> </span><!></td><td><span> </span><!></td><td> </td><td class=\"ks-clip ks-mono\"> </td><td class=\"ks-clip\"> </td></tr>"), p1 = /* @__PURE__ */ K("<div class=\"feed svelte-tr1x4p\"><table class=\"ks-table\"><thead><tr><th>Time</th><th>Address</th><th>Outcome</th><th>Why</th><th style=\"width:34%\">Request</th><th style=\"width:22%\">Browser</th></tr></thead><tbody></tbody></table></div> <p class=\"ks-sub\" style=\"margin-top:8px\">Stopped requests are always listed. Ordinary allowed requests are sampled to keep this readable.</p>", 1), m1 = /* @__PURE__ */ K("<!> <!> <section class=\"tiles svelte-tr1x4p\" aria-label=\"Last five minutes\"><div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\">Reached the catalog</span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\">Browser checks shown</span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\">Blocked</span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\">Slowed down</span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div><span class=\"k svelte-tr1x4p\">Under-attack mode <!></span> <span class=\"v small svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"><!></span></div></section> <p class=\"ks-sub\" style=\"margin:6px 2px 16px\"> </p> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Traffic, last 5 minutes</h2></div> <!></div> <div class=\"ks-grid2\"><div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Most stopped addresses <!></h2></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Blocked by you <!></h2></div> <!> <!></div></div> <div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2>Live feed</h2> <div class=\"ks-inline\"><div class=\"chips svelte-tr1x4p\" role=\"group\" aria-label=\"Show\"></div> <button type=\"button\" class=\"ks-btn small\"> </button></div></div> <!></div>", 1), h1 = /* @__PURE__ */ K("<!> <!>", 1);
function g1(e, t) {
	_t(t, !0);
	let n = /* @__PURE__ */ I(null), r = /* @__PURE__ */ I(ra([])), i = /* @__PURE__ */ I(""), a = /* @__PURE__ */ I(!1), o = /* @__PURE__ */ I("stopped"), s = /* @__PURE__ */ I(""), c = /* @__PURE__ */ I(""), l = 0, u = [
		{
			id: "stopped",
			label: "Stopped",
			match: (e) => [
				"deny",
				"throttle",
				"failed"
			].includes(e.action) || e.action === "challenge"
		},
		{
			id: "checks",
			label: "Browser checks",
			match: (e) => [
				"challenge",
				"solved",
				"failed"
			].includes(e.action)
		},
		{
			id: "allowed",
			label: "Allowed",
			match: (e) => ["allow", "pass"].includes(e.action)
		},
		{
			id: "all",
			label: "Everything",
			match: () => !0
		}
	];
	async function d() {
		if (!(W(a) || document.hidden)) try {
			let e = await _h(`/dashboard?since=${l}&window=300`);
			L(i, ""), L(n, e, !0), e.running && e.events?.length && (l = e.events[e.events.length - 1].seq, L(r, [...e.events.slice().reverse(), ...W(r)].slice(0, 400), !0)), e.running && e.status?.last_seq < l && (l = 0, L(r, [], !0));
		} catch (e) {
			L(i, e.message, !0);
		}
	}
	mh(() => {
		d();
		let e = setInterval(d, 2e3);
		return () => clearInterval(e);
	});
	let f = /* @__PURE__ */ j(() => W(n)?.stats?.totals), p = /* @__PURE__ */ j(() => {
		let e = {
			reached: 0,
			checks: 0,
			solved: 0,
			blocked: 0,
			slowed: 0
		};
		for (let t of W(n)?.stats?.series ?? []) e.reached += t.allow + t.pass, e.checks += t.challenge, e.solved += t.solved, e.blocked += t.deny, e.slowed += t.throttle;
		return e;
	}), m = /* @__PURE__ */ j(() => W(r).filter(u.find((e) => e.id === W(o)).match).slice(0, 120)), h = /* @__PURE__ */ j(() => W(n)?.status?.mode === "monitor"), g = /* @__PURE__ */ j(() => W(n)?.status?.mode === "off"), _ = /* @__PURE__ */ j(() => new Set((W(n)?.bans ?? []).map((e) => e.net.replace(/\/(32|128)$/, ""))));
	async function v(e, t) {
		L(s, e, !0), L(c, "");
		try {
			await t(), await d();
		} catch (e) {
			L(c, e.message, !0);
		} finally {
			L(s, "");
		}
	}
	let y = (e, t) => v("ban:" + e, () => eg("/bans", {
		target: e,
		ttl_secs: t * 3600,
		reason: "Blocked from the dashboard"
	})), b = (e) => v("unban:" + e, () => ng("/bans?target=" + encodeURIComponent(e))), x = (e) => v("attack", () => eg("/attack", {
		on: e,
		secs: 0
	}));
	var S = h1(), C = pa(S), w = (e) => {
		var t = c_(), n = z(t, !0);
		V(() => J(n, W(i))), q(e, t);
	};
	Y(C, (e) => {
		W(i) && e(w);
	});
	var T = B(C, 2), E = (e) => {
		var n = l_(), r = B(R(n), 4);
		k(n), G("click", r, function(...e) {
			t.goSetup?.apply(this, e);
		}), q(e, n);
	}, ee = (e) => {
		q(e, u_());
	}, te = (e) => {
		var i = m1(), l = pa(i), d = (e) => {
			var n = d_(), r = B(R(n));
			k(n), G("click", r, function(...e) {
				t.goSetup?.apply(this, e);
			}), q(e, n);
		}, v = (e) => {
			q(e, f_());
		}, S = (e) => {
			q(e, p_());
		};
		Y(l, (e) => {
			t.setup?.status?.apache_enabled === 0 ? e(d) : W(h) ? e(v, 1) : W(g) && e(S, 2);
		});
		var C = B(l, 2), w = (e) => {
			var t = c_(), n = z(t, !0);
			V(() => J(n, W(c))), q(e, t);
		};
		Y(C, (e) => {
			W(c) && e(w);
		});
		var T = B(C, 2), E = R(T), ee = B(R(E), 2), te = z(ee, !0), ne = z(B(ee, 2));
		k(E);
		var re = B(E, 2), ie = B(R(re), 2), ae = z(ie, !0), oe = z(B(ie, 2));
		k(re);
		var se = B(re, 2), ce = B(R(se), 2), le = z(ce, !0), ue = z(B(ce, 2));
		k(se);
		var de = B(se, 2), fe = B(R(de), 2), D = z(fe, !0), pe = z(B(fe, 2));
		k(de);
		var O = B(de, 2);
		let me;
		var he = R(O);
		s_(B(R(he)), { text: "When on, every catalog page needs a passed browser check and the check is harder. It switches on by itself when searches spike, and off again when things calm down. You can also force it on here." }), k(he);
		var ge = B(he, 2), _e = z(ge, !0), et = B(ge, 2), tt = R(et), nt = (e) => {
			var t = m_();
			V(() => t.disabled = W(s) === "attack"), G("click", t, () => x(!1)), q(e, t);
		}, rt = (e) => {
			q(e, pf("Switched on automatically"));
		}, it = (e) => {
			var t = h_();
			V(() => t.disabled = W(s) === "attack"), G("click", t, () => x(!0)), q(e, t);
		};
		Y(tt, (e) => {
			W(n).status.under_attack_forced ? e(nt) : W(n).status.under_attack ? e(rt, 1) : e(it, -1);
		}), k(et), k(O), k(T);
		var at = B(T, 2), ot = z(at), st = B(at, 2);
		i_(B(R(st), 2), { get series() {
			return W(n).stats.series;
		} }), k(st);
		var ct = B(st, 2), lt = R(ct), ut = R(lt), dt = R(ut);
		s_(B(R(dt)), { text: "Addresses that were blocked, slowed down or shown a browser check they did not pass, most active first. Blocking one here refuses everything from it for the time you choose." }), k(dt), k(ut);
		var ft = B(ut, 2), pt = (e) => {
			q(e, g_());
		}, mt = (e) => {
			var t = r1(), r = B(R(t));
			hp(r, 21, () => W(n).stats.top_ips.slice(0, 10), (e) => e.ip, (e, t) => {
				var r = n1(), i = R(r), a = R(i), o = z(a, !0), c = B(a), l = (e) => {
					var n = __(), r = z(n, !0);
					V(() => J(r, W(t).country)), q(e, n);
				};
				Y(c, (e) => {
					W(t).country && e(l);
				});
				var u = B(c, 2), d = z(u, !0);
				k(i);
				var f = B(i), p = z(f, !0), m = B(f), h = z(m, !0), g = B(m), v = z(g, !0), b = B(g), x = z(b), S = B(b), C = R(S), w = (e) => {
					q(e, e1());
				}, T = /* @__PURE__ */ j(() => W(_).has(W(t).ip)), E = (e) => {
					var n = t1();
					V(() => n.disabled = W(s) === "ban:" + W(t).ip), G("click", n, () => y(W(t).ip, 24)), q(e, n);
				};
				Y(C, (e) => {
					W(T) ? e(w) : e(E, -1);
				}), k(S), k(r), V((e, n, r, i, a) => {
					J(o, W(t).ip), Z(u, "title", W(t).user_agent), J(d, W(t).user_agent || "No browser name sent"), J(p, e), J(h, n), Z(g, "title", `${r ?? ""} passed`), J(v, i), J(x, `${a ?? ""} ago`);
				}, [
					() => ig(W(t).denied),
					() => ig(W(t).throttled),
					() => ig(W(t).solved),
					() => ig(W(t).challenged),
					() => sg(W(n).stats.now - W(t).last_seen)
				]), q(e, r);
			}), k(r), k(t), q(e, t);
		};
		Y(ft, (e) => {
			W(n).stats.top_ips.length === 0 ? e(pt) : e(mt, -1);
		}), k(lt);
		var ht = B(lt, 2), gt = R(ht), _t = R(gt);
		s_(B(R(_t)), { text: "Addresses and networks blocked from this page. They are refused before any other rule runs. Permanent blocks belong in Settings, under Blocked networks." }), k(_t), k(gt);
		var en = B(gt, 2), tn = (e) => {
			q(e, i1());
		}, nn = (e) => {
			var t = o1(), r = R(t);
			hp(r, 21, () => W(n).bans, (e) => e.net, (e, t) => {
				var n = a1(), r = R(n), i = R(r), a = z(i, !0), o = z(B(i), !0);
				k(r);
				var c = z(B(r));
				k(n), V((e, n) => {
					J(a, e), J(o, n), c.disabled = W(s) === "unban:" + W(t).net;
				}, [() => W(t).net.replace(/\/(32|128)$/, ""), () => cg(W(t).expires)]), G("click", c, () => b(W(t).net)), q(e, n);
			}), k(r), k(t), q(e, t);
		};
		Y(en, (e) => {
			W(n).bans.length === 0 ? e(tn) : e(nn, -1);
		});
		var rn = B(en, 2), an = (e) => {
			var t = c1(), r = B(pa(t), 2), i = R(r);
			hp(i, 21, () => W(n).stats.top_rules.slice(0, 6), (e) => e.rule, (e, t) => {
				var n = s1(), r = R(n), i = z(r, !0), a = z(B(r), !0);
				k(n), V((e) => {
					J(i, W(t).rule), J(a, e);
				}, [() => ig(W(t).count)]), q(e, n);
			}), k(i), k(r), q(e, t);
		};
		Y(rn, (e) => {
			W(n).stats.top_rules.length && e(an);
		}), k(ht), k(ct);
		var on = B(ct, 2), sn = R(on), cn = B(R(sn), 2), ln = R(cn);
		hp(ln, 21, () => u, (e) => e.id, (e, t) => {
			var n = l1();
			let r;
			var i = z(n, !0);
			V(() => {
				Z(n, "aria-pressed", W(o) === W(t).id), r = im(n, 1, "svelte-tr1x4p", null, r, { active: W(o) === W(t).id }), J(i, W(t).label);
			}), G("click", n, () => L(o, W(t).id, !0)), q(e, n);
		}), k(ln);
		var un = B(ln, 2), dn = z(un, !0);
		k(cn), k(sn);
		var fn = B(sn, 2), pn = (e) => {
			var t = u1(), n = z(t, !0);
			V(() => J(n, W(r).length ? "Nothing of this kind recently." : "Waiting for requests…")), q(e, t);
		}, mn = (e) => {
			var t = p1(), n = pa(t), r = R(n), i = B(R(r));
			hp(i, 21, () => W(m), (e) => e.seq, (e, t) => {
				let n = /* @__PURE__ */ j(() => lg[W(t).action] ?? {
					label: W(t).action,
					tone: "idle"
				});
				var r = f1(), i = R(r), a = z(i, !0), o = B(i), s = R(o), c = z(s, !0), l = B(s), u = (e) => {
					var n = __(), r = z(n, !0);
					V(() => J(r, W(t).country)), q(e, n);
				};
				Y(l, (e) => {
					W(t).country && e(u);
				}), k(o);
				var d = B(o), f = R(d), p = z(f, !0), m = B(f), h = (e) => {
					q(e, d1());
				};
				Y(m, (e) => {
					W(t).monitor && e(h);
				}), k(d);
				var g = B(d), _ = z(g, !0), v = B(g), y = z(v), b = B(v), x = z(b, !0);
				k(r), V((e, r) => {
					J(a, e), J(c, W(t).ip), im(f, 1, `ks-badge ${W(n).tone ?? ""}`, "svelte-tr1x4p"), J(p, W(n).label), J(_, r), Z(v, "title", `${W(t).method ?? ""} ${W(t).path ?? ""}${W(t).query ? "?" + W(t).query : ""}`), J(y, `${W(t).method ?? ""} ${W(t).path ?? ""}${W(t).query ? "?" + W(t).query : ""}`), Z(b, "title", W(t).user_agent), J(x, W(t).user_agent || "None sent");
				}, [() => og(W(t).ts), () => {
					var e = W(t);
					return e.action === "solved" ? "Solved the browser check" : e.action === "failed" && {
						expired: "Answer came too late",
						replayed: "Answer was reused",
						wrong_answer: "Wrong answer",
						bad_signature: "Tampered or copied check",
						malformed: "Malformed answer"
					}[e.rule] || e.rule;
				}]), q(e, r);
			}), k(i), k(r), k(n), A(2), q(e, t);
		};
		Y(fn, (e) => {
			W(m).length === 0 ? e(pn) : e(mn, -1);
		}), k(on), V((e, t, r, i, o, s, c, l, u, d) => {
			J(te, e), J(ne, `${t ?? ""} since start`), J(ae, r), J(oe, `${i ?? ""} passed · ${o ?? ""} since start`), J(le, s), J(ue, `${c ?? ""} since start`), J(D, l), J(pe, `${u ?? ""} since start`), me = im(O, 1, "tile attack svelte-tr1x4p", null, me, { on: W(n).status.under_attack }), J(_e, W(n).status.under_attack ? "On" : "Off"), J(ot, `Large numbers are for the last 5 minutes. Running since ${d ?? ""} ago.`), Z(un, "aria-pressed", W(a)), J(dn, W(a) ? "Resume" : "Pause");
		}, [
			() => ag(W(p).reached),
			() => ag((W(f)?.allow ?? 0) + (W(f)?.pass ?? 0)),
			() => ag(W(p).checks),
			() => ag(W(p).solved),
			() => ag(W(f)?.challenge),
			() => ag(W(p).blocked),
			() => ag(W(f)?.deny),
			() => ag(W(p).slowed),
			() => ag(W(f)?.throttle),
			() => sg(W(n).status.uptime_secs)
		]), G("click", un, () => L(a, !W(a))), q(e, i);
	};
	Y(T, (e) => {
		W(n) && !W(n).running ? e(E) : W(n) ? e(te, -1) : e(ee, 1);
	}), q(e, S), en();
}
tf(["click"]);
// src/lib/Field.svelte
var _1 = /* @__PURE__ */ K("<p class=\"hint svelte-4fnvw7\"> </p>"), e0 = /* @__PURE__ */ K("<div><div class=\"label svelte-4fnvw7\"><span> </span> <!></div> <div class=\"control svelte-4fnvw7\"><!> <!></div></div>");
function $(e, t) {
	let n = ph(t, "hint", 3, ""), r = ph(t, "wide", 3, !1);
	var i = e0();
	let a;
	var o = R(i), s = R(o), c = z(s, !0), l = B(s, 2), u = (e) => {
		{
			let n = /* @__PURE__ */ j(() => `About: ${t.label}`);
			s_(e, {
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
	}), k(o);
	var d = B(o, 2), f = R(d);
	rm(f, () => t.children);
	var p = B(f, 2), m = (e) => {
		var t = _1(), r = z(t, !0);
		V(() => J(r, n())), q(e, t);
	};
	Y(p, (e) => {
		n() && e(m);
	}), k(d), k(i), V(() => {
		a = im(i, 1, "field svelte-4fnvw7", null, a, { wide: r() }), J(c, t.label);
	}), q(e, i);
}
// src/lib/Lines.svelte
var t0 = /* @__PURE__ */ K("<textarea class=\"ks-textarea\" spellcheck=\"false\"></textarea>");
function n0(e, t) {
	_t(t, !0);
	let n = ph(t, "value", 31, () => ra([])), r = ph(t, "placeholder", 3, ""), i = ph(t, "rows", 3, 3), a = /* @__PURE__ */ I(ra((n() ?? []).join("\n"))), o = JSON.stringify(n() ?? []);
	ss(() => {
		let e = JSON.stringify(n() ?? []);
		e !== o && (o = e, L(a, (n() ?? []).join("\n"), !0));
	});
	var s = t0();
	(function(e) {
		D && /* @__PURE__ */ da(e) !== null && ma(e);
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
var r0 = /* @__PURE__ */ K("<label><input type=\"radio\" name=\"ks-mode\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), i0 = /* @__PURE__ */ K("<input class=\"ks-input\" type=\"text\" maxlength=\"80\"/>"), a0 = /* @__PURE__ */ K("<input class=\"ks-input\" type=\"text\" placeholder=\"None\"/>"), o0 = /* @__PURE__ */ K("<option> </option>"), s0 = /* @__PURE__ */ K("<select class=\"ks-select\"><!><!></select>"), c0 = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"0.1\" max=\"365\" step=\"0.5\"/> <span>days</span></div>"), l0 = /* @__PURE__ */ K("<div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div>"), u0 = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span>per minute</span></div>"), d0 = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span>requests per second</span></div>"), f0 = /* @__PURE__ */ K("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Protection</h2></div> <div class=\"modes svelte-1v8xn86\" role=\"radiogroup\" aria-label=\"Protection mode\"></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Browser check</h2><span class=\"ks-sub\">The one-time \"Checking your browser\" page</span></div> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>What to look for</h2></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Speed limits</h2><span class=\"ks-sub\">Per visitor address. Readers who passed the check get a few times more.</span></div> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Networks</h2></div> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Under-attack mode</h2></div> <div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span>Switch on automatically when searches spike</span></label> <!></div> <!></div>", 1);
function p0(e, t) {
	_t(t, !0);
	let n = [], r = ph(t, "draft", 15), i = [
		{
			id: "monitor",
			title: "Watch only",
			text: "Records what would be stopped, but lets everyone through. Start here."
		},
		{
			id: "enforce",
			title: "Protect",
			text: "Crawlers are checked, slowed or blocked according to the settings below."
		},
		{
			id: "off",
			title: "Off",
			text: "Everything passes straight through. Nothing is recorded."
		}
	], a = [
		{
			bits: 14,
			label: "Light: instant on any device"
		},
		{
			bits: 16,
			label: "Normal: well under a second (recommended)"
		},
		{
			bits: 18,
			label: "Firm: about a second on a phone"
		},
		{
			bits: 20,
			label: "Heavy: a few seconds on a phone"
		}
	], o = [
		{
			name: "catalog-check",
			label: "Browser check on searches and record pages"
		},
		{
			name: "ai-crawlers",
			label: "Block AI and data-harvesting crawlers"
		},
		{
			name: "verified-search-engines",
			label: "Let genuine Google, Bing and Apple index records"
		},
		{
			name: "scripted-clients",
			label: "Distrust scripts and scraping tools"
		},
		{
			name: "no-user-agent",
			label: "Distrust visitors that hide what they are"
		},
		{
			name: "facet-explosion",
			label: "Distrust searches that stack many filters"
		},
		{
			name: "deep-paging",
			label: "Distrust paging thousands of results deep"
		}
	], s = (e) => r().rules?.find((t) => t.name === e), c = (e) => r().rate_limits?.find((t) => t.name === e), l = (e) => Math.round(e.requests / e.per_secs * 60);
	function u(e, t) {
		let n = Math.max(1, Math.round(Number(t) || 1)), r = e.burst && e.requests ? e.burst / e.requests : .5;
		e.requests = n, e.per_secs = 60, e.burst = Math.max(1, Math.round(n * r));
	}
	let d = /* @__PURE__ */ j(() => Math.round(r().challenge.cookie_ttl_secs / 86400 * 10) / 10), f = /* @__PURE__ */ j(() => !a.some((e) => e.bits === r().challenge.difficulty));
	var p = f0(), m = pa(p), h = B(R(m), 2);
	hp(h, 21, () => i, (e) => e.id, (e, t) => {
		var i = r0();
		let a;
		var o = R(i);
		X(o);
		var s, c = B(o, 2), l = z(c, !0), u = z(B(c, 2), !0);
		k(i), V(() => {
			a = im(i, 1, "mode svelte-1v8xn86", null, a, { active: r().server.mode === W(t).id }), s !== (s = W(t).id) && (o.value = (o.__value = s) ?? ""), J(l, W(t).title), J(u, W(t).text);
		}), ah(n, [], o, () => (W(t).id, r().server.mode), (e) => r(r().server.mode = e, !0)), q(e, i);
	}), k(h), k(m);
	var g = B(m, 2), _ = B(R(g), 2);
	$(_, {
		label: "Library name",
		help: "Shown at the top of the check page so readers know they are in the right place.",
		children: (e, t) => {
			var n = i0();
			X(n), Q(n, () => r().challenge.brand, (e) => r(r().challenge.brand = e, !0)), q(e, n);
		},
		$$slots: { default: !0 }
	});
	var v = B(_, 2);
	$(v, {
		label: "Logo address",
		help: "Optional. The web address of a logo image to show on the check page, for example /opac-tmpl/bootstrap/images/logo.png. Leave empty for none.",
		children: (e, t) => {
			var n = a0();
			X(n), Q(n, () => r().challenge.logo_url, (e) => r(r().challenge.logo_url = e, !0)), q(e, n);
		},
		$$slots: { default: !0 }
	});
	var y = B(v, 2);
	$(y, {
		label: "How hard the check is",
		help: "The check makes the visitor's browser do a small calculation. Harder costs crawlers more for every page they take, but makes real readers wait longer the first time.",
		children: (e, t) => {
			var n = s0(), i = R(n);
			hp(i, 17, () => a, (e) => e.bits, (e, t) => {
				var n = o0(), r = z(n, !0), i = {};
				V(() => {
					J(r, W(t).label), i !== (i = W(t).bits) && (n.value = (n.__value = i) ?? "");
				}), q(e, n);
			});
			var o = B(i), s = (e) => {
				var t = o0(), n = z(t), i = {};
				V(() => {
					J(n, `Custom (level ${r().challenge.difficulty ?? ""}, set in Advanced)`), i !== (i = r().challenge.difficulty) && (t.value = (t.__value = i) ?? "");
				}), q(e, t);
			};
			Y(o, (e) => {
				W(f) && e(s);
			}), k(n);
			var c;
			um(n), V(() => {
				c !== (c = r().challenge.difficulty) && (n.value = (n.__value = c) ?? "", lm(n, c));
			}), G("change", n, (e) => r(r().challenge.difficulty = Number(e.currentTarget.value), !0)), q(e, n);
		},
		$$slots: { default: !0 }
	}), $(B(y, 2), {
		label: "Remember readers for",
		help: "After passing once, a reader is not checked again for this long on the same device and network.",
		children: (e, t) => {
			var n = c0(), i = R(n);
			X(i), A(2), k(n), V(() => _m(i, W(d))), G("change", i, (e) => r(r().challenge.cookie_ttl_secs = Math.max(600, Math.round(Number(e.currentTarget.value) * 86400)), !0)), q(e, n);
		},
		$$slots: { default: !0 }
	}), k(g);
	var b = B(g, 2);
	hp(B(R(b), 2), 17, () => o, (e) => e.name, (e, t) => {
		let n = /* @__PURE__ */ j(() => s(W(t).name));
		var r = mf(), i = pa(r), a = (e) => {
			var r = l0(), i = R(r), a = R(i);
			X(a);
			var o = z(B(a, 4), !0);
			k(i);
			var s = B(i, 2);
			{
				let e = /* @__PURE__ */ j(() => W(n).description || W(t).label), r = /* @__PURE__ */ j(() => `About: ${W(t).label}`);
				s_(s, {
					get text() {
						return W(e);
					},
					get label() {
						return W(r);
					}
				});
			}
			k(r), V(() => J(o, W(t).label)), oh(a, () => W(n).enabled, (e) => W(n).enabled = e), q(e, r);
		};
		Y(i, (e) => {
			W(n) && e(a);
		}), q(e, r);
	}), k(b);
	var x = B(b, 2), S = B(R(x), 2), C = (e) => {
		$(e, {
			label: "Searches",
			help: "How many catalog searches one address may run per minute before it is shown the browser check (or slowed down, if it already passed).",
			children: (e, t) => {
				var n = u0(), r = R(n);
				X(r), A(), k(n), V((e) => _m(r, e), [() => l(c("search"))]), G("change", r, (e) => u(c("search"), e.currentTarget.value)), q(e, n);
			},
			$$slots: { default: !0 }
		});
	}, w = /* @__PURE__ */ j(() => c("search"));
	Y(S, (e) => {
		W(w) && e(C);
	});
	var T = B(S, 2), E = (e) => {
		$(e, {
			label: "Record pages",
			help: "How many record, list and export pages one address may open per minute before the browser check appears.",
			children: (e, t) => {
				var n = u0(), r = R(n);
				X(r), A(), k(n), V((e) => _m(r, e), [() => l(c("catalog"))]), G("change", r, (e) => u(c("catalog"), e.currentTarget.value)), q(e, n);
			},
			$$slots: { default: !0 }
		});
	}, ee = /* @__PURE__ */ j(() => c("catalog"));
	Y(T, (e) => {
		W(ee) && e(E);
	});
	var te = B(T, 2), ne = (e) => {
		$(e, {
			label: "All pages together",
			help: "The overall ceiling for one address, counting every OPAC page. Going over it gets a 'too many requests' answer for a short while.",
			children: (e, t) => {
				var n = u0(), r = R(n);
				X(r), A(), k(n), V((e) => _m(r, e), [() => l(c("everything"))]), G("change", r, (e) => u(c("everything"), e.currentTarget.value)), q(e, n);
			},
			$$slots: { default: !0 }
		});
	}, re = /* @__PURE__ */ j(() => c("everything"));
	Y(te, (e) => {
		W(re) && e(ne);
	}), k(x);
	var ie = B(x, 2), ae = B(R(ie), 2);
	$(ae, {
		label: "Always allowed",
		help: "Addresses or networks that skip every check and limit: staff networks, self-checkout kiosks, discovery services you trust. One per line, such as 192.0.2.15 or 192.0.2.0/24.",
		hint: "One address or network per line.",
		children: (e, t) => {
			n0(e, {
				placeholder: "192.0.2.0/24",
				label: "Always allowed networks",
				get value() {
					return r().policy.allow_cidrs;
				},
				set value(e) {
					r(r().policy.allow_cidrs = e, !0);
				}
			});
		},
		$$slots: { default: !0 }
	}), $(B(ae, 2), {
		label: "Always blocked",
		help: "Addresses or networks that are refused outright, before anything else runs. One per line.",
		hint: "One address or network per line.",
		children: (e, t) => {
			n0(e, {
				placeholder: "203.0.113.0/24",
				label: "Always blocked networks",
				get value() {
					return r().policy.deny_cidrs;
				},
				set value(e) {
					r(r().policy.deny_cidrs = e, !0);
				}
			});
		},
		$$slots: { default: !0 }
	}), k(ie);
	var oe = B(ie, 2), se = B(R(oe), 2), ce = R(se), le = R(ce);
	X(le), A(4), k(ce), s_(B(ce, 2), { text: "When the catalog is hit harder than the level below, every page needs a passed browser check and the check gets harder. It switches itself off again after things calm down." }), k(se), $(B(se, 2), {
		label: "Spike level",
		help: "How many search and record-page requests per second, from all visitors together, count as an attack. A busy public catalog rarely goes above a few per second.",
		children: (e, t) => {
			var n = d0(), i = R(n);
			X(i), A(), k(n), V(() => i.disabled = !r().adaptive.enabled), Q(i, () => r().adaptive.hot_rps_threshold, (e) => r(r().adaptive.hot_rps_threshold = e, !0)), q(e, n);
		},
		$$slots: { default: !0 }
	}), k(oe), oh(le, () => r().adaptive.enabled, (e) => r(r().adaptive.enabled = e, !0)), q(e, p), en();
}
tf(["change"]);
// src/Advanced.svelte
var m0 = /* @__PURE__ */ K("<input class=\"ks-input mono\" type=\"text\"/>"), h0 = /* @__PURE__ */ K("<input class=\"ks-input\" style=\"max-width:100%\" type=\"text\"/>"), g0 = /* @__PURE__ */ K("<option> </option>"), _0 = /* @__PURE__ */ K("<input class=\"ks-input num\" type=\"number\" aria-label=\"Suspicion points\"/><span>points</span>", 1), ev = /* @__PURE__ */ K("<select class=\"ks-select\" style=\"max-width:200px\" aria-label=\"Speed limit\"></select>"), tv = /* @__PURE__ */ K("<div class=\"ks-inline\"><select class=\"ks-select\" style=\"max-width:200px\"></select> <!></div>"), nv = /* @__PURE__ */ K("<input class=\"ks-input mono\" style=\"max-width:100%\" type=\"text\" placeholder=\"Any\"/>"), rv = /* @__PURE__ */ K("<div class=\"opts svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span>Only when no browser name is sent</span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span>Only while under-attack mode is on</span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span>Count matching requests towards attack detection</span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span>Apply when the conditions do NOT match</span></label></div>"), iv = /* @__PURE__ */ K("<div class=\"edit svelte-2kdfzl\"><!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <button type=\"button\" class=\"ks-btn danger\">Delete this rule</button></div>"), av = /* @__PURE__ */ K("<div><div class=\"row svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span></label> <button type=\"button\" class=\"name svelte-2kdfzl\"><span class=\"n svelte-2kdfzl\"> </span> <span class=\"sum svelte-2kdfzl\"> </span></button> <span> </span> <span class=\"order svelte-2kdfzl\"><button type=\"button\" class=\"ks-btn small\" aria-label=\"Move rule up\">↑</button> <button type=\"button\" class=\"ks-btn small\" aria-label=\"Move rule down\">↓</button></span></div> <!></div>"), ov = /* @__PURE__ */ K("<tr><td><input class=\"ks-input mono\" style=\"min-width:130px\" type=\"text\" aria-label=\"Limit name\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"1\" aria-label=\"Requests\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"1\" aria-label=\"Period in seconds\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"0\" aria-label=\"Burst\"/></td><td><select class=\"ks-select\" style=\"min-width:110px\" aria-label=\"Counted per\"><option>Address</option><option>Network</option></select></td><td><select class=\"ks-select\" style=\"min-width:140px\" aria-label=\"When exceeded\"><option>Browser check</option><option>Slow down</option></select></td><td><input class=\"ks-input num\" style=\"max-width:70px\" type=\"number\" min=\"1\" aria-label=\"Multiplier for verified readers\"/></td><td><button type=\"button\" class=\"ks-btn small danger\">Delete</button></td></tr>"), sv = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span>points</span></div>"), cv = /* @__PURE__ */ K("<div class=\"ks-inline\"><span>/</span><input class=\"ks-input num\" type=\"number\" min=\"8\" max=\"32\"/></div>"), lv = /* @__PURE__ */ K("<div class=\"ks-inline\"><span>/</span><input class=\"ks-input num\" type=\"number\" min=\"16\" max=\"128\"/></div>"), uv = /* @__PURE__ */ K("<input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"32\"/>"), dv = /* @__PURE__ */ K("<select class=\"ks-select\" style=\"max-width:220px\"><option>The visitor's network (recommended)</option><option>The exact address</option><option>Nothing</option></select>"), fv = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"30\"/><span>seconds</span></div>"), pv = /* @__PURE__ */ K("<input class=\"ks-input mono\" style=\"max-width:220px\" type=\"text\"/>"), mv = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"10\"/><span>seconds</span></div>"), hv = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"100\" max=\"50000\"/><span>events</span></div>"), gv = /* @__PURE__ */ K("<div class=\"ks-inline\"><span>1 in</span><input class=\"ks-input num\" type=\"number\" min=\"1\"/></div>"), _v = /* @__PURE__ */ K("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\"/><span>seconds</span></div>"), ey = /* @__PURE__ */ K("<div class=\"ks-note\" style=\"margin-bottom:16px\">These settings are for administrators who know how web traffic works. The Settings tab covers everything most libraries need. A mistake here cannot be saved if it would stop the gatekeeper from working: it is checked first.</div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Rules <!></h2> <button type=\"button\" class=\"ks-btn\">Add rule</button></div> <div class=\"rules svelte-2kdfzl\"></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Speed limits <!></h2> <button type=\"button\" class=\"ks-btn\">Add limit</button></div> <div style=\"overflow-x:auto\"><table class=\"ks-table limits svelte-2kdfzl\"><thead><tr><th>Name</th><th>Requests <!></th><th>Every (seconds)</th><th>Burst <!></th><th>Counted per <!></th><th>When exceeded <!></th><th>Verified × <!></th><th></th></tr></thead><tbody></tbody></table></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Suspicion points</h2></div> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Finding the visitor's real address</h2></div> <div class=\"switchline svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span>This site may be reached through Cloudflare</span></label> <!></div> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Browser check details</h2></div> <!> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Other</h2></div> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Start over</h2> <button type=\"button\" class=\"ks-btn danger\">Load recommended settings</button></div> <p class=\"ks-sub\">Replaces every rule, limit and option on this page and the Settings tab with the recommended ones, keeping your protection mode. Nothing changes until you choose Save.</p></div>", 1);
function ty(e, t) {
	_t(t, !0);
	let n = ph(t, "draft", 15), r = /* @__PURE__ */ I(-1), i = [
		{
			id: "allow",
			label: "Allow",
			help: "Let the request through and stop looking at later rules."
		},
		{
			id: "deny",
			label: "Block",
			help: "Refuse the request."
		},
		{
			id: "challenge",
			label: "Browser check",
			help: "Require a passed browser check."
		},
		{
			id: "weigh",
			label: "Add suspicion",
			help: "Add points and carry on. Enough points lead to a check or a block."
		},
		{
			id: "limit",
			label: "Speed limit",
			help: "Count the request against a speed limit and carry on."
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
		return e.path_prefix?.length && t.push("path starts with " + e.path_prefix.join(" or ")), e.path_regex && t.push("path matches a pattern"), e.query_regex && t.push("query matches a pattern"), e.query_param_min && t.push(`"${e.query_param_min.name}" appears ${e.query_param_min.min}+ times`), e.user_agent_regex && t.push("browser name matches a pattern"), e.user_agent_missing && t.push("no browser name"), e.cidrs?.length && t.push(`${e.cidrs.length} network(s)`), e.countries?.length && t.push("country " + e.countries.join(", ")), e.verify_dns_suffixes?.length && t.push("identity confirmed by DNS"), e.only_under_attack && t.push("only under attack"), t.length ? t.join("; ") : "every request";
	}
	var f = ey(), p = B(pa(f), 2), m = R(p), h = R(m);
	s_(B(R(h)), { text: "Rules run from top to bottom for every request. Allow, Block and Browser check end the run; Add suspicion and Speed limit carry on to the next rule. A request that reaches the end is allowed unless its suspicion points are high enough." }), k(h);
	var g = B(h, 2);
	k(m);
	var _ = B(m, 2);
	hp(_, 22, () => n().rules, (e) => e, (e, t, s) => {
		var f = av();
		let p;
		var m = R(f), h = R(m), g = R(h);
		X(g), A(2), k(h);
		var _ = B(h, 2), v = R(_), y = z(v, !0), b = z(B(v, 2), !0);
		k(_);
		var x = B(_, 2), S = z(x), C = B(x, 2), w = R(C), T = B(w, 2);
		k(C), k(m);
		var E = B(m, 2), ee = (e) => {
			var a = iv(), o = R(a);
			$(o, {
				label: "Name",
				help: "A short name. It appears in the Live feed as the reason a request was stopped.",
				children: (e, n) => {
					var r = m0();
					X(r), Q(r, () => t.name, (e) => t.name = e), q(e, r);
				},
				$$slots: { default: !0 }
			});
			var d = B(o, 2);
			$(d, {
				label: "Explanation",
				help: "Plain-language note for other staff. Shown in the ? bubble on the Settings tab.",
				children: (e, n) => {
					var r = h0();
					X(r), Q(r, () => t.description, (e) => t.description = e), q(e, r);
				},
				$$slots: { default: !0 }
			});
			var f = B(d, 2);
			{
				let e = /* @__PURE__ */ j(() => i.map((e) => `${e.label}: ${e.help}`).join(" "));
				$(f, {
					label: "What to do",
					get help() {
						return W(e);
					},
					children: (e, r) => {
						var a = tv(), o = R(a);
						hp(o, 21, () => i, (e) => e.id, (e, t) => {
							var n = g0(), r = z(n, !0), i = {};
							V(() => {
								J(r, W(t).label), i !== (i = W(t).id) && (n.value = (n.__value = i) ?? "");
							}), q(e, n);
						}), k(o), um(o);
						var s = B(o, 2), c = (e) => {
							var n = _0(), r = pa(n);
							X(r), A(), Q(r, () => t.weight, (e) => t.weight = e), q(e, n);
						}, l = (e) => {
							var r = ev();
							hp(r, 20, () => n().rate_limits, (e) => e, (e, t) => {
								var n = g0(), r = z(n, !0), i = {};
								V(() => {
									J(r, t.name), i !== (i = t.name) && (n.value = (n.__value = i) ?? "");
								}), q(e, n);
							}), k(r), um(r), dm(r, () => t.limit, (e) => t.limit = e), q(e, r);
						};
						Y(s, (e) => {
							t.action === "weigh" ? e(c) : t.action === "limit" && e(l, 1);
						}), k(a), dm(o, () => t.action, (e) => t.action = e), q(e, a);
					},
					$$slots: { default: !0 }
				});
			}
			var p = B(f, 2);
			$(p, {
				label: "Path starts with",
				help: "The rule applies when the page address starts with any of these. One per line, for example /cgi-bin/koha/opac-search.pl. Leave empty for any page.",
				children: (e, n) => {
					{
						let n = /* @__PURE__ */ j(() => t.path_prefix ?? []);
						n0(e, {
							get value() {
								return W(n);
							},
							onchange: (e) => u(t, "path_prefix", e),
							rows: 2,
							label: "Path prefixes",
							placeholder: "Any page"
						});
					}
				},
				$$slots: { default: !0 }
			});
			var m = B(p, 2);
			$(m, {
				label: "Path pattern",
				help: "A regular expression the page address must match, for example ^/cgi-bin/koha/opac-(search|detail)\\.pl$. Leave empty for any.",
				children: (e, n) => {
					var r = nv();
					X(r), V((e) => _m(r, e), [() => c(t, "path_regex")]), G("input", r, (e) => l(t, "path_regex", e.currentTarget.value)), q(e, r);
				},
				$$slots: { default: !0 }
			});
			var h = B(m, 2);
			$(h, {
				label: "Query pattern",
				help: "A regular expression matched against everything after the ? in the address, for example (^|&)offset=\\d{4,} for very deep paging.",
				children: (e, n) => {
					var r = nv();
					X(r), V((e) => _m(r, e), [() => c(t, "query_regex")]), G("input", r, (e) => l(t, "query_regex", e.currentTarget.value)), q(e, r);
				},
				$$slots: { default: !0 }
			});
			var g = B(h, 2);
			$(g, {
				label: "Browser name pattern",
				help: "A regular expression matched against the User-Agent the visitor sends. Start it with (?i) to ignore upper and lower case.",
				children: (e, n) => {
					var r = nv();
					X(r), V((e) => _m(r, e), [() => c(t, "user_agent_regex")]), G("input", r, (e) => l(t, "user_agent_regex", e.currentTarget.value)), q(e, r);
				},
				$$slots: { default: !0 }
			});
			var _ = B(g, 2);
			$(_, {
				label: "Networks",
				help: "The rule applies only to visitors from these addresses or networks. One per line. Leave empty for everyone.",
				children: (e, n) => {
					{
						let n = /* @__PURE__ */ j(() => t.cidrs ?? []);
						n0(e, {
							get value() {
								return W(n);
							},
							onchange: (e) => u(t, "cidrs", e),
							rows: 2,
							label: "Networks",
							placeholder: "Everyone"
						});
					}
				},
				$$slots: { default: !0 }
			});
			var v = B(_, 2);
			$(v, {
				label: "Confirm identity by DNS",
				help: "For search engines: the visitor's address must reverse-resolve to a name ending in one of these domains, and that name must resolve back to the same address. Impostors that only copy a browser name fail this. One domain per line.",
				children: (e, n) => {
					{
						let n = /* @__PURE__ */ j(() => t.verify_dns_suffixes ?? []);
						n0(e, {
							get value() {
								return W(n);
							},
							onchange: (e) => u(t, "verify_dns_suffixes", e),
							rows: 2,
							label: "DNS suffixes",
							placeholder: "Not required"
						});
					}
				},
				$$slots: { default: !0 }
			});
			var y = B(v, 2);
			$(y, {
				label: "Options",
				children: (e, n) => {
					var r = rv(), i = R(r), a = R(i);
					X(a), A(2), k(i);
					var o = B(i, 2), s = R(o);
					X(s), A(2), k(o);
					var c = B(o, 2), l = R(c);
					X(l), A(2), k(c);
					var u = B(c, 2), d = R(u);
					X(d), A(2), k(u), k(r), V(() => {
						eh(a, !!t.user_agent_missing), eh(s, !!t.only_under_attack), eh(l, !!t.hot), eh(d, !!t.negate);
					}), G("change", a, (e) => t.user_agent_missing = e.currentTarget.checked), G("change", s, (e) => t.only_under_attack = e.currentTarget.checked), G("change", l, (e) => t.hot = e.currentTarget.checked), G("change", d, (e) => t.negate = e.currentTarget.checked), q(e, r);
				},
				$$slots: { default: !0 }
			});
			var b = B(y, 2);
			k(a), G("click", b, () => function(e) {
				n().rules.splice(e, 1), L(r, -1);
			}(W(s))), q(e, a);
		};
		Y(E, (e) => {
			W(r) === W(s) && e(ee);
		}), k(f), V((e, i) => {
			p = im(f, 1, "rule svelte-2kdfzl", null, p, {
				off: !t.enabled,
				open: W(r) === W(s)
			}), Z(h, "title", t.enabled ? "On" : "Off"), Z(g, "aria-label", `Rule ${t.name} enabled`), Z(_, "aria-expanded", W(r) === W(s)), J(y, t.name), J(b, e), im(x, 1, `ks-badge ${t.action === "allow" ? "ok" : t.action === "deny" ? "stop" : t.action === "challenge" ? "check" : "idle"}`), J(S, `${i ?? ""}${t.action === "weigh" ? ` ${t.weight > 0 ? "+" : ""}${t.weight ?? 0}` : ""}${t.action === "limit" ? `: ${t.limit ?? "?"}` : ""}`), w.disabled = W(s) === 0, T.disabled = W(s) === n().rules.length - 1;
		}, [() => d(t), () => a(t.action)]), oh(g, () => t.enabled, (e) => t.enabled = e), G("click", _, () => L(r, W(r) === W(s) ? -1 : W(s), !0)), G("click", w, () => o(W(s), -1)), G("click", T, () => o(W(s), 1)), q(e, f);
	}), k(_), k(p);
	var v = B(p, 2), y = R(v), b = R(y);
	s_(B(R(b)), { text: "Each limit allows a steady rate plus a short burst. Rules of the kind 'Speed limit' decide which requests count against which limit." }), k(b);
	var x = B(b, 2);
	k(y);
	var S = B(y, 2), C = R(S), w = R(C), T = R(w), E = B(R(T));
	s_(B(R(E)), { text: "How many requests are allowed in the period, at a steady pace." }), k(E);
	var ee = B(E, 2);
	s_(B(R(ee)), { text: "How many requests may arrive at once before the steady rate applies." }), k(ee);
	var te = B(ee);
	s_(B(R(te)), { text: "Per address counts each visitor separately. Per network counts a whole block of neighbouring addresses together, which catches crawlers that rotate addresses." }), k(te);
	var ne = B(te);
	s_(B(R(ne)), { text: "Browser check: visitors who have not passed the check get it; those who have are slowed down. Slow down: answer 'too many requests' for a short while." }), k(ne);
	var re = B(ne);
	s_(B(R(re)), { text: "Readers who passed the browser check get this many times the allowance." }), k(re), A(), k(T), k(w);
	var ie = B(w);
	hp(ie, 22, () => n().rate_limits, (e) => e, (e, t, r) => {
		var i = ov(), a = R(i), o = R(a);
		X(o), k(a);
		var c = B(a), l = R(c);
		X(l), k(c);
		var u = B(c), d = R(u);
		X(d), k(u);
		var f = B(u), p = R(f);
		X(p), k(f);
		var m = B(f), h = R(m), g = R(h);
		g.value = g.__value = "ip";
		var _ = B(g);
		_.value = _.__value = "subnet", k(h), um(h), k(m);
		var v = B(m), y = R(v), b = R(y);
		b.value = b.__value = "challenge";
		var x = B(b);
		x.value = x.__value = "block", k(y), um(y), k(v);
		var S = B(v), C = R(S);
		X(C), k(S);
		var w = z(B(S));
		k(i), V((e, t) => {
			w.disabled = e, Z(w, "title", t);
		}, [() => s(t.name), () => s(t.name) ? "A rule still uses this limit" : "Delete"]), Q(o, () => t.name, (e) => t.name = e), Q(l, () => t.requests, (e) => t.requests = e), Q(d, () => t.per_secs, (e) => t.per_secs = e), Q(p, () => t.burst, (e) => t.burst = e), dm(h, () => t.key, (e) => t.key = e), dm(y, () => t.on_exceed, (e) => t.on_exceed = e), Q(C, () => t.verified_multiplier, (e) => t.verified_multiplier = e), G("click", w, () => function(e) {
			n().rate_limits.splice(e, 1);
		}(W(r))), q(e, i);
	}), k(ie), k(C), k(S), k(v);
	var ae = B(v, 2), oe = B(R(ae), 2);
	$(oe, {
		label: "Browser check at",
		help: "When 'Add suspicion' rules add up to this many points, the visitor must pass the browser check.",
		children: (e, t) => {
			var r = sv(), i = R(r);
			X(i), A(), k(r), Q(i, () => n().policy.challenge_threshold, (e) => n(n().policy.challenge_threshold = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	}), $(B(oe, 2), {
		label: "Block at",
		help: "At this many points the request is refused outright. Must not be lower than the browser-check level.",
		children: (e, t) => {
			var r = sv(), i = R(r);
			X(i), A(), k(r), Q(i, () => n().policy.deny_threshold, (e) => n(n().policy.deny_threshold = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	}), k(ae);
	var se = B(ae, 2), ce = B(R(se), 2), le = R(ce), ue = R(le);
	X(ue), A(2), k(le), s_(B(le, 2), { text: "When a request arrives from a Cloudflare server, use the visitor address Cloudflare reports. Requests that come directly (gray cloud) are handled normally, and the header is ignored from anyone who is not Cloudflare, so it cannot be faked. Safe to leave on." }), k(ce);
	var de = B(ce, 2);
	$(de, {
		label: "Trusted proxies",
		help: "Servers in front of Koha whose word on the visitor's address is trusted: normally only this server itself. Add a load balancer's address here if you have one. One per line.",
		children: (e, t) => {
			n0(e, {
				rows: 2,
				label: "Trusted proxies",
				get value() {
					return n().client_ip.trusted_proxies;
				},
				set value(e) {
					n(n().client_ip.trusted_proxies = e, !0);
				}
			});
		},
		$$slots: { default: !0 }
	});
	var fe = B(de, 2);
	$(fe, {
		label: "Network size, IPv4",
		help: "How many leading bits of an IPv4 address define a visitor's 'network' for per-network limits and for remembering a passed check. 24 means the usual block of 256 neighbouring addresses.",
		children: (e, t) => {
			var r = cv(), i = B(R(r));
			X(i), k(r), Q(i, () => n().client_ip.ipv4_subnet, (e) => n(n().client_ip.ipv4_subnet = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	}), $(B(fe, 2), {
		label: "Network size, IPv6",
		help: "The same for IPv6. 64 is one customer network.",
		children: (e, t) => {
			var r = lv(), i = B(R(r));
			X(i), k(r), Q(i, () => n().client_ip.ipv6_subnet, (e) => n(n().client_ip.ipv6_subnet = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	}), k(se);
	var D = B(se, 2), pe = B(R(D), 2);
	$(pe, {
		label: "Difficulty level",
		help: "The number of leading zero bits the browser must find. Each step up doubles the work: 16 is about 65 thousand tries, 20 is about a million.",
		children: (e, t) => {
			var r = uv();
			X(r), Q(r, () => n().challenge.difficulty, (e) => n(n().challenge.difficulty = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	});
	var O = B(pe, 2);
	$(O, {
		label: "Level under attack",
		help: "The difficulty used while under-attack mode is on.",
		children: (e, t) => {
			var r = uv();
			X(r), Q(r, () => n().challenge.attack_difficulty, (e) => n(n().challenge.attack_difficulty = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	});
	var me = B(O, 2);
	$(me, {
		label: "Pass is tied to",
		help: "A passed check is remembered for the visitor's network, exact address, or neither. Tying it to the network stops a crawler from solving once and sharing the pass across a whole botnet, while phones that hop between nearby addresses keep working.",
		children: (e, t) => {
			var r = dv(), i = R(r);
			i.value = i.__value = "subnet";
			var a = B(i);
			a.value = a.__value = "ip";
			var o = B(a);
			o.value = o.__value = "none", k(r), um(r), dm(r, () => n().challenge.bind, (e) => n(n().challenge.bind = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	});
	var he = B(me, 2);
	$(he, {
		label: "Time allowed to solve",
		help: "How long a check stays valid after the page is shown.",
		children: (e, t) => {
			var r = fv(), i = R(r);
			X(i), A(), k(r), Q(i, () => n().challenge.challenge_ttl_secs, (e) => n(n().challenge.challenge_ttl_secs = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	}), $(B(he, 2), {
		label: "Cookie name",
		help: "The name of the cookie that remembers a passed check. Change it only if it clashes with something else on your site.",
		children: (e, t) => {
			var r = pv();
			X(r), Q(r, () => n().challenge.cookie_name, (e) => n(n().challenge.cookie_name = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	}), k(D);
	var ge = B(D, 2), _e = B(R(ge), 2);
	$(_e, {
		label: "Stay under attack for",
		help: "After a spike ends, under-attack mode stays on this long before switching itself off.",
		children: (e, t) => {
			var r = mv(), i = R(r);
			X(i), A(), k(r), Q(i, () => n().adaptive.hold_secs, (e) => n(n().adaptive.hold_secs = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	});
	var et = B(_e, 2);
	$(et, {
		label: "Live feed size",
		help: "How many recent events the gatekeeper keeps in memory for the Live tab.",
		children: (e, t) => {
			var r = hv(), i = R(r);
			X(i), A(), k(r), Q(i, () => n().events.capacity, (e) => n(n().events.capacity = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	});
	var tt = B(et, 2);
	$(tt, {
		label: "Sample allowed requests",
		help: "Stopped requests are always recorded. Of ordinary allowed requests, one in this many is listed in the Live feed. Counts are always exact.",
		children: (e, t) => {
			var r = gv(), i = B(R(r));
			X(i), k(r), Q(i, () => n().events.allow_sample, (e) => n(n().events.allow_sample = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	}), $(B(tt, 2), {
		label: "Koha answer timeout",
		help: "How long the gatekeeper waits for Koha to answer a request before giving up.",
		children: (e, t) => {
			var r = _v(), i = R(r);
			X(i), A(), k(r), Q(i, () => n().server.upstream_timeout_secs, (e) => n(n().server.upstream_timeout_secs = e, !0)), q(e, r);
		},
		$$slots: { default: !0 }
	}), k(ge);
	var nt = B(ge, 2), rt = R(nt), it = B(R(rt), 2);
	k(rt), A(2), k(nt), G("click", g, function() {
		n().rules.push({
			name: "new-rule-" + (n().rules.length + 1),
			description: "",
			enabled: !1,
			action: "weigh",
			weight: 5
		}), L(r, n().rules.length - 1);
	}), G("click", x, function() {
		n().rate_limits.push({
			name: "limit-" + (n().rate_limits.length + 1),
			requests: 60,
			per_secs: 60,
			burst: 30,
			key: "ip",
			on_exceed: "challenge",
			verified_multiplier: 3
		});
	}), oh(ue, () => n().client_ip.cloudflare, (e) => n(n().client_ip.cloudflare = e, !0)), G("click", it, function(...e) {
		t.reset?.apply(this, e);
	}), q(e, f), en();
}
tf([
	"click",
	"input",
	"change"
]);
// src/Setup.svelte
var ny = /* @__PURE__ */ K("<div class=\"ks-empty\">Checking this server…</div>"), ry = /* @__PURE__ */ K("<div class=\"ks-note error\" style=\"margin-bottom:14px\"> </div>"), iy = /* @__PURE__ */ K("<div class=\"ks-note good\" style=\"margin-bottom:14px\"> </div>"), ay = /* @__PURE__ */ K("<p class=\"bad svelte-1wxc8fs\">This server's processor type is not supported by the bundled gatekeeper.</p>"), oy = /* @__PURE__ */ K("<p class=\"bad svelte-1wxc8fs\"> </p>"), sy = /* @__PURE__ */ K("<p> <code class=\"ks-code\"> </code>.</p>"), cy = /* @__PURE__ */ K("<p>Not installed yet.</p> <button type=\"button\" class=\"ks-btn primary\"> </button>", 1), ly = /* @__PURE__ */ K("<p>Ask a server administrator to paste this into a terminal on the Koha server, once:</p> <div class=\"cmd svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small svelte-1wxc8fs\"> </button> <pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div> <p class=\"ks-sub\">Then choose \"Check again\" above.</p>", 1), uy = /* @__PURE__ */ K("<button type=\"button\" class=\"ks-btn primary\"> </button>"), dy = /* @__PURE__ */ K("<button type=\"button\" class=\"ks-btn\"> </button>"), fy = /* @__PURE__ */ K("<p class=\"ks-note warn\" style=\"margin-top:12px\"> </p>"), py = /* @__PURE__ */ K("<p>A server administrator pastes this to take the gatekeeper out of the path and stop its service. The OPAC goes back to exactly how it was served before.</p> <div class=\"cmd svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small svelte-1wxc8fs\"> </button> <pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div>", 1), my = /* @__PURE__ */ K("<p class=\"ks-sub\">Uninstalling the plugin alone does not change the web server. Use these steps first.</p>"), hy = /* @__PURE__ */ K("<!> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <p class=\"ks-sub\" style=\"margin-bottom:6px\">Sentinel only ever touches this Koha instance. Other instances on the same server are not affected.</p> <ol class=\"steps svelte-1wxc8fs\"><li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\">Install the gatekeeper <!></h3> <!></div></li> <li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\">Connect it to the web server <!></h3> <ul class=\"checks svelte-1wxc8fs\"><li> </li> <li> </li> <li> </li></ul> <!></div></li> <li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\">Watch, then protect</h3> <p>Sentinel starts in \"Watch only\". Look at the Live tab for a day or so, add staff networks under Settings if needed, then switch Protection to \"Protect\".</p></div></li></ol></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Versions and updates</h2></div> <table class=\"ks-table\"><tbody><tr><td>Plugin</td><td> </td></tr><tr><td>Gatekeeper shipped with this plugin</td><td> </td></tr><tr><td>Gatekeeper installed</td><td> </td></tr><tr><td>Gatekeeper running</td><td> </td></tr></tbody></table> <div class=\"ks-inline\" style=\"margin-top:14px\"><!> <!> <!></div> <!> <p class=\"ks-sub\" style=\"margin-top:12px\">Updating the plugin in Koha updates the gatekeeper too, and restarts it by itself. No administrator access is needed for updates.</p></div> <div class=\"ks-card emergency svelte-1wxc8fs\"><div class=\"ks-card-head\"><h2>Locked out? <!></h2> <button type=\"button\" class=\"ks-btn small\"> </button></div> <p>If the OPAC becomes unreachable because of Sentinel, a server administrator can paste the first command to switch protection off at once. The second line takes Sentinel out of the web server completely, if that is ever needed. Switch it back on from Settings when the problem is fixed.</p> <div class=\"cmd svelte-1wxc8fs\"><pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2>Removing Sentinel</h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <!></div>", 1);
function gy(e, t) {
	_t(t, !0);
	let n = ph(t, "version", 3, ""), r = /* @__PURE__ */ I(""), i = /* @__PURE__ */ I(""), a = /* @__PURE__ */ I(""), o = /* @__PURE__ */ I(""), s = /* @__PURE__ */ I(!1), c = /* @__PURE__ */ j(() => t.setup?.status), l = /* @__PURE__ */ j(() => W(c) && W(c).bundled_version && W(c).installed_version && W(c).bundled_version !== W(c).installed_version), u = /* @__PURE__ */ j(() => W(c) && W(c).running && W(c).running_version && W(c).installed_version && W(c).running_version !== W(c).installed_version);
	async function d(e, n, o) {
		L(r, e, !0), L(i, ""), L(a, "");
		try {
			let e = await eg(n);
			L(a, o(e), !0), await new Promise((e) => setTimeout(e, 1500)), await t.reload();
		} catch (e) {
			L(i, e.message, !0);
		} finally {
			L(r, "");
		}
	}
	let f = () => d("deploy", "/setup/deploy", (e) => `Gatekeeper ${e.version} is installed${e.restarted ? " and running" : ""}.`), p = () => d("rollback", "/setup/rollback", (e) => `Went back to gatekeeper ${e.version}.`), m = () => d("restart", "/setup/restart", () => "The gatekeeper was restarted.");
	async function h() {
		L(r, "check"), L(i, ""), await t.reload(), L(r, "");
	}
	async function g(e, t) {
		try {
			await navigator.clipboard.writeText(t), L(o, e, !0), setTimeout(() => L(o, ""), 2500);
		} catch {
			L(i, "Could not copy automatically. Select the text and copy it by hand.");
		}
	}
	var _ = mf(), v = pa(_), y = (e) => {
		q(e, ny());
	}, b = (e) => {
		var d = hy(), _ = pa(d), v = (e) => {
			var t = ry(), n = z(t, !0);
			V(() => J(n, W(i))), q(e, t);
		};
		Y(_, (e) => {
			W(i) && e(v);
		});
		var y = B(_, 2), b = (e) => {
			var t = iy(), n = z(t, !0);
			V(() => J(n, W(a))), q(e, t);
		};
		Y(y, (e) => {
			W(a) && e(b);
		});
		var x = B(y, 2), S = R(x), C = R(S), w = z(C), T = B(C, 2), E = z(T, !0);
		k(S);
		var ee = B(S, 4), te = R(ee);
		let ne;
		var re = R(te), ie = z(re, !0), ae = B(re, 2), oe = R(ae);
		s_(B(R(oe)), { text: "The gatekeeper is the small service that does the actual checking. It ships inside this plugin and is copied into this instance's own folder. No administrator access is needed for this step." }), k(oe);
		var se = B(oe, 2), ce = (e) => {
			q(e, ay());
		}, le = (e) => {
			var t = oy(), n = z(t);
			V(() => J(n, `This plugin package does not contain a gatekeeper for this server (${W(c).arch ?? ""}).`)), q(e, t);
		}, ue = (e) => {
			var t = sy(), n = R(t), r = z(B(n), !0);
			A(), k(t), V(() => {
				J(n, `Version ${W(c).installed_version ?? ""} is installed in `), J(r, W(c).state_dir);
			}), q(e, t);
		}, de = (e) => {
			var t = cy(), n = B(pa(t), 2), i = z(n, !0);
			V(() => {
				n.disabled = W(r) !== "", J(i, W(r) === "deploy" ? "Installing…" : "Install now");
			}), G("click", n, f), q(e, t);
		};
		Y(se, (e) => {
			W(c).arch ? W(c).bundled_version ? W(c).installed_version ? e(ue, 2) : e(de, -1) : e(le, 1) : e(ce);
		}), k(ae), k(te);
		var fe = B(te, 2);
		let D;
		var pe = R(fe), O = z(pe, !0), me = B(pe, 2), he = R(me);
		s_(B(R(he)), { text: "This is the only step that needs a server administrator. It starts the gatekeeper as a service for this instance and tells Apache to send this instance's OPAC visitors through it. It checks Apache's configuration before reloading and undoes itself if the check fails." }), k(he);
		var ge = B(he, 2), _e = R(ge);
		let et;
		var tt = z(_e, !0), nt = B(_e, 2);
		let rt;
		var it = z(nt, !0), at = B(nt, 2);
		let ot;
		var st = z(at, !0);
		k(ge);
		var ct = B(ge, 2), lt = (e) => {
			var n = ly(), r = B(pa(n), 2), i = R(r), a = z(i, !0), s = z(B(i, 2), !0);
			k(r), A(2), V(() => {
				J(a, W(o) === "setup" ? "Copied" : "Copy"), J(s, t.setup.setup_commands);
			}), G("click", i, () => g("setup", t.setup.setup_commands)), q(e, n);
		};
		Y(ct, (e) => {
			W(c).running && W(c).apache_enabled === 1 || e(lt);
		}), k(me), k(fe);
		var ut = B(fe, 2);
		let dt;
		var ft = z(R(ut), !0);
		A(2), k(ut), k(ee), k(x);
		var pt = B(x, 2), mt = B(R(pt), 2), ht = R(mt), gt = R(ht), _t = z(B(R(gt)), !0);
		k(gt);
		var en = B(gt), tn = z(B(R(en)), !0);
		k(en);
		var nn = B(en), rn = z(B(R(nn)), !0);
		k(nn);
		var an = B(nn), on = z(B(R(an)), !0);
		k(an), k(ht), k(mt);
		var j = B(mt, 2), sn = R(j), cn = (e) => {
			var t = uy(), n = z(t, !0);
			V(() => {
				t.disabled = W(r) !== "", J(n, W(r) === "deploy" ? "Updating…" : `Update gatekeeper to ${W(c).bundled_version}`);
			}), G("click", t, f), q(e, t);
		};
		Y(sn, (e) => {
			W(l) && e(cn);
		});
		var ln = B(sn, 2), un = (e) => {
			var t = dy(), n = z(t, !0);
			V(() => {
				t.disabled = W(r) !== "", J(n, W(r) === "restart" ? "Restarting…" : "Restart gatekeeper");
			}), G("click", t, m), q(e, t);
		};
		Y(ln, (e) => {
			W(c).running && e(un);
		});
		var dn = B(ln, 2), fn = (e) => {
			var t = dy(), n = z(t, !0);
			V(() => {
				t.disabled = W(r) !== "", J(n, W(r) === "rollback" ? "Going back…" : `Go back to ${W(c).previous_version}`);
			}), G("click", t, p), q(e, t);
		};
		Y(dn, (e) => {
			W(c).previous_version && e(fn);
		}), k(j);
		var pn = B(j, 2), mn = (e) => {
			var t = fy(), n = z(t);
			V(() => J(n, `Version ${W(c).installed_version ?? ""} is installed but ${W(c).running_version ?? ""} is still running. Choose "Restart gatekeeper".`)), q(e, t);
		};
		Y(pn, (e) => {
			W(u) && e(mn);
		}), A(2), k(pt);
		var M = B(pt, 2), hn = R(M), N = R(hn);
		s_(B(R(N)), { text: "Settings that would lock readers out are refused when you save, so this should never be needed. It is here as a last resort, for example if the OPAC stops answering after a change. The staff interface never goes through Sentinel, so this page always stays reachable." }), k(N);
		var gn = B(N, 2), _n = z(gn, !0);
		k(hn);
		var er = B(hn, 4), P = z(R(er), !0);
		k(er), k(M);
		var tr = B(M, 2), F = R(tr), nr = B(R(F), 2), rr = z(nr, !0);
		k(F);
		var ir = B(F, 2), ar = (e) => {
			var n = py(), r = B(pa(n), 2), i = R(r), a = z(i, !0), s = z(B(i, 2), !0);
			k(r), V(() => {
				J(a, W(o) === "remove" ? "Copied" : "Copy"), J(s, t.setup.removal_commands);
			}), G("click", i, () => g("remove", t.setup.removal_commands)), q(e, n);
		}, or = (e) => {
			q(e, my());
		};
		Y(ir, (e) => {
			W(s) ? e(ar) : e(or, -1);
		}), k(tr), V(() => {
			J(w, `Setup for the "${W(c).instance ?? ""}" catalog`), T.disabled = W(r) !== "", J(E, W(r) === "check" ? "Checking…" : "Check again"), ne = im(te, 1, "svelte-1wxc8fs", null, ne, { done: W(c).installed_version }), J(ie, W(c).installed_version ? "✓" : "1"), D = im(fe, 1, "svelte-1wxc8fs", null, D, { done: W(c).running && W(c).apache_enabled !== 0 }), J(O, W(c).running && W(c).apache_enabled !== 0 ? "✓" : "2"), et = im(_e, 1, "svelte-1wxc8fs", null, et, { ok: W(c).plack_socket }), J(tt, W(c).plack_socket ? "Plack is running for this instance" : "Plack is not running for this instance. Sentinel needs it: koha-plack --enable, then --start."), rt = im(nt, 1, "svelte-1wxc8fs", null, rt, { ok: W(c).running }), J(it, W(c).running ? "The gatekeeper service is running" : "The gatekeeper service is not running"), ot = im(at, 1, "svelte-1wxc8fs", null, ot, {
				ok: W(c).apache_enabled === 1,
				unknown: W(c).apache_enabled == null
			}), J(st, W(c).apache_enabled === 1 ? "Apache sends OPAC visitors through the gatekeeper" : W(c).apache_enabled === 0 ? "Apache is not sending OPAC visitors through the gatekeeper yet" : "Koha is not allowed to read Apache's configuration, so this cannot be confirmed from here"), dt = im(ut, 1, "svelte-1wxc8fs", null, dt, { done: W(c).live?.mode === "enforce" }), J(ft, W(c).live?.mode === "enforce" ? "✓" : "3"), J(_t, t.setup.plugin_version || n()), J(tn, W(c).bundled_version ?? "None for this server"), J(rn, W(c).installed_version ?? "Not installed"), J(on, W(c).running ? W(c).running_version ?? "Unknown" : "Not running"), J(_n, W(o) === "emergency" ? "Copied" : "Copy"), J(P, t.setup.emergency_commands), Z(nr, "aria-expanded", W(s)), J(rr, W(s) ? "Hide" : "Show removal steps");
		}), G("click", T, h), G("click", gn, () => g("emergency", t.setup.emergency_commands)), G("click", nr, () => L(s, !W(s))), q(e, d);
	};
	Y(v, (e) => {
		t.setup ? e(b, -1) : e(y);
	}), q(e, _), en();
}
tf(["click"]);
// src/assets/mascot.svg
var _y = "data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20400%20500'%20role='img'%20aria-labelledby='t'%3e%3ctitle%20id='t'%3eThe%20Koha%20Sentinel,%20a%20sly%20hedgehog%20with%20an%20S%20emblem%20on%20his%20chest%3c/title%3e%3cellipse%20cx='205'%20cy='478'%20rx='92'%20ry='10'%20fill='%2314211f'%20opacity='.12'/%3e%3cpath%20d='M141.4,360.5%20L128.0,402.5%20L125.8,334.0%20L107.1,369.4%20L114.4,301.9%20L91.3,328.7%20L107.7,266.1%20L81.5,282.8%20L106.1,228.6%20L78.4,234.2%20L109.7,191.6%20L82.0,185.7%20L118.3,157.0%20L92.2,140.1%20L131.5,126.9%20L108.4,99.9%20L148.3,103.0%20L129.7,67.4%20L168.0,86.6%20L154.8,44.5%20L189.4,78.7%20L182.4,32.4%20L211.3,79.7%20L210.8,31.8%20L232.5,89.5%20Z'%20fill='%23123a33'/%3e%3cpath%20d='M149.8,343.5%20L136.3,367.2%20L136.1,314.1%20L119.6,330.3%20L127.3,279.0%20L109.0,286.5%20L124.0,241.0%20L105.3,239.2%20L126.5,202.7%20L108.7,191.8%20L134.5,167.0%20L118.9,147.8%20L147.4,136.5%20L135.3,110.5%20L164.4,113.6%20L156.6,82.5%20L184.2,99.8%20L181.2,66.0%20L205.3,96.1%20L207.4,62.2%20L226.1,102.9%20Z'%20fill='%231d6f5c'/%3e%3cpath%20d='M170,268%20C132,258%20104,276%2076,262%20C90,286%2084,300%2066,314%20C104,320%20138,304%20176,292%20Z'%20fill='%23b97514'/%3e%3cpath%20d='M172,262%20C136,246%20112,258%2084,240%20C94,264%2090,280%2072,292%20C110,300%20142,286%20178,284%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M236,300%20C262,304%20282,286%20286,258'%20stroke='%23123a33'%20stroke-width='20'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M222,388%20L228,446'%20stroke='%23123a33'%20stroke-width='20'%20stroke-linecap='round'/%3e%3cpath%20d='M210,452%20C210,438%20228,432%20246,436%20C264,440%20276,452%20274,464%20C254,470%20226,470%20210,464%20Z'%20fill='%23123a33'/%3e%3cpath%20d='M214,440%20C222,432%20240,432%20250,438%20L246,448%20C236,444%20224,444%20214,450%20Z'%20fill='%23b97514'/%3e%3cpath%20d='M186,390%20L180,448'%20stroke='%231d6f5c'%20stroke-width='22'%20stroke-linecap='round'/%3e%3cpath%20d='M160,456%20C160,440%20180,434%20200,438%20C220,442%20234,456%20232,470%20C210,476%20178,476%20160,470%20Z'%20fill='%2314211f'/%3e%3cpath%20d='M164,444%20C174,434%20194,434%20206,440%20L202,452%20C190,448%20176,448%20164,454%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M204,262%20C240,262%20256,296%20252,340%20C250,376%20236,402%20206,404%20C176,406%20160,380%20160,344%20C160,300%20172,262%20204,262%20Z'%20fill='%231d6f5c'/%3e%3cpath%20d='M216,280%20C240,282%20250,308%20246,342%20C244,372%20232,392%20212,394%20C194,394%20186,372%20186,344%20C186,310%20196,280%20216,280%20Z'%20fill='%23f7ecd6'/%3e%3cg%20transform='translate(219,334)%20skewY(-4)'%3e%3cpath%20d='M0,-36%20L24,-27%20C24,2%2015,22%200,31%20C-15,22%20-24,2%20-24,-27%20Z'%20fill='%23e9a23b'%20stroke='%23b97514'%20stroke-width='3.5'%20stroke-linejoin='round'/%3e%3cpath%20d='M10,-15%20C7,-22%20-11,-22%20-11,-12%20C-11,-2%2011,-5%2011,6%20C11,17%20-9,16%20-12,9'%20stroke='%23123a33'%20stroke-width='6.5'%20stroke-linecap='round'%20fill='none'/%3e%3c/g%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%23123a33'%20stroke-width='27'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%231d6f5c'%20stroke-width='21'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%232a8a73'%20stroke-width='5'%20stroke-linecap='round'%20fill='none'%20opacity='.5'%20transform='translate(-6,-2)'/%3e%3ccircle%20cx='162'%20cy='356'%20r='14'%20fill='%23f7ecd6'/%3e%3cpath%20d='M162,254%20C186,276%20236,278%20262,256%20C264,272%20256,286%20242,290%20C218,298%20190,296%20172,288%20C162,282%20158,268%20162,254%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M172,272%20C196,286%20230,286%20252,272'%20stroke='%23b97514'%20stroke-width='3'%20fill='none'%20stroke-linecap='round'%20opacity='.7'/%3e%3cg%20transform='translate(262,92)%20rotate(22)'%3e%3cellipse%20rx='15'%20ry='20'%20fill='%23123a33'/%3e%3c/g%3e%3cpath%20d='M131.8,211.0%20L109.6,225.0%20L121.7,184.8%20L96.0,191.0%20L120.8,156.8%20L94.4,154.6%20L129.1,130.0%20L104.9,119.6%20L145.8,107.2%20L126.2,89.8%20L169.1,90.9%20L156.3,68.3%20L196.5,82.7%20L191.8,57.3%20L225.2,83.7%20L229.1,58.1%20L252.0,93.5%20Z'%20fill='%232a8a73'/%3e%3cg%20transform='translate(160,104)%20rotate(-28)'%3e%3cellipse%20rx='21'%20ry='26'%20fill='%231d6f5c'/%3e%3cellipse%20cx='2'%20cy='4'%20rx='11'%20ry='15'%20fill='%23e7a48f'/%3e%3c/g%3e%3cellipse%20cx='212'%20cy='172'%20rx='90'%20ry='82'%20fill='%231d6f5c'/%3e%3cpath%20d='M214,122%20C236,104%20280,112%20296,150%20C300,162%20302,172%20306,180%20C322,186%20334,196%20332,208%20C330,222%20312,228%20298,232%20C286,252%20262,264%20236,264%20C196,264%20166,236%20164,196%20C162,158%20186,128%20214,122%20Z'%20fill='%23f7ecd6'/%3e%3cpath%20d='M176,226%20C196,256%20258,262%20292,236%20C280,256%20258,266%20236,266%20C208,266%20186,250%20176,226%20Z'%20fill='%23e9d8b8'/%3e%3cellipse%20cx='226'%20cy='170'%20rx='24'%20ry='27'%20fill='%23fff'%20stroke='%2314211f'%20stroke-width='3'/%3e%3ccircle%20cx='236'%20cy='176'%20r='12'%20fill='%2314211f'/%3e%3ccircle%20cx='240'%20cy='171'%20r='3.6'%20fill='%23fff'/%3e%3cellipse%20cx='278'%20cy='168'%20rx='15'%20ry='23'%20fill='%23fff'%20stroke='%2314211f'%20stroke-width='3'/%3e%3ccircle%20cx='284'%20cy='174'%20r='9'%20fill='%2314211f'/%3e%3ccircle%20cx='287'%20cy='170'%20r='2.8'%20fill='%23fff'/%3e%3cpath%20d='M199,168%20C201,138%20251,138%20253,168%20C240,154%20212,154%20199,168%20Z'%20fill='%23f7ecd6'%20stroke='%23f7ecd6'%20stroke-width='5'/%3e%3cpath%20d='M200,168%20C213,154%20240,154%20252,168'%20stroke='%2314211f'%20stroke-width='5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M261,162%20C263,138%20293,136%20295,158%20C286,148%20270,150%20261,162%20Z'%20fill='%23f7ecd6'%20stroke='%23f7ecd6'%20stroke-width='5'/%3e%3cpath%20d='M262,162%20C270,150%20286,148%20294,158'%20stroke='%2314211f'%20stroke-width='4.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M196,148%20C212,138%20236,140%20254,152'%20stroke='%23123a33'%20stroke-width='7.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M264,136%20C276,122%20290,122%20300,132'%20stroke='%23123a33'%20stroke-width='7'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M318,190%20C328,188%20338,196%20336,206%20C334,214%20320,214%20314,206%20C310,200%20312,192%20318,190%20Z'%20fill='%2314211f'/%3e%3cellipse%20cx='324'%20cy='196'%20rx='4'%20ry='2.2'%20fill='%23fff'%20opacity='.6'/%3e%3cpath%20d='M238,238%20C258,246%20284,242%20304,228'%20stroke='%2314211f'%20stroke-width='4.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M236,230%20C232,234%20232,240%20236,246'%20stroke='%2314211f'%20stroke-width='4'%20fill='none'%20stroke-linecap='round'/%3e%3cellipse%20cx='204'%20cy='212'%20rx='12'%20ry='7'%20fill='%23e7a48f'%20opacity='.45'/%3e%3ccircle%20cx='288'%20cy='256'%20r='13'%20fill='%23f7ecd6'/%3e%3cpath%20d='M290,248%20C294,242%20298,238%20304,236'%20stroke='%23f7ecd6'%20stroke-width='8'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M278,262%20C284,268%20294,268%20300,260'%20stroke='%23e9d8b8'%20stroke-width='2.5'%20stroke-linecap='round'%20fill='none'/%3e%3c/svg%3e", e2 = /* @__PURE__ */ K("<button type=\"button\" role=\"tab\"> </button>"), t2 = /* @__PURE__ */ K("<div class=\"ks-note error\"> <button type=\"button\" class=\"ks-btn small\">Try again</button></div>"), n2 = /* @__PURE__ */ K("<div class=\"ks-empty\">Loading settings…</div>"), r2 = /* @__PURE__ */ K("<span class=\"err svelte-1n46o8q\"> </span>"), i2 = /* @__PURE__ */ K("<span class=\"good svelte-1n46o8q\"> </span>"), a2 = /* @__PURE__ */ K("<div><div class=\"msg svelte-1n46o8q\" aria-live=\"polite\"><!></div> <button type=\"button\" class=\"ks-btn\">Discard changes</button> <button type=\"button\" class=\"ks-btn primary\"> </button></div>"), o2 = /* @__PURE__ */ K("<header class=\"top svelte-1n46o8q\"><div class=\"brand svelte-1n46o8q\"><img alt=\"\" width=\"44\" height=\"55\"/> <div><h1 class=\"svelte-1n46o8q\">Koha Sentinel</h1> <p class=\"ks-sub\">Crawler protection for the <strong> </strong> catalog</p></div></div> <span> </span></header> <div class=\"tabs svelte-1n46o8q\" role=\"tablist\" aria-label=\"Koha Sentinel sections\" tabindex=\"-1\"></div> <div role=\"tabpanel\"><!></div> <!>", 1);
tf(["keydown", "click"]);
// src/main.js
var s2 = document.getElementById("koha-sentinel");
s2 && (s2.replaceChildren(), function(e, t) {
	return function(e, t) {
		return _f(e, t);
	}(e, t);
}(function(e, t) {
	_t(t, !0);
	let n = ph(t, "view", 3, "live"), r = ph(t, "version", 3, ""), i = ph(t, "instance", 3, "");
	hh = t.api;
	let a = [
		{
			id: "live",
			label: "Live"
		},
		{
			id: "settings",
			label: "Settings"
		},
		{
			id: "advanced",
			label: "Advanced"
		},
		{
			id: "setup",
			label: "Setup & updates"
		}
	], o = /* @__PURE__ */ I(ra(a.some((e) => e.id === n()) ? n() : "live")), s = /* @__PURE__ */ I(null), c = /* @__PURE__ */ I(null), l = /* @__PURE__ */ I(""), u = /* @__PURE__ */ I(""), d = /* @__PURE__ */ I(!1), f = /* @__PURE__ */ I(""), p = /* @__PURE__ */ I(null), m = /* @__PURE__ */ j(() => W(s) !== null && JSON.stringify(W(s)) !== JSON.stringify(W(c)));
	async function h() {
		try {
			let e = await _h("/settings");
			L(s, e.settings, !0), L(c, structuredClone(e.settings), !0), L(l, "");
		} catch (e) {
			L(l, e.message, !0);
		}
	}
	async function g() {
		try {
			L(p, await _h("/setup"), !0);
		} catch {}
	}
	async function _() {
		L(d, !0), L(u, ""), L(f, "");
		try {
			let e = await tg("/settings", ot(W(c)));
			L(s, e.settings, !0), L(c, structuredClone(e.settings), !0), L(f, e.live ? "Saved. The new settings are already in effect." : "Saved. They take effect when the gatekeeper starts.", !0), setTimeout(() => L(f, ""), 6e3), g();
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
			let e = await _h("/settings/defaults"), t = W(c)?.server?.mode;
			L(c, structuredClone(e.settings), !0), t && (W(c).server.mode = t), L(u, "");
		} catch (e) {
			L(u, e.message, !0);
		}
	}
	mh(() => {
		h(), g();
	});
	let b = /* @__PURE__ */ j(() => {
		let e = W(p)?.status;
		if (!e) return {
			tone: "idle",
			text: "Checking…"
		};
		if (!e.installed_version) return {
			tone: "stop",
			text: "Not installed"
		};
		if (!e.running) return {
			tone: "stop",
			text: "Not running"
		};
		if (e.apache_enabled === 0) return {
			tone: "check",
			text: "Running, not yet in front of the OPAC"
		};
		let t = e.live?.mode;
		return t === "enforce" ? {
			tone: "ok",
			text: "Protecting"
		} : t === "monitor" ? {
			tone: "check",
			text: "Watching only"
		} : {
			tone: "idle",
			text: "Switched off"
		};
	});
	var x = o2(), S = pa(x), C = R(S), w = R(C), T = B(w, 2), E = B(R(T), 2), ee = z(B(R(E)), !0);
	A(), k(E), k(T), k(C);
	var te = B(C, 2), ne = z(te, !0);
	k(S);
	var re = B(S, 2);
	hp(re, 21, () => a, (e) => e.id, (e, t) => {
		var n = e2();
		let r;
		var i = z(n, !0);
		V(() => {
			Z(n, "id", `ks-tab-${W(t).id ?? ""}`), Z(n, "aria-selected", W(o) === W(t).id), Z(n, "tabindex", W(o) === W(t).id ? 0 : -1), r = im(n, 1, "svelte-1n46o8q", null, r, { active: W(o) === W(t).id }), J(i, W(t).label);
		}), G("click", n, () => L(o, W(t).id, !0)), q(e, n);
	}), k(re);
	var ie = B(re, 2), ae = R(ie), oe = (e) => {
		g1(e, {
			get setup() {
				return W(p);
			},
			goSetup: () => L(o, "setup")
		});
	}, se = (e) => {
		gy(e, {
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
		var t = t2(), n = R(t), r = B(n);
		k(t), V(() => J(n, `${W(l) ?? ""} `)), G("click", r, h), q(e, t);
	}, le = (e) => {
		q(e, n2());
	}, ue = (e) => {
		p0(e, {
			get draft() {
				return W(c);
			},
			set draft(e) {
				L(c, e, !0);
			}
		});
	}, de = (e) => {
		ty(e, {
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
		W(o) === "live" ? e(oe) : W(o) === "setup" ? e(se, 1) : W(l) ? e(ce, 2) : W(c) ? W(o) === "settings" ? e(ue, 4) : e(de, -1) : e(le, 3);
	}), k(ie);
	var fe = B(ie, 2), D = (e) => {
		var t = a2();
		let n;
		var r = R(t), i = R(r), a = (e) => {
			var t = r2(), n = z(t);
			V(() => J(n, `Not saved: ${W(u) ?? ""}`)), q(e, t);
		}, o = (e) => {
			var t = i2(), n = z(t, !0);
			V(() => J(n, W(f))), q(e, t);
		}, s = (e) => {
			q(e, pf("You have changes that are not saved yet."));
		}, c = (e) => {
			q(e, pf("All changes are saved."));
		};
		Y(i, (e) => {
			W(u) ? e(a) : W(f) ? e(o, 1) : W(m) ? e(s, 2) : e(c, -1);
		}), k(r);
		var l = B(r, 2), p = B(l, 2), h = z(p, !0);
		k(t), V(() => {
			n = im(t, 1, "savebar svelte-1n46o8q", null, n, { dirty: W(m) }), l.disabled = !W(m) || W(d), p.disabled = !W(m) || W(d), J(h, W(d) ? "Saving…" : "Save changes");
		}), G("click", l, v), G("click", p, _), q(e, t);
	};
	Y(fe, (e) => {
		(W(o) === "settings" || W(o) === "advanced") && W(c) && e(D);
	}), V(() => {
		Z(w, "src", _y), J(ee, i() || "this"), im(te, 1, `ks-badge ${W(b).tone ?? ""}`, "svelte-1n46o8q"), J(ne, W(b).text), Z(ie, "aria-labelledby", `ks-tab-${W(o) ?? ""}`);
	}), G("keydown", re, function(e) {
		let t = a.findIndex((e) => e.id === W(o));
		if (e.key === "ArrowRight") L(o, a[(t + 1) % a.length].id, !0);
		else if (e.key === "ArrowLeft") L(o, a[(t + a.length - 1) % a.length].id, !0);
		else return;
		document.getElementById("ks-tab-" + W(o))?.focus();
	}), q(e, x), en();
}, {
	target: s2,
	props: {
		view: s2.dataset.view || "live",
		api: s2.dataset.api || "/api/v1/contrib/sentinel",
		version: s2.dataset.version || "",
		instance: s2.dataset.instance || ""
	}
}));
