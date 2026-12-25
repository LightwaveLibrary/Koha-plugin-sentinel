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
	return fe(/* @__PURE__ */ ha(A));
}
function j(e) {
	if (k) {
		if (/* @__PURE__ */ ha(A) !== null) throw le(), ce;
		A = e;
	}
}
function me(e = 1) {
	if (k) {
		for (var t = e, n = A; t--;) n = /* @__PURE__ */ ha(n);
		A = n;
	}
}
function he(e = !0) {
	for (var t = 0, n = A;;) {
		if (ao(n) === 8) {
			var r = po(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ ha(n);
		e && fo(n), n = i;
	}
}
function ge(e) {
	if (!e || ao(e) !== 8) throw le(), ce;
	return po(e) ?? "";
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
	if (st.length === 0 && !or) {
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
		r: ol,
		l: null
	};
}
function _t(e) {
	var t = mt, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) us(r);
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
	return ol !== null && (ol.f |= x), {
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
		parent: ol,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function M(e) {
	let t = /* @__PURE__ */ an(e);
	return ll(t), t;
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
		for (var n = 0; n < t.length; n += 1) rc(t[n]);
	}
}
function cn(e) {
	var t = ol, n = e.parent;
	if (!gc && n !== null && e.v !== O && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), pt(e), e.v;
	sl(n);
	try {
		return sn(e), hu(e);
	} finally {
		sl(t);
	}
}
function ln(e) {
	var t = e;
	if (fu(t)) {
		var n = ir?.records, r = n?.get(t), i = r === void 0 ? null : uu(t);
		if (r !== void 0 && su(r.deps, r.dv, i)) {
			if (du(i)) return;
			n.delete(t), rd(t, r);
		} else cn(t);
	}
}
function un(e) {
	return e;
}
function dn(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && ld(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var fn = null, pn = null, mn = null, hn = null, gn = null;
function _n(e) {
	gn = e;
}
function er(e) {
	var t = gn = {
		reverted_values: new Map(gn?.reverted_values),
		derived_cache: /* @__PURE__ */ new Map(),
		parent: gn
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function tr(e) {
	for (var t = gn; t !== null; t = t.parent) t.reverted_values.delete(e), t.derived_cache.clear();
}
var nr = null, rr = null, ir = null, ar = null, or = !1, sr = null, cr = null, lr = 0, ur = null, dr = 0, fr = 1, pr = null, mr = 0, hr = [], gr = [], _r = class e {
	id = fr++;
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
		if (mn = hn = this, this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (gn?.derived_cache.clear(), this.started = !0, pr = this.id, this.#a.size > 0) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = sr = [], r = [], i = cr = [];
		for (mr + 1; this.#o.length > 0;) {
			lr++ > 1e3 && (this.#C(), ti());
			var a = ++mr, o = this.#d(a);
			hr.push(o), gr.push(a);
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
				for (let e of o) di(e, 0);
				throw t || this.discard(), e;
			} finally {
				hr.pop(), gr.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (mn = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 1024 || c.schedule(e, h);
		}
		if (cr = sr = null, this.merge_requests.size > 0) {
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
		var m = ni, g = ri;
		try {
			ni = !0, si(n, si(r));
		} finally {
			ni = m, ri = g;
		}
		this.#i?.resolve();
		var _ = mn;
		if (this.#n.size === 0 && (this.#o.length === 0 || _ !== null) && this.#C(), _ !== null && gn !== null) for (let [e, t] of gn.reverted_values) _.previous.get(e)?.wv !== t.wv && gn.reverted_values.delete(e);
		return _;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : fu(i) && ld(i);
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
		var a = this.previous.get(e), o = ci(this, e);
		a === void 0 && ((a = o?.previous.get(e)) !== void 0 || e.v === O && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & T) !== 0,
			assigned: (e.f & E) !== 0
		}), a !== void 0 && this.previous.set(e, a)), gc ? tr(e) : a !== void 0 && (gn?.reverted_values.set(e, a), gn?.derived_cache.clear());
		var s = {
			v: t,
			wv: n ? e.wv : au(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & w) !== 0
		};
		this.current.set(e, s), ni && (ri ??= /* @__PURE__ */ new Set()).add(e), nr?.set(e, s), n && ru(), rr?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && li(e, s), n || (ur = null, dr = 0, this.mark(e, m, i), ur = null, ds && fi.size > 0 && pi === 0 && ta());
	}
	deactivate() {
		mn = hn = nr = rr = ir = null;
	}
	flush() {
		var e = er(this.previous);
		try {
			this.#f();
		} finally {
			lr = 0, cr = sr = ar = null, gn = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, ai?.size ? ai : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, ai?.size ? ai : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (md(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = er();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					gn = t.parent;
				}
			}
		}), e.clear());
	}
	settled() {
		return (this.#i ??= f()).promise;
	}
	static ensure() {
		if (mn === null) {
			let t = mn = new e();
			hn === null && !or && lt(() => {
				t.started || t.flush();
			});
		}
		return mn;
	}
	activate() {
		mn = this, ir = this, pr !== this.id && (pr = null), nr = rr = null;
	}
	with_view(e) {
		return ir === this ? e() : ui(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) {
			var i = tn(), a = r.length;
			if ((dr += a) > 1e5 && ur === null && (ur = /* @__PURE__ */ new Set()), ur !== null) {
				if (ur.has(e)) return;
				ur.add(e);
			}
			for (var o = 0; o < a; o++) {
				var s = r[o], c = s.f;
				if (i || s !== ol) {
					var l = (c & m) === 0;
					if (ds && c & 131072) this.is_fork || (l && ft(s, t), fi.add(s));
					else if (c & 2) {
						l && ft(s, t);
						var u = s;
						rr?.delete(u), this.mark(u, h, n);
					} else if (l) {
						var d = s;
						c & 16 && ii !== null && (ft(d, t), ii.add(d)), n === null ? this.schedule(d, t) : (ft(d, t), n.push(d));
					}
				}
			}
		}
	}
	schedule(e, t) {
		ar = e, hn === this || !this.started && !this.is_fork && e === nl || !this.started && !this.is_fork && this.prev === null && this.next === null && ir === null ? this.#x(e, t) : (e.f & 2097152 || (t = h), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || ft(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && rd(n, r), ad(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? fn = t : e.next = t, t === null ? pn = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function ei(e) {
	var t = or, n = ir === mn ? null : ir;
	or = !0;
	try {
		var r;
		for (e && (ei(), r = e());;) {
			if (ut(), mn === null) return r;
			mn.flush();
		}
	} finally {
		or = t, ir = n;
	}
}
function ti() {
	try {
		tt();
	} catch (e) {
		as(e, ar);
	}
}
var ni = !1, ri = null, ii = null, ai = null;
function oi(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function si(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !mn?.is_skipped(i) && !oi(i) && fu(i)) {
			ii = /* @__PURE__ */ new Set();
			var a = ml;
			if (ld(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && ac(i), ii?.size > 0) {
				var o = gn;
				t !== null && er(t);
				var s = ai;
				ai = new Map(t);
				try {
					for (let e of ii) {
						if (e.f & 24576 || mn?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) ii.has(n) && (ii.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || mn?.is_skipped(n) || ld(n);
						}
					}
				} finally {
					ai = s, ii?.clear(), gn = o;
				}
			}
			if (ml !== a && mn !== null && ri !== null) for (let e of ri) {
				var c = mn.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		ri?.clear();
	}
	return ii = null, t;
}
function ci(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function li(e, t) {
	ru(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | T : e.f & ~T, e.f & 2 && (e.f |= E, pt(e));
}
function ui(e) {
	var t = nr, n = rr, r = ir;
	nr = rr = ir = null;
	try {
		return e();
	} finally {
		nr = t, rr = n, ir = r;
	}
}
function di(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		ft(e, p);
		for (var n = e.first; n !== null;) di(n, t), n = n.next;
	}
}
// node_modules/svelte/src/internal/client/reactivity/sources.js
var fi = /* @__PURE__ */ new Set(), pi = 0;
function mi(e, t) {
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
function N(e, t) {
	let n = mi(e, t);
	return ll(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function hi(e, t = !1, n = !0) {
	let r = mi(e);
	return t || (r.equals = et), r;
}
function gi(e) {
	nl !== null && (!il || nl.f & 131072) && tn() && nl.f & 4325394 && (cl === null || !cl.has(e)) && function() {
		throw Error("https://svelte.dev/e/state_unsafe_mutation");
	}();
}
function P(e, t, n = !1) {
	return gi(e), _i(e, t, n);
}
function _i(e, t, n = !1) {
	return ea(e, n ? oa(t) : t, cr);
}
function ea(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = nr?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = _r.ensure();
		(e.f & 67110914) == 2050 && cn(e), a.capture(e, t, r, !1, n), tn() && ol !== null && ol.f & 1024 && !(ol.f & 96) && (pl === null ? function(e) {
			pl = e;
		}([e]) : pl.push(e));
	} else gc && tr(e);
	return t;
}
function ta() {
	ui(na);
}
function na() {
	for (let e of fi) {
		e.f & 1024 && ft(e, h);
		let t;
		try {
			t = fu(e);
		} catch {
			t = !0;
		}
		t && ld(e);
	}
	fi.clear();
}
function ra(e) {
	_i(e, e.v + 1);
}
function ia(e) {
	return (nr?.get(e) ?? e).v;
}
function aa(e) {
	return ((gc && e.wv <= _c ? gn?.reverted_values.get(e) : void 0) ?? nr?.get(e) ?? e).v;
}
function oa(t) {
	if (typeof t != "object" || !t || D in t || ee in t) return t;
	let n = l(t);
	if (n !== s && n !== c) return t;
	var r = /* @__PURE__ */ new Map(), i = e(t), o = /* @__PURE__ */ N(0), u = null, d = gl, f = (e) => {
		if (gl === d) return e();
		var t = nl, n = gl;
		al(null), _l(d);
		var r = e();
		return al(t), _l(n), r;
	};
	i && r.set("length", /* @__PURE__ */ N(t.length, u));
	var p = (e, t) => f(() => {
		var e = t?.writable ? t.value : O, n = /* @__PURE__ */ N(e, u);
		try {
			n.v = oa(e);
		} catch {}
		return n;
	});
	return new Proxy(t, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || function() {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), gi(o);
			var i = r.get(t);
			return i === void 0 ? f(() => {
				var e = /* @__PURE__ */ N(n.value, u);
				return r.set(t, e), e;
			}) : _i(i, n.value, !0), !0;
		},
		deleteProperty(e, t) {
			gi(o);
			var n = r.get(t);
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && (_i(n, O), ra(o)), !0;
		},
		get(e, n, i) {
			if (n === D) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => /* @__PURE__ */ N(oa(s ? e[n] : O), u)), r.set(n, o)), o !== void 0) {
				var c = B(o);
				return c === O ? void 0 : c;
			}
			return Reflect.get(e, n, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var n = Reflect.getOwnPropertyDescriptor(e, t), i = r.get(t);
			if (i !== void 0) {
				var a = B(i);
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
			return n !== void 0 || (ol !== null || nl !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => /* @__PURE__ */ N(i ? oa(e[t]) : O, u)), r.set(t, n)), B(n) !== O) : i;
		},
		set(e, t, n, s) {
			gi(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < ia(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && _i(d, O);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), _i(c, oa(n)), r.set(t, c));
			else {
				l = ia(c) !== O;
				var h = f(() => oa(n));
				_i(c, h);
			}
			if (m?.set && m.set.call(s, n), !l) {
				if (i && typeof t == "string") {
					var g = r.get("length"), _ = Number(t);
					Number.isInteger(_) && _ >= ia(g) && _i(g, _ + 1);
				}
				ra(o);
			}
			return !0;
		},
		ownKeys(e) {
			B(o);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = r.get(e);
				return t === void 0 || aa(t) !== O;
			});
			for (var [n, i] of r) aa(i) !== O && !(n in e) && t.push(n);
			return t;
		},
		setPrototypeOf() {
			throw Error("https://svelte.dev/e/state_prototype_fixed");
		}
	});
}
function sa(e) {
	try {
		if (typeof e == "object" && e && D in e) return e[D];
	} catch {}
	return e;
}
function ca(e, t) {
	return Object.is(sa(e), sa(t));
}
// node_modules/svelte/src/internal/client/dom/operations.js
var la, ua = nt, da = nt;
function fa() {
	return document.createTextNode("");
}
function pa() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function ma(e) {
	return ua.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function ha(e) {
	return da.call(e);
}
function F(e, t) {
	if (!k) return /* @__PURE__ */ ma(e);
	var n = /* @__PURE__ */ ma(A);
	if (n === null) n = lo(A, fa());
	else if (t && ao(n) !== 3) {
		var r = fa();
		return uo(n, r), fe(r), r;
	}
	return t && io(n), fe(n), n;
}
function I(e, t = !1) {
	if (!k) {
		var n = /* @__PURE__ */ ma(e);
		return n instanceof Comment && po(n) === "" ? /* @__PURE__ */ ha(n) : n;
	}
	if (t) {
		if (ao(A) !== 3) {
			var r = fa();
			return A && uo(A, r), fe(r), r;
		}
		io(A);
	}
	return A;
}
function L(e, t = !1) {
	if (!k) return /* @__PURE__ */ ma(e);
	var n = F(e, t);
	return j(e), n;
}
function R(e, t = 1, n = !1) {
	let r = k ? A : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ ha(r);
	if (!k) return r;
	if (n) {
		if (ao(r) !== 3) {
			var a = fa();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : uo(r, a), fe(a), a;
		}
		io(r);
	}
	return fe(r), r;
}
function ga(e) {
	e.textContent = "";
}
function _a() {
	return ai !== null && (ol.f & v) !== 0;
}
function eo(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function to() {
	return document.createDocumentFragment();
}
function no(e = "") {
	return document.createComment(e);
}
function ro(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function io(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && ao(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function ao(e) {
	if (e != null) return e.nodeType;
}
function oo(e) {
	return e.nodeName;
}
function so(e) {
	return e.lastChild;
}
function co(e) {
	return e.parentNode;
}
function lo(e, t) {
	return e.appendChild(t);
}
function uo(e, t) {
	e.before(t);
}
function fo(e) {
	e.remove();
}
function po(e) {
	return e.nodeValue;
}
function mo(e, t) {
	return e.getAttribute(t);
}
function ho(e, t) {
	e.removeAttribute(t);
}
function go(e, t) {
	return e.hasAttribute(t);
}
function _o(e, t) {
	return document.importNode(e, t);
}
function es(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function ts(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function ns(e, t) {
	e.style.removeProperty(t);
}
function rs(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/svelte/src/internal/client/error-handling.js
function is(e) {
	var t = ol;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	as(e, t);
}
function as(e, t) {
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
function os(e) {
	ol === null && (nl === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}(e), function() {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), gc && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}(e);
}
function ss(e, t) {
	var n = ol;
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
	if (e & 4) sr === null ? _r.ensure().schedule(r, m) : sr.push(r);
	else if (t !== null) {
		try {
			ld(r);
		} catch (e) {
			throw rc(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= b));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), nl !== null && nl.f & 2 && !(e & 64))) {
		var a = nl;
		(a.effects ??= []).push(i);
	}
	return r;
}
function cs(e) {
	let t = ss(8, null);
	return ft(t, p), t.teardown = e, t;
}
function ls(e) {
	os("$effect");
	var t = ol.f;
	if (!nl && t & 32 && mt !== null && !mt.i) {
		var n = mt;
		(n.e ??= []).push(e);
	} else return us(e);
}
function us(e) {
	return ss(4, e);
}
var ds = !1;
function fs(e) {
	_r.ensure();
	let t = ss(64 | x, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? oc(t, () => {
			rc(t), n(void 0);
		}) : (rc(t), n(void 0));
	});
}
function ps(e) {
	return ss(4, e);
}
function ms(e, t = 0) {
	return ss(8 | t, e);
}
function z(e, t = [], n = [], r = []) {
	(function(e, t, n, r) {
		r(t.map(tn() ? an : on));
	})(r, t, n, (t) => {
		ss(8, () => {
			e(...t.map(B));
		});
	});
}
function hs(e, t = 0) {
	return ss(16 | t, e);
}
function gs(e) {
	return ss(32 | x, e);
}
function _s(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = gc, r = _c, i = gn, a = nl;
		el(!0), al(null);
		try {
			t.call(null);
		} catch (t) {
			as(t, e.parent);
		} finally {
			el(n, r), _n(i), al(a);
		}
	}
}
function ec(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && ac(r), nc(r)) : rc(r, t), r = i;
	}
}
function tc(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (ac(t), nc(t)) : t.f & 32 || rc(t), t = n;
	}
}
function nc(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = gr.length - 1; t >= 0; t--) e.wv >= gr[t] && hr[t].push(e);
	}(e);
}
function rc(e, t = !0) {
	var n = !1;
	try {
		(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (ic(e.nodes.start, e.nodes.end), n = !0), e.f |= y, ec(e, t && !n), cd(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		_s(e);
	} finally {}
	e.f ^= y, e.f |= _;
	var i = e.parent;
	i !== null && i.first !== null && ac(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function ic(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ ha(e);
		fo(e), e = n;
	}
}
function ac(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function oc(e, t, n = !0) {
	var r = [];
	e.f |= 256, sc(e, r, !0);
	var i = () => {
		n && rc(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = gn, s = () => {
			if (!--a) {
				var e = gn;
				try {
					o && (o.derived_cache.clear(), _n(o)), i();
				} finally {
					o && _n(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function sc(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= g;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 33554496)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				sc(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function cc(e) {
	if (e.f & 8448) {
		var t = (e.f & S) === 0;
		t && (e.f &= -257), lc(e, !0, t);
	}
}
function lc(e, t, n) {
	e.f &= ~g, e.f & 1024 || _r.ensure().schedule(e, h);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 33554752 || lc(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function uc(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ ha(n);
			lo(t, n), n = i;
		}
	} finally {}
}
// node_modules/svelte/src/internal/client/legacy.js
var dc = null, fc = !1;
function pc() {
	fc || (fc = !0, es(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[oe]?.();
		});
	}, { capture: !0 }));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function mc(e) {
	var t = nl, n = ol;
	al(null), sl(null);
	try {
		return e();
	} finally {
		al(t), sl(n);
	}
}
function hc(e, t, n, r = n) {
	e.addEventListener(t, () => mc(n));
	let i = e[oe];
	e[oe] = i ? () => {
		i(), r(!0);
	} : () => r(!0), pc();
}
// node_modules/svelte/src/internal/client/runtime.js
var gc = !1, _c = 0;
function el(e, t = ml) {
	gc = e, _c = t;
}
var tl = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, nl = null, rl = null, il = !1;
function al(e) {
	nl = e;
}
var ol = null;
function sl(e) {
	ol = e;
}
var cl = null;
function ll(e) {
	nl !== null && (nl.f & 2097152 || nl.f & 2) && (cl ??= /* @__PURE__ */ new Set()).add(e);
}
var ul = null, dl = 0, fl = null, pl = null, ml = 1, hl = 0, gl = hl;
function _l(e) {
	gl = e;
}
var eu = 0, tu = null, nu = 0;
function ru() {
	eu !== 0 && (tu?.clear(), nu++);
}
function iu() {
	eu = 0, tu = null;
}
function au(e = !1) {
	return e || ru(), ++ml;
}
function ou(e) {
	return nr === null ? (ln(e), e.wv) : e.f & 2 ? un(e).wv : (nr.get(e) ?? e).wv;
}
function su(e, t, n = null) {
	if (e !== null) {
		eu !== 0 && nr !== null && (eu += t.length) > 1e5 && (tu ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = ou(e[r]);
			if (du(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function cu(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (du(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (nr === null ? ln(a) : o = un(a), du(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (cu(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (ou(a) > t) return !0;
	}
	return !1;
}
function lu(e) {
	return !!(e.f & 4194320) && ir?.get_record(e) || e;
}
function uu(e) {
	var t = e.f & 2 ? e.parent : e;
	return du(t) ? null : t;
}
function du(e) {
	return e !== null && !!(e.f & 16384);
}
function fu(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = uu(e);
	if (t & 67108864) {
		if (cu(e.deps, e.wv, n)) return !0;
	} else {
		var r = lu(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (nr === null) {
			var o = eu !== 0, s = nu;
			if (o && (eu += a.length) > 1e5 && (tu ??= /* @__PURE__ */ new Map(), !(t & 512) && tu.get(e) === null)) return !1;
			if (!su(i, a, n)) return !0;
			o && (t & 514) == 2 && s === nu && !du(n) && tu?.set(e, null);
		} else if (!su(i, a, n)) return !0;
	}
	return du(n) || t & 512 && ft(e, p), !1;
}
function pu(e, t, n) {
	var r = e.reactions;
	if (r !== null && !(cl !== null && cl.has(e))) for (var i = n === void 0 ? m : h, a = 0; a < r.length; a++) {
		var o = r[a];
		if (o.f & 2) {
			var s = o;
			if ((n ??= /* @__PURE__ */ new Set()).has(s)) continue;
			n.add(s), pu(s, t, n);
		} else t === o && _r.ensure().schedule(t, i);
	}
}
var mu = null;
function hu(e) {
	var t = ul, n = dl, r = fl, i = pl, a = nl, o = rl, s = cl, c = mt, l = il, u = gl, d = e.f;
	ul = null, dl = 0, pl = fl = null, nl = d & 96 ? null : e, cl = null, rl = e, ht(e.ctx), il = !1, gl = ++hl;
	var f = mu;
	mu = null;
	try {
		e.f |= C;
		var p = (0, e.fn)();
		if (e.f |= v, gu(e, d, p, !1), tn() && pl !== null && !il && (ul !== null || dl > 0) && !(e.f & 6146)) for (var m = 0; m < pl.length; m++) pu(pl[m], e);
		return a !== null && a !== e && pl !== null && (i === null ? i = pl : i.push(...pl)), p;
	} catch (t) {
		var h = t;
		try {
			h = is(t);
		} finally {
			gu(e, d, h, h === t);
		}
		return h;
	} finally {
		if (mu?.signal, o !== null && o !== e) {
			if (hl++, o.deps !== null) for (let e = 0; e < n; e += 1) o.deps[e].rv = hl;
			if (t !== null) for (let e of t) e.rv = hl;
		}
		e.f ^= C, ul = t, dl = n, fl = r, pl = i, nl = a, rl = o, cl = s, ht(c), il = l, gl = u, mu = f;
	}
}
function gu(e, t, n, r) {
	var i = e.deps, a = dl + (ul === null ? 0 : ul.length), o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && gc) {
			for (var s = 0, c = 0; c < a; c++) {
				var l = c < dl ? i[c] : ul[c - dl];
				s = Math.max(s, pd(l));
			}
			tl = {
				v: n,
				wv: s,
				e: r,
				assigned: (t & E) !== 0
			};
		} else if (t & 2 && nr === null && fn !== null && fn.next !== null && td(e, t), ul === null && nr === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var u = 0; u < a; u++) o[u] = i[u].wv;
			o.length !== a && (o.length = a), t & 2 && _u(e, n, r);
		} else ed(e, t, a, n, r);
	}
}
function _u(e, t, n) {
	var r = e.f & ~E;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = au(!0), r = n ? r | T : r & ~T), e.f = r, pt(e);
}
function ed(e, t, r, i, a) {
	var o = !(t & 4194304) && (t & 32784) != 32784 ? !1 : ir !== null && ir === mn;
	if (nr !== null && t & 2) {
		var s = nr.get(e);
		s !== void 0 && s.wv !== e.wv && (o = !0);
	}
	var c = e.deps, l = c;
	(ul !== null || dl !== c?.length) && (l = dl === 0 ? ul : c.slice(0, dl).concat(ul ?? []));
	for (var u = !o && nr === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
		var f = l[d];
		u[d] = nd(f), nr !== null && t & 2 && (u[d] !== f.wv || (f.f & 1026) == 2) && (o = !0);
	}
	u.length !== r && (u.length = r), !o && nr !== null && t & 2 && td(e, t);
	var p = o || id(e), m = nl !== null && !il && !!(e.f & 512), h = e.edges;
	if (o && h !== null) {
		if (ul !== null) {
			e.edges = h = h.slice();
			for (f of ul) n.call(h, f) || (h.push(f), m && (f.reactions ??= []).push(e));
		}
	} else if (!p && h === c) {
		if (h !== null) for (d = dl; d < h.length; d++) sd(e, h[d]);
		if (m && ul !== null) for (f of ul) (f.reactions ??= []).push(e);
		e.edges = l;
	} else {
		var g = new Set(l);
		if (p) for (var _ = fn; _ !== null; _ = _.next) for (f of _.records?.get(e)?.deps ?? []) g.add(f);
		var v = p ? Array.from(g) : l;
		for (f of h ?? []) g.delete(f) || sd(e, f);
		if (m) for (f of g) (f.reactions ??= []).push(e);
		e.edges = v;
	}
	if (o) {
		var y = ir;
		(y.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: l,
			dv: u,
			v: i,
			e: a,
			wv: function(e, t, n, r) {
				return e.wv;
			}(e, y, i, a),
			ac: mu
		} : {
			deps: l,
			dv: u,
			ac: mu
		});
	} else e.deps = l, e.dv = u, t & 2 && (_u(e, i, a), ir?.records?.delete(e));
}
function td(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = fn; i !== null; i = i.next) i !== ir && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & T) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function nd(e) {
	if (nr === null) return e.wv;
	if (e.f & 2) {
		var t = rr.get(e);
		return t === void 0 ? fl?.get(e) ?? -1 : t.wv;
	}
	return (nr.get(e) ?? e).wv;
}
function rd(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | T : n.f & ~T) & ~E, pt(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function id(e) {
	for (var t = fn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function ad(e) {
	var t = e.edges, r = e.deps;
	if (!(t === r || id(e))) {
		for (var i of t) r !== null && n.call(r, i) || sd(e, i);
		e.edges = r;
	}
}
function od(e, t) {
	var r = e.reactions ??= [];
	n.call(r, t) || r.push(t);
}
function sd(e, r) {
	let i = r.reactions;
	if (i !== null) {
		var a = t.call(i, e);
		if (a !== -1) {
			var o = i.length - 1;
			o === 0 ? i = r.reactions = null : (i[a] = i[o], i.pop());
		}
	}
	if (i === null && r.f & 2 && (ul === null || !n.call(ul, r))) {
		var s = r;
		s.f & 512 && (s.f ^= 512, rr?.delete(s)), s.v !== O && pt(s), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), cd(t), ec(t));
		}(s), cd(s);
	}
}
function cd(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) sd(e, t[n]);
}
function ld(e) {
	var t = e.f;
	if (!(t & 16384)) {
		ft(e, p);
		var n = ol;
		ol = e;
		try {
			if (t & 16777232 ? tc(e) : ec(e), _s(e), e.f & 16384) return;
			var r = hu(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = ml);
		} finally {
			ol = n;
		}
	}
}
async function ud() {
	await Promise.resolve(), function(e) {
		return ei(e);
	}();
}
function B(e) {
	var t = e.f, r = !!(t & 2), i = !1;
	dc?.add(e);
	var a = null;
	if (nl !== null && !il && !(ol !== null && ol.f & 16384) && (cl === null || !cl.has(e))) {
		i = r && !(e.f & 512) && !!(nl.f & 512);
		var o = nl.deps;
		if (nl.f & 2097152) e.rv < hl && (e.rv = hl, ul === null && o !== null && o[dl] === e ? dl++ : ul === null ? ul = [e] : ul.push(e));
		else {
			a = nl;
			var s = nl.edges;
			s !== null && n.call(s, e) || (nl.edges = s === null ? [e] : [...s, e]), od(e, nl);
		}
	}
	if (gc) {
		var c = fd(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (r) {
		var u = e, d = (u.f & v) === 0;
		if (i && (u.f |= 512), !(t & 512) && !d && eu === 0) {
			eu = 1;
			try {
				nr === null ? ln(u) : l = un(u);
			} finally {
				iu();
			}
		} else nr === null ? ln(u) : l = un(u);
		if (l !== void 0 && !(u.f & 512) && nl !== null && !il && nl.f & 2097152) {
			var f = (fl ??= /* @__PURE__ */ new Map()).get(u);
			fl.set(u, f === void 0 || f === l.wv ? l.wv : -1);
		}
		i && !d && (dn(u), dd(u));
	} else nr !== null && (l = nr.get(e));
	if (a !== null && function(e, t, r) {
		var i = lu(e), a = i.deps;
		i.dv === null || a !== null && n.call(a, t) || (i.deps = a === null ? [t] : [...a, t], i.dv.push(r));
	}(a, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function dd(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) od(t, e), t.f & 2 && !(t.f & 512) && (dn(t), dd(t));
}
function fd(e) {
	var t = e.wv > _c ? void 0 : gn?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (gn ?? er()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? nr?.get(n), o = a === void 0 ? (n.f & E) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & T) !== 0,
		assigned: (n.f & E) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = pd(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (cn(n), i = tl, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function pd(e) {
	return (fd(e) ?? nr?.get(e) ?? e).wv;
}
function md(e) {
	var t = il;
	try {
		return il = !0, e();
	} finally {
		il = t;
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var hd = ["touchstart", "touchmove"];
function gd(e) {
	return hd.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var _d = Symbol("events"), ef = Symbol("propagation stopped at"), tf = /* @__PURE__ */ new Set(), nf = /* @__PURE__ */ new Set();
function rf(e, t, n, r = {}) {
	var i = nn != null;
	function a(...e) {
		if (i) return mc(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || df.call(t, a), r.capture || a[ef] !== t) return mc(() => n?.call(this, a));
	}
	return es(t, e, a, r), a;
}
function af(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = rf(e, t, n, a);
	nn == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && cs(() => {
		{
			let n = t, r = e, i = o, s = a;
			n.removeEventListener(r, i, s);
		}
	});
}
function V(e, t, n) {
	(t[_d] ??= {})[e] = n;
}
function of(e) {
	for (var t = 0; t < e.length; t++) tf.add(e[t]);
	for (var n of nf) n(e);
}
var sf = /* @__PURE__ */ new Map();
function cf(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (!t.has(i)) {
				t.add(i);
				var a = gd(i);
				for (let t of [e, document]) {
					var o = sf.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), sf.set(t, o));
					var s = o.get(i);
					s === void 0 ? (t.addEventListener(i, df, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(r(tf)), nf.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = sf.get(t), a = i.get(r);
			--a == 0 ? (t.removeEventListener(r, df), i.delete(r), i.size === 0 && sf.delete(t)) : i.set(r, a);
		}
		nf.delete(n);
	};
}
var lf = null, uf = !1;
function df(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[ef] === t)) {
		n || delete e[ef];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		lf = e, uf || (uf = !0, setTimeout(() => {
			uf = !1, lf = null;
		}));
		var c = 0, l = lf === e && e[_d];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[_d] = t;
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
			var f = nl, p = ol;
			al(null), sl(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[_d]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[ef] = t);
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
				s = null, e[_d] = t, delete e.currentTarget, al(f), sl(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var ff = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function pf(e) {
	var t, n = eo("template");
	return function(e, t) {
		e.innerHTML = t;
	}(n, (t = e.replaceAll("<!>", "<!---->"), ff?.createHTML(t) ?? t)), n.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function mf(e, t) {
	var n = ol;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function H(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (k) return mf(A, null), A;
		r === void 0 && (r = pf(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ ma(r)));
		var t = _o(r, !0);
		return n ? mf(/* @__PURE__ */ ma(t), so(t)) : mf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function hf(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (k) return mf(A, null), A;
		if (!o) {
			var e = /* @__PURE__ */ ma(pf(a));
			if (i) for (o = to(); /* @__PURE__ */ ma(e);) lo(o, /* @__PURE__ */ ma(e));
			else o = /* @__PURE__ */ ma(e);
		}
		var t = _o(o, !0);
		return i ? mf(/* @__PURE__ */ ma(t), so(t)) : mf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function gf(e, t) {
	return /* @__PURE__ */ hf(e, t, "svg");
}
function _f(e = "") {
	if (!k) {
		var t = function(e) {
			return document.createTextNode(e);
		}(e + "");
		return mf(t, t), t;
	}
	var n = A;
	return ao(n) === 3 ? io(n) : (uo(n, n = fa()), fe(n)), mf(n, n), n;
}
function ep() {
	if (k) return mf(A, null), A;
	var e = to(), t = no(""), n = pa();
	return lo(e, t), lo(e, n), mf(t, n), e;
}
function U(e, t) {
	if (k) {
		var n = ol;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = A), pe();
	} else e !== null && uo(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var tp = b | x, np = class {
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
			var t = ol;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = ol.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = hs(() => {
			if (k) {
				let e = ge(this.#t);
				if (pe(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, tp), k && (this.#e = A);
	}
	#u() {
		var e = k;
		try {
			this.#a = gs(() => this.#r(this.#e));
		} catch (t) {
			e && de(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		lt(r), t && (this.#s = gs(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? ue() : (t = !0, n && rt(), this.#s !== null && oc(this.#s, () => {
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
					as(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (_ | y)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = gs(() => {
				this.#r(this.#e);
			}), _r.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = ol, n = nl, r = mt;
		sl(this.#i), al(this.#i), ht(this.#i.ctx);
		try {
			return _r.ensure().with_view(e);
		} finally {
			sl(t), al(n), ht(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && oc(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			uo(this.#e, this.#c), this.#c = null;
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
function W(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[ae] ??= po(e)) && (e[ae] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function rp(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = fs(() => {
		var o = n ?? lo(t, pa());
		new np(o, { pending: () => {} }, (t) => {
			gt({});
			var n = mt;
			if (a && (n.c = a), i && (r.$$events = i), k && mf(t, null), l = e(t, r) || en(), k && (ol.nodes.end = A, A === null || ao(A) !== 8 || po(A) !== "]")) throw le(), ce;
			_t();
		}, s);
		var u = c ? null : cf(t);
		return () => {
			if (u?.(), o !== n) {
				var e = co(o);
				e && function(e, t) {
					return e.removeChild(t);
				}(e, o);
			}
		};
	});
	return ip.set(l, u), l;
}
var ip = /* @__PURE__ */ new WeakMap(), ap = class {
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
			if (n) cc(n), this.#r.delete(t);
			else {
				var r = this.#n.get(t);
				r && (this.#t.set(t, r.effect), this.#n.delete(t), fo(so(r.fragment)), uo(this.anchor, r.fragment), n = r.effect, n.f &= ~S, cc(n));
			}
			this.#s(e);
			for (let [e, r] of this.#t) {
				if (e === t || this.#r.has(e)) continue;
				let i = () => {
					if (Array.from(this.#e.values()).includes(e)) {
						var t = to();
						uc(r, t), r.f |= S, cc(r), lo(t, pa()), this.#n.set(e, {
							effect: r,
							fragment: t
						});
					} else rc(r);
					this.#r.delete(e), this.#t.delete(e);
				};
				this.#i || !n ? (this.#r.add(e), oc(r, i, !1)) : i();
			}
		} finally {}
	};
	#s = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (rc(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = mn, r = _a();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = to(), a = pa();
				lo(i, a);
				var o = gs(() => t(a));
				o.f |= S, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, gs(() => t(this.anchor)));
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
function G(e, t, n = !1) {
	var r;
	k && (r = A, pe());
	var i = new ap(e);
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
	hs(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? b : 0);
}
// node_modules/svelte/src/internal/client/dom/blocks/key.js
var op = Symbol("NaN");
function sp(e, t, n) {
	k && pe();
	var r = new ap(e), i = !tn();
	hs(() => {
		var e = t();
		e !== e && (e = op), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// node_modules/clsx/dist/clsx.mjs
function cp(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = cp(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
// node_modules/svelte/src/internal/shared/attributes.js
function lp(e) {
	return typeof e == "object" ? function() {
		for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = cp(e)) && (r && (r += " "), r += t);
		return r;
	}(e) : e ?? "";
}
var up = [..." 	\n\r\f\xA0\v\ufeff"];
function dp(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) {
		for (var i of Object.keys(n)) if (n[i]) r = r ? r + " " + i : i;
		else if (r.length) for (var a = i.length, o = 0; (o = r.indexOf(i, o)) >= 0;) {
			var s = o + a;
			(o === 0 || up.includes(r[o - 1])) && (s === r.length || up.includes(r[s])) ? r = (o === 0 ? "" : r.substring(0, o)) + r.substring(s + 1) : o = s;
		}
	}
	return r === "" ? null : r;
}
function fp(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function pp(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function mp(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
			var a = !1, o = 0, s = !1, c = [];
			r && c.push(...Object.keys(r).map(pp)), i && c.push(...Object.keys(i).map(pp));
			var l = 0, u = -1;
			let t = e.length;
			for (var d = 0; d < t; d++) {
				var f = e[d];
				if (s ? f === "/" && e[d - 1] === "*" && (s = !1) : a ? a === f && (a = !1) : f === "/" && e[d + 1] === "*" ? s = !0 : f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" && o--, !s && a === !1 && o === 0) {
					if (f === ":" && u === -1) u = d;
					else if (f === ";" || d === t - 1) {
						if (u !== -1) {
							var p = pp(e.substring(l, u).trim());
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
		return r && (n += fp(r)), i && (n += fp(i, !0)), (n = n.trim()) === "" ? null : n;
	}
	return e == null ? null : String(e);
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function hp(e, t) {
	return t;
}
function gp(e, t, n) {
	for (var i = [], a = t.length, o, s = 0; s < a; s++) {
		let n = t[s];
		oc(n, () => {
			if (o) {
				if (o.pending.delete(n), o.done.add(n), o.pending.size === 0) {
					var t = e.outrogroups;
					em(e, r(o.done)), t.delete(o), t.size === 0 && (e.outrogroups = null);
				}
			} else i.push(n);
		}, !1);
	}
	if (i.length === a) {
		var c = n !== null && e.pending.size === 0;
		if (c) {
			var l = n, u = co(l);
			ga(u), lo(u, l), e.items.clear();
		}
		em(e, t, !c);
	} else {
		o = {
			pending: new Set(t),
			done: new Set(i)
		};
		for (let e of i) o.pending.delete(e);
		(e.outrogroups ??= /* @__PURE__ */ new Set()).add(o);
	}
}
function _p(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function em(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? _p(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= S, uc(a, to()), cc(a), a !== e.effect.last && (lm(e, a.prev, a.next), lm(e, e.effect.last, a), lm(e, a, null))) : rc(t[i], n);
	}
}
function tm(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var nm = /* @__PURE__ */ new WeakMap(), rm = {};
function im() {
	var e = nm.get(nn ?? rm);
	if (e) return e;
	var t = pa();
	return nm.set(nn ?? rm, t), t;
}
function K(t, n, i, a, o, s = null) {
	var c = t, l = /* @__PURE__ */ new Map();
	if (n & 4) {
		var u = t;
		c = k ? fe(/* @__PURE__ */ ma(u)) : lo(u, pa());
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
				var t = B(f);
				v.fallback = d, om(v, t, c, n, a), d !== null && (t.length === 0 ? d.f & 33554432 ? (d.f ^= S, cm(d, null, c)) : cc(d) : oc(d, () => {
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
				!(e ??= _p(v)).has(t) && !tm(v, t) && rc(t);
			}
			t = n;
		}
	}
	var v = {
		effect: hs(() => {
			var e = ++m === 1, t = B(f), r = t.length;
			let u = !1;
			k && ge(c) === "[!" != (r === 0) && (c = he(), fe(c), de(!1), u = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = mn, y = _a() || !1, b = 0; b < r; b += 1) {
				k && ao(A) === 8 && po(A) === "]" && (c = A, u = !0, de(!1));
				var x = t[b], C = a(x, b), w = e ? null : l.get(C);
				w ? (w.v && ea(w.v, x), w.i && ea(w.i, b), y && v.unskip_effect(w.e)) : (w = sm(l, e ? c : im(), x, C, b, o, n, i), e || (w.e.f |= S), y && v.unskip_new_effect(w.e), l.set(C, w)), _.add(C);
			}
			if (r === 0 && s && !d && (e ? d = gs(() => s(c)) : (d = gs(() => s(im())), d.f |= S, y && v.unskip_new_effect(d))), y && d !== null && (r === 0 ? v.unskip_effect(d) : v.skip_effect(d)), r > _.size && function(e, t, n) {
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
			u && de(!0), B(f);
		}),
		flags: n,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	k && (c = A);
}
function am(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function om(e, t, n, i, a) {
	var o = !!(i & 8), s = t.length, c = e.items, l = am(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (o) for (v = 0; v < s; v += 1) h = t[v], g = a(h, v), (_ = c.get(g).e).f & 33554432 || (_.nodes?.a?.measure(), (f ??= /* @__PURE__ */ new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = a(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (cc(_), o && (_.nodes?.a?.unfix(), (f ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 33554432) {
			if (_.f ^= S, o && _.nodes?.a?.unfix(), _ === l) cm(_, null, n), cc(_);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), lm(e, d, _), lm(e, _, y), cm(_, y, n), cc(_), d = _, p = [], m = [], l = am(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var C = p[0], w = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) cm(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					lm(e, C.prev, w.next), lm(e, d, C), lm(e, w, b), l = b, d = w, --v, p = [], m = [];
				} else u.delete(_), cm(_, l, n), lm(e, _.prev, _.next), lm(e, _, d === null ? e.effect.first : d.next), lm(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= /* @__PURE__ */ new Set()).add(l), m.push(l), l = am(l.next);
			if (l === null) continue;
		}
		_.f & 33554432 || p.push(_), d = _, l = am(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (em(e, r(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var T = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || T.push(_);
		for (; l !== null;) !(l.f & 33562624) && l !== e.fallback && T.push(l), l = am(l.next);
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
			gp(e, T, D);
		}
	}
	o && lt(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function sm(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? mi(n) : /* @__PURE__ */ hi(n, !1, !1) : null, l = o & 2 ? mi(i) : null;
	return {
		v: c,
		i: l,
		e: gs(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function cm(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ ha(r);
		if (uo(a, r), r === i) return;
		r = o;
	}
}
function lm(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function um(e, t, ...n) {
	var r = new ap(e);
	hs(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, b);
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function q(e, t, n, r, i, a) {
	var o = e[re];
	if (k || o !== n || o === void 0) {
		var s = dp(n, r, a);
		k && s === mo(e, "class") || (s == null ? ho(e, "class") : t ? e.className = s : ro(e, "class", s)), e[re] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && rs(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function dm(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? ns(e, i) : ts(e, i, a, r));
	}
}
function fm(e, t, n, r) {
	var i = e[ie];
	if (k || i !== t) {
		var a = mp(t, r);
		k && a === mo(e, "style") || (a == null ? ho(e, "style") : function(e, t) {
			e.style.cssText = t;
		}(e, a)), e[ie] = t;
	} else r && (Array.isArray(r) ? (dm(e, n?.[0], r[0]), dm(e, n?.[1], r[1], "important")) : dm(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function pm(e, t) {
	t ? go(e, "selected") || ro(e, "selected", "") : ho(e, "selected");
}
function mm(t, n) {
	var r = t.__defaultValue, i = t.multiple, a = i ? r ?? [] : null;
	if (!i || e(a)) {
		var o = t.selectedIndex, s = n && i ? new Set(t.selectedOptions) : null;
		for (var c of t.options) {
			var l = eh(c);
			pm(c, i ? a.includes(l) : ca(l, r));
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
function hm(t, n, r = !1) {
	if (t.multiple) {
		if (n == null) return;
		if (!e(n)) return console.warn("https://svelte.dev/e/select_multiple_invalid_value"), void 0;
		for (var i of t.options) i.selected = n.includes(eh(i));
	} else {
		for (i of t.options) if (ca(eh(i), n)) {
			i.selected = !0;
			return;
		}
		r && n === void 0 || (t.selectedIndex = -1);
	}
}
function gm(e) {
	var t = new MutationObserver((t) => {
		t.every(th) || ("__defaultValue" in e && mm(e, !1), "__value" in e && hm(e, e.__value));
	});
	t.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["value"]
	}), cs(() => {
		t.disconnect();
	});
}
function _m(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet(), i = !0;
	hc(e, "change", (t) => {
		var i = t ? "[selected]" : ":checked", a;
		if (e.multiple) a = [].map.call(e.querySelectorAll(i), eh);
		else {
			var o = e.querySelector(i) ?? e.querySelector("option:not([disabled])");
			a = o && eh(o);
		}
		n(a), e.__value = a, mn !== null && r.add(mn);
	}), ps(() => {
		var a = t();
		if (!(e === document.activeElement && r.has(ir))) {
			if (hm(e, a, i), i && a === void 0) {
				var o = e.querySelector(":checked");
				o !== null && (a = eh(o), n(a));
			}
			e.__value = a, i = !1;
		}
	});
}
function eh(e) {
	return "__value" in e ? e.__value : e.value;
}
function th(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var nh = Symbol("is custom element"), rh = Symbol("is html"), ih = se ? "link" : "LINK";
function J(e) {
	if (k) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, go(e, "value")) {
					var n = e.value;
					Y(e, "value", null), e.value = n;
				}
				if (go(e, "checked")) {
					var r = e.checked;
					Y(e, "checked", null), e.checked = r;
				}
			}
		};
		e[oe] = n, lt(n), pc();
	}
}
function ah(e, t) {
	var n = sh(e);
	n.value === (n.value = t ?? void 0) || nn == null && typeof t == "string" && e.value === t || function(e, t) {
		e.value = t ?? "";
	}(e, t);
}
function oh(e, t) {
	var n = sh(e);
	n.checked !== (n.checked = t ?? void 0) && function(e, t) {
		e.checked = t;
	}(e, t);
}
function Y(e, t, n, r) {
	var i = sh(e);
	if (!(k && (i[t] = mo(e, t), t === "src" || t === "srcset" || t === "href" && oo(e) === ih))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? ho(e, t) : typeof n != "string" && lh(e).has(t) ? e[t] = n : (!k || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && ro(e, t, n));
	}
}
function sh(e) {
	return e[ne] ??= {
		[nh]: oo(e).includes("-"),
		[rh]: nn == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var ch = /* @__PURE__ */ new Map();
function lh(e) {
	var t = mo(e, "is"), n = t || oo(e), r = ch.get(n);
	if (r) return r;
	r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || ch.set(n, r);
	for (var i, a = e, s = Element.prototype; s !== a;) {
		for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
		a = l(a);
	}
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function uh(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet();
	hc(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = hh(e) ? gh(a) : a, n(a), mn !== null && r.add(mn), await ud(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (k && e.defaultValue !== e.value || md(t) == null && e.value) && (n(hh(e) ? gh(e.value) : e.value), mn !== null && r.add(mn)), ms(() => {
		var n = t();
		e === document.activeElement && r.has(ir) || hh(e) && n === gh(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
var dh = /* @__PURE__ */ new Set();
function fh(e, t, n, r, i = r) {
	var a = n.getAttribute("type") === "checkbox", o = e;
	let s = !1;
	if (t !== null) for (var c of t) o = o[c] ??= [];
	o.push(n), hc(n, "change", () => {
		var e = n.__value;
		a && (e = mh(o, e, n.checked)), i(e);
	}, () => i(a ? [] : null)), ms(() => {
		var e = r();
		k && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = ca(n.__value, e);
	}), cs(() => {
		var e = o.indexOf(n);
		e !== -1 && o.splice(e, 1);
	}), dh.has(o) || (dh.add(o), lt(() => {
		o.sort((e, t) => e.compareDocumentPosition(t) === 4 ? -1 : 1), dh.delete(o);
	})), lt(() => {
		if (s) {
			var e = a ? mh(o, e, n.checked) : o.find((e) => e.checked)?.__value;
			i(e);
		}
	});
}
function ph(e, t, n = t) {
	hc(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (k && e.defaultChecked !== e.checked || md(t) == null) && n(e.checked), ms(() => {
		e.checked = !!t();
	});
}
function mh(e, t, n) {
	for (var r = /* @__PURE__ */ new Set(), i = 0; i < e.length; i += 1) e[i].checked && r.add(e[i].__value);
	return n || r.delete(t), Array.from(r);
}
function hh(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function gh(e) {
	return e === "" ? null : +e;
}
var _h = /* @__PURE__ */ new class e {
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
function eg(e, t) {
	return e === t || e?.[D] === t;
}
function tg(e = en(), t, n, r) {
	var i = mt.r, a = ol;
	return ps(() => {
		var o, s;
		return ms(() => {
			o = s, s = r?.() || [], md(() => {
				eg(n(...s), e) || (t(e, ...s), o && eg(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && eg(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/svelte/src/internal/client/reactivity/store.js
var ng = !1;
function rg(e) {
	var t = ng;
	try {
		return ng = !1, [e(), ng];
	} finally {
		ng = t;
	}
}
// node_modules/svelte/src/internal/client/reactivity/props.js
function ig(e, t, n, r) {
	var i = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o ? (l ??= /* @__PURE__ */ an(r), B(l)) : (c && (c = !1, s = o ? md(r) : r), s);
	let d;
	if (i) {
		var f = D in e || te in e;
		d = a(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = rg(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = u(), d && (function(e) {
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
	i && B(_);
	var v = ol;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? B(_) : i ? oa(e) : e;
			return P(_, n), s !== void 0 && (s = n), e;
		}
		return v.f & 16384 ? _.v : B(_);
	});
}
// node_modules/svelte/src/index-client.js
function ag(e) {
	mt === null && function(e) {
		throw Error("https://svelte.dev/e/lifecycle_outside_component");
	}("onMount"), ls(() => {
		let t = md(e);
		if (typeof t == "function") return t;
	});
}
// node_modules/svelte/src/internal/disclose-version.js
(function() {
	if (la === void 0) {
		la = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		ua = a(t, "firstChild").get, da = a(t, "nextSibling").get, u(e) && (e[re] = void 0, e[ne] = null, e[ie] = void 0, e.__e = void 0), u(n) && (n[ae] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// src/lib/i18n.js
var og = typeof document < "u" ? document.getElementById("ks-i18n") : null, sg = {};
try {
	sg = og ? JSON.parse(og.textContent) : {};
} catch {
	sg = {};
}
var cg = typeof document < "u" && document.documentElement.lang || "en";
function X(e, t) {
	let n = sg[e];
	return (typeof n != "string" || n === "") && (n = e), t && (n = n.replace(/\{(\w+)\}/g, (e, n) => n in t ? String(t[n]) : e)), n;
}
var lg = (e) => typeof sg[e] == "string" && sg[e] !== "", ug = "/api/v1/contrib/sentinel", dg = "INSTANCE";
function fg(e, t) {
	ug = e, t && (dg = t);
}
async function pg(e, t, n) {
	let r = { Accept: "application/json" }, i;
	e !== "GET" && (r["CSRF-TOKEN"] = document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || ""), n !== void 0 && (r["Content-Type"] = "application/json");
	try {
		i = await fetch(ug + t, {
			method: e,
			headers: r,
			credentials: "same-origin",
			body: n === void 0 ? void 0 : JSON.stringify(n)
		});
	} catch {
		throw Error(X("err_network"));
	}
	let a = null, o = "";
	try {
		o = await i.text(), a = JSON.parse(o);
	} catch {}
	if (i.ok && a?.sentinel_failed) throw Error(a.error || X("err_status", { status: a.sentinel_failed }));
	if (!i.ok) {
		if (i.status === 404 && !a?.sentinel) throw Error(X("err_routes", { instance: dg }));
		if (i.status === 401 || i.status === 403) throw Error(a?.error || X("err_session"));
		let e = Array.isArray(a?.errors) ? a.errors.map((e) => [e.path, e.message].filter(Boolean).join(": ")).join("; ") : "", t = o.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
		throw Error(a?.error || a?.message || e || (t ? X("err_status_text", {
			status: i.status,
			text: t
		}) : X("err_status", { status: i.status })));
	}
	return a ?? {};
}
var mg = (e) => pg("GET", e), hg = (e, t = {}) => pg("POST", e, t), gg = (e) => pg("DELETE", e), _g = 2e3, e_ = (e) => t_(e, !0);
async function t_(e, t = !1) {
	let n = new TextEncoder().encode(JSON.stringify(e)), r = "json";
	if (typeof CompressionStream == "function") try {
		let e = new Blob([n]).stream().pipeThrough(new CompressionStream("gzip"));
		n = new Uint8Array(await new Response(e).arrayBuffer()), r = "gzip";
	} catch {}
	let i = "";
	for (let e = 0; e < n.length; e += 32768) i += String.fromCharCode(...n.subarray(e, e + 32768));
	let a = btoa(i), o = Math.max(1, Math.ceil(a.length / _g)), s = Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(8)), (e) => e.toString(16).padStart(2, "0")).join(""), c;
	for (let e = 0; e < o; e++) c = await pg("POST", "/settings/part", {
		upload: s,
		index: e,
		count: o,
		format: r,
		...t ? { check: 1 } : {},
		data: a.slice(e * _g, (e + 1) * _g)
	});
	return c;
}
// src/lib/format.js
var n_ = new Intl.NumberFormat(cg), r_ = new Intl.NumberFormat(cg, {
	notation: "compact",
	maximumFractionDigits: 1
}), Z = (e) => n_.format(e ?? 0), i_ = (e) => (e ?? 0) < 1e4 ? n_.format(e ?? 0) : r_.format(e);
function a_(e) {
	return new Date(e).toLocaleTimeString(cg, {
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
	return new Intl.NumberFormat(cg, {
		style: "unit",
		unit: n,
		unitDisplay: "long"
	}).format(t);
}
var c_ = new Intl.RelativeTimeFormat(cg, {
	numeric: "auto",
	style: "short"
});
function l_(e) {
	let [t, n] = o_(e);
	return c_.format(-t, n);
}
function u_(e) {
	if (!e) return X("ban_permanent");
	let t = e - Date.now() / 1e3;
	return t <= 0 ? X("ban_expiring") : X("ban_left", { duration: s_(t) });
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
var p_ = /* @__PURE__ */ H("<span class=\"svelte-1knyfmf\"><i class=\"svelte-1knyfmf\"></i> </span>"), m_ = /* @__PURE__ */ H("<div class=\"quiet svelte-1knyfmf\"> </div>"), h_ = /* @__PURE__ */ gf("<line></line><text text-anchor=\"end\" class=\"tick svelte-1knyfmf\"> </text>", 1), g_ = /* @__PURE__ */ gf("<path></path>"), __ = /* @__PURE__ */ gf("<!><rect fill=\"transparent\" role=\"presentation\"></rect>", 1), e1 = /* @__PURE__ */ H("<span class=\"svelte-1knyfmf\"><i class=\"svelte-1knyfmf\"></i> <b class=\"svelte-1knyfmf\"> </b></span>"), t1 = /* @__PURE__ */ H("<div class=\"tip svelte-1knyfmf\"><strong> </strong> <!></div>"), n1 = /* @__PURE__ */ H("<th class=\"r\"> </th>"), r1 = /* @__PURE__ */ H("<td class=\"r\"> </td>"), i1 = /* @__PURE__ */ H("<tr><td> </td><!></tr>"), a1 = /* @__PURE__ */ H("<table class=\"ks-table\" style=\"margin-top:8px\"><thead><tr><th> </th><!></tr></thead><tbody></tbody></table>"), o1 = /* @__PURE__ */ H("<div class=\"legend svelte-1knyfmf\" aria-hidden=\"true\"><!> <span class=\"unit svelte-1knyfmf\"> </span></div> <div class=\"plot svelte-1knyfmf\"><!> <svg role=\"img\" class=\"svelte-1knyfmf\"><!><!><text class=\"tick svelte-1knyfmf\"> </text><text text-anchor=\"end\" class=\"tick svelte-1knyfmf\"> </text></svg> <!></div> <button type=\"button\" class=\"ks-btn link\"> </button> <!>", 1);
function s1(e, t) {
	gt(t, !0);
	let n = ig(t, "series", 19, () => []), r = [
		{
			key: "allowed",
			label: X("chart_allowed"),
			color: "var(--ks-series-allowed)"
		},
		{
			key: "blocked",
			label: X("chart_blocked"),
			color: "var(--ks-series-blocked)"
		},
		{
			key: "check",
			label: X("chart_check"),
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
	}), a = /* @__PURE__ */ N(800), o = {
		l: 44,
		r: 8,
		t: 10,
		b: 24
	}, s = /* @__PURE__ */ M(() => Math.max(4, ...B(i).map((e) => e.total))), c = /* @__PURE__ */ M(() => {
		let e = B(s) / 3, t = 10 ** Math.floor(Math.log10(e)), n = [
			1,
			2,
			5,
			10
		].map((e) => e * t).find((t) => t >= e) || e, r = [];
		for (let e = 0; e <= B(s) + n * .999; e += n) r.push(Math.round(e));
		return r;
	}), l = /* @__PURE__ */ M(() => B(c)[B(c).length - 1] || 1), u = /* @__PURE__ */ M(() => Math.max(100, B(a) - o.l - o.r)), d = 190 - o.t - o.b, f = /* @__PURE__ */ M(() => B(u) / Math.max(1, B(i).length)), p = /* @__PURE__ */ M(() => Math.max(2, Math.min(14, B(f) - 2))), m = (e) => o.t + d - e / B(l) * d;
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
		let n = t.last ? Math.min(4, B(p) / 2, t.h) : 0;
		return `M${e},${t.y + t.h}V${t.y + n}Q${e},${t.y} ${e + n},${t.y}H${e + B(p) - n}Q${e + B(p)},${t.y} ${e + B(p)},${t.y + n}V${t.y + t.h}Z`;
	}
	let _ = /* @__PURE__ */ N(-1), v = /* @__PURE__ */ M(() => B(_) >= 0 ? B(i)[B(_)] : null), y = /* @__PURE__ */ N(!1), b = /* @__PURE__ */ M(() => B(i).reduce((e, t) => e + t.total, 0));
	var x = o1(), S = I(x), C = F(S);
	K(C, 17, () => r, (e) => e.key, (e, t) => {
		var n = p_(), r = F(n);
		let i;
		var a = R(r, 1, !0);
		j(n), z(() => {
			i = fm(r, "", i, { background: B(t).color }), W(a, B(t).label);
		}), U(e, n);
	});
	var w = L(R(C, 2), !0);
	j(S);
	var T = R(S, 2), E = F(T), D = (e) => {
		var t = m_(), n = L(t, !0);
		z((e) => W(n, e), [() => X("chart_quiet")]), U(e, t);
	};
	G(E, (e) => {
		B(b) === 0 && e(D);
	});
	var ee = R(E, 2);
	Y(ee, "height", 190);
	var te = F(ee);
	K(te, 16, () => B(c), (e) => e, (e, t) => {
		var n = h_(), r = I(n);
		let i;
		var s = R(r), c = L(s, !0);
		z((e, n, l, u) => {
			Y(r, "x1", o.l), Y(r, "x2", B(a) - o.r), Y(r, "y1", e), Y(r, "y2", n), i = q(r, 0, "grid svelte-1knyfmf", null, i, { base: t === 0 }), Y(s, "x", o.l - 8), Y(s, "y", l), W(c, u);
		}, [
			() => m(t),
			() => m(t),
			() => m(t) + 4,
			() => Z(t)
		]), U(e, n);
	});
	var ne = R(te);
	K(ne, 19, () => B(i), (e) => e.t, (e, t, n) => {
		let r = /* @__PURE__ */ M(() => o.l + B(n) * B(f) + (B(f) - B(p)) / 2);
		var i = __(), a = I(i);
		K(a, 17, () => h(B(t)), hp, (e, t) => {
			var i = g_();
			z((e) => {
				Y(i, "d", e), Y(i, "fill", B(t).color), Y(i, "opacity", B(_) >= 0 && B(_) !== B(n) ? .45 : 1);
			}, [() => g(B(r), B(t))]), U(e, i);
		});
		var s = R(a);
		z(() => {
			Y(s, "x", o.l + B(n) * B(f)), Y(s, "y", o.t), Y(s, "width", B(f)), Y(s, "height", d);
		}), af("mouseenter", s, () => P(_, B(n), !0)), af("mouseleave", s, () => P(_, -1)), U(e, i);
	});
	var re = R(ne);
	Y(re, "y", 184);
	var ie = L(re, !0), ae = R(re);
	Y(ae, "y", 184);
	var oe = L(ae, !0);
	j(ee);
	var se = R(ee, 2), ce = (e) => {
		var t = t1();
		let n;
		var i = F(t), s = L(i, !0);
		K(R(i, 2), 17, () => r, (e) => e.key, (e, t) => {
			var n = e1(), r = F(n);
			let i;
			var a = R(r, 1, !0), o = L(R(a), !0);
			j(n), z((e) => {
				i = fm(r, "", i, { background: B(t).color }), W(a, B(t).label), W(o, e);
			}, [() => Z(B(v)[B(t).key])]), U(e, n);
		}), j(t), z((e, r) => {
			n = fm(t, "", n, { left: e }), W(s, r);
		}, [() => `${Math.min(Math.max(o.l + B(_) * B(f) + B(f) / 2, 110), B(a) - 110)}px`, () => a_(B(v).t * 1e3)]), U(e, t);
	};
	G(se, (e) => {
		B(v) && e(ce);
	}), j(T);
	var O = R(T, 2), le = L(O, !0), ue = R(O, 2), k = (e) => {
		var t = a1(), n = F(t), a = F(n), o = F(a), s = L(o, !0);
		K(R(o), 17, () => r, (e) => e.key, (e, t) => {
			var n = n1(), r = L(n, !0);
			z(() => W(r, B(t).label)), U(e, n);
		}), j(a), j(n);
		var c = R(n);
		K(c, 21, () => Array.from({ length: Math.ceil(B(i).length / 12) }, (e, t) => B(i).slice(t * 12, t * 12 + 12)), hp, (e, t) => {
			var n = i1(), i = F(n), a = L(i, !0);
			K(R(i), 17, () => r, (e) => e.key, (e, n) => {
				var r = r1(), i = L(r, !0);
				z((e) => W(i, e), [() => Z(B(t).reduce((e, t) => e + t[B(n).key], 0))]), U(e, r);
			}), j(n), z((e) => W(a, e), [() => a_(B(t)[0].t * 1e3)]), U(e, n);
		}), j(c), j(t), z((e) => W(s, e), [() => X("chart_minute")]), U(e, t);
	};
	G(ue, (e) => {
		B(y) && e(k);
	}), z((e, t, n, r, i) => {
		W(w, e), Y(ee, "width", B(a)), Y(ee, "aria-label", t), Y(re, "x", o.l), W(ie, n), Y(ae, "x", B(a) - o.r), W(oe, r), Y(O, "aria-expanded", B(y)), W(le, i);
	}, [
		() => X("chart_unit", { n: 5 }),
		() => X("chart_aria"),
		() => X("chart_start"),
		() => X("chart_now"),
		() => B(y) ? X("hide_table") : X("show_table")
	]), function(e, t, n) {
		var r = _h.observe(e, () => n(e[t]));
		ps(() => (md(() => n(e[t])), r));
	}(T, "clientWidth", (e) => P(a, e)), V("click", O, () => P(y, !B(y))), U(e, x), _t();
}
of(["click"]);
// src/lib/Help.svelte
var c1 = /* @__PURE__ */ H("<span class=\"bubble svelte-ymr6bo\" role=\"tooltip\"> </span>"), l1 = /* @__PURE__ */ H("<span class=\"help svelte-ymr6bo\" role=\"presentation\"><button type=\"button\" class=\"q svelte-ymr6bo\">?</button> <!></span>");
function Q(e, t) {
	gt(t, !0);
	let n = ig(t, "label", 19, () => X("help_default")), r = /* @__PURE__ */ N(!1), i = /* @__PURE__ */ N(!1), a = "ks-help-" + Math.random().toString(36).slice(2, 9);
	var o = l1(), s = F(o), c = R(s, 2), l = (e) => {
		var n = c1(), r = L(n, !0);
		z(() => {
			Y(n, "id", a), W(r, t.text);
		}), U(e, n);
	};
	G(c, (e) => {
		B(r) && e(l);
	}), j(o), z(() => {
		Y(s, "aria-label", n()), Y(s, "aria-expanded", B(r)), Y(s, "aria-describedby", B(r) ? a : void 0);
	}), af("mouseenter", o, () => P(r, !0)), af("mouseleave", o, () => P(r, B(i), !0)), V("click", s, () => {
		P(i, !B(i)), P(r, B(i), !0);
	}), af("focus", s, () => P(r, !0)), af("blur", s, () => {
		P(i, !1), P(r, !1);
	}), V("keydown", s, (e) => {
		e.key === "Escape" && (P(i, !1), P(r, !1));
	}), U(e, o), _t();
}
of(["click", "keydown"]);
// src/Live.svelte
var u1 = /* @__PURE__ */ H("<div class=\"ks-note error\" style=\"margin-bottom:14px\"> </div>"), d1 = /* @__PURE__ */ H("<div class=\"ks-card\"><h2> </h2> <p style=\"margin:8px 0 14px\"> </p> <button type=\"button\" class=\"ks-btn primary\"> </button></div>"), f1 = /* @__PURE__ */ H("<div class=\"ks-empty\"> </div>"), p1 = /* @__PURE__ */ H("<div class=\"ks-note warn\" style=\"margin-bottom:14px\"> <button type=\"button\" class=\"ks-btn link\"> </button></div>"), m1 = /* @__PURE__ */ H("<div class=\"ks-note warn\" style=\"margin-bottom:14px\"><strong> </strong> </div>"), h1 = /* @__PURE__ */ H("<div class=\"ks-note good\" style=\"margin-bottom:14px\"> </div>"), g1 = /* @__PURE__ */ H("<div class=\"ks-note warn proxy svelte-tr1x4p\" style=\"margin-bottom:14px\"><div><strong> </strong> </div> <button type=\"button\" class=\"ks-btn small primary\"> </button></div>"), _1 = /* @__PURE__ */ H("<span class=\"s svelte-tr1x4p\"> </span>"), e0 = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn small\"> </button>"), t0 = /* @__PURE__ */ H("<tr><td> </td><td class=\"ua svelte-tr1x4p\"> </td><td class=\"bar svelte-tr1x4p\"><span class=\"svelte-tr1x4p\"></span></td><td class=\"r\"> </td></tr>"), n0 = /* @__PURE__ */ H("<table class=\"ks-table reached svelte-tr1x4p\"><tbody></tbody></table>"), r0 = /* @__PURE__ */ H("<span class=\"cc svelte-tr1x4p\"> </span>"), i0 = /* @__PURE__ */ H("<tr><td><div class=\"ks-mono gua svelte-tr1x4p\"> </div> <div class=\"ua svelte-tr1x4p\"> <!></div> <div></div></td><td class=\"r svelte-tr1x4p\"><div> </div> <div class=\"ua svelte-tr1x4p\"> </div></td></tr>"), a0 = /* @__PURE__ */ H("<div class=\"ks-card\" style=\"margin-bottom:16px\"><div class=\"ks-card-head\"><h2> <!></h2></div> <table class=\"ks-table groups svelte-tr1x4p\"><tbody></tbody></table></div>"), o0 = /* @__PURE__ */ H("<span class=\"ks-badge check\"> </span>"), s0 = /* @__PURE__ */ H("<span class=\"ks-badge stop\"> </span>"), c0 = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn small danger\"> </button>"), l0 = /* @__PURE__ */ H("<tr><td><span class=\"ks-mono\"> </span><!> <div class=\"ua svelte-tr1x4p\"> </div></td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td> </td><td class=\"r\"><!></td></tr>"), u0 = /* @__PURE__ */ H("<table class=\"ks-table\"><thead><tr><th> </th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th> </th><th></th></tr></thead><tbody></tbody></table>"), d0 = /* @__PURE__ */ H("<tr><td><span class=\"ks-mono\"> </span><div class=\"ua svelte-tr1x4p\"> <!></div></td><td class=\"r\"><button type=\"button\" class=\"ks-btn small\"> </button></td></tr>"), f0 = /* @__PURE__ */ H("<table class=\"ks-table\"><tbody></tbody></table>"), p0 = /* @__PURE__ */ H("<tr><td> </td><td class=\"r\"> </td></tr>"), m0 = /* @__PURE__ */ H("<h3 style=\"margin:18px 0 6px\"> </h3> <table class=\"ks-table\"><tbody></tbody></table>", 1), h0 = /* @__PURE__ */ H("<button type=\"button\"> </button>"), g0 = /* @__PURE__ */ H("<span> </span>"), _0 = /* @__PURE__ */ H("<div class=\"place svelte-tr1x4p\"> </div>"), ev = /* @__PURE__ */ H("<span class=\"would svelte-tr1x4p\"> </span>"), tv = /* @__PURE__ */ H("<span class=\"attack svelte-tr1x4p\"> </span>"), nv = /* @__PURE__ */ H("<span class=\"ks-sub\"> </span>"), rv = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn small danger svelte-tr1x4p\"> </button>"), iv = /* @__PURE__ */ H("<tr><td class=\"ks-mono\"> </td><td><span class=\"ks-mono\"> </span><!><!><!></td><td><span> </span><!></td><td> <!></td><td class=\"ks-clip ks-mono\"> </td><td class=\"ks-clip\"> </td><td class=\"nowrap acts svelte-tr1x4p\"><button type=\"button\" class=\"ks-btn small svelte-tr1x4p\"> </button> <!></td></tr>"), av = /* @__PURE__ */ H("<p class=\"ks-note good\" style=\"margin-top:8px\"> </p>"), ov = /* @__PURE__ */ H("<div class=\"feed svelte-tr1x4p\"><table class=\"ks-table\"><thead><tr><th> </th><th> </th><th> </th><th> </th><th style=\"width:34%\"> </th><th style=\"width:22%\"> </th><th><span class=\"visually-hidden svelte-tr1x4p\"> </span></th></tr></thead><tbody></tbody></table></div> <!> <p class=\"ks-sub\" style=\"margin-top:8px\"> </p>", 1), sv = /* @__PURE__ */ H("<!> <!> <!> <!> <!> <section class=\"tiles svelte-tr1x4p\"><div class=\"tile stopped svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span> <!></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> </span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span> <!></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> </span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div class=\"tile svelte-tr1x4p\"><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"> </span></div> <div><span class=\"k svelte-tr1x4p\"> <!></span> <span class=\"v small svelte-tr1x4p\"> </span> <span class=\"s svelte-tr1x4p\"><!></span></div></section> <p class=\"ks-sub\" style=\"margin:6px 2px 16px\"> </p> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!></div> <div class=\"ks-card\" style=\"margin-bottom:16px\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!></div> <!> <div class=\"ks-grid2\"><div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!> <!></div></div> <div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2> </h2> <div class=\"ks-inline\"><div class=\"chips svelte-tr1x4p\" role=\"group\"></div> <button type=\"button\" class=\"ks-btn small\"> </button></div></div> <!></div>", 1), cv = /* @__PURE__ */ H("<!> <!>", 1);
function lv(e, t) {
	gt(t, !0);
	let n = /* @__PURE__ */ N(oa([])), r = /* @__PURE__ */ N(""), i = /* @__PURE__ */ N(oa([])), a = (e) => e.action === "allow" || e.action === "pass", o = (e) => /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1$|f[cd]|fe[89ab])/i.test(e), s = /* @__PURE__ */ N(""), c = /* @__PURE__ */ N(null), l = /* @__PURE__ */ N(oa([])), u = (e) => [e.city, e.region ? e.region.split(":").slice(1).join(":") : ""].filter(Boolean).join(", "), d = /* @__PURE__ */ N(""), f = /* @__PURE__ */ N(!1), p = /* @__PURE__ */ N("stopped"), m = /* @__PURE__ */ N(""), h = /* @__PURE__ */ N(""), g = 0, _ = [
		{
			id: "stopped",
			label: X("filter_stopped"),
			match: (e) => [
				"deny",
				"throttle",
				"failed"
			].includes(e.action) || e.action === "challenge"
		},
		{
			id: "checks",
			label: X("filter_checks"),
			match: (e) => [
				"challenge",
				"solved",
				"failed"
			].includes(e.action)
		},
		{
			id: "allowed",
			label: X("filter_allowed"),
			match: (e) => ["allow", "pass"].includes(e.action)
		},
		{
			id: "notfound",
			label: X("act_notfound"),
			match: (e) => e.action === "notfound"
		},
		{
			id: "all",
			label: X("filter_all"),
			match: (e) => e.action !== "notfound"
		}
	], v = !1;
	async function y() {
		if (!(B(f) || document.hidden || v)) {
			v = !0;
			try {
				let e = await mg(`/dashboard?since=${g}&window=300`);
				P(d, ""), P(c, e, !0);
				let t = (e.events ?? []).filter((e) => e.seq > g);
				e.running && t.length && (g = t[t.length - 1].seq, P(l, [...t.reverse(), ...B(l)].slice(0, 400), !0)), e.running && e.status?.last_seq < g && (g = 0, P(l, [], !0));
			} catch (e) {
				P(d, e.message, !0);
			} finally {
				v = !1;
			}
		}
	}
	ag(() => {
		y();
		let e = setInterval(y, 2e3);
		return () => clearInterval(e);
	});
	let b = /* @__PURE__ */ M(() => B(c)?.stats?.totals), x = /* @__PURE__ */ M(() => {
		let e = {
			reached: 0,
			checks: 0,
			solved: 0,
			blocked: 0,
			slowed: 0
		};
		for (let t of B(c)?.stats?.series ?? []) e.reached += t.allow + t.pass, e.checks += t.challenge, e.solved += t.solved, e.blocked += t.deny, e.slowed += t.throttle;
		return e.stopped = Math.max(0, e.checks - e.solved) + e.blocked + e.slowed, e;
	}), S = /* @__PURE__ */ M(() => Math.max(0, (B(b)?.challenge ?? 0) - (B(b)?.solved ?? 0)) + (B(b)?.deny ?? 0) + (B(b)?.throttle ?? 0)), C = /* @__PURE__ */ M(() => B(c)?.stats?.reached ?? []), w = /* @__PURE__ */ M(() => B(C).reduce((e, t) => e + t.count, 0)), T = {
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
	}, D = (e) => E[e] ? X(E[e]) : String(e).startsWith("app: ") ? X("why_app", { name: String(e).slice(5) }) : e, ee = (e) => ({
		home: X("page_home"),
		search: X("page_search"),
		record: X("page_record"),
		api: X("page_api"),
		account: X("page_account")
	})[e] || X("page_other"), te = /* @__PURE__ */ M(() => B(l).filter(_.find((e) => e.id === B(p)).match).filter((e) => !(a(e) && B(i).includes(e.ip))).slice(0, 120)), ne = /* @__PURE__ */ M(() => B(c)?.status?.mode === "monitor"), re = /* @__PURE__ */ M(() => B(c)?.status?.mode === "off"), ie = /* @__PURE__ */ M(() => new Set((B(c)?.bans ?? []).map((e) => e.net.replace(/\/(32|128)$/, ""))));
	async function ae(e, t) {
		P(m, e, !0), P(h, "");
		try {
			for (await t(); v;) await new Promise((e) => setTimeout(e, 50));
			await y();
		} catch (e) {
			P(h, e.message, !0);
		} finally {
			P(m, "");
		}
	}
	let oe = (e, t) => ae("ban:" + e, () => hg("/bans", {
		target: e,
		ttl_secs: t * 3600,
		reason: X("ban_reason")
	})), se = /* @__PURE__ */ M(() => B(c)?.stats?.proxy_suspect), ce = /* @__PURE__ */ M(() => B(c)?.stats?.crawler_groups || []), O = /* @__PURE__ */ M(() => new Set(B(ce).map((e) => e.user_agent))), le = (e) => ae("trust", async () => {
		await t.trustProxy(e), P(s, X("proxy_trusted", { ip: e }), !0);
	}), ue = (e) => ae("always:" + e, async () => {
		let a = await t.alwaysBlock(e);
		P(n, [...B(n), e], !0), P(r, X("always_blocked_note", { entry: a }), !0), setTimeout(() => {
			P(i, [...B(i), e], !0);
		}, 4e3);
	}), k = (e) => ae("unban:" + e, () => gg("/bans?target=" + encodeURIComponent(e))), de = (e) => ae("attack", () => hg("/attack", {
		on: e,
		secs: 0
	}));
	function A(e) {
		return e.action === "solved" ? e.rule?.includes(": ") ? X("why_solved_noted", { signs: e.rule.split(": ")[1] }) : X("why_solved") : e.action === "failed" && e.rule?.startsWith("automation") ? X("why_automation", { signs: e.rule.split(": ")[1] ?? "" }) : e.action === "failed" ? {
			expired: X("why_expired"),
			replayed: X("why_replayed"),
			wrong_answer: X("why_wrong"),
			bad_signature: X("why_bad_sig"),
			malformed: X("why_malformed")
		}[e.rule] || e.rule : e.rule?.startsWith("app: ") ? X("why_app", { name: e.rule.slice(5) }) : e.rule;
	}
	var fe = cv(), pe = I(fe), he = (e) => {
		var t = u1(), n = L(t, !0);
		z(() => W(n, B(d))), U(e, t);
	};
	G(pe, (e) => {
		B(d) && e(he);
	});
	var ge = R(pe, 2), _e = (e) => {
		var n = d1(), r = F(n), i = L(r, !0), a = R(r, 2), o = L(a, !0), s = R(a, 2), c = L(s, !0);
		j(n), z((e, t, n) => {
			W(i, e), W(o, t), W(c, n);
		}, [
			() => X("not_running_title"),
			() => X("not_running_text"),
			() => X("open_setup")
		]), V("click", s, function(...e) {
			t.goSetup?.apply(this, e);
		}), U(e, n);
	}, et = (e) => {
		var t = f1(), n = L(t, !0);
		z((e) => W(n, e), [() => X("connecting")]), U(e, t);
	}, tt = (e) => {
		var i = sv(), d = I(i), g = (e) => {
			var n = p1(), r = F(n), i = R(r), a = L(i, !0);
			j(n), z((e, t) => {
				W(r, `${e ?? ""} `), W(a, t);
			}, [() => X("not_connected_note"), () => X("finish_setup")]), V("click", i, function(...e) {
				t.goSetup?.apply(this, e);
			}), U(e, n);
		}, v = (e) => {
			var t = m1(), n = F(t), r = L(n, !0), i = R(n);
			j(t), z((e, t) => {
				W(r, e), W(i, ` ${t ?? ""}`);
			}, [() => X("monitor_title"), () => X("monitor_text")]), U(e, t);
		}, y = (e) => {
			var t = m1(), n = F(t), r = L(n, !0), i = R(n);
			j(t), z((e, t) => {
				W(r, e), W(i, ` ${t ?? ""}`);
			}, [() => X("off_title"), () => X("off_text")]), U(e, t);
		};
		G(d, (e) => {
			t.setup?.status?.apache_enabled === 0 ? e(g) : B(ne) ? e(v, 1) : B(re) && e(y, 2);
		});
		var E = R(d, 2), ae = (e) => {
			var t = u1(), n = L(t, !0);
			z(() => W(n, B(h))), U(e, t);
		};
		G(E, (e) => {
			B(h) && e(ae);
		});
		var fe = R(E, 2), pe = (e) => {
			var t = h1(), n = L(t, !0);
			z(() => W(n, B(s))), U(e, t);
		};
		G(fe, (e) => {
			B(s) && e(pe);
		});
		var he = R(fe, 2), ge = (e) => {
			var t = h1(), n = L(t, !0);
			z((e) => W(n, e), [() => X("auto_trusted_note", { ip: B(c).status.auto_trusted.join(", ") })]), U(e, t);
		};
		G(he, (e) => {
			B(c).status.auto_trusted?.length && e(ge);
		});
		var _e = R(he, 2), et = (e) => {
			var t = g1(), n = F(t), r = F(n), i = L(r, !0), a = R(r);
			j(n);
			var o = R(n, 2), s = L(o, !0);
			j(t), z((e, t, n) => {
				W(i, e), W(a, ` ${t ?? ""}`), o.disabled = B(m) === "trust", W(s, n);
			}, [
				() => X("proxy_title", {
					ip: B(se).ip,
					share: Math.round(B(se).share * 100)
				}),
				() => X("proxy_text"),
				() => X("proxy_trust", { ip: B(se).ip })
			]), V("click", o, () => le(B(se).ip)), U(e, t);
		};
		G(_e, (e) => {
			B(se) && e(et);
		});
		var tt = R(_e, 2), nt = F(tt), rt = F(nt), it = F(rt), at = R(it);
		{
			let e = /* @__PURE__ */ M(() => X("stopped_help"));
			Q(at, { get text() {
				return B(e);
			} });
		}
		j(rt);
		var ot = R(rt, 2), st = L(ot, !0), ct = R(ot, 2), lt = L(ct, !0), ut = R(ct, 2), dt = (e) => {
			var t = _1(), n = L(t, !0);
			z((e) => W(n, e), [() => X("stopped_m_note")]), U(e, t);
		};
		G(ut, (e) => {
			B(ne) && e(dt);
		}), j(nt);
		var ft = R(nt, 2), pt = F(ft), mt = L(pt, !0), ht = R(pt, 2), gt = L(ht, !0), _t = R(ht, 2), en = L(_t, !0), tn = R(_t, 2), nn = (e) => {
			var t = _1(), n = L(t, !0);
			z((e, r) => {
				Y(t, "title", e), W(n, r);
			}, [() => X("notfound_help"), () => X("notfound_sub", { count: i_(B(b).not_found) })]), U(e, t);
		};
		G(tn, (e) => {
			B(b)?.not_found && e(nn);
		}), j(ft);
		var rn = R(ft, 2), an = F(rn), on = L(an, !0), sn = R(an, 2), cn = L(sn, !0), ln = L(R(sn, 2), !0);
		j(rn);
		var un = R(rn, 2), dn = F(un), fn = F(dn), pn = R(fn);
		{
			let e = /* @__PURE__ */ M(() => X("blocked_help"));
			Q(pn, { get text() {
				return B(e);
			} });
		}
		j(dn);
		var mn = R(dn, 2), hn = L(mn, !0), gn = L(R(mn, 2), !0);
		j(un);
		var _n = R(un, 2), er = F(_n), tr = F(er), nr = R(tr);
		{
			let e = /* @__PURE__ */ M(() => X("slowed_help"));
			Q(nr, { get text() {
				return B(e);
			} });
		}
		j(er);
		var rr = R(er, 2), ir = L(rr, !0), ar = L(R(rr, 2), !0);
		j(_n);
		var or = R(_n, 2);
		let sr;
		var cr = F(or), lr = F(cr), ur = R(lr);
		{
			let e = /* @__PURE__ */ M(() => X("attack_help"));
			Q(ur, { get text() {
				return B(e);
			} });
		}
		j(cr);
		var dr = R(cr, 2), fr = L(dr, !0), pr = R(dr, 2), mr = F(pr), hr = (e) => {
			var t = e0(), n = L(t, !0);
			z((e) => {
				t.disabled = B(m) === "attack", W(n, e);
			}, [() => X("turn_off")]), V("click", t, () => de(!1)), U(e, t);
		}, gr = (e) => {
			var t = _f();
			z((e) => W(t, e), [() => X("auto_on")]), U(e, t);
		}, _r = (e) => {
			var t = e0(), n = L(t, !0);
			z((e) => {
				t.disabled = B(m) === "attack", W(n, e);
			}, [() => X("turn_on")]), V("click", t, () => de(!0)), U(e, t);
		};
		G(mr, (e) => {
			B(c).status.under_attack_forced ? e(hr) : B(c).status.under_attack ? e(gr, 1) : e(_r, -1);
		}), j(pr), j(or), j(tt);
		var ei = R(tt, 2), ti = L(ei, !0), ni = R(ei, 2), ri = F(ni), ii = L(F(ri), !0);
		j(ri), s1(R(ri, 2), { get series() {
			return B(c).stats.series;
		} }), j(ni);
		var ai = R(ni, 2), oi = F(ai), si = F(oi), ci = F(si), li = R(ci);
		{
			let e = /* @__PURE__ */ M(() => X("reached_help"));
			Q(li, { get text() {
				return B(e);
			} });
		}
		j(si), j(oi);
		var ui = R(oi, 2), di = (e) => {
			var t = f1(), n = L(t, !0);
			z((e) => W(n, e), [() => X("reached_empty")]), U(e, t);
		}, fi = (e) => {
			var t = n0(), n = F(t);
			K(n, 21, () => B(C), (e) => e.why + e.page, (e, t) => {
				var n = t0(), r = F(n), i = L(r, !0), a = R(r), o = L(a, !0), s = R(a), c = L(s), l = L(R(s), !0);
				j(n), z((e, t, n, r) => {
					W(i, e), W(o, t), fm(c, `width:${n ?? ""}%`), W(l, r);
				}, [
					() => D(B(t).why),
					() => ee(B(t).page),
					() => Math.max(2, Math.round(B(t).count / B(w) * 100)),
					() => Z(B(t).count)
				]), U(e, n);
			}), j(n), j(t), U(e, t);
		};
		G(ui, (e) => {
			B(C).length === 0 ? e(di) : e(fi, -1);
		}), j(ai);
		var pi = R(ai, 2), mi = (e) => {
			var t = a0(), n = F(t), r = F(n), i = F(r), a = R(i);
			{
				let e = /* @__PURE__ */ M(() => X("groups_help"));
				Q(a, { get text() {
					return B(e);
				} });
			}
			j(r), j(n);
			var o = R(n, 2), s = F(o);
			K(s, 21, () => B(ce), (e) => e.user_agent, (e, t) => {
				var n = i0(), r = F(n), i = F(r), a = L(i, !0), o = R(i, 2), s = F(o, !0), l = R(s), u = (e) => {
					var n = _f();
					z((e) => W(n, `\u00b7 ${e ?? ""}`), [() => X("group_countries", { countries: Z(B(t).country_count) })]), U(e, n);
				};
				G(l, (e) => {
					B(t).country_count && e(u);
				}), j(o);
				var d = R(o, 2);
				K(d, 21, () => B(t).countries, (e) => e[0], (e, t) => {
					var n = r0(), r = L(n, !0);
					z((e) => {
						Y(n, "title", e), W(r, B(t)[0]);
					}, [() => Z(B(t)[1])]), U(e, n);
				}), j(d), j(r);
				var f = R(r), p = F(f), m = L(p, !0), h = L(R(p, 2), !0);
				j(f), j(n), z((e, n, r) => {
					Y(i, "title", B(t).user_agent), W(a, B(t).user_agent), W(s, e), W(m, n), W(h, r);
				}, [
					() => X("group_summary", {
						addresses: Z(B(t).addresses),
						networks: Z(B(t).networks)
					}),
					() => X("group_counts", {
						requests: Z(B(t).requests),
						stopped: Z(B(t).stopped),
						solved: Z(B(t).solved)
					}),
					() => l_(B(c).stats.now - B(t).last_seen)
				]), U(e, n);
			}), j(s), j(o), j(t), z((e) => W(i, `${e ?? ""} `), [() => X("groups_title")]), U(e, t);
		};
		G(pi, (e) => {
			B(ce).length && e(mi);
		});
		var N = R(pi, 2), hi = F(N), gi = F(hi), _i = F(gi), ea = F(_i), ta = R(ea);
		{
			let e = /* @__PURE__ */ M(() => X("top_help"));
			Q(ta, { get text() {
				return B(e);
			} });
		}
		j(_i), j(gi);
		var na = R(gi, 2), ra = (e) => {
			var t = f1(), n = L(t, !0);
			z((e) => W(n, e), [() => X("top_empty")]), U(e, t);
		}, ia = (e) => {
			var t = u0(), n = F(t), r = F(n), i = F(r), a = L(i, !0), o = R(i), s = L(o, !0), l = R(o), u = L(l, !0), d = R(l), f = L(d, !0), p = L(R(d), !0);
			me(), j(r), j(n);
			var h = R(n);
			K(h, 21, () => B(c).stats.top_ips.slice(0, 10), (e) => e.ip, (e, t) => {
				var n = l0(), r = F(n), i = F(r), a = L(i, !0), o = R(i), s = (e) => {
					var n = r0(), r = L(n, !0);
					z(() => W(r, B(t).country)), U(e, n);
				};
				G(o, (e) => {
					B(t).country && e(s);
				});
				var l = R(o, 2), u = L(l, !0);
				j(r);
				var d = R(r), f = L(d, !0), p = R(d), h = L(p, !0), g = R(p), _ = L(g, !0), v = R(g), y = L(v, !0), b = R(v), x = F(b), S = (e) => {
					var t = o0(), n = L(t, !0);
					z((e, r) => {
						Y(t, "title", e), W(n, r);
					}, [() => X("proxy_badge_title"), () => X("proxy_badge")]), U(e, t);
				}, C = (e) => {
					var t = o0(), n = L(t, !0);
					z((e, r) => {
						Y(t, "title", e), W(n, r);
					}, [() => X("group_badge_title"), () => X("group_badge")]), U(e, t);
				}, w = /* @__PURE__ */ M(() => B(O).has(B(t).user_agent)), T = (e) => {
					var t = s0(), n = L(t, !0);
					z((e) => W(n, e), [() => X("badge_blocked")]), U(e, t);
				}, E = /* @__PURE__ */ M(() => B(ie).has(B(t).ip)), D = (e) => {
					var n = c0(), r = L(n, !0);
					z((e, i) => {
						n.disabled = B(m) === "ban:" + B(t).ip, Y(n, "title", e), W(r, i);
					}, [() => X("block24_title"), () => X("block24")]), V("click", n, () => oe(B(t).ip, 24)), U(e, n);
				};
				G(x, (e) => {
					B(se)?.ip === B(t).ip ? e(S) : B(w) ? e(C, 1) : B(E) ? e(T, 2) : e(D, -1);
				}), j(b), j(n), z((e, n, r, i, o, s) => {
					W(a, B(t).ip), Y(l, "title", B(t).user_agent), W(u, e), W(f, n), W(h, r), Y(g, "title", i), W(_, o), W(y, s);
				}, [
					() => B(t).user_agent || X("no_ua"),
					() => Z(B(t).denied),
					() => Z(B(t).throttled),
					() => X("n_passed", { count: Z(B(t).solved) }),
					() => Z(B(t).challenged),
					() => l_(B(c).stats.now - B(t).last_seen)
				]), U(e, n);
			}), j(h), j(t), z((e, t, n, r, i) => {
				W(a, e), W(s, t), W(u, n), W(f, r), W(p, i);
			}, [
				() => X("col_address"),
				() => X("col_blocked"),
				() => X("col_slowed"),
				() => X("col_checks"),
				() => X("col_last_seen")
			]), U(e, t);
		};
		G(na, (e) => {
			B(c).stats.top_ips.length === 0 ? e(ra) : e(ia, -1);
		}), j(hi);
		var aa = R(hi, 2), oa = F(aa), sa = F(oa), ca = F(sa), la = R(ca);
		{
			let e = /* @__PURE__ */ M(() => X("bans_help"));
			Q(la, { get text() {
				return B(e);
			} });
		}
		j(sa), j(oa);
		var ua = R(oa, 2), da = (e) => {
			var t = f1(), n = L(t, !0);
			z((e) => W(n, e), [() => X("bans_empty")]), U(e, t);
		}, fa = (e) => {
			var t = f0(), n = F(t);
			K(n, 21, () => B(c).bans, (e) => e.net, (e, t) => {
				var n = d0(), r = F(n), i = F(r), a = L(i, !0), o = R(i), s = F(o, !0), c = R(s), l = (e) => {
					var n = _f();
					z(() => W(n, `\u00b7 ${B(t).reason ?? ""}`)), U(e, n);
				};
				G(c, (e) => {
					B(t).reason && e(l);
				}), j(o), j(r);
				var u = R(r), d = F(u), f = L(d, !0);
				j(u), j(n), z((e, n, r) => {
					W(a, e), W(s, n), d.disabled = B(m) === "unban:" + B(t).net, W(f, r);
				}, [
					() => B(t).net.replace(/\/(32|128)$/, ""),
					() => u_(B(t).expires),
					() => X("unblock")
				]), V("click", d, () => k(B(t).net)), U(e, n);
			}), j(n), j(t), U(e, t);
		};
		G(ua, (e) => {
			B(c).bans.length === 0 ? e(da) : e(fa, -1);
		});
		var pa = R(ua, 2), ma = (e) => {
			var t = m0(), n = I(t), r = L(n, !0), i = R(n, 2), a = F(i);
			K(a, 21, () => B(c).stats.top_rules.slice(0, 6), (e) => e.rule, (e, t) => {
				var n = p0(), r = F(n), i = L(r, !0), a = L(R(r), !0);
				j(n), z((e) => {
					W(i, B(t).rule), W(a, e);
				}, [() => Z(B(t).count)]), U(e, n);
			}), j(a), j(i), z((e) => W(r, e), [() => X("top_rules")]), U(e, t);
		};
		G(pa, (e) => {
			B(c).stats.top_rules.length && e(ma);
		}), j(aa), j(N);
		var ha = R(N, 2), ga = F(ha), _a = F(ga), eo = L(_a, !0), to = R(_a, 2), no = F(to);
		K(no, 21, () => _, (e) => e.id, (e, t) => {
			var n = h0();
			let r;
			var i = L(n, !0);
			z(() => {
				Y(n, "aria-pressed", B(p) === B(t).id), r = q(n, 1, "svelte-tr1x4p", null, r, { active: B(p) === B(t).id }), W(i, B(t).label);
			}), V("click", n, () => P(p, B(t).id, !0)), U(e, n);
		}), j(no);
		var ro = R(no, 2), io = L(ro, !0);
		j(to), j(ga);
		var ao = R(ga, 2), oo = (e) => {
			var t = f1(), n = L(t, !0);
			z((e) => W(n, e), [() => B(l).length ? X("feed_none_kind") : X("feed_waiting")]), U(e, t);
		}, so = (e) => {
			var i = ov(), s = I(i), c = F(s), l = F(c), d = F(l), f = F(d), p = L(f, !0), h = R(f), g = L(h, !0), _ = R(h), v = L(_, !0), y = R(_), b = L(y, !0), x = R(y), S = L(x, !0), C = R(x), w = L(C, !0), E = R(C), D = L(F(E), !0);
			j(E), j(d), j(l);
			var ee = R(l);
			K(ee, 21, () => B(te), (e) => e.seq, (e, r) => {
				let i = /* @__PURE__ */ M(() => d_[B(r).action] ?? {
					key: B(r).action,
					tone: "idle"
				});
				var s = iv();
				let c;
				var l = F(s), d = L(l, !0), f = R(l), p = F(f), h = L(p, !0), g = R(p), _ = (e) => {
					var t = r0(), n = L(t, !0);
					z((e) => {
						Y(t, "title", e), W(n, B(r).country);
					}, [() => u(B(r))]), U(e, t);
				};
				G(g, (e) => {
					B(r).country && e(_);
				});
				var v = R(g), y = (e) => {
					var t = g0();
					let n;
					var i = L(t, !0);
					z((e, a) => {
						n = q(t, 1, "vpn svelte-tr1x4p", null, n, { sure: B(r).vpn.sure }), Y(t, "title", e), W(i, a);
					}, [() => X(B(r).vpn.sure ? "vpn_title" : "vpn_maybe_title", { network: B(r).vpn.network }), () => X(B(r).vpn.sure ? "vpn_tag" : "vpn_maybe_tag")]), U(e, t);
				};
				G(v, (e) => {
					B(r).vpn && e(y);
				});
				var b = R(v), x = (e) => {
					var t = _0(), n = L(t, !0);
					z((e) => W(n, e), [() => u(B(r))]), U(e, t);
				};
				G(b, (e) => {
					(B(r).city || B(r).region) && e(x);
				}), j(f);
				var S = R(f), C = F(S), w = L(C, !0), E = R(C), D = (e) => {
					var t = ev(), n = L(t, !0);
					z((e, r) => {
						Y(t, "title", e), W(n, r);
					}, [() => X("not_enforced_title"), () => X("not_enforced")]), U(e, t);
				};
				G(E, (e) => {
					B(r).monitor && e(D);
				}), j(S);
				var ee = R(S), te = F(ee, !0), ne = R(te), re = (e) => {
					var t = tv(), n = L(t, !0);
					z((e, r) => {
						Y(t, "title", e), W(n, r);
					}, [() => X(B(r).rule === "exploit-probe" || B(r).rule === "known-bad" ? "atk_title_probe" : "atk_title", { type: X(T[B(r).rule]) }), () => X("atk_tag")]), U(e, t);
				};
				G(ne, (e) => {
					T[B(r).rule] && e(re);
				}), j(ee);
				var ie = R(ee), ae = L(ie), oe = R(ie), se = L(oe, !0), ce = R(oe), O = F(ce), le = L(O, !0), k = R(O, 2), de = (e) => {
					var t = ep(), i = I(t), a = (e) => {
						var t = nv(), n = L(t, !0);
						z((e) => W(n, e), [() => X("always_blocked_done")]), U(e, t);
					}, o = /* @__PURE__ */ M(() => B(n).includes(B(r).ip)), s = (e) => {
						var t = rv(), n = L(t, !0);
						z((e, i) => {
							t.disabled = B(m) === "always:" + B(r).ip, Y(t, "title", e), W(n, i);
						}, [() => X("always_block_title", { ip: B(r).ip }), () => X("always_block")]), V("click", t, () => ue(B(r).ip)), U(e, t);
					};
					G(i, (e) => {
						B(o) ? e(a) : e(s, -1);
					}), U(e, t);
				}, fe = /* @__PURE__ */ M(() => a(B(r)) && !o(B(r).ip));
				G(k, (e) => {
					B(fe) && e(de);
				}), j(ce), j(s), z((e, t, n, a, o, l, u, p) => {
					c = q(s, 1, "svelte-tr1x4p", null, c, { leaving: e }), W(d, t), Y(f, "title", n), W(h, B(r).ip), q(C, 1, `ks-badge ${B(i).tone ?? ""}`, "svelte-tr1x4p"), W(w, a), W(te, o), Y(ie, "title", `${B(r).method ?? ""} ${B(r).path ?? ""}${B(r).query ? "?" + B(r).query : ""}`), W(ae, `${B(r).method ?? ""} ${B(r).path ?? ""}${B(r).query ? "?" + B(r).query : ""}`), Y(oe, "title", B(r).user_agent), W(se, l), Y(O, "title", u), W(le, p);
				}, [
					() => a(B(r)) && B(n).includes(B(r).ip),
					() => a_(B(r).ts),
					() => B(r).forwarded ? X("forwarded_title", { chain: B(r).forwarded }) : "",
					() => X(B(i).key),
					() => A(B(r)),
					() => B(r).user_agent || X("none_sent"),
					() => X("view_log_title", { ip: B(r).ip }),
					() => X("view_log")
				]), V("click", O, () => t.openLogs(B(r).ip, B(r).action === "notfound" ? "notfound" : "")), U(e, s);
			}), j(ee), j(c), j(s);
			var ne = R(s, 2), re = (e) => {
				var t = av(), n = L(t, !0);
				z(() => W(n, B(r))), U(e, t);
			};
			G(ne, (e) => {
				B(r) && e(re);
			});
			var ie = L(R(ne, 2), !0);
			z((e, t, n, r, i, a, o, s) => {
				W(p, e), W(g, t), W(v, n), W(b, r), W(S, i), W(w, a), W(D, o), W(ie, s);
			}, [
				() => X("col_time"),
				() => X("col_address"),
				() => X("col_outcome"),
				() => X("col_why"),
				() => X("col_request"),
				() => X("col_browser"),
				() => X("col_actions"),
				() => X("feed_note")
			]), U(e, i);
		};
		G(ao, (e) => {
			B(te).length === 0 ? e(oo) : e(so, -1);
		}), j(ha), z((e, t, n, r, i, a, o, s, l, u, d, p, m, h, g, _, v, y, b, x, S, C, w, T, E, D) => {
			Y(tt, "aria-label", e), W(it, `${t ?? ""} `), W(st, n), W(lt, r), W(mt, i), W(gt, a), W(en, o), W(on, s), W(cn, l), W(ln, u), W(fn, `${d ?? ""} `), W(hn, p), W(gn, m), W(tr, `${h ?? ""} `), W(ir, g), W(ar, _), sr = q(or, 1, "tile attack svelte-tr1x4p", null, sr, { on: B(c).status.under_attack }), W(lr, `${v ?? ""} `), W(fr, y), W(ti, b), W(ii, x), W(ci, `${S ?? ""} `), W(ea, `${C ?? ""} `), W(ca, `${w ?? ""} `), W(eo, T), Y(no, "aria-label", E), Y(ro, "aria-pressed", B(f)), W(io, D);
		}, [
			() => X("tiles_label"),
			() => B(ne) ? X("tile_stopped_m") : X("tile_stopped"),
			() => i_(B(x).stopped),
			() => X("since_start", { count: i_(B(S)) }),
			() => X("tile_reached"),
			() => i_(B(x).reached),
			() => X("since_start", { count: i_((B(b)?.allow ?? 0) + (B(b)?.pass ?? 0)) }),
			() => X("tile_checks"),
			() => i_(B(x).checks),
			() => X("checks_sub", {
				passed: i_(B(x).solved),
				count: i_(B(b)?.challenge)
			}),
			() => X("tile_blocked"),
			() => i_(B(x).blocked),
			() => X("since_start", { count: i_(B(b)?.deny) }),
			() => X("tile_slowed"),
			() => i_(B(x).slowed),
			() => X("since_start", { count: i_(B(b)?.throttle) }),
			() => X("tile_attack"),
			() => B(c).status.under_attack ? X("on") : X("off"),
			() => X("tiles_note", { duration: s_(B(c).status.uptime_secs) }),
			() => X("chart_title"),
			() => X("reached_title"),
			() => X("top_title"),
			() => X("bans_title"),
			() => X("feed_title"),
			() => X("feed_show"),
			() => B(f) ? X("resume") : X("pause")
		]), V("click", ro, () => P(f, !B(f))), U(e, i);
	};
	G(ge, (e) => {
		B(c) && !B(c).running ? e(_e) : B(c) ? e(tt, -1) : e(et, 1);
	}), U(e, fe), _t();
}
of(["click"]);
// src/lib/Field.svelte
var uv = /* @__PURE__ */ H("<p class=\"hint svelte-4fnvw7\"> </p>"), dv = /* @__PURE__ */ H("<div><div class=\"label svelte-4fnvw7\"><span> </span> <!></div> <div class=\"control svelte-4fnvw7\"><!> <!></div></div>");
function $(e, t) {
	gt(t, !0);
	let n = ig(t, "hint", 3, ""), r = ig(t, "wide", 3, !1);
	var i = dv();
	let a;
	var o = F(i), s = F(o), c = L(s, !0), l = R(s, 2), u = (e) => {
		{
			let n = /* @__PURE__ */ M(() => X("about", { label: t.label }));
			Q(e, {
				get text() {
					return t.help;
				},
				get label() {
					return B(n);
				}
			});
		}
	};
	G(l, (e) => {
		t.help && e(u);
	}), j(o);
	var d = R(o, 2), f = F(d);
	um(f, () => t.children);
	var p = R(f, 2), m = (e) => {
		var t = uv(), r = L(t, !0);
		z(() => W(r, n())), U(e, t);
	};
	G(p, (e) => {
		n() && e(m);
	}), j(d), j(i), z(() => {
		a = q(i, 1, "field svelte-4fnvw7", null, a, { wide: r() }), W(c, t.label);
	}), U(e, i), _t();
}
// src/lib/Lines.svelte
var fv = /* @__PURE__ */ H("<textarea class=\"ks-textarea\" spellcheck=\"false\"></textarea>");
function pv(e, t) {
	gt(t, !0);
	let n = ig(t, "value", 31, () => oa([])), r = ig(t, "placeholder", 3, ""), i = ig(t, "rows", 3, 3), a = /* @__PURE__ */ N(oa((n() ?? []).join("\n"))), o = JSON.stringify(n() ?? []);
	ls(() => {
		let e = JSON.stringify(n() ?? []);
		e !== o && (o = e, P(a, (n() ?? []).join("\n"), !0));
	});
	var s = fv();
	(function(e) {
		k && /* @__PURE__ */ ma(e) !== null && ga(e);
	})(s), z(() => {
		Y(s, "rows", i()), Y(s, "placeholder", r()), Y(s, "aria-label", t.label), ah(s, B(a));
	}), V("input", s, function(e) {
		P(a, e.currentTarget.value, !0);
		let r = B(a).split(/[\n,]+/).map((e) => e.trim()).filter(Boolean);
		o = JSON.stringify(r), n(r), t.onchange?.(r);
	}), U(e, s), _t();
}
of(["input"]);
// src/assets/flags.woff2?inline
var mv = "data:font/woff2;base64,d09GMgABAAAAATHUABEAAAACz0gAATFuAACZmQAAAAAAAAAAAAAAAAAAAAAAAAAAIsZKI5F+P0ZGVE0cGoE4HJF6BmAAgRwIBBEIConcaIbuIwE2AiQDmgALtAAABCAFggQHIFve/JED2WR4qY7IllHRvM4hJvm+oRaAFrsqYce+CHerMqI4Aqhg42qxxwE45MOQ/f/////nJhWRLc0xabf9++GCCqJR0ZkhBVVmqxZaa4Xe0Fq13jB6H6Oru8lrOW6hEmOaeTc7rgeVqG50imrwg5439on5KQkjYdyjgzMaHjjDqPDooeeyHr9I4f7VseGO4o/H8o1r+UY2fJ+Y8xbqh+pJreVz8bjYS3wVW+0oQSL6FRxyCwkrnC9RHfykPqle/MWvfMMGCevc/YThTiU6uS/YMfoRqqDUom1Qm0pUy7t+iWE5ChbZtPS9NpKwqYNFdubPd7LS4rWZrIaZy7BC1TT9of64fwuupDAdHERExAyHxHeYSbe5j/gPQS0IFlHUgiOI5z8qdZEzkYqGpCjBihYkcYfKD/T3WNA/ShVGLGhXrCHHl70LHek4ojB0OS/tWJlY1zr6ZW8HucImLjO/5SBo7kmHSrIhH1jXb+gulkRBVGL/EDHKoafCSD/rpWd/DhTeuE26DLBdN4ShlEEWuS/lAelWs2lls5sObCCNkoQS6KGZQCB0AyR0D7oKFgjVChYQTkFsDQtWeO8sDfVebMhZSkPvTq9Y6lWGaG73/+zogYA5UHQGTGFUjxK0cZRK94hNHDHBonpUjuqRAykLY6SijQVmodBTY793e4eoV0ukT1OZbipZQxFrZAiNZlIJlYF/iDHmf6hf5wgRkieYe1S7zhpLlouFstBE6+AfnsPffX/hr463SRNNJ7YJNkjna1M0XtoWyADaVrPYV2Ekivk8VqMXnVxV4lUVNmLlWo2XMceTtfVV9d7r7pnZ2X3dPTObALt7ZgOg2JN2FwSdsIGg3MxsIKk3u8sChtMNLGA4ZcnGg4VsOKIBE6CgFzwxoF76p4j5/GeIF42BbaN98BzJqv5rJFM0YTT5zZOHd4txoVRTtXVtxVBs7ubmpsZT+AD/FcAAFe1m5164gCChJtbc4wlKmxg1ShW1BNfJYnHi9r75m25wR9k2+fz/J1Xt3vf+HwAkZf8/A1AlSvbPACBlOWVmAJJOH4Cg5JICEJTkdBbJTnGyIuW+TZIdp3qPip1SndqdbGlpW0vn8WX1z87tTPt+QjzBGIRCEpRByGWVCCHxbC573rln2ZIlua233u7tvlZ+TSm1wMAgEhwUFMKCg9otL3utpNvuvTuW3jMMNE6cnVlA7OL8IuUvlppGaqWWDHec2APtIRXlLpdj0bSxU+56km8NoXC6CeFQKJqgAGBgARAkAEHBTzp7m2ln8rsHAkNAYMn+vARhkDSXc3VRsU1rtXI7sHDH+zfH3FRAZR5eHeHqQKppj7RfAIfzQ39vX3V2s6pdLjD84We7YQnA7ht0eAMnqZRKqVTq9gAZGpaAh8Il+H/+W9nbXvvcyJL06NzIKrXM90YKbI7IkoEzU08GzJJa5pkpVasHsGVCtYn7eQjM+DXIdG+v2vcoawdI7k0VSqQcXiBF2eqcJmaSeD3cuH3dj5stsMU9s0MVJNJhAoPCC8mh88QfYge7tfDSP2QGmVSEBTsNfnjGKUCiwf//L+tnaxN7SFlWkdt1G8dCqpn8ThepyDVFCn3Jj/ym1Q9J2MEhJAgz7+dHLvKPWRGSxGWhvnBIjEKizZ9/U9X1A24HqoGucKdSyVQqydtlTelz+jJk+vcPBP+/zxPvDiT1D6CYA9QOhMoBUAEIyqFCPz+695TSJxxI+gEklQeQLoDkArrVPqa1qU5TxtGl1S0Zpt3esibzGl/c2+y9H5UwU6ZEGFnq6GO26pqTOBwWuZaexmEkRuKk5nSatP6Juxn9RUF18ZB7Ol3nRgW0246TyFlFYwJUCov6/5tpvemrBk0BnC8VOcvzMbMy5LeYkQNlco6TCxVECn8Q1ruvqrrevVXorveqQXRVA4OublDoapCD7gYpopuzv0nKgMQYrueXnb+hjIuMIxrkigD5DYh1HK6dmW9dZFwQyfrIZUqiDRXGinwkqQtJI6n9B+hgmQimeOYwxvybn1/PZFvJfG25m2vDEERERCSI5Ho79sc/n5kaU8d1IJ2EKBW/7+3ux//+P6Z24MouOV+eXXZIiEFE+CIgod4a9zLnP3DVbj/2Y4cDNyoKFXbGJZcLZZS5skBF/iYuDhQto0BFlhNUkDU0+UPm/P84a8fy+S0doBtcE2UlIePuAgsAWQ4ADWgfR91CAiCdRI7yByUaagy0WOhxMEIxw7DiYyfESYybFJozXgSMK5wcn5KAmpAHES9iWhLepHw50XMWIPTfcxGE2ja6NLZzJ9oOQQTaKYx4u8TC1ScBvn6ZsP4nB9Zu+XB9pxja90oJtUct8fbqhLZPN9h+AwQ6gAfroCtwEpqCSew6AUndgkruDkxKMzCpzcOkdQ9qbEsga09h0lsmKqMPpMtEAhobBhDZqaPKookumz6yHIGR5QqJLI8hsnyR0RSIaW8CKRAEwxZKQKEImCJ0OMWYMCXioEqxwpRJDCqXlIAKaWEqZYaqkh2mWl6YGuxE1apOQB1OAjiawtRrDadBVwIacVUmdq9vALs3N8y413cHv9WbRff25sn7/V4qvz9uDY9sEKBFLkygxzXOWLZFRot83IlsjxbPjvjSQkwIT3ZmDMqhmGA5HHNmUmLPTGr8UY4lEM/xhGKZTjiWW4nCczvRlNxJPJG7OY+Fn0tYZpKMZzbp9NxKOZ75VONZCAfLYhrx3EsrPfczgmcp46ryMI+U5WHe0fM4//A8flAg8usRBCK/HzGg5M8jheXvs56atUdWaZTpz4hpJWvWAPJGWDSh8n6uHpLrJ+wr9OBWX7k9BDtpOBqpjMfgZDxPn4dZF/V5Wbwon5YVaatq5HVNvOkObXtAu57Qvhf2E0vWDuXisQI6VUznyuVLdXztA3frC697P9lHf9hnIpj47gQwQRqAMANAlAWNuFAhSSBpN+RUSZx7IJcaRPQmsnrmOpi4NXiQtxHFHKJcYFKdqFOvI+6bkMcZxHOzxmsH0+xSWcuXpVeqyKgWZVZPbDUDe61WWQ2j7EZRTuMotymU13VZfndlJS2yXYmor2LQX6nkf1WT3dWz7/rI+b6vsKfvAu3dAK72bUP270AOLFMcXA4OrbA4ehi4/DR05RS6etZ07Ry6frtU7KfUzLurxR3AxR9KWY6AEo6iEo+2L+kUueSzsZTz5FIvwdIuNxt7M2W9HUq/k8q4VyrzIcr2qF32+UZZP6Kzxtr3GX+H+sa4/n9cUN4TU2Md2R5qR6eM98rUiI5Nm+j4DLBOjIJ3cmbKOjUq3quzw3ptp1CvzwHrjTnz9uZ88U4vEO+PhaL+HI23v8bE+3vx9P69TLx/l0vt2oqJaW6zsQvZ//Fp7xQ+nQ3xT3c3qNPbfTT9PaTMZM8oM91rbBZbxeaw99gc94mx6g8GlIV9hAEf7SMOPGN+NqDFfDahxX62EGqp6ihqqepPu6Z9KH7pzurpRiN7i9K676JoFSh12LHdiJrj8v6LFimWxbhTe9HqSAZaPSnspRtI4WuWp8FMi1UwWkaiJRMrlXhp8I0Fs5IonUg6GG84HzhffH5Y6Qn4EwogEkggiFgIiVBSYXAGfOFYRRCKJBJFIJrYGBImsBibxdrMDBYHFm8LC5ESCJeIIImsFLIyyMm0ld02WeRlk5Njm1ywPLB82xSQY7PdODt8g6AQUZGdihGV2KXCbuPBJoBNtEclWBXYJLDJYKVgZWDlYFPApiKqpqCGIgeSRm5uUWuvOqu3TwNopIlpTF98BiXe4UzKZiGbjW1rpqKFqjnUzEU0j7r5NLTS1BbdGbQsAKU9xwja6eig61uw0F9ETyf9yReui4GltGUMLXd6BdhKRlahWM0YW1p80t0sQcZq1jKRsPg6kOOxX89UCVgPM2U0bGKugplK+7FYiGOpCmwrWIsDehzU6xCuw6iOsLZv66g+ZNox/Y6fEH0rA04YfGvoJz5MwQkEg2yMDje+guA00oR0Joqz7Exyjqv6cfvK8+zdcHI7fdEpt5x2m4M7HN2tcT4nM5zNgt1SepoLRYTbyB5y9bDTY7Z7ws0T7p7y8Iyn58ju2O7ycu/M74M9WJH3fG/LiF7CfuLjlXjdjsoXi5s4fv6A/cPfmvnn/tMLoDhktjcCrECrcm+7jndj3vPBPgr0SfHPYB+QfRTkG4rv/Pzg5y/jT8F+C4kE1ZGhJgo4ooJfNKhFFREd6mNAQ0xojAVNsYGEA3RcmBYK0+OBKqwZ4c2MH42gzITNStRsLITEhSZBv7TmnGppi1xCss7kIqjUc21OirKg5kahxZaQOdmPhVmW2DaavNa2I76jtogtaGcuuSe7tSdQMFLt7Z2P/b788qkj5b6N3MJUWpRqNAF1pt78NOtKq/a0owlrcbp1p1d7+i3JIL+iThlVjDFRzL69U359E6HC/FBl5ZpbxWXnnv+SPcrJs9y8ysu7/HwiNKGC/DKvMrOqYhdYYUEVFVxxIcEylbBFcEwpRUzVjY1XTWXRFM5VXnhQ3U9mvU1FZoWqqqiqo3e4pmo6U23RmUyDOswJ1JzORj5HfTEtml1DcTUWX1OsmjuXJDgmHNctJc473lprF4IW1NalCHXUXlIdJccppc5S42Nbukqru/Sg7nrKrBsVoaX1ls0wJyEr4pZ3vt+q+mquv5YG8BD3pL9P2IEG6w5xqKF6CZc++hmgTe27d77vSmzYPzxNwlcjWo36No/acLW7okPuRe90egZSMOgiFNFwOhJitHFjTRhvUleE7qb0BPVW+bL0R8tonIkQy9VjqC41pOZGoAVJsJQ8lZLSskzXzMJyXTffh4XIFrthCarMqoLasUW6KRpBrGnxpqFKJ9Ftye5IdVc6RCZMtmG5jKAqTb4Zx7ID7CbyBG4S4G8KmNs0ML8ZQGCzwIJCc4oNKTWjHF+lRdWgowb9RITHvc3pcpEMVoI4XVGCI8jDgw2sQOCEAWSgkE+qhimg+O/WEKkKaRXRKea79XWeao2axXtmnqaMnhUDGZmy/T7SSi0zq+DaanLY4KVSHqrijhd+jHF1JC/iMdU8VQ1PU8vTwTPsXh0P0CM7fNykXK4vJscoQaN6nk/PCzTwwuh/EUjaB15SZH3EHDbxwuAj4X53ET4R6XO+1l+J272pFQGLb0wdE9b9NmJbfaXUiL5pVO6kE0YXyZJ5F7Zen4TdD7J6HafsUydDp6DTkzmwn6PlRJzjLn7i6hdufotJ3Nt7+CMeFfN0eF4q5408H3/xvRQaCqNop8KtCBJJFHT5Qf5QACzQGkFVwaEQ9jP8M3SEnXHRGVEc/30A6NO2MocAa0jYosCA30QngMqiMWTE2s8P/bxudR5KiWyw6KUe53KOpCCZFFKJh8U5Eu5IpPR5iF5AaBqPpjeTgSxzyq52WRgtIWh5jgqKVgpoFan+p6wR0VoJzZbJyZGrkKchX6Wgx2HnKNRSpKNYT6mBMr2Vj1FnLEvRbKLFnlYs2iy0q8PqrOqiOCf11uBA427bm6yiJtBtY6gdw07hOWNEOqOp3Lv/QQbjMumhFy599LcfyHGds0LmS2H+qAQiLRgZphTqFe7ySMRFJyO9GngKomA7pK7cXDUYzdf3MBpQWrAIw+nmhYqW1f4s3aGjSy+qMZhtRoizl2SCYoT2YJhhCSe+V4/qB4P5IRN2Ap4WBIuiqoJDj9a1va3kcIhKEFFNEJATQtQSRtQT6SRqwM4gYFMoohGGaCYAIPq0EgMErNXOu6g6iYPY8ICQRAwlp4sKr3XTS0pDaTAZemumjzWH62fQhhm2MfNNM2rzf0KO3N4ciS9F2jJKBI+f9zCmPDQmyc40OeAB3pklP/PJbP/WIxg9C9ZaZu1LCSntQMqIRIaksoOpJmq/R32HMIlIAzHNHY7ZkbSQ0gZ70zo7gupRLI+JgxjllHEUJmCmmGHu9k93ZbTft8/CUJbkgDvoCFSPd2hWHWZzZCcw40eROgbruDVrxfDEqFEpZN0/ZkM47us/x3claD1fJH04XTWb7KrsFZ5E7RRSp/dy4OSbk8bUNqfN886zy4X7Z3F1xbrNPneaEwdL4AFJ3rwHon+3Ic+dzG+n8idbAFjgThc0h4KtkF6hZ+E1x7zxeQvfOc3Lgc6FGYomwokgkijoMDgzeiFSF4vpEq+Sb+VnvVxWSRFg6lJysJTIpaYwg8bpOKVxLZ1bGVJmf1EWt6TuZfMoh2e5vMqrG87nXUGE2MVUiH0a+3MTJ6miNCvmY9T44ul3P/mP0BgmNw6oROAxP0OlESsTVLngKoJV6vme/rV2U+cgSEdigBhGKzVUW0jt4eoQUme1rnh1n4Meu8c52JOs14tbb30b9UMDcINeJquG0hba0YQ17Neda4uXUCMRGg12Ba0x4Y2jsTYi/t8Tks0isYwSJ70JqVEZbD3TpOimnF2dONd3tmsd7nqwG9uPooWvopkuOKjhsKajQMdBBBZiUGL9cSclnJYMU85KOy8jZTtyygdFSpSpUKWW1ReimouwCEZDiWu41GUtV7Vd1/GU706Obmg9N/UjN3Db0F2E+0gPUW+W5aK1ej8hJqpYwfXzDSe0mIi047LH6IZdsmnZ01Y8p3jBVEerWm1UeVVCNTLK2/6fAeQPAaSjgHAMzDsB0HscQAfB0AVTQlEKv0FbIxOZTRTJmthZio/1wuxYEIkzJxaq4+Uk1Jmk93XgpCLci/19XjqlKVQ27cjMr1KdKqc9OmZunTe1nakvfxqUpm/RisDEtVdwggh7OnyxrU5XY9eb118hTFo6tcdMVvQb5EzV4mbQma94+/XeYiWzzLgBZIZwMzJ0yvWgMUKWUPpw2cu/mbhhwg+sfAdXsUPgmyx2nfUf1qKKVlri/ciqdrTLFG+0Y0J/fPnbcSdZd0a4y6rnGnIznpvyWs28mV1/tTIuJvkx5bO6+Y4zP6T7r76riablswHgAqMhIz26hgXtLJjCQ/xY6BrDVdjc0MBZaknGmha+5kUYeu2Q3128M2tZNGfF3G48huZjFT0S+1FzT2JxkCVpXXJrLsWkKk1KBxmWqW3xgKVzvRJoidp3HrogLuoSs8vL16HI0rHsV+foXG4wd85HugZmWRP5vPye39ALImQHV6h7Rf6g4pbFtGclejVriLeJOayM/KoIrxY1Vtvw6xJOWBq2MtyVm4pnufrWF7eb79+ggQ0ZzBpOrNwPy0PNn8RHDe8K3sbCNh5uoqs2eWqKdjW4YYhXByMzzoJqYVFDnH1RR3bN6K4LePAiQTSLeTGNe9lPlKPypECREmUq8SrParyrp/BGVdOAQMAgO4PyDeMfLrBWhLdb2jxgxgJA1G8D5v87gusKvQvJEjBxPdzat1WDfXua9RnhsSLjRMeLTRCf2EkSQyMkRsaKYuhGl+Nf8WCZnJq/ZuT9x84RtwL4lREa35x/d+vrRSaH1qoYnQBm8ifr6jHeqrtR3DaWCbSKAFZRZLZi4BUhDv5QFJmrBDJfSbeHYGYFkYUKgT9ov0Wdd8/v7n7X5TfzaplKUSp9DyqjuqJ72A336CkTrsTXyEff4japrpN3xBbfgKs9LgiaKytbOWcqeAdGVNf9Hnf3PekeShUCRUjsZR9bi233tPK2/Z51B4bEe96daKlwz49+yyWrrv5eVvV+qlo19fu5Gltp+s1a90uV7lWVpxnvtp0QOgg31OtQuJXH+Varf7/VQDJMGQUUjAsTZzYGnZcb7vfq3R92tuyp+1DP+9iA+9TA+9yg+9JgEEJoGHZfe/q+1UFyPHGSM+Mu972ulLrdj7pbHsIr9HZmx9/P+u6Hfver/lzhm7RVadttY97vxtyfxt7fxt1a4++/sm60ywHxL/mFX/mN3/mDP/mLv7N/lo/brj0I6AwKfucJkRgy7rzqtgUXw3bpXqY0ifHkUHApmpsq27Rq6aHiMmZbEhouS/FloaLiqCCKR45Ggju8HGsupsDTPErzwwBXu6WrnVe2cOcmlz4sCgtXETauMlUVRTWlNaqF6iBOp2KrZEOpylCWZ/z9Qa2PsTaoke2bwsE1629LOKAQcVyr6u4xoXsx2Dd/vi4orlOz9PN6YLlajPRgeLieYB/AEtcv6dPV/mDbjgn3ePjXGOmHg6T3SmR6Net7TfgRy/jZ0Bs1u1n1VtrtbOydeOZuNvVejj+Kbu79jS1lSx9Sy+YFL3nFa95oZdKv4BGPecJTnuk59BzLxdvOt9fQ31X3jxD6xqN9i/WT3/c91i+JD7+rX03op1mft/n/JA28sdGtE7kQx20SSdOcIp8z5FJBRILI6qeAM0cFyqDogAETljhbcVGg6PbxwMDhSwCE20u4XdH4ydTP1e232wNz43Gt9xR5ir87235SbUeUU0U1NWW7op7HHZtn3OcV93efH4vqaeIxbTyni9e8KVOKZr7Rujp753fHr1F2KnbOX3gB8V6gsqC37Xxpn3dmuIEZmbAx7prRm+tXmjnKiwt5CcIR+vgSTaAMk6KyzDs4mzQ7MTtjz0lOcdoO356lbJQ6x9OwHfeKYuXspcenp/rDvonqCoNBV+EVR20lUV9pVgbRWFk0V96FFXdu41VvAtMTo7VKbAFHXWC0N7lqCic/pKSr56Yx+nfzTb7g54I2byhn4KIpO+tMID9Aa3YCrhl08d3w75LOTp6ihqbB9Psf2Vqh4hFvJ56d8N5dCqPY3i9WOUO3Te4cujSJXdd4sLRsKi2dujGrPZTpOQuZ+yCZnTqHs2441fjlB7j68C1O2/OUkZOeUSLhv/3YvSzl72HDxSh32Z1IQ4kUl+UBRWnNvVhT9t1i+/XG2gjbUEFeL3A6tJSnGzqSNL82xdDAFdfxvXgjjpDUsil1LQeAreAOlz85rT4DlyPI/Hbw8/Ngt4srlxoWsfurP1oGb2S7yW9M2KznKHlBqHOsWaSi9BQi5DhDNF0m8XJ7+mNpoMML1sjq8PCuACbfTLVNVcF3r0tofm18UuEKrueOuN7Tof1/X/j9kv5XNeh+EhS691p5ZJkdBaEH7amEV+u/BZyddV4u/0U1P6fqbwG8b92axMtvNh0whk6LPQmKMbVrErVXCTgm8Ul53ilaPK1cXZL5TwN7XSZF3mk2P1et6sqJhbXQaNU9qu768t27Bm4hCX313GAnKRC67oQhFKXFbpDxJpE/47cyvhE6FHct00jHWzjVHerf6jn0Yg9G+MfZYgQwW0CsAfS8Rxx0ZzMqkUe8mQ4jlF3KOH8acScKOf+TcGdyVCxlG49t7J0xYOwxc2tRmHQtuQYsb1eOmM56FXBf5U4zNfQo3FR2UBdw80mvWPPduJPaMVOHGpdBodBqvwmGpKaQ5J/OncZOn1TIddQ7TWvk4MJPNizxmHO/XKB8Yhu9O0ztIYFcmOyADrjJo8Tm16o2v4Qb26HDdhvqDmHYklG0FmZb3bklcUno7KbXd9obvbUs5EHDEQ6+u4RVHdMp392KKpwYkVWAcQCYmOFh1CpKb+IEBQRX7eQuOpr9lw2iXwlo8NLYsbb/NgwanD281t3KL2SE3tljBiBil5ezuHXmwir+borzWuZmdiMOvKJyOtjgGjgawUeXOzCYUsdtGBuJkxU/zy3L5o6oA7S4VhMqeFMppGJgchT7XwTJJ+w65SmjONlibtdQQwPHdMHwHSLllQSBFDsW8YUXaCJD6bwcvDtMmImTNT+P+aPQ2PYZPqIfJ4VcrPV/QziTtjfluIOwdSdYKsrowgVCNnpUnGPYWrjt3NTQG0kQuZ9EW3pMmMy7bTeoSJlOZQ1cPG1PMFNwKGcHhRnfCB8amL+B52RKfnc6z+7Ipz13aK+fSZsjv1z9GNbd3rnCA8SzgrpWFX3mH+fc/RLotoLn7ASX7F2Zt9GCD7MFfkSaU/JgXgkWBz+K0CbpPacjr/iaGnHstT2pO2lz7UM36UvGXujFK3UX6OpWYMIxcxq1k491oO3DxnRra6qvIdeCwnveKoZPBwHP2p2S0UdVY+fEmYd0wN0rW5BOp8t+6CbNJHWTsdC0JdE09HLRgwpg/oxnlA3o7Fpsc1w+j7yP7IfQr0vJyuMSboTeUn/olxJsiXynrRrzX2Zkoo8JlYmQ0ArUerNNx10q7yIekR6KXWw/BDCS9Ga94qxJA9lpOrQe+Evh+UZhBYToT7I1vHQ5KeOh+afpG/VH6GwA0qASQw+2oa5XLd99/kQSk5enxqETICSHMUsh8BBZkf6AD3bP4M6kncQyKUFwC0pI3wlluNvUkcYuOn5lzbU5i06yUxx4dwn9+35JevhN81Fqxo/c5SypNUEm9r8AXaeCChtRMk2dBwEmvRuagMrOeEAx+Z6muh+FXq+u8Kv4jKc+7nR3u8kdllImGztxv5eoXwku6QE24nwHqCDDcp0wMmXLDWQLxkRe1gF0gXBhgbgsABJMOQpZcxnUpvemFbtWvW1zHg5IKlzPrOYeRCG61YDSZRep8iMACZKL2zURHhLDc0BPWSQlktYFTIKnJ8Av35EKXlmG5ExbKHDJH6BNjE5nfGAgXXMK+IwmJiSzLrzO807gLG9w9lgj5T1jWHf7NBfc3cFRuybz14+fyFbo8H6RuZSJnB1EJdZ92g1/aV3kwDJ5YwpaPBArACptIRnQXlqgxf1u7PwXLG2bSO92wcOeh3ziHEGQi02b3vKSk5IAl1jz8jUd62+y7k0s+baMWVXwjrOL3iItWW+un0eDQddyVP0eoEnuO0DB+CBiI7lmP1lc8o9D/lNOcgUkJjUR+kwHBf8Su7l6EEALqUl104P7gxJ4fPcL8IYFs8yd/JEE/lGDQrEKAq4OzxxAwBNJwQTkOl57nP6qu5wdFs6lrJ7ccA8fsAFFy5mKM5SvT/Sg6z6diXoexfBgEtH/OBHTdFQHcYoFyqGDH1w51dWCcu55Wl1eLhxyptXFFPp3erb0zeAdVqjlIbL3csB2a4JV7yENzfb78Ar3Ki+yt1IZ6sOduA5aAwTAb62fcwCA39XG/gP6/0sb5rS7fzEGqoEOOArvwDnCK7h+eK/vPYxs1DCHchxmOo9hfuUffLY/OvjoPpHwiX4S4VP17Iav9KuBr9XrAF/31x2+9e8h+Pa/R+F76+XDmtUedqiXYH90DU5zEXAmM4WzmAWcwxzhQkeDYy4WQoAZ45wOf/zpiA3QcPC5Ej2AP/8cFAo0sJJQxzcOePy/DL+4qk31NIZGKinJy/Dj/uQ8f7ySb+U73tg+6coc572MT/jnzOffl85X0pfNl/dXPF3EBK4GU2VMN1uH+YoWudSgFa6xxn1ImQMIcyci3IUo7kZUBxGPe5AS9yJ+dyDc/YjuAcRwCDEdRgKOIEEPIuUeQiocRaoEnS6mydmazZTT5Xw9lrjMUldaaZ0bjdrhdvsvA/HfAQTvEMLvMCLuCKLcUUS9Y4h2xxHPWSHeO4GU3EGEzhopPRuk7GwR/bIQ47IR83KQwOUioctDyi8fqbwCpEpAllpXr7fRNnF9K7KXgDs4yi7ewk5uldvkdvx6w8fd3CMMO4NxH2D/hsQDuCOCeCcvuQt3RwUeBLnndxUSQjAGHKiHSZDAD5XhR4T4Z3j5Lyr+m4T/wed/u+YeBJ53FtQa0WgMd5WxzmRcEnKaiaVid4M+ud4ovESRdwpKcSoZZB4xr5hPzC9WJgsDTKZ/AFMgBa1wLhRgLlwIC+Fi6IdlcDWsAhvAzWAL+lIX/uoofwsuzzHC86HISV7yAk8R4kUvkf9zkpe9VF5xSa+GTq9xl9fl79Mbjf5fV6V/PFUpg5+Nv4rcfLD49nOtc/r3A93V+1i1du/V1Jm7izFKJM1c9VgbZlbRkuzec9KM7XV7GXcx2Y/0ZRutxDG7roU2tuyrgtzzJrYswnpOvE1oE51xM1Ry9qIq4iSLc8Hi/Ri48Z8aaofunTZBL6Dd6r7BZZhmLv/6899eaiMgUyIX8TCJ/UZqnJRz6lwUkSaZEg5yK41cZ6MwSqOqbLETP/OwC7uym8V9wxPXBFdnRwdrhAxmkik22KNKZ8BsIciJTS4wj5T56BcxKQnVby57j+quTRh2Regnkf9xtwbynXyPvg3by31U3C9YDvCgSBzijRZH5zHjcG99d7mXVxjzaheupZMgnLyzEFfceanEZtW2rDPbWj5tfRcIooCHjAIZBTIK0IaH2mYlW8ouEEp3gVBWSkaBjAIZBTJ2gVBRwMScWydfx51gJ4/OHttXPV66fZyXPMEnGclT+MMGs0/LM/Ks/JF/4iJ/xl++LBd/DWsVXyW0X3f7DY58y+8E8Xv+z/7QZUpSo4bBokYFLWrSaLJ7oileGp3FYH6Pkih916IMZjFao9Yj38u5oBfnRwDYl19FQOnHxoD7o0GWvzRuqQqoV64GdfnLDcGVIh50n8xaF0oyqjNn52pyyl1CCgnJBQBlAJD34QLklIoAWCD/ZLP5L5KijkPrkDoP023d2u8J4v9/i5HDESj3KAcAkA6lfAUJyqSEklUv5gSXtgPGCvlV6ZKdDfLnC3QDcIFWotKEoJxyXBnPeNyYxCTkTGEKCmqpQ0kjjajLZvABuMMzR4Ecihxo+yEV5z+y+51z6w/cutHZ/+qqQ/kPa+a5Mup0HV3SCk6QJyKG0ruRi74SoWsV7wjBcVbE4tLQ50qo/LPh1vDLLCHXZILAtvP8aaIaQj1WkRuan1VxRGBT6AdTtJMq0LKZ6DEQJUFBGhRl18kKOvi8gBolgRfgqd7nyJEPKarMQ7NdFEMU5iw2AzC01gkKDSOIu+BmnegkPrMUQtBk1cm0fbUJY4rmMZ1Byk1SgzYheBhYyOeY1YZmoxXWD2UFMxzjBCywVFe2M5I/pXHE8q6WpJ99c4ft2Jz8h/Go2KTzWwusSjJU3761vNXkzouq9QAwbHvFWpmWgm3ZdQMILNBWgqdLxyyhSGg2qc531mDu5i6bKDG7pF10Vcql1hmSxayycAmCXGMOwXuqU8TcgWAUQhynvrkmGp4+JuRqHcYOZW1oJgWSEaugUDwDprcFEEZEVF18Di9rJJQYdFFBxCnZ7ONBTkRUy+IqN3MqySZFcSSb/yNzfI8crkhfThGMiNNO/Mv8i//jalk6kmGqLiGMix/HH2GOjIJxcBVYXuUMJznjFVRKNRNpFSxNwIVhgjyWDKRjTMSSrqYvn9IC5kSqtlXp3WYIn9qwlcurcGj7baD1nWccdhUCqZIBIfvCpzkoygfTQ7WtpgriLAU1oG2ePIVjSNmtHxeDko+kQ04IjWJPsO/5VfBxAa2WOL6cum2j6T95l5WwM8HDjeGj5Xjo77alT2gLY0tBqVoO1fwXjzAfX640izY2kKbkMBLyD7rOZQQD+wrz6Z29eVrfh/Y6dbm5wUq0B7BPG/pYtYbMnco6YkNNF/7qYaFHZzlTUWctdD4P20qZPSX4PEA3NAiA4BpuANzcISDTjY63EJ8FhBGWcwjFtiMMd3CENTRCsW4zyBRGexLOZb7OBM/w4yPFrvIqpcFclIhQV/QOzjkJkmTtj/AS09QGojtYmbk65nH/THh02i8p/88uiTADMxcBkKv+16dFp7vdDqS+cd2uAO+fUfbr+u7IHInCnBaplB2iQ/FN+nyKnq3NBXEpygxapQEt0EqIPB/c0f3SDLmD66stz8v84pTwpQC9wqdf/ESNBNDMwwueBcXCU5TcHrJE2IYhBYDoAMGawg1b71OjpK4VBWXAcEhnPfP/5UECFntGHMrMr5zIgo2G3PIcp4wFKj69RIkojzvvjI2OwJHGNDI7BtHYuslitoH5qVXL8Az4KdevRxN6IPgcpjDD00HSG80bRTFbS/wW6vXOZGVCkOqhhhiCIKzAonv0vJZS2+wehZT01FZ9TCqWtA1FxzkqbKNp6n/8/PCc4WlPIektwN99S+ildlIUhjeUYYGi6ibjChbGEMeN9xjaJ8AQyoBJbUvOR/6/fUIRn2YJws+A+DTmhpMHEgBdTk1C8jQozrk0WonH/lX6ANA7KCPQpmHv8bjCl9hhfKYX8gw6h2a8FK3wC4sk0a233WPTZC+YExCSKlqENKkpTXjxsi35MpQy53RuPDM5tju2WahFnSg1V8dZkbHH4yiX8pFbsylBEylAqAelkCfQyE2Gy4x6Fv2Xf2ZQhG5rb2OafeNZCdtf+Uu0l+gbcRZDYJZdjYWneS3nwzq63f2Dd6Ullqc+W7FIm9LTZCAmuWUONG9Bjn/ZeNrZHVk6scbZBoJzUABKurzPQVOIPpCvx+WRL+IwTcbjzUteNrJXipIUJkMDAQa2FeyMru/sg4A53atEU4UViVIPBa54tcy3JpHf9JZrX/bEmRO3kCMEhxY0xsYo7JdKzhgiFR5ao9xeXHcFz21P6dI3BJmA9ckG0Ldt8humpvnZD2f80mc9WxQKeTUVR6a9RcwYaQCS3PVtS/HIAkIU8BBV79cyfI/MqvyQqP7a0Ivg9KlPeTIKRSphRWGq7nyMQLLTa9jzTU1eSOzFY+1F/dfzmYeiDqX447EtOg49733/8zn2ve/9wPNf+IHVQfWj11uGVmGMGNycAaW9EDuwJbfdZNq33GQWEFU5FnwFcTqNdUDIm2jMQWtRuWFjrDEmbThEgFK+LM3TyLISROKQzAKg0+3t6RNaCGFI48PNLVQ4TMu2DCGH7g/wu4/5s5cu2KRKfwXPnhmJ2SOidQFaU1u1ik9BQgJkaPUcImNUm2vWHIyytF0pOY/T0C9l4kqY1yl4XOAKhQ6vPfEzYQ1etxSg2VY9O7t45NFzd/no48j8ZwASEj3zOJOhIZM3AFSDYoZ4Nt7VN28vJrkeXgDAfwPFAIfNQq5aTx8MdaOQEAJhOYcGkP7/6h3Ai47q2ejJU9phz6LYK8BGIDKb2YkPNmPJGMjtDIzWjsvo5aRBG+OtN0dhfiJERDOsrPZRjMq+CzYG6GDZYwCx6X8qTETA5f+I9mEUQotKjXuWA//Lb9IPvKc9lOm8nuErXg35f/JmdB42cz6TwsvElRgORIJQrVMFBlgbBdu5EqhmzhiKifgC6/a0eOtnfINSY81pDgyAN9huvr/2JPTZ776NeRgQ9tvv6zRzZNpPjz8s8bgdz13+CfATEnlYfje/l3uIj+K0DF95+7shHg5bbAaXF3FxHvSlTk6MUzgxxjTgg2MnsbeLFon/MwP53ToqLzMmkDDCotwIL63MtYZ+UXHvVJ7Vcz9O7IYX5dJ3qTl1mmLMzTvewAzEKUJWW7AYAwmcY2k/W0fkmVh86lUE3qtHVHubp2K5Pr2dHIyti2TVzd0VMf7Bx52qR6cVgC4/aHoGww/oU1okuLyaPD2arfXrnvZT+vpXJSy1JLoseHrgRFL7QBzYjzw1l90sFBLglxU3Ts1ZtDNF+X35fRt8jY/iUSaCsY6HjhV7YmnozdH71F3tI4MkHN0CNZxQtWOiRYKH/BA5DwQW9oCLF6FbwEwc2Oe959UWBSZK5iDD4RPvQJj8pMlT95P4lg8/o5WaK9ETL2rGyuu3ZWP2O6UZLdkx5G2ndScYg9c976dx6ObDMN+GYzzxNcvIgW6LIDSSMIBthtApC3MtqYVcS6jBfp8dpem6OLWbor1xGxQXgOT5uPOaH7+pwsQE1hsHvIfTL57t26PntLbMUdatN83XJuSFm+Oka7yz3JLxWYj09i7e3+fi/PSBzwFs51uOkYTijGhcIMJfN1GlZxFvD4c5uC2r5uVj2vfD/0P96cMyi5/ZzfwFbKQv3Vb7uZnUU9deHImJC5u7l9Tk0uYTSBzc2E5S2iZreXz4W71unn1u4le64w27vbSvBb3nQXraW+gbHtde+j2uO8XEJcePvPjx95w4jd+N4aXhw5JrJGqJbz6n+NQYqabBo3mnxO4Vu6P3hEuNT62ZOlXDeNiY1FFstuy5omWv2tvCD6lhM0nMbfuhaTrULRuPaF+rwpe4OY6cKDR8lJcGh+Nuy1DJVRvH/32SherFpaOjvYJzL2EN3sBDB/Sy4EVjpaQRw9KlS7yiqqR+ZrfwTg1ewd/e1JZFwyHYAk07jhCVuKONhyklyVAqrPBSyxUNRcfRp/EoNo3M6L3Np+ScJGMMhFf1ekcnaSHR8opecdQyS6EYGe261oqDrmVpiZyDS8ODRAsa5cVD/PfUrsQxI/XJOqb4is1Ba2hFsPm/FR6tynyoHmrvaalSVAaFXrtlLgK9vaPFFt57DN9H44ExkjQd2S4FKuJPeeldUmgE8TTRoDG3OcORvbBH72lb03cFdyT25Pam0DA3WrT2fRL+reAr8/2ycP4Qv6sKJQtQktjaFzPH6mIavScC/C3NhH6yJf2+IQAI1YrK2eM0CsuRrntedT/FW68Ezj2P8+XQOCkUU4W4uoe7Xmzj1Msnkb7dI9dpoWweSrs1/CEslbQuab+yo67V3bhkyDJ2CNxbfnWScOOYMqNlGg3zu7t57dKAtdNJdfD97L2oTmM8wJNRjE77FI7arUiNkKwBLowrKg3cC112DJouoj+2VJSj9AgqSt3lc0FiBb3Stexl7DTi6cVjWkZotOTIbTyGa3RpDL1gCkwWnqwy1agcGXqp9t9HjZngUeY1vC4wvhXGM7D4iYGfHpBv6/jhfLZMQaHDc/KHYogFGi5MtEHvSWYnGPwjGDK2p1f8U30190fZn8lPHtdLy6ExvHytzThW+N4DvK4fJ4nzB4K6CmijIC/Uur3FZ19l36mbaLHJ72xtcT2aroPUYtND+Ovdv/xO6BtPap9Va/J5/Hz0JmeuweUzZc4d6rK9td9NwKEXxbTjnpqHONggmkNpTVMrM8rvozCftKlTS79GqMPDCpfXxQOlsnutaWnTpXnmU0M289YvNQbREu6p8veDnB7TWO0wIBugf373SlYSpdWhCRWnwzRfa4nPoauX29Bg88Wn7vIwqqB85eTA28V0dmBcZ0B+MqH0BT6Pk4DK+cAtGIVmwl2+ohznd08Y7ynfscOe4JEWBqIYSu2VBOpIMslYM3YlwzmnydioKwXz6QqxZxm+ANsfLOaGt8gfsO6vOipenOoen795vGt+Ia/sti/aeSWPyHkng49+pRrCbZkPUctRpsdljGEZvUNhc0vYITyfKWcPxqWdpz6gay0/zqnjxTOvfC0R3R2CNUwpeK3ypDUMhRUBG2kqcQ6tNJx6OuwYGbp6oSjSrhlhoQ1jUAeh1YVjxtLa4nlcZ3IwM7BNLBMJTdN71oHI42A+SD7L4FqBOsqgGiYA6a0pXDiMTe+XvUeG64J3o7GQKwMb5sD12IYm04qvNo6HpIcJnbCqt24WvKJB1MY8LJunzqVhwxxs2tD4aV05dtJuWwdHnuTwqmX8ZXlo+ELR1lqnbDTWpo62nXZlAy1JEix8UH2a91fMBKCqlyzYWgFcp5jiVDvn4spn40IbqLd91UGdMghk9cHsyaVu2XtsFi/Wae0CK2ViFAsmBSlwr2ynHGeUfE3TmOEou2H5Vuk1EyFTXAgds1rH+zAUV0fNTtLyjb12yLKxB28Ujwm9vznl+fqyfye90zYUQh0wULZ9o8YSYbAXFsCOGqs/A4kyvx29tx2e35z0j/eH/r7/iuGPzx99cMYDSHcI/Nj7Jwx4WGoPWOEt2lckDSKntClPe+b8D7F2g++TY0b4PU8DEIjurjo9MmaxZZvN1lJHn+UHIgHYft+75mPOy/SyrlYoCxvVsZh6DveQQZ8JrTJ0XMjxwcpWtnXSuTje4l+5xJjwvec4l1v6n1JrEsnXlkmCk0AHNVgpf5m8W2Z4DkyMxk7cXrD5lolVb8dwicCE8TxSyJrqQyIVwfMzFQ2wGYsnS6G3XEhHd6pOF3emRlVziaGJYis8dYkljXS2G0Zdhq5U2BzOm1mlYEpO5ppHodg7La1txK7sajxIZxYk0aBMponLVo6IpqbsWoAdWB8rzvOlS+/izWASP9AAYN2CKnU02Z3hw97Oc08fdE2EKkZ1fMits2X4ARzTWjeSC1asrw0hyg2amsczX+LH+mAjv/zb9BJbNiurn81dqLGx2PFjzLGRKr1SHqCINsVHmUtZLJYlOi4mSumvUgTKxxgtkcUm21YrzV4R0ZrZWXZ71OuSjL/lvXzn5K4f9f0uG9MdSCS2G/oDgtgQI/bk9FRpXF+1TYdENYoUMEpaX/DfOIUvPuVcNYyLRRRDpeBDO/dG+a2f18yJDq31OFrtqaIFF6kXEPNW63stY69RawzWWSiKw0uW485LLatk9RkR/rHlX83eqzr3OTTKNyh50/9jpd1EnH7lYLGUFjpNVMu4XA2r5aFGoVMEcb9o3JKUpHK7KpkeJkJq8cWY4RC11M0PhiApk9KY95MUy0nI3aiQkwSwO4xCsNhtKCqPwVSJL2bRbn3YoxkuvY0zFAdoSccoSDA1sKcyXHdiqlcGUauqesdbWJ2pNnp6tnGpqkLtHlm7zTQcE7Tq6He9KprJkRg2UIfEEm41v9DQPLstkodTvRySEaR/N8IzY2nCY0HVntri4hiZUBg51xHKspdtzqPM5Wkx2Yggdt1SGsJ0EuEpc0VkeSZ8a3Cl35SyPJFcD0VSOVHXvnxoCGETJB25gzg8Vv6W9dSiNN5K/ZeHuBB7T4mBtFE3tTnuEC3NmtyhMdBW0/UM2wleTadmBqbu7zlOAkkPUdWOOZi4l6FrHJbKQ3BGbgppUUhGGMpoyY3tl4CXCSE3Pbovsz77jANJGgU/s0jFMckuvDUYHHfRfjSmV4Ql5g0dN6oMzuRsZDdnbjcoTTXMpzmE/NIwbQgFCjI06M511a5bFC92dPIyvMS8YMtHfRHqH8u37Y+AXzy68H1fTH+IL6Zn/7i7vcc+HPfp9PHF+br8QP7ro7yz0PqndQ9dcZWvKW+uo/9b2zLNHp4YP6tlV6myj6F8smgHerzehf7R+XnafkRNgY3T+nzKmP1UaGA6rV2+3xYPPsosXkJKzCyoPh/hEKqJGK0l60J5fdCj3XvdGrpRJKSJzV1D7fgOZeaKypvQbjkt7e14+ODp2LWsRRP5YN5nMIxkWGveCY6Fn2RD/S5aQ/+vpybgmMB4ruVbNrQBMtg4ruMHtmdbyNpXGbMNRDESIVKBCFmOACUDMEPEjHHKiIlrG5ZbXBaKM8cGln40NAs7O87jfzNre44lP8kn6bQ9jj/LJUpb01nM6T7auYds4/TYnIt715sKleuAIVABZ6AVxK2JlplKeuvzi1ivKo9SwfYfiqt6Lo+v84oDq0X7qzKirWf2hREiPsmizfVGzLnYCPNdfDsGkZ2TtiX6HUR7z2tBlAUooANHe9880hLtuJg+ZMh9ugGLY0BrvSP16Hz2HksBAeWMIMeuVmpkMM6MEZx04l7/KksdETWI+7ZcrGDUfbusg0veVxjcdgcPg7ey8KS48DAdFKtnYAESmzKPlFnmoUw72rDPNdXK8iGuRfX1YCozBnbXyBz0Ce5tLwOii219pDCGtL0TyoI4kndUvAhJggDZ9J56OEcJptYNvrAdPvfdCL20KJM8jcsoz2KDTJOJbAJe38z9oQdLWpAWh8L/wkav7c0mO7vTJp90ty6P7PWnzPnJxd2dyWxvv+p581KCNMuWETf9xNwzm2CAQCHE6SkLwWhwq101EAVJPrNjZwbpxKhqwhX1O1s+snk1O38prr2iNi8OTDxuekhRAlyUhGnM8KQ8K21nEZiFPTgCRuI1kwakzxGVzxi/Tj8lqDfr0C33fztX/nkCZ33pt59tr2ihWx0nfZnGOQg9v1wVT8/St+3X8ascvbMbzUBXiV3g+pPjw9UDxg7UbKLyK/8lhctFoedTnWXTo99gA1SlEPsL54b2Bos80mwYT+40GVe31dLwxGaesQ/Hc0jDoQ6XR8XEZvmXy25mH45d2xAqACLFTKSZETW0y5s0/Sr0yAHFqfGKN7dRBbmwjQfZeP0BF0opRpYZWpEwKgIW7e+q1iBSsJhQYRwHoXqtJG2toe/72I2x8LCJgP6diGB0E3iDO/b0NiRloejpXSnveK/55wfC0fKVpYkLr4U+Jlk6txzUt6piWUEa3A+ybLlKwYXNu8p14ow17Zuvo80Hf8czgODKUcGyQLzzSd9xvNXoKmJwsLhFRALh+F2Lkb275j5VUpj15lHdwnBsfF54zu9+SKDe90hDRUyQZkw5IUPZc6SSYFqDzrEHHhy5b/bsH9rra/yDfUDRN3p1t/vq2Hv5ARAje4Z8v9DgZll+fxMJlFoyn2AEvHiXY+8BoPd6z6+gYYwhienaJiGCfoBwa32vSK4URKHgV8+AiZjnCJKA6hXSRAc7MYa2aqVqbEIWDhh0WR98Q5cmwWUEQJNnEzAhcg/3LvYeQMAj3lxNnbFNlDSnS+H5C7Xmd2+5V6Kh4N+naqpQU/LXA0G2EewmP5FvSszKRM17G2MhYYoEq7ZsoqtL2S9NLsWQ3b5Abh6EaH3x7G1WKH7GYta8zRocxXwZ2gW+jdMUkmIbUYAhRPLwr1rBP4RaIGEnJ+9zhVgjD+OuymQbee+FCFjLgfm0SkPAFIGbQNEnRjmTlF6HD73bHJv4Wf4C0n5Zrc/bL9OxGD7xrsYUirFkTcxXjqOCqRA38RSX0wauzEMjAi635SiAsrA4+mjzwkiLnpWdV+V6ebrf55t1rXoyHy1rHzQWLgUtbIr3AxZMwQXDk+y5sDviWJdwu3ZtXIPSVC3/G2dSI4LJowdg53jbJUCKtLAjttnToMqpVvWeNwOchg1KGoyhQN68HMdSRExICMIeddByc3WodMWVhmMg6Lvp+Yv+gaVziEX1fimTDsPvGJac+HtYjt+DAbpAiasiW8VQg+El0ZSYI5aAsaqX1QH2cBYVRW0KXBSiL3mVaii28kxwL6M+jL1SzKojXzoDxlR6tnSaFCjh6aPMymkTtR/2weXdukNW9ZVjq59KCY4RlOxOhC+h62NAHkOe9pIfoWLqR8Av17u3guDeRtlZNhS2r0xI7i3T9k1f6Y1twTdHSF0JeXVb8LYsvO7MOUnuU6dxGdJlTYfRJm3XjBnNQTlatR5y0fLHw4VbbX8qJOL98u7EDYHtip9Mn/W2k7svurvlzZeDnfjZ551+036ZvsifmXh8HDoqSlSa6DTW/XAczoZvXXv3+JaJX+XQPrpS8OS7l2twxpIW1jec8XuhnTeaxr7ZMid06qV8vHZhrFWoDocnnwv3R/sXYs6tTa/cWLm2T5aqJCyOM72gLKb304zFGupObTmr+zm1W+h0UVyBW60qefEHvDsxuKL5pW7hklCUIEy5G/es1acCOg/F4H3BTKqDO1p606CACqx9by2016QV2GJT4KHPuPfHtALSut/HhzmvW42XkmtFT2PTB9sX0gk1PfxgAvlIpnm0ZZ0UU/UPWZqw4FaXzFiii57n1tap1KCZ3rjVjm0/lTcuCCtI1xoqG8AEHH5w0qLYOksasZ/OlIPV6Lmh/mApAoLI8wHLlka4W9VSmtgxYyWrrushU0MMWj5IovAoTpDzOkXloZQi3gEc2nH2G+WNqeUM3V6mzqlzm6oxLLzqj1T66GBvzXsONxeAgtw3dvHqs7xLoj5y5GPUSIoqsdnhneu4J9P0dRmatjftRco8nipt8ivQMaGMC8HaBoCcY4eS684MrmSIEb5xY+kYWKOGbvUQK/jcH7mMlZOVN2zoxT7Hy+T9zv3Ie07abVUvBSAbz93T9c1gGyOnvvLsUleQAL5Niu6ngqJYJCtEZuKYxeoBwaqWKcJw/YNIpgnI+GHxVEjk8v7DqvdRvRDV0ohuDn4vG7+RvRt183q9xY3ud9PDRpoMRA/xWvW8p3GHT2KDhu3noItJuVbv1gs9Gvcuo5lIV7mJyODzB0u2dssZlTN9M1c66Hqy1osQYOuOik/1pHfJ4Fg5anPL4rW1ZQPdzOgdbol4LWqwJhT6DoUlmcbZbI7SeH1sXTF72xGsrJ6nq6WeolwDRxFRVbkKy1h9x4pecgytFafQaMpHojP4Lu76Kz3zR/LQQlqqt1I/S2ilanwftPsbH9CXtJXdaqC3/hT/QyaJ86qAxO3tcoibi8MkeXRR/g4+jQO77yifoQcDcaS85m3sAAodnxAKxwwaOVw6eBgOKs+TlE3DYEdwNtkoXrVI8SJ5ccd5T/3kGSWnOa5VHs229CY/ebIveRw6Iu5GNDBEYNq62CkcPG/PFjAF6sJO5hjCexsIX15QNMNE158SiJyxPzo8ErqhV/n1RSe07qJP6usVexj8tcIBYVOASmTH566kqRi+YMVhC7WklHkVi9oArYopzyuZxee5xEZGSahrdzpc+OC1RstERV+4hd8AFI1M1hgzboW+kG7hM1nH1Gs7pXW26NVxF3q64ylvksORpcezlB+pMCwNhyq0cn+Ekr4e8X7etHh76zHL42fNqoWiLFjIozOz+WOWw/pAHXvCqm2Apl0+N6ue1UTtXD6emc8dszyWB9jsPiu0oddhN2MYWQMH3w5eAAsox/5MKCYkUhp7YzBUXZS2xFRY3rrJ5vvqpcH+Lgf/52Z1N3fMlVvNH2D1OXk/OPm8Fd7vGESW6H084xsJ+c3oQAjqpP6ZL4a3+0n86Tj+5EH+5Gdw3qX9PNjK865yEjo8YefaXSHm8pFt9quxQFEDAIFKd7gs8uKt7KcKybSlG8qMS188V0+eV6ePzsUWbz8+O3l6pl/6muajTtRfZXpszI0TgGrWVWQOKzNHTNxeXC/SWqduPNliEGw52Llhc3capsvEu6pRQqkxfqk5M02anFFX8AlPfgwHyQ0+DhgdB1gcJ8iOExS3EHSjoZ2HQyiGOnSmobMzdDa5TdMdRt2lSiJVRcvG5Gq3ujGs87LJhuGbdzkL/A4etTRJDaX3N/wSuou7i+nRwbzeT+QCFB+oCVU6kW08de58trfNbX7e/tTEg4XNgXWeaZ/bIa3bJd80qwpu2q46bw+zghnmIWjdgMG7+FrYMuHP/pTL6woX68W8BlquqU6DiITmvpdCQpXaz9Oaa26oOByV3nBO64r3r2Q+h256KCKZ6SdlTC/kUTujJfijXC+pWeHXOFFkK3H/4+oK7psbch/9WzW83VEO9WOSQxKmvlm/6ZVk8Wquq3Z3cl9jKvpt9PJ647Xs5RaNTL81LurDBn4EyxGZnovzdRDGZQDJUFda4SNJQEgyXmAoHXKl73DLgOfPXwiha7yaNRFbOkIPqbUOBUXvwh/XdsDeAWslZq7wDmlnR7fnhi6vEqn05XkAZSoevV87pSl9su4Q0PGaemzOYcpvRFC2rtlWa9dRPEutPCJHT7XMwSEt1GGJ9BzQBiRUO1ZGmfPASV7j4evUVDg0ekDztMoDyvkEfxGpWLiybgoxaG5ohhuRGyOv0ixI6PBYHFlNBfaGoleKEIgjYNKSSqGvAUcIPawc6UNxR4SZItbHVqgrpoDjWqnh2hIiDNQMk+F1dmiam/PBFGZMQGlykUwxlSJtIJ9BX6q4qqylWoS/ufr0Krz07u41yQu235qn/gnIn07//V+RlySvfuOW7b9QP6Xw/JXYPa51jHbfbj1A+dCl3dn+4PIDyuAj+O7YdVPsw/RjHfj21a3hv5bXnI/k7qLflTu/vFrUBy+55lSk4UmDwGNlPgdR6URqLHmi+ZHSbhZX/JgDUkR9kFPqpJ6/KF40hV6PEA/iQBiWx5ZsuQsRKau9/hf/LS7aG0+0FLbTh9FWa29W581r7erx7juqPJwLbHHnkWbxyJY3pzCk2MUuV81H9WSAcRCB/pMTcQE1ZPc5940avJgKe6sf/CClyQv4sBd9WNfaySlPwN3u4gjomxoJBeMkP96YzIqD2n9bWg04AbztdMOysQn5uH/vva/j7zdP983tVfekkdn0R1Kf2+BeIfxdwSbQUSE+rUYvy91Tt+RZbRZ0pVAwWPCiLVNRUGHdr8K3yKGfi7bJGm5rg2QrOIn4kjmF0gIGxlUOF/2f8tg2JatNPOQ3z/e0GKVJozL/Cd4KfuOJE3D8lb2Of3Cv459d4/inFx1/c9Dx14mPf4i4cRQW9E7qSsqBR+b6Yfc00XhBoRUGhXHDXKe5R6FXqMiJg6fk2IFJPbkFoyEfREDSe1vADpDhkThqVFMBLUK3jwW2UHhwBykdKFkEpf4x+HDpLnCf4DmfAJxv0DU4w3Hj+nfiAlaM3AfWIb772RoCxrpw3RpkNpwNAKeIhvbItPaUJrk2h6a9FqFmC42ghmiHySCkAxusVLeoPSoUNNxJ/QhFrFPFhpJmmCrS9YHJVkKVM6eDpdSyiDWtZD7yh7hCq4aMhUWgWtGsNMqC0lZDMSggkWkbVaVQDdVgUE1OckFQ9zFEfMpQSuW7w0zd1BTK5DTc9T1nwFUq1C3I3DzHUpsiVNuhC5Q7RcmBdFXyGHliYlOZPpT6CvNcIKC2ZdUIGFZd0wo+oWgJyNyh19vTSNHAXCGxIMki03hnoaBSMu1EfMAU0O98cFjuEIVKHqlaAzHMCEQvoxZ1IbRK9H5AOIhUN4mTMFgRFBE3mcXu+YSoZI7UzagTjy50XATFo3kAq2nf3YSKF5iq939bnCF1+UiKzCimVWiZ1WirLdoDFcOEh5bOtcs/ipOEg6myoWuJwthr7uY4t0lj22bniAwND/95ye5F0JBhkc++BBX7UHCQx23MCSxabwFZIT0e5s4z7W7awU9s/kZB++BnVjZ/Fb9uNCb1zrLeXU4sj7JHZvFhYw4WR/6/SfavuMFpo4O2gUGw6tqV4+IWLhA8daZLF0gsC5tHRTcc+wj7d7dUDorNgHs1QX1iyzED9QdwtklI86eymFBPEtEfjZTAzjB6xsx4ZHwyRF5Jm3jUPoog4psdz3+IgzIQoSOcT4CGibTNGQKgzU6d5oVJusqxrpfkzajYMttsCiE6cE3nGD9xGeOGrO8G8ZaBRWiNXmc/8rKgWCM2V6CNUbjxH5e8R1/ZpQACTKrVibi2heo9DUyNQU8xkdxWCZe8X+eqWADDmod/QQPs24fWmeyNP1ZDWcseqKEiw28+QxbHZpvmOU+hq0S8JSLU1fzLCkk1sPAKA4vQtK24ttbWCZbd7FXPXdigkc56zSgeLqkQAdjp3Wlx1OwUeRrrLC4aVDvmN/V0tV6tTz68NuswYBJJZdYEo1Uvtr2egPitGdO3d7RvWqqYnoqCKOOjqKzpJlEwKmgbUUXHqrIwKt/1xZjKIgXLJ0lYmubBUQWhE448cL2owlPtvD/uiHGdSFKcfN9dgqqpitUnmIcPHUgTiFQKI51E98S0XZxJbltVtxcuKTlDsjnnWadWW4xWKJGzY5YxwnUyZ8O4W1WVD+kV1ZKQVefcXcmt58Fj4JGnnlp9hLhkp9WCTLvThoFJUpMPogPYu1OerpXhSiMyD+L9v3woUkJ4U3+A9Kgfv84fEXzQ/OlF6ij+aDJ6BTrmJ427jI1PVeuMDfgmX9CKOr4PjX+PLsTpw91mL23Y1CwX3VL3+dpb1ymJ2CE7IpPTvK/KsSncbgrTH9jUpTdtSX0ttg20380HvZ5/TwEajJeIVtzwjWqrHXF0oG7r0ljpoadPMW4QAgHUsW+41rb3o628XUTuGDGaKRERnalBL4qcEQNIo7o6AThvumhsO6usoPoxePj/2X8wemYMEtkutXpiEQgdkmMNK7Xo90ouxaPpoMreJklGZjKwpFgsDmJGmoopvFBSvdqLRVhuXHNRgZp0gMUegcV89ZQOrjMrzua5PCnKA6GqaBLSWv/1lpFnlppTb3aK2nCgWtvudenVWpuE2TRvkWI1kVGnThU1y6g03pB+UhM7N8tKemczckbcwhgP21ZQ7T8yZ+4Jp1zulLGEXIxWzqiVwt3TmrQ6FqGjWgqaYTtoG0fiw/7pkoSUAqwpNLY4j6kkJPzvH4KDIgDOC/SBTplWIewfKLKldB9wOWAh0paCHiNTg0IcF60Bb/SC327Y4kDLEEEO+HJ5gGO0tjDogcvSGjpKbLlsING4UvWsmN+GfYtl2qve94b2h+9irywURWz1isY3ZfEbayHfW4HyoWt3pClYbTE5abmS6iQ1f/3NowViNJtxQ/Xkdkpr/OSoNPBCI6lNqTUAoq5su+3wABGt97QpgX5CKhZ2Wo16RUElZGamEZ78RrFlEZaUC/4dS4eQPK8pzJGlo+N8G8Sw7hYSfFjw1Xb4ai5HNp9MO1pJttz2M5GseZKnTR9L9ku/WHaD6OZsJItSEks+3ASlI10TzzyCmmwidbN13SA8z2w+Od80HrvlSCUe9F1sHu2zyA0/hBsjOwrGjOx1N5wO4YOxAxuum65xo4LXTaM+BAhCQ2vHlRujRmaDYzs6sqFHm27ZdWizD2CHM4BgG9Msb+tMcC0NjQ6H1+eXx5B4ZFunzo2azrvQD5hsnducfLQ5hfdwnBnOi9HQUd9yj0Ax2kjO4e61f75BG7UgfLXQajb3sjwUw26amrPb55gLy4/IH39A9eKSF0ZG8aNETsFtxnoMky0L8QAXNPhw30IeI4X19cCmEyQcMo7DkGZ7Y39Msmt31TVd+ht9AQI/y74xOTZvXnCA8dFBH09oxPqTLEiJSCr+e66l1yDMW4fdpXvCXjpuLii5dUH1Bn0aQhjmVC7Ieb9qw1O8TTC9UzPOE4ZmlOwxgS1MR0aN6o1B2MR2LgKcepZat57WmGgtlePhOnLIxsT2iWBvk2HXVyIOzdsPPBYsa8gClrBQXHmtrfDxBaSptuOPqG32M5rr//92N5geaZiH8/Ri/mO7ZPwTqNOvpujv/e7d+ahWNtPZQuvarX6D6T6JZfaoax2hBslqgYZwpq2QBRrHRH/+6HfC6eSEr/h3H072BgE8OygC/GOQjpgFobwzx3fOLO6R5OP/2h+hX/2nFZBb3l0a7OyjpUytNHynHTXaS7bKN85ujxiy0O8+iXht3AAD5AcE92u6BQq86zLPwPcSd3pgdwEmEWW3g5EqW5yVgTVowfA8YGA6D42aBa6fMl/12CWrxyylr+lUW5jOOc5vFaFWIrs9d7tdAibsDpwAiUMNc90mQ7jqyifZEArCw3UZNfM6B+eliO2qFlsMIlDOmiKeGrgDOOG8duHw5+rp5rlGPPxpTQlGG9lZacQImUS3rVWXDERlHRU0LUuotVug2NJJl8bJYOOerPZF3hpNoKuWClRqjhh2JsbExrc2v1wi4llB/sxkQ2Kf6zbACi4niSJwa8RSSAV/oVVlZiu46pv78doqMidCy/TnZTIaDtHDdNC4Il0vBv3vfQCNEwA0ARNV12Ahg1Cv9IdIIi2Y4vgQJGKQY9Mhs0FmZUMWI5Y/QakkTf1D/UH2W9YGt2XOg4GnTDTnU+3VCVvRmM2JHzF8ypwfrbpPXfZqERF8zjXLzqYdaJZgPkCZNk5qlGCKG0xqwLmGtfroy4SMT8o7Wpi3U3p229XY1Tamsjf86AO7YPJlQxFaqDb9YoLKLaQod+4NFDm7fLM/bH+hcVKnKo3VswMaUAhi+mT5Fj1enE46AaPn93rsy1Oz6tj2kY81tz8IDVc9badhN3qtBnRtzOwEESNfS3qPMAmRD64KYplYH1SuuZ+cw+tUeXn32yGPAYXu4S2ulo6GVTqoWdX/uxO7CKiSyCxMaUULGFXnteJcNBo0RpNXPufgUFp93anHgei4XaqILEXVkUdQhASV+JlFXWAnq2kEjUGQxqcgoREB7bqDHFMyUqUj2MWz83xyTBf7qPFeQlTN4o1ScYCrO8V9pK383h2nbPxe5lf3kp16mbeeQ9troPa4AXfkVJ9a4wcrtZaQYDJ5sVtiEsTPoDRG48bRhE777JFKLRUuS5YJ87T9ruIkLdtoV6nolouZqcFiVt9a8qMw02OR24etMx7WUN8be5/1e0oX+yUzhValDQq1WMmWqJTCcbgF/k1v38JXG76giwEQlarCo+SHGflIJ/44X9uh76RJQGk3/IINupapV6K2WpKa9vZxjjH0RE+v9SHu/NYAxjwKr/3UVgpK+wrlKSoDo+8ZkO6JyvKcoqmnGImzZ60Fqr/JNNEe45Rkiem+CRnQHDzco9zMDNeFpSo6hHPPBfFQQKpoPyPML2/r5WsmYU7iXxn3HdOo0aZRKEGFnUymUXkgxKJPbl3GBpk66dUNpY4uqgSGSwWnFU1CCXE7kLlaw4QUuVJNBw6EzaoLDGpPtYIGi2jcbV9QV15u2Eir2nM0pbo8NQ+hxMFcSAo9dFRMmSU26LVcTWyixZo0xcXVSpKkXLOP8yWrAmsNAB7Iu7dykK4WZhbXxSgZlLcnKUC7IriAE4omMQf1uwpiKPTmrZ6aup+t+UYYNtP1E8rqEf2+05bRtpjnXTJ/GgJ9t0fjydjweP7mhoMV0oFn72emAxcJgrgVNhQb+ebNox2Yk4eWtux1+K8I/cwxjWm9tvmJh/gTu6PyFfLsLzs+8RusNH7feN8d/qDfvaRD+dDLlxqvpY/cfBTQZ9Hr2vK4Dq0w/hlaxDEgNCqCAypOLztQSBpQ6NM0dJzP07EGitOjBQNie8KAHt5580v1l98+ffv1L5ZfeLXNF7/w6nD/5pf2kVh1H5JddPSKf9jK/8E4b7v9+jvKe/UFLWX9O6K9pfKckBrh23CT6vdMujOELaD1mDM9SsqWp97ZqCLIKnRA2wknRtqzAJSUxxFrVOhxEDPDwO2EASjjHQfWjFF7ppEjnwRwn1d5Xqs6ddXgp9zDKoYsdKOpLz7wQX2iCUe5J5WaCZVP9NqcR5mJtWg7GYY9ALaYEFUK74QiqaeoLkltSdGtl2UJTsA7olPCc8JYzZg5IGaD+84q2UkTYgOe8B0CuXH4EQ1FSydA25iBi5gzE6IsojuJpJfytn9ClN3yR9Pu6JIIBhKXcq8TgHY90vP1h9fUb4T3Nr4RhnufFb6i9l1pWhMfGgMItMA/aIvGAvpL6MoMa+UPv7JKFhmlwnl1JgEhMcXzmMsyahPd9uDxoP035bI4TZBoLDQEPxUkgotnWcvHAOgffiKvhW7k+HwKOSeUxEA8Kt1tHnuXf3SIzuIEF4dCfHPttpBWnH4TXZkgEbbLmWDpRctpbd2TQRo5GINu0IlMw6v3w4b3O8kVi7h1VzrioK1T0FJwCKJHDe2FKvLB45T5KDRRYkj5Db4rKlhwQrWo7OKUzNTmXCfxcsLuSimzjwmFA9+xMVpbhthsRPlD6hisd77PcE9+GgJZS2b5hRpQ9Q9Jy2riKP2z3wCF/0bgG2N/dLAO0PaW3thq1y3ezpmVn3ZWdLdr56dXPXu7jA/SfCkXq7Ja61UTnzF0qM9f7vpTi5dC90gS2LQfbVlygnrGWkwDP8EdefMGZYHULh4kZkjdyIOlzHtU2duBqPO7oNp9R9kOYDAFDLNsKPvUtcEQb2coUkyRDQmOWWSkZNWYYljLmncCIdIzV3lnp2Q8lBS7/2WoqNE73hElMz3Ru8JAqDtDotZTRuCb7ySzsONegLeB4L54QMoZOoUzytzgIRyReQUAOxHbkyqwMggr+ZBygBM6DwDWAR1HDb3BuAWcKGOifyWUQpyH9j/qztdPOdOW621n1N/y4GYRq/Cl/+/Hyksg2AKQNXz4NmCdoO45vKFXhg4DfhaY9qL1ve1aV+VlaiaTQ2kvl10rds6paTP2EWdj77FfHfvyMT3mESeBwqVTZQwBnIJ0r8QL1Y5YBMTYY2til0s0TeBaMBY0KeB143a/rfm67ClNolQhyElqkBJSAOs1pvjLv34SYR4LF7Mm5hySShNUsOMNir3P6IXbHYrbQj7Lg+8bfgwuYWKyFfDsc4UxC7cjCvTvEaX+pWuJkkX1mRuFlcVDkujQuHThUFqsljbqVS3eMQsv1Sc7iUakSW5pkRfOVTwK/ZeYngNd9No7W3pYkAJHXa+MQvcx3dgqZcE6UKNNHPmJ7aY6bkgZUoT+HnMe0gf6O4/G6/a5B/rhfb26r1bZ6X6WBOgOdRbFOk3UzwWT6t9vsbwhwF/nJvXY1Xfl0rVdLtSxuHvtveEcFY1jr4507vUTnt3h/nhJ9RaxFA8FBMDeKeAS0U2EzC/8LkrQSMzPaOc0t9EG3UYYTFbmiFtmbGDNIIzOiAvdL56ZHr8cP8umkV/ixTRaLspsdycvqjpOJrMoXSyzcm+/yOsqsbb/GRyMhoQoFLyHJzo4EiqW4isk9Z4dkZa+7ShJ4C44w0JBqgTELDSw0NaB2mzoNzEnpG0FRnbWW8y6jxK67ZcwkDOXtx4wvz37/XJw84rO7rxWVLX++EWbuCeu7BogeetbPvmnQTm4RWPGpt6Z+SXSemXrlOBHCFf8odWoui3PSgbG9iftg5ad4eigNx6uumE8n6qD3e2eYvufLreWGyllEDNEW9M0oR1T7mmuDsRJJKxtkMgu3BdUx4JHtr/O+VKvD4C4Pykpvw5cEcfDAp1+Afkb1s8RPgh7wKzj/Otr7Qx+1IlfQiLdgj6QZDg7koRLkXa+70/W4ZAsUd0SSzXGdlmhl/2Ejz1URuSUyR5erEp4+FRBWsJcUeAW3kIByHPoXN2whNZ53o1Oz+/2TbcjA7SGR8gmTVvMxO/HJGqn430zaayMWZuqw6neUWo8BuOEtWLfmBaCD2xx64xdZxz6vM78qYxlhem7LEgE3F+RKQrPpygHV4bW8XxK0dwAuCmNpOGUt/d/LhgVKMpjj29ywV3w4v3TaryhAmXUsow3bbBjHZjYmn3SImSk4PrYj/V23kC3fD/ZYxzDlo9owlTHcJpbrucT4JGw25wGFFQ14zbxwXV7+H1M714cjm6+PB7euxTGd14bTUbG4a8ETAv+QwXP/K27if/D5v8GxBG827S7tVf2ZDu1xB42ukt83vg0kIgb5PHG/08sgAMOGYg7JQi6X3laXVxV9140JJxkMor352UYF9tj//jqG/k+O7YaWufe/3Pzp/C/9C+ag9g52DvpztP8yfaPp2nOcpPq6fjA0VFT1wYaBQbsN9Q6h5Z4DxiWhLNy7I6dtFStHB7IQ0RSnR2Yepvix6EDdceXs7z7DcoRap0fmdf6KZQFGnygsvssl9drYCs+Cr91l/PKC6koXP8E9VIGi8dOZwCnZjN2DC67Rck9NF9zM+STE6ieb/O4vbLorXZfsfi5pPKyvx4Incr6+97umKrvKeS3JR29oOrn+0JH4e7zRPXrZna1OjHx9w8vlOxvv3HnauXjThkfbe9E/Z/NgrN3SYHliq4Q2YAVhHmjUGJkL3Bmk7WcNFmStJffjYh1cOrIGdcBXlJCb9AsLXVSSWmXqjzRQzEIFspo/msIDXxonuqh8khtZQvxopx5TVGLiSBBrVjWrdU10Xje+T49gHzGhtC5Flqgb1bZMyO1CtXqiMhhRinegdoYvZZ1kmVQ8UrFvrZYbeyu7miG5h3RJOVCt0WGRh2ayiB0OSOAjJFn+Sget6dp2goae9pmsnjxRjRKLVr5w6TAWu0pm90WJtdyZ/chWJWLFr10AGi8pi5xGi/3v5otOftj2ZStz53J5/3SwullWgSy7GaTz1kBA7XesmBSzaY9U3nq2sbITo2ITV5QVlNvO348oWERriydq8b2aQR5VRD4/p0KkTswy/oJo+ygPvefL80prOrpO7DzQF+PpH9k1wbhzpuX5/cu37DrcH+pn8g70Cgvve/rgOkjr8AdjHVs7NII4yV2oWuIxoqYBoLBWbon08GG3EufX1F5qvcGAR15QVhaRk+sD4qz9wUmubyE/ABKQVIZAi9X6Ggkw4YG+RKLTdIOgVt53sae0hBSRkFaxnXt5/8DtsNJVIIb8FJtWPdNM4LUliZ+1HZDdPbGmAOmsr62FEHQjcK2xXQXPfVTyqQ4Tac+rZLbp+uyXKmiSenfg9jjVoNXSQ9Lt8DZebBa8tEZKiC7ZUJUXRenEPztvSP9oPCJuZ37STehlQQ5Hpbxyrc7QidwXs/5Wc4ZjFM/s58XxBdddixcsi12IaRdME2U3G54CsFqb8cL6BIJa2xIM+hFojV0H4qksEBb12HsPwjaLmDKMnfzs4ukIXZjM796MZuqkqbei5unkCf2unq/UIm6w+XScurjNSJLO7/pul3Y8uH/3+D8hn6+Y05uUFNP7vCr4vNr/fnKiLE9cdG/98uYeBD2whL7+Ha/UHr0gn8Z/vHLhvWRez9sE2f5ez+tsZsdbnEkO8A+UAmVAqAFgxhnTkQT0kERjNEADgB6TYSvAUkDlKIR9ywyiT35fC7bU/T9dMqaKAIAEkDrJwBxpaHVYDeyXNO3Rja3r3hXHSa8H9VrzsHtr8NJk6CQ+bQVMDQaKCIERKUoASlNSHsYQ9RfOCZ12FUQm0XACAcS/eN1YKvcQ0JEMII5rgNo0FCjxoDZvXUNHiK0US0ejenEPOCl8L/ceEYHANiUoE9OugD9VQY+sHezgzdWNXZQBJxJOwr3Clg0cnIsGmA13feaMdka0MIDjJBj7gCjo7lXjDl3jlEZEPE2YoXuZpVyrSahcDE3PaxjGm0LNIcaiTOgQeRrjWWeWzk2tWrDlqKYhf8FWc+QlDTnSG08BSYBU5pvZ8PAjwxrAWjCtwhh2LWTSGAWGWGfHWzEtvAyDraejrOXhnrgecVXoQiIXamCa30klrRs7lkslwF105EkeCBc8WI7ih2uhHZiMCgBF2prQkxE3QgEZwTHwC2YMIGrihIU05I0gQMN958tm25PGcc+hgocINKNw5TyA8rGQHIJwkqZQqDzpRqWLcrHsIOq53oSJOYg6TW/naTsd0BArTATKRWC18PDGrnkWuW0J34Y9yS3YNFmc4gI1hUfTpaiEo8GkdWGbUUoCyETogiQU6qVh6KGJETz37+zJnEhi3KPEpmc/zTOsr3ZJae0muZyhFKfU0wAY1C92XqNxBqKuXnhzbw2+NDkME7iOc9lw19KneYvJQx9HjkU3uRF5/BSz+UwXxjnCm3U1hY6OFJA1P2hzYL7WitvApDKUUx85fo0DFVX4qa4CvZQFp9c57nLsJeSBcsP50KyIjsZr3pImlC/ZUeFdhyfEDtiumCKA1OcHHTgKZ3ZtioUy3efi4E3PNjqH8rRFOzAvoXnq8w5N8NxLMzllkeOSczWHoceCKuYA9D8dKtekhvyPHqIy05sqhadwy14zualLVZvPHp69RrvJn7yjAl8TdNn2E5+uf1ZK1UzlfGmn2sy0D1OLS8V2530HXCVMF047pBD35qb4ms1hE3HriRndGd2asYijaHZDeqBJsb1CRqG2i1Fy6aS4HVoiuWZXmKxzJBnQgHBA/c9NzhY+fQQzypCA88mkIILVXUb0jGYFea6aGtuCO3RCz2lWtGYeaBD1+YaChwR7KwqjPUKmdaZZ0aTYlkXjFH9DU2xEDXasTuOHoG84pSaavmA4Tx9+2yupj1zk9hUZmdC167TnrjilLImGm6nhiC7rFnLJx0IWoVYoFzf05LN343eQgv0PUUtVcPXVmqYfPBuN2zmbUMYvaPO13HbXkPmUPVdKXQ1MU1hMhM7iLIlvsKUxZSY/gZaGWKl9QMEQhMSnEzr/x5zgexmS/OjCVXC0wO07AIoJdddO0FMxAI9Iwd1F0+bCB+SWsx/dzaor/hEbYXlfKKw76tee9DF92k5bdtErRxZZJ1oNSM8lWgiyTES8iDmw52h0sBmOVvl2nbqeyHLIhsaFDSFVRi3ZAoigQzOMgieC1rgUAyaGbJY1+tLZmRv4ZVUmQdVK+R9CR4RJ3mvt+Q3tsrbSLW/tUWyhWqlHpLBuiNqfhSLOEPZJPER6PmkfCEVwmBh8cUZ6TUaqgDnboCSUCC9YqMRDEKcylXf9cfEg49akw1JmS+JWtgjya0lsMfIUb3AavG6ZNW3FfxOLMKY7q537gyK2d7y6hpW1ws3McMpA9n9QkwOCS8+LjsPJP4M1U3J8+d+/JQ5X0bNb3hpqz2+Jr+GE0G5LXQsxlsEJiXH456ZmOT+4M37zq3NK1Xvb1jgOQ+JYXCtMWIiPjO8mLxBJSJQ2I3EYwKwLG1DJireA6sXb1ilj8y2YLHd2GS5SPMkzf7O7wgYvCdQLaahOQ43DjavJj3VfVMOGQuN3VLGEupuBMrbEPVS7hN+eKRfekEfvHDESKpANiWlMALnCwLDON0rNnjOji76dXPsSIk9mc1FLRVD9lrb/p7g83Z52Et+WNmLjH+qvOAwGJCGBBkWQLIvRwX7iECFiLMizYCYS68nsznzNAZMiUpE5jyDmCmdO7kVzMn0hXktOHBoRdgoZb8PNnuju75W/lqSGHJgaYJpx1txR4OhDfrBmkLsgYVu4QoeIfx6fO+FlUfF+7ES9UWZB8FhVhgru0Aj2farSx8IhJd3PCnsDH5q1qOdyTIqF/tZO+zvVUVcT5NmvD1fpNlyp+zC7m6dJ9UsNrD+wlRs9myminlr9WOAyzM57LtS580l/bjgaGHt77a9kQ0rP7R5N2gzDUaVx2vn7jcYu+GSgmv7Q6Fwdi/7h+KL9Kg9TSf5KE5GbjgaD8PYGTSe3Wvc60rZ2Y6uEtLQQND/lMfoBiV541eFMRkhQ0sJ3qMvePkHpddNtBZh6+jeHPGyF72252nTUEuT5BT4jnoP0j3hMfglzWmmwFCCpj+0fOiQoUdoI1EomHAnQtjCJC9zkk8htHbscTG6V3DSqHGlS5ZlmjktBsdItmuf3UaEvPs4f3Gw83LDfHj69pUMGqj+6x7+85JCf/5sr0KFmdps/v+3opKx3A9P6towzLT789Hivb+zdHh5fHt69/Tt45ujPtWKW9eFPIbrI9Al715MVRlqjx4uHs6s6nzrMFRS3rUfnrqxR90/ufoCuN0+tsfbZxY3Ymrzlssf7vzyjLn8HVaf//A4TavQtydqt0LZpKMS1PKu6CfeSfRTACLi6DArcFoPEGBaX+b7iLYNOZZs6fKeeCgoTdSDFndwr2OGkr7imQD7iRG4WiaYRlABtkY3Kg+FvXY5FqWXPbD4jWiNFcrGEZKxlCzLSWDY10MbuUNClt7ZRAoJdk0kfvJrlaSDzFvfEOIs1TrXWbvaGlAsX1Wur61bZ2yo5vEV0H2pHVIlMKok9F2qOBgQpkWIioT3rKqKVQbbIAk0qedB5cb3lcVr454a+mJdbZlf70O1QeZeHcCxNJggapiw7SuGcaBwJA6OMxbRWAOxY+jEkOcQywSI/HD30XDIoJUyC0XG/hN2E/QWt+g13dIEW4fojC02yeJE2WOvLwYWXUapWnoBz23sF5htCauAhXZAWRA0Pgh1I8hVbPpFplBc7lGv2Q6QuddnEWJERoUSnIGI9XA6sCmhrqAbyRW19L+bUhD368SPtvLwnvQjLGAbkSxKSVyPfQDqpdzPc0KSj4qvDvjlqIlf+bevi2JQVfEXL01oqgMnkydGq/uUX6HJ7+ViviRILCeV0KaoSj+HV3M0KXYspJlxxHSsFQiClxfOYk7ZD7pS7Y5xElCEZwRFfeid0xGtZy/57IWepAUipC7puOA1DQUaSnAj6PXyVREjBalc4voFe3k+MXuN4ot3wMrNZbFDEXjAHI+G9ZnyHDSSUXZdGhknDl6T/qHzWKIgkUG/1i994PgR2HQ9SyVeR7ZJmAQnFQd1+BVnk8M/bM/fObcCQtBsDca0CTritmU1o68svEDeGvlVRv2GKGq/iVs3uro4RJaGrhGKd9vYvb0klNb4ELuE7P7Aey5inCG2SL5KCMDftczcqAg5eeqnRoDczPUqx2ESf/g8ryUiKndWXd1+pd0dH/+4Udx+AueBXPTJT0Y/f1UWsXKwoi2rn6QKzpvacqdRwZafpbREGb/6ZU9KkGKG5rqKz/eLVHZMrThxldKxUpuP48xpMtyOkkWCeJGbITE5/80sVlSTCrYGyQUsB3xQUjTkNLIst4c4ai/fe96FZiXpou37pbsyHkIzCz/z8F2M5yn2i9ORT/s2v5saf0H9l8/chL282P0NsecI0W1cvfEigYMak9PERmC/xcsst/wCoOHCAe0PgfXy+mxFzfvbhTLGY/HlxTozr/mH2oLu5ZLn87QGpI/UjefHJPmP6qZfesiv/u30T/2Ihs+wz1pwfYjbQZr3fn+idQdNQYFIFAprqlEoWIdh4driNNJ+XIMk7p54rNQ4Q3yK3n7Hb/fE90h4oqGrT5qjV5YXLDO0Zh6kmWgxGi4QuOFSZqp7yCsBceltYQ7cT1ogBkxVx+ByDYmbjeiQfDtZ4h1sIDi+tuGmxS6tUiCu0bslid2wvwZrHjzUYucb+EpVkbSkBbXYKsOsrlKLK8DUnYuXeeQAOXLNRlh3D39UpvAWuXaL50L7vlG+vrfGkYNmNZGJYV4q4ShIEXhgsi7BNo5GewUkT3VGJPTYnzOL1dRyFtDQinJDDA4oGbmJ18Abu4h5wSAGyUr3Vaxg5AxF6k5k3R/IkW6sKNtoB3OmbjZ5h67Lu0gnNtsAD7iYrrW5mohoSr3sjabPJ3XDz0mBbbiQcNvkj7zQFajRw3/qe3NcNYRhFEp44m3amxsIkEf9AsnL1xbX44O/36tzx7N59MY+ndnnCp8y3/+JHS7G2lcj+IwvXucnTeE14+Sa8C2wrfcZy/bO8ou/K/7HJmiOFaEZfJ9gBKmzjyfR3owODqpt17+LkFw5JQ+elPhfqf1CNukr3yyfCts15pGbWVDTWYArkXsQMxSeO6L4UGxCxSjnYsNtfypI804UlRBa+ZKaf1eqtzi+xK434HoepynW2OXfBZ9CpPTw2WFMe2wQGEkitJ0noRz1UafAE4QsnhhSk0pBPFDVnlH6rlAF3xLGpgYZk9Dl1bjuhkn6xOGk2EsTtBZjO/6otPqBjDkMqUh92r1iAZdBC5rpcOqb8pbgjlrXOckB0SgNAEo6935rqrbmSEEQ49Xl2DISu6wSQ5fMWFscC1kWNfUSmuzM5TOwoSr96fMfS9FgDSGYHQ2xJF1gbiPG8jg887sZV7iZsyqcn256PfFHRfuhKaHr8HgaQJxPEyPJAj3HOLhD8Anpx/eadNKojHSWq7iIk2i6a5qlqix0kifxEgxUIMEOPn2sT8zlAAz9nGMMo5YZEN4n8nDA730fuSoZy0UGr+CrmEMRAy1oyWNar8jyenZMoyCUl0JhZGn4XtSHB7lrYf3iE0iwc3GIOF+5McOLnZlKdIxy7efTZefGqjvppFKoPEuhUFGSOqGKMmVCPT/PWJZD6yVFtdQPWJifX1iYm5vVvIarOCxwD8K5/sEysrvEBAaOsE+Em+Js0U0LhFTfVvkOwXC5oNupemXLQY1JeVnAviY9f/wu0nIL8uLynbthhPLwF9z6ayILX7YHZTgx+UWgEJfv+ZTENO3SkhTnBeLgYeZFUY6lsUFrRQ1up+DGCeHE7BzafVlPgyyhih0se2DtzkMXX0s07bzqCl3UpmBl3O3Eds3AEflylX2N6eg2oLrcZnGYjRBraBc0sEXnYwNozKWCCYYi/UozPHMnNCUjz9lElaYXbbtyrVSKWFcy8jWgOVmsgiCyM9znwQyP2aI/ZnIembfXWLuXH6NfYIfIP5BcksshTIMkWSsXi5wh9VKrRWyDpdqNGjGQ4bRHzi75EXkcjGfH/tKlQVZkJgw0q8UtJVtOtTWKiYugNrjnOtEQKGmNGGrXz14pkGPqlIOmijS2CXXFZuLJoBSidUWAssd4jMUlc65n2bmZGkjWsSSWKhlmF8oB1xyL5ikkFahLU6Fpxi4jwlzbPqkgT2OmrWEarmntREeaSqLJoyhuFuIc2LGUL/IObGg0ijZxuLbVsuEiYPChuSSOjU9W98+6sK3mDAL/3RvJJZpTnKawsPlpNN/l0n8rKfmRfsSWksEt2Sbi7y6PKeGqF+eKx1UzkuZhNRDA1C3xKW9R7pb8QTqrwKfoVy1pnkJF/UiwX5qrZfkpqQ6Rn5CRiqAbJx5zKARZKqQxGQ9QDUoA1exIT5IHv81XiwOyDG0wzlgeEK3G6hUtbQqcGv6qVAHhr/Y9qvsw/h7cd4UfhlwLHw0L/925ZpRBocgH+ywigSHv++3KlrhZk+eZ7tt6roix6ckyBmKzK8tJwflX/Nb8yzaE0fSinbc6hrHRidnY2zX0LEbockFC09KHiSGjSZDAjBi2ejva3NCwV86I0wjZwEVdPvFCPi8IAUgz2UtsuJHT/6Pvq0knX3RXc16XHeYmG9fxR63NtgMEhHMCoOiqbp8nm8lNdBFuaKnDBtdxzjGNnPhOG/bs+nHLJ6Xw/j0HU/OcabadMxOxxnp+xlX6ZP65gt3xp8FKxIlYyymRLUZzMJs/M5Ayq9ItBeCXNkSUoBkYPDIStA8rP/skP/gJnHDj52ETlibWQ9uw/DMQ0MoTA85pcrhRPKDHWAVhwxolv5eZbC+C8gk5Rz1gVfec4rCysiVEiVUa/vJ7EhRiF9fOVckT076lIKrBoRsSpd5nJj985YIpAr+CZGDg6FUB8twRShAgdwRJEhR4ZMDDflMffzdhuP6KoP3BZeDitxEnYWiUQoIRDDYQMSQSYyLJPV1oXC0Es7EdQUCaghAONPZ25SA2DJ9cdXd+WbHOSeOeK94TRcAEjgqa0PS/dcSBQ9BChz8ute6Gp+dk0Z9cVP0liBLnNAmpVDm4XYniU6wkocr9Y5ggLhYitCUKxFJg3cetiC09S0G61KtJEk5LG9yGDntF/d3LdYbTDIxqixSmNi0rqIl00iSrtpoVsEK6HiilD7aOgvmqdgsm8CNuxdWWUkArZBpLplYssmAO6jg5UmpHfm7i0cpLXUOaWealUmODqpwKu2ZLY+S4LPX/XS/Eh5dMaKJmPGVjr5di4+d6CjMAG1bT636JuOiO0oKUIdYGRMSl2PCu2KF9aez1UtnintzHHQE2oCjbW4Z6Oco1qxZZGxAQJbBBOGLjg/bTn++Uo9/YtNnszikvrsLv5tdhV73M6mmWTy/2qmIxK8pZ1VelOze/avnzsbxeD0APhUINmEC9PC2oR9rLPenIw4e0uqodcgS7VWZovbKlJVCqAMxva7QZsXPHlZ0yHRFV0VDtxOq10joI2bToyzXkcoRUSjwxgFuDV/0dO9vFqnN+bn/eVlnZA9sJdusn+z+9cPBMy5dpdTFG9fad8qO8n2IGFW9nOQBzlQw2/nihHAArrsELYc0MSk3zSpb8e7HzbNjyya7abTd5O8tPhXqT4EDJ98qiDgyHyB85rJXeRsSxsCoprd0VluxhsbTaLrsAaFQ0lwVkgFh3IauL9RclJJupuGlsWe1Lm+QRvsmlNJprh/xcBOZ0MJJoFRuH5gfb+FpdLOD0Z8WF114OeEoGjmKtWnJW2V1WGY9OsHiv04mZz5q/G264JgPtGRqIOpOLLmqZ/EoiDPgxgGybFlOEwxlEg3I+2hihmHFD8xrFbgjgb7oK/r6siwMoLhjJEJ6uT+QGX9R7liBCQ+CsCB+udJ946KR6+3QxhD8xVW7C5E8K1L9ApwwtjTmJM/5eVmO04FAVZMj5y70dmYeWwBY9PIbqaHvy93KHyosyBXjBoK9ypmCGFsFePc9uY2iWje9PLf/xtAHG0cNnHdrWX6BZtPBH63HtOv2BDy85hsWaGKF50T+0hoQMtRmSM5Nu/nQAN37VVzZVbW53XBMgfYloUfPwlckqMEJiIRxmQ28v8qis6pObemcsh+wQk8Lgo5+GKZjUr7qehurV7Alr35Q8jxeuuRgLCwf//c1PklvlNsnwmSGjWzk70Pmv5UjHdYA7nqiGCywFSVBuW8kJNH8j7rov9S89hiePPrtt1dAPzBv8y45EZugej40QAHOOGlAkYvh+OxUK2bljljFP8sReFPunsYv9etqyu4LTPOBKnjd6ONje7aysatOPN0Kkgs+RMbh4MKn3KnQTE9dTJT2GbAOxFJ4/U5A9vvHRn88MaSOKxC1eKx39WRDSuDU3Z0CPuRw/hN+lwcH2WyffuvLWY6mW+3BwLs+yd3bkm38Av9kb7R1ej81bJ++bz4YG39tt1gMr3ZvvnF7+w4mzKwOXOvcO7fAVShjGvnzLGC8b4HFVhhLFLiVBTSjKZA6ijaWY4n2UFDr76pCKloSCfC2atvw2R4nsZFb1wGKNSMsUkPBweBkWepKkbqb52n2fSaf9nibimwdeE9HzemwggSxoE31duR+xVeOqH9yeVuvnlo0wsihsb1d+nGkeYG9wmn/6ikvj3zyHVHaFvTqTCqMG4su7IZgv3tkHu8L/0PYvx8NxkGJTdnpbPWAg9iZ7qivpd5T6hSKSJba2FLVZh1VQMVLJPlVQVALciowGxi20T0tngtuyqlHmzqNamjH62/E1R326zWO/K7jnsBStMMqwP1187bV24gcaSDLCwQCrI8kBo9fqwDzWe6CUfj2ija5WpnxDSBMlhHaAmtoieY2HWmAy7XVsegQwo8RkMcQuYjoP4Kiva9OgGJTD0Kpe0XygRKKGsDnh5MoKH1+vakiXeISaERl1WceJPxBIX6CSTo2xSHTY9XYrHxoQDrbGvTxINFgoJXONvSMuK4NF6eYqUKFyjo5wQ8iyFpxSeSjiSVxwOsF82w1x5IK1qwkg6ax73OiQwamwQYKuY0bM67MAoslOfW3WabXDaJjwmhPvKIUeHbPl6rbN2UEK0q9VY0aePnbz5SaG/LIUneu09E5veS7/ij6xarR3x5n/FCVYGri557HVaRe9uTY+hMyzE9O6pYHwdTeiSqlktBgokG64gxM1JSnKVFPGSXEB2+XdtbkpRbuU/mbze9fQ4/Bqy/kA0+vD+U2U9OKXIrZxOs0VBHj1p92UFiwvrVV6tEkH1hAtV9OAlnne2SARfvFzbbC1Vi5Sq7zQ4oNtrsvkEJyPaym3guIIkG5SpmwkUzJnAiqp64aD7068zOy3NtS9/W9dmUrOIR3d7vLebo5E1NEFFin03QvuZWmQb7HJuzmhFWoLG6nKNbGQo0gtqBMkSmciNXI/GAW1/pCfkBWTGbBiR1MiOtngk4NiiNkbLSVDRYYbRyQ3vyNLmQtVE5WXkQdPRQupptXdBTQLpb15CUrwByQrpqAp1HTQoUmTq+9D1mIXaD2xEdG9X5yx8YtQ5LbFhSArFNUhEwGKeNlbsoYOjLmRyXZJioPZvF9zHLUXQjLrye76bCU9+CKKzKoJ7jVadNYcG8N3lKPemUbJ0uJOfvMrU6cmbzY6OTWPaTc4uuKooOYfh1cHzkYpcvk4OX4eKLDqusmg/1FwSmrUGbDwTH040/6rnhSUsn0qfhqbpSiySy9zirNwXSsrryhnPK6wREPbeHlqRMkFBJoQf2iHyw8ZrHphJ0G6bjQQJgCNeQxeOkFpQO4JWVucXluCXcH0hopISq+R9fqXvU+xZLKrewXwJS1m68HOYXFa5qINuiGG8FP6q+UFFbulbsEpGwjtSjOPPlTR1en9lw/KzexgFJREFLZ4Tf30vOJu6ORHa9Q58L4xb+WFDy4L7MBGao2NvTcZkr7e+lh+qg+82YTZVnrLvSY7sLdf/ewfgVl5/FfoLpG4+vuf9PCrKl6Fy/7zyWs5GfZiZkvT1LZFEF1LRmfiPYPK6bCi09q6waY4k8qkzSUz9pKKIfXlDPLprb//Sc/Zqt4vItuxcTd/8fLqV829rrtsXMFBFuar2+rpq6s/LbSvy430Zpf4wvaXjTP2pW6jaZfEo7MBomkzr4YxbYpQLnJS0kWXFw6OsChvjc78eD35rUd97/G3u+v2TKrV1b6FusrM4/5rJzQqi2WbqvpKm6X8A/PzVr20pYuiSZzq0OptzH9OXzy++W+z2XeXWeO3Hm7f/ENcP4rKgwWCVF2tZn4WAtpzurIXE+vpfOflFLtauqubej+pkqSdJeHT0MvpIFrfXujw6lsQf+9JP1i/8+wtx31313VIWskgApGhyonBLUYFscjjxhE3t1fvcqSzpjRGFrdFHa13rB92PSuQ7r5Zdo3/dnlJ8gt7NId+cPWeQKLPbeiIvthrz+valaN2cZOdYkJtkRzciCuXtl5aDpV5DKq8k2Sa+eP9QTFU0/Zc5/6hFysAoWuXV8QubiXIGckZJRn1KW4NTGDAxiQGQxDYu03MIUST3m28+M3iBp8cs+kP5obTY7NvHIjF0W85gOLNvwxOi2/3CMxfThzbrg/6/kSSFzKTBX0satGiQPGfXV71LtqCeAvlF8TmwnZ5nVzf5C6ymtBlkJpzDCDVWiI2zfIst7t4CJaE7rw06LJjbExsTUA6EtE2uqkD2dcKEcdV/PjppDAgsYlgi2YTf+PTb1L801IC09iBxlvDKN8jSlgGeYRBGcEKqK8wEeg/NL2HUOAhr/T7hHgjIaGIT2i9Dh4prA1cot+XnbR2VzNajhse9sHuC4ev8vbxFw7TxqFFEtpvnWYwjOUkF11Cge+debyThFaFXtLq3ftmW6fiHTTsig8O6+FTUbyJKewxae7V8gBa7ZHImM6yjAI7TZngC08RKV6r0YV/kTzPJSwCQEXFaoxVwp9GIbUSA4hPtwzcT+ZILI2dSF/bO5LJQ++3iNm+wT4EQ7kZeHBr2PbOwERJaOg3b+nRD+5D7YXD5w9ZXrQ0OwwPKedqkPF1doqKSbSUGujxWuH9DrpQgk8o3hrbLC9c4GDaS+hnm+9Mvyo+oPtrTIgxcOuy0nagW5GEgI7kqXs32B1kyavlEOOF3bzg+Fl3bjenfeML7xAPpGe54nBj6gKpr11sp73qBCxxLIInXfYxxumaFILu8gWO4J4edfL3SMNuURz7kzXzbmwfXX0/zKBbKLbinaIbHvfHG/GBPvi2AyuvCXoGWcNqbgmrQHWVsr506zuLNahlikHhSjQMAMvSZYq0S2nJlE0C57oXFWCpDqfMCTlrBtWXGaDUzhqN2Aw9fmQsqhu81aWWVM5euhJzV9Y1K0ObOA8cbQBeG+zj02gbYpJQzl+xnIAStOaXc9m/eE/s77cqf/Az87f+fyFivHr1O2z392/u01evt29/v//m69d2TIvOFAnLSUImOBTpJC6xiE4S+WMp2/4PrwlD2W3j7jd/9xcFfvJ+1JmYTPS32b3y/W9h/kvQf599jNauK7e5uYCzijb9L/YQl6mf/YfW00iqdQGyDTXJ4YxxQOmjKMyD6cFdk7l20jgvILIln6VTvRBxyHQNtPPJi17GN52zSF2Mg1gR7SejoDJUGlhqv1BODbbZ3Xu9xYhnYSeRWQQwOJWAM3Zo7ZPkxRiKmJk3QNCRnvIZe/LZrBULzj6RQRXbCgdXxOVzoItXsk+gjRwcVW0bxuZIkTPX9mbK2TIMMqrMdDsHxC1YlRiA9m0laE00RFGdIY1E0UKqZt1yoNxrepND//xxbda529M76QtYW0qlpLRdBQMTR+SDIZHHaqK+NhLLCYW0CnzmlBpIewAbhJCibxmznN+fdoXaWVHjqjJ6Od3ozeGF79IPDsIeECMIVtSDKezNSDjwG/gxS+PCEukABIUfSczvjiJXkUXG3Y8f3xzt0HffXW7Djv0gqVgS56YFjOv2ac2d5luteCGziuXu1tv9ac96j5y45h36teqH46rQywsq+oZj7+Yr2nW5ovEuZajYfa9U6ijdbe3FTfPRYmgnRK1HTzJWJIJlqvJelIYtJFhxsATrhkbydGXF0h650rESH6DlD4IoN1rvklI57fFm8J/eP3ly/+bXcGyn2YDODuuqMWl7OKotZTWCZ/VgJDt6tE/+MlLi2ZGFh7iKc7+o61GpSNZgN+TYV10JTlVFH4XW3sGRgEfyi1l6Zi0Jvlu4Vds1WvKda1uHsVqhagSl137/5peAKXy9ezKFh36OtHz8wWWmNPtyl8CrhQJ9MtiLyYgvksTUUFjohsmkzewqegxXLQRNestCGk4iMB34bE6VC99Sr8ugiWMnjG/7ay9sHdPir0+tOe16lG0rwi2BrblhNoNVUQgnrGYQ9tD8lr368m/vqdeekcprUKJR4cnI1/58PnCzxj+U0ILkaHw9tGDlb37xw75emUnmp5OHsm99wHN1pOc8nR5Mzp7f6BYxIilUg6SHUYMdnYF3yVgg8brdpRSryfmiY0TgGT42AHI8nR3uqtuDW5CD4AmCBrAYIMgDKpgkGGqOWuseOI7vv6LW6h9uV2nuHn54+Phwe3h2+MHhdamliNrMzPd2+k0Fvpd/Uddn73355benXB4+Orxrwrhyx9VeqnXw1ePZ6fHqdG9Flf/J+mJRS8MogOK4WkCf42rMWCQuFHC5Zqh8kzz5CVBev3LeYqeZW5rQjmwG7uG8tSZARh/MCcnEaAK9uWKIaQyMJWeUIACKM914pmfax7JWuHk76Rv1wpDVaxIgQE2MmGTMNMNw/d0UE2eGJ8bC5I4Cm77IVCFLs+T/kiQCNvzxfnFDi+T7z0LuGq8d9MbE6P3ZWGgww8MQ+Lc+lKRAoG7/nitUJnIyJWCBHYOz21IZ4MhPcBY/dtVaUM2gIgST18ubwayDkhg48k6GuQ5KUEnBrupbPzm5DZ07Bu1Ztb+o9haz9Ud2ragJsLz943C1/XENHxX0vrNof7yT/EzaUqDNyuh7yE9dD5ClduqSqR/+xOWtcXnFKr4Wt0UNof1fajz/BD1uw56jZ6PQUq+OA+5WAXu5T5290l/c9/6Z1GY/qBLL/dryoHBxohl3/iG0W566lrf/rb6fddvejypfaXYcjQte3ad0OqGeeaXb7nmvTDeMnHclYp6Loldb25x+LNK2ARMUCe0h9tFVlc6Lt0E838tzB4GB1tlAtKvbhcRbjnsKJUtMDNTkWZI10F/ab6DCyWXpgVtbfSpaHWMbbshTL7bq0ZQLBmpD26+si6op5zVeUqGv5AlymmIMcoYXXFhw7Q1QhBmw6NORu1uX9m+Bfqg8bz9jiJsWyXHmFtjamrRjnLjs4KJGcFdHw5cmVr5LlftC+6+9GfNGdPPNv8HU/qM2zVUrYKGCRvkqbygsjIVhNYRzQw5xpc0V5x0diL7xHEKyYTyPE3hLoyZNApLasfnejWtMAKjtBxYRjC4wGMQ2mWEwzWgaxERKUwWmMjABMRkPIgIlazDf1OQ9MTQ2FKuOyWFEr6rvV4MmwgycsyQBlmMWD7ScuBO8g5NmKLxY0qjevDVjDN84KtARfWhCBRl/dexuXNB2BQgqGOfcXoImKng3CCeJQmLWghFzj4ZLQ+GxBoESmUSZa9quBcPgmjK8s9CHUWWlHn8LZn1f6MKhsGRtnIATAOsYkNhaaK0ZE9z939KemLwWLsUs+6DBDqSAXRwTveP1mTYGqySO7Ga1yZOtYa2xxtzRtWISi87SEO9ZSgIqaMeeOgnLI2vA0PmOdpts/Ksk0sQYkCoqNBaSKoRoEdRy1GTHNhApFeP7Ns/ZCYV9qMwJmEITDI6JYAggUwcMqgFg0fCJQOhAro2RPCafQXsiFg7+NHrljRuXodelUwBmcEjOWaWwJw9EOs38RegPvf8Qw+GsG66SS2vh6DZ2PkORa2ZAAOKWdN3DDB2BPfezm3wCoIN98ix1zgFWwKyLkkgNKK6JNUJUEsQTslC5Ygp8jEZQubwcvcoyYLddXzMGe6lyxwo10IAhOmgMBStEBEqDa4zSQW78nJt9p70hwyDTLvtMYjtaj40hdDBGAPKLhXtu3BMBiNAgop1cB7ZB4nJU5I/ePwcIJn2SVfIUeDLwYqywWisKoKq0zEmL7FUVa6mo7aEtUSQQTaIsNMPhWOHVHaVDfaKT6L4Q2Sf79jRPVWD5MCjfFh6FwWsCcOU1scjkxJz0KSwcgHSmpnvPq4xGlKHeqpn3mQ++upK7cUAHYPDMashrgprSLHLkh00yc2jTc4UXy2pevfCCYoae7SdQKh937hRvBTsmIy39gX/aWqmybId4odgBDUdQrqDROJP/2XOPUvs5amdVUVUo76/ph6jl6jBMZGSWQ3v3TT6wLaedG5t3vAu/dbXx0xVH3yJBDvj+B1kIVkerjq1WdZUksT/0UhG5OUlYW3sUVn6PrZFG+vLlElhJHabqOx6PykEuNjuOh7K0RnsF2a2/NGP1yzW/KPxjckePHK6yBwYteAlFaHhQktvDsirN18cYU7xYjBclCeQTZMAl8HDRzY9/3uozNNXQmL1pjZHdsLLFw8mrwJpG1e12ILng+M+qHSlDGgMIZWxO5GyaoJYJhGK5FcUg0RhZJ/PGdvkahXOMFfeDRZYgGIgmK4rLQVk7s0ZPmlKxpWDPDVtrI1Y/uF0Koxj12NiHnh7IDAIhYm0oQFkEUiHL/Ycbv3Ge4eCb3BCZ/2jY0ct/2M5wz4QAxhnOIoNQB27l5UnTmJ1QCChEI60SH8KyLrTSZMDYJEkn59uU9+8Lrgg+cbgk8fTpO0DQ0Za22QtqndGHL7Er48SWRFKNDyUsEeYVJOBWFxC3q7JjKpaDSvilEdlMadedldjc7NRfmtferHaMi9qk4ud9FoWwwi6tUalRuhoq8ww1/CT1jeac+8fjLtSSNFeAJGtpjfAHIVPbivUMBo/202TblE2yKUeXYwstxCdS9H7M6ScGqLCZEtoPqjbZrw4LHw+teHAjjN72CENtZSqAtIGQMh2w1+AAx53T1Mb/3202nntipaR17dWcNmovLWopOskwgxpZK5uXUWOFSbzXQSsUQ39F49WIyIMzMrT11CaRGCMyVpnczEUsnC1dOyjFIZ2Ca3JGqXugkWt7UaU0CIX6jJVt8aswSUg3migyqYwTlv6h1e05lXeCSSay0e1IoCR4fH+z1r3Uxp8aELB5dAQXwTCRWWkSe1Sigv7VoRnAsN70uq1zm+Glx486Y7wmcMBihAoJTqoHJBAlfHcLCkMT2COKUYV2JvHBh+hU4KD56ySsVLNnQqqS0m6Vf+aRpT6AX5FHeI8sGXyjnUoCFYRoMGxSL0bzOn2Q3zRkNgBY7ZSjlmALZ2CqJ6vf+CBDzORUqrJI4kCFEpvMFw9WHgkT289sFlqK164EmXeojIknhQ4ZZRLyZ7dTZ8rLbKekyQpA21OyUkgpdOp8K7SMMUbRAl5BSHM3odtkVjzo1A3cEOYNdpwxG47BeAOGa4ezgWenrjp1cy41IPPwY+e3B7HOC/Gh3uuOAbyG4Hy1dv97EdNgVKEBcaIERfFZtNO77forC6geIFEG1h/3QqveLVq0jaIwXkWwq9UhFVV0eCmFaOUkkWRyop5S4JofScYEAcrOTxvmK4yH0uyv6GUUOCFgILXUzPySeigoekjLCT06/wKn3+HqncVycFCEnGL/K69q/b1NKcbIKhMoKA16f1GNoBToKxXLr28DTiBINCBpHx+50CjKhPyTptasZ4gcZb0r+mtAd7M4IC6S2dyOM/clRdUXhSKYIogZ17lL/rf4FlPBmG4r16Z9KmSAJE1CAYIbjAA2mI6U57nMiZxvqeN8An2B4otkebffXpdNQnQgRZkDXqjskUapKJaCPnjvI7JoX3FcsmbFRkDpIn7nr8dGcHEb/lt04L7vfP5VZ8GZgqDav5v6YCpWniIGY1MSf0oN8N2QrTCIFUBb+xo2Mgo0+u1DPkthx+Udr9LFAcn9HdpgLIH+ewXDnYU8V0TsHdQazoOVEhaUiU7X7IzCPM2A2Az/l928dypPztp3z9XpCcPq67dgap4L7W1bUTNHWDfbbjmJ/MsRn/tLx05pzZbY8DYRXrF2+iMPrL+4Xr4jWDirx6UowUDFj/s6KNy0XLgzC4u5TehwEeNeTCcYqwxt7gQyFG4Z6IPk7k/HQqPohLkwKeECYi6QgoJOexo4UaFBpiADEByqykLBZCqkU0SNgw3IQ02NASnuYRJgjNUHNgxwI1HVHKFgLI6gB6JSrcHZAGpKQklVAc8Ee2e8/SrGrGG+0LLyu9Lzebk1lsMTU4AL4XolMSuA1IWYh0Lxh6DctwS+wbJsp44B21rqCvfsDtQuQr1gniJfB7ioor1flpdwCbqnmoX6XXINLvplA4SOfo8cIy2OUWYcrwJG0wjvGM6yomxyMAR92JQlZt7Tibs418JCSnBBzcQmGmODu6hIgSqTaKnjVEdCwZ+IiYgjE5D0zQp8dN5EcX/BfvX6AN1u2kRML3JSiadOwWepOk5RLAqO08Gyg1L5dNKO7myXs3NnbWUx5fGKWQShPJS5dQp1Qodk4mr2ujTTH5v296ZqhE95LbycHkux2kOzvbLCrKnMGdmSApb/xxEHoS7UjhsvGFj8ZvJFRnPOteyaqDmiViyFrnyXqEgiXvL06XSAtJscXzi41MSu8aqExB/oeFiksPYq3vkZ9/m1qlYiK03BIuWe5F7ESyFptqSWfgjjqudJcCyCcnYyWJ93b+/XNYFWTQr+oUJ65HGkFcBOhTHidQ4ykJ51iNg6ME5A7piOA6FZ4VnFmtXLTrw2NRzpYLHVWoFN7+hgi3C/x9MWlicZUpHal64mEJoAFoo45yKYifuNqF5RMHnSCu2g+eMWopaeALh6Qyrt2QMLpdI+L9OIw3KVIFwjpdOWU14IaxwClJiNRsN5KwjjycgZO1ydbDqdtvNxdT8KiIbNDUzYPynAgHbhnTpJakO7kLfkAXAEMdaeFzzdrVBMtP4P0QPCdibvG8wgP9pkPVh0zFcN3nlHOFZmM1ASaiQTFm2NxJNas7+SyUJhyR2u4bDFk9/FRyOZIkZpnLEzGM6WvArVPitPXnjj7Rfe/cMfnr0V5HgJ9nsq8eeRSvVWbWIdrHQYDun38PeCUpyUzJSvHDp6f+ijMqWGr/Lcuypa2UlHnwct3yDVuB/qP3vtKhYEi5WkI9sK7F1OTDffDYM50gekSSv+vfXfQYkMK2ZicOXGulCoOd+0y4NPK+B7N551b2Xq0Vglj+bY2PKxFWcM32VOCJXsueJXomP4UOU39Yw12VYOZ+a6aTFWvTx4+D9u3u1H74zk40f/U23ms7+wr5+e/W9B/O7dsX7y3f/SW+3DP32lgHJoXH6Sc2q8OqRelC+Zf816ipaDa7Sp2VT0qam6p7FLK1ehZHBPWDeT16IO4i8cnRaRrEkQzhvm7Chye0NYMltbxE0GyuxIC8SDq6oiqjxK/j+cFOe3TpnqBIuLNC4shYJMdS3rgiDPWAnUMXBWOVcLugOTcFPNPly7KJqhXmBKKnuV21hOqmkGc1qgsNHaNSml0gDrG6jiELOx9F4GG3Pn5ajVEU5RIxI4kddWouhAUkew+aQlwLWb7GQ6VehPHfhU2SdZDnzDWG6ZK3dC8GMuP8t5J/QPF4mEYfGxLmlwqBAYMJMhuCTy5lNKM9LzOk17ntcFUw6O2pHkqj2JHwI+1vrUZeQmfT24VL2l8XT54jabMH2gLe/Yh7iwjDuZHbajSfBQsVYpz1HhWDgTzx0G9du3j43SpCDt6h5ZcM2wcD6mPJP1xovOdeM4NQxPv1shRRVcuse4sZlezQgs18f8eXb8QelF3Hcusn+izKfGL+88WNM6FfvLYjZvLE91NkhQysccEj8YYpDzhPuEON7p6aSnQs9iVlY2WKq42IL6zk02UNkLF6yd8YxMxY3Hwkc531pqP7YOzaPIauwkTWVmvBMuy4u0wb7z3YnD8SUBJJACtjjeddvVN0q4SQdJDulqjq70suV2ccuCcRa7e93ObrUrE8O05sIEksLAYDj3jVTPFSMOFDIQ+OVzR6DcIJAIhZPNTcJt5dswGVgbAzcaPaUI6hzFuTLN77kLk8ssU8y3e7aNMYmrKGZznS8VdcwNO3EbANKpIERDw54fcoGr0F/dj8feWTfoiRHbNDb2Dqce51HaN+XG6tVWb8TRg2W66Bnmbljb8ZvSeIZPraB2he1j4gxlztEssyp5B265G3MOGdZWVOeTJuSUfviRq+CAgWL7oXOsi5HEc74NGtZy/8MDNcstNvt9fvsxYGet7z8C/4yGbPqdEx0zF07Vrn3QjhnNtMLV7HbuRxFu3Dl9caO7eAgvOtHYMNvevaUgFrxTltHMQq9mjNbU3FU3aupG8ZzPWXtycJ6z5G2qb3oz0NZnDj/jxadGHi88TnBnSQf8UQeniHfx8WEJRve+1SBPh8EJKw0p6WlmgJ1GY7idbznwcpPbwYm4gQOk3z+7Yb0SI8wdcRbaieuJm0c6myI4BZREO+6gqWDqPbHkq1zg0CfSLN4RLbdFmlaM9AbOurPq8NmHvjtYVlw2Ye4ofrS+4iMZnU3BwqKx9xccMn/barN77EzHUqG38Etn5dKrpLXc3X24nNaq4ifY91X9wTLrorfjl1pfP1ffOozwB+/kcpKcRfROso3ziVni44KpNaeDNI7jQj4x4uMMN/3nQHqE5fH1NrG9yR3d6U901RV8DLZQUsP0dJ75pJx465y20Y/nZUPml55uDn8iz6N6qtj9aBvbp2Ot6S2+3sQJSHt4a6moHBSV70PhfgoXqNxPJR74HD79UbZPb5cZwdu/4mEkDYmlITj3YiBtlzF9msZVUiXNUnPJ4mzt7M5gmIs4h/Z619QjTYFf+ewAb6a+Y1v9tVanbuqIo7wtpDjDNzkSbT3OzVmljoKDndkMvjcxcw+mN+d7Xbr+KG8en/gjdIX4uMWlHBm+s0eXTm1u1epagneMbycJyILIojDnHDZwT6AtvJkkTyc99RZwm2QzvCxeM2QKk4+vxd3sx68ItYRc5ivNUpPvypOB7hY/ky+sY1gcOocl7U1AZ1DYcNN20LTRNnTzHc4Z48g5MQb+e9m5yRCd1/APT3pSRXPL9AGtJHV6JaNzk5UJ2HA39T7HmZb9ZlQ//eKisZKxHUWEtfXxZ2VhEa50YUNjXbj6R709X0D5Rd+PLmHY74eyJuscdaPhwZOtkURrlaVijVhbxXqVQJSxLcSGxBDRFjUTULYgrWmS11SvcknvB2x1LhVL5a1caP6H4KFzWKzdc1g4mKwpb3nssRb4iRJcPRVrWjE4ul/c24O/ZbEtzAT6g6HTioov2S+OP70pZx0BihFgi1U2CAcZBwcPQttdoe7HStoP8wyCwy19Y3PzRtCTUbP/cHvJYygjlIxBA4tAiowtJeorWUExJftjRU0J6nvEDBq/0QYQSqC7lhhPM8Se5o72fYt+VAQIDQpkX1X5dGnP2VijdHg5rwX+Z3zC0aP4o1nsU/o+eAaBGiO9BIxG1uJvbuMc48SLJIkjKFaqMfOTdN4YzeAyjrsUvUHwF+94Od1MNvGXry6f63bn82f94ITrLw8snf9fLRRvDs3fGV+Pv8q19Mm16+eCHo3e7KZHag8rR6PvU4/WflIfZPeXVmrjQqAhIRKEDDgim7SBnkKmSF1s/Dmjo3wEVQcLuSzFCGTum17C8fMr4bu+bhm0WNnq2kZlleN7xzsZs9pb5V3j3h4eWex9/ab/Xl72/eA1vv8bX216wg3FWZH/c92sm0v93YKfsvRanh9E+SOG7+2VO01huOAC4/6i/OAeZmesfpB2oe2r94423Yn1/e7F5EvXa62L3XNl7BdQyui5nis7DxVp2Gf9Ibkg8kHOhGiPo6+aDk3+UcW0XBFyVEp+a6NB8arOifGUeu24zeT79NfKQNCjFWd0TFZ9FkQWAjEqweDORJHCDveHVsAqRvNakR1YORNQwt4R0NuYFwl45FcByYUZFOTIELSe9jJOsMhVjpm3LuttzwETCcaxwoLP/ABNCRpQQTZ0aQNvOKeHmWG2rJWyBb2bdlJ0uCG52LzlM4eEg0hypcJhu63WROJ87Hlw56fioecqI3LAIU30IBYyhLVajaxlQZY0VKPWKNPcJWIk+4pGyi5bPjQD+qjdrO7O5tY1U/RQhehLbMdo0yfvpKEw4qrDFC3iXoMFEdFzwo5mcNuQnLTokZmncshCYOU6pWH6yzIR9hkRY5wGc7vk2oeBliVkfRuglWkpxq2uEWHOtnaiKGnVHMVZ9nzaS9nlpCaV0LAN7tGk7x1haLfcwrMhS4ZmYJ/WzS9pdcppYEYrNJDC6phLHDJYMShG8mMuJlIaMWKYr8dDgdFQYpUpuJ9h5mlYEhmMuDSYehgyQQkDizpT8pMzo/aVfkU2wxIiRzZSe7wbNCRmrQ3ACucpaHM4Jcerlq00vvp9+gjTv9tkDauc+N5WP2DsZMa8cNEGLl9mFjNzJyIoCw03VsjEagEAQqKSWObKIcDXVwgotAF8gEZRNcj5b2cRgOZflEKSB8dhJCFvnR0SLycRr47ohEpXxtluVL+VwmVxYaSRizJcs1C+jsljMSfclqTedu8MmU6iqlUYtEhPD5klGoqS3J7AZPGYOiUWmEgdHLjbuJTlS5sGqdtS7NIHXfe36wf2xkob+7MXUkXv6v3XvnzrYvDr3YWli+7gr3rsEyT9c/txyUVufs+VDvhxwJKBi9tWltlbWrTJCgNRkVFySIQM+UFEWi9J3m/N6nqilDvAu06327EClky+rdBPNRMZUAZ9+Fiwx9pK0Jc0bs6rFrVEPPjFwHIY7B//VGJEGcrYGJbpAIzAhb4kDMPIAR2uE2FR2qaTTBaRVUhF8WOuJZl4NUyjkWHQ1zxQE/Ex0lU1kHpcsL6ditNOmmUsO3HDVeHQTn3PtzBQHTdLJb5k52G0HIWmzwyGfbRWadELCtnRCMxzMRtItORihKqP6BQcITNtMPqEQxjJQeMBEWkYROHzmcw0VYyyFjPVp3VAR2mblalq3TH7CUTqIDSp8brK+ZRIH+52dWtgQj6h5n1mJMFtOU913wSbVtz2K1jVzVXsd1N18apPFpE//f2H+3Z/9vv37MZProLL/ol/V+Drjb+7Z3U+NTO4baVX/xG8/xnPdN/0U+MFWvLM4WUVCP4D3pZkl991EX7/aiy9tOcudvmcCm9DJjOm3Neeh9eE2cWrWu7dcde6hVIGLljFLv5C4klkYt6QN+bCFaD1Nq0q734QwE4DQNSEhAntkbbnjUqeQ8lXi4YGg4VR+hiizgTnZxkGFzBwUnABvdcvEsvqsoU7COwMFAEjkzQ2fsdftsTnL2X6tS/0H0a2N1z0sdiXmGkXeOuZeLvEL3ZCOOsOnfkb5QmQQbnEL+B2dWnq+KH0RY3k2PKrYJYhhkczK+IkL/Ep3TBcYHLtPZ5u2DgmnhH/YtbbNzEypMOSPM/pCp3MN4WIPYRchCgCkRdk2wI7lqWecUGiYJhctkiWvn8T2yNgH9Dk6OtxWOTqQgzsXfFwpIfnvXVwSbOqWqUniOhiwyRrG8UC4Umx/dgBm4eR4LfOBWwlsyRd3C1Ha4BDkcdeBaw9tzN08F44XvUxiHce/b1AH5zmxVdmBjWaDpf9ClgRe64SYXPLMWAgpUjo00zgXNQBrwg8AkFEDelieNtpTtTTUYx1QK848BKIUbMTzFB6OglMDDiFIKnSpVOAtwPKGD6I07EIA8jiNHWO5Oq8BhVI4MgDVupjuu1WbCSQf9+5806kGpJ4bEnHjV7FAV+yuTu11aLmcvau1TWqCNzbB1wdW1tReH4403YkCB/ZxEOl1hLnVqc7SGQYyO3N2YNCKtwbHsJ1esKdV8evDwgZ6E7OipVYZfYrS0Mad5eS7B1HkN49fgI0VVu1KIrWbv0AXbAcRKHKICfj3IN4T/Y2jXQsvRZiQbut9YsbYQrbydpFQ8CaZcTtCJFjnGOisr+OVcCOqsn6JBAsHBtwTIMHSx68R1AiHud1MsvphAJXfdE6d7xzfRQ1E0PFlzWOFH0YqCzLtNn7xMeN1PzDGUBUl8r+iyOHkUq6YX5xmRQnZP1ScTAUjt6j2KkmQ0jEovlga3fHEYQnhtNLDKZE4+pX+yTEylduPzgivVi7uXPuFBzUfNHpux9jsWSDsyfO/D0gxfSTCVB9XDxQz3kJavYPnYi41RUhnbBSguQZ26hcuSKJYQY8HZBFBlFgp3LAhuCbCGjJHMIRqJ3zzsJXLAoIjur8leozvAEM4y5t0vro0AVgELRcwlsa5a3ivqzFKx8pGYzlvmNAdYJpoyIasvGYuQffiGjOSHXeNoRKMteom6/FgaWISqV2UmnU7Qhi8sGUmMkbwxEoOsSje72ovhkSt3O8T12r3MWyWVBdUyCeVFrecX9dXMhL6y1PBi8ub9zS1JpqLh+tLp70uaDOtlvvxOothQUdlCnioLAVSFwAvmlGIMEH4l7DnLEfIYjpUb/2CSGCZevfX2cvEe7z7ft3xrsSsNlHHeBQ66FWDlcgFtJhM91+X0ohpsuLobn95OPGJzqC+rJitQ9NTMXzJFICZEyPyRefDTZusZA4fDInypkUJnSOQ+hF1vAIGIWl0aU3okJGQlol6sbhU3G5wegXkMT3+NPLXvXEVwteldXw+TW7S1Bj6ZHp/levRKHFSerejaWmrE6yWdTEk1ynfoaRTuko/2rB2ewMK3mKR29NxD+TDIxhZeJM+NJKx+jwMqTbDdy6X34PaYNlz1ETqvonxBb7mGAPNdIiEjNXfThWXoPNR+QivZCSVvXwxvB1W6TXOLVaBLH7Pr/B/1sbvVKZYgBn89KDu6pMybHTUVGvnBA64SXPmusJ/nXro7sb5+0GXtm74RN7oh+6omkiY5p/7u7grl7H6evAlD//Irc/dbVm0+rWgcivd1exd8O5ig1GJybjLxpzefBETH51zakttrmUfxGhndmHk4317JcvZp4OsnByFoV3+PpyGH0A4kIkcfN5p2qu4S/GouAQdwX61HsphEmsBE267SVDEIEIGKyxMCXpJwJ5De+80FjJYrLSbK7vQLEX9kKTuaObSpC7gF/z4vW4/athbztDd/GCo+lhYtWB/cPubfpYrPbB9Gp+YskfdI/5BvMiWUZTm0exCZ2Lcsc4ssqmXL4aTHc6liGr3bp3/FAtkje4/3AFXnhUDDR6JPbNLktjcKV2QZoO5tegOZVHK/XemtXamrXVu5T2z5996LNh5si41JGZw8/wsUlHees+iToPDS7mhePFrHdNP96T23ehLVmM2lpGRfeOyo/C0f3ilnP8+IUHTf97wP9NeCfmn5g7wqESIACSyy8gQw1OTkuWmKmQnLNEUqDtNrMWBZQm+UcCo4wWkBEb3mOcDFpktetlLS3UpiM22YBs/WaCEcYGIuwunW7DQNjABhi9AEtMSh5d8yWlq7wurA5tiF2pEwAs/s0QPWa4Yj2vebD3XBmPRdz8s1zhUbCeoE79bLV+nkoVOsRDeimh/IgVjsXvCaVUQR5tY+/9eHwllBSPbVOvHPvj6OAfKULhPXxs4fWEGvFHFXgg3tUwzs9NmE6chBMaOyYKMZxaoN0tvDsXjkMnfFfzHsyj/CnZSclTOjMj/hAL9SrSEi806b0qsL0x3ydxvZaQVHohNG/IWJu5NmNNZlrKdPE+4k6IG9Vyh3iQlKSGVjHevg8eKHt/zoT7Fx4Qcj7rZqjF77xgFJDRXuFP4AC46Z9VwjWQ7mLYzS7Y7Wq+YDiFWzt1LqOLPnfNlJUqFdhHttRP4gI6qbehRsDfG/yrqEKBW2BRyBdA+LS11TX0ulTrqluVCkB/sqh5s6EOxdQWdGKh6lieWpUQ4s6TVPd4NebuHhppsqLM6JBQq1DA3uTksnMS2IlzY66HQNgoRYhIoyYYog0DMAQHDAx/qXfEN+8zLstEKG40xoslRQrVbhcqdUmSIEjhgLrrwZSBnykfByjB1+vAoQgSJHdTaC67A01WOefZNgoNFcBfR1kUDouTQF5C1s3RLqbNoWjn6KAlGgtEgEQnBXuQnI0Ktoifo3153uL8S1IOHxu0Gp3JVSSm0CThA53Mt1abW4M+1OBUKiYcMbeaq618Mh1IcF5v7kffn0xlUqOHm2d2Rigf9imuFa2FUcIH+exJih2+OwDbcXG0zRoONK30cWrdWcYwmTxeQz1eH5QVnOBFql1rWAvXBPEVykTWrHSM80uViANqzKpbGivNYa2fU08M5Xab901FXk117FaMAYilWhpaq83qo9wnZEk6l6wmwHfz5eW8e9cindKCv72Y++NdYnznnWN78pR54enTLzSY+/p00+EbhlZNJzbDgbQjs5TKaqzrqe6pue6JTx9Yo/22rlbSi3Qp16GaaW7YtyXGINP4o0dT3JcwdN/+Qn9JnCKGr2yU+Bfu9zSJ94r1zEF6DZVMo83GoRjZe+g0Oudt9rCNFBqNTA3VSPYw9XVPAprAyFkzR+TZC3cjYjOiFZ4iaDoqDLouutMlnwAMeU1Uc3jT1YW3T6nzH7BvuyVt+J2qbWesuGrq2RuUyfoCCIWHclkFnrKrkAjjs/3OnQn8ahg5Rzwb8J5OAh76fmD1x6wi3vHhMHBZyOI8DsVQ+z71qfcjZAROv/mGQLlrPzucsV0VposbVtwAT5VQEOALX31uFSFGrKEmY137lTfPN69sX0fTe90AAh2dbse+ABAk1BTAZlFwdc0JRll3j21BgIhVt2IA7c35tK5zbPVhDQXQsje5WcZeXKNxUeQ6+eBYH+q1/D7IsR6y2HYWM/XBHt0kzrbzvfU53KbwGl0SjxgtSIQw985vaj2hbx5OQAwArhkRhN8P6ZaEXtRruUiPjUwMH9POzRJKaKGAMVqwUxYaVt6TNsFK2YVRI0BwbxMGwjEJiKWHUY31GAkN4NLHowaC5RRntI8d/4MPNvDyv+o3FykIP1F+Gir+aUg/XRDuP8b+FRkzbtfUXePGRH5tVDUnmquMI8qI5obb3FW+MAVI9Pp7BTaOC8fuHFNe8R/srlDH3tE6jgJml9lqlod9PdacDg3O/Xkqjuj41NfUMNLCpJob87qqsddU0Y3QsLspXYZGhZuzdsqFIrt78N1h2eX0GFHVMDalScFxmwcHWadka1nRsoA7sdZwajL1RgxkjSWoZldRKA8pHrGpYtUgO1dl3TEHYEaJOvV2pUKBknhCS0syWdOSbKljRk45jo++MpTcfK4qVV/PwIzyGQOoB5DNZAzAAp0RBjlOzjhOAbBJxIgB0XfTiKY5k8FH9dARjne+HalVUcKEkVsR4TYgQXvHgf2rwxLEd81X19d3VEIvjSt5vPvw5oUoOxAmEYHTc932K8A5GYyufHugH+GKfMiLtgLGU+uV2GnYHYVxCgTvBizSSzmLvN0ZDloQePWK7ddB2f9r5nJ1b/rJXE96r8rndgC2KjnfkImqHl4ZhJ8WzeolhRc/tA4ZrW4O+cY5oHbTvTTuUWH9eqR/E7DzDTg6kb/JGWP6eXd7Nlkb4qVmFXzYGPp/4/99oi7Z3MM9vtnCL+CLR8JAAH4qgtvmK92x9QyrXe9f4bMr9IBTp4D4hFfx7kTEMkCUPu7xeuDYwuaw2rp99XLHtKMv0F1+tX+OGva2qWFfRXcATqQioi0RnkF04EDCKRZIuA0g4cvDzTK8ev95Mgo62IjDAhE4EN+sATBpEnTiwtZNj5eMI4yirOyoX6/C3/l9iq15ZP4KgMHB4vgx1VH497jXkUKS5jktpkDEqvr173b6gn74t/+GBZNL0kH4gDWtWB0rtLsCwLCvH5LKe7tbesu1TKamYktL95YKDbPQLGs0NE3WhMDtHRx+dY5we4hwjqLvEOAq7+oGUBLoLUyxe/BdFzwTeNhT4LtVXZHq4ZhFi0o9l7pC3yDKQx+h0gU3B3lE5kmnselUbQlK5W78CrsvnjjOuDfKlppONo4Lu0FF8JVnHzOuZZwAO0PuBE5yEQP0kcTvBA43SWCIQYiPZTzpSw3gLKmq4pDkup09lxwHi8R2M5t/CPpSzNQ311IF8GquGulVb3nNHiC+3gA/Y+P3hhzVy8CvI7yphRJn3fo3kcV4wf7u/vtGU5oLuvAD8rTo9yrRtzSiDxv+N695zu2HkB0RcJEyeqQLbo78vETA5+09nIIr6gNNbvMrnvN329vWQv7RxZEasLm6oO06+J142Dz+QCf7w7Yvr40/Yow7cF0IF+wwc+iV3wKXJFFntTDklXa7TdbJ+82102zWaKPnK3G92vX7rgy+GGiwfUuZrVNm+m5l4fOQTd1dn4e6au9w0pOr6fSk8yrL+d1m6lbTgVttxlacgt+NN1T556OY2tZv935go/X2weL4Lm+BY/L2mdmTO9HYPUa8c/PqEIaLGKbkDDl1gnDFc+mUG5FRXKVngLVxjfQbU61NtxQ95YKSfhXlg9GQqte80x/3mt5Ed8WF5NJBLQdfslj/EsStGMWa1PyN0ZI35KXIHbtzZyCXVY0fbqpzF3kxOgt5YwuL/cpF1062O+13FVvgEBrF1WeQh8lCLefWP955BmOZPSj18iruTtSubpBLX9Mfy7sTk3R6cSQywLHE1L/gZf2czovHOM9TljtVK+088OQZuhQol7v+HLfHzsE78HuIGKfEZCSBTkZXlz12m9ZOdDm6iDSCLB3qVEhLJuASY2uANmCrdusUBvHLYCnWUYq3nbi7q/PScpkY703Cwi56CMIes9Ec/cy0jvBcP0BYE+EgWmAvbtKqMHzV9/oHzGgxoq+Zum/w5tkbWGtDgr2XYZ4lzE9dnS3XalNIUZu7U/sC4l7PyIkb1L8gVCf/wkb0P/D5ygkLTwMtsAwgIJqxf2HOZe/u1g9id04ikpP6q8E5C/czo03V0UzMGu1L+EYDcTUjrzJjcVdmVX7mbHVdl9cVwwme3J/0YTHpMvB/Ho8CPf/tTB7wZrKnpPBSAMI8Kp6K4OZWkxXHwzdRPJ8QqOe2tqbC86YAs60FxA/Gd77dx/T0k9qH7aK5s7lvbTxXw+/h9w5G+8im5mf6fpgHvqd7a4CjP7EudaOMPmBc7uR09Q/pa5f5lc2CmZ3Il8M0Z/AHXsIXcxdO4s/cVgoRzz92e0T/fnuXyEon+iP98fwepjNfev+KsJ3jytdz3fVhhu5clOaNfLxts+3ZB+G3IzLnioVffcbXKrYhtQ/2z6x98uRuSYrfDbc7nzjUr9afN5v4dv4FXbyqDASdO3d+1LzzAfsNxb2qbhhk59Yl/c6HeD06i901ywrrk18IfjUi34R4sBcj6MMvzNqYgdxdn6T+CzdCMIG6yVuqXPrEgYGMpRa4anNegTR9NC5/waRfK9kP+wXmnBTCvcUj/kK59zmbXAiPZs19BDzWQTNPAK+SlIJQldJ53gIF4C7ihwSjZ2pjXeAp24Puo3QD1zW/uil96PDXAAaBgANWgcElyUDsEoaXI1e2MjepRS6zka23EcjC5DgZyOnkQ9sAmr+tTEqiTvnhZSco4DmCI81vEQW8A3z444bm/GAgDVfYGkQKs2K9BSOE8OPf9HPpigAdVkoAgYeSu4OsxrWIRHEkoOrIcv3Cd15ls6F3OCo2QIDH4w5DiGsQ7mcOJBhgo3i4sYYCXBGCC22Lzu3WEPx2Jh3ktsr8+uTZ/qULjZAp/f/qNJAmp+LWiGDwu9ndlGMgqlx3FJ4R92gCCcSmdLkyCLc+XwQWSKRV0SHJAH8MoqBHdWyVUHNfFwbJkG4No6gM1or+HEmDq4HyZjfUgDrXFzJNqKQonCGwpPFwKiBYgrm5eLWtRpDxCEqbPPFMuAuyL5zvB3bTwqX+2ZP10lKuyUpYnbykrW107CB7KkDRbh8DDCkGDX6gbZVZsigkQ6HBWV/PtHEoHfttj4X1SKwdoOyrFh/lc0f5TXDTwHQ9JuYL9tyo/7R4qKX5Uc+5PZcvsi8eONCz5ukaxqSvD5t7ZiJ5ah/h55hXR0HDEZSPsltn+wt91F9iooRRn+q/TmI8aoaHZl7eY3Kchi1Di5sfYs+5PMR0wxTz5TjcgJtSJHdnHYk4tWOBfwcdTMBiVJrWqYivCp2IE/Hr57QyngeZTWaQaWQIa7I7IsoMbtuebP8lOaCT8cLxAhitZLKaqyaRKVFkpWSr3qvqrJ7sPVGZTls6VCLEAFOXDC2lpSsnepP1Z6u89MvpSnLUIOyt82SUeZbZJGVMQVk75+T2qtMRyaertp/kRMas5g7uqDydkrI/b8cgN4+3OtOVvz85eX9+HVG+6thVeSo54lTlds2Nxu9Z5LL28HaZ3HIPl771fVu4SKAgeZEUgpj8cYTyB7hNfduFzUdEFB9TJBYIiUZmTFWmK+I1b0N6JHvs3nvYAxeXdGklc/Hw/2uTX46iDRqvSZ5mgsz+Jcaup+4JoX4K2UPdBJMD2mrPptMGPvkWLWl9oRT4ZIOXwIuQTW5cMbFMR/ZPqKpB3XUDAQUAgxSVbcgus99igdvcRXPmLJrrtgFuMrIcWRDWZCgqiuGAQf/tjvZ5Cp1QAVj9HL/zCMN8u+UGHzgAv8KWYcXAYo701hlw8OEV+HNyAfyjP5vY/gfRq4FbH8fxSXNM9laOYR1eWYnvPdqcNse3WXxx299ha+FE4GV+4I17czkfA31HXxvn4wMfFd38CTl9YUASP+B+2mVUKcKK6vQM8ZzJHj+Bt+/lH7Hdkmb6KBfUIg75u+2aAFxaZAwMZJDcLWred72Knh5lb8+W9BNmuVO5p6L3uy1benqVPeVjfjlTl21cqti4UbF0Y292lErq28Je5S8dNlC2NrJW7HVO3Nv0JLFxT6Lz3hWsRr9wzsqIlW26NjaZvVv0jLPVXw7SaNu+VNtGkFYzOAjKAIwEEIfCLVnklgBjxh8YgNK9qBaF+B36Qe2glHd/ClcESxpYI8IRFvOB6Few9TGTXSP4kTz6jfnZUHqbfYR/xNj+mbtc9/P3ux7AS4aXO3mcE3y8nUgLZ1bc43ssG9ZzFGE5lBv6eHVqmN4ZnPW/O0LloU1nzpQfUG3erNrHWhd0ZbE+LUUBbe0DMtCaCFaIB8CFhwY7dqTs4EZEoCkW6URkJHqUPr4q8tekcFnGVyKSuVvpeEvlY9AdrH9qsUV5O/oi4bI6QWGHmr9+K0K35xV5MxB6h4MoGrKSR/uh/ytlZpeyRRkZInZpoXF6ITGtw6Xw2yJYAQwA0/hE4XRr0beFLh0PKhyuG36VuWP/V+Smv/jgDE1zL/w2XGzQPuL/P+7ALZzrzpcJUzLw56SVZJbT1tPpYeUxE1Y0xXh/pju60ir8osX5tGUR7Y69sXhCYNbOwA54a/4//Z7vlIfkw4WKJ8pUrdQsvBCHRxKrBZS9vlfI6424l4THLyDNQ73IM2fFE2kxrviwOnSES6tJm6S0RMCuXUOsLanV+04OnCSofxXeELj5cxs0wY6mRxK1JSlqenjh2kqSJyaNzRFctR5iIrxAHHA+1kC0x5j6vjwD+PospTcOQdiv5fuEwLbZVJIbFvwDLNYStMyXAK+LUHXBG6f+AP1GjVis88ZDbWN6oDXamnvHnOj1yyYA01gqEHV3mAAIT8YeSPx/s0pUuXTwJXTVJjcvW1fS8DobCuVRFJF8CZLrOB0BQ0VcjzFkNeoJIERB9yEi4EzJgSQFztHBScTNmioJAVUYOOqEipDiKEQctkpxw0TpWSkprhlQEVAVVJE7MATA4J7SEhckBkWLhYDxM3lkF0xRGMZEMdhy66nfrhlLEQr4fRQkdS5zMm6QygsI7npwLh+MH+klYAOWFJzjWAVEDVsLwS920acRZGmXOOS4Lf1l379iCPZ3+9NZvn1ZQFrCvflKA+U85dBnC7126jQ7vISb6dwPLJ7Z+SYaayuIjzMajPkkbjY4a7ntL2TOisDfEBJ3g3PPJJ2Ex3Zy6cWV3OWcKBfoRJU7uYeIgxbNhmxDDdN1LmebrBsy3dnjrlLQw3s+uWkU2DaiM8sReI9b99i2bpg/75VsqwzLYbn1grIbbIvlZubJObp1IsyexXWwPkF/iDBPCOt92JFsmDTuW0irPZ7UFEh7pQ/1sY4yMZytXSy6mRoGW39zeXqou10MD+x37jDvHI7CnSqBY8Ygf1zsMQdjUNgI8ZK4L7sSE/0QvvMwOMlwLbhJqgt30TDHdhf7nD7IJ4JzLJWVW4oSZkGjFnJhy4RYeeKcVAM4DVAzGZLjIVmntF/023W5QYzC5/NXKash0B5LxgaS6bXmcQg/4T60faT9qQDbe9WH3Y3twqq1gkrI6Mj05TaoS3Kweg/38re5l8OFtwVUFo3hqFMzJjg7Y3FMQyaTme3UOqk0LOXwyzvExuFXd8RKnYs42gennefXPpBpF9pvylVAQSsmC+XsaA4qkLGgToqaFZ3YyuPvoZuWH2il06YdjCNrcUpjO14Nwd2pvqpCsqhiASo61ThvxT7Rrirz+plA4vhLkVDE4tP4MP0Kw8iAxqVcw3xOzUR+YjXLAbNnST/RyHLozoQh2CX+92UfvUUKkP9uv8dP+1/eqrrtcaFEl+k2ODboxiWoV1+/fkNpaJ3/hvVlSQY3GRKH3WHDEYeJZBhdybrVldV1a3F7A07rkYur5yFMkvvT+N3A620LXNVxKAhynm+xBrVAGk1ezEie4l9XgkFIyRrBXPsCDwpJBGujoXNUiIIK/vkJAJonoktWQYEPhCPpQYWt4RD/9kEYi/98D4LgVxhj956IvwZPBP5jUp3h54AJ40ePt+rjAvD/AdH1jfnpdH6j/raFHQun6/sX66d/V5tfEPLCTqK7W6f7N04v7tQX93dBRX1ncWPIg7Gxf1p/tLpscQfsIArd//CL3sRNdxZO1xfmO4iwYXhq2cD82wXrISzecD2IuMvJg6sfqdHXswZm/z6SSN/FW/LbFQSDpJBIQEjCxwSmbDjcCkfhjPsnt4H908zPcqADznpdw98NU2R1MphM1EYSRf+YsH+MwEqx/0ymnTRrWR2B43yrxfvsvOx/mq29rTW++2Lx/D6Rt3ZH0OWg/6955wPi///sp/UHMN5D/z8m/sG/9dOo/pVQt32uVv2PqTvoN2X976thWfMelsR++T39v5GcbRfoXlAyQNHd5KGnl37Xjn2bX5d+8yK1lx/WvhJOYiTQ2vTAIopXKaImB3MDIYojrsroqmxUiSBdDETfP1iS4bYksRHzdI91ZjYUZBFoMAysJ52BkETTBG5CTXWSOhvVtCSQusbe9Q16LKEm+qikyVS1Ll+meiq067u5tGiao+9n9xbzlHNOteTU5qytZc05BQZEktn0r6tklq2GpIqoErAmf3SWlr9j6HPbZDNzwSjZJFIIESUwqcgWOqoaQZ0lWxZBQwLLYDaBgyrJoschxGhSE54QGlVJySwmJESVgtSpgKZrtRcmAlmjneuKUQV7J+GDBIC6jVBVqCJYxTINlrOlrz+NNX7LXBmehXYkzrnW8FssI39vWCC9+be/01NJqnVB8Fqt1cfatXj/aLpavGRlN9ZaX1jp3quQZDpGHxBiaewOQsJl07gwWi3j0thcMUHESiVA3oHhOBbMgFfjSgwfGJ14g1O6XDGxLkoqjHa1v4gwhT+di1MCL7OgiqLgKqGfmHSK3Egif/VCJunlENZ0znEuJbA2kQPPJ2FwqSQKR/x0j7Ie6fxGCgkVHo/D+OOeKlfPShm3Ugkt+jwlLzExPTspLj0jLgUdi5ucfbyWa322enuBCPoANF+ya/ntqnZ+Gm1nMAdfyF+kWgR9S/VHjOYHOq3O5vWF2cpnB2ylbg1g86H0AVqKNpfIccDWpkN1zVy9ugblRQgKRyBcBqUAX6eFv7Nrj9IZlyq4CALLwc14zgL1AhrloIrDB5cmNAxlksQkeMdgOmhkc5gTBSUOjEgmU2UHmUxr4jRh3jkBhb4lHsF76JVSQtrWz4bRaXCU7/LH7+W8bmYjRytkg7ATXBk7jC3johzghJmFQHuCUXuZQWzaiSVy+VxUSiIjwMviAUImlRbpAoC7l9bIaaRpd1wcDfyFoiscxsUKlFkTFn7j0vSMXlgNjLRr/5H+g+hG5inT8lAMrqXUeTxRjs9+vqj94SD0BtI24dzhw+fa+OXUqAp3/4n/9ha0c7ZjpH9w4EoYR/5Yxme4jxOGYdK7Es5m28JAac9m7a3QS8og29n/IsM6poxM/hFBwf3l6yI4a6yHmJa1BbEfSfFV/eLQQGRnT6cXSes3FdHY5UXIg4DhNUAaTBWRQOj8uFtF6d8KTrn19Vw5fO6Ydeq26IyhUxsnYgEZeoSt9UdMfL6C5J9FZwCugN/57s7CcMoWTq6zeyJCfcak7qmmIUb/jE3O/rcJvxGMyV8kuB9X7aDzKtZunw6NUYmQ/LuSs1W210jlThpChReFVCO/CnibG8d2NzU5pzWNjSMH320nOflmyIm0/V2L1NHyt9uE86kInpnc5mWqjsHjA/wx92XfUP03xZgUh8yskCN6haJ9V2Rz9z6coNJEutRPybAN0LAs0qDnrrJWd8b1noGiReBuMmhfivJSro6HDF4irIWkn3siP5exHmHgIjCn4WTP5fNAFb5BNejSEP9AvHCm4kd7Y7FLdXokk+kNilMgC+xG5i43Tb0EctsqjTQQnClBs1XKBq5c5LlngdVj6KtDqW7C0YxKTlvL2Km77SDSAN8xOd/S8GJ+M4/MNsaQ2ymOf7ZwKQXSTAVAI9ppbmVDjVBls4GXfKBndKzeZ3Uzg0pSa2LHHX044+tVtQhSHWNBANlhegINxJjpfDS1pk/KJ3jn49Bsp3pEZOXCfJRAcudVyF4lRg5ejNsmE2cBMhDQZdvO9KKXC8hQyzhFKp80j3lsy7yFZErgX3WHMGyTkdS6//2eQYiJI8MxD2laFZZTdz4VTKWxfvlpjdK/4mHCs1FxWMbUbYqDf1WcU5/+aAxhV33GR9l+TxOa6kvNBVm0INpUq5AngjFEwOuAcs+A1zGxmUIQAT046siR1CO8qFQee1RKvcCRevhw1GFeWhoalBYh0R5H57i5qSDKSI3iKXrEiOHUMezH+oaSw2g14T1ih1lJHYkWOFp4KVXWwVdQjPQ6KKcOJ+rPgSWD3Vo4FZ/Ce8flIGiaKYFxZnw4jUPiJcRmoPA51cFT8M7G9Hbomqw51wV2KcSWyiPXwzpG13q7kGG0NSALujyPctZ6/xzX9i3xDbgvTQyml0O/+2czGqCXzcRhCSlf1vU211oahl+zbJ9b3+0uw4xETLjY3g+dt1l6vKZR6VlauZQmvVexfd/MQ5WkIsAla9GnckEgkUBHQtNkoiDtSjvm+PdJMDmsc4O5twsjYAeScSIJG/wKX35HLRlaO1RWciX8eXWKO8WcclY6Gk2fNdmc7E4+fS3MYaWyFHJkOczspyEUDCMI4SE1ai805Gguuk7h3SjRyLvsqWJMt6KAYgmGGLHUzel489b2lODNTAKmbA/DBNWsTBFaeQMK1lbmokF6Su6Jt+QIOiQF1IvfMrJZvs6lVC5KPG3F43ac8YBlx9GEC58snN/StAhVjco9MckTCLybpTRAQJRShPC/RgKtUNCW5gSVNU/aPRnYGsz5M3QzluuzJcsJR+RlkCHpImq1otluvQi9z7XUZRnXGWjM6hlJMBhjHgVJAI71ANGSRmQ1pmBw8R+9bmXeqsElfitMXcHuVsZMTHv5MiU5v1A2Xn05bZZm1FgrcQTP/60KKKZcQBS7FHMhI7Dn1gQ7EGb+8lcgo4Y9vi2yfZXMTSDkbvRxPjwjcI0XuuSMYX44bQmkKSn3q8a28boTlQAXmuiCC4U7oXz1amTby/8k+FaoQwaH0KYzq75XhAYmIUaHYrBiIzJsQoazkTCLhBcS0VlICJc/9jnP/7Y2xWzAIYukdacCCSHq2gQmUxayCNdQRmVHgg0nslztZg5BkN8VUqwY4LlELifcQE5GAWD4WXGoThyS4hCkLwv156qxHIksm4u58EIYjpkoEfTq0wmv/c7P/dev4JXgCXM17nKkOkRBDuuHmxQyF5Q/FZ/WXZCpp5/9376r5QVwU3D+g9VfVM65ek6lWP0BDJ6clh6tpxIPgieOZ9YipQc2tBSxVr7pDzmGD/TKvC9pAxhckejmiHIihfo0biB6JTKO0PPGRY01sYUN5I1hv42Ay7MEKvX8uTPLS2G+aRUZUoaLzAMdfR3H+levPrZOmQ4gJJUd7eiHuKNHV7e3jpHz70C/s2/NGjOO0Sq2N/bv/DdxQcMMZ5qq/9ujbTFKffZJMvUqkDM7nNOmFY6d9o3L3JoFC1w+rf40Z5jUmebcMc3lm2ljC5vHtV8g5OGyapULtDIWtKVJQTrUJlrw0I0d3bt5QarvdaoIleEhjC7pNogXiErbNqwXx3cEN5eSsdgQsCqd+A0R/8H7I6pNDHv1UCFWg75zeoemm8zsu5MYFGl2+TK6uQjDefQDC1IYMGZsqNU02pCR2ZnRkNEYX2MNlR9CpXIkNEq6PizekAl7B8qb/Css0WtCitBFxR+OdhT9r/OPXvwXgNEc2zqG0CUB9o8wkDLrIzOJLt2tLuIlY9KKew51Y28lSIHPOjq02FhCWY5XFG/8LQKfBtrXt57NI8A/fj263rJ13PUqDJcatBeZPV+mlFDT7V70Yhh9tzGLfnHMHUb+PeP9+8b3+A2YFZeaHmMKuwVv9FXdCzBpV0i5PZ0qkcYF1qcIVX3Pw/L4gocrQNW04mGCownjomCtNnqKcDl5VZzYe9IbHTwpyjnF5XoP7iHgQY1YcDBJmMK9u0+9otf0UkFjKPcUh31yEO99ci/BvXqSQJxCOcSeQW/lP8uN56pRf8s2nrMTt3NSgbP++mqtl/ePP4q5N/hXBMqunold6Gi5148aeMVVbb/PS9uj0YCWFqDCIgHaph/pPJpWJSdVTRMzwf0LSUniuAfgePDgYIYTfBINHiiDuu1BdeTWBwCnb1a/xYkClmGQTaMUtARVDigkMKK0NLTF0RKXhyMhjMGDdzIE8H0cJSSTQmviNE5HojLDTevGOMY/Bkgt6b/RLJWBs6hUDo9DpbJw5Zs/UPjovmvNWkC6aSwBk0ahMQUsWoGASqeKvIG3KQNzQyiIG5aBPXwILu1jS9ihPqHIjxFiNgfufu26i9zGzmVvi2SDmA0EDbU9Bm8F7/3Bhv7/YhLDSQFmFrOCWc6kjhWIBZgYJhlfT45d7AUj9gSzElxSeQTPEmaxbk+3gLGlNsk8kNr9TUzMVINu1V+i3ws/WAEI6DIG/AqyoHSVARh4HGQdqSEaCkZTgTtr50vdGvyNErxU81LTVL/vuR3pypnPdbJ1/d8lKwuPLA7oXerTxd9rMmfRrsGVW5NPVmmF6PLF0pLoNitNAJGAwko/6Jt8SZN07w3ZF7WCC563702k8N6bLLurpcZA5JBoaFJJufbHJTXPLAguHWN09/m+AmJ3x98/wMAlNrs4jIHLxseXjA/31ueXnBErTmDdLizp+3Ai4AefZeyehs03MHZ7Yd0vGPt5fvFsg2TnjHGGAZOD3pAJcI7fM9u2r3m86mrLvm80OLcjSvin5uSyQhrllwosf9G1PkusPWlbsBRhH952Pj1k9fbEAL6kz/72OMKHBITRa8TuSa7ZxfjN7RjrjAQYAb4ivfhsMvWOuaWGAeMnjHX0c37wnWfrlx2vvNS1790cnJdNI73WMfcRzj4QCIvfs9zPEsNv7+YUDvDQHdumw4efMBzlf3wkHzN0xBQ9TOWWYkZhCIVLP7zSVkilxi6PDFW7Uah0foQlkhcrOr/yHI370V1sJJVytwwOtv0gL8IwQ46KSbdIaBctqwVwrmaT34p3rv38LdsCZwqh0ZiHVe7QIfy8WkAXgiOw7//g5kUdcRoLQvyOCEMWeSk6oCqEXkQpUgOuFTcZQsX1TDKG5B0tJJkBOEoPQfmvFOIO9woDAqvHIvJ0IM8RfmCEMKeDQScViKVZzOVO9JNYVMRSYr0herWqHOa6Dc+ztMPd2OLMnMqIdIxHYyIVE1EQ7/I1zZTe9ToxO+F1tazFUHdXlQQaG+G76B6EFGQy3dxINCqWQ8TR0EBUIJqDmbgbNlKowmIl3hpvPXfJAxZYD4D4K6dZ+kpZhlDR/CWyGcSjYcXv8afPSTcnUAVe6E7Gl5+IEk6Dl8p1QINkxIjg5VrfvvweFXx/eOL9iEk9IXYGdaDTlYXPtrNXR5sRSGp6Rr1IjOR7McKYgcQRWQdtEkNjLhLQ1JdmUIO6igCCTAHK0LGgIIPDQCETBhgiGnSGoRrQAZHaGQmRnc9fHwNjSGPQLvjJLk1n2aByWAf8I5iOHuJ18aBJJRemt4l2HUxnnkT13t4G00IMSeKsnkJANQIDAM9KkAQYEYSoggJo1RLYkYbeXliXlx3JtCCzkDWH7V4zA5kQV8GBECThnmk8TQnUhY1YPA86osR83LGTwaByGvHzLhhyn/dGNr5plZeTIhTBDbh3hLq6qDUcSnS1tsTzjpOPt7TOSQYTc+bMmZsoZ7xZJie3Tm+d4RaFh+G/ALTCpuvtH+fPehPan1Il8UHKg1BqhGv7T8/YqGjJjtCEhfJJiBGTu/5/FsUdXAKPPtUO50opu8Dni1dSLGuxdC9a5SaRGpDk0ayNHk9XuKWzV1oOPHLTRxkXwGvgsafBNUxjUEg1GzkqQYyiLS1kHJ58Tm8TIoKVQs6RWbYNu0Hv/MjYCFEAJ4uOrCbYNEvrCyLWUP9mHfxX4ZoIq5F5ZnpYLgY9wufZpnFBAFaI6RMsGENRi3wA3JDuk5ILwhCDP/gsvWRRw7r4FMYrY5OOlakvWHZIO7908V+XXTysD5PZnKJY2AF4WoZr+VzUAnx1MdVsGjF4LHyvJqcx7snqEYB1T/WhPcETV6kgEsdmbiTc7wmu2Vh5fE85yrjbbwf3DGHdTmbxSE3Q0x+OuGY0GuQMht/qP6w8fRqLncl4jaHHHIrpRo0wz4yFO7qVw7Bxyv+bAK0E6YutcAzTwEoCAyJIJiAMFkYHUDlMN2LD66bQHh15ILsXrviGESrXSHlcO6xEipYfegWOcH2G9eBGy7BkeImIIKwHLMacwazdwrKJJOf4nE6II5zBlZ8j00C2ZzI2/hyu+g2FL508GakigJCnmEUMMQ5JlMhcG5uKqdpMXlDsTxUxuozpLOeJu4pbbNRb0RB9ILkOFTvtdcPTig/uhA9fWRtZSiCEYxcu833CNIViUYvqzWtJge++A5FS8aUdNlOnNV4Er4k8PvrptJmvVQe+2hjgiFEYuvH3QJNjymDyNwbTMNI1of0v5LJyn8ppeoHFqzcqCSHuL8E8c9Cs9splSyvn4IH3q8s/fhfbFE2SoJPbvf/4a977OOfYTObxqmvORXNzLOdV2pH1O18V1ouuLXW/hRLoIPiatTXc5wtXhk14NKIaGbA2d8+GUyoRio/u3dw0vpYpOS4aieHA5m4c8DimbhuvttQxcRerJzbD/SkC33bwksuadVmTUVBNFKp+Emedxycx6uU4Xb7gpBTdv/eIfe/Lo5fezmm59XX7sn67rHLymH62fkjFACnFqYnxInhPJRXu+7rk+QDxZAWLaSNsh/Aojba2p2cTjziV8NNioqK85rgZ0lg/IDR8kE6H4eY5JsAVG3t0bISwffKF3N9FReuvAe0FV3eUzXfEX3aVFOL9kZy39b7/qRU+5dMP9aDbDV2/aKn8nWBE/GV+usxHLoT+dV/v3xdnqh+/n73X36nLenB7s2G9ZvQv04FzPr3qnxe1+9rl1drNp1V5/c/sxreH6zkgHNgFHorRjP/kZlDtUCBIDDQifISsgngzSb0vG8+GwK92kwneUfjt/C4QQSgVR7ePA3+9J7MkfwyZxGLyc4ObnSnwceVc6w0h+HrVGwfBN++9IO4ifvg0nzxa1uObYrHIE2AC4jhMAMOgCIoiUk/RN8KCglAYYuKYmOAEQQFs9Jm+pv/OlOjGb2uVE1m6vt/jBC9P2ddr28bqsZverQMbNjy75d0ygK7ZVm+abau9zQEMZpesRMQP2zOol6ZvaATRT4IbLsCGzjazv2uicQOGYl9A82yp6r5PRFMyfwiuGlVZNrf0fgeCv/b+Tol+o41HFEKCUtfQmqkQ7CBmPywTSa9mAVUrxwCFtDZa2YIBVVFBOOgQ2lFirclKdVmCAxS+EzVzqHgH2eR15o5VeExO+QOp18SaD9Umcw7+ya4dy62ljqz6HP7s57pE0YSyo71rVe9Cnk2yDnzJ131Ek6zFlNH4L0/5y1ll1fYHvl3eyBprSBOJ0ahWAAZHCT2k3gpeOirHAZ8hcBiKUgNfXqtTM0rmVBWhdEg7SCauzu9oAdNOqSkoQR2kyNEcSap3SaHi/j3bfLdNvJOxv3uI71kRjZYvvoEowFWl5E1hbzfxN3AK/mbiysL0xsFbo+U+Oj65P+OM1147Y8Zrk2H5n5fi5A0DKi9/74GpgJjdZcMzKru3w088/vbR5rlT2jpHQX3p67c2/f2yDCRc+kbdxPTs9nSms+LKY1fZaFtteembFZefVln32wmn310/7onwGaVQGs1a9pACoakvhSAKCBxY0kCmmmBA0qzlQhlYih1yqAZVrabrjKpOkmix9nEl16Hk9x8ff4FH+JUzJkRHT9ZsPvwQAgCEt+TrfG9tcp/IH8tcN3OCKL1nl4oOIOMMDSm7XbS63X5b5P9dD3VUkdWPqIPHd0+xQY95HT4eJ00PXxy5e9lDq5/65S+DIAl0DHNpS72GAaMqQkY48q0XPbgyY9UkFW3KlFKdEMh/f8GsEsQ4LFh+1vTFuz55qx1cIIgEGdMTUbB67F4KPzqIJmGjYInWgkQYYa9fSAQ8ad913RGJqXeT6/DZOc6VCbj2o6tPm5RFRCTkjrTIyjtgY9LpcKPK99gBfTmrMNCMKLHt2NacBYDQmfvS/ouB7E2Hhg9ujj6Yf+7Q1fB9E8/Iam3REDa0jRzWRnDQ27Ua27pGtntxladrlTfatL68lmce7AwiFuFIV6mnF9A5oLFrsoF8it0avrJN28rRjvVZuWjh7Lajl5P0RcJ7856kNna4lpPFbY4m0UQrPh2YsLSltTwMAJttj2/1rEir8ITzPJVaNWvqKnXLr0qVCkJKtXJiPOQzsVLlFvvYT8X+Wx3vwnkc66awxIEiD0L9NxQm/+OF0YWIEFPgCOZKTMe8/jnqubG0dKMn/GYul6tb0JbJ6kNvfxpJ2MJon/fh9lv4UgwBmJSgfUDV1dZ++T8nwv81LJTUP5iw0VorVsd0yXgGDIOIGDaOMSGXi2glESJLR4MgJpjUn+ZbbZ0dEJYKxptkoe4RdqGbZaKI0Qx1FyxA9ehoEb0JB+HdN98N7TeYd5t6PAp/v/tJtX1W6AjL0zbvDBb2baPuwBEFJ2Z88FOzXOscO3S68GxxYmAjGkiMDqcDgAJIBzEaAXKA3gTd0DvGNrRFQ1Od6s0eyUiXiJSi++tlHIjAzI5GaSKChRAmOLV0h/EcveUG9qHRj/2FiseRPpKvpOBJzuctxS5ncZWXd9QQ9yyaPNl9no4bexcVinq/A/OXpZ6VrxLA5LsUDzI+V+UdRIuN1mKLyJ6nnQfNa0zd87Zlx2Jq/6GtEP1U001txB2S+IILvk33HYRohmMFbY24M+bny2J573mxKOvrRta4rnEeyQX6hJjWlcYDznPAAWD0trOOcc5Kd8F1MHpT6kU/RKNJUS8oAenfirnQM5iBIp/3BoLiePHNYac103h1/A8th9qNOG+0Uftt8p5CgTvB7sQ/+Xm5H0d/vSfmRS5fMEPYqiHUos2JzUOyUhcxRnoOemE6NUMXmPBkvzi55mTeqCCV2NAXwFqkOVK3asyQu1OJd1las2oydkQSYEk5TwcBsuLdzfTuqTIh1SXRyGwJOMU0Jqt3mYQQbY2jKHcCDCp1Pg8vMoKn/JQpdqk4PwzCWSp3CzzpNymUbVwMVOtrx+aEZ3ExoOYjwcy/sMZ90bVbDj+Ta2oejNIVQiuWkjv8z3MWC2LnVsUZOqMsiJCdh9zB5BXP4Qb+4yVXyeXDNPAmhFsBGv7pGUDcFwmqRkPHT/YYeBUD+G8pyn1vFfpLJQoFwzD852vIfn4Xf//UL5qv4aMJnN4E3veqqqKFa7/rq1dyLLdQ8U6hnsi2rwY2AQSb7CbMZ+BP8h0/nsay+5mBJrSKoMVxxryvlOUZ4KcZoWMM6vwEGqOPQftBCFzDJcxX93hYP3YMFkrL46mYNaO0tLakmETjMuz0nvDAdmuQhzgoa7PVSS63kLHo2Lqp1WfkG9SqrJDMvLydzdMCKzBsX1Cmj1k0Z3zQ2UAWCTlKZfbUnCY//yhQcTxicqvOYnvdAaFQqPDkZLHVyyA6SCJZ+MjN4loMtq5mFrkH083ijIzxU8XmInf3IjMtQ7ekWBxEDxZn2OgwCsHQumRznR74NW82q9tvSjC6gj3cUGe5dwlBLt2zrNvwEKPD8K6P0whO/rBxGLeyqHI+Ywzn+PhGjQtnWNFAEq6sPsyihPLx7VQ8hkfHWig259Q7/sCjj/VtTwrn0w5l0DC8naArmrR0NZWEkCkkPJpOoe8uJgUgkBlHp6Yr9SR/xOxt6B9QfxqsyqPT6TANUADh61WHRjd/CnwpqP0USNo8eqgmdqtEs21FGM1WDapB56X7uKXpiD0OSS/lbtlC8TZXlP4NCeXlkPB3aYXZG0SAQrM4n73G/hfRFdY50kWwDx4b5l1w+9vr/y7C0L0br6+bXK1D1wq3PNS6OpOBKt8Y7xEVW2NlMa232K0svFZCB1jSBa1GQqOqIrpZ01JEgp2XGJg0sm3oVqNo6ESNSmZMlSwEQzZxuGKt0/rWtyL45d8q9VpkDHl6c8tPwOPRd+eALiF2ThcoKivxL+DHJ/8XTfWzlZ3Ci611Fu+po5wvR+sdg9ODvfIlq+C8HVcKl6HhxHiARJcZFaK0Zol0C8ZsJ2XVrgq2Y1HnxHVe33drLecE0buxgEy3BClqDG9Yl/L8ImOSB++4RXEy2EPsPMRwsRtUKDtjjChUXcqASzYjcG+QcYxdXIVs6OpaUdtm45aZkSCyIwSyoiFco7wwK2jXHNUM7DhRYCKKZ4rLrhSFHKQwIhDaARCZRkBaKGbP3ls2JFWZ6bq2lWmHyJSMwLYAxyUUiJ0z5cIs/UedM6L5lg2YM4PRf1Y7IQp/2cZeS06s/wSQSEt/AIDehng36JuE/w8C85fs6u8dhcF/CRL0k0p4C+LNkFMTbxYKoTcM/EfGCN5sIayPghuI60ioWvo/+xLoz6N/Hq33gje/Tog6Av9HNw8p6IfM/9sydVgZYFz83kFwWlUwpAvu/Y8Z/3ZTcM9gzSZvnMEteYWDoxLB9KviUyJjm6o8z/m0M72+R0u8f5D2WFuC+kVZLe98IPqAyOWt7MsZufT+QwSoKMUgHETQOkXOnhwMTV/EF9+LyAjwtvsWmc2LYOqk6xCnTg5UzOuwEM1IiNbgVcFgUECKuPi+/I0TgpNny1v6Wkx45VtFwtvPqSunmlOmIl63JGbCT6TW9W3Qtr4VXKvXl53ROy8eOHBxGQc0Ee0C01wrz8FS59CrInGcwdOX6j43gV5FC96dTd8uMg830p+LYt6Tyzy56gy35aGeQcU3loYEBFrvdscpM2m3P1WbQ9OL5mwulaUX25Y5nlszvOYX3f8VZt6vr65MVyVp8s0trunBqTmOqzHubom1jlhxlKZUFUjtZNqUwbTJhXSbfV4pDugXVW+EYyrpczGeiTJvtoKAO1UdCLOEp/ZcU7LK8W4ZbdxWf6iolsv60ul/QrX6ELgarRcvG5sXNVb7pqv99PGjSBg9I3jvJ/i/y3g+U8MLECJY6uW1dDaGMWoQrGbAaQ4CNQxsexETw75agTUJ4+aLfi6lQCa4duBQmRqCgPUrhjEhePtA6c+ifC52+ayAETWSC6ES8A63OqVp13y8Jdd86xfUi1q/4Nuw0ed8UE2mmvWxOr2malXWjXtWRU0t31t/BSjI116hlpb5VXmEKJpQRSQUDzoqY8LbETqHBGPMiHIWi3SUOn6dCx5TnCTXWYLFmdkTYJqjbLF80GRxHmE6TxqKwwXX/U5pRyTGyAAUxgCH4ZxQh1cwUmPBeCiiqFxT/SrsHxVdoqk0UPIE9zdtwUrfYMUWTXy9XeLcCqVLMU5YoBSYaehrHm1Znvi8Tn+zl5Ex4Y62qbU/N3lJ4UruJl6vbr6wgzZt/P+WrzTcbdzH/pC0V2NcTdkaPLk91GHaPBiDQ3HQllpTJZXBIpnIVnC+EPO3chtbtjIDzZgHsZL79zYV/FnP/GUxf/EvTFRFyDQ0kJjiUHp+xwFaLHElSvg7DLp4opIF3PAcU1CyGNncNiy0yEK02KaRgW6LK6/gFwcDiYcRVVI0lM3NjkDQFy86ZI08Dqd4bWPa4MeA+D+DN4e+DzbWgMoN9Nv8pWv5i6TdZPrh+690LSL/Xa+Bn1pzqhqRbPAmHksKja83VR0Y8VhvZN6wPCMH4JJ/TV7nGz/et278shsmrxVfs3b88A1Tpk9YVrsWEQ1NK1IrjNeqqlbAmasq3+oZVqyI3HpG9dUX1tyZqD7EmAtyGmBfLAWMaO59sWbP4ciJX/a7rjxyqmbv3tSLR16EFJTiXaNADMLw/0HNP/ERLWwJD38mfkaDDBeDwGkVOy6yJ/2MR4THmfSeSPC+SU2KY6NSQG7mntWblm/a9b1JuXPT/BM798z7fuf38/Y4mXUd2M4xyQd1J/dHthvu5NXfBlG7oi27xqRAdmJXx5lfkYY65uWcdleMp6YANmHKhBaRlfL/Wp4w9bSv0bmBTWzAsjq1k09wZi1Ee4CNBKYwxnS0po9GwmaI0fLYbsL1rLJhx752bd/VrZVsPdBjznpkIXMuS6NsgrtXWYUVjQK3uZNu/5RMO5jmnzLJXE4nE7uhyITGmrm+ptBNSFGt0yRdSguI8zDe9ziPszhymUMYFHcc8m21mzEaO1j63LqsAkTY8vWJZWsF39/v22o5hEl4w4vzTCqmpxkxshpZaCUbZhut8xhL26sLl89hbBHvD81CgusfNUxYOAHuD3dmtKFSbNjuWu2zekJB2SeOiWNKpp3xdWqfBK01DhZtY7YDZZR9RA+Lhxlfr63nzIlJIHLQIslpLWNH2QnGCjH+IrKteDT2oJbVC1ZUbmVsm7rtbITKhoWMHeAn1LX8RU5WFmzbJnpYuZPUCHUx8HDqNqOR/8paASSMF5etXkHHBWbY//jfu+fyGsrv06IdJ6GEjJoC5HQs9wrKW7LHloxRkQyF5RG3YFL1A4tohPBBGo7JoiJjfBOhQMqFQeb2BGSB96OagTQCZgQsbbGsEZRxPazLHEY7OWTwF39elUxpmRXRVbHGnkh9otesaK5JLgqKQPdV/J6eWyLrBnfpx7W4dbwIg/8+Iget2qix25O3KN+jCHhvVvv53e979MXOYmc56KBq0mHKfJVFouxAN602aGxXngYJ63IF47lujM8qGH/L6Wc1Z43q+/XmsxJ6yQM4K1oj2/4lC3VJu+F1q2OMsDIazZMhN61a84TCCg6bL1QrY7C5uuLW29Q5Nmg12TJfV2OXBK2Z8aReEtSzZzXrj3+r20eL24f+KaOz2o3eR7Gu0E5Dj+KYziIF+qcz8jOPdJn1Qb9OQAV/FIA1mLsisEekeAR1JBRI/QDiS9WceObvLhTsLmdbCCIUOq5oHQOXcueGzX8mU0zdZyrrfVK8/NPfzReHpfe6nWqto8fq0whL/OpwFvbL/nA2P2lReDxFquvJ5kAcFBqkIvOGZse+D6hpa6xTrckllDlpk3U57MCzYCEjEcuKel16rq6F04Wlmi3H1XKWCO91i6rPgqwFcXKy8RSTyFLM1V1acYiB6SfoVL2LuV+y1ZRUBbN3zLOxqpQ9lWQCaP15VUdcd4km3I5JqffgvkfumaxkVHSWhm6yGIrSYzUa2FI+IScBzTSp8lC1WlXy7Aa2EUVjLUqeMkVrCfQYpLjQYO4HaWkXV0bpyDnz4kJ6mYqyMcuMGTsGgJxmeTJEaHmwJdlFKmUU9fdK1n6+sfL7Qx/7lEg5nrMWqZNOjuOmWuuR0GUIXpLfyT/p4uhc+ZJiYsTjeLSO9VH6UltlM6z2cjv+7aKeqTXyMrE2mjEqTd1RyMx1gMXWdldFn7wXWkpH9YjYoXLmgiqLC5BPnp2baZjk7ynRbGS1tRLI0GdyENW2XPbfWcfly46x+8UWDpO8SZrN114kiSJrRVRToXfUoGrQiK1mFMSUKO6eSY24qLllGk6NBhHQTNWI2CiKRK5cEOkkZrAFl1rZb012oRZBPCluqxYNSCGAaBWKqrHRbCTy/1VjZg6nUpxfkdplD6W0ckD365IQAqSlsrqivCPL/0BRMxNFVl4mxq7jp0UG/X7o8BgjrxwnBWKblhPebuVy2JgDYkphY+bxsdddxHGj3xCU4DhnToyDmsL8Z/ZRdeMnZvxJQhwm1Fi8eJkZ57ejlEaOGNO+UNdMMibGNh07ZNgwxl/7mFDGRX3Envp/rDWN1hiLpw2hKV4CFi6A3H4G5lb66U7nZVeMiJkZSrSsrmEmWrqiGt7RiC8zY48xej0pQvKMmAGLF8aO2GjmsYOMyB1nB4/7mfLY4ZQUT3uLrzDCpNaFoLtx7zDZHrBmoHlkMjEOfIuXG+kornnmRASOGH0Cf1/6ZUcwojHjjj6cdNjkPzLQ4L3zAdUDYkth47IqK/NEfiKHrBPD2gUvdWjliC6arhCspLjdmjUEXUuJTKfjjbF9gLxgtjQSouaW1gSKie+35KoiFlly8RdmYp6As7LLDTcLbV2KJLUR5ksVS1Ts19ZGiyhcpQxHiybV9qNcfxd7Rnr5RD4P9eOhQTXTq1FcJueBUQc6SqyVBbcsGar6oO/ZuvA1fAscqRQfLXw3jGKoPvy69LVp+3zXW7aOOnree2YepsPGO0/nw2occ1iq49qQUS4PffZi0esydy5ZH48Ptw70Sus1XdRDH6ha2nR+gl5Zdvg41eFEF0tt8aA/Wt/6svUKZrGoFx++dnM2XVWPtjpdeq3bLOdTxKHScrqy9csfvvpg0p4a7P39yzYx2ZZ2+eTB8fpvmb5HvfgDH85Xn5ZTPOhJU5/z/i+N8svrWu/wsP36uXm8aiNb67bG4jpmapZ1tebr9U/fbMlavwCLjWzzedsVLgcN7AtNUTDsJFr7UA10dEL9AU7G0fqQzcyqqZ4PmdQ/N5Sy0bHlIwUnJ3STfmos4rFmRUUaPOs3IlWTIZlqe/4xLTkuuq5E+JdIWQa6rY+7cZZXMsfvluCFinguMs7fPV0PTmbuowrIteZO4T/cKC8d8zMT9spxl41fxk0vZ/TbDDSYfTBF94mrpwsx7qaMXlnURRat4TadvjKByl2W0c3FBOTq4vQizBYS4qE1Y1dnZmbMjYOaNCqNGs9T54IWOdq9WZ9LDftQHnhMNVl1LLb+gxctV7+5G7a/1JNI/sYiklj1wh9B9PrqZxIPmKyrNmKidMpmOuViHOswPZ2kIH/ZuSvSE+d7IB0gppClkbtWfzGSBEWMIywY8q8ckWTIgrBKNAstJQFDBvGVfMAMcEwl4ll1soAF1lwaU8qg5VpBJBBEVD/j/v4NkhmHnVyxbMRt34mA/FkbsWoIh+KdJmCRRoyS28djQHM9yVBsjBRQb+Gb0uZjSkqeHBp+uSQa0gmwE1RoLnu596OlFstmuPJc5t8i9qzHe+8XDfNyyQX9ZCL0xLRMZMRIVehtDcnBU07VMdQbyv21f7ujKQCPOt6xOOzC8MSxY2s+T/SXrUONP1+YQJ5CXh12V4YuJ6hBOHfiTOCbZy+p157pHRH9gzsLmymcVLMV0E4HpNX94+0Tx25bTgbJ0qwMMiPV+Nybh3eEw0xNxwxBdfN07CKfDERySn+ibmlsz+Amddxe8xkpSAzk1JwZ63lVSyfmcLz82qfto5ZRTGR6+9pv2ZlvshRIpXAYWlU1W622WQy3ds39ZsP+ZK1dUPNUDX8rTt3H7+Lvm0qOATX0vitQF2TH5KhU/H3WmgL3gl4ZuAP0ShW4bS51v93VqM4JZzM5bR+4gQ8TmOzwr+F9pWl9/TXqtFjkoz6z5dbZyjPqLeC9bclugsnfv0yBdYMJWgJ4oucIhUqlIM9F6KRuqEJ7sQo6C4G4vL/YlXEIAix6BdYLnj2JCVK2LT09MVTIDDTV1SJ229JZ07USQsAsd+udGhudXjSOjNCXePRNfTzczqXtXzktgo43YNztxjwhJqp56FmbBHzMmYyXa6cwmCafw2RK9AIOGmK4K449HssjsTkYdyrGx+FW4tueoLdvNXrebmj7caxyrCnNvXsuGDEc5hE2/PpYGoys6OjCYIQXRvz//zBC1OoIAtU03zvkfe8uafrvvLJjXY8cj7qOlfF+h58mBGn0bZCTOyZ4KVBgCv4ngRweMXHVTyp55xB8No/koL+j8Vww/w6j049Ij+TJHszDvrWnjVOu+Z7pX428uPL4ZX3/Gd9rU/Sn5k1ZPGF8yUhe6c1Jf6kfjx1zOV6T/yIzb6REuXAzjDa0VtX4l5NIEsG2ZVL4/Q6i71a4S+gal7acsSwtWlOuk0DAmU7m7AGl/+sb44Of1nmeEaxzVPEcE7x53yaJqEUZP5QySMkTmnSSUbsScNFj8YSm61MuDsjPWFB+BpRRTNE5lMLLG9HA6lZTYjSwljrHCXzc0qQtpHBk0nc0vtuqVU5p8Zn8uudaE+99AJDuA2vGrOI2scTvVov/XhPKH8cZ7pU/hhs+rXXWvMMSBhO+WS1Zu8aFUuxI46e/HTXvjV9Fdlhw44ajs949deUPP6xMdZfnAqNFb51dFx5t44pEHR0P/UXTw2bZ/+HGRCJuRF7oerNZErgwvFwLCuTX1CR6HcsIo6byisnZkYry7DHZ0Yoyn3ky4Lck+ySK7hh2TKpOvE888NAt0j3mk7w9hiYmCS7SRzEflaCMFmoLhL03vHDa48XG5vlZv+WZUQQBBKF3cDvoiFjEaGtayeawwbaJWhtKpa+hg0hMb5jghCNnccZ/HQGjg9zZR63z8YP0h5mu7TbzN2V8mB/8BvcP+KGf+J75BXqJfKb+zPfgC3xj/ZJv3aD9luu8BB82nOiZ4p70dfksVUL182k/esYt/IJXut5Z56o1l54qI+Oztmvc/mNGr4deRffkQ6aepG/G4yWVwCFEwzC4wzE/YGx87OZ//vP8maCbiKnDmaFZEm085gMHEAeA/L0dy0EOMjoAmo3LcTfAdxPzu3fne0HlcgOvanNBAYcCtw2Pn00+jSHCW3yxezudObT0jNDTf9OQAZyPc9mN5KMjiDpu/USBMBoQ2XFteqBt9k7biO7RACEocOMQWq5jpHerhzIGogGZQ+qhmG0giLB6JQoUgFC5J2rod89uHMn/XALAXUSYq+CaMCCQsBfxlV0b6Dq/BJCABPY9AIj+31Yu9c3WqaSzHq1OxJ9mdjW4fYltp42gbWH+h7d296nEpPyytlD0bd/a2sR0mZayDK8mAeaatoGz7m3t7m26dKcdzsRDb4noeJ4Ng3XIqj9Zy6ebp88P8kv2nd3dzBtKredVmCc1TWtL89NIm8Dmb1vavT6KpVapHciCVF1Ns81iLc/qbTeelNXED2pabGq5a7I9xlOVkekfWQs2GmozSH2c2Joaw6QaLl2O+CvH5zZ2GnZ1Oyp3rN9otb0njszDpL4J26x9OLaXknEw0fWDRBdFvftaVJ8wMM4kfNM50+koUa8EZ7SjrB3w+D/hms9ugqdmhScP2WOH8Hgp+kYSFXVI7VPMISdMlKZjnmXwiTzEdd1PXmdNuRAZ02qrwXuTTdv2bZ/xUDnUeCLZWNNKirGESoz1YbKeDwbV+rh0ec/lbU0zV3Zd2tK0pWJytUFtMNqTZizW2ChpmUxMqjaIBm+Dt+o76tsS+mmahdCLsnHltUh1KHnFYKWwWlSajsUPjC/UlxKXUS8qWwmjmsF7E71P5pRYGDz7fYQRlj8RbNH5BGFEEr9CalW1wpcgb2P8RpGV8I+IxIHzN1pZbVs/D5ly6OctteCvmCTiH5mI8PMoUb6bolj+AYxNYv8RiOzQXqELhejfS00UKX3+lEigq8oIwPh1qiAEXz8Zf1Cttqrg4zogSQ/ThgQ+tAXt8HuJZs5C2ke5P6SbiGYzQRKg1KlcYWb0qIDSa9HgXCEEM9OeEeq9imAsqohMIcoAvpU6QvX4PBlFU34WDgYuX+pl9QQve89eGCSsX55bXo8UBChjVNEEB2QMl2w83FeLaV6Pyh36WTMKzgKMRAxE8/K1lsPJDDAuhi8zoevfHvpVIMDm8/1g1BJyEoQYJLjgzxg0cJ5qIgpONfMCl5mMzwBq8uk1RP4WiKi8CrFNUEDBCZrCIxjkxOHnj02AQrVGtRXsCY/G8BpGAQQh2NjEYMEW4IZCdZy8CEnBm4hMrUkorLyWGFcZ0NM5fzyCHozM5KwcSWPY0Mh4co7gbF4QiSc4NdYQwS1sXtOgTScM1DVxuKUARaBN43HA5ukOQ9PNBNMaaoTOWH1dAKGqZiS2LuDla6IH+q00fCTk8TgJReK83gOqp0/zsvHAZsAk8tA8zvueq3QIiQy8QtU00cd4KxfQ2NZRhwEyDccij1cd7U5gQRJ8bBdYZ3nBVJBQ3RJNx/h6kms0xFxkwL4UMTnYhXBR4Q6V3JxMgZ+hHuidBzEXs4nwOUsUkSFqBkznvI95vKyGkAmBWEGxOOPTwdAQCSWBsAwpyLwnpegjETYEEbAG2AwxqF+pal4PQyRhhDnrE5qmXkdBRPqrlkNsymabEHOasx/6hwfUZKJ7VPXCf6FqkV+rMyN1Hq6jUn4FVigau+gSmmsGnozmC3HLdjTsvAh98KPkP+4l/7n00h9m1FOBT8ULfIDvjccA60EizMrvs+Q6CAnucAQyi2+FQfOlvtLrhTY8nAnMH1Mrf4dkjP1O4nbL4yclEppa18J9v3tg2bren1KY+SxN8EdbgjmqmmV3S1uXVNLVv0L6QqTIaGU2uHTthBDE/hW22CIjAyh5h9E02AR7MeGbLksTaxfSysmDEtDwxZmjn/TbMkrWC9GlZx7dgBhne4Srf/V0ztn/VOA9D2qp/nw6wSp2bD4BuIVPvq+WLO94Ont2Hop68ZgSrVv1/EUs6J0u9cXbrYyN5g0dfWulzlSz15x2YAdh+E0Vy/7gpWIspcddmc5HGA/1RfPsogk96PCvL5+Wl4Gnv7SA3uG9P/GS6Yac40Vwavynmq27qVPRITmf1f052dDZNwgfOGG+v9KRy6y1fctTuLJveScnu3uP0cjhi8hQG5YyH7AuBPVWQk+87dF19/dxyl4dxEmuVnm/m4+FyVy/33HskyXrOzlw+JyxdtVzkAIAeEHU+fWvnX23w95KuB0M/jCmLNrS0jPfM1p2zmnvzj7NzWTglPglrdXy5+Ul0Lr3ZmCoP2399V8Qvbdr+Wn1wDD6bsAzMMYzpsRTUu2B0Sc2IkWjKGOCqehhRgU0lExYIOOG/ZuFdmB2CQzs0g9uQIe2N0w82e0Ao+nmqHXolChPvf5WY+LKCIMdL6eM0ApCjGl9vtvN6LU8JSyMo/8Nx1Ri+84dB3ilmp+AUlYnw+qUpAlhaatUvv4dUj98wS4FuJxn9erjJLoOfv7rUh6FkIysPCAmGTRST6jKUb/pP9FugTIhn2taTqlhDKFojmd+4J8VbXywnNdgC+nWlCwLiavShJg6sC0ltydbgm5GhTTun5P+8kOZ70q/FRvGcus6tJrznNIvnjCStCPUIaQGukAS2FVzNeoVUKUjqpyO+IBAi9W8bvgZvQtUuspBCbt/7gcVdKqbUkhdDVUXoMZSRD349+A4kpAZnjPAVOQxwwOC2exGVqPpeEhxz6RQ/Vr2+Ax2A6thk2UUGjohjCYSivh4cqlQKOQ/DkRIxH+I/hP/J4L4fFmNDFz8HTIHmJ3RNePhzof/axZsqqzhLBDPwQb/xp0DnWjWzH1i3o9F162QKFze2yDBjmbEJTCi181Bf3JMwcuOJ5f9Zc8KtYbWSlGT5ysm7xfP8yHHt8Z1B5eXiWq9Wh0Pnod2QlhTqaO0OytW2r+OMewYhvgTaEdWn50KFchJAtkaGCxLB4FEsh0ZcxDOZkLxOzPM2gKQTSv9quAMDsptVAVVlRGblfpWFPW0m4F/C6h87T+QtKkIBdAK0VNjCpT5dkC0JwyX9My5xI1kO+oANrorjy4hW0LFYfgAiSjM2u5MRtakVdWB4vdJJgC2gxMyRRRq6GvvrAhvgFqUzD0zDMb09pZwjcEJTqWVbIhsKFkfgU/8ExqPGI8ovGWz4oGySyTbL0kwppWqqOS4jqATSIuxFoN1o56JJ+KRpLkMof+FECQLvZ3NO5uzmUyw5sHnFbGyZPGjfpayyChQ48io5r0n0c8B/zzGxF8SEpGNdAdq5xsFY7qB7pG6QAKb7yaEigBDM4fg/8KY0jG5slDZDOxwNwnMpkbhnOPgswIVkryEFNI5C6ooxhcSpvXyzpo+XIpTK3XGy/3h3dRYte/1/LpWvSlKepfsVF5GClW6UWqD5aqzqOkXfura20YDn2Gj0zJUiAfm3PsdKDL0aglug4VuCgQVv9HEefHTiOGS47XhF3q1GRm28MODMRKZhAKZCbU9HnzbLzaQQdasgW4bAmHKKOMcXDklWXCdd9ZKqHELriast1C3Y1HH4LBJ/PWspGfSnFzps6Ss6/EBFx/OJSbgcOUF955NSvG4D9roz65teBpOE4c/Bb81tYHwXoa2CcMCNwaSrQplW1bEtmHNDyrWzSc0uVWubLWD6yWnTeV5nJ2ZUwLZt25bH3zgzliJZORVzlpBf6jfL6hZD7VRxHwMmxsZuDtot/dcjK35XuL1iURlzfqZgf/h57QPCToyIWzCghHRl9t/GIrxqCR49ezwVRGEB5/uBG+9viJGKfKHUKZ0LwuAm1FfFl+L+7wRalL7HVE3JMeOSm5E1fQfqwGX59FjngeFA8wfPNYIOMkHOIJd7pD2VRYoi5WZZXBFpcrJME5a9Y1B+AynKggbdEA/RKHCtOb5b7w1WWi1+ELODHwG5zBjBW8FH3nORiIo+wY5JjAAAfjR7Jz/6zJRFM7YU+LAFgKGB5F8+AyFA6PCjSzNYpFoNbpatE1NxRyqbB87dIPkeLwhYD9Vr9sjELdymjKE4dTOq3rgO779QZftA+C9kJpYyNBr9O8M8pFdd0ub/8AXDbzmWWUW7lH5DeVCqRpU3piL4p3tYYXfemOlPVK2mMrxjYtNreZ2zyIduGi9juHJ87776eXLD5Y3Xh6jCsnt0XLsTl1UQCgLyLvj0/1cDsphkjg+kITVvusPplbmzNzVrC6N7clx6q+/YuI8SX2vOo++f33XDw+q0ZyuZm55bND6aOWwUbYpIRdU27LKy+elUnvWy3Fp+7YFHcgOou+GnoPPpbKtX92gxV+78KpaLLkseRm9z86I/fdvljGdOT3TG61by294QW9JS/Tiq/Ni/twdh1ce260sbZc1lHverGPR9HmzyfkyyP4OkcvJsPfnivroosznm+JFze4p16BlulzjWjhTuECqeghc7NQgxB4C2jHhNQu4WKpkHWnYeZhbza6VY9bRQpLW5lo0a97Pc9M1JI6v0YvJ7yaR2/5C1cI4FbjMxxwi/LMe6lPJt1/bUmZWQGYZFietgFvYZM0kU6jO+yC+poXpSvlRe05Fqba90dx2Frj1ammerbbrSPP8FLU5AWpJmcNcHh0KDcR2Z8pqe3gz7STzufiuMZcpBY9z3zKaEi7UUE7PIqMs7/TM2Oct2ftpOs27/GrS9v/AgmP6PEWVrdFPayv5mZGJW/k+PPzFx7U5L938CXY7QcbFV+61n60/hF01QJov9DcQ86hxAJXjdnsrqmZa8CGD2067/D/0ttM+bOt180m0ptpXb9G8M3H8eO0RMjkDsXJDc4NbQ6bRURngFZ4b7FK+F7i9zU1z7OQMdrlixpofWqS5JT1VrnJUiYdqUtb9UObhVGhXiYIK+yYxXh2G0UkNxhWaoBmKpqhZ7mMK46RQuMvDNW7wMzfE6zeNN+rI66frOA+bHOBvuFFbr1urnmroGOYWXxTYqn4WGKemA6owJzUY8G3wZxI6LjXSwEpesr9kzGB8VhCqzP0c/qKGJGTFHKDnqsF4P8QOK+Bauc/YCrhd5RXP/1J3D26Gx62/js8yB9nMZjgn8OXk9Gr4nbuWmn2yQR68tAKzLxHAPlSIwOgcZ3r+wR2Dg7UH86dz0X317Vev1hUK37bv2tnn5IDSE71b+l7EwXm/s2eTnsoOFxTs4F6d3rjOXkN35nrE9ZlrLq8MnXVLOW9edjejLDS0jtGd3dzA/Jez0DIeAp0NVUEzDsceOhR7eEZQ1agkUMqVBbmaZWZXaKO0dhsnpKVN0HcngIHdpmmt17SxtzI1MqWhtVXTwEpJNrDqtY1ZW88mzTB0Z/hEYfWboEenvNwzfGVZWVu4xF7P99RoPPGfKso8I1apVy+IkNgaIpN219s9tW0Vo7SeXKEL9nrElZdTKchqkEAbJZzVoGlr0zSwSQ82l3bBAm1TxBGFFVmTMQh5h7exYVoUpkDpjKCFR5Ed7Nk/s1AF9velDb574RFkG4aX4f+0Gpqja6Cn9Rm6HDAKu1reXeOkK7U4INCShAGuEizFYMbV4GzAZrtnYwwWlcQtEh5BEi6syJJVuONRg/HED1zoW3cp6XeftwRHDyvVSplH8BIOfilTy8gPTDHpgPGDNXQjdXE6j0TveL8PYuwFr+NciILgSYSL9y4vlwJi6OyGcwPffOh4cq6lpWNi/yP167fZ4qI5wUPq9W5zOufMgZu1EiH1o2NRNIOcNcuIEE+FKnOGvtLBy6tihs55gZjE2RwAT2isoANArDKgoy2HczHjD47Tztk6RoWMyBSIbdUWKluZaNaNP83OyiGFb2WUSTO2WRliYg0cw2WeqnqqXbBtRFvheb53QKs948TxmeC9sbZyQBzCukjy65LX1aMUZU9r/y79uiHeLtjvBY5rz+5SjvP+5dnsmepfv9ZQgXNShbfVNfnylLdCENCex7ObgCy8+IKnLZpYNmiN6k6sTCwZLwrRmKhcIkRvogYJYputwbKJXJF/3T7e8/STh8a9CNUPc2wkTo03+LtKWlv9rY+BDYYDNjhhsKDqB+/V8Nv0RAMJYDmynZyQEQRwJXZnYKQFNscR43PgeFjvMPk/k+DX9F9fGz/ge4j5/yqIHhsjeJ3++rXJff5rDbNMU1/mVcdUJka4mAcPnV4LIIbVqF6zQVGAG/Dz1rHZT3wddaN7Ij3IKGp0lv/mK7jczMmmIKecAHawgSXkyQh3XPoAfWw75pBvuQpz4BMmuHJDME/SC46dN/ukH7/41ej76sR73ywZ8yMIHeTcFK0WoEY5eYqQJG89zm1wbHLyyMLhsk+JKG9CVZq4n92wAzPwncAwglEWeAlynkKCnA4Ri2AUF4bsh51/+MSJ/Gyn0yL76K6QEUsXim+WSS134182bItdg+8Oondn5efvwr0vbrr186fW/eblC3/z8YXnfPwKvnvNZ/2d798rv/h0cENkQ3i2eLikJNOqt2aCrjcWq3JLh2SgKgevO5e/3Nd5Tf4G+x8u/8E5v5VGdfbtg/8Yl5ZG2o32SJodMs1DbMgPuHBYn5POX1OW6mX+iPMDd/9hty1AR19nmfGfDonivxltg485VU+/0nT5er9Z21lnPLfigzVX/7Lq9P8s3fzVvDH/mWf/+0sb9m8aM+8rwv7y3/Y86Fgx5q93dh6pO/0/p/uXHPh02kVHrvpLdV0nsVvdqYPwj78zXSnMtkuzjWYHkC3sWwcLxAUkqzb8rgUjhfHoZs3kRaUEFSoR9xJTFPX4OYRiEWN6baLp0YfznoH0yUz0+KA1bBtW0XEKRRCdboX0X0XWA/53x7zaaV4vUkvv6brW0vWXhbmlOkLgZ5P02tjUfZ7B1Ml0+rleisUcANq17Z4ilHOb6/o/rnnHOXOC0r0pOickiIz5or+d8eyEq0pWSZFLR11AIyeKGKB0R+3eVeV26aZLKjZN84UEuHtToy+cEYn0XnRjQHFPEOoezyPW6stL9qzpBP7KzyHVo3fs2F61fOzf/+6vUHfDtf6W0AZ+ZCXKANsYA2HQEToL1XkEfqPHLCFhzNod9SdF2lRONBVrm38jSM3c5t2SwP7r/Oq7f7YHBu6pD3AYSxQ2RGEMUCLAgqaYAIhRmvTWDH/b3BKFsv3Pu6vP/8VKWKzbzlQHX5/f+pYWxU7Tik7Cb8ExSzHSY9LYH7hdtzgxItZRo28DWUUFCAMazW0qNY7Y+j037u8KdkKL97Zxg27Mb8Oo0ZzU+4uh7sf/UVrldZD5VEiiLQlE/zCTSeXw6eqh344woFSRTrXKJQ7Mfa+eQp3bcu7Q4fmtu+eXxR6qxcFEqiPrt8WpkeciTcf4lQgM566cpwAs41DbqqaHfY10PixEMG17a3EZUoaZKOmK81vlgMUA+caC1WvtJrP95Tz0RUdp2V82HP1weViPbl7UIZtviabca9nv/7Ks2Fy1o9Pb/nXbvQPtlH3tt7te/e7exjt/uG36sXYJsD5tZWcFVMBQt9WppjeHCFMjdoVWoifs46qfvCxlkGePyqC4lAhcg4VEiSpcj1fpY7gJinQRewjsbo5uCmz9itsIwHHXhBE+LgVutxNGBOkKVoeJPRqGpnGF9xoS3m1Jmz8ZvtntuBnG/pFqp6LUIguNqWWMM4WPsUzlUgOleZrBKrYiLaAB5mWnY9AyED7P4ETm1aQKAF8PV44lW4xSqIepM2KHQycyEvXxp3PGDGyy9dygohYw0sC5xElBjXkwcVg7eVRXGBqmJz2JTvZEmkbQrdUJRRVs8Zr9AeQnBDg/X8I8EQZE5TqO1KP3q1+iMtW/g67brFxWGgopUdVsvH9nKnwTMzLeeGPyysnLksChWt82ja9KqslVXIO77pTUllTMCp7K9+HoNvuSgHpKgz/HLRtZN651/DuqyCNo5zfFO0eGtWCU7egfXgR70SFWhVNLIo/qi+ON5lkeziet0H97EO7mjLdkkk1xZRLUpjpx2chyuGypNkZ7Z7oNzeYMmxJd9MLWU1/MP3nxL8pmJfJ36gmQWfP6h9rQyMPlu5sTyi927bBjsbvqvPCAc8P/2rOXD74Hg33f3gs+9dQf9WdDqVgYIRjsSI3e9cj7Of9pX0NZiGABJpJh8wmOhDzMnhBgpfMKXHvCXuezXnudwc8fYls+n3OLx5OF7efE87MiORd+/ua5hVOFC7pPXFNzVaY6c1VsIrzYE3oydFXwhRC83l86RkLvMVEmLGRw0Z9z6H+6lMRuiPng/EdLy0q3hs59/Xy4/npNktul651FT+Q29+cHJVU97uPoEyqmm9DJXRuud5sJRVvGdK7f7ZBbdmS7h9wD7UkL44qGjvRFZEXsbd51Dzpg79X6L/NzWjsu5eDLf/a2ug9q9w/R6fNbvIaGFG5F7H1lm2rXmr4Jf5J2LxEpFHLLhFyuOytMdvwHpOLxDx1aidjH1tmLliuoGbE+rzqztLh/HFJ36fHuagVLjXofP5SNPYF10FGKverBJJgU+n7a7fx2Pju8lwNHpg0d+u20JBcmg75plECPyQhZvyvvlo3SYVZDUfc3pphCCVwKozd6HeP445sBtJtsdZW+LVhgTZoiKWHqJodhK0nFBXIEAXHUlB7+fSYDfWnSCJsYgSswdcOwx9K3vRUb8YhDf1rh32ucslyf8tkCOAq7k7G0GHTL+49pOzF6txMVg891j77R14PumnrNPsD7BCe3rCyXI9il3gWqy67m0dfDo3Yi8J8ZrNZjz/7KTvP/y8/vq59/IobzmD8vZpnm+og6NB0iH99mugvXkZMFycLSDb90g88rZ8P/2pDqL/Du5qeYhPgUIu+1/stlyzncf12rdihciElBzxF74j4fXcxCES6jFUZ59X1cUZeIS1Q1KKxHNQvk+BeGH3X+uXruaz7A3vB8wBEemU5NsPNLwLYogEM+pbMY4qr+sHRBypo5e6zNdzjNFe6eto6RcP9oUNVTaeRb67bZAYPCJLkaAIuYYwRs0zZRt2cyRQsEXucgice4MKaHEW3YdPucRr9Rqn34Sw881+KvrLdUq77SLWD7bfiJ0vfWbfktVreut95I/9WC7Q7x0+8PnBltMncf8ajo9abRVBBeOhC5/1ErjAgFA1hKP+u2s8kkDyBzTOVj2OHIDLAnBIsNNEN3bCQiBAMAHURBVyXjiBaRDQQZcwilbshILbYWQ1GQjgNYgiS0yaqXqo5pACI4gPKnpODIYoghy2ogYIoZApYa5wzYWThykgkWMlXh4QBBPiom/O+Oq+yo7MOwlCuJNpI0qPYTrCVDHorDlCSw4ohRQyf7NnjEQ9f1cbNVnwq3re/Fs8Q7nndkVK8a1XwafFrsCWraadOmz6JmQHJJjdAGNN9TEShvcJCEAcPn6xygxVQoXI91IYTyOmBNEzCaZ9ecP2x5ndbyQEVPAw84QCNSGlIL5gbLuGAeX7Ban/HgFY/de73ylOtGId4M6nWIxMDqtoA5I167/sSE/bkI7ANlBUWeYQVPA1DTNME2waf8hk/c9VX2VSvtK6/HeV8v85lonzjNPs3Hdj3Sfr0trm1B3ILr9qgbdp8mG4S98QM/TMr7q4cnhfiPMfshr9bD+FjalDLV/aAkazsLVaHY2uIGpOhp/ZxrWuzLL+NzNks5vjD7S42kYwZ6i0cPRg0rbB5QL0LOqkZJxkN1EwuaK0v0HRq76p0kx6xdDZYCWM1adEGuFipaN9GCMBIzMNeQwI2beMvHQuBSc+an4PGM6+4YzeaNvHSgHvf+iVdGdOQPS+2CMzUuP5JpURJplamp1STNwEr7lMPW5I7u+dDidd2KwUqXSuUgaumW9zx2AvbatfACQhF8FaIuvvyQ7vN2mYZ+SRD84ETS8ILnw7fWXeaf2IEd7JXZcaqRMisB2/N+C6Kof5DnsRsTmXGv+26hNR4wiBsHXn2dEIRY+SVnjpkoE77GU0g99iTt3nEpxR644OzetbX28V+MrmIdcQzM6ckoFv/tpIL/VLlR6B0dKdCZ3pBkDbf6E6GV1I+8E0ASjqiOvAMUoUTH2ocPz/uM8fMAY6UuhgLoyyKY1fKtVBU73Xftmr9GkmJ11ft2k03r2mXafdE9153MYryuOVumCQ0zO2uzN1/rd8efMA/zPoyb14/SmHOSpjF8vSmtJKFtSBQG5ngsiixbI50kVCErODptpQK40Te3EdNzdbTRnqU8FU/8I6Jt9v7RJFwv+tVL4d+yaiQJ4T71d300ep1jRH6U0UoP83lcZhYCqfPNle9lfvCRmcHrbqbxzr9ojvJjRTDXz2/yzMTEE17Aof+1kLrHwDg6DQ3z0kFbhSSmkjjBstgJ/uMn5NrseM8nglUHJvifCRMJ0D3vyrz3o8JMDH1MejeIFoB4l7X4u8UiyReRRp4d7ePBw1wCqpTRPFW/Lw6ObC570xVGhs+m90BKHnWgXnOoftZf37B/VQIupZM2fzn4gaEFEmL3upa/ifar0BVhG/EYlNvpPOt2MM26JiFI9m8guZW+jB4gKdR/mSwQpQM6EMFCp6OMyUfn0RcRLYJ4kqD/DHUsPAy/kdGJF3DtmAO6FWhRPvWYeCgTEuLycgnxxd5QbYaQWOSNbCZMPrLQZEISTSEmkDKZTxm4Bl1k4kgGfneU0YTQZhh4hBDIBibld1tpp/+zRxKSwodhKzMryahbDpFAaHcUmDLml1/VlJYi+K4sd/dPV0Ifg7Xv+JDU4dJ2hRaZnRz7nofHbBgP4Aq1/U8YKNa6QL3CsmJFAe91Dxb2cPVKya3fe9UJSjhBFw220NBX9UuZikumSwrm0nroc/Bi1WvqWw2tLGmuhu34wMsaqP+PxMbYGAhxWjbTwNIqEtrCfr2cm6pqMd3m+/yBuozNy9T/f92CDXMK8zCTIS+YlwR5OxTyMmW3nUbYVaqUEw6EhDQBRxpPg08UDzPSBEEaT+pUApczZAKWd2FQOrVuc5aTszkFPW5uxMQ1MMRBYV8SAqi/z7MOoTHIscBS3WXYC2ueIKGKhMvAif1GzjkcF4DAPb/97T3cjoUM/+Z3IPf6gCiWfN8PG+hjHr3gr7AhfzwatUyMEyxs2OOuV2ickwnB+Y9fyOUFxm4uyzRYfkuw+11nHtIJWLlIDVRLjRRsblxY/ACq7qBBu9BATz1z2SR0OtSb9hNDz8jOJHDbsdKj+Z4xE+mmhx6Sec9f9vvY9Pnwt/1Vk2D+/n1orVm648rz1DM9SxJw90PegzufP3LXIFKPJnAwV0gEZl718DPXa8Gk8y6yQbHqIiTDYEPEhsRqhkNMJi3Rw0rTr+KrYNQ0nGIsFXYWXfeuzLWOG+CuA6XjARfuPD3m5BpsS5QcLIlA25q3x7wMP9iIC++9bFJVAcAaqvZ/1vT7MC94676ieBTFMiYpqqYqlTylNklq1BCcKUPbzXsORZS93h5KHn0OhoML+FTtsxpgs9KC7qtZYzzrWohG59Xd8DS9AiquhWvtK2fwRtTznd7BHl4cYh9PPAR6BNO5VDTfau1LjWBAgpZP/Ji9mOoZ9OppIRDslXkGVeqro4dF9+irahWwCax0OyzUYai8UhlTraD7tq8SfvoaP7ZJCULga9+xR8zKh156UQ6e/t/fSvORY76v0kz/UxTY03UzusWJGdwxJVAqOALwiANQUGwCIcSNmGP2R00qN4ihez03Tgol1EKNnUPFLBBEAjiVrBD8aDT2UdCyIylCMAUQslD/mPUrgF/Le8fWRgA/+LXOotvyR1bDF6cNXEZJiXKLMWYxV4RRnncbM4xyzgOog4MhHGaGU8cERwQHQniYOV8XYH6QSZsUm7umv6dpaA2k9ll7QbAeRlTgw8n6ATSChwIb1OB9m9XjEfL4dV8A/B/s2XxkEsCkI1EPWUkP75Hg20Z0CW4/9Wr+IHO7AYSuGNR4B9Hz6d6h8pOQ6YtVENuBzKVlcZX0YaxgtVJexd5DwRngwekkiAGgDzJBIjJhaet09QR8MuGlE+pco1PaqjkeiGwi6h7T1BhNnx7trA0R3YB6LfMMz12+M8b5XRMXPYJWnkP50Im3pmjUYfaC7HbZwfyr824HCuD7pfqvjn6Zb8j6o2C+nm6dmkxObU1PhVQplNa6dMsi4AqYCO8aK7jiZrhZsiv5wKcPiNZgglPMH5E2OjbXjIAgjIFB42kLKqcQjIOlx0dvGp149dUTN90IQz/txvd62e177pycH5dDzz+VJF8+5oYbxl57Q/FyKT2hcPlVRQg91YPK2LaH13juV+H7irPa4P+bXngHPhiYePM0eLfzNp7VydbjIG2g++C7WEUo8PRizwxv0Tc9orz9x+a7mtsfMEkpKqj/LFP731hxktbWXjcOERRWzZ7efeX1NfPhG7XmeKx/OoshYfSd8F4TLROHwK77KjrMYyFtzh95Fwsnu+t3MYdToDmjjk+rhsgwQgpJVSeiQO3M8UnLEtr0onO6KXS7l8XJ3PuXXoGo1sb4+P4Aw1gkGeY1ahwpypsDrCMdIwSLMsLo7w0Qka7C19s5vpLFsKC5N5vQNPjf3UmXxto8KhF8/xCBoFm3si18mlDgvXFe8Wvvu895PfDTlfWpZ3uGOfh/saX+keBYDj/1aATmtW0sD3CA2b+vVqt//39nn+zT7vn+8xkoESWwr4tX3ph8JZUizMQVteppHr86kVFVPuZBV5bubD6VEuuk+qBlGweN1iAntKx9lXZu0678nHv9i5rf7+HBRLZngGsvQsNXiUPZVoHcZRohoxyB/lnqAODmSkvmXBhkUh3IEPzqI4Yaz5i7zlh5Ute7csay6ZMCNQGZPpnf5tG2Fg9bsK73lxYrRqMIYG9WrJtCpb4KwiNPdPfrEuxVhVwJt5AqvePgiv1MySrczwQrZdcq7OGHuXKtOKoEVahCrTdhFd8QBjS/WsOASvDBogjEZL/EPQigAlb194+94Yaxxev7i+9VFUdW/dcX+0G+rgbVUjP2GSWolG6Wh+kzCbz8j1IbM9fqrqMwQltnCIY0ZmCqF4FkDunzpT7B0n03RBkiipOr6r0oyQ/c8yABLGS9AHYwQYaHkRZVrxS5EcUs3OHUEhmInMJeGz3BXVxzQI+HDYAAo1mBbHUfnPxIVLeYK+JBwMLOS95fqApqOmlsi4yHZW4RMxXIHhgrljRjublbj7fobu8yFEFJCnlkm1wdk1SeIYFsuSaWx4yg/hAkQKYPSsZ1jBwDlkiKUw0YtQnWBBF4FgBe2+5UxFtgxSyDYqQwKEZY8TgrKwd6n7Ghfzi03TRxKMBcnqCj70y3EL3bWcS7pApSTjt6psVr4+22bODOOSu+wUVyav4fbQ90Cx9JSNmIQE4mIcAnyRlEDGB6RLECDWwNkB8A26ZnJAT2HJb7s1kh6HsuIwXlpXE5T/r23nPzNYX5MSBD7XlvFpP7DmUCJqrDOYX0Al661OezL3vZPQVMpwpe+rsvaGUs6k4EaXqbHnZsCMKlb+uITHlrbnswlMIIwZ7FbeOfukNvjA7FClpIdWQagGqi10GFl2PHEUUhYD0lkoOdqxKAxWFSCKRd1CVny/LRFsRQ4lzumCqiK6NtXYFR3dprNQ2GH7QpHnULOnJa5WUZ+PNL1xO10wYq8MdHS5JQdFKtsHZ1jYjMGuCe0RSawn7Sg2nwZGLBHN44gFznTD0KfMoGapytl9Tvh7W82kn+oY8GuwG6Bz8a8k/aYmecewaeOhln/G7sQVjbrFzqhMd2XsrM4OAAF66gDFEorhdBCjQ2SeyQDCxeBB6AuQ6UmyJCIrP0+RpPBgMDPfBLBRmGkSGsYmC8C+l5CT4wOFzTMxAIumJNKG6oAEpW1cna/8EELn29567sIGSsrUyp0bylcMbDlLYNlqr7Oi67SFcajpwT8l7873uJ1ViHg2hxPWGM72K7CJoxLFHOiiYJbyJuAykitNpNMgtQW048rEKFisa27jQfW5AIqBo8DPIXO71E7ToPe/BJbWKEQhwgfT/qeQhyCkzUHkQtbth6O1Gvc3Ee2tuhAmoACmN5unubEcQAkhpnfKqErGyyYYbOCXVONyG22LMkyDD2Ih4kjCGqupGIpmoOyySjmkXfV3pqzzly3vx0/Ou6FDNsyF8YUHhqYWzRp8b4EsbCuU8rnIUp6u7Jwh98IhW5mpza+dcJf93QI82UFkCrxz5VdSqal7Do4k27nBhIJ8cZgh7W20fx+AhDsE3M9wJVCznbBWv/x1HlAcn782kEbxWF9MuejSDTkIWuv+k5aXF7Y1P12rX3z9OZ3j8coIBhIIIz5LRXiKH3BAy/wFtjUSShpzbNVUIPtT8Ijf/SO6xEIg3zv/J3JWOIWeBdXbJFvZhr1E8mjwGNLSsKABu5LMmY7LB7LFq8nE93jJXxNzdO93KVMzgEWgM3J6Ptb561f9SBu1chE025FiHufoEI4O5X0b0afroGVzI6DImNti4R7v8MaM22WjkrKWWeWJ1ubSzCg7dBr8FRjSCio5wk1EiMxIJKOPIJRBDkWsDUAebCg59lOMAhybvAYGY1wbpaOLoKNpAfWtmPOPIkHHsFKWpfSqgdaZRo7+ZDIOHQZwS1ttHSy+sQWamfiVYrqpKBfIHFNO38yW7e87x93GBXLpM2rzyORJPjNAGNSYkuKjcCBFWYv4V1E8AjcsoILS4QRZdgmRpY8X/h3gB1DGJvr8WBAkPMMkMTyBuwwFDGdFamwBV/y1XRcE0gyv2cJkOnmNQcI4QrvsFMLCfiiKZJigWoWI9oIikI933yTEfUTa5xDvd+7hVJ4M1wGO9YJ9dsNxAIzlsitvKxC/rBwyGIV7Rdsg8/AbamrP6s9X3EAAF9DHu/HXZVeOCEjw+Be9SZ5cenHJeb11mIu/UpId4P+6mOMJa0C9G8I6d7D/fmohYfJCf3cC9H8UzZNidD6JWj+J073DolV8J+OioBdqCeCw+MC8AdkPjwYAaxhwqv3494wcPO/mEUTP87UWr/gbDTrY9ETtQ/tSyinT9TT4X3Zq01wAeWBD3QoLXBSi+zgShjQERABfI2RMC7aTINOAi1iji0KqsSunUq9VRe8HxLdEYhoVAaZU/NY3kmWkNROHu3+ZsBK2sYiIhxtzvqdiFVjnYPGnrFvu7fMGn0uqk+IrA3Rx8qKaXuWORW/cZILE9QOrc/NWDrE/YwikoAaJ2wJZuiNFHRpvu9mHVeZbOJeVjCqvf0umc5c8l19TKv+vK0Rk9muWddmWc9MzYMkjrRxMwGGsskFUp5fdHA4CdPw35M+/Gey13ckp4pdnm1DC/jkALUibTwqj590oSSbVPWzaXywdPElVHRsLJ1S2Dw0cKUzhV91ktb3tB75FLPIhXe4T1/t9Sn3CsNXYJ+0YHngSqhErKH399yGW6Zjh/MaMiQAS7+9QO+3Xu8cGH+2LHSOYJ3+D1+Hx1JsMyMRvpZMc/6v57aPg52oJgakLxXwoVmy0qZSllIO6RWF7v862o6Ig7oVxma0Wgyw5cdapv7a9X+HrXlvZqWYoM39SrNHzR0XE3lxZ7yzmczMAFgw3enGZpm3ONknes2xOPhu0Wns6J5vNjZEeubejCs8Cyl016RzapFZ+NdHdx4mmkzvLOz5y9KX2xDLLCXxU5xd/iub8NOJ+78zHUw/OXPcn5dvIPQzOm/TmBz1nu5WIT9m2WzG6KdyocN36nwV+ocUPpi18UJ3wNuduz1L1TWKFvKtyhLp7J/iMVqyzXQkld6+UKx2lMub1NT7l0tFvKOGVwWPJ29wS+mmlPHidve8cENdE0I1vAFj7dz+PomIcmfosUnioTp9XEsNmsdk8XsdHh2tQOLxepksplQ4o5xsfPcWs1isiiIlykOfuvAMwatExqeuuAuUrODlnuPf497l0/NHScY52q2voKxndkYy0mQRWfSlQwEyPgQ4uBqmbcMetkpdv5fGLg/r8wTi/9NVskawxtlquR/xWIQXx7eKBlmuA0Pb4t61rfcGoCbjIFbLftyTY1Op0VOtst00JzPBLrNXWDE36VwxE9UdOyzSHdpWPhxF/XueelcZSVXVunpqgLe+IwiLclUMqSg/bfhKnBzjKtycdWKVqby5+2LENaU2KmDXGo1DGpIiDLv9naExFZKlknKysQyUfNOLsuYtD/N9DEyMWKOkLacTpTLZOWEMliU+aO6pIw2LmFvRnlrmYSwEX0mLmdNMhFJZMe3wDoK+hLJN9J6mr1n7wrvB0pMcWJziyyQ/9wE48zFtm2T9HS9yTzDtuucTRx5bgijy23n4iRxyYkVM824meZhszl0rgrzzM/Lk7xMdPJRSmzjMzV2fRkX8/TyYtwYJzaPc5opztkSE4bOmQm+4rhzvrA4Y5zUTPOQy91tL4Q1jWkUP27hdNLYJHniODej9gaqlqu2BEJjk04uyta6ttN7z//MZOHxSi7r7i2N877ZlvHFJxpNc/8AQ+WrlnJwwEQCn0vxWz+F0TO6YMGCL/6MwdKAyg8efP4pHHb4ZcGvP38SpfQe+POshRcBZkuiuLYxN+cZCziIAlBlFdLAMfCWXJkmCUiafeVYebHM4zqwUHeqG27RcSPGyEJWSBUmWNaYh9HEIHxdyKMkf5DhuyS6qDCmoW5zzwqlmjEG8slICQslHAmma+TBaTLq6j5yY4OJQfhq5NeyZ+wPxsAY+CkVjIFOGr7WNw3Y33/8vf10007wXqvbWyIKhj8OB4mguc6MLXgdiMA8hg4XYvkFSOwH/5ivw0EkJMGhOu9XbEMLs0mbNpjpatC0tho+079Hm+FPXDPNX+3MuHwS7JM04O/e1pDvD2CHa7OwbS1zpbNaXMPWhjuodlz6JP6R0XWtd1H+sVnxrOQbbd67Ni4WnyyYJ1sjt1GOZN9TTh+9MzzYPtE9/e99mY7a3ZXm/St84Y34h0lEYUwF/HWKZH61EAiqphSNmpV+1ZzQMIACieJRKg0cQ/SAAASxQMAXIoQD7X8BIOWTzfuKZTN76/8iR9I5BzEQyMYFz5i7RgwoBYgFb6AzZz2wHS0cmK8nFop0+gShEoKxY6rZPwAElhoMhFggW08IllhddAL+KFj7UNBJVfrAOoEYOld1DZRU+XHbnVPw+s7P3UD0uz15hqJb/tsfg+fbwPoL+j7tQyIWOEdHIvkBgCxyG5yqbQlh5dKJ5FMgkznBX1VksesfytYhVDxfuKscODhYDKyTjdfOOfErhMBrDM26lNB0UjGQThW2KHKKnJWDHPe+Bcazulc/auAE6aTHkD4BbV3prQkk0L7UJ31Hbpq55pqX3lS95J0HV8x46bUumb7MublbSIjkBDVjjPaQ3/K7tqD7h5fvDWwYhTIBP3GLGH9pUjFBUhB67e87ghQwMAgyQujBoc2WP9Ms0IRHromLe1X5F2P2fRgff0koaduA68y3m4QjqTjZXWFEbeamxRM40XjTrIu678HXhT+5fCa84PwC+L7ziFcb3LBiC4sVifDrY5dR6r8sFUr1chk6uYPbxv6a+HrPMURe+J3VUwWnPQgsjMejXu7JvICtc9u13pz8dUDfo9JsVugTgSno0pezTCRs5Lf7ZZ0waGL7Uk8g0UN5ol4elXkh15eCMzyRl9+hjwh+G1nmiEv8cSs9GnXX5CON+sm440msNPg0uxiaEnZrwP5QWUwTjLkh+7jxm6k3vbz580vjD+1+000RpCDdVTPdsGN9jwPHjhrjOT67MkRi4gUMq/C8FwwhJlK70GDfMr6viKWq/1YEo0KtZCXAaj/qpDx9Bty9iUJV0wLPEWi2nSaKIL1wHp7U/zdZTmxfY2Wn/wwbr4801oSbbZh4OaXc3Dstl76772VEBo97xWyjpiaZtTFFesTo0rx1k++yly61oQYFnhkUooI8jWCUzmBjS8KA7/GrS4XyPtYqpP+oMoDerxAlwBMy17IiwHjtwjP81BxbiNkgYii5UXm2ZfN73m84yVNvYAz378cYvnFKEv/G+97mlle+vI6hdHcrGlz4HRJbaB63Q3MhwPhBD/yxGI5ePrh8Da5ZtrNjCHs6D8bTkIntRBsREQEDlRXz0FMs823BLSVlZS/hS1K6KlQG9S+/2FB0oREYkPLSnTtPkGhODK0/i+RR4TynYd+BClQtWXYCT5SWbtwMq0ToMg61dw5OIrGczeVIRPwQTqqO7NFDVLI7O/LY03wQ+4Yg3UGAInQBgH79Fty/4p4dx+BEw08NtP/34Oz3o9wRhFSqGEzJoPZ+wjkERrgSk5QgOVki8ibIG8Bvvf6e+V7X803v4/d589nr+ks3Q/hkK+J9ICWr+xMRKvV0armNI70pDBZD0s68+fBv1m553rKBNnpG/7x3dGYnUWXnj8UjkVYRT/w3y3EMMDpJGEak7BLzo0ROT2DkE6HbsbYTyiGpR2TqqB/crh0R7RGroW+fH+6H+IEf1Extj4wru7l69Y2y+KiOjtR42+n29jO2uBRYt1vVzl8RyGA44VzGnVlMDu4ExgLfEB1EUGY0GFRzxUFEqsLyXk/hr3Ffw6fo33kn0mNFmbGiWJqolSb5QxxdpBbTYkQxc2sGfSk9c9sRSyujZ0yPoTmJoKqN188fPIDPYrryILa9Jt7k4QE1UZi/qwlb69bg5touW4uZeMwvG1k9IfbkMIMtKRS4tHiO+yXEVmxxtBwxjbsCB8IdyvjWrJJy7MKaAiCHoebjvh/LhUGc8+x6nojaziVT+GBnHff8zqOsnav8jMFSVS1VKiCLQCoEFVce6tzQ+ZKqQoOqpva7h+jQ/z261acW53rlb+WfYP5HXjvrV04f39ZB6m+kf9gDi74qjk3tKAmcvttq422w2HNEnN1ZqoxKfRLKnOtOF9Ohb0y3M7Hd99lZG90G3rpBExp0ThR+AfPOFELAzm/ZzXDWX2zj3I2NLYhMTwxcDtmv1IqIJbMKYQ8s+GvUmI1SCFJNDWZ7KlCHZdsZpm41ZiTbOxwAHcU/jPn6ElhyQmeEuAxaL41f1Y0s1mzsNlqg63csouO5RrXElVSfhclbEQiSZIOvpKEnL4FdXhdbpHnnPgjd/YqqwILLFEWBnb9UVdU7d3RC6u7mYUTMNsWclKLbW7Pg7IDRj12OHU3w9VnOORmi78fSGcbvPIHcYPDApYC1UiQsaNsMjQeFfZg3tmLRcPVf2i4fadYJsaVt4/kES79i9hCJ9mRMKDAO7sUjTuhYb0UHEJqbYKkOT0N///2tecejKW/fPXxQTFqifH/NplZtW6uhjW2awFm2mZ27dEKONrxhk0G7aYWmrWBzU8Ky8exUIc73Ny9jj1+W0LQ5oUezYpPWsKkhvHV5zoSluWzycSaYHuvbtGlbN2mAcVeH6KxXdAFiGyDnP3TZP+IG1ADUaXEkxQTi4rf2iK02hv9YOiFn2V6E/zW0sQ17dpuAObwek1G1dY7g2dPPnRoX3FnnUTJLI40qYpit3riahRHU4xG45qIvr54prh65Wr0YFj4uUYng9RdVNnW7wFI+PnBkPahj6tvxC7osuDRv9BXUm0P++zw9lFm8Y2ticCkFLA3OwL7TzdHzIw6TDlv5EEPYjiT06qbErXC/L94qP7a4pQVjZwgghxv9gkCIeGo7ghQELbOglKKBGGnFMKYxX6QUIXJdbQsBHPQUIUf7z8yi4RiTTbsIEag7oiVIiFahlJtyiJYYIzZntTv2zoU0FYwgFQ2Q42DOaGfsUCsHIaB9xE38uxDBB0uazoKy4Kr0UVDzic8FIwVlIp+2OtcS4AZJ5OSFMmcVdrSPB+mm/ehIcSmkm8GimBsU1bkbtw0Q2w6vP4o+eb1dkdULqJ997tmgLzTi9dG1ycbm8A9l4376K0i0JeER55S6CDJPJOUrGb26MsMy2VSdxcPmppFhJQp6zVB+eb3zacOEzjPy/5NibsxT2zsZeOylBpzruwTrtAgsxkVXOCWkXC9S47K2xpgW7hKxkjAmSBienTxe5UxIOG3Obt7/AKxp/cKsO1qPbZuvODD192P8t1DN4KUnFL2+47JLcjeua/iX2jV1xo+HxbWrqtNBuCG5PCKxegY3TYoTPIvIOJvG4hKq8wo1chYACacscooYsmfk+r6sARIjFu3hlFxdxMAapeGFnBqtT5krcqwnxh8KLFqGOHndIz5v3mq1IIDOFFsmAY6sg6DAGTwuJQVgnomIbpzozqtmFlmzxeOSJywKu1JdnRWd+U7evFAZUSlOimbFea4++DYnFpNkzoMAyWZWL7Fa6kcA16Q+xcAALLfyXt/D6ycjLuuKPMRjBbJ6ayhVH63QENU1HHdvD+RWxcMcB9ZyzE3W97cZFoU8prPfau1yv6jirY7R3W1H57tmf0N+FQ/p4V4Jh1Cz0e2Pt+72zMfmuDZ3aaEjhKa0B9ISKEvyqvfcRa3Wlpj5TQiefH5FYKRpznWJjnWxjA3SzmTXNieum9M0AH95vrg2yRo9aWazPAVmcz1zJct7ZjFLexq5eAD/n0v1HTs6Afh9yGDCM7r6ThQqXs+nJ1Wcm5qUstDjPG0JnK3tvfVyfreCZqF3562snIkBNjNvO9ALXnWhBLrAk3yzeTqBYRC1iPR0ycSZI/t1AWGzyLFclM2eivPreCzNDVQ4cQskn9DolcDH+QgSyEdKqSqVTVmGI4ojRxSgjA2wwWw/Twbqjwq2xh5uctkqYH7pYjI8Cz/t9N4JeXOPHWsgrWL88d/GHc/IAyjg2lGTRYwNpw2jcYSXprOtASwtGjvkklCQ/rcwI0P4d/pfY7zqWV5erPq/pvWpL3njg6ZEfThthwLhkmGnY9EN1LDm7XHEnbRYb0q0mRf/IpQDRAZK6GwcJaaqjyKGwWlB0xaMbJmnEqy7M1FJ6NvoDD6vJipw1/RYT1Qxxs+Int71H/+mcydh2ISipIppXptqfIIjOkYEGSgtFSTLaqnrEBgkM6ucGAWuDlM8Kk2pxXHCVEi5WpJyiCyjsXXuIbHCsiWL4hA1VGSuhwbbOFYYhVQkOQg0aFeFXVTLUK9Jdi2hsYBPJgrcwGZV0oScVJkmLMsDEitTpZUYbSvC1U7H4FEyQXAmiRhb3HCwouAyIJtMKcHdkUTdWoAlFNYoqu/bcui6pE4ILLGpy8CI37Pef211D/cb6xe498rlPu65zbZRrUIufDVDCDwpxO9LYKXcsd45Xt/PCPduWBZNYNGT20/T8e9DUifz9zhPgbImJFJl10/koHIU320pA2U3viVxJsKYBEiQnIbonAwh0niIt6c2mJkcwWt7Dmv1ogIFPywOIylYIVJ1ygfKWXKWuDbfvVg5ckT5QCpyb1LzNHR5PV1Jj5Zs9fpqLlbVFf4VHuUibakoDSthv2hlSzdhrKgoCYlQaSUfB02n1I52VblOdIkbSpqz/mxWVZYraiLhTzSHPCpZBeKU9g5oOqRkc1B/W4UF4mnGmBIqb0/yG9L88CBSuHmZCV8kBf5Vybjv44qPfZxVwv8KF0YWSonkUTyEUsoI/bYc7kVwvWFIm4+L9bQfrNpj7GkOIaDhTFLx+q++lP1bCtcXOfMYiZViIHXRUnha/RNjqN1cwZsw3UvQb0HjFPcDxoP1R/eXnVO2/2h9kFPPGutU1diq/3v2hd+AzKWKslC0yEowNFaydDsTpaPRSMLlR2PRlZS/Xskfbd+zquPrb86aVS1Nv+9HTb3CaAqirnfw4g3yY6/PLqvKX7r5v8+f3XJ+NDN7YsOKlG4WWFp1Aqxg6qkNtRNnx2SrwZ5byMt+Hz+2eZXFLs1Xldk+35vyhiLv0A10ao0rVO1Hn9+U1bPOmv1hnzkkw5wJQlDui6ZW/tPjJiJpt4lzoayygJ81jIb0CGBq5VIpib+BN3QqSipmjS8Zf/8u8KbxO1veqNBDAf8XHr5YWmu93udK/LzMX3X0WLpq5rHeN1Z5ynip9sgChU+X9qbTPV/4AyG94o3O7fEWjQO+jCMi6xJjfW/6VxCtI1rh+cUxdSzLOIwA8Qewiq7NOqCM9TY1ecf67vdB+LWS9QpLxwOMJ9u5AuHHlPUKLzRwsULhvQ3g/61+Zqf5v+lbrugrga8nZP0EPX11jim8J5pyQ8kKuPIc35Lpi5frQuG6hZvlEp/fKDVuPXvBOQtubGveAMv06d4mWKAs4qdAh8iW3skFqceupWMkc3T5qc3fTP9G+NJ/CynIob9V2lYQ4htwmdKfkcd8GkaHGTwC321rzHPHODG7AlKLbL2yH3sYMzyY1jD+BDQPFjQTKjJS5h1q2WITQYy029LCGGTLUd6YJIURyp6ZmE29HKiCqdLkUlbAREeG55h2mKY/sbU8P11c6JdXSG+PztW0N7CXctZi0O0CUd9bH3AZj0j4ysnTTCBisaOGQEVRcKc1ry0vLKBdJC2WmWp7+X2AsrzfrZcyAL5xntu+YJVWu2pBO1SOmE8XAn2vPRlwjQWZDKkKKffiUmmL4W3lTci4Wb05S7xsX3qfWlhA/om5aTttSY1PwC1tJHRfzCrABKJERD2Hx6vPdCCIV42B0VJ56z45AWMW+tu20HYP3L/lX10UBsUeNZn1wJsjxA0iEoYg8O/RI3vv4l3COxTfmDvCLvzuXog7Fw5iOtDFRwY6YbFMtcE9qTopzN0A95d2hbkPLgtQPt415agMgJxxPBRldP7E2M2mdzLRhZ1n68J4lINzN/OVXEzmcRoyxkjfsgc4b6XAGWBD+N7ZiRQSisPsSdlGR+ndkOBidi0TZZwr+d1DEYOaeWpv47zq/NdDbovbEWibfoGdn1NdcIR3ON9qsJFIpPwxz+qSh9dnR3WQFpFK4gXTUl/6fwYLOCWJKoSiDyHpIHARRg0NBq54RTHVl4FAS9VFP1JW0mhWD1Gvlc4sTW9G6pXFZqnKHnUTT6VQk5JLKLSG9iIiY5rNKJ3maWHRBmt/ZjiUDYaBIsqyAXNfy6lWf50SDkfbFbWbrSZlg/JE/KyPFp6wrFTRVI26ZkYxS/ZkUOZxJR2KtaPItG6KSYPHeUa6CHkYQo1scF10KZ1WUv1RuQJ7+wdcxLgl8s25fN9QhDggZBH68r5mN0hNlzBQALfaPHzmqgEOQzrrwaxV7Ihn4+l89o+LuZXwaWSvTIuUx+BoZTSFLEKBhcGNywyjflTtVYqp49V3yrk3Lcy8pJBeg6pw3H7XjjC9Bh0MZfRyRcnb0YXUqjlycmq0kWqAG1snFaRBCifMdBizwG/0rEF2Sy4OkhSl4OURBGG6jAA6gPXeqlUGHalK1mIAMaCDEWSSPm18quuotbRR2XyyBXFQETHucJs5EpDUK9geToixbA/rVgZSz1uJ3HNdfjEclR5p7PHs4djTxZ/TW11Zw+gUBhhu9A4GkCPIwjFP1fIdqdPLMXBODfM+Ib48EXU/1Pgiy51+Q+tpU6Dito+fo2POPEf7aygdUEYt/XzJj7tl1zmPLkYNbt5luTnEWMoh2LqLJDHO5bpR1hxIV9Ga63WqhodjyyL/+boNwH9/cNw3/xWsOTmPbIw6pANW2AQoD2AAa1sbggkG/mlwLf8GuQDyiqcAKSxUolkF8wktjzqtflClToUW/GvgCU2Mpmo2TZtAYTUCeZ2IKQdxv2n5pfVVjdrNmMf3IPyL4gsAf07I5XLdEKUxeb7tdtuiLtFK4VvCHUDWRKoyRZJO2epQA7DMnKPEG/4Y5awPh+GyZ975CSBnpclKJ4NMp53UrEBCAHIBEJCDj3qgdSUXKjYoPttV/ZmXdeegAEDjpKkaAtCk4w0r7Sz5DHsnPxPTtPLRJk7iVZzdOIVWCNIRAIA5qr0zG44JD55EARQRNWIBoafe+P62+hogw3DYOP4ZHjHjoYzsAFHqkG1Vo9FcKEgvbPj4XuV2thL5SvvJjdt6zmPDrpiIhxCETFXtvkdeWPEllGAajnjPfPDJNVU6DOIpTrH5KfET2Z/OoHt7m3P203UpsoXdvmK7RfBXq6XiZIxRqchpoAyC8qRs0FzZhnt5Y3cAdIAWQN+uhJxdsojjhXQyCm04RZpDs++vylAs2HRW8WzqzVCnOenT7r566b1PfvjF2vo9AP36fPMu4vR/sLilvfX3Vn8Yd/JX0EVtyV+TD6/vDSDBqsQZ+Fs0Dgn1NE17Yc708wlt1MU5ZY4vZKjrFcB1s2545r4WQAaB9321AET6zmKilsgWBqTv9lrv2qqYnTzpLAwlSJb5wINUvUhhWjWYopJRvOGeWPU9lkotVOP2oSQgAfdQ7OhMUwfI0wAkkQGDUl81Smid+bNVb33z04o8yZrkSp5J0JakYRnQfwytcMI++mHWL6+10V65W2bdMU9OTOiRZo06McwyxnEtuo2zqZNrUJoSTaZrcZYlgCz1zLJfXuK65aZHXsdEBJxC++JbW/7bN+ur6nXrtGrMsug1Ay5DAPgR8MGohSeJjvyD7mlRSd6iXoY8P5fyJY0XyaQRfcb8NaSmd8SGl15b9BbXdj5tH8gXgD8Fn5Gf7zkXlQEuKQ+TuWvPWuKU/IRgdz3xyGnIVZQcL/XrN+kmlxd/wohefW5YwNRvzF0AmuQD8IM+917S3UgoFxm/zKxlpgy1SptaZICsqlXMoZG/cYvpG03KjMkvXffTVgQQv99NBqCdkDigzW3n1bqqtiBaUXO64LPwnuPhvJke5/XEnbfQIYOWv8N9XulVzarbG699saqjiQXAiZsLWJ1CI0XD32IVnyqt3fVr06BYaaYoCAX+VuZ3drbYlz9P7r7uHhhR4LqHlkPQf9Plketrik6emq2Wl4VNTh8yg0gWsuIAsLvvEoDcrtghiBt8pDuGUkILjZv+3h5dHPmTSZShkNKJcxyJwWFFLgBmx94D4F/vKhmulJ9O5CFugT6giZfmJE8KhTDWyPQVobHcnVSccL4/keC4PvOekg0AgB1aSzbNSVaaFm+aBgAvbdHIW0cVy2dVrdZEbTKw2Ilzwi32blaapqSTwXuLTigu+Z9EN9/814+fhd4Ym69/xgOPirTGP3RCjmhzZd03PoBKLWLEytYoCABAQtZZeqzpop0XlbprCnYLA1BhlkmmhJaQxIYkCaxsOo6STFetTosT1PLNfs9KN4cv/dCCRErixA9LNADHLHoeRNq8J1r4qVKf3dQIyx0tV6uLfB8J7nuM8At/jSYGe+Ne/UtQgEzAv8xIAogWyoOXcDU0VYXnLRggBx1rZXvMcU67ln1p3sZbL81Np5QpEmkMMsORkzlLlzZlrxTNKFOIMMUslqpyiVptOvjHqt1RDVrZqXx/ok/+ZPPaxkx4LTJT5HdZhy1iSQEQMbByYSjSl5PHiF/aezBXbcAb/fm5HQCM3AbNFSrP+2EBaQmEPvjt1TP5R6yxJPCO/RCCCPrBi4tflChBUrIdUG/aY+p5DSQsrGFCPvk4WAbICimHBIks4gKldvYV1PjKlcYog15+oy1msEKnpP5B00SxAwB0JCtaiclmiGOmrMRmSmdMuyHP2YdwpuefWcodNZyEImzmADpjRWfNv5mXLUjQjcJmAC/B2wHvbQ9soLyV4zIgNqAoDrqw6l0jgQJn8TJIH7QF9oLa4bUBFssCyDy0/cGRTp14viH/ZCPl88AhrTRYyBDzC9fpJ9eRQnO9jpzNvrUp29dRc9bSlhZhLRt0XoKE8OdHXuov0Qq8azfUvvER+aSmsUATLOKupvGBLy+ALz0U7pXHmdm2YD5CeXEAvfnL4kWFLyZxJc/GVwjestfLK3dhtXz0BZvdHBIAAA==", hv = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(" "), gv = (e) => /^[A-Z]{2}$/.test(e) ? String.fromCodePoint(...[...e].map((e) => 127397 + e.charCodeAt(0))) : "", _v;
try {
	_v = new Intl.DisplayNames([cg, "en"], { type: "region" });
} catch {
	_v = null;
}
var ey = (e) => {
	try {
		return _v?.of(e) || e;
	} catch {
		return e;
	}
}, ty = !1;
function ny() {
	if (ty || typeof document > "u") return;
	ty = !0;
	let e = document.createElement("style");
	e.textContent = `@font-face{font-family:"KS Flags";unicode-range:U+1F1E6-1F1FF;src:url(${mv}) format("woff2");font-display:swap}`, document.head.appendChild(e);
}
// src/lib/CountryPicker.svelte
var ry = /* @__PURE__ */ H("<button type=\"button\"><span class=\"flag svelte-apsy5f\" aria-hidden=\"true\"> </span><span class=\"code svelte-apsy5f\"> </span><span class=\"n svelte-apsy5f\"> </span></button>"), iy = /* @__PURE__ */ H("<h3 class=\"svelte-apsy5f\"> </h3> <div class=\"bubbles svelte-apsy5f\"></div>", 1), ay = /* @__PURE__ */ H("<button type=\"button\"><span class=\"flag svelte-apsy5f\" aria-hidden=\"true\"> </span><span class=\"code svelte-apsy5f\"> </span></button>"), oy = /* @__PURE__ */ H("<input class=\"ks-input svelte-apsy5f\" type=\"search\"/>"), sy = /* @__PURE__ */ H("<div class=\"bubbles all svelte-apsy5f\"></div>"), cy = /* @__PURE__ */ H("<div class=\"picker svelte-apsy5f\"><p class=\"how svelte-apsy5f\"> </p> <div class=\"legend svelte-apsy5f\"><span class=\"bubble svelte-apsy5f\"><span class=\"code svelte-apsy5f\">AA</span></span> <span class=\"bubble check svelte-apsy5f\"><span class=\"code svelte-apsy5f\">AA</span></span> <span class=\"bubble block svelte-apsy5f\"><span class=\"code svelte-apsy5f\">AA</span></span> </div> <!> <!> <div class=\"setall svelte-apsy5f\" role=\"group\"><span> </span> <button type=\"button\" class=\"ks-btn small\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button></div> <p class=\"ks-sub setall-note svelte-apsy5f\"> </p> <div class=\"allhead svelte-apsy5f\"><button type=\"button\" class=\"ks-btn small\"> </button> <!></div> <!></div>");
function ly(e, t) {
	gt(t, !0);
	let n = ig(t, "block", 31, () => oa([])), r = ig(t, "check", 31, () => oa([])), i = ig(t, "traffic", 19, () => []), a = ig(t, "home", 19, () => []), o = /* @__PURE__ */ M(() => a().length ? a() : i().slice(0, 1).map((e) => e.cc)), s = (e) => B(o).includes(e);
	ny();
	let c = /* @__PURE__ */ N(""), l = /* @__PURE__ */ N(!1), u = (e) => n().includes(e) ? "block" : r().includes(e) ? "check" : "";
	function d(e) {
		let t = u(e);
		n(n().filter((t) => t !== e)), r(r().filter((t) => t !== e)), t === "" ? r([...r(), e]) : t === "check" && !s(e) && n([...n(), e]);
	}
	function f(e) {
		n(e === "block" ? hv.filter((e) => !s(e)) : []), r(e === "check" ? [...hv] : []);
	}
	let p = /* @__PURE__ */ M(() => i().filter((e) => hv.includes(e.cc))), m = /* @__PURE__ */ M(() => new Set(B(p).map((e) => e.cc))), h = /* @__PURE__ */ M(() => [...n(), ...r()].filter((e) => !B(m).has(e))), g = /* @__PURE__ */ M(() => B(c).trim().toLowerCase()), _ = /* @__PURE__ */ M(() => hv.filter((e) => !B(g) || e.toLowerCase() === B(g) || ey(e).toLowerCase().includes(B(g)))), v = (e) => {
		let t = u(e);
		return `${ey(e)} (${e}): ${X(t === "block" ? "cc_state_block" : t === "check" ? "cc_state_check" : "cc_state_off")}` + (s(e) ? `. ${X("cc_home_never_block")}` : "");
	};
	var y = cy(), b = F(y), x = L(b, !0), S = R(b, 2), C = R(F(S)), w = R(C, 2), T = R(w, 2, !0);
	j(S);
	var E = R(S, 2), D = (e) => {
		var t = iy(), n = I(t), r = L(n, !0), i = R(n, 2);
		K(i, 21, () => B(p), (e) => e.cc, (e, t) => {
			var n = ry(), r = F(n), i = L(r, !0), a = R(r), o = L(a, !0), s = L(R(a), !0);
			j(n), z((e, r, a, c, l) => {
				q(n, 1, `bubble ${e ?? ""}`, "svelte-apsy5f"), Y(n, "aria-label", r), Y(n, "title", a), W(i, c), W(o, B(t).cc), W(s, l);
			}, [
				() => u(B(t).cc),
				() => v(B(t).cc) + ". " + X("cc_requests", { n: i_(B(t).requests) }),
				() => v(B(t).cc) + "\n" + X("cc_requests", { n: i_(B(t).requests) }),
				() => gv(B(t).cc),
				() => i_(B(t).requests)
			]), V("click", n, () => d(B(t).cc)), U(e, n);
		}), j(i), z((e) => W(r, e), [() => X("cc_seen")]), U(e, t);
	};
	G(E, (e) => {
		B(p).length && e(D);
	});
	var ee = R(E, 2), te = (e) => {
		var t = iy(), n = I(t), r = L(n, !0), i = R(n, 2);
		K(i, 20, () => B(h), (e) => e, (e, t) => {
			var n = ay(), r = F(n), i = L(r, !0), a = L(R(r), !0);
			j(n), z((e, r, o, s) => {
				q(n, 1, `bubble ${e ?? ""}`, "svelte-apsy5f"), Y(n, "aria-label", r), Y(n, "title", o), W(i, s), W(a, t);
			}, [
				() => u(t),
				() => v(t),
				() => v(t),
				() => gv(t)
			]), V("click", n, () => d(t)), U(e, n);
		}), j(i), z((e) => W(r, e), [() => X("cc_chosen")]), U(e, t);
	};
	G(ee, (e) => {
		B(h).length && e(te);
	});
	var ne = R(ee, 2), re = F(ne), ie = L(re, !0), ae = R(re, 2), oe = L(ae, !0), se = R(ae, 2), ce = L(se, !0), O = R(se, 2), le = L(O, !0);
	j(ne);
	var ue = R(ne, 2), k = L(ue, !0), de = R(ue, 2), A = F(de), fe = L(A, !0), pe = R(A, 2), me = (e) => {
		var t = oy();
		J(t), z((e, n) => {
			Y(t, "placeholder", e), Y(t, "aria-label", n);
		}, [() => X("cc_search"), () => X("cc_search")]), uh(t, () => B(c), (e) => P(c, e)), U(e, t);
	};
	G(pe, (e) => {
		B(l) && e(me);
	}), j(de);
	var he = R(de, 2), ge = (e) => {
		var t = sy();
		K(t, 20, () => B(_), (e) => e, (e, t) => {
			var n = ay(), r = F(n), i = L(r, !0), a = L(R(r), !0);
			j(n), z((e, r, o, s) => {
				q(n, 1, `bubble ${e ?? ""}`, "svelte-apsy5f"), Y(n, "aria-label", r), Y(n, "title", o), W(i, s), W(a, t);
			}, [
				() => u(t),
				() => v(t),
				() => v(t),
				() => gv(t)
			]), V("click", n, () => d(t)), U(e, n);
		}), j(t), U(e, t);
	};
	G(he, (e) => {
		B(l) && e(ge);
	}), j(y), z((e, t, i, a, o, s, c, u, d, f, p) => {
		W(x, e), W(C, `${t ?? ""} `), W(w, `${i ?? ""} `), W(T, a), Y(ne, "aria-label", o), W(ie, s), W(oe, c), W(ce, u), O.disabled = !n().length && !r().length, W(le, d), W(k, f), Y(A, "aria-expanded", B(l)), W(fe, p);
	}, [
		() => X("cc_how"),
		() => X("cc_state_off"),
		() => X("cc_state_check"),
		() => X("cc_state_block"),
		() => X("cc_set_all"),
		() => X("cc_set_all"),
		() => X("cc_all_check"),
		() => X("cc_all_block"),
		() => X("cc_all_clear"),
		() => B(o).length ? X("cc_set_all_home", { list: B(o).join(", ") }) : X("cc_set_all_note"),
		() => B(l) ? X("cc_hide_all") : X("cc_show_all")
	]), V("click", ae, () => f("check")), V("click", se, () => f("block")), V("click", O, () => f("")), V("click", A, () => P(l, !B(l))), U(e, y), _t();
}
of(["click"]);
// src/lib/RegionPicker.svelte
var uy = /* @__PURE__ */ H("<button type=\"button\"><span class=\"flag svelte-x2sdz9\" aria-hidden=\"true\"> </span><span class=\"code svelte-x2sdz9\"> </span><span class=\"n svelte-x2sdz9\"> </span></button>"), dy = /* @__PURE__ */ H("<h3 class=\"svelte-x2sdz9\"> </h3> <div class=\"bubbles svelte-x2sdz9\"></div>", 1), fy = /* @__PURE__ */ H("<button type=\"button\"><span class=\"flag svelte-x2sdz9\" aria-hidden=\"true\"> </span><span class=\"code svelte-x2sdz9\"> </span></button>"), py = /* @__PURE__ */ H("<option> </option>"), my = /* @__PURE__ */ H("<p class=\"how svelte-x2sdz9\"> </p>"), hy = /* @__PURE__ */ H("<div class=\"picker svelte-x2sdz9\"><p class=\"how svelte-x2sdz9\"> </p> <div class=\"legend svelte-x2sdz9\"><span class=\"bubble check svelte-x2sdz9\"> </span> <span class=\"bubble block svelte-x2sdz9\"> </span> <span class=\"bubble allow svelte-x2sdz9\"> </span></div> <!> <!> <div class=\"addrow svelte-x2sdz9\"><input class=\"ks-input cc svelte-x2sdz9\" type=\"text\" maxlength=\"2\" placeholder=\"US\"/> <select class=\"ks-input svelte-x2sdz9\"><option> </option><!></select> <button type=\"button\" class=\"ks-btn small\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button></div> <!></div>");
function gy(e, t) {
	gt(t, !0);
	let n = ig(t, "block", 31, () => oa([])), r = ig(t, "check", 31, () => oa([])), i = ig(t, "allow", 31, () => oa([])), a = ig(t, "traffic", 19, () => []), o = (e, t) => e.toLowerCase() === t.toLowerCase(), s = (e, t) => e.some((e) => o(e, t)), c = (e) => s(n(), e) ? "block" : s(r(), e) ? "check" : s(i(), e) ? "allow" : "";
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
	}, p = (e) => X(e === "block" ? "rg_state_block" : e === "check" ? "rg_state_check" : e === "allow" ? "rg_state_allow" : "cc_state_off"), m = (e) => {
		let [t, n] = f(e);
		return `${n}, ${ey(t)}: ${p(c(e))}`;
	}, h = /* @__PURE__ */ M(() => a().slice(0, 40)), g = /* @__PURE__ */ M(() => new Set(B(h).map((e) => e.region.toLowerCase()))), _ = /* @__PURE__ */ M(() => [
		...n(),
		...r(),
		...i()
	].filter((e) => !B(g).has(e.toLowerCase()))), v = /* @__PURE__ */ N(""), y = /* @__PURE__ */ N(oa([])), b = /* @__PURE__ */ N(""), x = /* @__PURE__ */ N("");
	function S(e) {
		let t = B(v).trim().toUpperCase();
		B(b) && /^[A-Z]{2}$/.test(t) && (l(`${t}:${B(b)}`, e), P(b, ""));
	}
	var C = hy(), w = F(C), T = L(w, !0), E = R(w, 2), D = F(E), ee = L(D, !0), te = R(D, 2), ne = L(te, !0), re = L(R(te, 2), !0);
	j(E);
	var ie = R(E, 2), ae = (e) => {
		var t = dy(), n = I(t), r = L(n, !0), i = R(n, 2);
		K(i, 21, () => B(h), (e) => e.region, (e, t) => {
			let n = /* @__PURE__ */ M(() => {
				let [e, n] = f(B(t).region);
				return {
					c: e,
					name: n
				};
			});
			var r = uy(), i = F(r), a = L(i, !0), o = R(i), s = L(o, !0), l = L(R(o), !0);
			j(r), z((e, t, i, o, c) => {
				q(r, 1, `bubble ${e ?? ""}`, "svelte-x2sdz9"), Y(r, "aria-label", t), Y(r, "title", i), W(a, o), W(s, B(n).name), W(l, c);
			}, [
				() => c(B(t).region),
				() => m(B(t).region) + ". " + X("cc_requests", { n: i_(B(t).requests) }),
				() => m(B(t).region) + "\n" + X("cc_requests", { n: i_(B(t).requests) }),
				() => gv(B(n).c),
				() => i_(B(t).requests)
			]), V("click", r, () => d(B(t).region)), U(e, r);
		}), j(i), z((e) => W(r, e), [() => X("rg_seen")]), U(e, t);
	};
	G(ie, (e) => {
		B(h).length && e(ae);
	});
	var oe = R(ie, 2), se = (e) => {
		var t = dy(), n = I(t), r = L(n, !0), i = R(n, 2);
		K(i, 20, () => B(_), (e) => e, (e, t) => {
			let n = /* @__PURE__ */ M(() => {
				let [e, n] = f(t);
				return {
					c: e,
					name: n
				};
			});
			var r = fy(), i = F(r), a = L(i, !0), o = L(R(i), !0);
			j(r), z((e, t, i, s) => {
				q(r, 1, `bubble ${e ?? ""}`, "svelte-x2sdz9"), Y(r, "aria-label", t), Y(r, "title", i), W(a, s), W(o, B(n).name);
			}, [
				() => c(t),
				() => m(t),
				() => m(t),
				() => gv(B(n).c)
			]), V("click", r, () => d(t)), U(e, r);
		}), j(i), z((e) => W(r, e), [() => X("cc_chosen")]), U(e, t);
	};
	G(oe, (e) => {
		B(_).length && e(se);
	});
	var ce = R(oe, 2), O = F(ce);
	J(O);
	var le = R(O, 2), ue = F(le), k = L(ue, !0);
	ue.value = ue.__value = "", K(R(ue), 16, () => B(y), (e) => e, (e, t) => {
		var n = py(), r = L(n, !0), i = {};
		z(() => {
			W(r, t), i !== (i = t) && (n.value = (n.__value = i) ?? "");
		}), U(e, n);
	}), j(le), gm(le);
	var de = R(le, 2), A = L(de, !0), fe = R(de, 2), pe = L(fe, !0), me = R(fe, 2), he = L(me, !0);
	j(ce);
	var ge = R(ce, 2), _e = (e) => {
		var t = my(), n = L(t, !0);
		z(() => W(n, B(x))), U(e, t);
	};
	G(ge, (e) => {
		B(x) && e(_e);
	}), j(C), z((e, t, n, r, i, a, o, s, c, l) => {
		W(T, e), W(ee, t), W(ne, n), W(re, r), Y(O, "aria-label", i), le.disabled = !B(y).length, Y(le, "aria-label", a), W(k, o), de.disabled = !B(b), W(A, s), fe.disabled = !B(b), W(pe, c), me.disabled = !B(b), W(he, l);
	}, [
		() => X("rg_how"),
		() => X("rg_state_check"),
		() => X("rg_state_block"),
		() => X("rg_state_allow"),
		() => X("rg_country"),
		() => X("rg_region"),
		() => B(y).length ? X("rg_choose") : X("rg_type_country"),
		() => X("rg_state_check"),
		() => X("rg_state_block"),
		() => X("rg_state_allow")
	]), V("change", O, async function() {
		let e = B(v).trim().toUpperCase();
		if (P(y, [], !0), P(b, ""), P(x, ""), /^[A-Z]{2}$/.test(e)) try {
			let t = await mg("/regions?cc=" + e);
			P(y, t.regions ?? [], !0), B(y).length || P(x, X("rg_no_names"), !0);
		} catch (e) {
			P(x, e.message, !0);
		}
	}), uh(O, () => B(v), (e) => P(v, e)), _m(le, () => B(b), (e) => P(b, e)), V("click", de, () => S("check")), V("click", fe, () => S("block")), V("click", me, () => S("allow")), U(e, C), _t();
}
of(["click", "change"]);
// src/lib/Apps.svelte
var _y = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn small\"> </button>"), e2 = /* @__PURE__ */ H("<a target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), t2 = /* @__PURE__ */ H("<p> </p>"), n2 = /* @__PURE__ */ H("<p class=\"ks-note warn\"> </p>"), r2 = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn small ks-mono\"> </button>"), i2 = /* @__PURE__ */ H("<p class=\"ks-sub\"> </p>"), a2 = /* @__PURE__ */ H("<div class=\"own svelte-ul6v9f\"><!> <!> <p><button type=\"button\" class=\"ks-btn small\"> </button> <!></p> <!></div>"), o2 = /* @__PURE__ */ H("<div class=\"svc svelte-ul6v9f\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span class=\"name svelte-ul6v9f\"> </span></label> <span class=\"meta svelte-ul6v9f\"><!></span> <span class=\"acts svelte-ul6v9f\"><!> <!></span></div> <!> <!>", 1), s2 = /* @__PURE__ */ H("<p class=\"ks-note error\"> </p>"), c2 = /* @__PURE__ */ H("<div class=\"own svelte-ul6v9f\"><div class=\"ownhead svelte-ul6v9f\"><input class=\"ks-input svelte-ul6v9f\" type=\"text\" maxlength=\"60\"/> <label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <button type=\"button\" class=\"ks-btn small danger\"> </button></div> <!> <p class=\"ks-sub\"> </p></div>"), l2 = /* @__PURE__ */ H("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2><span class=\"ks-sub\"> </span></div> <h3 class=\"svelte-ul6v9f\"> </h3> <!> <!> <p class=\"ks-sub nightly svelte-ul6v9f\"> </p> <h3 class=\"svelte-ul6v9f\"> </h3> <!> <p class=\"ks-sub nightly svelte-ul6v9f\"> </p> <h3 class=\"svelte-ul6v9f\"> <!></h3> <!> <p><button type=\"button\" class=\"ks-btn\"> </button></p></div>");
function u2(e, t) {
	gt(t, !0);
	let n = (e, t = d) => {
		let n = /* @__PURE__ */ M(() => u(t().id));
		var r = o2(), i = I(r), a = F(i), c = F(a);
		J(c);
		var l = L(R(c, 4), !0);
		j(a);
		var f = R(a, 2), h = F(f), b = (e) => {
			var n = _f();
			z((e) => W(n, e), [() => X("apps_self", { name: t().name })]), U(e, n);
		}, x = (e) => {
			var t = _f();
			z((e) => W(t, e), [() => X("apps_downloading")]), U(e, t);
		}, S = (e) => {
			var t = _f();
			z((e) => W(t, e), [() => B(n).updated ? X("apps_count_updated", {
				count: B(n).cidrs.length,
				date: B(n).updated
			}) : X("apps_count_builtin", { count: B(n).cidrs.length })]), U(e, t);
		}, C = (e) => {
			var n = _f();
			z((e) => W(n, e), [() => X("apps_has_builtin", { count: t().addresses.length })]), U(e, n);
		}, w = (e) => {
			var t = _f();
			z((e) => W(t, e), [() => X("apps_needs_download")]), U(e, t);
		};
		G(h, (e) => {
			t().kind === "own" ? e(b) : B(o) === t().id ? e(x, 1) : B(n)?.cidrs?.length ? e(S, 2) : t().addresses?.length ? e(C, 3) : e(w, -1);
		}), j(f);
		var T = R(f, 2), E = F(T), D = (e) => {
			var n = _y(), r = L(n, !0);
			z((e) => {
				n.disabled = B(o) === t().id, W(r, e);
			}, [() => X("apps_update")]), V("click", n, () => g(t())), U(e, n);
		};
		G(E, (e) => {
			B(n) && t().kind === "monitor" && e(D);
		});
		var ee = R(E, 2), te = (e) => {
			var n = e2(), r = L(n, !0);
			z((e) => {
				Y(n, "href", t().about), W(r, e);
			}, [() => X("apps_source")]), U(e, n);
		};
		G(ee, (e) => {
			t().kind !== "own" && e(te);
		}), j(T), j(i);
		var ne = R(i, 2), re = (e) => {
			var n = t2(), r = L(n, !0);
			z(() => {
				q(n, 1, `ks-note ${B(s)[t().id].error ? "error" : "good"}`), W(r, B(s)[t().id].text);
			}), U(e, n);
		};
		G(ne, (e) => {
			B(s)[t().id] && e(re);
		});
		var ie = R(ne, 2), ae = (e) => {
			var r = a2(), i = F(r), a = () => B(n).cidrs, s = (e) => p(t(), { cidrs: e });
			{
				let e = /* @__PURE__ */ M(() => X("apps_addresses", { name: t().name }));
				pv(i, {
					get value() {
						return a();
					},
					set value(e) {
						s(e);
					},
					rows: 2,
					placeholder: "192.0.2.10",
					get label() {
						return B(e);
					}
				});
			}
			var c = R(i, 2), l = (e) => {
				var n = n2(), r = L(n, !0);
				z((e) => W(r, e), [() => X("apps_self_empty", { name: t().name })]), U(e, n);
			};
			G(c, (e) => {
				B(n).cidrs.length || e(l);
			});
			var u = R(c, 2), d = F(u), f = L(d, !0);
			K(R(d, 2), 16, () => (B(_)[t().id] ?? []).filter((e) => !B(n).cidrs.includes(e)), (e) => e, (e, n) => {
				var r = r2(), i = L(r);
				z(() => W(i, `+ ${n ?? ""}`)), V("click", r, () => y(t(), n)), U(e, r);
			}), j(u);
			var m = R(u, 2), h = (e) => {
				var n = i2(), r = L(n, !0);
				z((e) => W(r, e), [() => B(_)[t().id].length ? X("apps_self_found") : X("apps_self_none", { name: t().name })]), U(e, n);
			};
			G(m, (e) => {
				B(_)[t().id] && e(h);
			}), j(r), z((e) => {
				Y(r, "data-id", t().id), d.disabled = B(o) === t().id, W(f, e);
			}, [() => X("apps_self_find")]), V("click", d, () => v(t())), U(e, r);
		};
		G(ie, (e) => {
			t().kind === "own" && B(n)?.enabled && e(ae);
		}), z(() => {
			oh(c, !!B(n)?.enabled), c.disabled = B(o) === t().id, W(l, t().name);
		}), V("change", c, (e) => m(t(), e.currentTarget)), U(e, r);
	}, r = ig(t, "draft", 15), i = /* @__PURE__ */ N(oa([])), a = /* @__PURE__ */ N(""), o = /* @__PURE__ */ N(""), s = /* @__PURE__ */ N(oa({})), c = /* @__PURE__ */ M(() => r().policy.apps ?? []), l = /* @__PURE__ */ M(() => B(c).filter((e) => !e.preset)), u = (e) => B(c).find((t) => t.preset === e);
	ls(() => {
		mg("/apps/services").then((e) => P(i, e.services ?? [], !0)).catch((e) => P(a, e.message, !0));
	});
	async function f(e) {
		P(o, e.id, !0), P(s, {
			...B(s),
			[e.id]: null
		}, !0);
		try {
			return await hg("/apps/fetch", { id: e.id });
		} catch (t) {
			return P(s, {
				...B(s),
				[e.id]: {
					text: t.message,
					error: !0
				}
			}, !0), null;
		} finally {
			P(o, "");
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
		}), P(s, {
			...B(s),
			[e.id]: { text: X("apps_downloaded", { count: r.addresses.length }) }
		}, !0));
	}
	async function g(e) {
		let t = await f(e);
		t && (p(e, {
			cidrs: t.addresses,
			updated: t.updated
		}), P(s, {
			...B(s),
			[e.id]: { text: X("apps_downloaded", { count: t.addresses.length }) }
		}, !0));
	}
	let _ = /* @__PURE__ */ N(oa({}));
	async function v(e) {
		P(o, e.id, !0), P(s, {
			...B(s),
			[e.id]: null
		}, !0);
		try {
			let t = ((await mg("/logs?limit=200&text=" + encodeURIComponent(e.agent + "/"))).result?.events ?? []).filter((t) => (t.user_agent ?? "").startsWith(e.agent + "/")).map((e) => e.ip);
			P(_, {
				...B(_),
				[e.id]: [...new Set(t)].slice(0, 10)
			}, !0);
		} catch (t) {
			P(s, {
				...B(s),
				[e.id]: {
					text: t.message,
					error: !0
				}
			}, !0);
		} finally {
			P(o, "");
		}
	}
	let y = (e, t) => p(e, { cidrs: [.../* @__PURE__ */ new Set([...u(e.id)?.cidrs ?? [], t])] });
	var b = l2(), x = F(b), S = F(x), C = F(S), w = R(C);
	{
		let e = /* @__PURE__ */ M(() => X("apps_help"));
		Q(w, { get text() {
			return B(e);
		} });
	}
	j(S);
	var T = L(R(S), !0);
	j(x);
	var E = R(x, 2), D = L(E, !0), ee = R(E, 2), te = (e) => {
		var t = s2(), n = L(t, !0);
		z(() => W(n, B(a))), U(e, t);
	};
	G(ee, (e) => {
		B(a) && e(te);
	});
	var ne = R(ee, 2);
	K(ne, 17, () => B(i).filter((e) => e.kind !== "harvester"), (e) => e.id, (e, t) => {
		n(e, () => B(t));
	});
	var re = R(ne, 2), ie = L(re, !0), ae = R(re, 2), oe = L(ae, !0), se = R(ae, 2);
	K(se, 17, () => B(i).filter((e) => e.kind === "harvester"), (e) => e.id, (e, t) => {
		n(e, () => B(t));
	});
	var ce = R(se, 2), O = L(ce, !0), le = R(ce, 2), ue = F(le), k = R(ue);
	{
		let e = /* @__PURE__ */ M(() => X("apps_own_help"));
		Q(k, { get text() {
			return B(e);
		} });
	}
	j(le);
	var de = R(le, 2);
	K(de, 18, () => B(l), (e) => e, (e, t, n) => {
		var i = c2(), a = F(i), o = F(a);
		J(o);
		var s = R(o, 2), c = F(s);
		J(c);
		var l = L(R(c, 4), !0);
		j(s);
		var u = R(s, 2), d = L(u, !0);
		j(a);
		var f = R(a, 2);
		{
			let e = /* @__PURE__ */ M(() => X("apps_addresses", { name: t.name || "#" + (B(n) + 1) }));
			pv(f, {
				placeholder: "192.0.2.10",
				get label() {
					return B(e);
				},
				get value() {
					return t.cidrs;
				},
				set value(e) {
					t.cidrs = e;
				}
			});
		}
		var p = L(R(f, 2), !0);
		j(i), z((e, t, n, r, i) => {
			Y(o, "placeholder", e), Y(o, "aria-label", t), W(l, n), W(d, r), W(p, i);
		}, [
			() => X("apps_name_ph"),
			() => X("apps_name"),
			() => X("apps_on"),
			() => X("apps_remove"),
			() => X("one_per_line")
		]), uh(o, () => t.name, (e) => t.name = e), ph(c, () => t.enabled, (e) => t.enabled = e), V("click", u, () => function(e) {
			r(r().policy.apps = (r().policy.apps ?? []).filter((t) => t !== e), !0);
		}(t)), U(e, i);
	});
	var A = R(de, 2), fe = F(A), pe = L(fe, !0);
	j(A), j(b), z((e, t, n, r, i, a, o, s) => {
		W(C, `${e ?? ""} `), W(T, t), W(D, n), W(ie, r), W(oe, i), W(O, a), W(ue, `${o ?? ""} `), W(pe, s);
	}, [
		() => X("apps_title"),
		() => X("apps_sub"),
		() => X("apps_services"),
		() => X("apps_nightly"),
		() => X("apps_harvesters"),
		() => X("apps_harvesters_note"),
		() => X("apps_own"),
		() => X("apps_add")
	]), V("click", fe, function() {
		r(r().policy.apps = [...r().policy.apps ?? [], {
			name: "",
			preset: "",
			enabled: !0,
			cidrs: [],
			updated: ""
		}], !0);
	}), U(e, b), _t();
}
of(["change", "click"]);
// src/lib/KohaCheck.svelte
var d2 = /* @__PURE__ */ H("<p class=\"act svelte-35yq2i\"><button type=\"button\" class=\"ks-btn small\"> </button> <span class=\"ks-sub svelte-35yq2i\"> </span></p>"), f2 = /* @__PURE__ */ H("<p class=\"ks-sub svelte-35yq2i\"> </p>"), p2 = /* @__PURE__ */ H(" <a target=\"_blank\" rel=\"noopener noreferrer\"> </a>", 1), m2 = /* @__PURE__ */ H("<p class=\"ks-sub svelte-35yq2i\"> <!></p>"), h2 = /* @__PURE__ */ H("<div class=\"item svelte-35yq2i\"><h3 class=\"svelte-35yq2i\"><span> </span> </h3> <p class=\"svelte-35yq2i\"> </p> <!> <!> <!></div>"), g2 = /* @__PURE__ */ H("<div class=\"ks-card kc\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!></div>");
function _2(e, t) {
	gt(t, !0);
	let n = ig(t, "draft", 15), r = /* @__PURE__ */ N(oa([]));
	ls(() => {
		mg("/koha-check").then((e) => P(r, (e.items ?? []).filter((e) => o[e.id]), !0)).catch(() => P(r, [], !0));
	});
	let i = (e) => "/cgi-bin/koha/admin/preferences.pl?op=search&searchfield=" + encodeURIComponent(e), a = {
		ilsdi: X("kc_app_ilsdi"),
		selfcheck: X("kc_app_selfcheck")
	}, o = {
		relay: ["kc_relay", (e) => X("kc_relay_text", { relays: (e.relays ?? []).join(", ") })],
		ilsdi: ["kc_ilsdi", () => X("kc_ilsdi_text")],
		ilsdi_open: ["kc_ilsdi_open", () => X("kc_ilsdi_open_text")],
		selfcheck: ["kc_selfcheck", () => X("kc_selfcheck_text")],
		oai: ["kc_oai", () => X("kc_oai_text")],
		reports: ["kc_reports", () => X("kc_reports_text")],
		rest: ["kc_rest", () => X("kc_rest_text")],
		rss: ["kc_rss", () => X("kc_rss_text")]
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
	var l = ep(), u = I(l), d = (e) => {
		var t = g2(), n = F(t), a = F(n), l = L(a, !0), u = L(R(a), !0);
		j(n), K(R(n, 2), 17, () => B(r), (e) => e.id, (e, t) => {
			let n = /* @__PURE__ */ M(() => s(B(t))), r = /* @__PURE__ */ M(() => B(t).id === "ilsdi" && B(t).addresses.length > 0 && !B(n).length && !B(t).other.length);
			var a = h2(), l = F(a), u = F(l), d = L(u, !0), f = R(u);
			j(l);
			var p = R(l, 2), m = L(p, !0), h = R(p, 2), g = (e) => {
				var r = ep(), i = I(r), a = (e) => {
					var r = d2(), i = F(r), a = L(i, !0), o = L(R(i, 2), !0);
					j(r), z((e, t) => {
						W(a, e), W(o, t);
					}, [() => X("kc_trust", { count: B(n).length }), () => B(n).join(", ")]), V("click", i, () => c(B(t))), U(e, r);
				}, o = (e) => {
					var t = f2(), n = L(t, !0);
					z((e) => W(n, e), [() => X("kc_trusted")]), U(e, t);
				};
				G(i, (e) => {
					B(n).length ? e(a) : e(o, -1);
				}), U(e, r);
			};
			G(h, (e) => {
				B(t).addresses.length && e(g);
			});
			var _ = R(h, 2), v = (e) => {
				var n = f2(), r = L(n, !0);
				z((e) => W(r, e), [() => X("kc_other", { list: B(t).other.join(", ") })]), U(e, n);
			};
			G(_, (e) => {
				B(t).other.length && e(v);
			});
			var y = R(_, 2), b = (e) => {
				var n = m2(), r = F(n);
				K(R(r), 18, () => B(t).prefs, (e) => e, (e, t, n) => {
					me();
					var r = p2(), a = I(r, !0), o = R(a), s = L(o, !0);
					z((e) => {
						W(a, B(n) ? ", " : ""), Y(o, "href", e), W(s, t);
					}, [() => i(t)]), U(e, r);
				}), j(n), z((e) => W(r, `${e ?? ""} `), [() => X("kc_prefs")]), U(e, n);
			};
			G(y, (e) => {
				B(t).prefs.length && e(b);
			}), j(a), z((e, n, i) => {
				Y(a, "data-id", B(t).id), q(u, 1, `ks-badge ${B(r) ? "ok" : B(t).level === "todo" ? "check" : "idle"}`), W(d, e), W(f, ` ${n ?? ""}`), W(m, i);
			}, [
				() => B(r) ? X("kc_done") : B(t).level === "todo" ? X("kc_todo") : X("kc_info"),
				() => X(o[B(t).id][0], { count: B(t).count ?? 0 }),
				() => o[B(t).id][1](B(t))
			]), U(e, a);
		}), j(t), z((e, t) => {
			W(l, e), W(u, t);
		}, [() => X("kc_title"), () => X("kc_sub")]), U(e, t);
	};
	G(u, (e) => {
		B(r).length && e(d);
	}), U(e, l), _t();
}
of(["click"]);
// src/lib/AiKey.svelte
var e4 = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn danger\"> </button>"), t4 = /* @__PURE__ */ H("<p style=\"margin-top:8px\" role=\"status\"> </p>"), n4 = /* @__PURE__ */ H("<form class=\"ks-inline\"><input class=\"ks-input\" type=\"password\" autocomplete=\"new-password\" spellcheck=\"false\"/> <button type=\"submit\" class=\"ks-btn primary\"> </button> <!></form> <!> <p class=\"sent svelte-qou3t8\"> </p>", 1), r4 = /* @__PURE__ */ H("<div class=\"ks-card aikey\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!></div>");
function i4(e, t) {
	gt(t, !0);
	let n = /* @__PURE__ */ N(!1), r = /* @__PURE__ */ N(""), i = /* @__PURE__ */ N(!1), a = /* @__PURE__ */ N(""), o = /* @__PURE__ */ N(!1);
	mg("/ai").then((e) => P(n, !!e.key_set)).catch(() => {});
	async function s(e) {
		P(i, !0), P(a, ""), P(o, !1);
		try {
			P(n, !!(await hg("/ai/key", { key: e })).key_set), P(r, ""), P(a, B(n) ? X("ai_key_saved") : X("ai_key_removed"), !0);
		} catch (e) {
			P(a, e.message, !0), P(o, !0);
		} finally {
			P(i, !1);
		}
	}
	var c = r4(), l = F(c), u = F(l), d = L(u, !0), f = L(R(u), !0);
	j(l);
	var p = R(l, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_ai_key")), t = /* @__PURE__ */ M(() => X("f_ai_key_help"));
		$(p, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var c = n4(), l = I(c), u = F(l);
				J(u);
				var d = R(u, 2), f = L(d, !0), p = R(d, 2), m = (e) => {
					var t = e4(), n = L(t, !0);
					z((e) => {
						t.disabled = B(i), W(n, e);
					}, [() => X("ai_key_remove")]), V("click", t, () => s("")), U(e, t);
				};
				G(p, (e) => {
					B(n) && e(m);
				}), j(l);
				var h = R(l, 2), g = (e) => {
					var t = t4(), n = L(t, !0);
					z(() => {
						q(t, 1, `ks-note ${B(o) ? "error" : "good"}`), W(n, B(a));
					}), U(e, t);
				};
				G(h, (e) => {
					B(a) && e(g);
				});
				var _ = L(R(h, 2), !0);
				z((e, t, r, i) => {
					Y(u, "aria-label", e), Y(u, "placeholder", B(n) ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" : "sk-\u2026"), d.disabled = t, W(f, r), W(_, i);
				}, [
					() => X("f_ai_key"),
					() => B(i) || !B(r).trim(),
					() => B(i) ? X("saving") : X("ai_key_save"),
					() => X("ai_sent")
				]), af("submit", l, (e) => {
					e.preventDefault(), B(r).trim() && s(B(r).trim());
				}), uh(u, () => B(r), (e) => P(r, e)), U(e, c);
			},
			$$slots: { default: !0 }
		});
	}
	j(c), z((e, t) => {
		W(d, e), W(f, t);
	}, [() => X("ai_title"), () => X("ai_sub")]), U(e, c), _t();
}
of(["click"]);
// src/lib/profiles.js
var a4 = 86400, o4 = (e, t, n, r, i, a, o, s, c, l, u) => ({
	challenge: e,
	deny: t,
	difficulty: n,
	attack: r,
	ttl: i * a4,
	budget: a,
	search: o,
	catalog: s,
	everything: c,
	notFound: l,
	spike: u
}), s4 = [
	o4(20, 50, 14, 18, 14, 1e3, 40, 180, 600, 6, 60),
	o4(15, 40, 16, 19, 10, 500, 30, 120, 400, 4, 40),
	o4(10, 30, 16, 19, 7, 300, 20, 90, 300, 3, 25),
	o4(10, 25, 18, 20, 3, 150, 12, 60, 200, 2, 15),
	o4(5, 20, 18, 21, 1, 60, 8, 40, 150, 2, 10)
], c4 = (e, t) => e.rate_limits?.find((e) => e.name === t), l4 = (e) => e ? Math.round(e.requests / e.per_secs * 60) : null;
function u4(e, t) {
	if (!e) return;
	let n = e.burst && e.requests ? e.burst / e.requests : .5;
	e.requests = t, e.per_secs = 60, e.burst = Math.max(1, Math.round(t * n));
}
function d4(e) {
	return {
		challenge: e.policy?.challenge_threshold,
		deny: e.policy?.deny_threshold,
		difficulty: e.challenge?.difficulty,
		attack: e.challenge?.attack_difficulty,
		ttl: e.challenge?.cookie_ttl_secs,
		budget: e.challenge?.pass_budget ?? 300,
		search: l4(c4(e, "search")),
		catalog: l4(c4(e, "catalog")),
		everything: l4(c4(e, "everything")),
		notFound: e.policy?.not_found_block?.after,
		spike: e.adaptive?.hot_rps_threshold
	};
}
var f4 = (e) => e?.policy?.strictness >= 1 && e.policy.strictness <= 5 ? e.policy.strictness : 3, p4 = (e, t) => m4(e) === t;
function m4(e) {
	if (!e) return 0;
	let t = d4(e);
	return s4.findIndex((e) => Object.keys(e).every((n) => t[n] == null || t[n] === e[n])) + 1;
}
function h4(e, t) {
	let n = s4[t - 1];
	e.policy.strictness = t, e.policy.challenge_threshold = n.challenge, e.policy.deny_threshold = n.deny, e.challenge.difficulty = n.difficulty, e.challenge.attack_difficulty = n.attack, e.challenge.cookie_ttl_secs = n.ttl, e.challenge.pass_budget = n.budget, u4(c4(e, "search"), n.search), u4(c4(e, "catalog"), n.catalog), u4(c4(e, "everything"), n.everything), e.policy.not_found_block.after = n.notFound, e.adaptive.hot_rps_threshold = n.spike;
}
// src/Settings.svelte
var g4 = /* @__PURE__ */ H("<label><input type=\"radio\" name=\"ks-mode\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), _4 = /* @__PURE__ */ H("<p class=\"ks-note warn\" style=\"margin:12px 0 0\"><strong> </strong> </p>"), e3 = /* @__PURE__ */ H("<label><input type=\"radio\" name=\"ks-profile\" class=\"svelte-1v8xn86\"/> <span class=\"num svelte-1v8xn86\"> </span> <span class=\"t svelte-1v8xn86\"> </span></label>"), t3 = /* @__PURE__ */ H("<input class=\"ks-input\" type=\"text\" maxlength=\"80\"/>"), n3 = /* @__PURE__ */ H("<input class=\"ks-input\" type=\"text\"/>"), r3 = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"0.1\" max=\"365\" step=\"0.5\"/> <span> </span></div>"), i3 = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"0\" max=\"100000\" step=\"10\"/> <span> </span></div>"), a3 = /* @__PURE__ */ H("<div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label></div>"), o3 = /* @__PURE__ */ H("<div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div>"), s3 = /* @__PURE__ */ H("<label><input type=\"radio\" name=\"ks-injection\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), c3 = /* @__PURE__ */ H("<label><input type=\"radio\" name=\"ks-probes\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), l3 = /* @__PURE__ */ H("<p class=\"ks-note warn\" style=\"margin:12px 0 0\"> </p>"), u3 = /* @__PURE__ */ H("<!> <p class=\"ks-note\" style=\"margin:12px 0 0\"> </p>", 1), d3 = /* @__PURE__ */ H("<label><input type=\"radio\" name=\"ks-knownbad\" class=\"svelte-1v8xn86\"/> <span class=\"t svelte-1v8xn86\"> </span> <span class=\"d svelte-1v8xn86\"> </span></label>"), f3 = /* @__PURE__ */ H("<p> </p>"), p3 = /* @__PURE__ */ H("<p> <button type=\"button\" class=\"ks-btn small\"> </button> <a href=\"https://www.spamhaus.org/drop/\" target=\"_blank\" rel=\"noopener noreferrer\">The Spamhaus Project</a></p> <!> <p class=\"ks-note\" style=\"margin:12px 0 0\"> </p>", 1), m3 = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span> </span></div>"), h3 = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"3\"/><span> </span></div>"), g3 = /* @__PURE__ */ H("<!> <div class=\"switchrow svelte-1v8xn86\" style=\"margin-top:8px\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <p> <button type=\"button\" class=\"ks-btn small\"> </button></p> <!>", 1), _3 = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn small\"> </button>"), e6 = /* @__PURE__ */ H("<input class=\"ks-input\" type=\"text\" placeholder=\"16509 8075\"/>"), t6 = /* @__PURE__ */ H("<input class=\"ks-input\" type=\"text\" placeholder=\"AS64500\"/>"), n6 = /* @__PURE__ */ H("<p> <!></p> <!> <!> <!>", 1), r6 = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"1000\"/><span> </span></div>"), i6 = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"1440\"/><span> </span></div>"), a6 = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"720\"/><span> </span></div>"), o6 = /* @__PURE__ */ H("<p class=\"ks-note error\"> </p>"), s6 = /* @__PURE__ */ H("<p class=\"dbline svelte-1v8xn86\"><!> <button type=\"button\" class=\"ks-btn small\"> </button> <a href=\"https://db-ip.com\" target=\"_blank\" rel=\"noopener\">IP Geolocation by DB-IP</a></p> <!> <!>", 1), c6 = /* @__PURE__ */ H("<p> </p> <div class=\"switchrow dbswitch svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!>", 1), l6 = /* @__PURE__ */ H("<p class=\"ks-note warn\"> </p>"), u6 = /* @__PURE__ */ H("<p class=\"ks-note warn\"> <button type=\"button\" class=\"ks-btn small\"> </button></p>"), d6 = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"50\" step=\"50\"/><span> </span></div>"), f6 = /* @__PURE__ */ H("<p class=\"src svelte-1v8xn86\"> </p>"), p6 = /* @__PURE__ */ H("<input class=\"ks-input\" type=\"text\" placeholder=\"CA GB MX\"/> <!>", 1), m6 = /* @__PURE__ */ H("<span class=\"cpill svelte-1v8xn86\"><span class=\"cflag svelte-1v8xn86\" aria-hidden=\"true\"> </span> <span class=\"n svelte-1v8xn86\"> </span> <button type=\"button\" class=\"ks-btn small\"> </button></span>"), h6 = /* @__PURE__ */ H("<p class=\"src warnline svelte-1v8xn86\"> <!></p>"), g6 = /* @__PURE__ */ H("<span class=\"cpill blocked svelte-1v8xn86\"><span class=\"cflag svelte-1v8xn86\" aria-hidden=\"true\"> </span> <span class=\"n svelte-1v8xn86\"> </span> <button type=\"button\" class=\"ks-btn small\"> </button></span>"), _6 = /* @__PURE__ */ H("<h3 class=\"autoh svelte-1v8xn86\"> </h3> <div class=\"cpills svelte-1v8xn86\"></div>", 1), eb = /* @__PURE__ */ H("<p class=\"src err svelte-1v8xn86\" role=\"alert\"> </p>"), tb = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"30\"/><span> </span></div>"), nb = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\" max=\"5000\"/><span> </span></div>"), rb = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\"/><span> </span><span class=\"ks-sub\"> </span></div>"), ib = /* @__PURE__ */ H("<!> <p class=\"dbline svelte-1v8xn86\"><button type=\"button\" class=\"ks-btn small\"> </button></p> <!>", 1), ab = /* @__PURE__ */ H("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"modes svelte-1v8xn86\" role=\"radiogroup\"></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2><span class=\"ks-sub\"> </span></div> <div class=\"profiles svelte-1v8xn86\" role=\"radiogroup\"></div> <p class=\"ptext svelte-1v8xn86\"> </p></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2><span class=\"ks-sub\"> </span></div> <div class=\"modes svelte-1v8xn86\" role=\"radiogroup\"></div> <p class=\"ks-note\" style=\"margin:12px 0 0\"> </p></div> <div class=\"ks-card probes\"><div class=\"ks-card-head\"><h2> <!></h2><span class=\"ks-sub\"> </span></div> <div class=\"modes svelte-1v8xn86\" role=\"radiogroup\"></div> <!></div> <div class=\"ks-card knownbad\"><div class=\"ks-card-head\"><h2> <!></h2><span class=\"ks-sub\"> </span></div> <div class=\"modes four svelte-1v8xn86\" role=\"radiogroup\"></div> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <div class=\"switchrow cloudswitch svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!></div> <!> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"switchrow apiswitch svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <div class=\"ks-note warn\"><b> </b> <ul><li> </li> <li> </li> <li> </li></ul></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!> <!> <!> <div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <div class=\"autoc svelte-1v8xn86\"><h3 class=\"autoh svelte-1v8xn86\"> <!></h3> <!> <!> <!></div> <div class=\"autoc svelte-1v8xn86\"><div class=\"switchrow cabswitch svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!> <!> <!> <!> <!></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!></div> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"switchrow svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!></div> <div class=\"ks-card alerts\"><div class=\"ks-card-head\"><h2> </h2><span class=\"ks-sub\"> </span></div> <div class=\"switchrow alertswitch svelte-1v8xn86\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span> <span> </span></label> <!></div> <!></div>", 1);
function ob(e, t) {
	gt(t, !0);
	let n = [], r = [], i = [], a = [], o = ig(t, "draft", 15), s = ig(t, "live", 3, null), c = /* @__PURE__ */ M(() => ({
		seen: s()?.country?.cloudflare_seen ?? 0,
		ranges: s()?.country?.db_ranges ?? 0,
		built: s()?.country?.db_built ?? 0,
		error: s()?.country?.db_error ?? ""
	})), l = /* @__PURE__ */ N(!1), u = /* @__PURE__ */ N(""), d = /* @__PURE__ */ N(!1), f = /* @__PURE__ */ N(""), p = /* @__PURE__ */ N(!1), m = /* @__PURE__ */ N(""), h = /* @__PURE__ */ N(!1), g = /* @__PURE__ */ N(null), _ = /* @__PURE__ */ M(() => B(g) ?? s()?.auto_trusted ?? []);
	async function v() {
		P(p, !0), P(m, ""), P(h, !1);
		try {
			let e = await hg("/relays/recheck");
			P(g, e.auto_trusted ?? [], !0), P(m, e.found ? X("relay_found", { ip: e.found }) : e.enabled === !1 ? X("relay_off") : X("relay_not_found"), !0), t.refresh?.();
		} catch (e) {
			P(m, e.message, !0), P(h, !0);
		} finally {
			P(p, !1);
		}
	}
	async function y(e = "country") {
		P(l, !0), P(u, ""), P(d, !1), P(f, e, !0);
		try {
			let e = await hg("/country-db", {});
			P(u, e.busy ? X("db_busy") : e.fresh ? X("db_fresh") : X("db_downloaded", { month: e.month ?? "" }), !0), setTimeout(() => t.refresh?.(), 35e3);
		} catch (e) {
			P(u, e.message, !0), P(d, !0);
		} finally {
			P(l, !1);
		}
	}
	let b = [
		{
			id: "monitor",
			title: X("mode_monitor"),
			text: X("mode_monitor_text")
		},
		{
			id: "enforce",
			title: X("mode_enforce"),
			text: X("mode_enforce_text")
		},
		{
			id: "off",
			title: X("mode_off"),
			text: X("mode_off_text")
		}
	], x = [
		{
			id: "watch",
			title: X("mode_monitor"),
			text: X("inj_watch_text")
		},
		{
			id: "block",
			title: X("inj_block"),
			text: X("inj_block_text")
		},
		{
			id: "off",
			title: X("mode_off"),
			text: X("inj_off_text")
		}
	], S = [
		{
			id: "off",
			title: X("mode_off"),
			text: X("pr_off_text")
		},
		{
			id: "watch",
			title: X("mode_monitor"),
			text: X("pr_watch_text")
		},
		{
			id: "block",
			title: X("inj_block"),
			text: X("pr_block_text")
		}
	], C = [
		{
			id: "off",
			title: X("mode_off"),
			text: X("kb_off_text")
		},
		{
			id: "watch",
			title: X("mode_monitor"),
			text: X("kb_watch_text")
		},
		{
			id: "check",
			title: X("kb_check"),
			text: X("kb_check_text")
		},
		{
			id: "block",
			title: X("inj_block"),
			text: X("kb_block_text")
		}
	], w = /* @__PURE__ */ M(() => s()?.known_bad ?? {}), T = /* @__PURE__ */ N(!1), E = /* @__PURE__ */ N(""), D = /* @__PURE__ */ N(!1);
	async function ee() {
		P(T, !0), P(E, ""), P(D, !1);
		try {
			let e = await hg("/known-bad");
			P(E, e.busy ? X("kb_busy") : e.fresh ? X("kb_fresh") : X("kb_downloaded", { count: i_(e.entries ?? 0) }), !0), setTimeout(() => t.refresh?.(), 35e3);
		} catch (e) {
			P(E, e.message, !0), P(D, !0);
		} finally {
			P(T, !1);
		}
	}
	let te = /* @__PURE__ */ N(!1), ne = /* @__PURE__ */ N(""), re = /* @__PURE__ */ N(!1);
	async function ie() {
		P(te, !0), P(ne, ""), P(re, !1);
		try {
			await hg("/alerts/test", { to: at(o().alerts.to) }), P(ne, X("al_tested"), !0);
		} catch (e) {
			P(ne, e.message, !0), P(re, !0);
		} finally {
			P(te, !1);
		}
	}
	let ae = [
		{
			name: "catalog-check",
			label: X("sw_catalog_check")
		},
		{
			name: "ai-crawlers",
			label: X("sw_ai")
		},
		{
			name: "verified-search-engines",
			label: X("sw_search_engines")
		},
		{
			name: "scripted-clients",
			label: X("sw_scripted")
		},
		{
			name: "no-user-agent",
			label: X("sw_no_ua")
		},
		{
			name: "browser-headers",
			label: X("sw_browser_headers")
		},
		{
			name: "login-rate",
			label: X("sw_logins")
		},
		{
			name: "facet-explosion",
			label: X("sw_facets")
		},
		{
			name: "deep-paging",
			label: X("sw_deep_paging")
		}
	], oe = (e) => "rule_" + e.name.replaceAll("-", "_"), se = (e, t) => !cg.startsWith("en") && lg(oe(e)) ? X(oe(e)) : e.description || t.label, ce = (e) => o().rules?.find((t) => t.name === e), O = (e) => o().rate_limits?.find((t) => t.name === e), le = (e) => Math.round(e.requests / e.per_secs * 60);
	function ue(e, t) {
		let n = Math.max(1, Math.round(Number(t) || 1)), r = e.burst && e.requests ? e.burst / e.requests : .5;
		e.requests = n, e.per_secs = 60, e.burst = Math.max(1, Math.round(n * r));
	}
	let k = (e) => Math.round(e.requests / e.per_secs * 300), de = /* @__PURE__ */ M(() => f4(o())), A = /* @__PURE__ */ M(() => !p4(o(), B(de))), fe = /* @__PURE__ */ M(() => s()?.geo ?? {}), pe = /* @__PURE__ */ M(() => o().policy.cloud_check), he = (e) => (e ?? []).join(" "), ge = (e) => [...new Set(e.toUpperCase().split(/[^0-9A-Z]+/).map((e) => Number(e.replace(/^AS/, ""))).filter((e) => Number.isInteger(e) && e > 0))], _e = /* @__PURE__ */ M(() => [...new Set((s()?.cloud_networks ?? []).map((e) => e.name))].join(", ")), et = /* @__PURE__ */ M(() => o().policy.country_auto_block), tt = /* @__PURE__ */ M(() => s()?.country_auto ?? []), nt = /* @__PURE__ */ M(() => s()?.country_main ?? []), rt = /* @__PURE__ */ M(() => (B(et).exempt ?? []).join(" ")), it = /* @__PURE__ */ M(() => (s()?.country_day ?? []).filter((e) => e.requests > (B(et).requests || 0) && !B(nt).includes(e.cc) && !(B(et).exempt ?? []).includes(e.cc) && !o().policy.block_countries.includes(e.cc) && !B(tt).some((t) => t.cc === e.cc))), ot = /* @__PURE__ */ N(""), st = /* @__PURE__ */ N("");
	async function ct(e) {
		P(ot, e, !0), P(st, "");
		try {
			await gg("/country-blocks?cc=" + encodeURIComponent(e)), await t.refresh?.();
		} catch (e) {
			P(st, e.message, !0);
		} finally {
			P(ot, "");
		}
	}
	let lt = [
		{
			n: 1,
			title: X("profile_1"),
			text: X("profile_1_text")
		},
		{
			n: 2,
			title: X("profile_2"),
			text: X("profile_2_text")
		},
		{
			n: 3,
			title: X("profile_3"),
			text: X("profile_3_text")
		},
		{
			n: 4,
			title: X("profile_4"),
			text: X("profile_4_text")
		},
		{
			n: 5,
			title: X("profile_5"),
			text: X("profile_5_text")
		}
	], ut = /* @__PURE__ */ M(() => Math.round(o().challenge.cookie_ttl_secs / 86400 * 10) / 10);
	var dt = ab(), ft = I(dt), pt = F(ft), mt = L(F(pt), !0);
	j(pt);
	var ht = R(pt, 2);
	K(ht, 21, () => b, (e) => e.id, (e, t) => {
		var r = g4();
		let i;
		var a = F(r);
		J(a);
		var s, c = R(a, 2), l = L(c, !0), u = L(R(c, 2), !0);
		j(r), z(() => {
			i = q(r, 1, "mode svelte-1v8xn86", null, i, { active: o().server.mode === B(t).id }), s !== (s = B(t).id) && (a.value = (a.__value = s) ?? ""), W(l, B(t).title), W(u, B(t).text);
		}), fh(n, [], a, () => (B(t).id, o().server.mode), (e) => o(o().server.mode = e, !0)), U(e, r);
	}), j(ht);
	var en = R(ht, 2), tn = (e) => {
		var t = _4(), n = F(t), r = L(n, !0), i = R(n);
		j(t), z((e, t) => {
			W(r, e), W(i, ` ${t ?? ""}`);
		}, [() => X("protect_first"), () => X("protect_first_text")]), U(e, t);
	};
	G(en, (e) => {
		s() && s().mode !== "enforce" && o().server.mode !== "off" && e(tn);
	}), j(ft);
	var nn = R(ft, 2), rn = F(nn), an = F(rn), on = F(an), sn = R(on);
	{
		let e = /* @__PURE__ */ M(() => X("profile_help"));
		Q(sn, { get text() {
			return B(e);
		} });
	}
	j(an);
	var cn = L(R(an), !0);
	j(rn);
	var ln = R(rn, 2);
	K(ln, 21, () => lt, (e) => e.n, (e, t) => {
		var n = e3();
		let r;
		var i = F(n);
		J(i);
		var a = R(i, 2), s = L(a, !0), c = L(R(a, 2), !0);
		j(n), z(() => {
			r = q(n, 1, "profile svelte-1v8xn86", null, r, { active: B(de) === B(t).n }), oh(i, B(de) === B(t).n), W(s, B(t).n), W(c, B(t).title);
		}), V("change", i, () => h4(o(), B(t).n)), U(e, n);
	}), j(ln);
	var un = L(R(ln, 2), !0);
	j(nn);
	var dn = R(nn, 2), fn = F(dn), pn = F(fn), mn = L(pn, !0), hn = L(R(pn), !0);
	j(fn);
	var gn = R(fn, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_brand")), t = /* @__PURE__ */ M(() => X("f_brand_help"));
		$(gn, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = t3();
				J(n), uh(n, () => o().challenge.brand, (e) => o(o().challenge.brand = e, !0)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var _n = R(gn, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_logo")), t = /* @__PURE__ */ M(() => X("f_logo_help"));
		$(_n, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = n3();
				J(n), z((e) => Y(n, "placeholder", e), [() => X("none")]), uh(n, () => o().challenge.logo_url, (e) => o(o().challenge.logo_url = e, !0)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var er = R(_n, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_remember")), t = /* @__PURE__ */ M(() => X("f_remember_help"));
		$(er, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = r3(), r = F(n);
				J(r);
				var i = L(R(r, 2), !0);
				j(n), z((e) => {
					ah(r, B(ut)), W(i, e);
				}, [() => X("unit_days")]), V("change", r, (e) => o(o().challenge.cookie_ttl_secs = Math.max(600, Math.round(Number(e.currentTarget.value) * 86400)), !0)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var tr = R(er, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_pass_budget")), t = /* @__PURE__ */ M(() => X("f_pass_budget_help"));
		$(tr, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = i3(), r = F(n);
				J(r);
				var i = L(R(r, 2), !0);
				j(n), z((e) => {
					ah(r, o().challenge.pass_budget ?? 300), W(i, e);
				}, [() => X("unit_pages")]), V("input", r, (e) => o(o().challenge.pass_budget = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)), !0)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var nr = R(tr, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_automation")), t = /* @__PURE__ */ M(() => X("f_automation_help"));
		$(nr, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = a3(), r = F(n), i = F(r);
				J(i);
				var a = L(R(i, 4), !0);
				j(r), j(n), z((e) => {
					oh(i, o().challenge.reject_automation !== !1), W(a, e);
				}, [() => X("reject_automation")]), V("change", i, (e) => o(o().challenge.reject_automation = e.currentTarget.checked, !0)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	j(dn);
	var rr = R(dn, 2), ir = F(rr), ar = L(F(ir), !0);
	j(ir), K(R(ir, 2), 17, () => ae, (e) => e.name, (e, t) => {
		let n = /* @__PURE__ */ M(() => ce(B(t).name));
		var r = ep(), i = I(r), a = (e) => {
			var r = o3(), i = F(r), a = F(i);
			J(a);
			var o = L(R(a, 4), !0);
			j(i);
			var s = R(i, 2);
			{
				let e = /* @__PURE__ */ M(() => se(B(n), B(t))), r = /* @__PURE__ */ M(() => X("about", { label: B(t).label }));
				Q(s, {
					get text() {
						return B(e);
					},
					get label() {
						return B(r);
					}
				});
			}
			j(r), z(() => W(o, B(t).label)), ph(a, () => B(n).enabled, (e) => B(n).enabled = e), U(e, r);
		};
		G(i, (e) => {
			B(n) && e(a);
		}), U(e, r);
	}), j(rr);
	var or = R(rr, 2), sr = F(or), cr = F(sr), lr = F(cr), ur = R(lr);
	{
		let e = /* @__PURE__ */ M(() => X("inj_help"));
		Q(ur, { get text() {
			return B(e);
		} });
	}
	j(cr);
	var dr = L(R(cr), !0);
	j(sr);
	var fr = R(sr, 2);
	K(fr, 21, () => x, (e) => e.id, (e, t) => {
		var n = s3();
		let i;
		var a = F(n);
		J(a);
		var s, c = R(a, 2), l = L(c, !0), u = L(R(c, 2), !0);
		j(n), z(() => {
			i = q(n, 1, "mode svelte-1v8xn86", null, i, { active: o().policy.injection.mode === B(t).id }), s !== (s = B(t).id) && (a.value = (a.__value = s) ?? ""), W(l, B(t).title), W(u, B(t).text);
		}), fh(r, [], a, () => (B(t).id, o().policy.injection.mode), (e) => o(o().policy.injection.mode = e, !0)), U(e, n);
	}), j(fr);
	var pr = L(R(fr, 2), !0);
	j(or);
	var mr = R(or, 2), hr = F(mr), gr = F(hr), _r = F(gr), ei = R(_r);
	{
		let e = /* @__PURE__ */ M(() => X("pr_help"));
		Q(ei, { get text() {
			return B(e);
		} });
	}
	j(gr);
	var ti = L(R(gr), !0);
	j(hr);
	var ni = R(hr, 2);
	K(ni, 21, () => S, (e) => e.id, (e, t) => {
		var n = c3();
		let r;
		var a = F(n);
		J(a);
		var s, c = R(a, 2), l = L(c, !0), u = L(R(c, 2), !0);
		j(n), z(() => {
			r = q(n, 1, "mode svelte-1v8xn86", null, r, { active: o().policy.probes.mode === B(t).id }), s !== (s = B(t).id) && (a.value = (a.__value = s) ?? ""), W(l, B(t).title), W(u, B(t).text);
		}), fh(i, [], a, () => (B(t).id, o().policy.probes.mode), (e) => o(o().policy.probes.mode = e, !0)), U(e, n);
	}), j(ni);
	var ri = R(ni, 2), ii = (e) => {
		var t = u3(), n = I(t), r = (e) => {
			var t = l3(), n = L(t, !0);
			z((e) => W(n, e), [() => X("pr_apache")]), U(e, t);
		};
		G(n, (e) => {
			s()?.needs_apache_lines && e(r);
		});
		var i = L(R(n, 2), !0);
		z((e) => W(i, e), [() => X("pr_note")]), U(e, t);
	};
	G(ri, (e) => {
		o().policy.probes.mode !== "off" && e(ii);
	}), j(mr);
	var ai = R(mr, 2), oi = F(ai), si = F(oi), ci = F(si), li = R(ci);
	{
		let e = /* @__PURE__ */ M(() => X("kb_help"));
		Q(li, { get text() {
			return B(e);
		} });
	}
	j(si);
	var ui = L(R(si), !0);
	j(oi);
	var di = R(oi, 2);
	K(di, 21, () => C, (e) => e.id, (e, t) => {
		var n = d3();
		let r;
		var i = F(n);
		J(i);
		var s, c = R(i, 2), l = L(c, !0), u = L(R(c, 2), !0);
		j(n), z(() => {
			r = q(n, 1, "mode svelte-1v8xn86", null, r, { active: o().policy.known_bad.mode === B(t).id }), s !== (s = B(t).id) && (i.value = (i.__value = s) ?? ""), W(l, B(t).title), W(u, B(t).text);
		}), fh(a, [], i, () => (B(t).id, o().policy.known_bad.mode), (e) => o(o().policy.known_bad.mode = e, !0)), U(e, n);
	}), j(di);
	var fi = R(di, 2), pi = (e) => {
		var t = p3(), n = I(t);
		let r;
		var i = F(n), a = R(i), o = L(a, !0);
		me(2), j(n);
		var s = R(n, 2), c = (e) => {
			var t = f3(), n = L(t, !0);
			z(() => {
				q(t, 1, `ks-note ${B(D) ? "error" : "good"}`), W(n, B(E));
			}), U(e, t);
		};
		G(s, (e) => {
			B(E) && e(c);
		});
		var l = L(R(s, 2), !0);
		z((e, t, s) => {
			r = q(n, 1, "src dbline svelte-1v8xn86", null, r, { on: B(w).ready }), W(i, `${e ?? ""} `), a.disabled = B(T), W(o, t), W(l, s);
		}, [
			() => B(w).entries ? B(w).ready ? X("kb_ready", {
				count: i_(B(w).entries),
				when: (/* @__PURE__ */ new Date(B(w).updated * 1e3)).toLocaleString(cg, {
					dateStyle: "medium",
					timeStyle: "short"
				})
			}) : X("kb_old") : X("kb_missing"),
			() => B(T) ? X("db_downloading") : X("db_download"),
			() => X("kb_note")
		]), V("click", a, ee), U(e, t);
	};
	G(fi, (e) => {
		o().policy.known_bad.mode !== "off" && e(pi);
	}), j(ai);
	var mi = R(ai, 2), hi = F(mi), gi = F(hi), _i = L(gi, !0), ea = L(R(gi), !0);
	j(hi);
	var ta = R(hi, 2), na = (e) => {
		{
			let t = /* @__PURE__ */ M(() => X("f_searches")), n = /* @__PURE__ */ M(() => X("f_searches_help"));
			$(e, {
				get label() {
					return B(t);
				},
				get help() {
					return B(n);
				},
				children: (e, t) => {
					var n = m3(), r = F(n);
					J(r);
					var i = L(R(r), !0);
					j(n), z((e, t) => {
						ah(r, e), W(i, t);
					}, [() => le(O("search")), () => X("unit_per_minute")]), V("change", r, (e) => ue(O("search"), e.currentTarget.value)), U(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, ra = /* @__PURE__ */ M(() => O("search"));
	G(ta, (e) => {
		B(ra) && e(na);
	});
	var ia = R(ta, 2), aa = (e) => {
		{
			let t = /* @__PURE__ */ M(() => X("f_records")), n = /* @__PURE__ */ M(() => X("f_records_help"));
			$(e, {
				get label() {
					return B(t);
				},
				get help() {
					return B(n);
				},
				children: (e, t) => {
					var n = m3(), r = F(n);
					J(r);
					var i = L(R(r), !0);
					j(n), z((e, t) => {
						ah(r, e), W(i, t);
					}, [() => le(O("catalog")), () => X("unit_per_minute")]), V("change", r, (e) => ue(O("catalog"), e.currentTarget.value)), U(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, oa = /* @__PURE__ */ M(() => O("catalog"));
	G(ia, (e) => {
		B(oa) && e(aa);
	});
	var sa = R(ia, 2), ca = (e) => {
		{
			let t = /* @__PURE__ */ M(() => X("f_logins")), n = /* @__PURE__ */ M(() => X("f_logins_help"));
			$(e, {
				get label() {
					return B(t);
				},
				get help() {
					return B(n);
				},
				children: (e, t) => {
					var n = h3(), r = F(n);
					J(r);
					var i = L(R(r), !0);
					j(n), z((e, t, n) => {
						ah(r, e), r.disabled = t, W(i, n);
					}, [
						() => k(O("login")),
						() => !ce("login-rate").enabled,
						() => X("unit_per_five")
					]), V("change", r, (e) => function(e, t) {
						e.requests = e.burst = Math.max(3, Math.round(Number(t) || 1)), e.per_secs = 300;
					}(O("login"), e.currentTarget.value)), U(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, la = /* @__PURE__ */ M(() => O("login") && ce("login-rate"));
	G(sa, (e) => {
		B(la) && e(ca);
	});
	var ua = R(sa, 2), da = (e) => {
		{
			let t = /* @__PURE__ */ M(() => X("f_everything")), n = /* @__PURE__ */ M(() => X("f_everything_help"));
			$(e, {
				get label() {
					return B(t);
				},
				get help() {
					return B(n);
				},
				children: (e, t) => {
					var n = m3(), r = F(n);
					J(r);
					var i = L(R(r), !0);
					j(n), z((e, t) => {
						ah(r, e), W(i, t);
					}, [() => le(O("everything")), () => X("unit_per_minute")]), V("change", r, (e) => ue(O("everything"), e.currentTarget.value)), U(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, fa = /* @__PURE__ */ M(() => O("everything"));
	G(ua, (e) => {
		B(fa) && e(da);
	}), j(mi);
	var pa = R(mi, 2), ma = F(pa), ha = L(F(ma), !0);
	j(ma);
	var ga = R(ma, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_allow")), t = /* @__PURE__ */ M(() => X("f_allow_help")), n = /* @__PURE__ */ M(() => X("one_per_line"));
		$(ga, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			get hint() {
				return B(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ M(() => X("allow_label"));
					pv(e, {
						placeholder: "192.0.2.0/24",
						get label() {
							return B(t);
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
	var _a = R(ga, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_relays")), t = /* @__PURE__ */ M(() => X("f_relays_help")), n = /* @__PURE__ */ M(() => X("one_per_line"));
		$(_a, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			get hint() {
				return B(n);
			},
			children: (e, t) => {
				var n = g3(), r = I(n);
				{
					let e = /* @__PURE__ */ M(() => X("f_relays"));
					pv(r, {
						placeholder: "10.0.0.5",
						get label() {
							return B(e);
						},
						get value() {
							return o().client_ip.trusted_proxies;
						},
						set value(e) {
							o(o().client_ip.trusted_proxies = e, !0);
						}
					});
				}
				var i = R(r, 2), a = F(i), s = F(a);
				J(s);
				var c = L(R(s, 4), !0);
				j(a);
				var l = R(a, 2);
				{
					let e = /* @__PURE__ */ M(() => X("auto_relay_help"));
					Q(l, { get text() {
						return B(e);
					} });
				}
				j(i);
				var u = R(i, 2);
				let d;
				var f = F(u), g = R(f), y = L(g, !0);
				j(u);
				var b = R(u, 2), x = (e) => {
					var t = f3(), n = L(t, !0);
					z(() => {
						q(t, 1, `ks-note ${B(h) ? "error" : "good"}`), W(n, B(m));
					}), U(e, t);
				};
				G(b, (e) => {
					B(m) && e(x);
				}), z((e, t, n) => {
					oh(s, o().client_ip.auto_trust_relay !== !1), W(c, e), d = q(u, 1, "src relayline svelte-1v8xn86", null, d, { on: B(_).length }), W(f, `${t ?? ""} `), g.disabled = B(p), W(y, n);
				}, [
					() => X("auto_relay"),
					() => B(_).length ? X("relay_trusted_now", { ip: B(_).join(", ") }) : X("relay_none_yet"),
					() => B(p) ? X("relay_checking") : X("relay_recheck")
				]), V("change", s, (e) => o(o().client_ip.auto_trust_relay = e.currentTarget.checked, !0)), V("click", g, v), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var eo = R(_a, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_deny")), t = /* @__PURE__ */ M(() => X("f_deny_help")), n = /* @__PURE__ */ M(() => X("one_per_line"));
		$(eo, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			get hint() {
				return B(n);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ M(() => X("deny_label"));
					pv(e, {
						placeholder: "203.0.113.0/24",
						get label() {
							return B(t);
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
	var to = R(eo, 2), no = F(to), ro = F(no);
	J(ro);
	var io = L(R(ro, 4), !0);
	j(no);
	var ao = R(no, 2);
	{
		let e = /* @__PURE__ */ M(() => X("cloud_auto_help", { list: B(_e) }));
		Q(ao, { get text() {
			return B(e);
		} });
	}
	j(to);
	var oo = R(to, 2), so = (e) => {
		var t = n6(), n = I(t);
		let r;
		var i = F(n), a = R(i), o = (e) => {
			var t = _3(), n = L(t, !0);
			z((e) => {
				t.disabled = B(l), W(n, e);
			}, [() => B(l) ? X("db_downloading") : X("db_download")]), V("click", t, () => y("cloud")), U(e, t);
		};
		G(a, (e) => {
			B(fe).asn?.ranges || e(o);
		}), j(n);
		var s = R(n, 2), c = (e) => {
			var t = f3(), n = L(t, !0);
			z(() => {
				q(t, 1, `ks-note ${B(d) ? "error" : "good"}`), W(n, B(u));
			}), U(e, t);
		};
		G(s, (e) => {
			B(u) && B(f) === "cloud" && e(c);
		});
		var p = R(s, 2);
		{
			let e = /* @__PURE__ */ M(() => X("f_cloud_exempt")), t = /* @__PURE__ */ M(() => X("f_cloud_exempt_help"));
			$(p, {
				get label() {
					return B(e);
				},
				get help() {
					return B(t);
				},
				children: (e, t) => {
					var n = e6();
					J(n), z((e, t) => {
						ah(n, e), Y(n, "aria-label", t);
					}, [() => he(B(pe).exempt_asns), () => X("f_cloud_exempt")]), V("change", n, (e) => B(pe).exempt_asns = ge(e.currentTarget.value)), U(e, n);
				},
				$$slots: { default: !0 }
			});
		}
		var m = R(p, 2);
		{
			let e = /* @__PURE__ */ M(() => X("f_cloud_extra")), t = /* @__PURE__ */ M(() => X("f_cloud_extra_help"));
			$(m, {
				get label() {
					return B(e);
				},
				get help() {
					return B(t);
				},
				children: (e, t) => {
					var n = t6();
					J(n), z((e, t) => {
						ah(n, e), Y(n, "aria-label", t);
					}, [() => he(B(pe).extra_asns), () => X("f_cloud_extra")]), V("change", n, (e) => B(pe).extra_asns = ge(e.currentTarget.value)), U(e, n);
				},
				$$slots: { default: !0 }
			});
		}
		z((e) => {
			r = q(n, 1, "src svelte-1v8xn86", null, r, { on: B(fe).asn?.ranges }), W(i, `${e ?? ""} `);
		}, [() => B(fe).asn?.ranges ? X("cloud_ready", { count: i_(B(fe).asn.ranges) }) : X("cloud_missing")]), U(e, t);
	};
	G(oo, (e) => {
		B(pe).enabled && e(so);
	}), j(pa);
	var co = R(pa, 2);
	_2(co, {
		get draft() {
			return o();
		},
		set draft(e) {
			o(e);
		}
	});
	var lo = R(co, 2);
	u2(lo, {
		get draft() {
			return o();
		},
		set draft(e) {
			o(e);
		}
	});
	var uo = R(lo, 2), fo = F(uo), po = L(F(fo), !0);
	j(fo);
	var mo = R(fo, 2), ho = F(mo), go = F(ho);
	J(go);
	var _o = L(R(go, 4), !0);
	j(ho);
	var es = R(ho, 2);
	{
		let e = /* @__PURE__ */ M(() => X("pa_auto_help"));
		Q(es, { get text() {
			return B(e);
		} });
	}
	j(mo);
	var ts = R(mo, 2), ns = F(ts), rs = L(ns, !0), is = R(ns, 2), as = F(is), os = L(as, !0), ss = R(as, 2), cs = L(ss, !0), ls = L(R(ss, 2), !0);
	j(is), j(ts), j(uo);
	var us = R(uo, 2), ds = F(us), fs = F(ds), ps = L(fs, !0), ms = L(R(fs), !0);
	j(ds);
	var hs = R(ds, 2), gs = F(hs), _s = F(gs);
	J(_s);
	var ec = L(R(_s, 4), !0);
	j(gs);
	var tc = R(gs, 2);
	{
		let e = /* @__PURE__ */ M(() => X("nf_auto_help"));
		Q(tc, { get text() {
			return B(e);
		} });
	}
	j(hs);
	var nc = R(hs, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_nf_after")), t = /* @__PURE__ */ M(() => X("f_nf_after_help"));
		$(nc, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = r6(), r = F(n);
				J(r);
				var i = L(R(r), !0);
				j(n), z((e) => {
					ah(r, o().policy.not_found_block.after), r.disabled = !o().policy.not_found_block.enabled, W(i, e);
				}, [() => X("unit_pages")]), V("input", r, (e) => o(o().policy.not_found_block.after = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)), !0)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var rc = R(nc, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_nf_window")), t = /* @__PURE__ */ M(() => X("f_nf_window_help"));
		$(rc, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = i6(), r = F(n);
				J(r);
				var i = L(R(r), !0);
				j(n), z((e, t) => {
					ah(r, e), r.disabled = !o().policy.not_found_block.enabled, W(i, t);
				}, [() => Math.round(o().policy.not_found_block.window_secs / 60), () => X("unit_minutes")]), V("input", r, (e) => o(o().policy.not_found_block.window_secs = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)) * 60, !0)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var ic = R(rc, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_nf_block")), t = /* @__PURE__ */ M(() => X("f_nf_block_help"));
		$(ic, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = a6(), r = F(n);
				J(r);
				var i = L(R(r), !0);
				j(n), z((e, t) => {
					ah(r, e), r.disabled = !o().policy.not_found_block.enabled, W(i, t);
				}, [() => Math.round(o().policy.not_found_block.block_secs / 3600), () => X("unit_hours")]), V("input", r, (e) => o(o().policy.not_found_block.block_secs = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)) * 3600, !0)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var ac = R(ic, 2), oc = F(ac), sc = F(oc);
	J(sc);
	var cc = L(R(sc, 4), !0);
	j(oc);
	var lc = R(oc, 2);
	{
		let e = /* @__PURE__ */ M(() => X("trap_auto_help"));
		Q(lc, { get text() {
			return B(e);
		} });
	}
	j(ac), j(us);
	var uc = R(us, 2), dc = F(uc), fc = L(F(dc), !0);
	j(dc);
	var pc = R(dc, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_country_source")), t = /* @__PURE__ */ M(() => X("f_country_source_help"));
		$(pc, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = c6(), r = I(n);
				let i;
				var a = L(r, !0), s = R(r, 2), p = F(s), m = F(p);
				J(m);
				var h = L(R(m, 4), !0);
				j(p);
				var g = R(p, 2);
				{
					let e = /* @__PURE__ */ M(() => X("country_db_help"));
					Q(g, { get text() {
						return B(e);
					} });
				}
				j(s);
				var _ = R(s, 2), v = (e) => {
					var t = s6(), n = I(t), r = F(n), i = (e) => {
						var t = _f();
						z((e) => W(t, e), [() => X("db_ready", {
							count: i_(B(c).ranges),
							date: B(c).built ? (/* @__PURE__ */ new Date(B(c).built * 1e3)).toLocaleDateString() : ""
						})]), U(e, t);
					}, a = (e) => {
						var t = _f();
						z((e) => W(t, e), [() => X("db_missing")]), U(e, t);
					};
					G(r, (e) => {
						B(c).ranges ? e(i) : e(a, -1);
					});
					var o = R(r, 2), s = L(o, !0);
					me(2), j(n);
					var p = R(n, 2), m = (e) => {
						var t = f3(), n = L(t, !0);
						z(() => {
							q(t, 1, `ks-note ${B(d) ? "error" : "good"}`), W(n, B(u));
						}), U(e, t);
					};
					G(p, (e) => {
						B(u) && B(f) === "country" && e(m);
					});
					var h = R(p, 2), g = (e) => {
						var t = o6(), n = L(t, !0);
						z(() => W(n, B(c).error)), U(e, t);
					};
					G(h, (e) => {
						B(c).error && e(g);
					}), z((e) => {
						o.disabled = B(l), W(s, e);
					}, [() => B(l) ? X("db_downloading") : X("db_download")]), V("click", o, () => y("country")), U(e, t);
				};
				G(_, (e) => {
					o().client_ip.country_db && e(v);
				}), z((e, t) => {
					i = q(r, 1, "src cfsrc svelte-1v8xn86", null, i, { on: B(c).seen }), W(a, e), oh(m, !!o().client_ip.country_db), W(h, t);
				}, [() => B(c).seen ? X("cf_detected", { count: i_(B(c).seen) }) : X("cf_not_detected"), () => X("country_db")]), V("change", m, (e) => o(o().client_ip.country_db = e.currentTarget.checked, !0)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var mc = R(pc, 2), hc = (e) => {
		var t = l6(), n = L(t, !0);
		z((e) => W(n, e), [() => X("cc_no_source")]), U(e, t);
	};
	G(mc, (e) => {
		!B(c).seen && !o().client_ip.country_db && (o().policy.block_countries.length || o().policy.check_countries.length) && e(hc);
	});
	var gc = R(mc, 2);
	{
		let e = /* @__PURE__ */ M(() => s()?.country_traffic ?? []), t = /* @__PURE__ */ M(() => s()?.country_main ?? []);
		ly(gc, {
			get traffic() {
				return B(e);
			},
			get home() {
				return B(t);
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
	var _c = R(gc, 2), el = F(_c), tl = F(el), nl = R(tl);
	{
		let e = /* @__PURE__ */ M(() => X("rg_help"));
		Q(nl, { get text() {
			return B(e);
		} });
	}
	j(el);
	var rl = R(el, 2), il = (e) => {
		var t = u6(), n = F(t), r = R(n), i = L(r, !0);
		j(t), z((e, t) => {
			W(n, `${e ?? ""} `), r.disabled = B(l), W(i, t);
		}, [() => X("rg_no_source"), () => B(l) ? X("db_downloading") : X("db_download")]), V("click", r, () => y("region")), U(e, t);
	};
	G(rl, (e) => {
		!B(fe).city?.ranges && !(s()?.region_day ?? []).length && e(il);
	});
	var al = R(rl, 2), ol = (e) => {
		var t = f3(), n = L(t, !0);
		z(() => {
			q(t, 1, `ks-note ${B(d) ? "error" : "good"}`), W(n, B(u));
		}), U(e, t);
	};
	G(al, (e) => {
		B(u) && B(f) === "region" && e(ol);
	});
	var sl = R(al, 2);
	{
		let e = /* @__PURE__ */ M(() => s()?.region_day ?? []);
		gy(sl, {
			get traffic() {
				return B(e);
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
	j(_c);
	var cl = R(_c, 2), ll = F(cl), ul = F(ll), dl = F(ul);
	J(dl);
	var fl = L(R(dl, 4), !0);
	j(ul);
	var pl = R(ul, 2);
	{
		let e = /* @__PURE__ */ M(() => X("cab_auto_help"));
		Q(pl, { get text() {
			return B(e);
		} });
	}
	j(ll);
	var ml = R(ll, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_cab_requests")), t = /* @__PURE__ */ M(() => X("f_cab_requests_help"));
		$(ml, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = d6(), r = F(n);
				J(r);
				var i = L(R(r), !0);
				j(n), z((e) => {
					ah(r, B(et).requests), r.disabled = !B(et).enabled, W(i, e);
				}, [() => X("unit_requests_day")]), V("input", r, (e) => B(et).requests = Math.max(0, Math.round(Number(e.currentTarget.value) || 0))), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var hl = R(ml, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_cab_exempt")), t = /* @__PURE__ */ M(() => X("f_cab_exempt_help"));
		$(hl, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = p6(), r = I(n);
				J(r);
				var i = R(r, 2), a = (e) => {
					var t = f6(), n = L(t, !0);
					z((e) => W(n, e), [() => X("cab_main", { list: B(nt).join(", ") })]), U(e, t);
				};
				G(i, (e) => {
					B(nt).length && e(a);
				}), z((e) => {
					ah(r, B(rt)), Y(r, "aria-label", e);
				}, [() => X("f_cab_exempt")]), V("change", r, (e) => function(e) {
					B(et).exempt = [...new Set(e.toUpperCase().split(/[^A-Z0-9]+/).filter((e) => e.length === 2))];
				}(e.currentTarget.value)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var gl = R(hl, 2), _l = (e) => {
		var t = h6(), n = F(t);
		K(R(n), 17, () => B(it), (e) => e.cc, (e, t) => {
			var n = m6(), r = F(n), i = L(r, !0), a = R(r), o = R(a), s = L(o, !0), c = R(o, 2), l = L(c, !0);
			j(n), z((e, r, o, c) => {
				Y(n, "title", e), W(i, r), W(a, ` ${B(t).cc ?? ""} `), W(s, o), W(l, c);
			}, [
				() => ey(B(t).cc),
				() => gv(B(t).cc),
				() => i_(B(t).requests),
				() => X("cab_exempt_btn")
			]), V("click", c, () => B(et).exempt = [...B(et).exempt ?? [], B(t).cc]), U(e, n);
		}), j(t), z((e) => W(n, `${e ?? ""} `), [() => B(et).enabled ? X("cab_will_block") : X("cab_would_block", { n: i_(B(et).requests) })]), U(e, t);
	};
	G(gl, (e) => {
		B(it).length && e(_l);
	});
	var eu = R(gl, 2), tu = (e) => {
		var t = _6(), n = I(t), r = L(n, !0), i = R(n, 2);
		K(i, 21, () => B(tt), (e) => e.cc, (e, t) => {
			var n = g6(), r = F(n), i = L(r, !0), a = R(r), o = R(a), s = L(o, !0), c = R(o, 2), l = L(c, !0);
			j(n), z((e, r, o, u) => {
				Y(n, "title", e), W(i, r), W(a, ` ${B(t).cc ?? ""} `), W(s, o), c.disabled = B(ot) === B(t).cc, W(l, u);
			}, [
				() => ey(B(t).cc) + " \u00b7 " + X("cab_blocked_when", {
					n: i_(B(t).requests),
					date: (/* @__PURE__ */ new Date(B(t).created * 1e3)).toLocaleString()
				}),
				() => gv(B(t).cc),
				() => i_(B(t).requests),
				() => X("unblock")
			]), V("click", c, () => ct(B(t).cc)), U(e, n);
		}), j(i), z((e) => W(r, e), [() => X("cab_blocked")]), U(e, t);
	};
	G(eu, (e) => {
		B(tt).length && e(tu);
	});
	var nu = R(eu, 2), ru = (e) => {
		var t = eb(), n = L(t, !0);
		z(() => W(n, B(st))), U(e, t);
	};
	G(nu, (e) => {
		B(st) && e(ru);
	}), j(cl), j(uc);
	var iu = R(uc, 2), au = F(iu), ou = L(F(au), !0);
	j(au);
	var su = R(au, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_hist_days")), t = /* @__PURE__ */ M(() => X("f_hist_days_help"));
		$(su, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = tb(), r = F(n);
				J(r);
				var i = L(R(r), !0);
				j(n), z((e) => {
					ah(r, o().events?.history_days ?? 5), W(i, e);
				}, [() => X("unit_days")]), V("input", r, (e) => {
					o(o().events ??= {}, !0), o(o().events.history_days = Number(e.currentTarget.value), !0);
				}), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	var cu = R(su, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_hist_mb")), t = /* @__PURE__ */ M(() => X("f_hist_mb_help"));
		$(cu, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = nb(), r = F(n);
				J(r);
				var i = L(R(r), !0);
				j(n), z((e) => {
					ah(r, o().events?.history_mb ?? 100), W(i, e);
				}, [() => X("unit_mb")]), V("input", r, (e) => {
					o(o().events ??= {}, !0), o(o().events.history_mb = Number(e.currentTarget.value), !0);
				}), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	j(iu);
	var lu = R(iu, 2);
	i4(lu, {});
	var uu = R(lu, 2), du = F(uu), fu = L(F(du), !0);
	j(du);
	var pu = R(du, 2), mu = F(pu), hu = F(mu);
	J(hu);
	var gu = L(R(hu, 4), !0);
	j(mu);
	var _u = R(mu, 2);
	{
		let e = /* @__PURE__ */ M(() => X("attack_auto_help"));
		Q(_u, { get text() {
			return B(e);
		} });
	}
	j(pu);
	var ed = R(pu, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_spike")), t = /* @__PURE__ */ M(() => X("f_spike_help"));
		$(ed, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var n = rb(), r = F(n);
				J(r);
				var i = R(r), a = L(i, !0), s = L(R(i), !0);
				j(n), z((e, t) => {
					r.disabled = !o().adaptive.enabled, W(a, e), W(s, t);
				}, [() => X("unit_rps"), () => X("spike_min")]), uh(r, () => o().adaptive.hot_rps_threshold, (e) => o(o().adaptive.hot_rps_threshold = e, !0)), U(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	j(uu);
	var td = R(uu, 2), nd = F(td), rd = F(nd), id = L(rd, !0), ad = L(R(rd), !0);
	j(nd);
	var od = R(nd, 2), sd = F(od), cd = F(sd);
	J(cd);
	var ld = L(R(cd, 4), !0);
	j(sd);
	var ud = R(sd, 2);
	{
		let e = /* @__PURE__ */ M(() => X("al_help"));
		Q(ud, { get text() {
			return B(e);
		} });
	}
	j(od);
	var dd = R(od, 2), fd = (e) => {
		var t = u3(), n = I(t);
		{
			let e = /* @__PURE__ */ M(() => X("al_to")), t = /* @__PURE__ */ M(() => X("al_to_help"));
			$(n, {
				get label() {
					return B(e);
				},
				get help() {
					return B(t);
				},
				children: (e, t) => {
					var n = ib(), r = I(n);
					{
						let e = /* @__PURE__ */ M(() => X("al_to"));
						pv(r, {
							placeholder: "it@library.example.org",
							get label() {
								return B(e);
							},
							get value() {
								return o().alerts.to;
							},
							set value(e) {
								o(o().alerts.to = e, !0);
							}
						});
					}
					var i = R(r, 2), a = F(i), s = L(a, !0);
					j(i);
					var c = R(i, 2), l = (e) => {
						var t = f3(), n = L(t, !0);
						z(() => {
							q(t, 1, `ks-note ${B(re) ? "error" : "good"}`), W(n, B(ne));
						}), U(e, t);
					};
					G(c, (e) => {
						B(ne) && e(l);
					}), z((e) => {
						a.disabled = B(te) || !o().alerts.to.length, W(s, e);
					}, [() => B(te) ? X("al_testing") : X("al_test")]), V("click", a, ie), U(e, n);
				},
				$$slots: { default: !0 }
			});
		}
		var r = L(R(n, 2), !0);
		z((e) => W(r, e), [() => X("al_note")]), U(e, t);
	};
	G(dd, (e) => {
		o().alerts.enabled && e(fd);
	}), j(td), z((e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T, E, D, ee, te, ne, re, ie, ae, oe, se, ce, O, le, ue, k) => {
		W(mt, e), Y(ht, "aria-label", t), W(on, `${n ?? ""} `), W(cn, r), Y(ln, "aria-label", i), W(un, lt[B(de) - 1].text), W(mn, a), W(hn, o), W(ar, s), W(lr, `${c ?? ""} `), W(dr, l), Y(fr, "aria-label", u), W(pr, d), W(_r, `${f ?? ""} `), W(ti, p), Y(ni, "aria-label", m), W(ci, `${h ?? ""} `), W(ui, g), Y(di, "aria-label", _), W(_i, v), W(ea, y), W(ha, b), W(io, x), W(po, S), W(_o, C), W(rs, w), W(os, T), W(cs, E), W(ls, D), W(ps, ee), W(ms, te), W(ec, ne), W(cc, re), W(fc, ie), W(tl, `${ae ?? ""} `), W(fl, oe), W(ou, se), W(fu, ce), W(gu, O), W(id, le), W(ad, ue), W(ld, k);
	}, [
		() => X("protection"),
		() => X("protection_mode"),
		() => X("profile_title"),
		() => B(A) ? X("profile_adjusted", { level: lt[B(de) - 1].title }) : X("profile_sub"),
		() => X("profile_title"),
		() => X("check_title"),
		() => X("check_sub"),
		() => X("look_for"),
		() => X("inj_title"),
		() => X("inj_sub"),
		() => X("inj_title"),
		() => X("inj_note"),
		() => X("pr_title"),
		() => X("pr_sub"),
		() => X("pr_title"),
		() => X("kb_title"),
		() => X("kb_sub"),
		() => X("kb_title"),
		() => X("speed_limits"),
		() => X("speed_sub"),
		() => X("networks"),
		() => X("cloud_auto"),
		() => X("pa_title"),
		() => X("pa_auto"),
		() => X("pa_warn_title"),
		() => X("pa_warn_apps"),
		() => X("pa_warn_trust"),
		() => X("pa_warn_watch"),
		() => X("nf_title"),
		() => X("nf_sub"),
		() => X("nf_auto"),
		() => X("trap_auto"),
		() => X("countries_title"),
		() => X("rg_title"),
		() => X("cab_auto"),
		() => X("hist_title"),
		() => X("attack_title"),
		() => X("attack_auto"),
		() => X("al_title"),
		() => X("al_sub"),
		() => X("al_switch")
	]), ph(ro, () => B(pe).enabled, (e) => B(pe).enabled = e), ph(go, () => o().policy.public_api.enabled, (e) => o(o().policy.public_api.enabled = e, !0)), ph(_s, () => o().policy.not_found_block.enabled, (e) => o(o().policy.not_found_block.enabled = e, !0)), ph(sc, () => o().policy.trap.enabled, (e) => o(o().policy.trap.enabled = e, !0)), ph(dl, () => B(et).enabled, (e) => B(et).enabled = e), ph(hu, () => o().adaptive.enabled, (e) => o(o().adaptive.enabled = e, !0)), ph(cd, () => o().alerts.enabled, (e) => o(o().alerts.enabled = e, !0)), U(e, dt), _t();
}
of([
	"change",
	"input",
	"click"
]);
// src/lib/transfer.js
var sb = "koha-sentinel-settings", cb = (e, t) => Object.fromEntries(t.filter((t) => e?.[t] !== void 0).map((t) => [t, structuredClone(e[t])])), lb = {
	rules: {
		read: (e) => ({
			rules: structuredClone(e.rules ?? []),
			rate_limits: structuredClone(e.rate_limits ?? []),
			policy: cb(e.policy, [
				"challenge_threshold",
				"deny_threshold",
				"strictness",
				"not_found_block",
				"trap",
				"injection",
				"probes",
				"known_bad"
			]),
			challenge: cb(e.challenge, [
				"difficulty",
				"attack_difficulty",
				"cookie_ttl_secs",
				"pass_budget",
				"reject_automation"
			]),
			adaptive: cb(e.adaptive, [
				"enabled",
				"hot_rps_threshold",
				"hold_secs"
			])
		}),
		lists: []
	},
	places: {
		read: (e) => ({ policy: cb(e.policy, [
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
		read: (e) => ({ policy: cb(e.policy, [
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
function ub(e, { version: t = "", sections: n = Object.keys(lb), now: r = /* @__PURE__ */ new Date() } = {}) {
	let i = {
		format: sb,
		version: 1,
		plugin_version: t,
		instance: e.instance ?? "",
		exported: r.toISOString(),
		sections: {}
	};
	for (let t of n) lb[t] && (i.sections[t] = lb[t].read(e));
	return i;
}
function db(e = "", t = "") {
	let n = String(e).split(".").map((e) => parseInt(e, 10) || 0), r = String(t).split(".").map((e) => parseInt(e, 10) || 0);
	for (let e = 0; e < Math.max(n.length, r.length); e++) if ((n[e] ?? 0) !== (r[e] ?? 0)) return (n[e] ?? 0) - (r[e] ?? 0);
	return 0;
}
function fb(e, { version: t = "" } = {}) {
	let n;
	try {
		n = typeof e == "string" ? JSON.parse(e) : e;
	} catch {
		throw Error("not_json");
	}
	if (!n || typeof n != "object" || n.format !== "koha-sentinel-settings" || typeof n.sections != "object" || !n.sections) throw Error("not_export");
	if (n.version > 1 || t && n.plugin_version && db(n.plugin_version, t) > 0) throw Error("too_new");
	let r = Object.keys(lb).filter((e) => n.sections[e] && typeof n.sections[e] == "object");
	if (!r.length) throw Error("empty");
	let i = n.sections;
	if (i.rules && (!Array.isArray(i.rules.rules) || !Array.isArray(i.rules.rate_limits ?? []))) throw Error("not_export");
	for (let e of ["places", "networks"]) for (let t of lb[e].lists) {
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
var pb = (e = [], t = []) => {
	if ([...e, ...t].some((e) => e && typeof e == "object")) {
		let n = (e) => String(e?.name ?? "").trim().toLowerCase();
		return [...e.filter((e) => !t.some((t) => n(t) === n(e))), ...structuredClone(t)];
	}
	return [.../* @__PURE__ */ new Set([...e, ...t])];
};
function mb(e, t, { sections: n = t.sections, add: r = !1 } = {}) {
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
					for (let [n, o] of Object.entries(a)) r && lb[i].lists.includes(n) ? e[t][n] = pb(e[t][n], o) : o && typeof o == "object" && !Array.isArray(o) ? e[t][n] = {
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
var hb = /* @__PURE__ */ H("<label class=\"ks-check svelte-1pdaaeg\"><input type=\"checkbox\"/> </label>"), gb = /* @__PURE__ */ H("<p class=\"ks-note warn\"> </p>"), _b = /* @__PURE__ */ H("<p class=\"ks-note error\"> </p>"), e8 = /* @__PURE__ */ H("<p class=\"ks-sub\"> </p>"), t8 = /* @__PURE__ */ H("<div class=\"lists svelte-1pdaaeg\" role=\"radiogroup\"><label class=\"ks-check svelte-1pdaaeg\"><input type=\"radio\" name=\"ks-xf-add\"/> </label> <label class=\"ks-check svelte-1pdaaeg\"><input type=\"radio\" name=\"ks-xf-add\"/> </label></div>"), n8 = /* @__PURE__ */ H("<p class=\"from svelte-1pdaaeg\"> </p> <!> <!> <!> <p><button type=\"button\" class=\"ks-btn primary\"> </button></p>", 1), r8 = /* @__PURE__ */ H("<p class=\"ks-note good\"> </p>"), i8 = /* @__PURE__ */ H("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2></div> <div class=\"cols svelte-1pdaaeg\"><section><h3 class=\"svelte-1pdaaeg\"> </h3> <!> <p><button type=\"button\" class=\"ks-btn\"> </button></p> <!></section> <section><h3 class=\"svelte-1pdaaeg\"> </h3> <label class=\"ks-btn filebtn svelte-1pdaaeg\"> <input type=\"file\" accept=\".json,application/json\" class=\"svelte-1pdaaeg\"/></label> <!> <!> <!></section></div></div>");
function a8(e, t) {
	gt(t, !0);
	let n = ig(t, "draft", 15), r = ig(t, "version", 3, ""), i = ig(t, "dirty", 3, !1), a = Object.keys(lb), o = {
		rules: X("xf_rules"),
		places: X("xf_places"),
		networks: X("xf_networks")
	}, s = (e) => o[e] ?? e, c = oa(Object.fromEntries(a.map((e) => [e, !0]))), l = /* @__PURE__ */ N(null), u = /* @__PURE__ */ N(oa({})), d = /* @__PURE__ */ N(!0), f = /* @__PURE__ */ N(""), p = /* @__PURE__ */ N("");
	function m() {
		P(f, ""), P(p, "");
		try {
			let e = at(B(l));
			n(mb(structuredClone(at(n())), e, {
				sections: e.sections.filter((e) => B(u)[e]),
				add: B(d)
			})), P(f, X("xf_done"), !0), P(l, null);
		} catch (e) {
			P(p, X("xf_err_apply", { reason: e?.message ?? String(e) }), !0);
		}
	}
	let h = (e) => {
		let t = new Date(e);
		return isNaN(t) ? "" : t.toLocaleString();
	}, g = /* @__PURE__ */ M(() => B(l) && B(l).sections.some((e) => e !== "rules" && B(u)[e]));
	var _ = i8(), v = F(_), y = F(v), b = F(y), x = R(b);
	{
		let e = /* @__PURE__ */ M(() => X("xf_help"));
		Q(x, { get text() {
			return B(e);
		} });
	}
	j(y), j(v);
	var S = R(v, 2), C = F(S), w = F(C), T = L(w, !0), E = R(w, 2);
	K(E, 16, () => a, (e) => e, (e, t) => {
		var n = hb(), r = F(n);
		J(r);
		var i = R(r);
		j(n), z((e) => W(i, ` ${e ?? ""}`), [() => s(t)]), ph(r, () => c[t], (e) => c[t] = e), U(e, n);
	});
	var D = R(E, 2), ee = F(D), te = L(ee, !0);
	j(D);
	var ne = R(D, 2), re = (e) => {
		var t = gb(), n = L(t, !0);
		z((e) => W(n, e), [() => X("xf_unsaved")]), U(e, t);
	};
	G(ne, (e) => {
		i() && e(re);
	}), j(C);
	var ie = R(C, 2), ae = F(ie), oe = L(ae, !0), se = R(ae, 2), ce = F(se, !0), O = R(ce);
	j(se);
	var le = R(se, 2), ue = (e) => {
		var t = _b(), n = L(t, !0);
		z(() => W(n, B(p))), U(e, t);
	};
	G(le, (e) => {
		B(p) && e(ue);
	});
	var k = R(le, 2), de = (e) => {
		var t = n8(), n = I(t), r = L(n, !0), i = R(n, 2);
		K(i, 16, () => B(l).sections, (e) => e, (e, t) => {
			var n = hb(), r = F(n);
			J(r);
			var i = R(r);
			j(n), z((e) => W(i, ` ${e ?? ""}`), [() => s(t)]), ph(r, () => B(u)[t], (e) => B(u)[t] = e), U(e, n);
		});
		var a = R(i, 2), o = (e) => {
			var t = e8(), n = L(t, !0);
			z((e) => W(n, e), [() => X("xf_rules_note")]), U(e, t);
		};
		G(a, (e) => {
			B(u).rules && e(o);
		});
		var c = R(a, 2), f = (e) => {
			var t = t8(), n = F(t), r = F(n);
			J(r);
			var i = R(r);
			j(n);
			var a = R(n, 2), o = F(a);
			J(o);
			var s = R(o);
			j(a), j(t), z((e, n, a) => {
				Y(t, "aria-label", e), oh(r, B(d)), W(i, ` ${n ?? ""}`), oh(o, !B(d)), W(s, ` ${a ?? ""}`);
			}, [
				() => X("xf_lists"),
				() => X("xf_add"),
				() => X("xf_replace")
			]), V("change", r, () => P(d, !0)), V("change", o, () => P(d, !1)), U(e, t);
		};
		G(c, (e) => {
			B(g) && e(f);
		});
		var p = R(c, 2), _ = F(p), v = L(_, !0);
		j(p), z((e, t, n) => {
			W(r, e), _.disabled = t, W(v, n);
		}, [
			() => X("xf_from", {
				instance: B(l).from || "?",
				date: h(B(l).exported)
			}),
			() => !B(l).sections.some((e) => B(u)[e]),
			() => X("xf_apply")
		]), V("click", _, m), U(e, t);
	};
	G(k, (e) => {
		B(l) && e(de);
	});
	var A = R(k, 2), fe = (e) => {
		var t = r8(), n = L(t, !0);
		z(() => W(n, B(f))), U(e, t);
	};
	G(A, (e) => {
		B(f) && e(fe);
	}), j(ie), j(S), j(_), z((e, t, n, r, i, a) => {
		W(b, `${e ?? ""} `), W(T, t), ee.disabled = n, W(te, r), W(oe, i), W(ce, a);
	}, [
		() => X("xf_title"),
		() => X("xf_export"),
		() => !a.some((e) => c[e]),
		() => X("xf_export_btn"),
		() => X("xf_import"),
		() => X("xf_choose")
	]), V("click", ee, function() {
		let e = a.filter((e) => c[e]), n = ub(at(t.saved), {
			version: r(),
			sections: e
		}), i = new Blob([JSON.stringify(n, null, 2) + "\n"], { type: "application/json" }), o = document.createElement("a");
		o.href = URL.createObjectURL(i), o.download = `sentinel-settings-${(t.saved.instance || "koha").replace(/[^A-Za-z0-9_-]/g, "")}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`, o.click(), setTimeout(() => URL.revokeObjectURL(o.href), 1e3);
	}), V("change", O, async function(e) {
		let t = e.currentTarget.files?.[0];
		if (e.currentTarget.value = "", P(l, null), P(f, ""), P(p, ""), t) {
			if (t.size > 2e6) P(p, X("xf_err_not_export"), !0);
			else try {
				P(l, fb(await t.text(), { version: r() }), !0), P(u, Object.fromEntries(B(l).sections.map((e) => [e, !0])), !0);
			} catch (e) {
				let t = {
					not_json: X("xf_err_not_json"),
					too_new: X("xf_err_too_new", { version: r() || "?" }),
					empty: X("xf_err_empty")
				};
				P(p, t[e.message] ?? X("xf_err_not_export"), !0);
			}
		}
	}), U(e, _), _t();
}
of(["click", "change"]);
// src/Advanced.svelte
var o8 = /* @__PURE__ */ H("<input class=\"ks-input mono\" type=\"text\"/>"), s8 = /* @__PURE__ */ H("<input class=\"ks-input\" style=\"max-width:100%\" type=\"text\"/>"), c8 = /* @__PURE__ */ H("<option> </option>"), l8 = /* @__PURE__ */ H("<input class=\"ks-input num\" type=\"number\"/><span> </span>", 1), u8 = /* @__PURE__ */ H("<select class=\"ks-select\" style=\"max-width:200px\"></select>"), d8 = /* @__PURE__ */ H("<div class=\"ks-inline\"><select class=\"ks-select\" style=\"max-width:200px\"></select> <!></div>"), f8 = /* @__PURE__ */ H("<input class=\"ks-input mono\" style=\"max-width:100%\" type=\"text\"/>"), p8 = /* @__PURE__ */ H("<div class=\"opts svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label></div>"), m8 = /* @__PURE__ */ H("<div class=\"edit svelte-2kdfzl\"><!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <button type=\"button\" class=\"ks-btn danger\"> </button></div>"), h8 = /* @__PURE__ */ H("<div><div class=\"row svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/> <span class=\"track\"></span></label> <button type=\"button\" class=\"name svelte-2kdfzl\"><span class=\"n svelte-2kdfzl\"> </span> <span class=\"sum svelte-2kdfzl\"> </span></button> <span> </span> <span class=\"order svelte-2kdfzl\"><button type=\"button\" class=\"ks-btn small\">\u2191</button> <button type=\"button\" class=\"ks-btn small\">\u2193</button></span></div> <!></div>"), g8 = /* @__PURE__ */ H("<tr><td><input class=\"ks-input mono\" style=\"min-width:130px\" type=\"text\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"1\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"1\"/></td><td><input class=\"ks-input num\" type=\"number\" min=\"0\"/></td><td><select class=\"ks-select\" style=\"min-width:110px\"><option> </option><option> </option></select></td><td><select class=\"ks-select\" style=\"min-width:140px\"><option> </option><option> </option></select></td><td><input class=\"ks-input num\" style=\"max-width:70px\" type=\"number\" min=\"1\"/></td><td><button type=\"button\" class=\"ks-btn small danger\"> </button></td></tr>"), _8 = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"1\"/><span> </span></div>"), ex = /* @__PURE__ */ H("<div class=\"ks-inline\"><span>/</span><input class=\"ks-input num\" type=\"number\" min=\"8\" max=\"32\"/></div>"), tx = /* @__PURE__ */ H("<div class=\"ks-inline\"><span>/</span><input class=\"ks-input num\" type=\"number\" min=\"16\" max=\"128\"/></div>"), nx = /* @__PURE__ */ H("<input class=\"ks-input num\" type=\"number\" min=\"1\" max=\"32\"/>"), rx = /* @__PURE__ */ H("<select class=\"ks-select\" style=\"max-width:220px\"><option> </option><option> </option><option> </option></select>"), ix = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"30\"/><span> </span></div>"), ax = /* @__PURE__ */ H("<input class=\"ks-input mono\" style=\"max-width:220px\" type=\"text\"/>"), ox = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"10\"/><span> </span></div>"), sx = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"100\" max=\"50000\"/><span> </span></div>"), cx = /* @__PURE__ */ H("<div class=\"ks-inline\"><span> </span><input class=\"ks-input num\" type=\"number\" min=\"1\"/></div>"), lx = /* @__PURE__ */ H("<div class=\"ks-inline\"><input class=\"ks-input num\" type=\"number\" min=\"5\"/><span> </span></div>"), ux = /* @__PURE__ */ H("<div class=\"ks-note\" style=\"margin-bottom:16px\"> </div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <div class=\"rules svelte-2kdfzl\"></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <div style=\"overflow-x:auto\"><table class=\"ks-table limits svelte-2kdfzl\"><thead><tr><th> </th><th> <!></th><th> </th><th> <!></th><th> <!></th><th> <!></th><th> <!></th><th></th></tr></thead><tbody></tbody></table></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <div class=\"switchline svelte-2kdfzl\"><label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span><span> </span></label> <!></div> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <!> <!></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <!> <!> <!> <!></div> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn danger\"> </button></div> <p class=\"ks-sub\"> </p></div>", 1);
function dx(e, t) {
	gt(t, !0);
	let n = ig(t, "draft", 15), r = ig(t, "version", 3, ""), i = ig(t, "dirty", 3, !1), a = /* @__PURE__ */ N(-1), o = [
		{
			id: "allow",
			label: X("a_allow"),
			help: X("a_allow_help")
		},
		{
			id: "deny",
			label: X("a_deny"),
			help: X("a_deny_help")
		},
		{
			id: "challenge",
			label: X("a_challenge"),
			help: X("a_challenge_help")
		},
		{
			id: "weigh",
			label: X("a_weigh"),
			help: X("a_weigh_help")
		},
		{
			id: "limit",
			label: X("a_limit"),
			help: X("a_limit_help")
		}
	], s = (e) => o.find((t) => t.id === e)?.label ?? e;
	function c(e, t) {
		let r = e + t;
		if (r < 0 || r >= n().rules.length) return;
		let [i] = n().rules.splice(e, 1);
		n().rules.splice(r, 0, i), P(a, B(a) === e ? r : B(a) === r ? e : B(a), !0);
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
		return e.path_prefix?.length && t.push(X("sum_path", { paths: e.path_prefix.join(", ") })), e.path_regex && t.push(X("sum_path_regex")), e.query_regex && t.push(X("sum_query")), e.query_param_min && t.push(X("sum_param", {
			name: e.query_param_min.name,
			min: e.query_param_min.min
		})), e.user_agent_regex && t.push(X("sum_ua")), e.login_attempt && t.push(X("sum_login")), e.user_agent_missing && t.push(X("sum_no_ua")), e.cidrs?.length && t.push(X("sum_networks", { count: e.cidrs.length })), e.countries?.length && t.push(X("sum_country", { list: e.countries.join(", ") })), e.verify_dns_suffixes?.length && t.push(X("sum_dns")), e.only_under_attack && t.push(X("sum_attack")), t.length ? t.join("; ") : X("sum_every");
	}
	var m = ux(), h = I(m), g = L(h, !0), _ = R(h, 2), v = F(_), y = F(v), b = F(y), x = R(b);
	{
		let e = /* @__PURE__ */ M(() => X("rules_help"));
		Q(x, { get text() {
			return B(e);
		} });
	}
	j(y);
	var S = R(y, 2), C = L(S, !0);
	j(v);
	var w = R(v, 2);
	K(w, 22, () => n().rules, (e) => e, (e, t, r) => {
		var i = h8();
		let l;
		var m = F(i), h = F(m), g = F(h);
		J(g), me(2), j(h);
		var _ = R(h, 2), v = F(_), y = L(v, !0), b = L(R(v, 2), !0);
		j(_);
		var x = R(_, 2), S = L(x), C = R(x, 2), w = F(C), T = R(w, 2);
		j(C), j(m);
		var E = R(m, 2), D = (e) => {
			var i = m8(), s = F(i);
			{
				let e = /* @__PURE__ */ M(() => X("f_name")), n = /* @__PURE__ */ M(() => X("f_name_help"));
				$(s, {
					get label() {
						return B(e);
					},
					get help() {
						return B(n);
					},
					children: (e, n) => {
						var r = o8();
						J(r), uh(r, () => t.name, (e) => t.name = e), U(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var c = R(s, 2);
			{
				let e = /* @__PURE__ */ M(() => X("f_expl")), n = /* @__PURE__ */ M(() => X("f_expl_help"));
				$(c, {
					get label() {
						return B(e);
					},
					get help() {
						return B(n);
					},
					children: (e, n) => {
						var r = s8();
						J(r), uh(r, () => t.description, (e) => t.description = e), U(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var l = R(c, 2);
			{
				let e = /* @__PURE__ */ M(() => X("f_action")), r = /* @__PURE__ */ M(() => o.map((e) => `${e.label}: ${e.help}`).join(" "));
				$(l, {
					get label() {
						return B(e);
					},
					get help() {
						return B(r);
					},
					children: (e, r) => {
						var i = d8(), a = F(i);
						K(a, 21, () => o, (e) => e.id, (e, t) => {
							var n = c8(), r = L(n, !0), i = {};
							z(() => {
								W(r, B(t).label), i !== (i = B(t).id) && (n.value = (n.__value = i) ?? "");
							}), U(e, n);
						}), j(a), gm(a);
						var s = R(a, 2), c = (e) => {
							var n = l8(), r = I(n);
							J(r);
							var i = L(R(r), !0);
							z((e, t) => {
								Y(r, "aria-label", e), W(i, t);
							}, [() => X("suspicion_aria"), () => X("unit_points")]), uh(r, () => t.weight, (e) => t.weight = e), U(e, n);
						}, l = (e) => {
							var r = u8();
							K(r, 20, () => n().rate_limits, (e) => e, (e, t) => {
								var n = c8(), r = L(n, !0), i = {};
								z(() => {
									W(r, t.name), i !== (i = t.name) && (n.value = (n.__value = i) ?? "");
								}), U(e, n);
							}), j(r), gm(r), z((e) => Y(r, "aria-label", e), [() => X("limit_aria")]), _m(r, () => t.limit, (e) => t.limit = e), U(e, r);
						};
						G(s, (e) => {
							t.action === "weigh" ? e(c) : t.action === "limit" && e(l, 1);
						}), j(i), _m(a, () => t.action, (e) => t.action = e), U(e, i);
					},
					$$slots: { default: !0 }
				});
			}
			var p = R(l, 2);
			{
				let e = /* @__PURE__ */ M(() => X("f_prefix")), n = /* @__PURE__ */ M(() => X("f_prefix_help"));
				$(p, {
					get label() {
						return B(e);
					},
					get help() {
						return B(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ M(() => t.path_prefix ?? []), r = /* @__PURE__ */ M(() => X("prefix_label")), i = /* @__PURE__ */ M(() => X("any_page"));
							pv(e, {
								get value() {
									return B(n);
								},
								onchange: (e) => f(t, "path_prefix", e),
								rows: 2,
								get label() {
									return B(r);
								},
								get placeholder() {
									return B(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var m = R(p, 2);
			{
				let e = /* @__PURE__ */ M(() => X("f_path_re")), n = /* @__PURE__ */ M(() => X("f_path_re_help"));
				$(m, {
					get label() {
						return B(e);
					},
					get help() {
						return B(n);
					},
					children: (e, n) => {
						var r = f8();
						J(r), z((e, t) => {
							Y(r, "placeholder", e), ah(r, t);
						}, [() => X("any"), () => u(t, "path_regex")]), V("input", r, (e) => d(t, "path_regex", e.currentTarget.value)), U(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var h = R(m, 2);
			{
				let e = /* @__PURE__ */ M(() => X("f_query_re")), n = /* @__PURE__ */ M(() => X("f_query_re_help"));
				$(h, {
					get label() {
						return B(e);
					},
					get help() {
						return B(n);
					},
					children: (e, n) => {
						var r = f8();
						J(r), z((e, t) => {
							Y(r, "placeholder", e), ah(r, t);
						}, [() => X("any"), () => u(t, "query_regex")]), V("input", r, (e) => d(t, "query_regex", e.currentTarget.value)), U(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var g = R(h, 2);
			{
				let e = /* @__PURE__ */ M(() => X("f_ua_re")), n = /* @__PURE__ */ M(() => X("f_ua_re_help"));
				$(g, {
					get label() {
						return B(e);
					},
					get help() {
						return B(n);
					},
					children: (e, n) => {
						var r = f8();
						J(r), z((e, t) => {
							Y(r, "placeholder", e), ah(r, t);
						}, [() => X("any"), () => u(t, "user_agent_regex")]), V("input", r, (e) => d(t, "user_agent_regex", e.currentTarget.value)), U(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var _ = R(g, 2);
			{
				let e = /* @__PURE__ */ M(() => X("f_networks")), n = /* @__PURE__ */ M(() => X("f_networks_help"));
				$(_, {
					get label() {
						return B(e);
					},
					get help() {
						return B(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ M(() => t.cidrs ?? []), r = /* @__PURE__ */ M(() => X("f_networks")), i = /* @__PURE__ */ M(() => X("everyone"));
							pv(e, {
								get value() {
									return B(n);
								},
								onchange: (e) => f(t, "cidrs", e),
								rows: 2,
								get label() {
									return B(r);
								},
								get placeholder() {
									return B(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var v = R(_, 2);
			{
				let e = /* @__PURE__ */ M(() => X("f_dns")), n = /* @__PURE__ */ M(() => X("f_dns_help"));
				$(v, {
					get label() {
						return B(e);
					},
					get help() {
						return B(n);
					},
					children: (e, n) => {
						{
							let n = /* @__PURE__ */ M(() => t.verify_dns_suffixes ?? []), r = /* @__PURE__ */ M(() => X("dns_label")), i = /* @__PURE__ */ M(() => X("not_required"));
							pv(e, {
								get value() {
									return B(n);
								},
								onchange: (e) => f(t, "verify_dns_suffixes", e),
								rows: 2,
								get label() {
									return B(r);
								},
								get placeholder() {
									return B(i);
								}
							});
						}
					},
					$$slots: { default: !0 }
				});
			}
			var y = R(v, 2);
			{
				let e = /* @__PURE__ */ M(() => X("f_options"));
				$(y, {
					get label() {
						return B(e);
					},
					children: (e, n) => {
						var r = p8(), i = F(r), a = F(i);
						J(a);
						var o = L(R(a, 2), !0);
						j(i);
						var s = R(i, 2), c = F(s);
						J(c);
						var l = L(R(c, 2), !0);
						j(s);
						var u = R(s, 2), d = F(u);
						J(d);
						var f = L(R(d, 2), !0);
						j(u);
						var p = R(u, 2), m = F(p);
						J(m);
						var h = L(R(m, 2), !0);
						j(p), j(r), z((e, n, r, i) => {
							oh(a, !!t.user_agent_missing), W(o, e), oh(c, !!t.only_under_attack), W(l, n), oh(d, !!t.hot), W(f, r), oh(m, !!t.negate), W(h, i);
						}, [
							() => X("opt_no_ua"),
							() => X("opt_attack"),
							() => X("opt_hot"),
							() => X("opt_negate")
						]), V("change", a, (e) => t.user_agent_missing = e.currentTarget.checked), V("change", c, (e) => t.only_under_attack = e.currentTarget.checked), V("change", d, (e) => t.hot = e.currentTarget.checked), V("change", m, (e) => t.negate = e.currentTarget.checked), U(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			var b = R(y, 2), x = L(b, !0);
			j(i), z((e) => W(x, e), [() => X("delete_rule")]), V("click", b, () => function(e) {
				n().rules.splice(e, 1), P(a, -1);
			}(B(r))), U(e, i);
		};
		G(E, (e) => {
			B(a) === B(r) && e(D);
		}), j(i), z((e, o, s, c, u, d) => {
			l = q(i, 1, "rule svelte-2kdfzl", null, l, {
				off: !t.enabled,
				open: B(a) === B(r)
			}), Y(h, "title", e), Y(g, "aria-label", o), Y(_, "aria-expanded", B(a) === B(r)), W(y, t.name), W(b, s), q(x, 1, `ks-badge ${t.action === "allow" ? "ok" : t.action === "deny" ? "stop" : t.action === "challenge" ? "check" : "idle"}`), W(S, `${c ?? ""}${t.action === "weigh" ? ` ${t.weight > 0 ? "+" : ""}${t.weight ?? 0}` : ""}${t.action === "limit" ? `: ${t.limit ?? "?"}` : ""}`), w.disabled = B(r) === 0, Y(w, "aria-label", u), T.disabled = B(r) === n().rules.length - 1, Y(T, "aria-label", d);
		}, [
			() => t.enabled ? X("on") : X("off"),
			() => X("rule_enabled", { name: t.name }),
			() => p(t),
			() => s(t.action),
			() => X("move_up"),
			() => X("move_down")
		]), ph(g, () => t.enabled, (e) => t.enabled = e), V("click", _, () => P(a, B(a) === B(r) ? -1 : B(r), !0)), V("click", w, () => c(B(r), -1)), V("click", T, () => c(B(r), 1)), U(e, i);
	}), j(w), j(_);
	var T = R(_, 2), E = F(T), D = F(E), ee = F(D), te = R(ee);
	{
		let e = /* @__PURE__ */ M(() => X("limits_help"));
		Q(te, { get text() {
			return B(e);
		} });
	}
	j(D);
	var ne = R(D, 2), re = L(ne, !0);
	j(E);
	var ie = R(E, 2), ae = F(ie), oe = F(ae), se = F(oe), ce = F(se), O = L(ce, !0), le = R(ce), ue = F(le), k = R(ue);
	{
		let e = /* @__PURE__ */ M(() => X("col_requests_help"));
		Q(k, { get text() {
			return B(e);
		} });
	}
	j(le);
	var de = R(le), A = L(de, !0), fe = R(de), pe = F(fe), he = R(pe);
	{
		let e = /* @__PURE__ */ M(() => X("col_burst_help"));
		Q(he, { get text() {
			return B(e);
		} });
	}
	j(fe);
	var ge = R(fe), _e = F(ge), et = R(_e);
	{
		let e = /* @__PURE__ */ M(() => X("col_key_help"));
		Q(et, { get text() {
			return B(e);
		} });
	}
	j(ge);
	var tt = R(ge), nt = F(tt), rt = R(nt);
	{
		let e = /* @__PURE__ */ M(() => X("col_exceed_help"));
		Q(rt, { get text() {
			return B(e);
		} });
	}
	j(tt);
	var it = R(tt), at = F(it), ot = R(at);
	{
		let e = /* @__PURE__ */ M(() => X("col_mult_help"));
		Q(ot, { get text() {
			return B(e);
		} });
	}
	j(it), me(), j(se), j(oe);
	var st = R(oe);
	K(st, 22, () => n().rate_limits, (e) => e, (e, t, r) => {
		var i = g8(), a = F(i), o = F(a);
		J(o), j(a);
		var s = R(a), c = F(s);
		J(c), j(s);
		var u = R(s), d = F(u);
		J(d), j(u);
		var f = R(u), p = F(f);
		J(p), j(f);
		var m = R(f), h = F(m), g = F(h), _ = L(g, !0);
		g.value = g.__value = "ip";
		var v = R(g), y = L(v, !0);
		v.value = v.__value = "subnet", j(h), gm(h), j(m);
		var b = R(m), x = F(b), S = F(x), C = L(S, !0);
		S.value = S.__value = "challenge";
		var w = R(S), T = L(w, !0);
		w.value = w.__value = "block", j(x), gm(x), j(b);
		var E = R(b), D = F(E);
		J(D), j(E);
		var ee = R(E), te = F(ee), ne = L(te, !0);
		j(ee), j(i), z((e, t, n, r, i, a, s, l, u, f, m, g, v, b) => {
			Y(o, "aria-label", e), Y(c, "aria-label", t), Y(d, "aria-label", n), Y(p, "aria-label", r), Y(h, "aria-label", i), W(_, a), W(y, s), Y(x, "aria-label", l), W(C, u), W(T, f), Y(D, "aria-label", m), te.disabled = g, Y(te, "title", v), W(ne, b);
		}, [
			() => X("limit_name"),
			() => X("requests_aria"),
			() => X("period_aria"),
			() => X("burst_aria"),
			() => X("key_aria"),
			() => X("per_address"),
			() => X("per_network"),
			() => X("exceed_aria"),
			() => X("exceed_check"),
			() => X("exceed_slow"),
			() => X("mult_aria"),
			() => l(t.name),
			() => l(t.name) ? X("limit_in_use") : X("delete"),
			() => X("delete_btn")
		]), uh(o, () => t.name, (e) => t.name = e), uh(c, () => t.requests, (e) => t.requests = e), uh(d, () => t.per_secs, (e) => t.per_secs = e), uh(p, () => t.burst, (e) => t.burst = e), _m(h, () => t.key, (e) => t.key = e), _m(x, () => t.on_exceed, (e) => t.on_exceed = e), uh(D, () => t.verified_multiplier, (e) => t.verified_multiplier = e), V("click", te, () => function(e) {
			n().rate_limits.splice(e, 1);
		}(B(r))), U(e, i);
	}), j(st), j(ae), j(ie), j(T);
	var ct = R(T, 2), lt = F(ct), ut = L(F(lt), !0);
	j(lt);
	var dt = R(lt, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_check_at")), t = /* @__PURE__ */ M(() => X("f_check_at_help"));
		$(dt, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = _8(), i = F(r);
				J(i);
				var a = L(R(i), !0);
				j(r), z((e) => W(a, e), [() => X("unit_points")]), uh(i, () => n().policy.challenge_threshold, (e) => n(n().policy.challenge_threshold = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var ft = R(dt, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_block_at")), t = /* @__PURE__ */ M(() => X("f_block_at_help"));
		$(ft, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = _8(), i = F(r);
				J(i);
				var a = L(R(i), !0);
				j(r), z((e) => W(a, e), [() => X("unit_points")]), uh(i, () => n().policy.deny_threshold, (e) => n(n().policy.deny_threshold = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	j(ct);
	var pt = R(ct, 2), mt = F(pt), ht = L(F(mt), !0);
	j(mt);
	var en = R(mt, 2), tn = F(en), nn = F(tn);
	J(nn);
	var rn = L(R(nn, 2), !0);
	j(tn);
	var an = R(tn, 2);
	{
		let e = /* @__PURE__ */ M(() => X("cf_help"));
		Q(an, { get text() {
			return B(e);
		} });
	}
	j(en);
	var on = R(en, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_proxies")), t = /* @__PURE__ */ M(() => X("f_proxies_help"));
		$(on, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				{
					let t = /* @__PURE__ */ M(() => X("f_proxies"));
					pv(e, {
						rows: 2,
						get label() {
							return B(t);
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
	var sn = R(on, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_v4")), t = /* @__PURE__ */ M(() => X("f_v4_help"));
		$(sn, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = ex(), i = R(F(r));
				J(i), j(r), uh(i, () => n().client_ip.ipv4_subnet, (e) => n(n().client_ip.ipv4_subnet = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var cn = R(sn, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_v6")), t = /* @__PURE__ */ M(() => X("f_v6_help"));
		$(cn, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = tx(), i = R(F(r));
				J(i), j(r), uh(i, () => n().client_ip.ipv6_subnet, (e) => n(n().client_ip.ipv6_subnet = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	j(pt);
	var ln = R(pt, 2), un = F(ln), dn = L(F(un), !0);
	j(un);
	var fn = R(un, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_diff")), t = /* @__PURE__ */ M(() => X("f_diff_help"));
		$(fn, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = nx();
				J(r), uh(r, () => n().challenge.difficulty, (e) => n(n().challenge.difficulty = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var pn = R(fn, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_attack_diff")), t = /* @__PURE__ */ M(() => X("f_attack_diff_help"));
		$(pn, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = nx();
				J(r), uh(r, () => n().challenge.attack_difficulty, (e) => n(n().challenge.attack_difficulty = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var mn = R(pn, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_bind")), t = /* @__PURE__ */ M(() => X("f_bind_help"));
		$(mn, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = rx(), i = F(r), a = L(i, !0);
				i.value = i.__value = "subnet";
				var o = R(i), s = L(o, !0);
				o.value = o.__value = "ip";
				var c = R(o), l = L(c, !0);
				c.value = c.__value = "none", j(r), gm(r), z((e, t, n) => {
					W(a, e), W(s, t), W(l, n);
				}, [
					() => X("bind_subnet"),
					() => X("bind_ip"),
					() => X("bind_none")
				]), _m(r, () => n().challenge.bind, (e) => n(n().challenge.bind = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var hn = R(mn, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_solve_ttl")), t = /* @__PURE__ */ M(() => X("f_solve_ttl_help"));
		$(hn, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = ix(), i = F(r);
				J(i);
				var a = L(R(i), !0);
				j(r), z((e) => W(a, e), [() => X("unit_seconds")]), uh(i, () => n().challenge.challenge_ttl_secs, (e) => n(n().challenge.challenge_ttl_secs = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var gn = R(hn, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_cookie")), t = /* @__PURE__ */ M(() => X("f_cookie_help"));
		$(gn, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = ax();
				J(r), uh(r, () => n().challenge.cookie_name, (e) => n(n().challenge.cookie_name = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	j(ln);
	var _n = R(ln, 2), er = F(_n), tr = L(F(er), !0);
	j(er);
	var nr = R(er, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_hold")), t = /* @__PURE__ */ M(() => X("f_hold_help"));
		$(nr, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = ox(), i = F(r);
				J(i);
				var a = L(R(i), !0);
				j(r), z((e) => W(a, e), [() => X("unit_seconds")]), uh(i, () => n().adaptive.hold_secs, (e) => n(n().adaptive.hold_secs = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var rr = R(nr, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_feed")), t = /* @__PURE__ */ M(() => X("f_feed_help"));
		$(rr, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = sx(), i = F(r);
				J(i);
				var a = L(R(i), !0);
				j(r), z((e) => W(a, e), [() => X("unit_events")]), uh(i, () => n().events.capacity, (e) => n(n().events.capacity = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var ir = R(rr, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_sample")), t = /* @__PURE__ */ M(() => X("f_sample_help"));
		$(ir, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = cx(), i = F(r), a = L(i, !0), o = R(i);
				J(o), j(r), z((e) => W(a, e), [() => X("one_in")]), uh(o, () => n().events.allow_sample, (e) => n(n().events.allow_sample = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var ar = R(ir, 2);
	{
		let e = /* @__PURE__ */ M(() => X("f_timeout")), t = /* @__PURE__ */ M(() => X("f_timeout_help"));
		$(ar, {
			get label() {
				return B(e);
			},
			get help() {
				return B(t);
			},
			children: (e, t) => {
				var r = lx(), i = F(r);
				J(i);
				var a = L(R(i), !0);
				j(r), z((e) => W(a, e), [() => X("unit_seconds")]), uh(i, () => n().server.upstream_timeout_secs, (e) => n(n().server.upstream_timeout_secs = e, !0)), U(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	j(_n);
	var or = R(_n, 2);
	a8(or, {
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
	var sr = R(or, 2), cr = F(sr), lr = F(cr), ur = L(lr, !0), dr = R(lr, 2), fr = L(dr, !0);
	j(cr);
	var pr = L(R(cr, 2), !0);
	j(sr), z((e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, _, v, y, x) => {
		W(g, e), W(b, `${t ?? ""} `), W(C, n), W(ee, `${r ?? ""} `), W(re, i), W(O, a), W(ue, `${o ?? ""} `), W(A, s), W(pe, `${c ?? ""} `), W(_e, `${l ?? ""} `), W(nt, `${u ?? ""} `), W(at, `${d ?? ""} `), W(ut, f), W(ht, p), W(rn, m), W(dn, h), W(tr, _), W(ur, v), W(fr, y), W(pr, x);
	}, [
		() => X("adv_intro"),
		() => X("rules"),
		() => X("add_rule"),
		() => X("limits_title"),
		() => X("add_limit"),
		() => X("col_name"),
		() => X("col_requests"),
		() => X("col_every"),
		() => X("col_burst"),
		() => X("col_key"),
		() => X("col_exceed"),
		() => X("col_mult"),
		() => X("points_title"),
		() => X("real_ip"),
		() => X("cf"),
		() => X("check_details"),
		() => X("other"),
		() => X("start_over"),
		() => X("load_recommended"),
		() => X("start_over_text")
	]), V("click", S, function() {
		n().rules.push({
			name: "new-rule-" + (n().rules.length + 1),
			description: "",
			enabled: !1,
			action: "weigh",
			weight: 5
		}), P(a, n().rules.length - 1);
	}), V("click", ne, function() {
		n().rate_limits.push({
			name: "limit-" + (n().rate_limits.length + 1),
			requests: 60,
			per_secs: 60,
			burst: 30,
			key: "ip",
			on_exceed: "challenge",
			verified_multiplier: 3
		});
	}), ph(nn, () => n().client_ip.cloudflare, (e) => n(n().client_ip.cloudflare = e, !0)), V("click", dr, function(...e) {
		t.reset?.apply(this, e);
	}), U(e, m), _t();
}
of([
	"click",
	"input",
	"change"
]);
// src/Setup.svelte
var fx = /* @__PURE__ */ H("<nav class=\"ks-card guides svelte-1wxc8fs\"><p> </p> <div class=\"ks-inline\"><a class=\"ks-btn primary\" target=\"_blank\" rel=\"noopener\"> </a> <a class=\"ks-btn\" target=\"_blank\" rel=\"noopener\"> </a></div></nav>"), px = /* @__PURE__ */ H("<div class=\"ks-empty\"> </div>"), mx = /* @__PURE__ */ H("<div class=\"ks-note error\" style=\"margin-bottom:14px\"> </div>"), hx = /* @__PURE__ */ H("<div class=\"ks-note good\" style=\"margin-bottom:14px\"> </div>"), gx = /* @__PURE__ */ H("<p class=\"bad svelte-1wxc8fs\"> </p>"), _x = /* @__PURE__ */ H("<p> <code class=\"ks-code\"> </code></p>"), e5 = /* @__PURE__ */ H("<p> </p> <button type=\"button\" class=\"ks-btn primary\"> </button>", 1), t5 = /* @__PURE__ */ H("<span class=\"ks-badge ok\"> </span>"), n5 = /* @__PURE__ */ H("<span class=\"ks-badge stop\"> </span>"), r5 = /* @__PURE__ */ H("<p class=\"target svelte-1wxc8fs\"> <!></p> <p> </p> <div class=\"cmd svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small svelte-1wxc8fs\"> </button> <pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div> <p class=\"ks-sub\"> </p>", 1), i5 = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn primary\"> </button>"), a5 = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn\"> </button>"), o5 = /* @__PURE__ */ H("<p class=\"ks-note good\" role=\"status\" style=\"margin-top:12px\"> </p>"), s5 = /* @__PURE__ */ H("<p class=\"ks-note warn\" style=\"margin-top:12px\"> </p>"), c5 = /* @__PURE__ */ H("<p> </p> <div class=\"cmd svelte-1wxc8fs\"><button type=\"button\" class=\"ks-btn small svelte-1wxc8fs\"> </button> <pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div>", 1), l5 = /* @__PURE__ */ H("<p class=\"ks-sub\"> </p>"), u5 = /* @__PURE__ */ H("<!> <!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <p class=\"ks-sub\" style=\"margin-bottom:6px\"> </p> <ol class=\"steps svelte-1wxc8fs\"><li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> <!></h3> <!></div></li> <li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> <!></h3> <ul class=\"checks svelte-1wxc8fs\"><li> </li> <li> </li> <li> </li></ul> <!></div></li> <li><div class=\"mark svelte-1wxc8fs\" aria-hidden=\"true\"> </div> <div class=\"body svelte-1wxc8fs\"><h3 class=\"svelte-1wxc8fs\"> </h3> <p> </p></div></li></ol></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2></div> <table class=\"ks-table\"><tbody><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr><tr><td> </td><td> </td></tr></tbody></table> <div class=\"ks-inline\" style=\"margin-top:14px\"><!> <!> <!></div> <!> <p class=\"ks-sub\" style=\"margin-top:12px\"> </p></div> <div class=\"ks-card emergency svelte-1wxc8fs\"><div class=\"ks-card-head\"><h2> <!></h2> <button type=\"button\" class=\"ks-btn small\"> </button></div> <p> </p> <div class=\"cmd svelte-1wxc8fs\"><pre tabindex=\"0\" class=\"svelte-1wxc8fs\"> </pre></div></div> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn\"> </button></div> <!></div>", 1), d5 = /* @__PURE__ */ H("<!> <!>", 1);
function f5(e, t) {
	gt(t, !0);
	let n = ig(t, "version", 3, ""), r = ig(t, "guides", 3, ""), i = /* @__PURE__ */ N(""), a = /* @__PURE__ */ N(""), o = /* @__PURE__ */ N(""), s = /* @__PURE__ */ N(""), c = /* @__PURE__ */ N(!1), l = /* @__PURE__ */ M(() => t.setup?.status), u = /* @__PURE__ */ M(() => B(l) && B(l).bundled_version && B(l).installed_version && B(l).bundled_version !== B(l).installed_version), d = /* @__PURE__ */ M(() => B(l) && B(l).running && B(l).running_version && B(l).installed_version && B(l).running_version !== B(l).installed_version);
	async function f(e, n, r) {
		P(i, e, !0), P(a, ""), P(o, "");
		try {
			let e = await hg(n);
			P(o, r(e), !0), await new Promise((e) => setTimeout(e, 1500)), await t.reload();
		} catch (e) {
			P(a, e.message, !0);
		} finally {
			P(i, "");
		}
	}
	let p = () => f("deploy", "/setup/deploy", (e) => X(e.restarted ? "deployed_running" : "deployed", { version: e.version })), m = () => f("rollback", "/setup/rollback", (e) => X("rolled_back", { version: e.version })), h = () => f("restart", "/setup/restart", () => X("restarted"));
	async function g() {
		P(i, "check"), P(a, ""), await t.reload(), P(i, "");
	}
	async function _(e, t) {
		try {
			await navigator.clipboard.writeText(t), P(s, e, !0), setTimeout(() => P(s, ""), 2500);
		} catch {
			P(a, X("copy_failed"), !0);
		}
	}
	var v = d5(), y = I(v), b = (e) => {
		var t = fx(), n = F(t), i = L(n, !0), a = R(n, 2), o = F(a), s = L(o, !0), c = R(o, 2), l = L(c, !0);
		j(a), j(t), z((e, n, a, u) => {
			Y(t, "aria-label", e), W(i, n), Y(o, "href", r() + "quick-start"), W(s, a), Y(c, "href", r() + "owners-manual"), W(l, u);
		}, [
			() => X("guides"),
			() => X("guides_text"),
			() => X("guide_quick"),
			() => X("guide_manual")
		]), U(e, t);
	};
	G(y, (e) => {
		r() && e(b);
	});
	var x = R(y, 2), S = (e) => {
		var t = px(), n = L(t, !0);
		z((e) => W(n, e), [() => X("checking_server")]), U(e, t);
	}, C = (e) => {
		var r = u5(), f = I(r), v = (e) => {
			var t = mx(), n = L(t, !0);
			z(() => W(n, B(a))), U(e, t);
		};
		G(f, (e) => {
			B(a) && e(v);
		});
		var y = R(f, 2), b = (e) => {
			var t = hx(), n = L(t, !0);
			z(() => W(n, B(o))), U(e, t);
		};
		G(y, (e) => {
			B(o) && e(b);
		});
		var x = R(y, 2), S = F(x), C = F(S), w = L(C, !0), T = R(C, 2), E = L(T, !0);
		j(S);
		var D = R(S, 2), ee = L(D, !0), te = R(D, 2), ne = F(te);
		let re;
		var ie = F(ne), ae = L(ie, !0), oe = R(ie, 2), se = F(oe), ce = F(se), O = R(ce);
		{
			let e = /* @__PURE__ */ M(() => X("step_install_help"));
			Q(O, { get text() {
				return B(e);
			} });
		}
		j(se);
		var le = R(se, 2), ue = (e) => {
			var t = gx(), n = L(t, !0);
			z((e) => W(n, e), [() => X("unsupported_arch")]), U(e, t);
		}, k = (e) => {
			var t = gx(), n = L(t, !0);
			z((e) => W(n, e), [() => X("no_binary", { arch: B(l).arch })]), U(e, t);
		}, de = (e) => {
			var t = _x(), n = F(t), r = L(R(n), !0);
			j(t), z((e) => {
				W(n, `${e ?? ""} `), W(r, B(l).state_dir);
			}, [() => X("installed_in", { version: B(l).installed_version })]), U(e, t);
		}, A = (e) => {
			var t = e5(), n = I(t), r = L(n, !0), a = R(n, 2), o = L(a, !0);
			z((e, t) => {
				W(r, e), a.disabled = B(i) !== "", W(o, t);
			}, [() => X("not_installed_yet"), () => B(i) === "deploy" ? X("installing") : X("install_now")]), V("click", a, p), U(e, t);
		};
		G(le, (e) => {
			B(l).arch ? B(l).bundled_version ? B(l).installed_version ? e(de, 2) : e(A, -1) : e(k, 1) : e(ue);
		}), j(oe), j(ne);
		var fe = R(ne, 2);
		let pe;
		var me = F(fe), he = L(me, !0), ge = R(me, 2), _e = F(ge), et = F(_e), tt = R(et);
		{
			let e = /* @__PURE__ */ M(() => X("step_connect_help"));
			Q(tt, { get text() {
				return B(e);
			} });
		}
		j(_e);
		var nt = R(_e, 2), rt = F(nt);
		let it;
		var at = L(rt, !0), ot = R(rt, 2);
		let st;
		var ct = L(ot, !0), lt = R(ot, 2);
		let ut;
		var dt = L(lt, !0);
		j(nt);
		var ft = R(nt, 2), pt = (e) => {
			var n = r5(), r = I(n), i = F(r), a = R(i), o = (e) => {
				var t = t5(), n = L(t, !0);
				z((e) => W(n, e), [() => X("in_koha_list")]), U(e, t);
			}, c = (e) => {
				var t = n5(), n = L(t, !0);
				z((e) => W(n, e), [() => X("not_in_koha_list")]), U(e, t);
			};
			G(a, (e) => {
				B(l).instance_listed === 1 ? e(o) : B(l).instance_listed === 0 && e(c, 1);
			}), j(r);
			var u = R(r, 2), d = L(u, !0), f = R(u, 2), p = F(f), m = L(p, !0), h = L(R(p, 2), !0);
			j(f);
			var g = L(R(f, 2), !0);
			z((e, n, r, a) => {
				W(i, `${e ?? ""} `), W(d, n), W(m, r), W(h, t.setup.setup_commands), W(g, a);
			}, [
				() => X("commands_for", { instance: B(l).instance }),
				() => X("ask_admin"),
				() => B(s) === "setup" ? X("copied") : X("copy"),
				() => X("then_check")
			]), V("click", p, () => _("setup", t.setup.setup_commands)), U(e, n);
		};
		G(ft, (e) => {
			B(l).running && B(l).apache_enabled === 1 || e(pt);
		}), j(ge), j(fe);
		var mt = R(fe, 2);
		let ht;
		var gt = F(mt), _t = L(gt, !0), en = R(gt, 2), tn = F(en), nn = L(tn, !0), rn = L(R(tn, 2), !0);
		j(en), j(mt), j(te), j(x);
		var an = R(x, 2), on = F(an), sn = L(F(on), !0);
		j(on);
		var cn = R(on, 2), ln = F(cn), un = F(ln), dn = F(un), fn = L(dn, !0), pn = L(R(dn), !0);
		j(un);
		var mn = R(un), hn = F(mn), gn = L(hn, !0), _n = L(R(hn), !0);
		j(mn);
		var er = R(mn), tr = F(er), nr = L(tr, !0), rr = L(R(tr), !0);
		j(er);
		var ir = R(er), ar = F(ir), or = L(ar, !0), sr = L(R(ar), !0);
		j(ir), j(ln), j(cn);
		var cr = R(cn, 2), lr = F(cr), ur = (e) => {
			var t = i5(), n = L(t, !0);
			z((e) => {
				t.disabled = B(i) !== "", W(n, e);
			}, [() => B(i) === "deploy" ? X("updating") : X("update_to", { version: B(l).bundled_version })]), V("click", t, p), U(e, t);
		};
		G(lr, (e) => {
			B(u) && !t.setup.updating && e(ur);
		});
		var dr = R(lr, 2), fr = (e) => {
			var t = a5(), n = L(t, !0);
			z((e) => {
				t.disabled = B(i) !== "", W(n, e);
			}, [() => B(i) === "restart" ? X("restarting") : X("restart")]), V("click", t, h), U(e, t);
		};
		G(dr, (e) => {
			B(l).running && !t.setup.updating && e(fr);
		});
		var pr = R(dr, 2), mr = (e) => {
			var t = a5(), n = L(t, !0);
			z((e) => {
				t.disabled = B(i) !== "", W(n, e);
			}, [() => B(i) === "rollback" ? X("going_back") : X("go_back_to", { version: B(l).previous_version })]), V("click", t, m), U(e, t);
		};
		G(pr, (e) => {
			B(l).previous_version && e(mr);
		}), j(cr);
		var hr = R(cr, 2), gr = (e) => {
			var t = o5(), n = L(t, !0);
			z((e) => W(n, e), [() => X("gk_updating", { version: B(l).installed_version })]), U(e, t);
		}, _r = (e) => {
			var t = s5(), n = L(t);
			z((e, t) => W(n, `${e ?? ""} ${t ?? ""}`), [() => X("running_old", {
				installed: B(l).installed_version,
				running: B(l).running_version
			}), () => X("choose_restart")]), U(e, t);
		};
		G(hr, (e) => {
			t.setup.updating ? e(gr) : B(d) && e(_r, 1);
		});
		var ei = L(R(hr, 2), !0);
		j(an);
		var ti = R(an, 2), ni = F(ti), ri = F(ni), ii = F(ri), ai = R(ii);
		{
			let e = /* @__PURE__ */ M(() => X("locked_out_help"));
			Q(ai, { get text() {
				return B(e);
			} });
		}
		j(ri);
		var oi = R(ri, 2), si = L(oi, !0);
		j(ni);
		var ci = R(ni, 2), li = L(ci, !0), ui = R(ci, 2), di = L(F(ui), !0);
		j(ui), j(ti);
		var fi = R(ti, 2), pi = F(fi), mi = F(pi), N = L(mi, !0), hi = R(mi, 2), gi = L(hi, !0);
		j(pi);
		var _i = R(pi, 2), ea = (e) => {
			var n = c5(), r = I(n), i = L(r, !0), a = R(r, 2), o = F(a), c = L(o, !0), l = L(R(o, 2), !0);
			j(a), z((e, n) => {
				W(i, e), W(c, n), W(l, t.setup.removal_commands);
			}, [() => X("removal_text"), () => B(s) === "remove" ? X("copied") : X("copy")]), V("click", o, () => _("remove", t.setup.removal_commands)), U(e, n);
		}, ta = (e) => {
			var t = l5(), n = L(t, !0);
			z((e) => W(n, e), [() => X("removal_note")]), U(e, t);
		};
		G(_i, (e) => {
			B(c) ? e(ea) : e(ta, -1);
		}), j(fi), z((e, r, a, o, s, u, d, f, p, m, h, g, _, v, y, b, x, S, C, D, te, ie, oe, se) => {
			W(w, e), T.disabled = B(i) !== "", W(E, r), W(ee, a), re = q(ne, 1, "svelte-1wxc8fs", null, re, { done: B(l).installed_version }), W(ae, B(l).installed_version ? "\u2713" : "1"), W(ce, `${o ?? ""} `), pe = q(fe, 1, "svelte-1wxc8fs", null, pe, { done: B(l).running && B(l).apache_enabled !== 0 }), W(he, B(l).running && B(l).apache_enabled !== 0 ? "\u2713" : "2"), W(et, `${s ?? ""} `), it = q(rt, 1, "svelte-1wxc8fs", null, it, { ok: B(l).plack_socket }), W(at, u), st = q(ot, 1, "svelte-1wxc8fs", null, st, { ok: B(l).running }), W(ct, d), ut = q(lt, 1, "svelte-1wxc8fs", null, ut, {
				ok: B(l).apache_enabled === 1,
				unknown: B(l).apache_enabled == null
			}), W(dt, f), ht = q(mt, 1, "svelte-1wxc8fs", null, ht, { done: B(l).live?.mode === "enforce" }), W(_t, B(l).live?.mode === "enforce" ? "\u2713" : "3"), W(nn, p), W(rn, m), W(sn, h), W(fn, g), W(pn, t.setup.plugin_version || n()), W(gn, _), W(_n, v), W(nr, y), W(rr, b), W(or, x), W(sr, S), W(ei, C), W(ii, `${D ?? ""} `), W(si, te), W(li, ie), W(di, t.setup.emergency_commands), W(N, oe), Y(hi, "aria-expanded", B(c)), W(gi, se);
		}, [
			() => X("setup_title", { instance: B(l).instance }),
			() => B(i) === "check" ? X("checking") : X("check_again"),
			() => X("only_this"),
			() => X("step_install"),
			() => X("step_connect"),
			() => B(l).plack_socket ? X("plack_ok") : X("plack_bad"),
			() => B(l).running ? X("svc_ok") : X("svc_bad"),
			() => B(l).apache_enabled === 1 ? X("apache_ok") : B(l).apache_enabled === 0 ? X("apache_bad") : X("apache_unknown"),
			() => X("step_watch"),
			() => X("step_watch_text"),
			() => X("versions"),
			() => X("v_plugin"),
			() => X("v_bundled"),
			() => B(l).bundled_version ?? X("none_for_server"),
			() => X("v_installed"),
			() => B(l).installed_version ?? X("not_installed"),
			() => X("v_running"),
			() => B(l).running ? B(l).running_version ?? X("unknown") : X("not_running"),
			() => X("updates_note"),
			() => X("locked_out"),
			() => B(s) === "emergency" ? X("copied") : X("copy"),
			() => X("locked_out_text"),
			() => X("removing"),
			() => B(c) ? X("hide") : X("show_removal")
		]), V("click", T, g), V("click", oi, () => _("emergency", t.setup.emergency_commands)), V("click", hi, () => P(c, !B(c))), U(e, r);
	};
	G(x, (e) => {
		t.setup ? e(C, -1) : e(S);
	}), U(e, v), _t();
}
of(["click"]);
// src/lib/ai.js
async function p5(e, { every: t = 2500, limit: n = 3e5 } = {}) {
	let r = await hg("/ai/report", {
		secs: e,
		lang: cg
	}), i = Date.now() + n;
	for (; Date.now() < i;) {
		await new Promise((e) => setTimeout(e, t));
		let e = await mg("/ai/report?id=" + encodeURIComponent(r.id));
		if (e.status === "done") return {
			...m5(e.report, r.labels),
			from: r.from,
			to: r.to,
			requests: r.requests,
			compared: r.compared
		};
	}
	throw Error(X("ai_slow"));
}
function m5(e, t) {
	let n = (e) => e.replace(/\b(?:ADDR|NET)-\d+\b/g, (e) => t[e] ?? e);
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
		recommendations: e.recommendations.map((e) => ({
			...e,
			reason: n(e.reason)
		}))
	};
}
var h5 = {
	"catalog-check": "sw_catalog_check",
	"ai-crawlers": "sw_ai",
	"verified-search-engines": "sw_search_engines",
	"scripted-clients": "sw_scripted",
	"no-user-agent": "sw_no_ua",
	"browser-headers": "sw_browser_headers",
	"facet-explosion": "sw_facets",
	"deep-paging": "sw_deep_paging",
	"login-rate": "sw_logins"
}, g5 = {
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
}, _5 = (e) => X(e.startsWith("rule:") ? h5[e.slice(5)] : g5[e]);
function e7(e, t) {
	return e === "mode" ? X({
		monitor: "mode_monitor",
		enforce: "mode_enforce"
	}[t] ?? "mode_off") : e === "injection" || e === "probes" || e === "known_bad" ? X({
		watch: "mode_monitor",
		check: "kb_check",
		block: "inj_block"
	}[t] ?? "mode_off") : e === "strictness" ? `${t} (${X(`profile_${t}`)})` : e.endsWith("_country") ? `${ey(t)} (${t})` : t === "on" || t === "off" ? X(`ai_${t}`) : Number(t).toLocaleString();
}
function t7(e, t) {
	for (let { setting: n, value: r } of [...t].sort((e, t) => (t.setting === "strictness") - (e.setting === "strictness"))) {
		let t = r === "on", i = Number(r);
		if (n === "mode") e.server.mode = r;
		else if (n === "strictness") h4(e, i);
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
var n7 = /* @__PURE__ */ H("<p class=\"ks-sub\"> </p>"), r7 = /* @__PURE__ */ H("<span class=\"ks-sub\"> </span>"), i7 = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn small danger\"> </button>"), a7 = /* @__PURE__ */ H("<span class=\"addr svelte-taggyn\"><button type=\"button\" class=\"ks-btn link ks-mono\"> </button> <!></span>"), o7 = /* @__PURE__ */ H("<div class=\"addrs svelte-taggyn\"></div>"), s7 = /* @__PURE__ */ H("<li><div class=\"line svelte-taggyn\"><strong> </strong><span> </span></div> <p class=\"svelte-taggyn\"> </p> <!></li>"), c7 = /* @__PURE__ */ H("<p class=\"ks-note error\" role=\"alert\"> </p>"), l7 = /* @__PURE__ */ H("<input type=\"checkbox\" class=\"svelte-taggyn\"/>"), u7 = /* @__PURE__ */ H(" <span aria-hidden=\"true\">\u2192</span> ", 1), d7 = /* @__PURE__ */ H("<li class=\"svelte-taggyn\"><label class=\"svelte-taggyn\"><!> <span><strong> </strong> <span class=\"change svelte-taggyn\"><!><b class=\"svelte-taggyn\"> </b></span> <span class=\"why svelte-taggyn\"> </span></span></label></li>"), f7 = /* @__PURE__ */ H("<p class=\"go svelte-taggyn\"><button type=\"button\" class=\"ks-btn primary\"> </button> <span class=\"ks-sub\"> </span></p>"), p7 = /* @__PURE__ */ H("<ul class=\"recs svelte-taggyn\"></ul> <!>", 1), m7 = /* @__PURE__ */ H("<section aria-label=\"Ai Log Analysis\"><div class=\"ks-card-head svelte-taggyn\"><span> </span> <span class=\"ks-sub\"> </span> <button type=\"button\" class=\"ks-btn small close svelte-taggyn\"> </button></div> <h2 class=\"headline svelte-taggyn\"> </h2> <p class=\"summary svelte-taggyn\"> </p> <!> <h3 class=\"svelte-taggyn\"> </h3> <!> <ul class=\"svelte-taggyn\"></ul> <!> <h3 class=\"svelte-taggyn\"> </h3> <!> <p class=\"foot svelte-taggyn\"> </p></section>");
function h7(e, t) {
	gt(t, !0);
	let n = {
		calm: "ok",
		watch: "check",
		act: "stop"
	}, r = {
		low: "idle",
		medium: "check",
		high: "stop"
	}, i = /* @__PURE__ */ N(oa([])), a = /* @__PURE__ */ N(oa([])), o = /* @__PURE__ */ N(""), s = /* @__PURE__ */ M(() => t.report.recommendations.filter((e) => !B(i).includes(e))), c = (e) => (/* @__PURE__ */ new Date(e * 1e3)).toLocaleString(void 0, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit"
	}), l = (e) => P(i, B(i).includes(e) ? B(i).filter((t) => t !== e) : [...B(i), e], !0);
	async function u(e) {
		P(o, "");
		try {
			await hg("/bans", {
				target: e,
				ttl_secs: 86400,
				reason: X("ban_reason")
			}), P(a, [...B(a), e], !0);
		} catch (e) {
			P(o, e.message, !0);
		}
	}
	var d = m7(), f = F(d), p = F(f), m = L(p, !0), h = R(p, 2), g = L(h, !0), _ = R(h, 2), v = L(_, !0);
	j(f);
	var y = R(f, 2), b = L(y, !0), x = R(y, 2), S = L(x, !0), C = R(x, 2), w = (e) => {
		var t = n7(), n = L(t, !0);
		z((e) => W(n, e), [() => X("ai_not_compared")]), U(e, t);
	};
	G(C, (e) => {
		t.report.compared || e(w);
	});
	var T = R(C, 2), E = L(T, !0), D = R(T, 2), ee = (e) => {
		var t = n7(), n = L(t, !0);
		z((e) => W(n, e), [() => X("ai_no_findings")]), U(e, t);
	};
	G(D, (e) => {
		t.report.findings.length || e(ee);
	});
	var te = R(D, 2);
	K(te, 21, () => t.report.findings, hp, (e, n) => {
		var i = s7(), o = F(i), s = F(o), c = L(s, !0), l = R(s), d = L(l, !0);
		j(o);
		var f = R(o, 2), p = L(f, !0), m = R(f, 2), h = (e) => {
			var r = o7();
			K(r, 20, () => B(n).addresses, (e) => e, (e, n) => {
				var r = a7(), i = F(r), o = L(i, !0), s = R(i, 2), c = (e) => {
					var t = r7(), n = L(t, !0);
					z((e) => W(n, e), [() => X("ai_blocked")]), U(e, t);
				}, l = /* @__PURE__ */ M(() => B(a).includes(n)), d = (e) => {
					var t = i7(), r = L(t, !0);
					z((e, n) => {
						Y(t, "title", e), W(r, n);
					}, [() => X("block24_title"), () => X("block24")]), V("click", t, () => u(n)), U(e, t);
				}, f = /* @__PURE__ */ M(() => !n.includes("/"));
				G(s, (e) => {
					B(l) ? e(c) : B(f) && e(d, 1);
				}), j(r), z(() => W(o, n)), V("click", i, () => t.showAddress(n)), U(e, r);
			}), j(r), U(e, r);
		};
		G(m, (e) => {
			B(n).addresses.length && e(h);
		}), j(i), z((e) => {
			q(i, 1, lp(r[B(n).severity]), "svelte-taggyn"), W(c, B(n).title), q(l, 1, `ks-badge ${r[B(n).severity] ?? ""}`, "svelte-taggyn"), W(d, e), W(p, B(n).detail);
		}, [() => X(`ai_kind_${B(n).kind}`)]), U(e, i);
	}), j(te);
	var ne = R(te, 2), re = (e) => {
		var t = c7(), n = L(t, !0);
		z(() => W(n, B(o))), U(e, t);
	};
	G(ne, (e) => {
		B(o) && e(re);
	});
	var ie = R(ne, 2), ae = L(ie, !0), oe = R(ie, 2), se = (e) => {
		var t = n7(), n = L(t, !0);
		z((e) => W(n, e), [() => X("ai_no_recommendations")]), U(e, t);
	}, ce = (e) => {
		var n = p7(), r = I(n);
		K(r, 21, () => t.report.recommendations, hp, (e, n) => {
			var r = d7(), a = F(r), o = F(a), s = (e) => {
				var t = l7();
				J(t), z((e) => oh(t, e), [() => !B(i).includes(B(n))]), V("change", t, () => l(B(n))), U(e, t);
			};
			G(o, (e) => {
				t.review && e(s);
			});
			var c = R(o, 2), u = F(c), d = L(u, !0), f = R(u, 2), p = F(f), m = (e) => {
				var t = u7(), r = I(t), i = R(r, 2, !0);
				i.nodeValue = " ", z((e) => W(r, `${e ?? ""} `), [() => e7(B(n).setting, B(n).current)]), U(e, t);
			};
			G(p, (e) => {
				B(n).current && e(m);
			});
			var h = L(R(p), !0);
			j(f);
			var g = L(R(f, 2), !0);
			j(c), j(a), j(r), z((e, t) => {
				W(d, e), W(h, t), W(g, B(n).reason);
			}, [() => _5(B(n).setting), () => e7(B(n).setting, B(n).value)]), U(e, r);
		}), j(r);
		var a = R(r, 2), o = (e) => {
			var n = f7(), r = F(n), i = L(r, !0), a = L(R(r, 2), !0);
			j(n), z((e, t) => {
				r.disabled = !B(s).length, W(i, e), W(a, t);
			}, [() => X("ai_review"), () => X("ai_review_note")]), V("click", r, () => t.review(at(B(s)))), U(e, n);
		};
		G(a, (e) => {
			t.review && e(o);
		}), U(e, n);
	};
	G(oe, (e) => {
		t.report.recommendations.length ? e(ce, -1) : e(se);
	});
	var O = L(R(oe, 2));
	j(d), z((e, r, i, a, o, s, c) => {
		q(d, 1, `ks-card ai ${n[t.report.verdict] ?? ""}`, "svelte-taggyn"), q(p, 1, `ks-badge ${n[t.report.verdict] ?? ""}`, "svelte-taggyn"), W(m, e), W(g, r), W(v, i), W(b, t.report.headline), W(S, t.report.summary), W(E, a), W(ae, o), W(O, `${s ?? ""} ${c ?? ""}`);
	}, [
		() => X(`ai_verdict_${t.report.verdict}`),
		() => X("ai_period", {
			from: c(t.report.from),
			to: c(t.report.to),
			count: Z(t.report.requests)
		}),
		() => X("ai_close"),
		() => X("ai_findings"),
		() => X("ai_recommendations"),
		() => X("ai_caution"),
		() => X("ai_sent")
	]), V("click", _, function(...e) {
		t.close?.apply(this, e);
	}), U(e, d), _t();
}
of(["click", "change"]);
// src/Logs.svelte
var g7 = /* @__PURE__ */ H("<p style=\"margin:0 0 10px\"><button type=\"button\" class=\"ks-btn small\"> </button></p>"), _7 = /* @__PURE__ */ H("<span class=\"ks-sub\"> </span>"), e9 = /* @__PURE__ */ H("<option> </option>"), t9 = /* @__PURE__ */ H("<p class=\"chip-line svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn small danger\"> </button> <button type=\"button\" class=\"ks-btn small\"> </button> <!></p>"), n9 = /* @__PURE__ */ H("<p class=\"chip-line svelte-1dmgykc\"> <button type=\"button\" class=\"ks-btn small\"> </button></p>"), r9 = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn small\"> </button>"), i9 = /* @__PURE__ */ H("<p class=\"chip-line svelte-1dmgykc\"> <!> <!></p>"), a9 = /* @__PURE__ */ H("<div class=\"ks-note\" style=\"margin:14px 0\" role=\"status\"> </div>"), o9 = /* @__PURE__ */ H("<div class=\"ks-note error\" style=\"margin:14px 0\" role=\"alert\"> </div>"), s9 = /* @__PURE__ */ H("<div class=\"ks-note error\" style=\"margin:14px 0\"> </div>"), c9 = /* @__PURE__ */ H("<div class=\"ks-note good\" style=\"margin:14px 0\"> </div>"), l9 = /* @__PURE__ */ H("<div class=\"col svelte-1dmgykc\"><span class=\"ok svelte-1dmgykc\"></span><span class=\"stop svelte-1dmgykc\"></span></div>"), u9 = /* @__PURE__ */ H("<span class=\"cc svelte-1dmgykc\"> </span>"), d9 = /* @__PURE__ */ H("<tr><td class=\"addr svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn link ks-mono svelte-1dmgykc\"> </button><!></td><td class=\"r count svelte-1dmgykc\"> </td><td class=\"r act svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn small danger\"> </button></td></tr>"), f9 = /* @__PURE__ */ H("<tr><td><button type=\"button\" class=\"ks-btn link\"> </button></td><td class=\"r count svelte-1dmgykc\"> </td></tr>"), p9 = /* @__PURE__ */ H("<button type=\"button\"> <b class=\"svelte-1dmgykc\"> </b></button>"), m9 = /* @__PURE__ */ H("<h3 class=\"svelte-1dmgykc\"> </h3> <div class=\"pills svelte-1dmgykc\"></div>", 1), h9 = /* @__PURE__ */ H("<tr><td class=\"ua-name svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn link\"> </button></td><td class=\"ua-full ks-mono svelte-1dmgykc\"> </td><td class=\"r count svelte-1dmgykc\"> </td></tr>"), g9 = /* @__PURE__ */ H("<div class=\"agents svelte-1dmgykc\"><h3 class=\"svelte-1dmgykc\"> </h3> <table class=\"ks-table fixed svelte-1dmgykc\"><tbody></tbody></table></div>"), _9 = /* @__PURE__ */ H("<div class=\"facets svelte-1dmgykc\"><div><h3 class=\"svelte-1dmgykc\"> </h3> <table class=\"ks-table\"><tbody></tbody></table></div> <div><h3 class=\"svelte-1dmgykc\"> </h3> <table class=\"ks-table\"><tbody></tbody></table> <!> <!> <!> <h3 class=\"svelte-1dmgykc\"> </h3> <div class=\"pills svelte-1dmgykc\"></div></div></div> <!>", 1), eS = /* @__PURE__ */ H("<div class=\"ks-empty\"> </div>"), tS = /* @__PURE__ */ H("<div class=\"place svelte-1dmgykc\"> </div>"), nS = /* @__PURE__ */ H("<span class=\"would svelte-1dmgykc\"> </span>"), rS = /* @__PURE__ */ H("<tr><td class=\"ks-mono nowrap svelte-1dmgykc\"> </td><td class=\"nowrap svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn link ks-mono\"> </button><!><!></td><td class=\"nowrap svelte-1dmgykc\"><span> </span><!></td><td class=\"svelte-1dmgykc\"> </td><td class=\"ks-clip ks-mono svelte-1dmgykc\"> </td><td class=\"ks-clip svelte-1dmgykc\"> </td></tr>"), iS = /* @__PURE__ */ H("<div class=\"more svelte-1dmgykc\"><button type=\"button\" class=\"ks-btn\"> </button></div>"), aS = /* @__PURE__ */ H("<div class=\"results svelte-1dmgykc\"><table class=\"ks-table svelte-1dmgykc\"><thead><tr><th class=\"svelte-1dmgykc\"> </th><th class=\"svelte-1dmgykc\"> </th><th class=\"svelte-1dmgykc\"> </th><th class=\"svelte-1dmgykc\"> </th><th class=\"svelte-1dmgykc\"> </th><th class=\"svelte-1dmgykc\"> </th></tr></thead><tbody></tbody></table></div> <!>", 1), oS = /* @__PURE__ */ H("<div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2> </h2> <span class=\"legend svelte-1dmgykc\"><i class=\"stop svelte-1dmgykc\"></i> <i class=\"ok svelte-1dmgykc\"></i> </span></div> <div class=\"timeline svelte-1dmgykc\" role=\"img\"></div> <!></div> <div class=\"ks-card\" style=\"margin-top:16px\"><div class=\"ks-card-head\"><h2> </h2> <button type=\"button\" class=\"ks-btn small\"> </button></div> <!></div>", 1), sS = /* @__PURE__ */ H("<!> <div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <!> <span class=\"aibar svelte-1dmgykc\"><!> <button type=\"button\" class=\"ks-btn primary aibtn svelte-1dmgykc\"> </button> <!></span></div> <form class=\"filters svelte-1dmgykc\"><label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select svelte-1dmgykc\"></select></label> <label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select svelte-1dmgykc\"></select></label> <label class=\"svelte-1dmgykc\"><span> </span><input class=\"ks-input svelte-1dmgykc\" placeholder=\"198.51.100.0/24\"/></label> <label class=\"svelte-1dmgykc\"><span> </span><input class=\"ks-input svelte-1dmgykc\"/></label> <label class=\"svelte-1dmgykc\"><span> </span><input class=\"ks-input cc-in svelte-1dmgykc\" maxlength=\"2\" placeholder=\"US\"/></label> <label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select svelte-1dmgykc\"><option> </option><!></select></label> <label class=\"svelte-1dmgykc\"><span> </span> <select class=\"ks-select attack-in svelte-1dmgykc\"><option> </option><!></select></label> <div class=\"buttons svelte-1dmgykc\"><button type=\"submit\" class=\"ks-btn primary\"> </button> <button type=\"button\" class=\"ks-btn\"> </button></div></form> <!> <!> <!></div> <!> <!> <!> <!> <!> <!>", 1);
function cS(e, t) {
	gt(t, !0);
	let n = ig(t, "start", 3, null), r = ig(t, "ai", 15), i = ig(t, "review", 3, null), a = /* @__PURE__ */ N(!1);
	mg("/ai").then((e) => P(a, !!e.key_set)).catch(() => {});
	function o(e) {
		P(p, {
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
			label: X("range_1h")
		},
		{
			id: "6h",
			secs: 21600,
			label: X("range_6h")
		},
		{
			id: "24h",
			secs: 86400,
			label: X("range_24h")
		},
		{
			id: "all",
			secs: 2592e3,
			label: X("range_all")
		}
	], c = [
		{
			id: "!notfound",
			label: X("out_all")
		},
		{
			id: "challenge,deny,throttle,failed",
			label: X("out_stopped")
		},
		{
			id: "challenge",
			label: X("act_challenge")
		},
		{
			id: "deny",
			label: X("act_deny")
		},
		{
			id: "throttle",
			label: X("act_throttle")
		},
		{
			id: "failed",
			label: X("act_failed")
		},
		{
			id: "solved",
			label: X("act_solved")
		},
		{
			id: "allow,pass",
			label: X("out_allowed")
		},
		{
			id: "notfound",
			label: X("act_notfound")
		},
		{
			id: "monitor",
			label: X("out_monitor")
		}
	], l = [
		"home",
		"search",
		"record",
		"api",
		"account",
		"other"
	], u = (e) => ({
		home: X("page_home"),
		search: X("page_search"),
		record: X("page_record"),
		api: X("page_api"),
		account: X("page_account")
	})[e] || X("page_other"), d = [
		{
			id: "sql-injection,xss",
			label: X("atk_any")
		},
		{
			id: "sql-injection",
			label: X("atk_sql")
		},
		{
			id: "xss",
			label: X("atk_xss")
		},
		{
			id: "exploit-probe",
			label: X("atk_probe")
		},
		{
			id: "known-bad",
			label: X("atk_bad")
		}
	], f = /* @__PURE__ */ N("24h"), p = /* @__PURE__ */ N(oa({
		ip: n()?.ip ?? "",
		action: n()?.action || "!notfound",
		rule: "",
		country: "",
		region: "",
		city: "",
		page: "",
		text: ""
	})), m = /* @__PURE__ */ M(() => d.some((e) => e.id === B(p).rule) ? B(p).rule : ""), h = /* @__PURE__ */ N(null), g = /* @__PURE__ */ N(oa([])), _ = /* @__PURE__ */ N(""), v = /* @__PURE__ */ N(!1), y = /* @__PURE__ */ N(!1), b = /* @__PURE__ */ N("");
	function x(e) {
		let t = Math.floor(Date.now() / 1e3), n = s.find((e) => e.id === B(f)).secs, r = new URLSearchParams({
			from: String(t - n),
			to: String(t),
			limit: "200"
		});
		for (let [e, t] of Object.entries(B(p))) t.trim() && r.set(e, t.trim());
		return e && r.set("before", String(e)), r.toString();
	}
	async function S(e) {
		P(v, !0), P(_, ""), P(b, "");
		try {
			let t = await mg("/logs?" + x(e));
			e ? P(g, [...B(g), ...t.result.events], !0) : (P(h, t, !0), P(g, t.result.events, !0)), P(y, t.result.events.length === 200);
		} catch (e) {
			P(_, e.message, !0);
		} finally {
			P(v, !1);
		}
	}
	let C = () => S(B(g)[B(g).length - 1]?.ts);
	function w(e, t) {
		B(p)[e] = B(p)[e] === t ? "" : t, S();
	}
	let T = (e, t) => e.split(":").slice(t).join(":");
	function E(e, t) {
		if (B(p)[e] === t) {
			B(p)[e] = "", e === "region" && (B(p).city = ""), S();
			return;
		}
		let n = t.split(":");
		B(p).country = n[0], e === "region" && (B(p).region = t, B(p).city = ""), e === "city" && (B(p).region = n.length > 2 ? n.slice(0, 2).join(":") : "", B(p).city = t), S();
	}
	let D = (e) => [e.city, e.region ? T(e.region, 1) : ""].filter(Boolean).join(", ");
	async function ee(e) {
		let n = B(p).country.trim().toUpperCase();
		P(_, ""), P(b, "");
		try {
			await t.setCountry(n, e), P(b, X(e === "block_countries" ? "cc_blocked_note" : "cc_checked_note", { cc: n }), !0);
		} catch (e) {
			P(_, e.message, !0);
		}
	}
	async function te(e) {
		try {
			await hg("/bans", {
				target: e,
				ttl_secs: 86400,
				reason: X("ban_reason")
			}), P(b, X("blocked_note", { ip: e }), !0);
		} catch (e) {
			P(_, e.message, !0);
		}
	}
	function ne() {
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
		}, n = B(g).map((e) => [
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
	let re = (e) => new Date(e).toLocaleString(void 0, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	}), ie = /* @__PURE__ */ M(() => Math.max(1, ...(B(h)?.result.timeline ?? []).map((e) => e[0] + e[1]))), ae = (e) => (e / 1048576).toLocaleString(void 0, { maximumFractionDigits: 1 });
	S();
	var oe = sS(), se = I(oe), ce = (e) => {
		var n = g7(), r = F(n), i = L(r);
		j(n), z((e) => W(i, `\u2190 ${e ?? ""}`), [() => X("tab_live")]), V("click", r, function(...e) {
			t.back?.apply(this, e);
		}), U(e, n);
	};
	G(se, (e) => {
		n() && e(ce);
	});
	var O = R(se, 2), le = F(O), ue = F(le), k = F(ue), de = R(k);
	{
		let e = /* @__PURE__ */ M(() => X("logs_help"));
		Q(de, { get text() {
			return B(e);
		} });
	}
	j(ue);
	var A = R(ue, 2), fe = (e) => {
		var t = _7(), n = L(t, !0);
		z((e) => W(n, e), [() => X("logs_usage", {
			days: Z(B(h).usage.days),
			max: Z(B(h).history_days ?? 5),
			size: ae(B(h).usage.bytes)
		})]), U(e, t);
	};
	G(A, (e) => {
		B(h) && e(fe);
	});
	var pe = R(A, 2), me = F(pe), he = (e) => {
		var t = _7(), n = L(t, !0);
		z((e) => W(n, e), [() => X("ai_need_key")]), U(e, t);
	};
	G(me, (e) => {
		B(a) || e(he);
	});
	var ge = R(me, 2), _e = L(ge, !0), et = R(ge, 2);
	{
		let e = /* @__PURE__ */ M(() => X("ai_btn_help"));
		Q(et, { get text() {
			return B(e);
		} });
	}
	j(pe), j(le);
	var tt = R(le, 2), nt = F(tt), rt = F(nt), it = L(rt, !0), at = R(rt, 2);
	K(at, 21, () => s, (e) => e.id, (e, t) => {
		var n = e9(), r = L(n, !0), i = {};
		z(() => {
			W(r, B(t).label), i !== (i = B(t).id) && (n.value = (n.__value = i) ?? "");
		}), U(e, n);
	}), j(at), gm(at), j(nt);
	var ot = R(nt, 2), st = F(ot), ct = L(st, !0), lt = R(st, 2);
	K(lt, 21, () => c, (e) => e.id, (e, t) => {
		var n = e9(), r = L(n, !0), i = {};
		z(() => {
			W(r, B(t).label), i !== (i = B(t).id) && (n.value = (n.__value = i) ?? "");
		}), U(e, n);
	}), j(lt), gm(lt), j(ot);
	var ut = R(ot, 2), dt = F(ut), ft = L(dt, !0), pt = R(dt);
	J(pt), j(ut);
	var mt = R(ut, 2), ht = F(mt), en = L(ht, !0), tn = R(ht);
	J(tn), j(mt);
	var nn = R(mt, 2), rn = F(nn), an = L(rn, !0), on = R(rn);
	J(on), j(nn);
	var sn = R(nn, 2), cn = F(sn), ln = L(cn, !0), un = R(cn, 2), dn = F(un), fn = L(dn, !0);
	dn.value = dn.__value = "", K(R(dn), 16, () => l, (e) => e, (e, t) => {
		var n = e9(), r = L(n, !0), i = {};
		z((e) => {
			W(r, e), i !== (i = t) && (n.value = (n.__value = i) ?? "");
		}, [() => u(t)]), U(e, n);
	}), j(un), gm(un), j(sn);
	var pn = R(sn, 2), mn = F(pn), hn = L(mn, !0), gn = R(mn, 2), _n = F(gn), er = L(_n, !0);
	_n.value = _n.__value = "", K(R(_n), 17, () => d, (e) => e.id, (e, t) => {
		var n = e9(), r = L(n, !0), i = {};
		z(() => {
			W(r, B(t).label), i !== (i = B(t).id) && (n.value = (n.__value = i) ?? "");
		}), U(e, n);
	}), j(gn);
	var tr;
	gm(gn), j(pn);
	var nr = R(pn, 2), rr = F(nr), ir = L(rr, !0), ar = R(rr, 2), or = L(ar, !0);
	j(nr), j(tt);
	var sr = R(tt, 2), cr = (e) => {
		var t = t9(), n = F(t), r = L(n, !0), i = R(n, 2), a = L(i, !0), o = R(i, 2);
		{
			let e = /* @__PURE__ */ M(() => X("cc_btn_help"));
			Q(o, { get text() {
				return B(e);
			} });
		}
		j(t), z((e, t) => {
			W(r, e), W(a, t);
		}, [() => X("cc_block_btn", { cc: B(p).country.trim().toUpperCase() }), () => X("cc_check_btn", { cc: B(p).country.trim().toUpperCase() })]), V("click", n, () => ee("block_countries")), V("click", i, () => ee("check_countries")), U(e, t);
	}, lr = /* @__PURE__ */ M(() => t.setCountry && /^[A-Za-z0-9]{2}$/.test(B(p).country.trim()) && B(h));
	G(sr, (e) => {
		B(lr) && e(cr);
	});
	var ur = R(sr, 2), dr = (e) => {
		var t = n9(), n = F(t), r = R(n), i = L(r);
		j(t), z((e) => {
			W(n, `${e ?? ""}: `), W(i, `${B(p).rule ?? ""} \u2715`);
		}, [() => X("f_rule")]), V("click", r, () => w("rule", B(p).rule)), U(e, t);
	};
	G(ur, (e) => {
		B(p).rule && !B(m) && e(dr);
	});
	var fr = R(ur, 2), pr = (e) => {
		var t = i9(), n = F(t), r = R(n), i = (e) => {
			var t = r9(), n = L(t);
			z((e) => W(n, `${e ?? ""} \u2715`), [() => T(B(p).region, 1)]), V("click", t, () => E("region", B(p).region)), U(e, t);
		};
		G(r, (e) => {
			B(p).region && e(i);
		});
		var a = R(r, 2), o = (e) => {
			var t = r9(), n = L(t);
			z((e) => W(n, `${e ?? ""} \u2715`), [() => T(B(p).city, B(p).city.split(":").length > 2 ? 2 : 1)]), V("click", t, () => E("city", B(p).city)), U(e, t);
		};
		G(a, (e) => {
			B(p).city && e(o);
		}), j(t), z((e) => W(n, `${e ?? ""}: `), [() => X("f_place")]), U(e, t);
	};
	G(fr, (e) => {
		(B(p).region || B(p).city) && e(pr);
	}), j(O);
	var mr = R(O, 2), hr = (e) => {
		var t = a9(), n = L(t, !0);
		z((e) => W(n, e), [() => X("ai_wait")]), U(e, t);
	};
	G(mr, (e) => {
		r().busy && e(hr);
	});
	var gr = R(mr, 2), _r = (e) => {
		var t = o9(), n = L(t, !0);
		z(() => W(n, r().error)), U(e, t);
	};
	G(gr, (e) => {
		r().error && e(_r);
	});
	var ei = R(gr, 2), ti = (e) => {
		var t = ep();
		sp(I(t), () => r().report, (e) => {
			h7(e, {
				get report() {
					return r().report;
				},
				showAddress: o,
				get review() {
					return i();
				},
				close: () => r(r().report = null, !0)
			});
		}), U(e, t);
	};
	G(ei, (e) => {
		r().report && e(ti);
	});
	var ni = R(ei, 2), ri = (e) => {
		var t = s9(), n = L(t, !0);
		z(() => W(n, B(_))), U(e, t);
	};
	G(ni, (e) => {
		B(_) && e(ri);
	});
	var ii = R(ni, 2), ai = (e) => {
		var t = c9(), n = L(t, !0);
		z(() => W(n, B(b))), U(e, t);
	};
	G(ii, (e) => {
		B(b) && e(ai);
	});
	var oi = R(ii, 2), si = (e) => {
		let t = /* @__PURE__ */ M(() => B(h).result);
		var n = oS(), r = I(n), i = F(r), a = F(i), o = L(a, !0), s = R(a, 2), c = R(F(s)), l = R(c, 2, !0);
		j(s), j(i);
		var d = R(i, 2);
		K(d, 21, () => B(t).timeline, hp, (e, t) => {
			var n = l9(), r = F(n), i = R(r);
			j(n), z((e) => {
				Y(n, "title", e), fm(r, `height:${B(t)[0] / B(ie) * 100}%`), fm(i, `height:${B(t)[1] / B(ie) * 100}%`);
			}, [() => X("logs_bucket", {
				stopped: Z(B(t)[1]),
				allowed: Z(B(t)[0])
			})]), U(e, n);
		}), j(d);
		var f = R(d, 2), m = (e) => {
			var n = _9(), r = I(n), i = F(r), a = F(i), o = L(a, !0), s = R(a, 2), c = F(s);
			K(c, 21, () => B(t).top_ips, (e) => e.key, (e, t) => {
				var n = d9(), r = F(n), i = F(r), a = L(i, !0), o = R(i), s = (e) => {
					var n = u9(), r = L(n, !0);
					z(() => W(r, B(t).country)), U(e, n);
				};
				G(o, (e) => {
					B(t).country && e(s);
				}), j(r);
				var c = R(r), l = L(c, !0), u = R(c), d = F(u), f = L(d, !0);
				j(u), j(n), z((e, n, r) => {
					W(a, B(t).key), W(l, e), Y(d, "title", n), W(f, r);
				}, [
					() => Z(B(t).count),
					() => X("block24_title"),
					() => X("block24")
				]), V("click", i, () => w("ip", B(t).key)), V("click", d, () => te(B(t).key)), U(e, n);
			}), j(c), j(s), j(i);
			var l = R(i, 2), d = F(l), f = L(d, !0), m = R(d, 2), h = F(m);
			K(h, 21, () => B(t).top_rules, (e) => e.key, (e, t) => {
				var n = f9(), r = F(n), i = F(r), a = L(i, !0);
				j(r);
				var o = L(R(r), !0);
				j(n), z((e) => {
					W(a, B(t).key), W(o, e);
				}, [() => Z(B(t).count)]), V("click", i, () => w("rule", B(t).key)), U(e, n);
			}), j(h), j(m);
			var g = R(m, 2), _ = (e) => {
				var n = m9(), r = I(n), i = L(r, !0), a = R(r, 2);
				K(a, 21, () => B(t).top_countries, (e) => e.key, (e, t) => {
					var n = p9();
					let r;
					var i = F(n), a = L(R(i), !0);
					j(n), z((e) => {
						r = q(n, 1, "pill svelte-1dmgykc", null, r, { on: B(p).country === B(t).key }), W(i, `${B(t).key ?? ""} `), W(a, e);
					}, [() => Z(B(t).count)]), V("click", n, () => {
						B(p).region = "", B(p).city = "", w("country", B(t).key);
					}), U(e, n);
				}), j(a), z((e) => W(i, e), [() => X("top_countries")]), U(e, n);
			};
			G(g, (e) => {
				B(t).top_countries.length && e(_);
			});
			var v = R(g, 2), y = (e) => {
				var n = m9(), r = I(n), i = L(r, !0), a = R(r, 2);
				K(a, 21, () => B(t).top_regions, (e) => e.key, (e, t) => {
					var n = p9();
					let r;
					var i = F(n), a = L(R(i), !0);
					j(n), z((e, o) => {
						r = q(n, 1, "pill svelte-1dmgykc", null, r, { on: B(p).region === B(t).key }), Y(n, "title", B(t).key), W(i, `${e ?? ""} `), W(a, o);
					}, [() => T(B(t).key, 1), () => Z(B(t).count)]), V("click", n, () => E("region", B(t).key)), U(e, n);
				}), j(a), z((e) => W(i, e), [() => X("top_regions")]), U(e, n);
			};
			G(v, (e) => {
				B(t).top_regions?.length && e(y);
			});
			var b = R(v, 2), x = (e) => {
				var n = m9(), r = I(n), i = L(r, !0), a = R(r, 2);
				K(a, 21, () => B(t).top_cities, (e) => e.key, (e, t) => {
					var n = p9();
					let r;
					var i = F(n), a = L(R(i), !0);
					j(n), z((e, o, s) => {
						r = q(n, 1, "pill svelte-1dmgykc", null, r, { on: B(p).city === B(t).key }), Y(n, "title", e), W(i, `${o ?? ""} `), W(a, s);
					}, [
						() => B(t).key.split(":").reverse().join(", "),
						() => T(B(t).key, B(t).key.split(":").length > 2 ? 2 : 1),
						() => Z(B(t).count)
					]), V("click", n, () => E("city", B(t).key)), U(e, n);
				}), j(a), z((e) => W(i, e), [() => X("top_cities")]), U(e, n);
			};
			G(b, (e) => {
				B(t).top_cities?.length && e(x);
			});
			var C = R(b, 2), D = L(C, !0), ee = R(C, 2);
			K(ee, 21, () => B(t).pages, (e) => e.key, (e, t) => {
				var n = p9();
				let r;
				var i = F(n), a = L(R(i), !0);
				j(n), z((e, o) => {
					r = q(n, 1, "pill svelte-1dmgykc", null, r, { on: B(p).page === B(t).key }), W(i, `${e ?? ""} `), W(a, o);
				}, [() => u(B(t).key), () => Z(B(t).count)]), V("click", n, () => w("page", B(t).key)), U(e, n);
			}), j(ee), j(l), j(r);
			var ne = R(r, 2), re = (e) => {
				var n = g9(), r = F(n), i = L(r, !0), a = R(r, 2), o = F(a);
				K(o, 21, () => B(t).top_agents, (e) => e.key, (e, t) => {
					var n = h9(), r = F(n), i = F(r), a = L(i, !0);
					j(r);
					var o = R(r), s = L(o, !0), c = L(R(o), !0);
					j(n), z((e, n) => {
						Y(i, "title", B(t).key), W(a, e), Y(o, "title", B(t).key), W(s, B(t).key), W(c, n);
					}, [() => f_(B(t).key) || X("none_sent"), () => Z(B(t).count)]), V("click", i, () => {
						B(p).text = B(t).key, S();
					}), U(e, n);
				}), j(o), j(a), j(n), z((e) => W(i, e), [() => X("top_browsers")]), U(e, n);
			};
			G(ne, (e) => {
				B(t).top_agents.length && e(re);
			}), z((e, t, n) => {
				W(o, e), W(f, t), W(D, n);
			}, [
				() => X("top_addresses"),
				() => X("f_rule"),
				() => X("f_page")
			]), U(e, n);
		};
		G(f, (e) => {
			B(t).total && e(m);
		}), j(r);
		var _ = R(r, 2), b = F(_), x = F(b), ee = L(x, !0), ae = R(x, 2), oe = L(ae, !0);
		j(b);
		var se = R(b, 2), ce = (e) => {
			var t = eS(), n = L(t, !0);
			z((e) => W(n, e), [() => X("logs_empty")]), U(e, t);
		}, O = (e) => {
			var t = aS(), n = I(t), r = F(n), i = F(r), a = F(i), o = F(a), s = L(o, !0), c = R(o), l = L(c, !0), u = R(c), d = L(u, !0), f = R(u), p = L(f, !0), m = R(f), h = L(m, !0), _ = L(R(m), !0);
			j(a), j(i);
			var b = R(i);
			K(b, 23, () => B(g), (e, t) => e.ts + ":" + e.seq + ":" + t, (e, t) => {
				let n = /* @__PURE__ */ M(() => d_[B(t).action] ?? {
					key: B(t).action,
					tone: "idle"
				});
				var r = rS(), i = F(r), a = L(i, !0), o = R(i), s = F(o), c = L(s, !0), l = R(s), u = (e) => {
					var n = u9(), r = L(n, !0);
					z((e) => {
						Y(n, "title", e), W(r, B(t).country);
					}, [() => D(B(t))]), U(e, n);
				};
				G(l, (e) => {
					B(t).country && e(u);
				});
				var d = R(l), f = (e) => {
					var n = tS(), r = L(n, !0);
					z((e) => W(r, e), [() => D(B(t))]), U(e, n);
				};
				G(d, (e) => {
					(B(t).city || B(t).region) && e(f);
				}), j(o);
				var p = R(o), m = F(p), h = L(m, !0), g = R(m), _ = (e) => {
					var t = nS(), n = L(t, !0);
					z((e, r) => {
						Y(t, "title", e), W(n, r);
					}, [() => X("not_enforced_title"), () => X("not_enforced")]), U(e, t);
				};
				G(g, (e) => {
					B(t).monitor && e(_);
				}), j(p);
				var v = R(p), y = L(v, !0), b = R(v), x = L(b), S = R(b), C = L(S, !0);
				j(r), z((e, r, i, s) => {
					W(a, e), Y(o, "title", r), W(c, B(t).ip), q(m, 1, `ks-badge ${B(n).tone ?? ""}`, "svelte-1dmgykc"), W(h, i), W(y, B(t).rule), Y(b, "title", `${B(t).method ?? ""} ${B(t).path ?? ""}${B(t).query ? "?" + B(t).query : ""}`), W(x, `${B(t).method ?? ""} ${B(t).path ?? ""}${B(t).query ? "?" + B(t).query : ""}`), Y(S, "title", B(t).user_agent), W(C, s);
				}, [
					() => re(B(t).ts),
					() => B(t).forwarded ? X("forwarded_title", { chain: B(t).forwarded }) : "",
					() => X(B(n).key),
					() => f_(B(t).user_agent) || X("none_sent")
				]), V("click", s, () => w("ip", B(t).ip)), U(e, r);
			}), j(b), j(r), j(n);
			var x = R(n, 2), S = (e) => {
				var t = iS(), n = F(t), r = L(n, !0);
				j(t), z((e) => {
					n.disabled = B(v), W(r, e);
				}, [() => X("load_older")]), V("click", n, C), U(e, t);
			};
			G(x, (e) => {
				B(y) && e(S);
			}), z((e, t, n, r, i, a) => {
				W(s, e), W(l, t), W(d, n), W(p, r), W(h, i), W(_, a);
			}, [
				() => X("col_time"),
				() => X("col_address"),
				() => X("col_outcome"),
				() => X("col_why"),
				() => X("col_request"),
				() => X("col_browser")
			]), U(e, t);
		};
		G(se, (e) => {
			B(g).length ? e(O, -1) : e(ce);
		}), j(_), z((e, t, n, r, i, a, s) => {
			W(o, e), W(c, `${t ?? ""} `), W(l, n), Y(d, "aria-label", r), Y(d, "title", i), W(ee, a), ae.disabled = !B(g).length, W(oe, s);
		}, [
			() => X("logs_found", { count: Z(B(t).total) }),
			() => X("filter_stopped"),
			() => X("out_allowed"),
			() => X("logs_timeline"),
			() => X("logs_since", { time: re(B(t).timeline_from_ms) }),
			() => X("logs_events"),
			() => X("export_csv")
		]), V("click", ae, ne), U(e, n);
	};
	G(oi, (e) => {
		B(h) && e(si);
	}), z((e, t, n, i, o, s, c, l, u, d, f, p, h, g) => {
		W(k, `${e ?? ""} `), ge.disabled = !B(a) || r().busy, W(_e, t), W(it, n), W(ct, i), W(ft, o), W(en, s), Y(tn, "placeholder", c), W(an, l), W(ln, u), W(fn, d), W(hn, f), W(er, p), tr !== (tr = B(m)) && (gn.value = (gn.__value = tr) ?? "", hm(gn, tr)), rr.disabled = B(v), W(ir, h), W(or, g);
	}, [
		() => X("logs_title"),
		() => r().busy ? X("ai_busy") : "Ai Log Analysis",
		() => X("f_range"),
		() => X("f_outcome"),
		() => X("f_address"),
		() => X("f_text"),
		() => X("f_text_ph"),
		() => X("f_country"),
		() => X("f_page"),
		() => X("out_all"),
		() => X("f_attack"),
		() => X("out_all"),
		() => B(v) ? X("searching") : X("search"),
		() => X("clear")
	]), V("click", ge, async function() {
		r(r().busy = !0, !0), r(r().error = "", !0), r(r().report = null, !0);
		try {
			r(r().report = await p5(s.find((e) => e.id === B(f)).secs), !0);
		} catch (e) {
			r(r().error = e.message, !0);
		} finally {
			r(r().busy = !1, !0);
		}
	}), af("submit", tt, (e) => {
		e.preventDefault(), S();
	}), V("change", at, () => S()), _m(at, () => B(f), (e) => P(f, e)), V("change", lt, () => S()), _m(lt, () => B(p).action, (e) => B(p).action = e), uh(pt, () => B(p).ip, (e) => B(p).ip = e), uh(tn, () => B(p).text, (e) => B(p).text = e), uh(on, () => B(p).country, (e) => B(p).country = e), V("change", un, () => S()), _m(un, () => B(p).page, (e) => B(p).page = e), V("change", gn, (e) => {
		B(p).rule = e.currentTarget.value, S();
	}), V("click", ar, function() {
		P(p, {
			ip: "",
			action: "!notfound",
			rule: "",
			country: "",
			region: "",
			city: "",
			page: "",
			text: ""
		}, !0), S();
	}), U(e, oe), _t();
}
of(["click", "change"]);
// src/Staff.svelte
var lS = /* @__PURE__ */ H("<option> </option>"), uS = /* @__PURE__ */ H("<div class=\"ks-note warn svelte-mb0asx\"> </div>"), dS = /* @__PURE__ */ H("<p class=\"ks-sub\"> <!></p>"), fS = /* @__PURE__ */ H("<div class=\"ks-note error svelte-mb0asx\" style=\"margin:14px 0\" role=\"alert\"> </div>"), pS = /* @__PURE__ */ H("<p class=\"ks-sub\"> </p>"), mS = /* @__PURE__ */ H("<div class=\"ks-empty\"> </div>"), hS = /* @__PURE__ */ H("<div class=\"ks-sub small svelte-mb0asx\"> </div>"), gS = /* @__PURE__ */ H("<tr><td class=\"ks-mono\"> </td><td> </td><td> </td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td><span> </span><!></td><td class=\"nowrap svelte-mb0asx\"> </td></tr>"), _S = /* @__PURE__ */ H("<div class=\"scroll svelte-mb0asx\"><table class=\"ks-table\"><thead><tr><th> </th><th> </th><th> <!></th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th> </th><th> </th></tr></thead><tbody></tbody></table></div> <!>", 1), eC = /* @__PURE__ */ H("<span class=\"pill svelte-mb0asx\"> <b> </b></span>"), tC = /* @__PURE__ */ H("<h3 class=\"sep svelte-mb0asx\"> </h3> <div class=\"pills svelte-mb0asx\"></div>", 1), nC = /* @__PURE__ */ H("<div class=\"tiles svelte-mb0asx\"><div class=\"ks-card tile svelte-mb0asx\"><h3 class=\"svelte-mb0asx\"> </h3><div class=\"v svelte-mb0asx\"> </div></div> <div class=\"ks-card tile svelte-mb0asx\"><h3 class=\"svelte-mb0asx\"> </h3><div class=\"v svelte-mb0asx\"> </div></div> <div class=\"ks-card tile svelte-mb0asx\"><h3 class=\"svelte-mb0asx\"> </h3><div class=\"v svelte-mb0asx\"> </div><p class=\"ks-sub\"> </p></div> <div class=\"ks-card tile svelte-mb0asx\"><h3 class=\"svelte-mb0asx\"> </h3><div class=\"v svelte-mb0asx\"> </div><p class=\"ks-sub\"> </p></div></div> <div class=\"ks-card clients svelte-mb0asx\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!> <!> <!> <!></div>", 1), rC = /* @__PURE__ */ H("<tr><td> </td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td class=\"r\"> </td><td> </td><td class=\"nowrap svelte-mb0asx\"> </td></tr>"), iC = /* @__PURE__ */ H("<div class=\"scroll svelte-mb0asx\"><table class=\"ks-table\"><thead><tr><th> </th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th class=\"r\"> </th><th> </th></tr></thead><tbody></tbody></table></div>"), aC = /* @__PURE__ */ H("<div class=\"ks-card jobs svelte-mb0asx\"><div class=\"ks-card-head\"><h2> <!></h2></div> <!></div>"), oC = /* @__PURE__ */ H("<div class=\"ks-note svelte-mb0asx\"> </div>"), sC = /* @__PURE__ */ H("<span class=\"ks-badge ok\"> </span>"), cC = /* @__PURE__ */ H("<span class=\"ks-sub\"> </span>"), lC = /* @__PURE__ */ H("<tr><td class=\"ks-mono\"> </td><td> </td><td><!></td></tr>"), uC = /* @__PURE__ */ H("<h3 class=\"sep svelte-mb0asx\"> </h3> <div class=\"scroll svelte-mb0asx\"><table class=\"ks-table fixed svelte-mb0asx\"><colgroup><col style=\"width:30%\"/><col style=\"width:43%\"/><col style=\"width:27%\"/></colgroup><tbody></tbody></table></div>", 1), dC = /* @__PURE__ */ H("<!> <!> <div class=\"ks-card programs svelte-mb0asx\"><div class=\"ks-card-head\"><h2> </h2> <label class=\"ks-switch\"><input type=\"checkbox\"/><span class=\"track\"></span> </label></div> <p class=\"ks-sub\"> </p> <!> <!> <!></div>", 1), fC = /* @__PURE__ */ H("<div class=\"ks-card\"><div class=\"ks-card-head\"><h2> <!></h2> <span class=\"ks-inline\"><select class=\"ks-select range svelte-mb0asx\"></select> <button type=\"button\" class=\"ks-btn\"> </button></span></div> <p class=\"ks-sub\"> </p> <!> <!> <!></div> <!> <!>", 1);
function pC(e, t) {
	gt(t, !0);
	let n = [
		{
			secs: 3600,
			label: X("range_1h")
		},
		{
			secs: 86400,
			label: X("range_24h")
		},
		{
			secs: 604800,
			label: X("range_7d")
		}
	], r = [
		"services",
		"imports",
		"notices",
		"circulation",
		"patrons",
		"system",
		"other"
	], i = {
		staff: "st_via_staff",
		catalog: "st_via_catalog",
		unknown: "st_via_unknown"
	}, a = {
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
	}, o = /* @__PURE__ */ N(86400), s = /* @__PURE__ */ N(null), c = /* @__PURE__ */ N(""), l = /* @__PURE__ */ N(!1), u = /* @__PURE__ */ N(!1);
	async function d() {
		P(l, !0), P(c, "");
		try {
			P(s, await mg("/staff-activity?secs=" + B(o)), !0);
		} catch (e) {
			P(c, e.message, !0);
		} finally {
			P(l, !1);
		}
	}
	d();
	let f = (e) => (/* @__PURE__ */ new Date(e * 1e3)).toLocaleString(cg, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit"
	}), p = (e) => l_(Math.max(0, B(s).now - e)), m = (e) => e.running > 0 || e.runs > 0, h = /* @__PURE__ */ M(() => (B(s)?.programs ?? []).filter((e) => !B(u) || m(e))), g = (e) => {
		let t = "sp_" + e.name.replace(/\.p[lm]$/, "").replace(/-/g, "_").toLowerCase();
		return e.group !== "other" && lg(t) ? X(t) : X("st_other_text");
	}, _ = (e) => {
		let t = e.replace(/_/g, " ");
		return t.charAt(0).toUpperCase() + t.slice(1);
	}, v = /* @__PURE__ */ M(() => (B(s)?.clients ?? []).some((e) => e.via === "catalog" && ["near", "over"].includes(e.standing)));
	var y = fC(), b = I(y), x = F(b), S = F(x), C = F(S), w = R(C);
	{
		let e = /* @__PURE__ */ M(() => X("st_help"));
		Q(w, { get text() {
			return B(e);
		} });
	}
	j(S);
	var T = R(S, 2), E = F(T);
	K(E, 21, () => n, (e) => e.secs, (e, t) => {
		var n = lS(), r = L(n, !0), i = {};
		z(() => {
			W(r, B(t).label), i !== (i = B(t).secs) && (n.value = (n.__value = i) ?? "");
		}), U(e, n);
	}), j(E), gm(E);
	var D = R(E, 2), ee = L(D, !0);
	j(T), j(x);
	var te = R(x, 2), ne = L(te, !0), re = R(te, 2), ie = (e) => {
		var t = uS(), n = L(t, !0);
		z((e) => W(n, e), [() => X("st_log_missing")]), U(e, t);
	}, ae = (e) => {
		var t = uS(), n = L(t, !0);
		z((e) => W(n, e), [() => X("st_log_unreadable")]), U(e, t);
	};
	G(re, (e) => {
		B(s)?.log.state === "missing" ? e(ie) : B(s)?.log.state === "unreadable" && e(ae, 1);
	});
	var oe = R(re, 2), se = (e) => {
		var t = uS(), n = L(t, !0);
		z((e) => W(n, e), [() => X("st_no_addresses")]), U(e, t);
	};
	G(oe, (e) => {
		B(s)?.log.no_addresses && e(se);
	});
	var ce = R(oe, 2), O = (e) => {
		var t = dS(), n = F(t, !0), r = R(n), i = (e) => {
			var t = _f();
			z((e) => W(t, `. ${e ?? ""}`), [() => X("st_log_capped")]), U(e, t);
		};
		G(r, (e) => {
			B(s).log.capped && e(i);
		}), j(t), z((e) => W(n, e), [() => X("st_since", { time: f(B(s).log.from) })]), U(e, t);
	};
	G(ce, (e) => {
		B(s)?.log.from && e(O);
	}), j(b);
	var le = R(b, 2), ue = (e) => {
		var t = fS(), n = L(t, !0);
		z(() => W(n, B(c))), U(e, t);
	};
	G(le, (e) => {
		B(c) && e(ue);
	});
	var k = R(le, 2), de = (e) => {
		var t = dC(), n = I(t), o = (e) => {
			var t = nC(), n = I(t), r = F(n), o = F(r), c = L(o, !0), l = L(R(o), !0);
			j(r);
			var u = R(r, 2), d = F(u), f = L(d, !0), m = L(R(d), !0);
			j(u);
			var h = R(u, 2), g = F(h), _ = L(g, !0), y = R(g), b = L(y, !0), x = L(R(y), !0);
			j(h);
			var S = R(h, 2), C = F(S), w = L(C, !0), T = R(C), E = L(T, !0), D = L(R(T), !0);
			j(S), j(n);
			var ee = R(n, 2), te = F(ee), ne = F(te), re = F(ne), ie = R(re);
			{
				let e = /* @__PURE__ */ M(() => X("st_clients_help"));
				Q(ie, { get text() {
					return B(e);
				} });
			}
			j(ne), j(te);
			var ae = R(te, 2), oe = (e) => {
				var t = pS(), n = L(t, !0);
				z((e) => W(n, e), [() => X("st_limits", {
					api: Z(B(s).limits.api),
					all: Z(B(s).limits.all)
				})]), U(e, t);
			};
			G(ae, (e) => {
				B(s).limits.api && B(s).limits.all && e(oe);
			});
			var se = R(ae, 2), ce = (e) => {
				var t = uS(), n = L(t, !0);
				z((e) => W(n, e), [() => X("st_warn")]), U(e, t);
			};
			G(se, (e) => {
				B(v) && e(ce);
			});
			var O = R(se, 2), le = (e) => {
				var t = mS(), n = L(t, !0);
				z((e) => W(n, e), [() => X("st_no_clients")]), U(e, t);
			}, ue = (e) => {
				var t = _S(), n = I(t), r = F(n), o = F(r), c = F(o), l = F(c), u = L(l, !0), d = R(l), f = L(d, !0), m = R(d), h = F(m), g = R(h);
				{
					let e = /* @__PURE__ */ M(() => X("st_via_unknown_help"));
					Q(g, { get text() {
						return B(e);
					} });
				}
				j(m);
				var _ = R(m), v = L(_, !0), y = R(_), b = L(y, !0), x = R(y), S = L(x, !0), C = R(x), w = L(C, !0), T = L(R(C), !0);
				j(c), j(o);
				var E = R(o);
				K(E, 21, () => B(s).clients, hp, (e, t) => {
					let n = /* @__PURE__ */ M(() => a[B(t).standing]);
					var r = gS(), o = F(r), s = L(o, !0), c = R(o), l = L(c, !0), u = R(c), d = L(u, !0), f = R(u), m = L(f, !0), h = R(f), g = L(h, !0), _ = R(h), v = L(_, !0), y = R(_), b = F(y), x = L(b, !0), S = R(b), C = (e) => {
						var t = hS(), n = L(t, !0);
						z((e) => W(n, e), [() => X("st_if_catalog")]), U(e, t);
					};
					G(S, (e) => {
						B(t).via === "unknown" && B(t).standing !== "trusted" && e(C);
					}), j(y);
					var w = L(R(y), !0);
					j(r), z((e, r, i, a, o, c, u) => {
						W(s, B(t).ip), W(l, e), W(d, r), W(m, i), W(g, a), W(v, o), q(b, 1, `ks-badge ${(B(t).via === "unknown" && B(t).standing !== "trusted" ? B(t).standing === "under" ? "idle" : "check" : B(n).tone) ?? ""}`, "svelte-mb0asx"), W(x, c), W(w, u);
					}, [
						() => B(t).program === "browser" ? X("st_browser") : B(t).program || X("none_sent"),
						() => X(i[B(t).via]),
						() => Z(B(t).pages),
						() => Z(B(t).api),
						() => Z(B(t).peak),
						() => X(B(n).key),
						() => p(B(t).last)
					]), U(e, r);
				}), j(E), j(r), j(n);
				var D = R(n, 2), ee = (e) => {
					var t = pS(), n = L(t, !0);
					z((e) => W(n, e), [() => X("st_more", {
						shown: Z(B(s).clients.length),
						total: Z(B(s).clients_total)
					})]), U(e, t);
				};
				G(D, (e) => {
					B(s).clients_total > B(s).clients.length && e(ee);
				}), z((e, t, n, r, i, a, o, s) => {
					W(u, e), W(f, t), W(h, `${n ?? ""} `), W(v, r), W(b, i), W(S, a), W(w, o), W(T, s);
				}, [
					() => X("col_address"),
					() => X("st_program"),
					() => X("st_via"),
					() => X("st_col_pages"),
					() => X("st_col_api"),
					() => X("st_col_peak"),
					() => X("st_col_limit"),
					() => X("st_last")
				]), U(e, t);
			};
			G(O, (e) => {
				B(s).clients.length ? e(ue, -1) : e(le);
			});
			var k = R(O, 2), de = (e) => {
				var t = tC(), n = I(t), r = L(n, !0), i = R(n, 2);
				K(i, 21, () => B(s).areas, (e) => e.id, (e, t) => {
					var n = eC(), r = F(n), i = L(R(r), !0);
					j(n), z((e, t) => {
						W(r, `${e ?? ""} `), W(i, t);
					}, [() => X(`sa_${B(t).id}`), () => Z(B(t).count)]), U(e, n);
				}), j(i), z((e) => W(r, e), [() => X("st_areas")]), U(e, t);
			};
			G(k, (e) => {
				B(s).areas.length && e(de);
			}), j(ee), z((e, t, n, r, i, a, o, s, u, d, p) => {
				W(c, e), W(l, t), W(f, n), W(m, r), W(_, i), W(b, a), W(x, o), W(w, s), W(E, u), W(D, d), W(re, `${p ?? ""} `);
			}, [
				() => X("st_pages"),
				() => Z(B(s).staff.pages),
				() => X("st_api"),
				() => Z(B(s).staff.api),
				() => X("st_peak_staff"),
				() => Z(B(s).staff.pages + B(s).staff.api),
				() => X("st_peak", { count: Z(B(s).staff.peak) }),
				() => X("st_catalog"),
				() => Z(B(s).catalog.requests),
				() => X("st_peak", { count: Z(B(s).catalog.peak) }),
				() => X("st_clients")
			]), U(e, t);
		};
		G(n, (e) => {
			B(s).log.state === "ok" && e(o);
		});
		var c = R(n, 2), l = (e) => {
			var t = aC(), n = F(t), r = F(n), i = F(r), a = R(i);
			{
				let e = /* @__PURE__ */ M(() => X("st_jobs_help"));
				Q(a, { get text() {
					return B(e);
				} });
			}
			j(r), j(n);
			var o = R(n, 2), c = (e) => {
				var t = mS(), n = L(t, !0);
				z((e) => W(n, e), [() => X("st_no_jobs")]), U(e, t);
			}, l = (e) => {
				var t = iC(), n = F(t), r = F(n), i = F(r), a = F(i), o = L(a, !0), c = R(a), l = L(c, !0), u = R(c), d = L(u, !0), f = R(u), m = L(f, !0), h = R(f), g = L(h, !0), v = R(h), y = L(v, !0), b = L(R(v), !0);
				j(i), j(r);
				var x = R(r);
				K(x, 21, () => B(s).jobs, (e) => e.type, (e, t) => {
					var n = rC(), r = F(n), i = L(r, !0), a = R(r), o = L(a, !0), s = R(a), c = L(s, !0), l = R(s), u = L(l, !0), d = R(l), f = L(d, !0), m = R(d);
					let h;
					var g = L(m, !0), v = L(R(m), !0);
					j(n), z((e, n, r, a, s, l, d) => {
						W(i, e), W(o, n), W(c, r), W(u, a), W(f, s), h = q(m, 1, "r svelte-mb0asx", null, h, { bad: B(t).failed > 0 }), W(g, l), W(v, d);
					}, [
						() => _(B(t).type),
						() => Z(B(t).jobs),
						() => Z(B(t).records),
						() => Z(B(t).waiting),
						() => Z(B(t).running),
						() => Z(B(t).failed),
						() => p(B(t).last)
					]), U(e, n);
				}), j(x), j(n), j(t), z((e, t, n, r, i, a, s) => {
					W(o, e), W(l, t), W(d, n), W(m, r), W(g, i), W(y, a), W(b, s);
				}, [
					() => X("st_job"),
					() => X("st_job_count"),
					() => X("st_records"),
					() => X("st_waiting"),
					() => X("st_running"),
					() => X("st_failed"),
					() => X("st_last")
				]), U(e, t);
			};
			G(o, (e) => {
				B(s).jobs.length ? e(l, -1) : e(c);
			}), j(t), z((e) => W(i, `${e ?? ""} `), [() => X("st_jobs")]), U(e, t);
		};
		G(c, (e) => {
			B(s).jobs && e(l);
		});
		var d = R(c, 2), f = F(d), m = F(f), y = L(m, !0), b = R(m, 2), x = F(b);
		J(x);
		var S = R(x, 2, !0);
		j(b), j(f);
		var C = R(f, 2), w = L(C, !0), T = R(C, 2), E = (e) => {
			var t = oC(), n = L(t, !0);
			z((e) => W(n, e), [() => X("st_cron_off")]), U(e, t);
		};
		G(T, (e) => {
			B(s).cron_log || e(E);
		});
		var D = R(T, 2), ee = (e) => {
			var t = mS(), n = L(t, !0);
			z((e) => W(n, e), [() => X("st_none_seen")]), U(e, t);
		};
		G(D, (e) => {
			B(h).length || e(ee);
		}), K(R(D, 2), 16, () => r, (e) => e, (e, t) => {
			let n = /* @__PURE__ */ M(() => B(h).filter((e) => e.group === t));
			var r = ep(), i = I(r), a = (e) => {
				var r = uC(), i = I(r), a = L(i, !0), o = R(i, 2), s = F(o), c = R(F(s));
				K(c, 21, () => B(n), (e) => e.name, (e, t) => {
					var n = lC(), r = F(n), i = L(r, !0), a = R(r), o = L(a, !0), s = R(a), c = F(s), l = (e) => {
						var t = sC(), n = L(t, !0);
						z((e) => W(n, e), [() => X("st_now")]), U(e, t);
					}, u = (e) => {
						var n = _f();
						z((e) => W(n, e), [() => X("st_ran", {
							count: Z(B(t).runs),
							ago: p(B(t).last)
						})]), U(e, n);
					}, d = (e) => {
						var t = cC(), n = L(t, !0);
						z((e) => W(n, e), [() => X("st_unseen")]), U(e, t);
					};
					G(c, (e) => {
						B(t).running ? e(l) : B(t).runs ? e(u, 1) : e(d, -1);
					}), j(s), j(n), z((e) => {
						W(i, B(t).name), W(o, e);
					}, [() => g(B(t))]), U(e, n);
				}), j(c), j(s), j(o), z((e) => W(a, e), [() => X(`sg_${t}`)]), U(e, r);
			};
			G(i, (e) => {
				B(n).length && e(a);
			}), U(e, r);
		}), j(d), z((e, t, n) => {
			W(y, e), W(S, t), W(w, n);
		}, [
			() => X("st_programs"),
			() => X("st_seen_only"),
			() => X("st_programs_text")
		]), ph(x, () => B(u), (e) => P(u, e)), U(e, t);
	};
	G(k, (e) => {
		B(s) && e(de);
	}), z((e, t, n, r) => {
		W(C, `${e ?? ""} `), Y(E, "aria-label", t), D.disabled = B(l), W(ee, n), W(ne, r);
	}, [
		() => X("st_title"),
		() => X("f_range"),
		() => B(l) ? X("searching") : X("st_refresh"),
		() => X("st_intro")
	]), V("change", E, d), _m(E, () => B(o), (e) => P(o, e)), V("click", D, d), U(e, y), _t();
}
of(["change", "click"]);
// src/lib/checks.js
var mC = {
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
function hC(e) {
	let t = "chk_" + e.code;
	return lg(t) ? X(t, Object.fromEntries((mC[e.code] ?? []).map((t, n) => [t, e.args?.[n] ?? ""]))) : e.text;
}
var gC = (e) => e.code + "|" + (e.args ?? []).join("|"), _C = /* @__PURE__ */ H("<li><span class=\"mark svelte-q59ikx\" aria-hidden=\"true\"> </span><span> </span></li>"), ew = /* @__PURE__ */ H("<span class=\"ask svelte-q59ikx\"> </span> <button type=\"button\" class=\"ks-btn\"> </button> <button type=\"button\" class=\"ks-btn primary\"> </button>", 1), tw = /* @__PURE__ */ H("<button type=\"button\" class=\"ks-btn small\"> </button>"), nw = /* @__PURE__ */ H("<div tabindex=\"-1\" role=\"region\"><h2 class=\"svelte-q59ikx\"> </h2> <p class=\"svelte-q59ikx\"> </p> <ul class=\"svelte-q59ikx\"></ul> <div class=\"ks-inline\"><!></div></div>");
function rw(e, t) {
	gt(t, !0);
	let n = ig(t, "saving", 3, !1), r = /* @__PURE__ */ N(void 0);
	ag(() => {
		B(r).scrollIntoView({ block: "center" }), B(r).focus({ preventScroll: !0 });
	});
	let i = /* @__PURE__ */ M(() => t.report.checks ?? []), a = /* @__PURE__ */ M(() => B(i).some((e) => e.level === "stop")), o = /* @__PURE__ */ M(() => B(i).some((e) => e.level === "warn")), s = {
		ok: "\u2713",
		warn: "!",
		stop: "\u2715"
	}, c = {
		stop: 0,
		warn: 1,
		ok: 2
	}, l = /* @__PURE__ */ M(() => [...B(i)].sort((e, t) => c[e.level] - c[t.level]));
	var u = nw(), d = F(u), f = L(d, !0), p = R(d, 2), m = L(p, !0), h = R(p, 2);
	K(h, 21, () => B(l), (e) => e.code + (e.args ?? []).join(), (e, t) => {
		var n = _C(), r = F(n), i = L(r, !0), a = L(R(r), !0);
		j(n), z((e) => {
			q(n, 1, lp(B(t).level), "svelte-q59ikx"), W(i, s[B(t).level]), W(a, e);
		}, [() => hC(B(t))]), U(e, n);
	}), j(h);
	var g = R(h, 2), _ = F(g), v = (e) => {
		var r = ew(), i = I(r), a = L(i, !0), o = R(i, 2), s = L(o, !0), c = R(o, 2), l = L(c, !0);
		z((e, t, r) => {
			W(a, e), W(s, t), c.disabled = n(), W(l, r);
		}, [
			() => X("sc_ask"),
			() => X("sc_back"),
			() => X("sc_anyway")
		]), V("click", o, function(...e) {
			t.close?.apply(this, e);
		}), V("click", c, function(...e) {
			t.saveAnyway?.apply(this, e);
		}), U(e, r);
	}, y = (e) => {
		var n = tw(), r = L(n, !0);
		z((e) => W(r, e), [() => X("sc_back")]), V("click", n, function(...e) {
			t.close?.apply(this, e);
		}), U(e, n);
	};
	G(_, (e) => {
		t.report.ask && !B(a) ? e(v) : e(y, -1);
	}), j(g), j(u), tg(u, (e) => P(r, e), () => B(r)), z((e, t, n) => {
		q(u, 1, `report ${B(a) ? "stop" : B(o) ? "warn" : "ok"}`, "svelte-q59ikx"), Y(u, "aria-label", e), W(f, t), W(m, n);
	}, [
		() => X("sc_title"),
		() => X("sc_title"),
		() => B(a) ? X("sc_stop") : B(o) ? X("sc_warn") : X("sc_ok")
	]), U(e, u), _t();
}
of(["click"]);
// src/lib/validate.js
var iw = /^[A-Za-z0-9]{2}$/, aw = /^(\d{1,3})(\.\d{1,3}){3}(\/\d{1,2})?$/, ow = /^[0-9A-Fa-f:]+(\/\d{1,3})?$/;
function sw(e) {
	let t = e.trim();
	if (aw.test(t)) {
		let [e, n] = t.split("/");
		return e.split(".").every((e) => Number(e) <= 255) && (n === void 0 || Number(n) <= 32);
	}
	return t.includes(":") && ow.test(t) && (!t.includes("/") || Number(t.split("/")[1]) <= 128);
}
function cw(e, { home: t = [] } = {}) {
	let n = [], r = e?.policy ?? {}, i = (e) => (e ?? []).map((e) => String(e).trim().toUpperCase()), a = i(r.block_countries), o = i(r.check_countries);
	for (let e of [...a, ...o]) iw.test(e) || n.push({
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
		let e = (t ?? []).find((e) => String(e).trim() && !sw(String(e)));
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
		let r = (e.cidrs ?? []).find((e) => String(e).trim() && !sw(String(e)));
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
var lw = "data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20400%20500'%20role='img'%20aria-labelledby='t'%3e%3ctitle%20id='t'%3eThe%20Koha%20Sentinel,%20a%20sly%20hedgehog%20with%20an%20S%20emblem%20on%20his%20chest%3c/title%3e%3cellipse%20cx='205'%20cy='478'%20rx='92'%20ry='10'%20fill='%2314211f'%20opacity='.12'/%3e%3cpath%20d='M141.4,360.5%20L128.0,402.5%20L125.8,334.0%20L107.1,369.4%20L114.4,301.9%20L91.3,328.7%20L107.7,266.1%20L81.5,282.8%20L106.1,228.6%20L78.4,234.2%20L109.7,191.6%20L82.0,185.7%20L118.3,157.0%20L92.2,140.1%20L131.5,126.9%20L108.4,99.9%20L148.3,103.0%20L129.7,67.4%20L168.0,86.6%20L154.8,44.5%20L189.4,78.7%20L182.4,32.4%20L211.3,79.7%20L210.8,31.8%20L232.5,89.5%20Z'%20fill='%23123a33'/%3e%3cpath%20d='M149.8,343.5%20L136.3,367.2%20L136.1,314.1%20L119.6,330.3%20L127.3,279.0%20L109.0,286.5%20L124.0,241.0%20L105.3,239.2%20L126.5,202.7%20L108.7,191.8%20L134.5,167.0%20L118.9,147.8%20L147.4,136.5%20L135.3,110.5%20L164.4,113.6%20L156.6,82.5%20L184.2,99.8%20L181.2,66.0%20L205.3,96.1%20L207.4,62.2%20L226.1,102.9%20Z'%20fill='%231d6f5c'/%3e%3cpath%20d='M170,268%20C132,258%20104,276%2076,262%20C90,286%2084,300%2066,314%20C104,320%20138,304%20176,292%20Z'%20fill='%23b97514'/%3e%3cpath%20d='M172,262%20C136,246%20112,258%2084,240%20C94,264%2090,280%2072,292%20C110,300%20142,286%20178,284%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M236,300%20C262,304%20282,286%20286,258'%20stroke='%23123a33'%20stroke-width='20'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M222,388%20L228,446'%20stroke='%23123a33'%20stroke-width='20'%20stroke-linecap='round'/%3e%3cpath%20d='M210,452%20C210,438%20228,432%20246,436%20C264,440%20276,452%20274,464%20C254,470%20226,470%20210,464%20Z'%20fill='%23123a33'/%3e%3cpath%20d='M214,440%20C222,432%20240,432%20250,438%20L246,448%20C236,444%20224,444%20214,450%20Z'%20fill='%23b97514'/%3e%3cpath%20d='M186,390%20L180,448'%20stroke='%231d6f5c'%20stroke-width='22'%20stroke-linecap='round'/%3e%3cpath%20d='M160,456%20C160,440%20180,434%20200,438%20C220,442%20234,456%20232,470%20C210,476%20178,476%20160,470%20Z'%20fill='%2314211f'/%3e%3cpath%20d='M164,444%20C174,434%20194,434%20206,440%20L202,452%20C190,448%20176,448%20164,454%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M204,262%20C240,262%20256,296%20252,340%20C250,376%20236,402%20206,404%20C176,406%20160,380%20160,344%20C160,300%20172,262%20204,262%20Z'%20fill='%231d6f5c'/%3e%3cpath%20d='M216,280%20C240,282%20250,308%20246,342%20C244,372%20232,392%20212,394%20C194,394%20186,372%20186,344%20C186,310%20196,280%20216,280%20Z'%20fill='%23f7ecd6'/%3e%3cg%20transform='translate(219,334)%20skewY(-4)'%3e%3cpath%20d='M0,-36%20L24,-27%20C24,2%2015,22%200,31%20C-15,22%20-24,2%20-24,-27%20Z'%20fill='%23e9a23b'%20stroke='%23b97514'%20stroke-width='3.5'%20stroke-linejoin='round'/%3e%3cpath%20d='M10,-15%20C7,-22%20-11,-22%20-11,-12%20C-11,-2%2011,-5%2011,6%20C11,17%20-9,16%20-12,9'%20stroke='%23123a33'%20stroke-width='6.5'%20stroke-linecap='round'%20fill='none'/%3e%3c/g%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%23123a33'%20stroke-width='27'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%231d6f5c'%20stroke-width='21'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M176,292%20C150,304%20144,332%20158,352'%20stroke='%232a8a73'%20stroke-width='5'%20stroke-linecap='round'%20fill='none'%20opacity='.5'%20transform='translate(-6,-2)'/%3e%3ccircle%20cx='162'%20cy='356'%20r='14'%20fill='%23f7ecd6'/%3e%3cpath%20d='M162,254%20C186,276%20236,278%20262,256%20C264,272%20256,286%20242,290%20C218,298%20190,296%20172,288%20C162,282%20158,268%20162,254%20Z'%20fill='%23e9a23b'/%3e%3cpath%20d='M172,272%20C196,286%20230,286%20252,272'%20stroke='%23b97514'%20stroke-width='3'%20fill='none'%20stroke-linecap='round'%20opacity='.7'/%3e%3cg%20transform='translate(262,92)%20rotate(22)'%3e%3cellipse%20rx='15'%20ry='20'%20fill='%23123a33'/%3e%3c/g%3e%3cpath%20d='M131.8,211.0%20L109.6,225.0%20L121.7,184.8%20L96.0,191.0%20L120.8,156.8%20L94.4,154.6%20L129.1,130.0%20L104.9,119.6%20L145.8,107.2%20L126.2,89.8%20L169.1,90.9%20L156.3,68.3%20L196.5,82.7%20L191.8,57.3%20L225.2,83.7%20L229.1,58.1%20L252.0,93.5%20Z'%20fill='%232a8a73'/%3e%3cg%20transform='translate(160,104)%20rotate(-28)'%3e%3cellipse%20rx='21'%20ry='26'%20fill='%231d6f5c'/%3e%3cellipse%20cx='2'%20cy='4'%20rx='11'%20ry='15'%20fill='%23e7a48f'/%3e%3c/g%3e%3cellipse%20cx='212'%20cy='172'%20rx='90'%20ry='82'%20fill='%231d6f5c'/%3e%3cpath%20d='M214,122%20C236,104%20280,112%20296,150%20C300,162%20302,172%20306,180%20C322,186%20334,196%20332,208%20C330,222%20312,228%20298,232%20C286,252%20262,264%20236,264%20C196,264%20166,236%20164,196%20C162,158%20186,128%20214,122%20Z'%20fill='%23f7ecd6'/%3e%3cpath%20d='M176,226%20C196,256%20258,262%20292,236%20C280,256%20258,266%20236,266%20C208,266%20186,250%20176,226%20Z'%20fill='%23e9d8b8'/%3e%3cellipse%20cx='226'%20cy='170'%20rx='24'%20ry='27'%20fill='%23fff'%20stroke='%2314211f'%20stroke-width='3'/%3e%3ccircle%20cx='236'%20cy='176'%20r='12'%20fill='%2314211f'/%3e%3ccircle%20cx='240'%20cy='171'%20r='3.6'%20fill='%23fff'/%3e%3cellipse%20cx='278'%20cy='168'%20rx='15'%20ry='23'%20fill='%23fff'%20stroke='%2314211f'%20stroke-width='3'/%3e%3ccircle%20cx='284'%20cy='174'%20r='9'%20fill='%2314211f'/%3e%3ccircle%20cx='287'%20cy='170'%20r='2.8'%20fill='%23fff'/%3e%3cpath%20d='M199,168%20C201,138%20251,138%20253,168%20C240,154%20212,154%20199,168%20Z'%20fill='%23f7ecd6'%20stroke='%23f7ecd6'%20stroke-width='5'/%3e%3cpath%20d='M200,168%20C213,154%20240,154%20252,168'%20stroke='%2314211f'%20stroke-width='5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M261,162%20C263,138%20293,136%20295,158%20C286,148%20270,150%20261,162%20Z'%20fill='%23f7ecd6'%20stroke='%23f7ecd6'%20stroke-width='5'/%3e%3cpath%20d='M262,162%20C270,150%20286,148%20294,158'%20stroke='%2314211f'%20stroke-width='4.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M196,148%20C212,138%20236,140%20254,152'%20stroke='%23123a33'%20stroke-width='7.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M264,136%20C276,122%20290,122%20300,132'%20stroke='%23123a33'%20stroke-width='7'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M318,190%20C328,188%20338,196%20336,206%20C334,214%20320,214%20314,206%20C310,200%20312,192%20318,190%20Z'%20fill='%2314211f'/%3e%3cellipse%20cx='324'%20cy='196'%20rx='4'%20ry='2.2'%20fill='%23fff'%20opacity='.6'/%3e%3cpath%20d='M238,238%20C258,246%20284,242%20304,228'%20stroke='%2314211f'%20stroke-width='4.5'%20fill='none'%20stroke-linecap='round'/%3e%3cpath%20d='M236,230%20C232,234%20232,240%20236,246'%20stroke='%2314211f'%20stroke-width='4'%20fill='none'%20stroke-linecap='round'/%3e%3cellipse%20cx='204'%20cy='212'%20rx='12'%20ry='7'%20fill='%23e7a48f'%20opacity='.45'/%3e%3ccircle%20cx='288'%20cy='256'%20r='13'%20fill='%23f7ecd6'/%3e%3cpath%20d='M290,248%20C294,242%20298,238%20304,236'%20stroke='%23f7ecd6'%20stroke-width='8'%20stroke-linecap='round'%20fill='none'/%3e%3cpath%20d='M278,262%20C284,268%20294,268%20300,260'%20stroke='%23e9d8b8'%20stroke-width='2.5'%20stroke-linecap='round'%20fill='none'/%3e%3c/svg%3e", uw = /* @__PURE__ */ H("<button type=\"button\" role=\"tab\"> </button>"), dw = /* @__PURE__ */ H("<div class=\"ks-note error\"><b> </b> </div>"), fw = /* @__PURE__ */ H("<div class=\"ks-note warn\"> <button type=\"button\" class=\"ks-btn small primary\"> </button></div>"), pw = /* @__PURE__ */ H("<div class=\"ks-note error\"> <button type=\"button\" class=\"ks-btn small\"> </button></div>"), mw = /* @__PURE__ */ H("<div class=\"ks-empty\"> </div>"), hw = /* @__PURE__ */ H("<span class=\"err svelte-1n46o8q\"> </span>"), gw = /* @__PURE__ */ H("<span class=\"good svelte-1n46o8q\"> </span>"), _w = /* @__PURE__ */ H("<!> <div><div class=\"msg svelte-1n46o8q\" aria-live=\"polite\"><!></div> <button type=\"button\" class=\"ks-btn\"> </button> <button type=\"button\" class=\"ks-btn\"> </button> <button type=\"button\" class=\"ks-btn primary\"> </button></div>", 1), eT = /* @__PURE__ */ H("<header class=\"top svelte-1n46o8q\"><div class=\"brand svelte-1n46o8q\"><img alt=\"\" width=\"44\" height=\"55\"/> <div><h1 class=\"svelte-1n46o8q\">Koha Sentinel</h1> <p class=\"ks-sub\"> </p></div></div> <span> </span></header> <div class=\"tabs svelte-1n46o8q\" role=\"tablist\" tabindex=\"-1\"></div> <!> <div role=\"tabpanel\"><!></div> <!>", 1);
of(["keydown", "click"]);
// src/main.js
var tT = document.getElementById("koha-sentinel");
tT && (tT.replaceChildren(), function(e, t) {
	return function(e, t) {
		return rp(e, t);
	}(e, t);
}(function(e, t) {
	gt(t, !0);
	let n = ig(t, "view", 3, "live"), r = ig(t, "version", 3, ""), i = ig(t, "instance", 3, ""), a = ig(t, "guides", 3, "");
	fg(t.api, i());
	let o = [
		{
			id: "live",
			label: X("tab_live")
		},
		{
			id: "logs",
			label: X("tab_logs")
		},
		{
			id: "staff",
			label: X("tab_staff")
		},
		{
			id: "settings",
			label: X("tab_settings")
		},
		{
			id: "advanced",
			label: X("tab_advanced")
		},
		{
			id: "setup",
			label: X("tab_setup")
		}
	], s = /* @__PURE__ */ N(oa(o.some((e) => e.id === n()) ? n() : "live")), c = /* @__PURE__ */ N(null);
	function l(e, t) {
		P(c, {
			ip: e,
			action: t
		}, !0), P(s, "logs"), window.scrollTo(0, 0);
	}
	ls(() => {
		B(s) !== "logs" && P(c, null);
	});
	let u = /* @__PURE__ */ N(oa({
		report: null,
		busy: !1,
		error: ""
	}));
	function d(e) {
		t7(B(m), e), P(g, ""), P(v, ""), P(s, "settings"), window.scrollTo(0, 0);
	}
	function f(e) {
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
	let p = /* @__PURE__ */ N(null), m = /* @__PURE__ */ N(null), h = /* @__PURE__ */ N(""), g = /* @__PURE__ */ N(""), _ = /* @__PURE__ */ N(!1), v = /* @__PURE__ */ N(""), y = /* @__PURE__ */ N(null), b = /* @__PURE__ */ M(() => B(p) !== null && JSON.stringify(B(p)) !== JSON.stringify(B(m)));
	async function x() {
		try {
			let e = await mg("/settings");
			P(p, f(e.settings), !0), P(m, structuredClone(f(e.settings)), !0), P(h, "");
		} catch (e) {
			P(h, e.message, !0);
		}
	}
	let S = 0;
	async function C() {
		try {
			P(y, await mg("/setup"), !0);
		} catch {
			return;
		}
		B(y).updating ? ++S > 8 ? (B(y).updating = 0, S = 0) : setTimeout(C, 2e3) : S = 0;
	}
	let w = /* @__PURE__ */ N(null), T = /* @__PURE__ */ N(!1), E = /* @__PURE__ */ new Set();
	ls(() => {
		JSON.stringify(B(m)), P(w, null);
	});
	async function D() {
		let e = at(B(m));
		if (e.policy.known_bad.mode !== "off" && B(y)?.status?.live && !B(y).status.live.known_bad?.ready) try {
			await hg("/known-bad");
		} catch {}
		return e_(e);
	}
	async function ee() {
		P(T, !0), P(g, ""), P(v, "");
		try {
			P(w, {
				...await D(),
				ask: !1
			}, !0);
		} catch (e) {
			P(g, e.message, !0);
		} finally {
			P(T, !1);
		}
	}
	async function te(e = !1) {
		let t = cw(at(B(m)), { home: B(y)?.status?.live?.country_main ?? [] });
		if (t.length) P(g, t.map((e) => X(e.key, {
			...e.vars,
			field: e.vars.field ? X(e.vars.field) : ""
		})).join(" "), !0), P(v, "");
		else {
			P(_, !0), P(g, ""), P(v, "");
			try {
				let t = (e) => (e.checks ?? []).filter((e) => e.level === "warn");
				e && t(B(w) ?? {}).forEach((e) => E.add(gC(e)));
				let n = await D(), r = (n.checks ?? []).find((e) => e.level === "stop");
				if (r) {
					P(w, n, !0), P(g, hC(r), !0);
					return;
				}
				if (t(n).some((e) => !E.has(gC(e)))) {
					P(w, {
						...n,
						ask: !0
					}, !0);
					return;
				}
				P(w, null);
				let i = await t_(at(B(m)));
				P(p, f(i.settings), !0), P(m, structuredClone(f(i.settings)), !0), P(v, i.live ? X("saved_live") : X("saved_later"), !0), setTimeout(() => P(v, ""), 6e3), C();
			} catch (e) {
				P(g, e.message, !0);
			} finally {
				P(_, !1);
			}
		}
	}
	function ne() {
		P(m, structuredClone(at(B(p))), !0), P(g, "");
	}
	async function re() {
		try {
			let e = await mg("/settings/defaults"), t = B(m)?.server?.mode;
			P(m, structuredClone(f(e.settings)), !0), t && (B(m).server.mode = t), B(p)?.alerts && (B(m).alerts = structuredClone(at(B(p).alerts))), P(g, "");
		} catch (e) {
			P(g, e.message, !0);
			return;
		}
		if (await te(), !(B(g) || B(w))) {
			try {
				await hg("/start-over"), P(v, X("start_over_done"), !0);
			} catch {
				P(v, X("start_over_saved_only"), !0);
			}
			setTimeout(() => P(v, ""), 8e3);
		}
	}
	async function ie(e) {
		let t = await mg("/settings"), n = structuredClone(f(t.settings));
		n.client_ip.trusted_proxies = [.../* @__PURE__ */ new Set([...n.client_ip.trusted_proxies ?? [], e])];
		let r = await t_(n);
		P(p, f(r.settings), !0), P(m, structuredClone(f(r.settings)), !0);
	}
	async function ae(e) {
		let t = await mg("/settings"), n = structuredClone(f(t.settings)), r = e + (e.includes(":") ? "/128" : "/32");
		n.policy.deny_cidrs = [.../* @__PURE__ */ new Set([...n.policy.deny_cidrs ?? [], r])];
		let i = await t_(n);
		return P(p, f(i.settings), !0), P(m, structuredClone(f(i.settings)), !0), r;
	}
	async function oe(e, t) {
		let n = await mg("/settings"), r = structuredClone(f(n.settings)), i = e.toUpperCase();
		for (let e of ["block_countries", "check_countries"]) r.policy[e] = (r.policy[e] ?? []).filter((e) => e.toUpperCase() !== i);
		r.policy[t] = [...r.policy[t], i];
		let a = await t_(r);
		P(p, f(a.settings), !0), P(m, structuredClone(f(a.settings)), !0);
	}
	ag(() => {
		x(), C();
	});
	let se = /* @__PURE__ */ M(() => {
		let e = B(y)?.status;
		if (!e) return {
			tone: "idle",
			text: X("state_checking")
		};
		if (!e.installed_version) return {
			tone: "stop",
			text: X("state_not_installed")
		};
		if (!e.running) return {
			tone: "stop",
			text: X("state_not_running")
		};
		if (e.apache_enabled === 0) return {
			tone: "check",
			text: X("state_not_connected")
		};
		let t = e.live?.mode;
		return t === "enforce" ? {
			tone: "ok",
			text: X("state_protecting")
		} : t === "monitor" ? {
			tone: "check",
			text: X("state_watching")
		} : {
			tone: "idle",
			text: X("state_off")
		};
	});
	var ce = eT(), O = I(ce), le = F(O), ue = F(le), k = R(ue, 2), de = L(R(F(k), 2), !0);
	j(k), j(le);
	var A = R(le, 2), fe = L(A, !0);
	j(O);
	var pe = R(O, 2);
	K(pe, 21, () => o, (e) => e.id, (e, t) => {
		var n = uw();
		let r;
		var i = L(n, !0);
		z(() => {
			Y(n, "id", `ks-tab-${B(t).id ?? ""}`), Y(n, "aria-selected", B(s) === B(t).id), Y(n, "tabindex", B(s) === B(t).id ? 0 : -1), r = q(n, 1, "svelte-1n46o8q", null, r, { active: B(s) === B(t).id }), W(i, B(t).label);
		}), V("click", n, () => P(s, B(t).id, !0)), U(e, n);
	}), j(pe);
	var me = R(pe, 2), he = (e) => {
		var t = dw(), n = F(t), r = L(n, !0), i = R(n);
		j(t), z((e) => {
			W(r, e), W(i, ` ${B(y).status.live.problem ?? ""}`);
		}, [() => X("sc_problem")]), U(e, t);
	};
	G(me, (e) => {
		B(y)?.status?.live?.problem && e(he);
	});
	var ge = R(me, 2), _e = F(ge), et = (e) => {
		lv(e, {
			get setup() {
				return B(y);
			},
			goSetup: () => P(s, "setup"),
			trustProxy: ie,
			alwaysBlock: ae,
			openLogs: l
		});
	}, tt = (e) => {
		{
			let t = /* @__PURE__ */ M(() => B(m) ? d : null);
			cS(e, {
				setCountry: oe,
				get review() {
					return B(t);
				},
				get start() {
					return B(c);
				},
				back: () => P(s, "live"),
				get ai() {
					return B(u);
				},
				set ai(e) {
					P(u, e, !0);
				}
			});
		}
	}, nt = (e) => {
		pC(e, {});
	}, rt = (e) => {
		f5(e, {
			get version() {
				return r();
			},
			get guides() {
				return a();
			},
			reload: C,
			get setup() {
				return B(y);
			},
			set setup(e) {
				P(y, e, !0);
			}
		});
	}, it = (e) => {
		var t = fw(), n = F(t), r = R(n), i = L(r, !0);
		j(t), z((e, t) => {
			W(n, `${e ?? ""} `), W(i, t);
		}, [() => X("install_first"), () => X("open_setup")]), V("click", r, () => P(s, "setup")), U(e, t);
	}, ot = (e) => {
		var t = pw(), n = F(t), r = R(n), i = L(r, !0);
		j(t), z((e) => {
			W(n, `${B(h) ?? ""} `), W(i, e);
		}, [() => X("try_again")]), V("click", r, x), U(e, t);
	}, st = (e) => {
		var t = mw(), n = L(t, !0);
		z((e) => W(n, e), [() => X("loading_settings")]), U(e, t);
	}, ct = (e) => {
		{
			let t = /* @__PURE__ */ M(() => B(y)?.status?.live);
			ob(e, {
				get live() {
					return B(t);
				},
				refresh: C,
				get draft() {
					return B(m);
				},
				set draft(e) {
					P(m, e, !0);
				}
			});
		}
	}, lt = (e) => {
		{
			let t = /* @__PURE__ */ M(() => B(y)?.plugin_version ?? "");
			dx(e, {
				reset: re,
				get saved() {
					return B(p);
				},
				get dirty() {
					return B(b);
				},
				get version() {
					return B(t);
				},
				get draft() {
					return B(m);
				},
				set draft(e) {
					P(m, e, !0);
				}
			});
		}
	};
	G(_e, (e) => {
		B(s) === "live" ? e(et) : B(s) === "logs" ? e(tt, 1) : B(s) === "staff" ? e(nt, 2) : B(s) === "setup" ? e(rt, 3) : B(h) && B(y)?.status && !B(y).status.installed_version ? e(it, 4) : B(h) ? e(ot, 5) : B(m) ? B(s) === "settings" ? e(ct, 7) : e(lt, -1) : e(st, 6);
	}), j(ge);
	var ut = R(ge, 2), dt = (e) => {
		var t = _w(), n = I(t), r = (e) => {
			rw(e, {
				get report() {
					return B(w);
				},
				get saving() {
					return B(_);
				},
				saveAnyway: () => te(!0),
				close: () => P(w, null)
			});
		};
		G(n, (e) => {
			B(w) && e(r);
		});
		var i = R(n, 2);
		let a;
		var o = F(i), s = F(o), c = (e) => {
			var t = hw(), n = L(t, !0);
			z((e) => W(n, e), [() => X("not_saved", { reason: B(g) })]), U(e, t);
		}, l = (e) => {
			var t = gw(), n = L(t, !0);
			z(() => W(n, B(v))), U(e, t);
		}, u = (e) => {
			var t = _f();
			z((e) => W(t, e), [() => X("unsaved")]), U(e, t);
		}, d = (e) => {
			var t = _f();
			z((e) => W(t, e), [() => X("all_saved")]), U(e, t);
		};
		G(s, (e) => {
			B(g) ? e(c) : B(v) ? e(l, 1) : B(b) ? e(u, 2) : e(d, -1);
		}), j(o);
		var f = R(o, 2), p = L(f, !0), m = R(f, 2), h = L(m, !0), y = R(m, 2), x = L(y, !0);
		j(i), z((e, t, n) => {
			a = q(i, 1, "savebar svelte-1n46o8q", null, a, { dirty: B(b) }), f.disabled = B(T) || B(_), W(p, e), m.disabled = !B(b) || B(_), W(h, t), y.disabled = !B(b) || B(_), W(x, n);
		}, [
			() => B(T) ? X("sc_running") : X("sc_run"),
			() => X("discard"),
			() => B(_) ? X("saving") : X("save")
		]), V("click", f, ee), V("click", m, ne), V("click", y, () => te()), U(e, t);
	};
	G(ut, (e) => {
		(B(s) === "settings" || B(s) === "advanced") && B(m) && e(dt);
	}), z((e, t) => {
		Y(ue, "src", lw), W(de, e), q(A, 1, `ks-badge ${B(se).tone ?? ""}`, "svelte-1n46o8q"), W(fe, B(se).text), Y(pe, "aria-label", t), Y(ge, "aria-labelledby", `ks-tab-${B(s) ?? ""}`);
	}, [() => i() ? X("subtitle", { instance: i() }) : X("subtitle_any"), () => X("tabs_label")]), V("keydown", pe, function(e) {
		let t = o.findIndex((e) => e.id === B(s));
		if (e.key === "ArrowRight") P(s, o[(t + 1) % o.length].id, !0);
		else if (e.key === "ArrowLeft") P(s, o[(t + o.length - 1) % o.length].id, !0);
		else return;
		document.getElementById("ks-tab-" + B(s))?.focus();
	}), U(e, ce), _t();
}, {
	target: tT,
	props: {
		view: tT.dataset.view || "live",
		api: tT.dataset.api || "/api/v1/contrib/sentinel",
		version: tT.dataset.version || "",
		instance: tT.dataset.instance || "",
		guides: tT.dataset.guides || ""
	}
}));
