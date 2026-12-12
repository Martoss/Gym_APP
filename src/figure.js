// Jednoduché animované ilustrácie cvikov (SVG, paličková postavička) – bez obrázkov z cudzích zdrojov.
// Póza = uhly segmentov v stupňoch (0 = doprava, 90 = hore, -90 = dole), súradnice: zem y = 0, os y hore.
const L = { thigh: 36, shin: 34, torso: 44, neck: 5, head: 8, uarm: 26, farm: 24, foot: 8 }
const rad = d => d * Math.PI / 180
const P = (p, a, l) => [p[0] + l * Math.cos(rad(a)), p[1] + l * Math.sin(rad(a))]
const Y = y => 150 - y
const f1 = n => Math.round(n * 10) / 10

function solveSide(q) {
  const t = q.torso ?? 90
  const hip = [0, 0], sh = P(hip, t, L.torso), nk = P(sh, t, L.neck), hd = P(sh, t, L.neck + L.head)
  const arm = (ua, fa, uaR, faR) => {
    const u = ua ?? t + (uaR ?? -180); const el = P(sh, u, L.uarm)
    const f = fa ?? u + (faR ?? 0); return [el, P(el, f, L.farm)]
  }
  const [el, wr] = arm(q.uarm, q.farm, q.uaR, q.faR)
  const [el2, wr2] = arm(q.uarm2 ?? q.uarm, q.farm2 ?? q.farm, q.uaR2 ?? q.uaR, q.faR2 ?? q.faR)
  const onGround = (q.anchor || [])[0] === 'an'
  const leg = (th, sn, ft) => {
    const kn = P(hip, th ?? -90, L.thigh), an = P(kn, sn ?? -90, L.shin)
    return [kn, an, P(an, ft ?? (onGround ? 0 : (sn ?? -90) + 90), L.foot)]
  }
  const [kn, an, toe] = leg(q.thigh, q.shin, q.foot)
  const [kn2, an2, toe2] = leg(q.thigh2 ?? q.thigh, q.shin2 ?? q.shin, q.foot2 ?? q.foot)
  const J = { hip, sh, nk, hd, el, wr, el2, wr2, kn, an, toe, kn2, an2, toe2 }
  const [aj, ax, ay] = q.anchor || ['hip', 100, 60]
  const dx = ax - J[aj][0], dy = ay - J[aj][1]
  for (const k in J) J[k] = [J[k][0] + dx, J[k][1] + dy]
  return J
}
function solveFront(q) {
  const shY = 114 + (q.lift || 0), cx = 100
  const J = {
    hd: [cx, shY + 15], nk: [cx, shY + 6], shR: [cx + 15, shY], shL: [cx - 15, shY], pel: [cx, 70], hipR: [cx + 8, 70], hipL: [cx - 8, 70],
    knR: [cx + 10, 36], knL: [cx - 10, 36], anR: [cx + 11, 2], anL: [cx - 11, 2], toeR: [cx + 17, 0], toeL: [cx - 17, 0],
  }
  J.elR = P(J.shR, q.uarm ?? -90, L.uarm); J.wrR = P(J.elR, q.farm ?? -90, L.farm)
  J.elL = [2 * cx - J.elR[0], J.elR[1]]; J.wrL = [2 * cx - J.wrR[0], J.wrR[1]]
  return J
}
// ---- Hladká anatomická postava (v1.16): telo ako zaoblené kapsuly bez hrán, svaly ako oblé „bruška“
// položené na tele (prsný sval, brucho, široký sval chrbta, trapéz, zadok, kvadriceps, hamstringy, lýtko,
// deltový sval, biceps, triceps, predlaktie). Všetky cesty majú pevnú štruktúru → plynulá animácia atribútu d.
const WID = { thigh: [18, 12], shin: [12, 8], uarm: [11.5, 9], farm: [9, 6.5], torso: [21, 26], neck: [8, 8], foot: [7, 5] }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], addv = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k]
const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l] }
const rot90 = (v, s) => s > 0 ? [-v[1], v[0]] : [v[1], -v[0]]
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
// predná normála: trup smeruje hore → predok je o 90° v smere hodinových ručičiek; končatiny smerujú dole → proti
const frontN = (a, b, isTorso, flip) => mul(rot90(unit(sub(b, a)), isTorso ? -1 : 1), flip ? -1 : 1)

// ---- primitíva (súradnice výkresu, y hore) → reťazec cesty SVG
const P2s = p => `${f1(p[0])} ${f1(Y(p[1]))}`
/** zaoblená kapsula a→b: boky sa vydúvajú (bf vpredu, bb vzadu), konce oblé */
function capsule(a, b, wa, wb, n0, bf = 1, bb = 1) {
  const u = unit(sub(b, a)), n = n0 || rot90(u, 1), m = lerp(a, b, 0.5), wm = (wa + wb) / 2
  const A1 = addv(a, mul(n, wa / 2)), B1 = addv(b, mul(n, wb / 2)), B2 = addv(b, mul(n, -wb / 2)), A2 = addv(a, mul(n, -wa / 2))
  const C1 = addv(m, mul(n, wm / 2 + bf)), C2 = addv(m, mul(n, -(wm / 2 + bb)))
  const cB1 = addv(B1, mul(u, wb * 0.55)), cB2 = addv(B2, mul(u, wb * 0.55)), cA2 = addv(A2, mul(u, -wa * 0.55)), cA1 = addv(A1, mul(u, -wa * 0.55))
  return `M${P2s(A1)} Q${P2s(C1)} ${P2s(B1)} C${P2s(cB1)} ${P2s(cB2)} ${P2s(B2)} Q${P2s(C2)} ${P2s(A2)} C${P2s(cA2)} ${P2s(cA1)} ${P2s(A1)}Z`
}
/** elipsa so stredom c, dlhou osou v smere u (dĺžka len), šírkou wid; tvar „bruška“ cez 4 Bézierove krivky */
function blob(c, u0, len, wid, taper = 1) {
  const u = unit(u0), n = rot90(u, 1), k = 0.5523, a = len / 2, b = wid / 2
  const P0 = addv(c, mul(u, a)), P1 = addv(c, mul(n, b)), P2 = addv(c, mul(u, -a)), P3 = addv(c, mul(n, -b * taper))
  const q = (p, d, s) => addv(p, mul(d, s))
  return `M${P2s(P0)} C${P2s(q(P0, n, b * k))} ${P2s(q(P1, u, a * k))} ${P2s(P1)} C${P2s(q(P1, u, -a * k))} ${P2s(q(P2, n, b * k))} ${P2s(P2)} ` +
    `C${P2s(q(P2, n, -b * taper * k))} ${P2s(q(P3, u, -a * k))} ${P2s(P3)} C${P2s(q(P3, u, a * k))} ${P2s(q(P0, n, -b * taper * k))} ${P2s(P0)}Z`
}
/** bruško svalu na segmente a→b: t = poloha pozdĺž, side = posun k prednej (+) / zadnej (−) strane, f = podiel dĺžky, w = podiel šírky */
const belly = (a, b, w, n, t, side, f, wf) => {
  const d = Math.hypot(...sub(b, a)), wt = w[0] + (w[1] - w[0]) * t
  return blob(addv(lerp(a, b, t), mul(n, side * wt * 0.14)), sub(b, a), d * f, wt * wf)
}

/** tvary bočnej postavy: [vrstva, oblasť, d] – rovnaké poradie a štruktúra pre začiatok aj koniec pohybu */
function sideShapes(J, q) {
  const fl = !!q.flip, out = []
  const add = (layer, region, d) => out.push([layer, region, d])
  const leg = (h, k, a, t, layer) => {
    const nT = frontN(J[h], J[k], false, fl), nS = frontN(J[k], J[a], false, fl)
    add(layer, 'skin', capsule(J[h], J[k], WID.thigh[0], WID.thigh[1], nT, 2.2, 2))
    add(layer, 'quads', belly(J[h], J[k], WID.thigh, nT, 0.5, 1, 0.88, 0.78))
    add(layer, 'hamstrings', belly(J[h], J[k], WID.thigh, nT, 0.5, -1, 0.82, 0.62))
    add(layer, 'skin', capsule(J[k], J[a], WID.shin[0], WID.shin[1], nS, 0.6, 2.6))
    add(layer, 'calves', belly(J[k], J[a], WID.shin, nS, 0.34, -1, 0.62, 0.82))
    add(layer, 'skin', capsule(J[a], J[t], WID.foot[0], WID.foot[1], null, 0.4, 0.4))
  }
  const arm = (s, e, w, layer) => {
    const nU = frontN(J[s], J[e], false, fl), nF = frontN(J[e], J[w], false, fl)
    add(layer, 'skin', capsule(J[s], J[e], WID.uarm[0], WID.uarm[1], nU, 1.6, 1.8))
    add(layer, 'biceps', belly(J[s], J[e], WID.uarm, nU, 0.56, 1, 0.74, 0.68))
    add(layer, 'triceps', belly(J[s], J[e], WID.uarm, nU, 0.46, -1, 0.8, 0.66))
    add(layer, 'skin', capsule(J[e], J[w], WID.farm[0], WID.farm[1], nF, 1, 1))
    add(layer, 'forearms', belly(J[e], J[w], WID.farm, nF, 0.36, 0, 0.66, 0.84))
    add(layer, 'skin', blob(J[w], sub(J[w], J[e]), 7.5, 6.2))
  }
  leg('hip', 'kn2', 'an2', 'toe2', 'far'); arm('sh', 'el2', 'wr2', 'far')
  // trup + zadok + krk + hlava
  const tn = frontN(J.hip, J.sh, true, fl), tu = sub(J.sh, J.hip), [h0, h1] = WID.torso
  const T = (t, side, f) => addv(lerp(J.hip, J.sh, t), mul(tn, side * f))
  add('near', 'glutes', blob(T(0.02, -1, 6.5), tu, 15, 12))
  add('near', 'skin', capsule(J.hip, J.sh, h0, h1, tn, 2.4, 2.6))
  add('near', 'chest', blob(T(0.78, 1, 6.6), tu, 18, 12))
  add('near', 'abs', blob(T(0.4, 1, 6.6), tu, 23, 8.5))
  add('near', 'obliques', blob(T(0.42, 1, 2), tu, 15, 6))
  add('near', 'lats', blob(T(0.6, -1, 5.8), tu, 24, 12))
  add('near', 'lowback', blob(T(0.22, -1, 6.4), tu, 15, 7.5))
  add('near', 'traps', blob(T(0.97, -1, 5.2), tu, 11, 6.5))
  add('near', 'skin', capsule(J.sh, J.nk, WID.neck[0], WID.neck[1], tn, 0.3, 0.3))
  add('near', 'head', blob(J.hd, tu, 2 * L.head + 1.5, 2 * L.head))
  leg('hip', 'kn', 'an', 'toe', 'near')
  // deltový sval a blízka ruka navrchu
  add('near', 'delts', blob(lerp(J.sh, J.el, 0.16), sub(J.el, J.sh), 15, 12))
  arm('sh', 'el', 'wr', 'near')
  return out
}
function frontShapes(J) {
  const out = [], add = (region, d) => out.push(['near', region, d])
  const leg = (h, k, a, t) => {
    add('skin', capsule(J[h], J[k], WID.thigh[0], WID.thigh[1], null, 2, 2)); add('quads', belly(J[h], J[k], WID.thigh, rot90(unit(sub(J[k], J[h])), 1), 0.5, 0, 0.75, 0.66))
    add('skin', capsule(J[k], J[a], WID.shin[0], WID.shin[1], null, 1.2, 1.2)); add('calves', belly(J[k], J[a], WID.shin, rot90(unit(sub(J[a], J[k])), 1), 0.32, 0, 0.5, 0.75))
    add('skin', capsule(J[a], J[t], WID.foot[0], WID.foot[1], null, 0.4, 0.4))
  }
  const arm = (s, e, w) => {
    add('skin', capsule(J[s], J[e], WID.uarm[0], WID.uarm[1], null, 1.4, 1.4)); add('biceps', belly(J[s], J[e], WID.uarm, rot90(unit(sub(J[e], J[s])), 1), 0.55, 0, 0.65, 0.6))
    add('skin', capsule(J[e], J[w], WID.farm[0], WID.farm[1], null, 1, 1)); add('forearms', belly(J[e], J[w], WID.farm, rot90(unit(sub(J[w], J[e])), 1), 0.38, 0, 0.6, 0.7))
    add('skin', blob(J[w], sub(J[w], J[e]), 7.5, 6.2))
  }
  leg('hipR', 'knR', 'anR', 'toeR'); leg('hipL', 'knL', 'anL', 'toeL')
  const sL = J.shL, sR = J.shR, pel = J.pel, up = [0, 1]
  add('skin', capsule(pel, J.nk, 30, 34, [1, 0], 1.5, 1.5))
  add('obliques', blob(addv(lerp(pel, J.nk, 0.35), [11, 0]), up, 18, 6)); add('obliques', blob(addv(lerp(pel, J.nk, 0.35), [-11, 0]), up, 18, 6))
  add('abs', blob(lerp(pel, J.nk, 0.36), up, 24, 12))
  add('chest', blob(addv(lerp(pel, J.nk, 0.78), [7, 0]), [1, 0.15], 15, 10)); add('chest', blob(addv(lerp(pel, J.nk, 0.78), [-7, 0]), [-1, 0.15], 15, 10))
  add('traps', blob(addv(J.nk, [8, -1]), [1, -0.35], 12, 5)); add('traps', blob(addv(J.nk, [-8, -1]), [-1, -0.35], 12, 5))
  add('head', blob(J.hd, up, 2 * L.head + 1.5, 2 * L.head))
  arm('shR', 'elR', 'wrR'); arm('shL', 'elL', 'wrL')
  add('delts', blob(sR, [1, -0.3], 13, 12)); add('delts', blob(sL, [-1, -0.3], 13, 12))
  return out
}

// oblasť tela → záťaž z cviku (kľúče muscles.js); na postave zvýrazňujeme len hlavné a pomocné (≥ 2)
const REGION = {
  chest: ['chest_upper', 'chest', 'chest_lower'], abs: ['abs', 'abs_lower'], obliques: ['obliques'], lats: ['lats', 'mid_back'], upback: ['lats', 'mid_back', 'traps', 'rear_delt'], lowback: ['lower_back'],
  glutes: ['glutes'], traps: ['traps'], quads: ['quads'], hamstrings: ['hamstrings'], calves: ['calves'],
  biceps: ['biceps'], triceps: ['triceps'], forearms: ['forearms'], delts: ['front_delt', 'side_delt', 'rear_delt'],
}
const levelOf = (m, region) => Math.max(0, ...(REGION[region] || []).map(k => (m && m[k]) || 0))

const TOOLS = {
  db: '<rect x="-8" y="-1.5" width="16" height="3" rx="1"/><rect x="-11" y="-5.5" width="5" height="11" rx="1.5"/><rect x="6" y="-5.5" width="5" height="11" rx="1.5"/>',
  dbv: '<g transform="rotate(90)"><rect x="-8" y="-1.5" width="16" height="3" rx="1"/><rect x="-11" y="-5.5" width="5" height="11" rx="1.5"/><rect x="6" y="-5.5" width="5" height="11" rx="1.5"/></g>',
  bb: '<circle r="11"/><circle r="7.5" class="fg-ring"/><circle r="2.6" class="fg-hole"/>',
  ez: '<circle r="8"/><circle r="5" class="fg-ring"/><circle r="2" class="fg-hole"/>',
  handle: '<rect x="-8" y="-2" width="16" height="4" rx="2"/>',
  pad: '<circle r="5.5"/>',
  sled: '<rect x="-2.5" y="-17" width="5" height="34" rx="2" transform="rotate(-38)"/>',
}

const KT = 'keyTimes="0;0.42;0.58;1" calcMode="spline" keySplines=".45 0 .55 1;0 0 1 1;.45 0 .55 1"'
const DUR = 3.2
const anim = (attr, a, b) => a === b ? '' : `<animate attributeName="${attr}" values="${a};${b};${b};${a}" dur="${DUR}s" repeatCount="indefinite" ${KT}/>`
const animT = (a, b) => a === b ? '' : `<animateTransform attributeName="transform" type="translate" values="${a};${b};${b};${a}" dur="${DUR}s" repeatCount="indefinite" ${KT}/>`

function props(list) {
  return (list || []).map(([k, ...v]) => {
    if (k === 'rect') { const [x, y, w, h, rx = 2] = v; return `<rect class="fg-prop" x="${x}" y="${Y(y + h)}" width="${w}" height="${h}" rx="${rx}"/>` }
    if (k === 'line') { const [x1, y1, x2, y2] = v; return `<line class="fg-prop-l" x1="${x1}" y1="${Y(y1)}" x2="${x2}" y2="${Y(y2)}"/>` }
    if (k === 'circle') { const [x, y, r] = v; return `<circle class="fg-prop" cx="${x}" cy="${Y(y)}" r="${r}"/>` }
    return ''
  }).join('')
}

/** mode: 'anim' (pohyb tam a späť) | 'start' | 'end' */
export function figureSVG(ex, mode = 'anim') {
  const front = ex.start.view === 'front'
  const solve = front ? solveFront : solveSide
  const A = solve(ex.start), B = solve(mode === 'anim' ? ex.end : mode === 'end' ? ex.end : ex.start)
  const S = mode === 'end' ? B : A, E = mode === 'anim' ? B : S
  const c = (J, k) => [f1(J[k][0]), f1(Y(J[k][1]))]
  let s = props(ex.props) + `<line class="fg-floor" x1="0" y1="${Y(0)}" x2="200" y2="${Y(0)}"/>`
  if (ex.cable) {
    const [ax, ay] = ex.cable, [x1, y1] = c(S, front ? 'wrR' : 'wr'), [x2, y2] = c(E, front ? 'wrR' : 'wr')
    s += `<circle class="fg-prop" cx="${ax}" cy="${Y(ay)}" r="4"/><line class="fg-cable" x1="${ax}" y1="${Y(ay)}" x2="${x1}" y2="${y1}">${anim('x2', x1, x2)}${anim('y2', y1, y2)}</line>`
  }
  const qS = mode === 'end' ? ex.end : ex.start, qE = mode === 'anim' ? ex.end : qS
  const shS = front ? frontShapes(S) : sideShapes(S, qS), shE = front ? frontShapes(E) : sideShapes(E, qE)
  shS.forEach(([layer, region, d], i) => {
    const isSkin = region === 'skin' || region === 'head', lv = isSkin ? 0 : levelOf(ex.m, region)
    if (!isSkin && layer === 'far' && !lv) return   // vzdialená strana: len zasiahnuté svaly
    // koža = základ tela; svaly = jemná definícia, zasiahnuté svetlejšie (hlavný) / tmavšie (pomocný)
    const cls = `${isSkin ? 'sk' : 'mu'} ${layer}${region === 'head' ? ' hd' : ''}${lv >= 3 ? ' h3' : lv === 2 ? ' h2' : lv === 1 ? ' h1' : ''}`
    const e = shE[i][2]
    s += `<path class="${cls}" d="${d}">${anim('d', d, e)}</path>`
  })
  if (ex.tool) {
    const at = ex.toolAt || (front ? ['wrR', 'wrL'] : ['wr'])
    for (const j of at) {
      const [x, y] = c(S, j), [X, Yy] = c(E, j)
      s += `<g class="fg-tool" transform="translate(${x} ${y})">${animT(`${x} ${y}`, `${X} ${Yy}`)}${TOOLS[ex.tool] || ''}</g>`
    }
  }
  const pad = ex.pad || 0   // extra priestor navrch (napr. tyč nad hlavou v stoji)
  return `<svg class="fg" viewBox="${-pad / 2} ${-pad} ${200 + pad} ${160 + pad}" role="img" aria-label="${ex.n.replace(/"/g, '')}">${s}</svg>`
}
