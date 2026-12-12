// Svalová mapa (spredu + zozadu) – štylizované SVG, zvýraznenie podľa záťaže 1–3.
export const MUSCLES = {
  chest_upper: 'Horný hrudník', chest: 'Stredný hrudník', chest_lower: 'Spodný hrudník', front_delt: 'Predné plecia', side_delt: 'Bočné plecia', rear_delt: 'Zadné plecia',
  traps: 'Trapézy', lats: 'Široký sval chrbta', mid_back: 'Stred chrbta', lower_back: 'Spodný chrbát',
  biceps: 'Biceps', triceps: 'Triceps', forearms: 'Predlaktia', abs: 'Horné brucho', abs_lower: 'Spodné brucho', obliques: 'Šikmé svaly brucha',
  glutes: 'Zadok', quads: 'Predné stehná', hamstrings: 'Zadné stehná', calves: 'Lýtka',
}
export const GROUPS = {
  'Hrudník': ['chest_upper', 'chest', 'chest_lower'], 'Chrbát': ['lats', 'mid_back', 'lower_back', 'traps'], 'Plecia': ['front_delt', 'side_delt', 'rear_delt'],
  'Ruky': ['biceps', 'triceps', 'forearms'], 'Nohy': ['quads', 'hamstrings', 'glutes', 'calves'], 'Brucho': ['abs', 'abs_lower', 'obliques'],
}
export const LEVEL = { 3: 'hlavný', 2: 'pomocný', 1: 'stabilizácia' }

// Pravá polovica tela (x ≥ 50) – ľavú dopočítame zrkadlením. Body: [x, y] vo výreze 100 × 200.
const mir = pts => pts.map(([x, y]) => [100 - x, y])
const FRONT = [
  ['traps', [[54, 26], [64, 31], [55, 31]]],
  ['side_delt', [[71, 32], [78, 36], [80, 45], [76, 47], [76, 38]]],
  ['front_delt', [[64, 31], [71, 32], [76, 38], [75, 47], [69, 46], [63, 38]]],
  ['chest_upper', [[51, 33], [62, 33], [66, 41], [51, 41]]],
  ['chest', [[51, 41], [66, 41], [68, 44], [67, 49], [51, 49]]],
  ['chest_lower', [[51, 49], [67, 49], [66, 53], [58, 56], [51, 55]]],
  ['biceps', [[69, 48], [76, 48], [79, 58], [77, 68], [71, 68], [68, 58]]],
  ['forearms', [[71, 70], [78, 70], [82, 82], [81, 94], [76, 96], [72, 84]]],
  ['obliques', [[57, 57], [66, 56], [64, 74], [62, 88], [57, 90]]],
  ['quads', [[52, 104], [62, 98], [67, 112], [66, 134], [62, 146], [55, 146], [52, 130]]],
  ['calves', [[55, 155], [63, 154], [62, 172], [60, 186], [56, 186], [55, 170]]],
]
const FRONT_C = [['abs', [[44, 57], [56, 57], [56.3, 74], [43.7, 74]]], ['abs_lower', [[43.7, 74], [56.3, 74], [56.5, 90], [50, 94], [43.5, 90]]]]
const BACK = [
  ['rear_delt', [[65, 32], [72, 32], [78, 37], [78, 46], [72, 46], [66, 38]]],
  ['mid_back', [[57, 38], [66, 38], [68, 48], [60, 52], [51, 54]]],
  ['lats', [[51, 56], [60, 52], [68, 49], [69, 60], [64, 76], [56, 86], [51, 86]]],
  ['triceps', [[69, 47], [77, 47], [80, 58], [77, 68], [71, 68], [68, 58]]],
  ['forearms', [[71, 70], [78, 70], [82, 82], [81, 94], [76, 96], [72, 84]]],
  ['glutes', [[50, 96], [60, 94], [67, 102], [66, 116], [58, 120], [50, 118]]],
  ['hamstrings', [[51, 122], [60, 120], [66, 122], [65, 140], [61, 148], [55, 148], [52, 138]]],
  ['calves', [[54, 152], [63, 152], [65, 164], [62, 180], [57, 184], [54, 170]]],
]
const BACK_C = [
  ['traps', [[50, 22], [56, 26], [65, 32], [57, 38], [50, 54], [43, 38], [35, 32], [44, 26]]],
  ['lower_back', [[44, 82], [56, 82], [57, 95], [43, 95]]],
]
// neutrálne časti (hlava, krk, trup pod svalmi, panva, ruky, kolená, chodidlá)
const BASE = [
  [[45, 23], [55, 23], [56, 30], [44, 30]],
  [[44, 30], [56, 30], [67, 31], [71, 46], [68, 56], [65, 92], [50, 106], [35, 92], [32, 56], [29, 46], [33, 31]],
  [[43.5, 90], [56.5, 90], [64, 92], [62, 100], [50, 107], [38, 100], [36, 92]],
]
const NEUTRAL_R = [
  [[50, 106], [52, 104], [52, 132], [50, 138]],                 // vnútorné stehno
  [[76, 96], [81, 94], [84, 102], [80, 106], [76, 102]],        // ruka
  [[55, 146], [62, 146], [63, 154], [55, 155]],                 // koleno
  [[55, 186], [61, 186], [64, 194], [54, 194]],                 // chodidlo
]

// hladký tvar: krivky cez stredy hrán, vrcholy sú riadiace body → oblé svaly bez ostrých rohov
const r1 = v => Math.round(v * 10) / 10
const poly = (pts, cls, dx) => {
  const P = pts.map(([x, y]) => [x + dx, y]), n = P.length
  const mid = i => { const a = P[i % n], b = P[(i + 1) % n]; return [r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2)] }
  let d = `M${mid(n - 1).join(',')}`
  for (let i = 0; i < n; i++) d += `Q${P[i].join(',')} ${mid(i).join(',')}`
  return `<path class="${cls}" d="${d}Z"/>`
}
function view(dx, sideList, centerList, m, label, abs) {
  const lv = k => (m && m[k]) ? ` l${m[k]}` : ''
  let s = `<ellipse class="bm-n" cx="${50 + dx}" cy="13" rx="8.5" ry="10.5"/>`
  BASE.forEach(p => { s += poly(p, 'bm-n', dx) })
  NEUTRAL_R.forEach(p => { s += poly(p, 'bm-n', dx) + poly(mir(p), 'bm-n', dx) })
  sideList.forEach(([k, p]) => { s += poly(p, 'bm-m' + lv(k), dx) + poly(mir(p), 'bm-m' + lv(k), dx) })
  centerList.forEach(([k, p]) => { s += poly(p, 'bm-m' + lv(k), dx) })
  if (abs) s += [66, 75, 83].map(y => `<line class="bm-g" x1="${44 + dx}" y1="${y}" x2="${56 + dx}" y2="${y}"/>`).join('') + `<line class="bm-g" x1="${50 + dx}" y1="58" x2="${50 + dx}" y2="92"/>`
  else s += `<line class="bm-g" x1="${50 + dx}" y1="56" x2="${50 + dx}" y2="95"/>`
  return s + `<text class="bm-t" x="${50 + dx}" y="206" text-anchor="middle">${label}</text>`
}
/** m = { chest: 3, triceps: 2, … } */
export function bodyMapSVG(m, label = 'Zasiahnuté svaly') {
  return `<svg class="bm" viewBox="0 0 214 210" role="img" aria-label="${label}">${view(2, FRONT, FRONT_C, m, 'spredu', true)}${view(112, BACK, BACK_C, m, 'zozadu', false)}</svg>`
}
/** Zoznam svalov zoradený podľa záťaže */
export const muscleList = m => Object.entries(m || {}).filter(([k, v]) => MUSCLES[k] && v > 0).sort((a, b) => b[1] - a[1])
