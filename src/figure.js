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
const SIDE = [['far', 'hip', 'kn2'], ['far', 'kn2', 'an2'], ['far', 'an2', 'toe2'], ['far', 'sh', 'el2'], ['far', 'el2', 'wr2'],
  ['near', 'hip', 'sh'], ['near', 'sh', 'nk'], ['near', 'hip', 'kn'], ['near', 'kn', 'an'], ['near', 'an', 'toe'], ['near', 'sh', 'el'], ['near', 'el', 'wr']]
const FRONT = [['near', 'shL', 'shR'], ['near', 'nk', 'pel'], ['near', 'hipL', 'hipR'], ['near', 'hipR', 'knR'], ['near', 'knR', 'anR'], ['near', 'anR', 'toeR'],
  ['near', 'hipL', 'knL'], ['near', 'knL', 'anL'], ['near', 'anL', 'toeL'], ['near', 'shR', 'elR'], ['near', 'elR', 'wrR'], ['near', 'shL', 'elL'], ['near', 'elL', 'wrL']]

const TOOLS = {
  db: '<rect x="-8" y="-1.5" width="16" height="3" rx="1"/><rect x="-11" y="-5.5" width="5" height="11" rx="1.5"/><rect x="6" y="-5.5" width="5" height="11" rx="1.5"/>',
  dbv: '<g transform="rotate(90)"><rect x="-8" y="-1.5" width="16" height="3" rx="1"/><rect x="-11" y="-5.5" width="5" height="11" rx="1.5"/><rect x="6" y="-5.5" width="5" height="11" rx="1.5"/></g>',
  bb: '<circle r="10"/><circle r="2.5" class="fg-hole"/>',
  ez: '<circle r="7.5"/><circle r="2" class="fg-hole"/>',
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
  for (const [cls, a, b] of (front ? FRONT : SIDE)) {
    const [x1, y1] = c(S, a), [x2, y2] = c(S, b), [X1, Y1] = c(E, a), [X2, Y2] = c(E, b)
    s += `<line class="fg-${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${anim('x1', x1, X1)}${anim('y1', y1, Y1)}${anim('x2', x2, X2)}${anim('y2', y2, Y2)}</line>`
  }
  { const [x, y] = c(S, 'hd'), [X, Yy] = c(E, 'hd'); s += `<circle class="fg-head" cx="${x}" cy="${y}" r="${L.head}">${anim('cx', x, X)}${anim('cy', y, Yy)}</circle>` }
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
