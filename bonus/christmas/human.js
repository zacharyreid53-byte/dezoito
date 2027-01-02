// Solves like a person with a pencil: always the easiest step that shows something. Never tries a number to see what happens.
const bits = m => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
const NAME = ['', 'last cell of a total', 'only place in a group', 'only number left for a cell', 'total with 2 open', 'total with 3 open', 'total with 4+ open', 'pair', 'triple', 'four'];
function prep(g) {
  const at = Array.from({ length: g.cells }, () => []);
  g.H.forEach((h, j) => h.forEach(i => at[i].push(j)));
  g.peer = at.map((a, i) => new Set(a.flatMap(j => g.H[j]).filter(k => k !== i)));
  g.kk = g.K.map(k => k.c.map((i, p) => k.c.map((j, q) => q < p && g.peer[i].has(j) ? q : -1).filter(q => q >= 0)));
  return g;
}
function combos(a, k) { const out = [], go = (s, p) => { if (p.length === k) { out.push(p); return; } for (let i = s; i < a.length; i++) go(i + 1, [...p, a[i]]); }; go(0, []); return out; }
function human(g, given) {
  const N = g.n, ALL = (1 << N) - 1, v = given.slice(), C = v.map(x => x ? 0 : ALL), used = Array(10).fill(0), steps = [];
  let mark = 0;
  const drop = (i, n) => { for (const j of g.peer[i]) if (!v[j]) C[j] &= ~(1 << n - 1); };
  v.forEach((x, i) => { if (x) drop(i, x); });
  const put = (i, n, t) => { v[i] = n; C[i] = 0; drop(i, n); used[t]++; steps.push([i, n, Math.max(t, mark)]); mark = 0; };
  const S = k => k.c.reduce((a, i) => a + v[i], 0);
  function cage(q, lo, hi) {
    const k = g.K[q], c = k.c, o = c.filter(i => !v[i]).length;
    if (o < lo || o > hi) return false;
    const ok = c.map(() => 0), w = [];
    const rec = (p, s) => {
      if (p === c.length) { if (s !== k.t) return false; w.forEach((x, a) => { ok[a] |= 1 << x - 1; }); return true; }
      let any = false;
      const rest = c.length - 1 - p;
      for (let x = 1; x <= N; x++) {
        if (v[c[p]] ? v[c[p]] !== x : !(C[c[p]] >> x - 1 & 1)) continue;
        if (s + x + rest > k.t || s + x + rest * N < k.t) continue;
        if (g.kk[q][p].some(a => w[a] === x)) continue;
        w[p] = x; any = rec(p + 1, s + x) || any;
      }
      return any;
    };
    rec(0, 0);
    let ch = false;
    c.forEach((i, a) => { if (!v[i] && ok[a] !== C[i]) { C[i] = ok[a]; ch = true; } });
    return ch;
  }
  const next = () => {
    for (const k of g.K) { const o = k.c.filter(i => !v[i]); if (o.length === 1) { const n = k.t - S(k); if (n < 1 || n > N) return 'bad'; put(o[0], n, 1); return true; } }
    for (const h of g.H) for (let n = 1; n <= N; n++) { if (h.some(i => v[i] === n)) continue; const w = h.filter(i => C[i] >> n - 1 & 1); if (!w.length) return 'bad'; if (w.length === 1) { put(w[0], n, 2); return true; } }
    for (let i = 0; i < v.length; i++) if (!v[i]) { if (!C[i]) return 'bad'; if (bits(C[i]) === 1) { put(i, 32 - Math.clz32(C[i]), 3); return true; } }
    for (const [t, lo, hi] of [[4, 2, 2], [5, 3, 3], [6, 4, 6]]) for (let q = 0; q < g.K.length; q++) if (cage(q, lo, hi)) { used[t]++; mark = Math.max(mark, t); return true; }
    for (const k of [2, 3, 4]) for (const h of g.H) {
      const o = h.filter(i => !v[i]);
      if (o.length <= k) continue;
      for (const c of combos(o.filter(i => bits(C[i]) <= k), k)) {
        const u = c.reduce((m, i) => m | C[i], 0);
        if (bits(u) !== k) continue;
        let ch = false;
        for (const i of o) if (!c.includes(i) && C[i] & u) { C[i] &= ~u; ch = true; }
        if (ch) { used[5 + k]++; mark = Math.max(mark, 5 + k); return true; }
      }
    }
    return false;
  };
  let r;
  do r = next(); while (r === true);
  const left = v.filter(x => !x).length;
  const ok = r === false && !left && g.H.every(h => h.length === N && new Set(h.map(i => v[i])).size === N) && g.K.every(k => S(k) === k.t);
  return { ok, left, v, used, steps, hard: used.reduce((m, x, t) => x ? t : m, 0) };
}
module.exports = { prep, human, NAME };
