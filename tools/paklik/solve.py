# Finds half-bubble connectors that give EXACTLY the links of the spreadsheet.
# Connector = clique (same place on all sides) or biclique A x B (mirrored places).
import json, sys, itertools
from ortools.sat.python import cp_model
topic, out = sys.argv[1], sys.argv[2]
rows = [r for r in json.load(open('user_links.json', encoding='utf8')) if r[0] == topic]
cards = [c for c in json.load(open('user_cards.json', encoding='utf8'))[topic]]
name = [c[0] for c in cards]; cat = {c[0]: c[1] for c in cards}; ix = {n: i for i, n in enumerate(name)}
E = {frozenset((ix[r[1]], ix[r[2]])) for r in rows}
K = {frozenset((ix[r[1]], ix[r[2]])) for r in rows if r[3].strip()}
# The quadlet's cards fit each other at the corners already: by default the society cards,
# or the cards given as the 4th argument, separated by |. A key pair inside the quadlet still needs a connector.
soc = {ix[n] for n in sys.argv[4].split('|')} if len(sys.argv) > 4 else {i for i in range(len(name)) if cat[name[i]] == 'társadalom'}
need = {e for e in E if not e <= soc or e in K}
for a, b in itertools.combinations(soc, 2): assert frozenset((a, b)) in E, 'quadlet pair not in the list'
N = {i: {j for j in range(len(name)) if frozenset((i, j)) in E} for i in range(len(name))}

def marks(pairs):
    """Best (+ cards, 3 cards): every + x 3 pair that meets must be a key pair."""
    pairs = set(pairs); key = pairs & K; res = {(frozenset(), frozenset())}
    verts = sorted({v for e in key for v in e})
    for r in range(1, min(4, len(verts)) + 1):
        for P in itertools.combinations(verts, r):
            T = [t for t in verts if t not in P and all(frozenset((p, t)) in key or frozenset((p, t)) not in pairs for p in P) and any(frozenset((p, t)) in key for p in P)]
            # no mark on both sides of a non-key pair is needed beyond + x 3
            if T: res.add((frozenset(P), frozenset(T)))
    def got(m): return frozenset(e for e in key if len(e & m[0]) == 1 and len(e & m[1]) == 1)
    best = {}
    for m in res: best.setdefault(got(m), m)
    # keep only maximal sets
    return [(k, m) for k, m in best.items() if not any(k < o for o in best)]

cands = []
# cliques
def cliques(cur, cand):
    if len(cur) >= 2: yield tuple(cur)
    for i, v in enumerate(cand): yield from cliques(cur + [v], [w for w in cand[i + 1:] if w in N[v]])
for c in cliques([], list(range(len(name)))):
    if len(c) > 6: continue
    pr = [frozenset(p) for p in itertools.combinations(c, 2)]
    if not any(p in need for p in pr) or any(p <= soc and p not in K for p in pr): continue
    for k, m in marks(pr): cands.append(('clique', c, (), frozenset(pr), k, m))
# bicliques with 1 or 2 centres (largest members, plus the members without the weakest ones)
seen = set()
for r in (1, 2):
    for A in itertools.combinations(range(len(name)), r):
        com = set.intersection(*(N[a] for a in A)) - set(A)
        subs = {frozenset(com)}
        if r == 1:
            # leave out cards that are tied together elsewhere
            for c in cliques([], sorted(com)):
                if len(c) <= 3: subs.add(frozenset(com - set(c)))
        for B in subs:
            if len(B) < 3: continue
            pr = frozenset(frozenset((a, b)) for a in A for b in B)
            if (A, B) in seen or not pr & need: continue
            seen.add((A, B))
            for k, m in marks(pr): cands.append(('star', A, tuple(sorted(B)), pr, k, m))
print(topic, 'cards', len(name), 'links', len(E), 'keys', len(K), 'candidates', len(cands), flush=True)

M = cp_model.CpModel(); use = {}; occ = {}
for c, (kind, A, B, pr, k, mk) in enumerate(cands):
    opts = [(s, 0) for s in (-2, -1, 0, 1, 2)] if kind == 'clique' else [(s, g) for s in (1, 2) for g in (1, -1)]
    if kind == 'star' : opts = [(s, 1) for s in (1, 2)] + [(s, -1) for s in (1, 2)]
    for s, g in opts:
        x = M.NewBoolVar(''); use[c, s, g] = x
        for v in A:
            for side, f in (('E', 1), ('N', -1)): occ.setdefault((v, side, s * g * f if g else s), []).append(x)
        for v in B:
            for side, f in (('E', 1), ('N', -1)): occ.setdefault((v, side, -s * g * f), []).append(x)
for l in occ.values(): M.AddAtMostOne(l)
per = {}
for (c, s, g), x in use.items(): per.setdefault(c, []).append(x)
sel = {c: sum(l) for c, l in per.items()}
for c, l in per.items(): M.AddAtMostOne(l)
for e in need: M.AddBoolOr([x for c, l in per.items() if e in cands[c][3] for x in l])
for e in K: M.AddExactlyOne([x for c, l in per.items() if e in cands[c][4] for x in l])   # a key pair scores once
# fewer connectors first, then fewer half-bubbles; a 2-card connector or a double centre is less clear for students
cost = []
for c, (kind, A, B, pr, k, mk) in enumerate(cands):
    w = 30 + 3 * (len(A) + len(B)) + (12 if kind == 'clique' and len(A) == 2 else 0) + (14 if kind == "star" and len(A) == 2 else 0)
    cost += [w * x for x in per[c]]
M.Minimize(sum(cost))
S = cp_model.CpSolver(); S.parameters.max_time_in_seconds = float(sys.argv[3]) if len(sys.argv) > 3 else 150; S.parameters.num_workers = 8
st = S.Solve(M); print(S.StatusName(st), S.ObjectiveValue() if st in (2, 4) else '', S.BestObjectiveBound())
if st in (2, 4):
    res = []
    for (c, s, g), x in use.items():
        if S.Value(x):
            kind, A, B, pr, k, (P, T) = cands[c]
            res.append({'kind': kind, 'slot': s, 'flip': g, 'A': [name[v] for v in A], 'B': [name[v] for v in B], 'plus': [name[v] for v in P], 'three': [name[v] for v in T]})
    res.sort(key=lambda r: (r['kind'], r['slot']))
    for r in res: print(r['kind'], r['slot'], r['flip'], '|', ', '.join(r['A']), '=>' if r['B'] else '', ', '.join(r['B']), '| +', ', '.join(r['plus']), '| 3', ', '.join(r['three']))
    json.dump(res, open(out, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
