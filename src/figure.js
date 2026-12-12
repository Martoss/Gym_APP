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
// ---- Objemová postava: končatiny ako zúžené tvary, každá rozdelená na prednú/zadnú polovicu,
// aby sa dal zvýrazniť konkrétny sval (hrudník vs. chrbát, kvadriceps vs. hamstringy, biceps vs. triceps).
const WID = { thigh: [18, 12], shin: [12, 8], uarm: [11.5, 9], farm: [9, 6.5], torso: [21, 26], neck: [8, 8], foot: [7, 5] }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], addv = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k]
const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l] }
const rot90 = (v, s) => s > 0 ? [-v[1], v[0]] : [v[1], -v[0]]
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** polovica zúženého segmentu a→b; side +1 = predná strana (normála n), -1 = zadná; t0..t1 = úsek dĺžky */
function half(a, b, wa, wb, n, side, t0 = 0, t1 = 1, bulge = 0) {
  const p0 = lerp(a, b, t0), p1 = lerp(a, b, t1), w0 = wa + (wb - wa) * t0, w1 = wa + (wb - wa) * t1
  const s0 = addv(p0, mul(n, side * w0 / 2)), s1 = addv(p1, mul(n, side * w1 / 2))
  if (!bulge) return [p0, s0, s1, p1]
  // 5 bodov = krivka: vonkajšia hrana sa vydúva (svalové bruško)
  return [p0, s0, addv(lerp(s0, s1, 0.5), mul(n, side * bulge * 2)), s1, p1]
}
// vypuklosť svalov podľa oblasti (jednotky výkresu)
const BULGE = { quads: 2.6, hamstrings: 2.4, calves: 3, biceps: 2, triceps: 2.2, forearms: 1.2, chest: 3.2, upback: 2.2, abs: 1, lowback: 1.4, base: 0.6 }
// predná normála: trup smeruje hore → predok je o 90° v smere hodinových ručičiek; končatiny smerujú dole → proti
const frontN = (a, b, isTorso, flip) => mul(rot90(unit(sub(b, a)), isTorso ? -1 : 1), flip ? -1 : 1)

/** zoznam tvarov bočnej postavy pre jednu pózu (rovnaké poradie a počet bodov pre začiatok aj koniec) */
function sideShapes(J, q) {
  const fl = !!q.flip, out = []
  const limb = (a, b, w, frontCls, backCls, layer, flat) => {
    const n = frontN(J[a], J[b], false, fl), bf = flat ? 0 : BULGE[frontCls] || 0, bb = flat ? 0 : BULGE[backCls] || 0
    out.push([layer, frontCls, half(J[a], J[b], w[0], w[1], n, 1, 0, 1, bf)], [layer, backCls, half(J[a], J[b], w[0], w[1], n, -1, 0, 1, bb)])
  }
  const joint = (k, r, cls, layer) => out.push([layer, cls, null, J[k], r])
  // vzdialená noha a ruka (bledšie)
  limb('hip', 'kn2', WID.thigh, 'quads', 'hamstrings', 'far'); joint('kn2', 6, 'base', 'far')
  limb('kn2', 'an2', WID.shin, 'base', 'calves', 'far'); limb('an2', 'toe2', WID.foot, 'base', 'base', 'far', true)
  limb('sh', 'el2', WID.uarm, 'biceps', 'triceps', 'far'); joint('el2', 4.5, 'base', 'far')
  limb('el2', 'wr2', WID.farm, 'forearms', 'forearms', 'far'); joint('wr2', 3.6, 'base', 'far')
  // trup: horná/dolná × predná/zadná štvrtina
  const tn = frontN(J.hip, J.sh, true, fl), [h0, h1] = WID.torso
  out.push(['near', 'abs', half(J.hip, J.sh, h0, h1, tn, 1, 0, 0.5, BULGE.abs)], ['near', 'chest', half(J.hip, J.sh, h0, h1, tn, 1, 0.5, 1, BULGE.chest)],
    ['near', 'lowback', half(J.hip, J.sh, h0, h1, tn, -1, 0, 0.5, BULGE.lowback)], ['near', 'upback', half(J.hip, J.sh, h0, h1, tn, -1, 0.5, 1, BULGE.upback)])
  out.push(['near', 'glutes', null, addv(J.hip, mul(tn, -6)), 10])
  limb('sh', 'nk', WID.neck, 'base', 'traps', 'near', true)
  // blízka noha
  limb('hip', 'kn', WID.thigh, 'quads', 'hamstrings', 'near'); joint('kn', 6, 'base', 'near')
  limb('kn', 'an', WID.shin, 'base', 'calves', 'near'); limb('an', 'toe', WID.foot, 'base', 'base', 'near', true)
  out.push(['near', 'head', null, J.hd, L.head])
  // blízka ruka (navrchu) + plece
  limb('sh', 'el', WID.uarm, 'biceps', 'triceps', 'near'); joint('el', 4.5, 'base', 'near')
  limb('el', 'wr', WID.farm, 'forearms', 'forearms', 'near'); joint('wr', 3.6, 'base', 'near')
  out.push(['near', 'delts', null, J.sh, 8])
  return out
}
function frontShapes(J) {
  const out = [], n = [1, 0]
  const lim = (a, b, w, cls) => { const nn = rot90(unit(sub(J[b], J[a])), 1); out.push(['near', cls, half(J[a], J[b], w[0], w[1], nn, 1)], ['near', cls, half(J[a], J[b], w[0], w[1], nn, -1)]) }
  lim('hipR', 'knR', WID.thigh, 'quads'); lim('knR', 'anR', WID.shin, 'base'); lim('hipL', 'knL', WID.thigh, 'quads'); lim('knL', 'anL', WID.shin, 'base')
  const sL = J.shL, sR = J.shR, hL = addv(J.hipL, [-4, 0]), hR = addv(J.hipR, [4, 0]), mL = lerp(hL, sL, 0.5), mR = lerp(hR, sR, 0.5)
  out.push(['near', 'abs', [hL, hR, mR, mL]], ['near', 'chest', [mL, mR, sR, sL]])
  out.push(['near', 'traps', [J.nk, addv(J.nk, [0, 5]), addv(sR, [-4, 1]), addv(sL, [4, 1])]])
  out.push(['near', 'head', null, J.hd, L.head])
  lim('shR', 'elR', WID.uarm, 'biceps'); lim('elR', 'wrR', WID.farm, 'forearms'); lim('shL', 'elL', WID.uarm, 'biceps'); lim('elL', 'wrL', WID.farm, 'forearms')
  out.push(['near', 'delts', null, sR, 6.2], ['near', 'delts', null, sL, 6.2], ['near', 'base', null, J.wrR, 3.2], ['near', 'base', null, J.wrL, 3.2])
  void n
  return out
}
// oblasť tela → záťaž z cviku (kľúče muscles.js); na postave zvýrazňujeme len hlavné a pomocné (≥ 2)
const REGION = {
  chest: ['chest_upper', 'chest', 'chest_lower'], abs: ['abs', 'abs_lower', 'obliques'], upback: ['lats', 'mid_back', 'traps', 'rear_delt'], lowback: ['lower_back'],
  glutes: ['glutes'], traps: ['traps'], quads: ['quads'], hamstrings: ['hamstrings'], calves: ['calves'],
  biceps: ['biceps'], triceps: ['triceps'], forearms: ['forearms'], delts: ['front_delt', 'side_delt', 'rear_delt'],
}
const levelOf = (m, region) => Math.max(0, ...(REGION[region] || []).map(k => (m && m[k]) || 0))
const ptsStr = pts => pts.map(p => `${f1(p[0])},${f1(Y(p[1]))}`).join(' ')
const P2 = p => `${f1(p[0])} ${f1(Y(p[1]))}`
const curveD = q => `M${P2(q[0])} L${P2(q[1])} Q${P2(q[2])} ${P2(q[3])} L${P2(q[4])} Z`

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
  shS.forEach(([layer, region, pts, ctr, r], i) => {
    const lv = region === 'base' || region === 'head' ? 0 : levelOf(ex.m, region)
    const cls = `fb ${layer}${region === 'head' ? ' hd' : ''}${lv >= 3 ? ' h3' : lv === 2 ? ' h2' : ''}`
    const e = shE[i]
    if (pts && pts.length === 5) { const a = curveD(pts), b = curveD(e[2]); s += `<path class="${cls}" d="${a}">${anim('d', a, b)}</path>` }
    else if (pts) { const a = ptsStr(pts), b = ptsStr(e[2]); s += `<polygon class="${cls}" points="${a}">${anim('points', a, b)}</polygon>` }
    else { const [x, y] = [f1(ctr[0]), f1(Y(ctr[1]))], [X, Yy] = [f1(e[3][0]), f1(Y(e[3][1]))]; s += `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}">${anim('cx', x, X)}${anim('cy', y, Yy)}</circle>` }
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
