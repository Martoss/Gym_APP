// len latin + latin-ext (slovenčina) – menšie APK
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-ext-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-ext-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-ext-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/inter/latin-ext-700.css'
import '@fontsource/archivo/latin-500.css'
import '@fontsource/archivo/latin-ext-500.css'
import '@fontsource/archivo/latin-700.css'
import '@fontsource/archivo/latin-ext-700.css'
import '@fontsource/archivo/latin-800.css'
import '@fontsource/archivo/latin-ext-800.css'
import '@fontsource/archivo/latin-900.css'
import '@fontsource/archivo/latin-ext-900.css'
import './style.css'
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core'
import * as db from './db.js'
import { EXERCISES, CATS, BASICS, REST, FOOD, byName, variantsOf, planVariantsOf } from './exercises.js'
import { PLAN_CUR } from './plan.js'
import { figureSVG } from './figure.js'
import { bodyMapSVG, muscleList, MUSCLES, GROUPS, LEVEL } from './muscles.js'
import * as ai from './aiconf.js'   // ai.js (SDK) sa načíta až pri prvom diktáte

const NATIVE = Capacitor.isNativePlatform()
// Ikony (SVG, farba podľa textu) – namiesto emoji v rozhraní
const IC = {
  "check": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"/></svg>",
  "mic": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z\"/><path d=\"M19 11a7 7 0 0 1-14 0M12 18v3\"/></svg>",
  "paste": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"8\" y=\"3\" width=\"8\" height=\"4\" rx=\"1\"/><path d=\"M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2\"/></svg>",
  "copy": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"9\" y=\"9\" width=\"11\" height=\"11\" rx=\"2\"/><path d=\"M5 15V5a2 2 0 0 1 2-2h10\"/></svg>",
  "trash": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3\"/></svg>",
  "refresh": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5\"/></svg>",
  "shuffle": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5\"/></svg>",
  "up": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 19V5M5 12l7-7 7 7\"/></svg>",
  "stop": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"currentColor\" stroke=\"none\"><rect x=\"6\" y=\"6\" width=\"12\" height=\"12\" rx=\"2\"/></svg>"
}

const $ = s => document.querySelector(s)
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
// Farby typov sú CSS premenné (svetlý/tmavý režim), overené validátorom dataviz (style.css --t-*)
const TYPES = [['Silový', 'var(--t-sil)'], ['Kardio', 'var(--t-kar)'], ['Beh', 'var(--t-beh)'], ['HIIT / Kruhový', 'var(--t-hiit)'], ['Mobilita / Strečing', 'var(--t-mob)'], ['Šport', 'var(--t-spo)'], ['Iné', 'var(--t-ine)']]
const TC = Object.fromEntries(TYPES)
const INT = ['Ľahká', 'Stredná', 'Ťažká']
let PEOPLE = ['Adriánek', 'Martínek', 'Patrik']
let PCOL = { Adriánek: '#2340ff', Martínek: '#f2482a', Patrik: '#10a99b' }
const MET = [['weight', 'Váha', 'kg', 0.1], ['waist', 'Pás', 'cm', 0.5], ['hips', 'Boky', 'cm', 0.5], ['chest', 'Hrudník', 'cm', 0.5], ['biceps', 'Biceps', 'cm', 0.5], ['thigh', 'Stehno', 'cm', 0.5], ['fat', 'Tuk', '%', 0.1]]
const MON = ['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december']
const MONs = ['jan', 'feb', 'mar', 'apr', 'máj', 'jún', 'júl', 'aug', 'sep', 'okt', 'nov', 'dec']
const DOW = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne']
const PER = [['7', '7 dní'], ['30', '30 dní'], ['90', '3 mesiace'], ['y', 'Tento rok'], ['all', 'Všetko'], ['c', 'Vlastné']]
const pad = n => String(n).padStart(2, '0')
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
const pd = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c) }
const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
const mon = d => add(d, -((d.getDay() + 6) % 7))
const nice = s => { const d = pd(s); return d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear() }
const nf = (v, k = 1) => Number(v).toLocaleString('sk-SK', { maximumFractionDigits: k })
const today = () => iso(new Date())
const XCOL = ['#b436f0', '#f28c18', '#2ba84a', '#ef3f4a', '#3352ff']
const pcol = n => esc(PCOL[n] || XCOL[Math.max(0, names().filter(x => !PCOL[x]).indexOf(n)) % XCOL.length])
const pl = (n, a, b, c) => n === 1 ? a : (n >= 2 && n <= 4 ? b : c)
// Zjednotené názvy cvikov (starý → platný), aby sa jeden cvik nerozpadol v grafoch na dva
const EX_ALIAS = { 'Tricepsové stláčanie na kladke': 'Tricepsové sťahovanie na kladke', 'Hyperextenzie na rímskej lavici': 'Hyperextenzie' }
const exName = n => { const t = String(n || '').trim(); return EX_ALIAS[t] || t }
const fixExNames = list => (list || []).map(e => ({ ...e, n: exName(e.n) }))
const offlineMsg ='Si offline. Zápis sa uloží, až keď budeš pripojený k internetu.'

let ready = false, canWrite = true, W = [], M = [], PLAN = null
const st = { per: '30', from: '', to: '', who: 'all', tab: 'prehlad', cal: new Date(new Date().getFullYear(), new Date().getMonth(), 1), sel: today(), pick: null, prog: 'w', ex: '', met: 'weight' }
try { const s = JSON.parse(localStorage.getItem('td-f') || '{}'); Object.assign(st, { per: s.per || st.per, from: s.from || '', to: s.to || '', who: s.who || 'all' }) } catch (e) { }
const save = () => { try { localStorage.setItem('td-f', JSON.stringify({ per: st.per, from: st.from, to: st.to, who: st.who })) } catch (e) { } }

function names() { const s = new Set(PEOPLE); W.forEach(w => (w.who || []).forEach(n => s.add(n))); M.forEach(m => m.who && s.add(m.who)); return [...s] }
function range() {
  const t = today()
  if (st.per === 'c' && st.from && st.to) return st.from <= st.to ? [st.from, st.to] : [st.to, st.from]
  if (st.per === 'y') return [new Date().getFullYear() + '-01-01', t]
  if (st.per === 'all') { const ds = [...W.map(w => w.date), ...M.map(m => m.date)].sort(); return [ds[0] && ds[0] < t ? ds[0] : iso(add(new Date(), -29)), t] }
  const n = Number(st.per) || 30; return [iso(add(new Date(), -(n - 1))), t]
}
const byWho = w => st.who === 'all' || (w.who || []).includes(st.who)
function fW() { const [a, b] = range(); return W.filter(w => w.date >= a && w.date <= b && byWho(w)) }
function fM() { const [a, b] = range(); return M.filter(m => m.date >= a && m.date <= b && (st.who === 'all' || m.who === st.who)) }

/* filters */
function renderFilters() {
  $('#per').innerHTML = PER.map(([k, l]) => `<button class="chip${st.per === k ? ' on' : ''}" data-p="${k}">${l}</button>`).join('')
  $('#cust').hidden = st.per !== 'c'
  const [a, b] = range(); $('#from').value = a; $('#to').value = b
  const allLabel = names().length > 2 ? 'Všetci' : 'Obaja'
  $('#who').innerHTML = ['all', ...names()].map(n => `<button class="chip${st.who === n ? ' on' : ''}" data-w="${esc(n)}">${n === 'all' ? allLabel : `<i style="background:${pcol(n)}"></i>` + esc(n)}</button>`).join('')
}
$('#per').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; st.per = b.dataset.p; if (st.per === 'c') { const [a, c] = range(); st.from = st.from || a; st.to = st.to || c } save(); render() }
$('#who').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; st.who = b.dataset.w; save(); render() }
$('#from').onchange = e => { st.per = 'c'; st.from = e.target.value; st.to = st.to || $('#to').value; save(); render() }
$('#to').onchange = e => { st.per = 'c'; st.to = e.target.value; st.from = st.from || $('#from').value; save(); render() }

/* charts */
const figs = new Set(); const ro = new ResizeObserver(es => es.forEach(x => x.target._draw && x.target._draw()))
function fig(el, fn) { el._draw = fn; if (!figs.has(el)) { figs.add(el); ro.observe(el) } fn() }
// Popis hodnoty v grafoch: ťuknutie (alebo prejdenie myšou) na prvok s data-tip
const ctip = document.createElement('div'); ctip.className = 'ctip'; ctip.hidden = true; ctip.setAttribute('role', 'status'); document.body.append(ctip)
function showTip(e) {
  const t = e.target && e.target.closest && e.target.closest('[data-tip]')
  if (!t) { ctip.hidden = true; return }
  ctip.textContent = t.dataset.tip; ctip.hidden = false
  const r = t.getBoundingClientRect(), cx = e.clientX ?? (r.left + r.width / 2)
  const w = ctip.offsetWidth, h = ctip.offsetHeight
  ctip.style.left = Math.max(8, Math.min(innerWidth - w - 8, cx - w / 2)) + 'px'
  ctip.style.top = (r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8) + 'px'
}
document.addEventListener('pointerdown', showTip)
document.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') showTip(e) })
addEventListener('scroll', () => { ctip.hidden = true }, { passive: true })
function emptyFig(el, msg) { el.innerHTML = '<svg></svg><div class="empty">' + esc(msg) + '</div>' }

function weekBars() {
  const el = $('#wk'); const [a, b] = range(); const ws = []
  for (let d = mon(pd(a)); iso(d) <= b; d = add(d, 7)) ws.push(iso(d))
  const data = ws.map(k => { const e = iso(add(pd(k), 6)); const r = { k, c: {} }; fW().forEach(w => { if (w.date >= k && w.date <= e) r.c[w.type] = (r.c[w.type] || 0) + 1 }); r.n = Object.values(r.c).reduce((x, y) => x + y, 0); return r })
  const used = TYPES.filter(([t]) => fW().some(w => w.type === t))
  $('#leg').innerHTML = used.map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')
  const tot = fW().length; $('#wkTitle').textContent = tot ? `${tot} ${pl(tot, 'tréning', 'tréningy', 'tréningov')} za ${ws.length} ${pl(ws.length, 'týždeň', 'týždne', 'týždňov')}` : 'Tréningy po týždňoch'
  fig(el, () => {
    if (!tot) return emptyFig(el, 'V tomto období zatiaľ žiadny tréning. Pridaj ho cez + alebo v kalendári.')
    const Wd = el.clientWidth, H = el.clientHeight, L = 30, R = 6, T = 18, B = 26, max = Math.max(3, ...data.map(d => d.n))
    const bw = (Wd - L - R) / data.length, y = v => T + (H - T - B) * (1 - v / max); let s = ''
    for (let v = 0; v <= max; v += max > 8 ? 2 : 1) { s += `<line x1="${L}" x2="${Wd - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>` }
    const every = Math.ceil(data.length / (Wd < 520 ? 4 : 9))
    data.forEach((d, i) => {
      let acc = 0; const x = L + i * bw + bw * .15, w = Math.max(2, bw * .7), r = Math.min(4, w / 3)
      const segs = TYPES.filter(([t]) => d.c[t])
      segs.forEach(([t, c], si) => {
        const n = d.c[t], y0 = y(acc), y1 = y(acc + n), top = si === segs.length - 1
        // segmenty oddelené 2 px medzerou (farba plochy), zaoblený len vrch stĺpca
        const h = Math.max(1, y0 - y1 - (top ? 0 : 2))
        s += top
          ? `<path style="fill:${c}" d="M${x},${y1 + h} V${y1 + r} Q${x},${y1} ${x + r},${y1} H${x + w - r} Q${x + w},${y1} ${x + w},${y1 + r} V${y1 + h} Z"/>`
          : `<rect style="fill:${c}" x="${x}" y="${y1 + 2}" width="${w}" height="${h}"/>`
        acc += n
      })
      if (d.n) { const dd = pd(d.k), tip = `Týždeň od ${dd.getDate()}. ${MONs[dd.getMonth()]}: ${d.n} ${pl(d.n, 'tréning', 'tréningy', 'tréningov')}` + (segs.length > 1 ? ' (' + segs.map(([t]) => `${t} ${d.c[t]}`).join(', ') + ')' : ` (${segs[0][0]})`); s += `<rect class="hit" x="${L + i * bw}" y="${T}" width="${bw}" height="${H - T - B}" data-tip="${esc(tip)}"/>` }
      if (d.n && bw > 16) s += `<text class="v" x="${x + w / 2}" y="${y(d.n) - 5}" text-anchor="middle">${d.n}</text>`
      if (i % every === 0) { const dd = pd(d.k); s += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle">${dd.getDate()}. ${MONs[dd.getMonth()]}</text>` }
    })
    el.innerHTML = `<svg>${s}</svg>`
  })
}

function heat() {
  const el = $('#heat'); const [a, b] = range(); let start = mon(pd(a)); const end = pd(b)
  if ((end - start) / 864e5 > 370) start = mon(add(end, -364))
  const mins = {}; fW().forEach(w => mins[w.date] = (mins[w.date] || 0) + (Number(w.minutes) || 0))
  const weeks = []; for (let d = start; d <= end; d = add(d, 7)) weeks.push(d)
  const cs = Math.max(12, Math.min(26, Math.floor((el.clientWidth - 34) / weeks.length) - 3)), g = 3, L = 28, T = 20
  let s = '', lastM = -1
  weeks.forEach((wk, i) => {
    const x = L + i * (cs + g); if (wk.getMonth() !== lastM) { lastM = wk.getMonth(); s += `<text x="${x}" y="13">${MONs[lastM]}</text>` }
    for (let j = 0; j < 7; j++) {
      const d = add(wk, j), k = iso(d); if (k < a || k > b) { continue } const m = mins[k] || 0
      const f = !m ? 'var(--card)' : m <= 30 ? 'color-mix(in srgb,var(--coral) 35%,transparent)' : m <= 60 ? 'color-mix(in srgb,var(--coral) 65%,transparent)' : 'var(--coral)'
      s += `<rect x="${x}" y="${T + j * (cs + g)}" width="${cs}" height="${cs}" rx="4" style="fill:${f}" stroke="var(--line)" stroke-width="${m ? 0 : 1}" data-tip="${nice(k)}: ${m ? m + ' min' : 'bez tréningu'}"/>`
    }
  });
  [0, 2, 4].forEach(j => s += `<text x="0" y="${T + j * (cs + g) + cs - 3}">${DOW[j]}</text>`)
  const Wd = L + weeks.length * (cs + g), H = T + 7 * (cs + g)
  el.innerHTML = `<svg width="${Wd}" height="${H}" style="display:block">${s}</svg>`
  const days = Object.keys(mins).length, tot = Math.round((pd(b) - pd(a)) / 864e5) + 1
  const wks = new Set(Object.keys(mins).map(k => iso(mon(pd(k))))).size
  $('#heatSub').textContent = `Cvičili ste ${days} ${pl(days, 'deň', 'dni', 'dní')} z ${tot}, v ${wks} z ${weeks.length} ${pl(weeks.length, 'týždňa', 'týždňov', 'týždňov')}.` + ((end - pd(a)) / 864e5 > 370 ? ' Zobrazený je posledný rok.' : '')
}
window.addEventListener('resize', () => { if (ready && st.tab === 'prehlad') heat() })

function lines(el, series, unit, empty) {
  const [a, b] = range()
  fig(el, () => {
    const pts = series.flatMap(s => s.p); if (!pts.length) return emptyFig(el, empty)
    const Wd = el.clientWidth, H = el.clientHeight, L = 44, R = Wd < 520 ? 66 : 76, T = 16, B = 26
    let lo = Math.min(...pts.map(p => p[1])), hi = Math.max(...pts.map(p => p[1])); const pd0 = (hi - lo) * .15 || Math.max(1, hi * .03); lo -= pd0; hi += pd0
    const t0 = pd(a).getTime(), t1 = Math.max(pd(b).getTime(), t0 + 864e5)
    const x = t => L + (Wd - L - R) * (t - t0) / (t1 - t0), y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo)); let s = ''
    for (let i = 0; i <= 3; i++) { const v = lo + (hi - lo) * i / 3; s += `<line x1="${L}" x2="${Wd - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${nf(v, hi - lo < 10 ? 1 : 0)}</text>` }
    const n = Wd < 520 ? 3 : 5; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, d = new Date(t); s += `<text x="${x(t)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === n ? 'end' : 'middle'}">${d.getDate()}. ${MONs[d.getMonth()]}</text>` }
    series.forEach(se => {
      if (!se.p.length) return; const P = se.p.map(([d, v]) => [x(pd(d).getTime()), y(v)])
      s += `<polyline points="${P.map(p => p.join(',')).join(' ')}" fill="none" stroke="${se.c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`
      P.forEach((p, i) => {
        const [d, v] = se.p[i]
        s += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${se.c}" stroke="var(--card)" stroke-width="2"/>` +
          `<circle class="hit" cx="${p[0]}" cy="${p[1]}" r="14" data-tip="${esc(se.n)} · ${nice(d)}: ${nf(v)} ${esc(unit)}"/>`
      })
      const l = P[P.length - 1]; s += `<text class="v" x="${l[0] + 8}" y="${l[1] + 4}">${nf(se.p[se.p.length - 1][1])} ${esc(unit)}</text>`
    })
    el.innerHTML = `<svg>${s}</svg>`
  })
}
function change(series, unit) {
  return series.filter(s => s.p.length > 1).map(s => { const d = s.p[s.p.length - 1][1] - s.p[0][1]; return `${s.n}: ${d > 0 ? '+' : ''}${nf(d)} ${unit}` }).join(' · ')
}
function peopleShown() { return st.who === 'all' ? names() : [st.who] }
function progress() {
  document.querySelectorAll('#progMode .chip').forEach(c => c.classList.toggle('on', c.dataset.m === st.prog))
  const exs = [...new Set(W.flatMap(w => (w.exercises || []).filter(e => e.n).map(e => e.n.trim())))].sort((a, b) => a.localeCompare(b, 'sk'))
  $('#exSel').hidden = st.prog !== 'e'
  if (!exs.includes(st.ex)) st.ex = exs[0] || ''
  $('#exSel').innerHTML = exs.length ? exs.map(e => `<option${e === st.ex ? ' selected' : ''}>${esc(e)}</option>`).join('') : '<option>Zatiaľ žiadne cviky</option>'
  let ser, unit, empty
  if (st.prog === 'w') {
    unit = 'kg'; empty = 'Žiadne váženie v tomto období. Pridaj ho cez + Miery.'
    ser = peopleShown().map(n => ({ n, c: pcol(n), p: fM().filter(m => m.who === n && m.weight).sort((a, b) => a.date < b.date ? -1 : 1).map(m => [m.date, Number(m.weight)]) }))
  } else {
    unit = 'kg'; empty = 'Vyber cvik, pri ktorom zapisujete váhu.'
    ser = peopleShown().map(n => ({ n, c: pcol(n), p: fW().filter(w => (w.who || []).includes(n)).sort((a, b) => a.date < b.date ? -1 : 1).map(w => { const e = (w.exercises || []).filter(e => (e.n || '').trim() === st.ex && Number(e.kg)); return e.length ? [w.date, Math.max(...e.map(e => Number(e.kg)))] : null }).filter(Boolean) }))
  }
  $('#progSub').textContent = (st.prog === 'w' ? 'Telesná váha' : 'Najvyššia váha v cviku ' + st.ex) + (change(ser, unit) ? ': ' + change(ser, unit) : '')
  lines($('#prog'), ser, unit, empty)
}
$('#progMode').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { st.prog = b.dataset.m; progress() } }
$('#exSel').onchange = e => { st.ex = e.target.value; progress() }

function streak() {
  const ws = new Set(W.filter(byWho).map(w => iso(mon(pd(w.date))))); let d = mon(new Date()); if (!ws.has(iso(d))) d = add(d, -7); let n = 0; while (ws.has(iso(d))) { n++; d = add(d, -7) } return n
}
function overview() {
  const ws = fW(), [a, b] = range(), days = Math.round((pd(b) - pd(a)) / 864e5) + 1, min = ws.reduce((s, w) => s + (Number(w.minutes) || 0), 0), sk = streak()
  const k = [[ws.length, pl(ws.length, 'tréning', 'tréningy', 'tréningov')], [nf(min / 60), 'hodín spolu'], [nf(ws.length / (days / 7)), 'tréningov týždenne'], [sk, pl(sk, 'týždeň v rade', 'týždne v rade', 'týždňov v rade')], [ws.length ? Math.round(min / ws.length) + ' min' : '–', 'priemerný tréning']]
  $('#kpis').innerHTML = k.map(([v, l]) => `<div class="kpi"><b>${esc(v)}</b><span>${l}</span></div>`).join('')
  todayCard(); weekBars(); heat(); progress()
  const pr = names().map(n => { const x = ws.filter(w => w.paidBy === n); return { n, k: x.length, s: x.reduce((a, w) => a + (Number(w.paid) || 0), 0) } }).filter(r => r.k); const pm = Math.max(1, ...pr.map(r => r.k))
  $('#pays').innerHTML = pr.length ? pr.sort((a, b) => b.k - a.k).map(r => `<div class="bar"><span>${esc(r.n)}</span><div style="width:${Math.max(4, r.k / pm * 100)}%;background:${pcol(r.n)}"></div><em>${r.k}×${r.s ? ' · ' + esc(nf(r.s, 2)) + ' €' : ''}</em></div>`).join('') : '<p class="note">Zatiaľ nikto nemá zapísané platenie. Pridáš ho pri tréningu v časti Kto platil.</p>'
  const rows = TYPES.map(([t, c]) => { const x = ws.filter(w => w.type === t); return { t, c, n: x.length, m: x.reduce((s, w) => s + (Number(w.minutes) || 0), 0) } }).filter(r => r.n)
  const mx = Math.max(1, ...rows.map(r => r.n))
  $('#types').innerHTML = rows.length ? rows.sort((a, b) => b.n - a.n).map(r => `<div class="bar"><span>${r.t}</span><div style="width:${Math.max(4, r.n / mx * 100)}%;background:${r.c}"></div><em>${r.n}× · ${nf(r.m / 60)} h</em></div>`).join('') : '<p class="note">V tomto období nie sú žiadne tréningy.</p>'
}

/* calendar */
function calendar() {
  const m = st.cal, [a, b] = range(); $('#mon').textContent = MON[m.getMonth()] + ' ' + m.getFullYear()
  $('#pick').textContent = st.pick ? 'Zrušiť výber' : 'Vybrať obdobie v kalendári'; $('#pickNote').hidden = !st.pick
  let s = DOW.map(d => `<div class="dow">${d}</div>`).join(''); const start = mon(m)
  for (let i = 0; i < 42; i++) {
    const d = add(start, i), k = iso(d); if (i === 35 && d.getMonth() !== m.getMonth()) break
    const ws = W.filter(w => w.date === k && byWho(w)), ms = M.filter(x => x.date === k && (st.who === 'all' || x.who === st.who))
    const cls = ['day', d.getMonth() !== m.getMonth() ? 'out' : '', k >= a && k <= b ? 'inr' : '', k === today() ? 'today' : '', k === st.sel ? 'sel' : ''].join(' ')
    s += `<button class="${cls}" data-k="${k}" aria-label="${nice(k)}, ${ws.length} tréningov"><span class="n">${d.getDate()}</span>${ws.slice(0, 2).map(w => `<span class="pill" style="background:${TC[w.type] || 'var(--t-ine)'}">${esc(w.type)}</span>`).join('')}${ws.length > 2 ? `<span class="more">+${ws.length - 2}</span>` : ''}${ms.length ? '<span class="pill m">miery</span>' : ''}</button>`
  }
  $('#cal').innerHTML = s
  $('#leg2').innerHTML = TYPES.map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('') + '<span><i style="background:var(--soft)"></i>zvolené obdobie</span>'
  dayPanel()
}
function wCard(w, act, title, isNew) {
  const ex = (w.exercises || []).filter(e => e.n)
  const badge = n => isNew && isNew(n) ? ' <span class="newex">nový cvik</span>' : ''
  return `<div class="entry"><h3><i class="tdot" style="background:${TC[w.type] || 'var(--t-ine)'}"></i>${title ? esc(title) + ' · ' : ''}${esc(w.type)}</h3><div class="meta">${esc((w.who || []).join(' a '))} · ${esc(w.minutes)} min · ${esc(w.intensity || '')}${w.paidBy ? ` · platil ${esc(w.paidBy)}${w.paid != null ? ' ' + esc(nf(w.paid, 2)) + ' €' : ''}` : ''}</div>${ex.length ? '<ul>' + ex.map(e => `<li>${esc(e.n)}${badge(e.n)}${e.s || e.r ? ` ${esc(e.s || '?')}×${esc(e.r || '?')}` : ''}${Number(e.kg) ? ` @ ${esc(nf(e.kg))} kg` : ''}</li>`).join('') + '</ul>' : ''}${w.note ? `<div class="note">${esc(w.note)}</div>` : ''}${act ?? (canWrite ? `<div class="act"><button data-ew="${esc(w.id)}">Upraviť</button><button class="del" data-dw="${esc(w.id)}">${IC.trash}Zmazať</button></div>` : '')}</div>`
}
function mCard(m, act, title) {
  const v = MET.filter(([k]) => m[k] != null && m[k] !== '').map(([k, l, u]) => `${l} ${nf(m[k])} ${u}`).join(' · ')
  return `<div class="entry"><h3><i class="tdot" style="background:${pcol(m.who)}"></i>${title ? esc(title) + ' · ' : ''}Miery: ${esc(m.who)}</h3><div class="meta">${esc(v)}</div>${m.note ? `<div class="note">${esc(m.note)}</div>` : ''}${act ?? (canWrite ? `<div class="act"><button data-em="${esc(m.id)}">Upraviť</button><button class="del" data-dm="${esc(m.id)}">${IC.trash}Zmazať</button></div>` : '')}</div>`
}
function dayPanel() {
  const k = st.sel, ws = W.filter(w => w.date === k && byWho(w)), ms = M.filter(x => x.date === k && (st.who === 'all' || x.who === st.who))
  $('#dayPanel').innerHTML = `<h2>${nice(k)}</h2>${ws.map(w => wCard(w)).join('')}${ms.map(m => mCard(m)).join('')}${!ws.length && !ms.length ? '<p class="note">V tento deň nie je nič zapísané.</p>' : ''}${canWrite ? `<div class="chips"><button class="btn" data-nw="${k}">+ Tréning v tento deň</button><button class="btn coral" data-nm="${k}">+ Miery</button></div>` : ''}`
}
$('#cal').onclick = e => {
  const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k
  if (st.pick) { if (st.pick === true) { st.pick = k; st.sel = k; calendar(); return } const x = [st.pick, k].sort(); st.per = 'c'; st.from = x[0]; st.to = x[1]; st.pick = null; save(); st.sel = k; render(); return }
  st.sel = k; if (pd(k).getMonth() !== st.cal.getMonth()) st.cal = new Date(pd(k).getFullYear(), pd(k).getMonth(), 1); calendar(); if (innerWidth <= 860) $('#dayPanel').scrollIntoView({ behavior: 'smooth', block: 'start' })
}
$('#prev').onclick = () => { st.cal = new Date(st.cal.getFullYear(), st.cal.getMonth() - 1, 1); calendar() }
$('#next').onclick = () => { st.cal = new Date(st.cal.getFullYear(), st.cal.getMonth() + 1, 1); calendar() }
$('#today').onclick = () => { const d = new Date(); st.cal = new Date(d.getFullYear(), d.getMonth(), 1); st.sel = today(); calendar() }
$('#pick').onclick = () => { st.pick = st.pick ? null : true; calendar() }

/* measurements view */
function measures() {
  $('#mChips').innerHTML = MET.map(([k, l]) => `<button class="chip${st.met === k ? ' on' : ''}" data-mt="${k}">${l}</button>`).join('')
  const [k, l, u] = MET.find(x => x[0] === st.met)
  const ser = peopleShown().map(n => ({ n, c: pcol(n), p: fM().filter(m => m.who === n && m[k] != null && m[k] !== '').sort((a, b) => a.date < b.date ? -1 : 1).map(m => [m.date, Number(m[k])]) }))
  $('#mTitle').textContent = l + ': vývoj v zvolenom období'; $('#mSub').textContent = change(ser, u) || 'Zmena sa ukáže, keď budú v období aspoň dve merania.'
  lines($('#mfig'), ser, u, 'Žiadne merania v tomto období. Pridaj ich cez + Miery.')
  const rows = fM().sort((a, b) => a.date < b.date ? 1 : -1)
  $('#mtab').innerHTML = `<thead><tr><th>Dátum</th><th>Kto</th>${MET.map(([, l, u]) => `<th>${l} ${u}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map(m => `<tr><td>${nice(m.date)}</td><td>${esc(m.who)}</td>${MET.map(([k]) => `<td>${m[k] != null && m[k] !== '' ? esc(nf(m[k])) : '–'}</td>`).join('')}<td>${canWrite ? `<button data-em="${esc(m.id)}">Upraviť</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="${MET.length + 3}" style="text-align:left">Žiadne merania v tomto období.</td></tr>`}</tbody>`
}
$('#mChips').onclick = e => { const b = e.target.closest('[data-mt]'); if (b) { st.met = b.dataset.mt; measures() } }

/* plán: dvojitá progresia 8–10, variácie, dnešný deň */
const REP_LO = 8, REP_HI = 10, KG_STEP = 2.5
const sortDesc = ws => [...ws].sort((a, b) => a.date < b.date ? 1 : -1)
const numv = v => { const n = Number(String(v ?? '').replace(',', '.')); return isNaN(n) ? 0 : n }
// komu radiť: vybraná osoba, inak „ja“ z Nastavení, inak prví dvaja
const advWho = () => st.who !== 'all' ? [st.who] : ai.getMe() ? [ai.getMe()] : PEOPLE.slice(0, 2)
const ofWho = who => W.filter(w => (w.who || []).some(p => who.includes(p)))
function lastEntry(n, who) {
  for (const w of sortDesc(ofWho(who))) {
    const e = (w.exercises || []).find(e => exName(e.n) === n)
    if (e && (numv(e.kg) || parseInt(e.r))) return { s: parseInt(e.s) || 0, r: parseInt(e.r) || 0, kg: numv(e.kg), date: w.date }
  }
  return null
}
/** Dvojitá progresia: všetky série po 10 → +2,5 kg a 8 opakovaní; inak rovnaká váha a o opakovanie viac (v rozsahu 8–10). */
function suggest(n, who, planSets) {
  const l = lastEntry(n, who); if (!l) return null
  if (byName[n] && byName[n].timed) {   // cvik na čas (plank): cieľ 60 s, potom +10 s
    if (!l.r) return null
    return { timed: true, r: l.r < 60 ? Math.min(60, l.r + 10) : l.r + 10, up: true, l }
  }
  if (!l.kg) return null
  const sets = Math.min(3, parseInt(planSets) || 3)
  if (l.r >= REP_HI && l.s >= sets) return { kg: l.kg + KG_STEP, r: REP_LO, up: true, l }
  return { kg: l.kg, r: Math.min(REP_HI, Math.max(REP_LO, l.r + 1)), up: false, l }
}
const sugText = sg => {
  if (!sg) return ''
  if (sg.timed) return `Minule ${sg.l.r} s → skús ${sg.r} s`
  const last = `Minule ${sg.l.s || '?'}×${sg.l.r || '?'} @ ${nf(sg.l.kg)} kg`
  return sg.up ? `${last} → pridaj: ${nf(sg.kg)} kg × ${sg.r}`
    : `${last} → zostaň na ${nf(sg.kg)} kg, cieľ ${sg.r} opakovaní (pri ${REP_HI} pridáš ${nf(KG_STEP)} kg)`
}
const lastDone = (n, who) => { const w = sortDesc(ofWho(who).filter(w => (w.exercises || []).some(e => exName(e.n) === n)))[0]; return w ? w.date : '' }
// série × opakovania pre zvolený cvik: plán je na čas (plank) a zvolený cvik nie → 3 × 8–10 (a naopak)
function slotSR(x, n) {
  const baseTimed = !!(byName[exName(x.n)] || {}).timed, timed = !!(byName[n] || {}).timed
  if (baseTimed && !timed) return ['3', '8–10']
  if (!baseTimed && timed) return ['1', 'max (cieľ 60 s)']
  return [x.s, x.r]
}
const planWho = () => st.who !== 'all' ? [st.who] : PEOPLE.slice(0, 2)
const planAdv = who => { const me = ai.getMe(); return me && who.includes(me) ? [me] : who.slice(0, 1) }
/** Zápis dňa plánu; picks = zvolený cvik pre každé miesto (inak pôvodné z plánu) */
function logPlanDay(i, picks) {
  const d = PLAN.days[i]; if (!d) return
  const who = planWho(), adv = planAdv(who)
  const exercises = (d.ex || []).map((x, k) => {
    const n = (picks && picks[k]) || exName(x.n), timed = byName[n] && byName[n].timed, [ps, pr] = slotSR(x, n)
    const sg = suggest(n, adv, ps)
    return { n, s: String(parseInt(ps) || ''), r: sg ? String(sg.r) : timed ? '60' : String(parseInt(pr) || ''), kg: sg && !sg.timed ? String(sg.kg) : '' }
  })
  const varied = picks && picks.some((p, k) => p !== exName(d.ex[k].n))
  close()
  openW({ date: today(), who, type: d.type || 'Silový', minutes: d.minutes || 60, intensity: 'Stredná', note: varied ? `${d.name} (variácia)` : d.name, exercises })
}
/* Výber variácií pre deň: pri každom cviku možnosti na tie isté svaly, zvýraznené zmeny oproti minulému tréningu tohto dňa */
let chooser = null
function openChooser(i) {
  const d = PLAN.days[i]; if (!d) return
  const adv = planAdv(planWho())
  const last = sortDesc(ofWho(adv)).find(w => planDayOf(w) === i)
  const used = new Set()
  const slots = (d.ex || []).map(x => {
    const base = exName(x.n), opts = [...new Set([base, ...planVariantsOf(base), ...variantsOf(base)])]
    const prev = last ? opts.find(o => (last.exercises || []).some(e => exName(e.n) === o)) || null : null
    // návrh: iná možnosť ako minule (alebo ako v pláne), ktorú si najdlhšie nerobil; v rámci dňa sa neopakuje
    const cand = opts.filter(o => o !== (prev || base) && !used.has(o))
    const pick = cand.length ? cand.reduce((b, a) => lastDone(a, adv) < lastDone(b, adv) ? a : b) : (prev || base)
    used.add(pick)
    return { x, opts, prev, pick }
  })
  chooser = { i, slots, last }
  renderChooser(); close(); open('#ovV'); $('#vBody').scrollTop = 0
}
function renderChooser() {
  const { i, slots, last } = chooser, d = PLAN.days[i]
  const changed = slots.filter(s => s.prev ? s.pick !== s.prev : s.pick !== exName(s.x.n)).length
  $('#vBody').innerHTML = `<h2>Začať: ${esc(d.name)}</h2>
    <p class="note" style="margin:0">${last ? `Minule (${esc(nice(last.date))}) si robil cviky so značkou „minule“. Skús dnes niečo nové – návrhy sú zvýraznené.` : 'Tento deň si ešte necvičil – návrhy sú zvýraznené oproti plánu.'} Ťukni na inú možnosť a cvik sa vymení.</p>
    ${slots.map((s, k) => {
      const ref = s.prev || exName(s.x.n), chg = s.pick !== ref
      return `<section class="vslot${chg ? ' chg' : ''}">
        <div class="vs-h"><span class="vs-n">${k + 1}</span><b>${esc(s.pick)}</b><span class="vs-sr">${slotSR(s.x, s.pick).map(esc).join(' × ')}</span></div>
        <p class="vs-prev">${chg ? `${s.prev ? 'Minule' : 'V pláne'}: ${esc(ref)} → <b>dnes iný cvik</b>` : s.prev ? 'Rovnaký cvik ako minule' : 'Podľa plánu'}</p>
        ${s.opts.length > 1 ? `<div class="chips">${s.opts.map(o => `<button type="button" class="chip sm${o === s.pick ? ' on' : ''}" data-vs="${k}" data-vo="${esc(o)}">${esc(o)}${o === s.prev ? '<small> · minule</small>' : ''}</button>`).join('')}</div>` : ''}
      </section>`
    }).join('')}
    <div class="foot"><button type="button" class="btn ghost" id="vGo">Len zapísať</button><button type="button" class="btn red" id="vStart">Začať tréning${changed ? ` · ${changed} ${pl(changed, 'zmena', 'zmeny', 'zmien')}` : ''}</button></div>`
  $('#vStart').onclick = () => startLive(chooser.i, chooser.slots.map(s => s.pick))
  $('#vGo').onclick = () => logPlanDay(chooser.i, chooser.slots.map(s => s.pick))
}
/* ---------- živý tréning (Začať tréning) ---------- */
const LIVE_LS = 'td-active', REST_S = 90
let live = null, liveTick = null, restUntil = 0
const liveSave = () => { try { live ? localStorage.setItem(LIVE_LS, JSON.stringify(live)) : localStorage.removeItem(LIVE_LS) } catch (e) { } }
const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0') }
function startLive(i, picks) {
  const d = PLAN.days[i], who = planWho(), adv = planAdv(who)
  const ex = (d.ex || []).map((x, k) => {
    const n = (picks && picks[k]) || exName(x.n), timed = !!(byName[n] || {}).timed, [ps, pr] = slotSR(x, n)
    const sg = suggest(n, adv, ps), cnt = Math.max(1, parseInt(ps) || 3)
    const tr = sg ? sg.r : timed ? 60 : (parseInt(pr) || REP_LO)
    return { n, timed, target: String(tr), sets: Array.from({ length: cnt }, () => ({ kg: sg && !sg.timed ? String(sg.kg) : '', r: '', done: false })) }
  })
  const varied = picks && picks.some((p, k) => p !== exName(d.ex[k].n))
  live = { day: i, name: d.name.split(':')[0], note: varied ? `${d.name} (variácia)` : d.name, type: d.type || 'Silový', who, adv, start: Date.now(), ex }
  liveSave(); close(); openLive()
}
function prevText(n, adv, j) {
  const l = sortDesc(ofWho(adv)).map(w => (w.exercises || []).find(e => exName(e.n) === n)).find(Boolean)
  if (!l) return '–'
  const st2 = Array.isArray(l.sets) && l.sets[j]
  if (st2) return st2.kg ? `${nf(numv(st2.kg))}×${st2.r}` : `${st2.r}`
  return numv(l.kg) ? `${nf(numv(l.kg))}×${l.r || '?'}` : (l.r || '–')
}
function renderLive() {
  if (!live) return
  $('#aName').textContent = live.name
  $('#aList').innerHTML = live.ex.map((x, i) => {
    const g = byName[x.n], sg = suggest(x.n, live.adv, x.sets.length)
    return `<section class="lex">
      <div class="lex-h">${g ? `<button type="button" class="lfig mini" data-guide="${esc(x.n)}" aria-label="Návod">${figureSVG(g, 'end')}</button>` : ''}
        <div><b>${esc(x.n)}</b><small>${sg ? esc(sugText(sg)) : x.timed ? 'Cieľ 60 s, potom +10 s' : `Cieľ ${esc(x.target)} opakovaní`}</small></div></div>
      <div class="lrow hdr${x.timed ? ' t' : ''}"><span>Séria</span><span>Minule</span>${x.timed ? '' : '<span>kg</span>'}<span>${x.timed ? 'Sekundy' : 'Opak.'}</span><span></span></div>
      ${x.sets.map((s, j) => `<div class="lrow${s.done ? ' done' : ''}${x.timed ? ' t' : ''}"><span class="no">${j + 1}</span><span class="prev">${esc(prevText(x.n, live.adv, j))}</span>
        ${x.timed ? '' : `<input type="number" inputmode="decimal" step="0.5" min="0" value="${esc(s.kg)}" data-le="${i}" data-ls="${j}" data-lf="kg" aria-label="kg, séria ${j + 1}">`}
        <input type="number" inputmode="numeric" min="0" value="${esc(s.r)}" placeholder="${esc(x.target)}" data-le="${i}" data-ls="${j}" data-lf="r" aria-label="${x.timed ? 'sekundy' : 'opakovania'}, séria ${j + 1}">
        <button type="button" class="chk" data-chk="${i}:${j}" aria-label="Séria hotová" aria-pressed="${s.done}">${IC.check}</button></div>`).join('')}
      <button type="button" class="linkb" data-addset="${i}">+ Pridať sériu</button>
    </section>`
  }).join('')
}
function openLive() { if (!live) return; renderLive(); open('#ovA'); $('#liveBar').hidden = true; startLiveTick() }
function startLiveTick() {
  clearInterval(liveTick)
  liveTick = setInterval(() => {
    if (!live) { clearInterval(liveTick); $('#liveBar').hidden = true; return }
    const t = mmss((Date.now() - live.start) / 1000)
    $('#aTime').textContent = t; $('#liveBarT').textContent = `${live.name} · ${t}`
    $('#liveBar').hidden = $('#ovA').classList.contains('open') || !ready
    const left = (restUntil - Date.now()) / 1000
    if (restUntil && left <= 0) { restUntil = 0; $('#aRest').hidden = true; try { navigator.vibrate && navigator.vibrate([200, 100, 200]) } catch (e) { } }
    else if (restUntil) { $('#aRest').hidden = false; $('#aRestT').textContent = mmss(left) }
  }, 500)
}
$('#aList').addEventListener('input', e => {
  const t = e.target; if (!t.dataset.lf || !live) return
  live.ex[+t.dataset.le].sets[+t.dataset.ls][t.dataset.lf] = t.value; liveSave()
})
$('#aList').addEventListener('click', e => {
  const c = e.target.closest('[data-chk]'), a = e.target.closest('[data-addset]')
  if (c) {
    const [i, j] = c.dataset.chk.split(':').map(Number), x = live.ex[i], s = x.sets[j]
    if (!s.done && !s.r) s.r = x.target   // prázdne opakovania = cieľ
    s.done = !s.done
    if (s.done) restUntil = Date.now() + REST_S * 1000
    liveSave(); renderLive()
  } else if (a) {
    const x = live.ex[+a.dataset.addset], last = x.sets[x.sets.length - 1] || {}
    x.sets.push({ kg: last.kg || '', r: '', done: false }); liveSave(); renderLive()
  }
})
$('#aRest').onclick = e => {
  const b = e.target.closest('[data-rest]'); if (!b) return
  const v = +b.dataset.rest; restUntil = v ? Math.max(Date.now() + 5000, restUntil + v * 1000) : 0
  if (!v) $('#aRest').hidden = true
}
$('#aMin').onclick = () => { close(); $('#liveBar').hidden = false }
$('#liveBar').onclick = openLive
$('#aCancel').onclick = () => {
  if (!confirm('Zrušiť tréning? Odškrtnuté série sa neuložia.')) return
  live = null; restUntil = 0; liveSave(); close(); $('#liveBar').hidden = true
}
$('#aDone').onclick = async () => {
  if (!live) return
  const exercises = live.ex.map(x => {
    const done = x.sets.filter(s => s.done)
    if (!done.length) return null
    const sets = done.map(s => ({ kg: String(s.kg || '').replace(',', '.'), r: String(s.r || '') }))
    const top = [...sets].sort((a, b) => numv(b.kg) - numv(a.kg) || (parseInt(b.r) || 0) - (parseInt(a.r) || 0))[0]
    return { n: x.n, s: String(sets.length), r: top.r, kg: numv(top.kg) ? top.kg : '', sets }
  }).filter(Boolean)
  if (!exercises.length) return msg($('#aErr'), 'Odškrtni aspoň jednu sériu (✓), inak nie je čo uložiť.')
  if (!navigator.onLine) return msg($('#aErr'), offlineMsg)
  const w = { date: iso(new Date(live.start)), who: live.who, type: live.type, minutes: Math.min(600, Math.max(5, Math.round((Date.now() - live.start) / 60000))), intensity: 'Stredná', note: live.note, exercises, paidBy: '', paid: null }
  await busy($('#aDone'), async () => {
    try {
      await db.saveWorkout(w)
      live = null; restUntil = 0; liveSave(); close(); $('#liveBar').hidden = true
      await reload('workouts'); toast(`Tréning uložený · ${exercises.length} ${pl(exercises.length, 'cvik', 'cviky', 'cvikov')}, ${w.minutes} min`)
    } catch (err) { msg($('#aErr'), 'Nepodarilo sa uložiť (' + errText(err) + '). Skús znova.') }
  })
}
// po spustení appky obnov rozbehnutý tréning
function liveRestore() {
  try { const s = JSON.parse(localStorage.getItem(LIVE_LS) || 'null'); if (s && s.ex) { live = s; startLiveTick(); $('#liveBar').hidden = false } } catch (e) { }
}

$('#vBody').onclick = e => {
  const b = e.target.closest('[data-vs]'); if (!b || !chooser) return
  chooser.slots[Number(b.dataset.vs)].pick = b.dataset.vo
  const y = $('#vBody').scrollTop; renderChooser(); $('#vBody').scrollTop = y
}
// ktorý deň plánu bol tréning (podľa poznámky, inak podľa zhody cvikov vrátane variácií; aspoň 2 zhody)
function planDayOf(w) {
  if (!PLAN || !Array.isArray(PLAN.days)) return -1
  const byNote = PLAN.days.findIndex(d => w.note && w.note.includes(d.name)); if (byNote >= 0) return byNote
  let best = -1, score = 1
  PLAN.days.forEach((d, i) => {
    const set = new Set((d.ex || []).flatMap(x => [exName(x.n), ...planVariantsOf(exName(x.n))]))
    const s = (w.exercises || []).filter(e => set.has(exName(e.n))).length
    if (s > score) { score = s; best = i }
  })
  return best
}
/** ďalší deň plánu (A → B → C) podľa posledného tréningu osoby, pre ktorú radíme */
function nextDayIdx() {
  if (!PLAN || !Array.isArray(PLAN.days) || !PLAN.days.length) return -1
  const lp = sortDesc(ofWho(advWho()).filter(w => w.date <= today())).find(w => planDayOf(w) >= 0)
  return lp ? (planDayOf(lp) + 1) % PLAN.days.length : 0
}
$('#cS').onclick = () => {
  if (live) { close(); return openLive() }   // už beží → pokračuj
  const i = nextDayIdx(); if (i < 0) return
  openChooser(i)
}
function todayCard() {
  const el = $('#today')
  if (!canWrite || !PLAN || !Array.isArray(PLAN.days) || !PLAN.days.length) { el.innerHTML = ''; return }
  const who = advWho(), t = today()
  const mine = sortDesc(ofWho(who).filter(w => w.date <= t))
  const days = mine[0] ? Math.round((pd(t) - pd(mine[0].date)) / 864e5) : null
  const lastPlanned = mine.find(w => planDayOf(w) >= 0)
  const next = lastPlanned ? (planDayOf(lastPlanned) + 1) % PLAN.days.length : 0, d = PLAN.days[next]
  const forWho = who.length === 1 ? ` · ${esc(who[0])}` : ''
  let h
  if (days === 0) h = `<b>Dnes ste už cvičili${forWho}</b><span>Zajtra si daj oddych – svaly rastú počas regenerácie. Ďalší na rade: ${esc(d.name)}.</span>`
  else if (days === 1) h = `<b>Dnes oddych${forWho}</b><span>Včera bol tréning. Prechádzka alebo strečing sú v pohode; poriadne sa vyspi a jedz bielkoviny. Ďalší tréning: ${esc(d.name)}.</span>`
  else h = `<b>Dnes je tréningový deň${forWho}</b><span>${esc(d.name)}${d.focus ? ' – ' + esc(d.focus) : ''}. ${days == null ? 'Zatiaľ žiadny tréning – začnite podľa plánu.' : `Posledný tréning pred ${days} ${pl(days, 'dňom', 'dňami', 'dňami')}.`}</span>` +
    `<div class="chips"><button class="btn red" data-planv="${next}">Začať ${esc(d.name.split(':')[0])}</button><button class="btn ghost" data-plan="${next}">Len zapísať</button></div>`
  el.innerHTML = `<div class="todayc">${h}</div>`
}
/* knižnica cvikov a návody */
let libCat = 'Všetko náradie', libMus = 'Všetky svaly', libSub = '', libQ = ''
const reduceMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } }
// ktoré cviky spĺňajú filtre: podkategória = sval aspoň pomocný (≥ 2), skupina = hlavný sval (3), text v názve/svaloch
function libList() {
  const q = fold(libQ)
  return EXERCISES.filter(e =>
    (libCat === 'Všetko náradie' || e.cat === libCat) &&
    (libSub ? (e.m[libSub] || 0) >= 2 : libMus === 'Všetky svaly' || GROUPS[libMus].some(k => (e.m[k] || 0) >= 3)) &&
    (!q || fold(e.n + ' ' + e.muscles + ' ' + muscleList(e.m).map(([k]) => MUSCLES[k]).join(' ')).includes(q)))
    .sort((a, b) => libSub ? (b.m[libSub] || 0) - (a.m[libSub] || 0) : 0)
}
function renderLib() {
  const dl = list => '<dl>' + list.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('') + '</dl>'
  $('#lBasics').innerHTML = dl(BASICS); $('#lRest').innerHTML = dl(REST); $('#lFood').innerHTML = dl(FOOD)
  $('#lMus').innerHTML = ['Všetky svaly', ...Object.keys(GROUPS)].map(c => `<button type="button" class="chip${libMus === c ? ' on' : ''}" data-lmus="${esc(c)}">${esc(c)}</button>`).join('')
  const subs = libMus !== 'Všetky svaly' && GROUPS[libMus].length > 1 ? GROUPS[libMus] : []
  $('#lSub').hidden = !subs.length
  $('#lSub').innerHTML = subs.length ? [['', 'Všetko']].concat(subs.map(k => [k, MUSCLES[k]])).map(([k, l]) =>
    `<button type="button" class="chip sm${libSub === k ? ' on' : ''}" data-lsub="${k}">${esc(l)}${k ? `<span class="cnt">${EXERCISES.filter(e => (e.m[k] || 0) >= 2).length}</span>` : ''}</button>`).join('') : ''
  $('#lCats').innerHTML = ['Všetko náradie', ...CATS].map(c => `<button type="button" class="chip${libCat === c ? ' on' : ''}" data-lcat="${esc(c)}">${esc(c)}</button>`).join('')
  const list = libList()
  $('#lCount').textContent = `${list.length} ${pl(list.length, 'cvik', 'cviky', 'cvikov')}`
  $('#lGrid').innerHTML = list.length ? list.map(e => {
    const prim = muscleList(e.m).filter(([, v]) => v === 3).map(([k]) => MUSCLES[k])
    return `<button type="button" class="lcard" data-guide="${esc(e.n)}"><span class="lfig">${figureSVG(e, 'end')}</span><b>${esc(e.n)}</b><span class="lm">${prim.map(p => `<i>${esc(p)}</i>`).join('')}</span></button>`
  }).join('') : '<p class="note">Žiadny cvik pre túto kombináciu. Skús iný sval alebo náradie.</p>'
}
$('#lCats').onclick = e => { const b = e.target.closest('[data-lcat]'); if (b) { libCat = b.dataset.lcat; renderLib() } }
$('#lMus').onclick = e => { const b = e.target.closest('[data-lmus]'); if (b) { libMus = b.dataset.lmus; libSub = ''; renderLib() } }
$('#lSub').onclick = e => { const b = e.target.closest('[data-lsub]'); if (b) { libSub = b.dataset.lsub; renderLib() } }
$('#lQ').oninput = e => { libQ = e.target.value; renderLib() }
function lastKgFor(n) {
  const me = ai.getMe(), who = me ? [me] : names()
  const x = [...W].filter(w => (w.who || []).some(p => who.includes(p))).sort((a, b) => a.date < b.date ? 1 : -1)
  for (const w of x) { const e = (w.exercises || []).find(e => exName(e.n) === n && Number(e.kg)); if (e) return { kg: e.kg, date: w.date } }
  return null
}
function openGuide(n) {
  const g = byName[n]; if (!g) return
  const last = lastKgFor(n), sg = suggest(n, advWho(), 3), vs = variantsOf(n)
  const fig = reduceMotion()
    ? `<div class="gfig2"><figure>${figureSVG(g, 'start')}1. začiatok</figure><figure>${figureSVG(g, 'end')}2. koniec</figure></div>`
    : `<div class="gfig">${figureSVG(g, 'anim')}<span class="gfig-l">Ukážka pohybu</span></div>`
  const ml = muscleList(g.m), prim = ml.filter(([, v]) => v === 3).map(([k]) => MUSCLES[k])
  const dots = v => [1, 2, 3].map(i => `<i class="${i <= v ? 'on l' + v : ''}"></i>`).join('')
  $('#gBody').innerHTML = `
    <div class="ghead"><h2>${esc(g.n)}</h2>
      <div class="gmeta"><span>${esc(g.cat)}</span>${prim.length ? `<span class="hot">${esc(prim.join(', '))}</span>` : ''}</div></div>
    <div class="gtabs" role="tablist">${[['sum', 'Prehľad'], ['how', 'Návod'], ['hist', 'História']].map(([k, l], i) =>
      `<button type="button" role="tab" data-gtab="${k}" aria-selected="${i === 0}" class="${i === 0 ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="gpane" data-pane="sum">
    ${fig}
    <section class="gcard"><h3>Čo precvičíš a ako veľmi</h3>
      <div class="gmus">${bodyMapSVG(g.m)}
        <ul class="mload">${ml.map(([k, v]) => `<li><span>${esc(MUSCLES[k])}</span><span class="dots" aria-label="${LEVEL[v]}">${dots(v)}</span><em>${LEVEL[v]}</em></li>`).join('')}</ul></div>
      <div class="mleg"><span><i class="l3"></i>hlavný</span><span><i class="l2"></i>pomocný</span><span><i class="l1"></i>stabilizácia</span></div>
    </section>
    ${vs.length ? `<section><h3>Variácie na tie isté svaly</h3><p class="note" style="margin:0 0 8px">Keď ťa cvik omrzí, vymeň ho za niektorý z týchto:</p>
      <div class="vgrid">${vs.map(v => { const x = byName[v]; return `<button type="button" class="vcard" data-guide="${esc(v)}"><span class="lfig">${figureSVG(x, 'end')}</span><b>${esc(v)}</b><span>${esc(muscleList(x.m).filter(([, l]) => l === 3).map(([k]) => MUSCLES[k]).join(', '))}</span></button>` }).join('')}</div></section>` : ''}
    </div>
    <div class="gpane" data-pane="how" hidden>
    <section class="gcard"><h3>Náradie</h3><p>${esc(g.eq)}</p></section>
    <section class="gcard"><h3>Ako na to</h3><ol class="steps">${g.how.map((s, i) => `<li><b>${i + 1}</b><span>${esc(s)}</span></li>`).join('')}</ol></section>
    <section class="gcard warn"><h3>Na čo si dať pozor</h3><ul>${g.mistakes.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>
    <section class="gcard tip"><h3>Tip pre začiatočníka</h3><p>${esc(g.tip)}</p>
      <p><b>Opakovania 8–10.</b> Keď dáš všetky série po 10, pridaj ${nf(KG_STEP)} kg a začni od 8.</p>
      ${sg ? `<p class="mine"><b>Pre teba:</b> ${esc(sugText(sg))}</p>` : last ? `<p class="mine"><b>Naposledy${ai.getMe() ? ' ty' : ''}:</b> ${esc(nf(last.kg))} kg (${esc(nice(last.date))})</p>` : ''}</section>
    </div>
    <div class="gpane" data-pane="hist" hidden>${historyPane(n)}</div>
    <div class="foot"><button type="button" class="btn ghost" data-close>Zavrieť</button>${canWrite ? `<button type="button" class="btn" data-gadd="${esc(g.n)}">+ Zapísať do tréningu</button>` : ''}</div>`
  $('#gBody').querySelector('[data-close]').onclick = close
  $('#gBody').querySelector('.gtabs').onclick = e => {
    const b = e.target.closest('[data-gtab]'); if (!b) return
    $('#gBody').querySelectorAll('[data-gtab]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on) })
    $('#gBody').querySelectorAll('.gpane').forEach(p => { p.hidden = p.dataset.pane !== b.dataset.gtab })
  }
  open('#ovG'); $('#gBody').scrollTop = 0
}
// História cviku pre teba (alebo vybranú osobu): najlepšia váha, odhad 1 opakovania (Epley), priebeh a zoznam
function historyPane(n) {
  const who = advWho(), label = who.length === 1 ? who[0] : 'vás'
  const rows = sortDesc(ofWho(who)).flatMap(w => (w.exercises || []).filter(e => exName(e.n) === n).map(e => ({ date: w.date, s: parseInt(e.s) || 0, r: parseInt(e.r) || 0, kg: numv(e.kg) })))
  if (!rows.length) return `<section class="gcard empty-st"><h3>Zatiaľ bez záznamu</h3><p>Keď si tento cvik zapíšeš, uvidíš tu ${esc(label === 'vás' ? 'vaše' : 'svoje')} série, najlepšiu váhu a priebeh.</p></section>`
  const e1 = x => x.kg && x.r ? x.kg * (1 + Math.min(x.r, 12) / 30) : 0
  const best = Math.max(...rows.map(x => x.kg)), best1 = Math.max(...rows.map(e1))
  const pts = rows.filter(x => x.kg).slice().reverse()
  let chart = ''
  if (pts.length > 1) {
    let lo = Math.min(...pts.map(p => p.kg)), hi = Math.max(...pts.map(p => p.kg))
    if (hi === lo) { lo -= 5; hi += 5 }   // rovnaká váha → čiara v strede
    const W0 = 300, H0 = 90, span = hi - lo
    const X = i => 8 + i * (W0 - 16) / (pts.length - 1), Yv = v => H0 - 12 - (v - lo) / span * (H0 - 28)
    const line = pts.map((p, i) => `${X(i).toFixed(1)},${Yv(p.kg).toFixed(1)}`).join(' ')
    chart = `<svg class="hchart" viewBox="0 0 ${W0} ${H0}" role="img" aria-label="Priebeh váhy"><polyline points="${line}" fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` +
      pts.map((p, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Yv(p.kg).toFixed(1)}" r="4" fill="var(--blue)" stroke="var(--card)" stroke-width="2"/><circle class="hit" cx="${X(i).toFixed(1)}" cy="${Yv(p.kg).toFixed(1)}" r="12" data-tip="${nice(p.date)}: ${nf(p.kg)} kg × ${p.r || '?'}"/>`).join('') +
      `<text x="8" y="${H0 - 1}">${nice(pts[0].date)}</text><text x="${W0 - 8}" y="${H0 - 1}" text-anchor="end">${nice(pts[pts.length - 1].date)}</text></svg>`
  }
  return `<div class="hstats"><div><b>${best ? nf(best) + ' kg' : '–'}</b><span>najvyššia váha</span></div><div><b>${best1 ? nf(best1, 0) + ' kg' : '–'}</b><span>odhad maxima (1 opak.)</span></div><div><b>${rows.length}</b><span>${pl(rows.length, 'záznam', 'záznamy', 'záznamov')}</span></div></div>
    ${chart ? `<section class="gcard"><h3>Priebeh váhy</h3>${chart}</section>` : ''}
    <section class="gcard"><h3>Posledné série${who.length === 1 ? ' · ' + esc(who[0]) : ''}</h3><ul class="hlist">${rows.slice(0, 12).map(x =>
      `<li><span>${nice(x.date)}</span><b>${x.s || '?'} × ${x.r || '?'}${x.kg ? ` · ${nf(x.kg)} kg` : ''}</b></li>`).join('')}</ul></section>`
}
document.body.addEventListener('click', e => {
  const b = e.target.closest('[data-guide],[data-gadd]'); if (!b) return
  if (b.dataset.guide) return openGuide(b.dataset.guide)
  const n = b.dataset.gadd, me = ai.getMe()
  const who = st.who !== 'all' ? [st.who] : me ? [me] : PEOPLE.slice(0, 2)
  const sg = suggest(n, who.length === 1 ? who : advWho(), 3)
  close(); openW({ date: today(), who, type: /Airbike/.test(n) ? 'Kardio' : 'Silový', minutes: 60, intensity: 'Stredná', note: '', exercises: [{ n, s: '3', r: String(sg ? sg.r : REP_LO), kg: sg ? String(sg.kg) : '' }] })
})

function plan() {
  renderLib()
  if (!PLAN || !Array.isArray(PLAN.days)) { $('#pTitle').textContent = 'Tréningový plán'; $('#pNote').textContent = 'Plán zatiaľ nie je pripravený.'; $('#pDays').innerHTML = ''; $('#pRules').hidden = true; return }
  $('#pTitle').textContent = PLAN.title || 'Tréningový plán'; $('#pNote').textContent = PLAN.intro || ''
  const adv = advWho()
  $('#pDays').innerHTML = PLAN.days.map((d, i) => `<div class="panel pday"><h2>${esc(d.name)}<small>${esc(d.focus || '')}</small></h2><span class="tchip"><i style="background:${TC[d.type] || 'var(--blue)'}"></i>${esc(d.type)} · ${esc(d.minutes)} min</span><div>${(d.ex || []).map(e => {
    const g = byName[exName(e.n)], tag = g ? 'button' : 'div', sg = suggest(exName(e.n), adv, e.s)
    return `<${tag}${g ? ` type="button" data-guide="${esc(g.n)}"` : ''} class="pex${g ? ' has' : ''}"><b>${esc(e.n)}</b><span>${esc(e.s)} × ${esc(e.r)}</span>${e.tip ? `<small>${esc(e.tip)}</small>` : ''}${sg ? `<small class="sug${sg.up ? ' up' : ''}">${sg.up ? IC.up : ''}${esc(sugText(sg))}</small>` : ''}</${tag}>`
  }).join('')}</div>${canWrite && ready ? `<div class="pbtns"><button class="btn red" data-planv="${i}">Začať tréning</button><button class="btn ghost" data-plan="${i}">Len zapísať</button></div>` : ''}</div>`).join('')
  $('#pRules').hidden = !(PLAN.rules && PLAN.rules.length); $('#pRules').innerHTML = '<h2>Ako s plánom pracovať</h2><ul style="margin:0;padding-left:20px;display:grid;gap:6px">' + (PLAN.rules || []).map(x => `<li>${esc(x)}</li>`).join('') + '</ul>'
}
document.body.addEventListener('click', e => {
  const b = e.target.closest('[data-plan],[data-planv]'); if (!b || !PLAN) return
  if (b.dataset.planv != null) openChooser(Number(b.dataset.planv)); else logPlanDay(Number(b.dataset.plan))
})

/* forms */
let editW = null, editM = null, wWho = [], wType = 'Silový', wInt = 'Stredná', mWho = '', wPay = ''
const anyOpen = () => !!document.querySelector('.ov.open')
const open = id => { $(id).classList.add('open') }
const close = () => {
  document.querySelectorAll('.ov').forEach(o => o.classList.remove('open'))
  if (typeof rec !== 'undefined' && rec) { rec.cancel(); rec = null; clearInterval(recTimer); const b = $('#dMic'); b.classList.remove('rec'); b.innerHTML = IC.mic + 'Hovoriť' }
}
document.querySelectorAll('[data-close]').forEach(b => b.onclick = close)
document.querySelectorAll('.ov').forEach(o => o.onclick = e => { if (e.target === o) close() })
document.addEventListener('keydown', e => { if (e.key === 'Escape') close() })
function whoChips(el, sel, multi) {
  el.innerHTML = names().map(n => `<button type="button" class="chip${(multi ? sel.includes(n) : sel === n) ? ' on' : ''}" data-n="${esc(n)}"><i style="background:${pcol(n)}"></i>${esc(n)}</button>`).join('') + `<input type="text" placeholder="Iné meno + Enter" style="width:170px" aria-label="Pridať meno" enterkeyhint="done">`
}
function wChips() {
  whoChips($('#wWho'), wWho, true)
  $('#wType').innerHTML = TYPES.map(([t, c]) => `<button type="button" class="chip${wType === t ? ' on' : ''}" data-t="${t}"><i style="background:${c}"></i>${t}</button>`).join('')
  $('#wInt').innerHTML = INT.map(t => `<button type="button" class="chip${wInt === t ? ' on' : ''}" data-i="${t}">${t}</button>`).join('')
  $('#wPay').innerHTML = ['', ...names()].map(n => `<button type="button" class="chip${wPay === n ? ' on' : ''}" data-pay="${esc(n)}">${n ? `<i style="background:${pcol(n)}"></i>` + esc(n) : 'Nikto / neplatilo sa'}</button>`).join('')
  $('#wPre').innerHTML = [30, 45, 60, 90, 120].map(v => `<button type="button" class="chip" data-v="${v}">${v} min</button>`).join('')
}
function exRow(e = {}) {
  const d = document.createElement('div'); d.className = 'ex'
  d.innerHTML = `<input type="text" list="exList" placeholder="napr. Drep" aria-label="Cvik" value="${esc(e.n || '')}"><input type="number" min="0" inputmode="numeric" aria-label="Série" value="${esc(e.s || '')}"><input type="number" min="0" inputmode="numeric" aria-label="Opakovania" value="${esc(e.r || '')}"><input type="number" min="0" step="0.5" inputmode="decimal" aria-label="Váha kg" value="${esc(e.kg || '')}"><button type="button" class="x" aria-label="Odstrániť cvik">×</button>`
  d.querySelector('.x').onclick = () => d.remove(); $('#exRows').append(d)
}
function openW(w, date) {
  editW = w && w.id ? w.id : null; $('#fWt').textContent = editW ? 'Upraviť tréning' : 'Nový tréning'; $('#wDel').hidden = !editW
  $('#wDate').value = w ? w.date : (date || today()); wWho = w ? [...(w.who || [])] : (st.who !== 'all' ? [st.who] : [...PEOPLE]); wType = w ? w.type : 'Silový'; wInt = w ? w.intensity : 'Stredná'
  wPay = w && w.paidBy || ''; $('#wAmt').value = w && w.paid != null ? w.paid : ''; $('#wMin').value = w ? w.minutes : 60; $('#wMinO').textContent = $('#wMin').value + ' min'; $('#wNote').value = w ? w.note || '' : ''
  $('#exList').innerHTML = [...new Set([...W.flatMap(x => (x.exercises || []).map(e => exName(e.n))), ...EXERCISES.map(e => e.n)].filter(Boolean))].map(n => `<option value="${esc(n)}">`).join('')
  $('#exRows').innerHTML = ''; ((w && w.exercises && w.exercises.length) ? w.exercises : [{}]).forEach(exRow)
  $('#wErr').textContent = ''; wChips(); open('#ovW')
}
$('#wMin').oninput = e => $('#wMinO').textContent = e.target.value + ' min'
$('#fW').onclick = e => {
  const t = e.target.closest('button'); if (!t) return
  if (t.dataset.n) { const n = t.dataset.n; wWho = wWho.includes(n) ? wWho.filter(x => x !== n) : [...wWho, n]; wChips() }
  else if (t.dataset.pay != null) { wPay = t.dataset.pay; wChips() }
  else if (t.dataset.t) { wType = t.dataset.t; wChips() } else if (t.dataset.i) { wInt = t.dataset.i; wChips() }
  else if (t.dataset.v) { $('#wMin').value = t.dataset.v; $('#wMinO').textContent = t.dataset.v + ' min' }
  else if (t.dataset.d != null) { $('#wDate').value = iso(add(new Date(), -t.dataset.d)) }
}
$('#exAdd').onclick = () => { exRow(); $('#exRows').lastChild.querySelector('input').focus() }
function nameInput(el, cb) {
  el.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' && e.key === 'Enter') {
      e.preventDefault(); const v = e.target.value.trim().slice(0, 40)
      if (v) {
        if (!PEOPLE.includes(v)) {
          PEOPLE.push(v)
          const color = XCOL[(PEOPLE.length - 1) % XCOL.length]; PCOL[v] = color
          db.addPerson(v, color).catch(() => { })
        }
        cb(v)
      }
    }
  })
}
nameInput($('#wWho'), v => { if (!wWho.includes(v)) wWho.push(v); wChips() })
nameInput($('#mWho'), v => { mWho = v; mChips() })
const errText = err => (err && (err.message || err.code)) || 'chyba'
async function busy(btn, fn) { btn.disabled = true; try { return await fn() } finally { btn.disabled = false } }
$('#fW').onsubmit = async e => {
  e.preventDefault()
  if (!wWho.length) return $('#wErr').textContent = 'Vyber, kto cvičil.'
  const exercises = [...$('#exRows').children].map(r => { const i = r.querySelectorAll('input'); return { n: exName(i[0].value), s: i[1].value, r: i[2].value, kg: i[3].value } }).filter(x => x.n)
  const data = { date: $('#wDate').value, who: wWho, type: wType, minutes: Number($('#wMin').value), intensity: wInt, paidBy: wPay, paid: $('#wAmt').value !== '' ? Number($('#wAmt').value) : null, exercises, note: $('#wNote').value.trim() }
  if (!data.date) return $('#wErr').textContent = 'Vyber dátum.'
  if (!navigator.onLine) return $('#wErr').textContent = offlineMsg
  await busy($('#wSave'), async () => {
    try { await db.saveWorkout(data, editW); st.sel = data.date; close(); dResume(); await reload('workouts') } catch (err) { $('#wErr').textContent = 'Nepodarilo sa uložiť (' + errText(err) + '). Skús znova.' }
  })
}

function mChips() {
  whoChips($('#mWho'), mWho, false)
  const last = M.filter(m => m.who === mWho).sort((a, b) => a.date < b.date ? 1 : -1)[0] || {}
  MET.forEach(([k]) => { const i = $('#m_' + k); if (i) i.placeholder = last[k] != null && last[k] !== '' ? 'naposledy ' + nf(last[k]) : '' })
}
$('#mFields').innerHTML = MET.map(([k, l, u, s]) => `<div><label class="l" for="m_${k}">${l} (${u})</label><div class="step"><button type="button" data-s="-${s}" data-f="${k}" aria-label="Menej">−</button><input type="number" step="${s}" min="0" inputmode="decimal" id="m_${k}"><button type="button" data-s="${s}" data-f="${k}" aria-label="Viac">+</button></div></div>`).join('')
$('#fM').onclick = e => {
  const t = e.target.closest('button'); if (!t) return
  if (t.dataset.n) { mWho = t.dataset.n; mChips() }
  else if (t.dataset.s) { const i = $('#m_' + t.dataset.f); const base = i.value !== '' ? Number(i.value) : (parseFloat((i.placeholder.match(/[\d,]+/) || ['0'])[0].replace(',', '.')) || 0); i.value = Math.max(0, Math.round((base + Number(t.dataset.s)) * 10) / 10) }
  else if (t.dataset.d != null) { $('#mDate').value = iso(add(new Date(), -t.dataset.d)) }
}
function openM(m, date) {
  editM = m && m.id ? m.id : null; $('#fMt').textContent = editM ? 'Upraviť meranie' : 'Nové meranie'; $('#mDel').hidden = !editM
  $('#mDate').value = m ? m.date : (date || today()); mWho = m ? m.who : (st.who !== 'all' ? st.who : PEOPLE[0])
  MET.forEach(([k]) => $('#m_' + k).value = m && m[k] != null ? m[k] : ''); $('#mNote').value = m ? m.note || '' : ''; $('#mErr').textContent = ''; mChips(); open('#ovM')
}
$('#fM').onsubmit = async e => {
  e.preventDefault()
  if (!mWho) return $('#mErr').textContent = 'Vyber, koho meriame.'
  const data = { date: $('#mDate').value, who: mWho, note: $('#mNote').value.trim() }; let any = false
  MET.forEach(([k]) => { const v = $('#m_' + k).value; if (v !== '') { data[k] = Number(v); any = true } else data[k] = null })
  if (!any) return $('#mErr').textContent = 'Zadaj aspoň jednu hodnotu.'
  if (!navigator.onLine) return $('#mErr').textContent = offlineMsg
  await busy($('#mSave'), async () => {
    try { await db.saveMeasure(data, editM); close(); dResume(); await reload('measures') } catch (err) { $('#mErr').textContent = 'Nepodarilo sa uložiť (' + errText(err) + '). Skús znova.' }
  })
}

/* ---------- diktovanie (Claude) a nastavenia ---------- */
let aiMod = null, dSchema = null
async function aiLoad() { if (!aiMod) { aiMod = await import('./ai.js'); dSchema = aiMod.buildSchema(TYPES.map(t => t[0]), INT) } return aiMod }
let dPend = { workouts: [], measures: [] }, dQuestion = '', dMissing = []
const dCount = () => dPend.workouts.length + dPend.measures.length
function dCtx() {
  const byDate = [...W].sort((a, b) => a.date < b.date ? 1 : -1), ex = {}
  byDate.forEach(w => (w.exercises || []).forEach(e => {
    const n = (e.n || '').trim(); if (!n) return
    if (!ex[n]) ex[n] = { n, kg: '', date: '' }
    if (!ex[n].kg && Number(e.kg)) { ex[n].kg = e.kg; ex[n].date = w.date }
  }))
  EXERCISES.forEach(e => { if (!ex[e.n]) ex[e.n] = { n: e.n, kg: '', date: '' } })   // knižnica cvikov = platné názvy
  return { today: today(), me: ai.getMe(), people: names(), exercises: Object.values(ex).slice(0, 200), plan: PLAN, recent: byDate.slice(0, 5) }
}
const isoOk = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(pd(s))
// "0" = dnes, "-1" = včera …; inak YYYY-MM-DD; čokoľvek iné = dnes
const resolveDate = v => { const s = String(v ?? '').trim(); if (isoOk(s)) return s; if (/^[+-]?\d{1,3}$/.test(s)) return iso(add(new Date(), Number(s))); return today() }
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const numOrNull = v => { if (v == null || v === '') return null; const n = Number(String(v).replace(',', '.')); return isNaN(n) ? null : n }
/** Zjednotí výstup z Claude (API alebo vložený kód z chatu): mená, typ, intenzitu, názvy cvikov, dátumy. */
function normalizeEntries(r, warn) {
  const exMap = new Map(), pplMap = new Map(names().map(n => [fold(n), n]))
  const addEx = n => { n = exName(n); if (n && !exMap.has(fold(n))) exMap.set(fold(n), n) }
  W.forEach(w => (w.exercises || []).forEach(e => addEx(e.n)));
  ((PLAN && PLAN.days) || []).forEach(d => (d.ex || []).forEach(e => addEx(e.n)))
  EXERCISES.forEach(e => addEx(e.n))
  const typeMap = new Map(TYPES.map(([t]) => [fold(t), t])), intMap = new Map(INT.map(t => [fold(t), t]))
  const person = n => {
    const t = String(n || '').trim(); if (!t) return ''
    const hit = pplMap.get(fold(t)); if (!hit) warn.add(`Neznáme meno „${t}“ – skontroluj ho cez Upraviť.`)
    return hit || t
  }
  const workouts = (r.workouts || []).map(w => {
    let type = typeMap.get(fold(w.type))
    if (!type) { type = w.type ? 'Iné' : 'Silový'; if (w.type) warn.add(`Neznámy typ „${w.type}“ – dal som Iné.`) }
    const who = [...new Set((Array.isArray(w.who) ? w.who : [w.who]).map(person).filter(Boolean))]
    return {
      date: resolveDate(w.date), who, type, intensity: intMap.get(fold(w.intensity)) || 'Stredná',
      minutes: Math.min(600, Math.max(5, Math.round(Number(w.minutes) || 60))),
      exercises: (w.exercises || []).filter(e => e && String(e.n || '').trim()).map(e => {
        const n = exName(e.n); return { n: exMap.get(fold(n)) || n, s: String(e.s ?? ''), r: String(e.r ?? ''), kg: String(e.kg ?? '').replace(',', '.') }
      }),
      paidBy: person(w.paidBy), paid: numOrNull(w.paid), note: String(w.note || ''),
    }
  })
  const measures = (r.measures || []).map(m => {
    const o = { date: resolveDate(m.date), who: person(m.who), note: String(m.note || '') }
    MET.forEach(([k]) => { o[k] = numOrNull(m[k]) })
    return o
  }).filter(m => MET.some(([k]) => m[k] != null))
  return { workouts, measures }
}
/** Nájde v texte JSON kód z chatu ({"td":1,"workouts":[…],"measures":[…]}); inak null. */
function parseImport(text) {
  const s = text.indexOf('{'), e = text.lastIndexOf('}'); if (s < 0 || e <= s) return null
  let o; try { o = JSON.parse(text.slice(s, e + 1).replace(/[“”]/g, '"')) } catch (err) { return null }
  if (!o || !(Array.isArray(o.workouts) || Array.isArray(o.measures))) return null
  o.__q = text.slice(e + 1).replace(/`{3}/g, '').trim().slice(0, 300)   // otázka od Claude pod blokom kódu
  return o
}
async function clipRead() {
  if (NATIVE) { try { const { Clipboard } = await import('@capacitor/clipboard'); return (await Clipboard.read()).value || '' } catch (e) { } }
  try { return await navigator.clipboard.readText() } catch (e) { return null }
}
async function clipWrite(t) {
  if (NATIVE) { try { const { Clipboard } = await import('@capacitor/clipboard'); await Clipboard.write({ string: t }); return true } catch (e) { } }
  try { await navigator.clipboard.writeText(t); return true } catch (e) { return false }
}
const msg = (el, t, ok) => { el.textContent = t; el.classList.toggle('ok', !!ok) }
function dRender() {
  const act = (k, i) => `<div class="act"><button type="button" data-dp${k}="${i}">Upraviť</button><button type="button" class="del" data-dx${k}="${i}">Vyhodiť</button></div>`
  let h = dQuestion ? `<div class="q">${esc(dQuestion)}</div>` : ''
  if (dMissing.length) h += `<div class="miss"><b>Chýba:</b><ul>${dMissing.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>`
  if (dQuestion || dMissing.length) h += `<div class="ans"><input type="text" id="dAns" placeholder="Doplň, napr. bench 60, drep 80, hodinu" enterkeyhint="send" autocomplete="off"><button type="button" class="btn" id="dAnsGo">Doplniť</button></div><p class="note" style="margin:-4px 0 0">Alebo ťukni na Hovoriť a doplnenie povedz.</p>`
  const known = new Set([...W.flatMap(w => (w.exercises || []).map(e => exName(e.n))), ...((PLAN && PLAN.days) || []).flatMap(d => (d.ex || []).map(e => exName(e.n))), ...EXERCISES.map(e => e.n)])
  const isNew = n => !known.has(exName(n))
  h += dPend.workouts.map((w, i) => wCard(w, act('w', i), nice(w.date), isNew)).join('')
  h += dPend.measures.map((m, i) => mCard(m, act('m', i), nice(m.date))).join('')
  const n = dCount()
  if (n) h += `<button type="button" class="btn coral" id="dSaveAll">${n === 1 ? 'Uložiť' : `Uložiť všetko (${n})`}</button>`
  $('#dOut').innerHTML = h
}
function openD() { msg($('#dErr'), ''); dRender(); open('#ovD') }
function dResume() { if (dCount()) { dRender(); open('#ovD') } }
function dShow(r, question) {
  const warn = new Set()
  dPend = normalizeEntries(r, warn)
  dMissing = (Array.isArray(r.missing) ? r.missing : []).map(s => String(s || '').trim()).filter(Boolean).slice(0, 5)
  dQuestion = [question, ...warn].filter(Boolean).join(' ') || (dCount() ? '' : 'Nenašiel som v tom žiadny tréning ani mieru.')
  dRender()
}
$('#fD').onsubmit = async e => {
  e.preventDefault()
  const text = $('#dText').value.trim()
  if (!text) return msg($('#dErr'), 'Najprv povedz alebo napíš, čo ste robili, alebo vlož kód z chatu.')
  msg($('#dErr'), '')
  const imp = parseImport(text)
  if (imp) return dShow(imp, imp.__q ? 'Claude sa pýta: ' + imp.__q : '')          // kód z chatu – spracuje sa priamo v telefóne, bez API
  if (!ai.getKey() || !ai.getMe()) return openS('Na spracovanie textu priamo v appke si vyber, kto si, a zadaj API kľúč – Gemini je zadarmo. Bez kľúča použi návod pre chat a vlož odpoveď cez Vložiť z chatu.', true)
  if (!navigator.onLine) return msg($('#dErr'), 'Na spracovanie diktátu treba internet.')
  await busy($('#dGo'), async () => {
    const stop = ticking($('#dGo'), 'Spracúvam…')
    try {
      const r = ai.getProvider() === 'gemini'
        ? await (await import('./gemini.js')).parseEntry(text, dCtx())
        : await (await aiLoad()).parseEntry(text, dCtx(), dSchema)
      dShow(r, r.question)
    } catch (err) { msg($('#dErr'), err.message || 'Spracovanie zlyhalo.') }
    finally { stop(); $('#dGo').textContent = 'Spracovať' }
  })
}
$('#dPaste').onclick = async () => {
  const t = await clipRead()
  if (!t || !t.trim()) { msg($('#dErr'), 'Schránka je prázdna alebo sa nedá prečítať – podrž prst v poli nižšie a daj Prilepiť.'); $('#dText').focus(); return }
  $('#dText').value = t.trim()
  if (parseImport(t)) $('#fD').requestSubmit()
  else msg($('#dErr'), 'V schránke nie je kód z chatu. Ak je to opis tréningu, ťukni na Spracovať.')
}
async function copyPrompt(el) {
  if (!ai.getMe()) return openS('Najprv vyber, kto si – návod to potrebuje, aby vedel, kto je „ja“.')
  const ok = await clipWrite((await import('./prompt.js')).chatPrompt(dCtx()))
  msg(el, ok ? 'Návod je skopírovaný. Vlož ho do nového chatu s Claude, potom opíš tréning.' : 'Kopírovanie zlyhalo.', ok)
}
$('#dPrompt').onclick = () => copyPrompt($('#dErr'))
$('#dOut').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset
  $('#dErr').classList.remove('ok')
  if (d.dpw != null) { const w = dPend.workouts.splice(Number(d.dpw), 1)[0]; close(); openW(w) }
  else if (d.dpm != null) { const m = dPend.measures.splice(Number(d.dpm), 1)[0]; close(); openM(m) }
  else if (d.dxw != null) { dPend.workouts.splice(Number(d.dxw), 1); dRender() }
  else if (d.dxm != null) { dPend.measures.splice(Number(d.dxm), 1); dRender() }
  else if (b.id === 'dAnsGo') dAnswer()
  else if (b.id === 'dSaveAll') {
    if (!navigator.onLine) return $('#dErr').textContent = offlineMsg
    const bad = dPend.workouts.find(w => !w.who.length) || dPend.measures.find(m => !m.who)
    if (bad) return $('#dErr').textContent = 'Pri niektorom zázname chýba, kto cvičil – ťukni na Upraviť.'
    await busy(b, async () => {
      try {
        const n = dCount()
        while (dPend.workouts.length) { await db.saveWorkout(dPend.workouts[0]); dPend.workouts.shift() }
        while (dPend.measures.length) { await db.saveMeasure(dPend.measures[0]); dPend.measures.shift() }
        dQuestion = ''; dMissing = []; $('#dText').value = ''; $('#dOut').innerHTML = ''; close()
        await reload()
        setStatus(n === 1 ? 'Záznam je uložený.' : `Uložené záznamy: ${n}.`); setTimeout(() => { if ($('#status').textContent.startsWith('Ulo')) setStatus('') }, 4000)
      } catch (err) { $('#dErr').textContent = 'Nepodarilo sa uložiť (' + errText(err) + '). Uložené záznamy zmizli zo zoznamu, skús znova.'; dRender() }
    })
  }
}
// Odpočet sekúnd na tlačidle počas spracovania; vráti funkciu na zastavenie
function ticking(el, label) {
  const t0 = Date.now(), f = () => { el.textContent = `${label} ${Math.floor((Date.now() - t0) / 1000)} s` }
  f(); const id = setInterval(f, 500); return () => clearInterval(id)
}
// Doplnenie k diktátu: pripojí sa k pôvodnému textu a spracuje sa znova
function dAnswer() {
  const a = ($('#dAns') && $('#dAns').value || '').trim()
  if (!a) { $('#dAns') && $('#dAns').focus(); return }
  const cur = $('#dText').value.trim()
  $('#dText').value = cur ? `${cur}\nDoplnenie: ${a}` : a
  $('#fD').requestSubmit()
}
$('#dOut').addEventListener('keydown', e => { if (e.target.id === 'dAns' && e.key === 'Enter') { e.preventDefault(); dAnswer() } })

// Hlas cez Gemini: appka nahrá zvuk sama (getUserMedia) a pošle ho Gemini – nepotrebuje rozpoznávanie reči Androidu.
let rec = null, recTimer = null
const useGeminiVoice = () => ai.getProvider() === 'gemini' && !!ai.getKey('gemini')
function micErr(e) {
  const n = e && e.name
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'Appka nemá povolenie na mikrofón (Nastavenia telefónu → Aplikácie → Tréningy → Povolenia → Mikrofón).'
  if (n === 'NotFoundError') return 'V telefóne sa nenašiel mikrofón.'
  if (n === 'NotReadableError') return 'Mikrofón práve používa iná appka.'
  return 'Nahrávanie zlyhalo (' + ((e && (e.message || e.name)) || 'chyba') + ').'
}
async function startGeminiVoice(btn) {
  const { canRecord, startRecording } = await import('./recorder.js')
  if (!canRecord()) return msg($('#dErr'), 'Nahrávanie tu nie je dostupné.' + KB_HINT)
  if (!ai.getMe()) return openS('Najprv vyber, kto si – aby appka vedela, kto je „ja“.', true)
  if (!navigator.onLine) return msg($('#dErr'), 'Na spracovanie hlasu treba internet.')
  try { rec = await startRecording() } catch (e) { rec = null; return msg($('#dErr'), micErr(e)) }
  btn.classList.add('rec')
  const tick = () => { if (!rec) return; const s = Math.floor(rec.seconds()); btn.innerHTML = `${IC.stop}Hotovo · ${s} s<i class="lvl${rec.level() > 0.02 ? ' on' : ''}" aria-hidden="true"></i>`; if (s >= 90) finishGeminiVoice(btn) }
  tick(); recTimer = setInterval(tick, 300)
}
async function finishGeminiVoice(btn) {
  clearInterval(recTimer); const r = rec; rec = null
  btn.classList.remove('rec'); btn.innerHTML = IC.mic + 'Hovoriť'
  if (!r) return
  if (r.seconds() < 1) { await r.cancel(); return msg($('#dErr'), 'Nahrávka je prikrátka – ťukni, povedz celý opis a potom ťukni na Hotovo.') }
  const audio = await r.stop()
  btn.disabled = true
  await busy($('#dGo'), async () => {
    const stop = ticking($('#dGo'), 'Spracúvam hlas…')
    try {
      const res = await (await import('./gemini.js')).parseEntry($('#dText').value.trim(), dCtx(), audio)
      if (res.transcript) { const cur = $('#dText').value.trim(); $('#dText').value = cur ? `${cur}\n${res.transcript}` : res.transcript }
      dShow(res, res.question)
    } catch (err) { msg($('#dErr'), err.message || 'Spracovanie hlasu zlyhalo.') }
    finally { stop(); $('#dGo').textContent = 'Spracovať'; btn.disabled = false }
  })
}

// hlas: natívne (Android, Google rozpoznávanie) alebo Web Speech API v prehliadači
let SR = null
async function nativeSpeech() {
  if (!NATIVE) return null
  if (!SR) { try { SR = (await import('@capacitor-community/speech-recognition')).SpeechRecognition } catch (e) { return null } }
  return SR
}
function webSpeech() {
  const C = window.SpeechRecognition || window.webkitSpeechRecognition; if (!C) return null
  return new Promise((res, rej) => { const r = new C(); r.lang = 'sk-SK'; r.interimResults = false; r.onresult = e => res(e.results[0][0].transcript); r.onerror = e => rej(new Error(e.error === 'not-allowed' ? 'Bez povolenia mikrofónu to nepôjde.' : 'Rozpoznávanie reči zlyhalo.')); r.onend = () => res(''); r.start() })
}
// Rozpoznávanie bez vyskakovacieho okna (popup na niektorých telefónoch nikdy nevráti výsledok → zaseknuté „Počúvam…“).
// Poistka: po 25 s sa počúvanie vždy zruší. Druhé ťuknutie počas počúvania ho ukončí.
let micOn = false
const KB_HINT = ' Môžeš ťuknúť do poľa nižšie a použiť mikrofón na klávesnici.'
function speechErr(m) {
  m = String(m || '')
  if (/no match|no speech|didn't understand/i.test(m)) return 'Nič som nezachytil. Ťukni na Hovoriť a začni hovoriť hneď.'
  if (/network/i.test(m)) return 'Rozpoznávanie reči potrebuje internet.' + KB_HINT
  if (/permission/i.test(m)) return 'Appka nemá povolenie na mikrofón (Nastavenia telefónu → Aplikácie → Tréningy → Povolenia).'
  if (/busy/i.test(m)) return 'Rozpoznávanie je zaneprázdnené, skús o chvíľu.'
  if (m === 'TIMEOUT') return 'Rozpoznávanie neodpovedá.' + KB_HINT
  if (/not available|unavailable/i.test(m)) return 'Rozpoznávanie reči v telefóne nie je dostupné.' + KB_HINT
  return 'Rozpoznávanie reči zlyhalo (' + m + ').' + KB_HINT
}
$('#dMic').onclick = async () => {
  const btn = $('#dMic')
  if (rec) return finishGeminiVoice(btn)
  if (!micOn && useGeminiVoice()) { msg($('#dErr'), ''); return startGeminiVoice(btn) }
  const sr = await nativeSpeech()
  if (micOn) { if (sr) { try { await sr.stop() } catch (e) { } } return }
  msg($('#dErr'), '')
  const addText = t => { if (!t) return; const cur = $('#dText').value.trim(); $('#dText').value = cur ? cur + ' ' + t : t }
  let timer
  try {
    if (sr) {
      const { available } = await sr.available()
      if (!available) throw new Error('not available')
      let p = await sr.checkPermissions(); if (p.speechRecognition !== 'granted') p = await sr.requestPermissions()
      if (p.speechRecognition !== 'granted') throw new Error('permission')
      micOn = true; btn.classList.add('rec'); btn.innerHTML = IC.stop + 'Počúvam… hovor'
      const timeout = new Promise((_, rej) => { timer = setTimeout(() => { sr.stop().catch(() => { }); rej(new Error('TIMEOUT')) }, 25000) })
      const r = await Promise.race([sr.start({ language: 'sk-SK', maxResults: 1, partialResults: false, popup: false }), timeout])
      const t = (r && r.matches || [])[0]
      if (t) addText(t); else throw new Error('no match')
    } else {
      const p = webSpeech()
      if (!p) throw new Error('not available')
      micOn = true; btn.classList.add('rec'); btn.innerHTML = IC.stop + 'Počúvam… hovor'
      addText(await p)
    }
  } catch (err) { msg($('#dErr'), speechErr(err && (err.message || err))) }
  finally { clearTimeout(timer); micOn = false; btn.classList.remove('rec'); btn.innerHTML = IC.mic + 'Hovoriť' }
}
let sMe = '', sThenDict = false, sProv = 'claude'
const PROV_INFO = {
  claude: { label: 'Claude API kľúč', ph: 'sk-ant-…', note: 'Vlastný kľúč z console.anthropic.com → API Keys (platený, jeden diktát rádovo zlomky centu). Uloží sa len v tomto telefóne.' },
  gemini: { label: 'Gemini API kľúč', ph: 'AIza…', note: 'Bezplatný kľúč z aistudio.google.com → Get API key → Create API key. Uloží sa len v tomto telefóne. Na bezplatnej úrovni môže Google texty použiť na zlepšovanie modelov.' },
}
function sChips() {
  $('#sMe').innerHTML = names().map(n => `<button type="button" class="chip${sMe === n ? ' on' : ''}" data-me="${esc(n)}"><i style="background:${pcol(n)}"></i>${esc(n)}</button>`).join('')
  $('#sProv').innerHTML = Object.entries(ai.PROVIDERS).map(([k, l]) => `<button type="button" class="chip${sProv === k ? ' on' : ''}" data-prov="${k}">${esc(l)}${ai.getKey(k) ? ' ✓' : ''}</button>`).join('')
}
function sKeyHint() {
  const k = ai.getKey(sProv), info = PROV_INFO[sProv]
  $('#sKeyL').textContent = info.label; $('#sKeyN').textContent = info.note
  $('#sKey').value = ''; $('#sKey').placeholder = k ? `uložený (…${k.slice(-4)}) – nechaj prázdne` : info.ph
}
function openS(msg, thenDict) {
  sMe = ai.getMe(); sProv = ai.getProvider(); sThenDict = !!thenDict; sKeyHint(); msg ? msg_(msg) : msg_(''); sChips(); close(); open('#ovS')
  appInfo().then(i => { $('#sVer').textContent = i ? `Nainštalovaná verzia ${i.version} (build ${i.build}). Appka sama hľadá nové verzie pri spustení.` : 'Webová verzia – aktualizuje sa sama.' })
}
const msg_ = t => msg($('#sErr'), t)
$('#fS').onclick = e => {
  const b = e.target.closest('[data-me],[data-prov]'); if (!b) return
  if (b.dataset.me) sMe = b.dataset.me; else { sProv = b.dataset.prov; sKeyHint() }
  sChips()
}
$('#sDel').onclick = () => { ai.setKey('', sProv); sKeyHint(); sChips(); msg_(`${PROV_INFO[sProv].label} je zmazaný z tohto telefónu.`) }
$('#fS').onsubmit = e => {
  e.preventDefault()
  const k = $('#sKey').value.trim()
  if (k && (k.length < 20 || /^sb_|^eyJ/.test(k))) return msg_(`Toto nevyzerá ako ${PROV_INFO[sProv].label} (začína sa ${PROV_INFO[sProv].ph}).`)
  if (k && sProv === 'claude' && /^AIza/.test(k)) return msg_('Toto je Gemini kľúč – hore vyber „Gemini (zadarmo)“.')
  if (k && sProv === 'gemini' && /^sk-ant-/.test(k)) return msg_('Toto je Claude kľúč – hore vyber „Claude“.')
  if (!sMe) return msg_('Vyber, kto si.')
  if (k) ai.setKey(k, sProv)
  ai.setProvider(sProv); ai.setMe(sMe); close()
  if (sThenDict && ai.getKey()) openD()
}
/* ---------- aktualizácie: najnovší GitHub Release (verejný repozitár) s APK v prílohe ---------- */
let updUrl = ''
const UPD_LS = 'td-upd-check'
const RELEASES_API = 'https://api.github.com/repos/Martoss/Gym_APP/releases/latest'
// "v1.10.0" vs "1.9" → porovnanie po číslach
const verCmp = (a, b) => { const x = String(a).replace(/^v/, '').split('.').map(Number), y = String(b).replace(/^v/, '').split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d } return 0 }
async function appInfo() { if (!NATIVE) return null; try { const { App } = await import('@capacitor/app'); return await App.getInfo() } catch (e) { return null } }
async function checkUpdate(manual) {
  const el = $('#sErr'), info = await appInfo()
  if (!info) { if (manual) msg(el, 'Aktualizácie fungujú len v Android appke.'); return }
  if (manual) msg(el, 'Overujem…', true)
  try {
    const r = await fetch(RELEASES_API, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } })
    if (!r.ok) { if (manual) msg(el, r.status === 404 ? 'Aktualizácie zatiaľ nie sú dostupné (repozitár nie je verejný).' : r.status === 403 ? 'GitHub dočasne obmedzil kontrolu, skús neskôr.' : `Nepodarilo sa overiť aktualizácie (${r.status}).`); return }
    const j = await r.json()
    try { localStorage.setItem(UPD_LS, String(Date.now())) } catch (e) { }
    const apk = (j.assets || []).find(a => /\.apk$/i.test(a.name))
    const latest = String(j.tag_name || '').replace(/^v/, '')
    if (apk && latest && verCmp(latest, info.version) > 0) {
      updUrl = apk.browser_download_url
      const first = String(j.body || '').split('\n').map(s => s.replace(/^[#*\-\s]+/, '').replace(/\*\*/g, '')).find(s => s.trim() && !/^Čo je nové$/i.test(s.trim())) || ''
      $('#updT').innerHTML = `<b>Nová verzia ${esc(latest)}</b> (máš ${esc(info.version)})<small>${first ? esc(first.slice(0, 140)) + ' · ' : ''}Stiahne sa súbor – otvor ho a daj Inštalovať.</small>`
      $('#upd').hidden = false
      if (manual) { msg(el, `Je dostupná verzia ${latest} – lišta je hore na obrazovke.`, true); close() }
    } else { $('#upd').hidden = true; if (manual) msg(el, `Máš najnovšiu verziu (${info.version}).`, true) }
  } catch (e) { if (manual) msg(el, 'Nepodarilo sa overiť aktualizácie. Skontroluj internet.') }
}
function autoUpdateCheck() {
  let last = 0; try { last = Number(localStorage.getItem(UPD_LS)) || 0 } catch (e) { }
  if (NATIVE && navigator.onLine && Date.now() - last > 6 * 3600e3) checkUpdate(false)
}
$('#updGo').onclick = () => { if (updUrl) location.href = updUrl }   // externá adresa → Capacitor ju otvorí v prehliadači, ten APK stiahne
$('#sUpd').onclick = () => checkUpdate(true)
document.addEventListener('visibilitychange', () => { if (!document.hidden && ready) autoUpdateCheck() })

$('#sPrompt').onclick = () => { if (sMe) ai.setMe(sMe); copyPrompt($('#sErr')) }
$('#openS').onclick = () => openS()
$('#cD').onclick = () => { close(); openD() }
$('#addD').onclick = () => openD()

$('#bAdd').onclick = () => open('#ovC')
$('#cW').onclick = () => { close(); openW(null, st.tab === 'kalendar' ? st.sel : null) }
$('#cM').onclick = () => { close(); openM(null, st.tab === 'kalendar' ? st.sel : null) }
$('#addW').onclick = () => openW(null, st.tab === 'kalendar' ? st.sel : null)
$('#addM').onclick = () => openM(null, st.tab === 'kalendar' ? st.sel : null)
document.body.addEventListener('click', async e => {
  const b = e.target.closest('[data-ew],[data-em],[data-dw],[data-dm],[data-nw],[data-nm]'); if (!b) return; const d = b.dataset
  if (d.ew) openW(W.find(w => w.id === d.ew)); else if (d.em) openM(M.find(m => m.id === d.em))
  else if (d.nw) openW(null, d.nw); else if (d.nm) openM(null, d.nm)
  else removeEntry(d.dw ? 'w' : 'm', d.dw || d.dm)
})

/* mazanie s potvrdením a možnosťou vrátiť späť */
let toastT = null
function toast(html, ms = 6000) {
  const t = $('#toast'); t.innerHTML = html; t.hidden = false
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true }, ms)
}
async function removeEntry(kind, id) {
  const isW = kind === 'w', rec = isW ? W.find(w => w.id === id) : M.find(m => m.id === id)
  if (!rec) return
  const what = isW ? `tréning ${rec.type} (${nice(rec.date)}, ${(rec.who || []).join(' a ')})` : `meranie ${rec.who} (${nice(rec.date)})`
  if (!confirm(`Naozaj zmazať ${what}?`)) return
  if (!navigator.onLine) return toast(esc(offlineMsg))
  try {
    if (isW) await db.deleteWorkout(id); else await db.deleteMeasure(id)
    close(); await reload(isW ? 'workouts' : 'measures')
    toast(`${isW ? 'Tréning' : 'Meranie'} je zmazaný. <button type="button" id="undoDel">Vrátiť späť</button>`)
    $('#undoDel').onclick = async () => {
      $('#toast').hidden = true
      try { if (isW) await db.saveWorkout(rec); else await db.saveMeasure(rec); await reload(isW ? 'workouts' : 'measures'); toast('Vrátené späť.', 2500) }
      catch (err) { toast('Nepodarilo sa vrátiť: ' + esc(errText(err))) }
    }
  } catch (err) { toast('Nepodarilo sa zmazať: ' + esc(errText(err))) }
}
$('#wDel').onclick = () => { if (editW) removeEntry('w', editW) }
$('#mDel').onclick = () => { if (editM) removeEntry('m', editM) }

/* routing + render */
function render() {
  if (!ready) return
  renderFilters()
  document.querySelectorAll('.tabs a,.bnav a').forEach(a => a.classList.toggle('on', a.dataset.t === st.tab));
  ['prehlad', 'kalendar', 'miery', 'plan'].forEach(t => $('#v-' + t).hidden = t !== st.tab)
  $('#bAdd').hidden = $('#addW').hidden = $('#addM').hidden = $('#addD').hidden = !canWrite
  if (st.tab === 'prehlad') overview(); else if (st.tab === 'kalendar') calendar(); else if (st.tab === 'plan') plan(); else measures()
}
const route = () => { const h = location.hash.slice(1); st.tab = ['prehlad', 'kalendar', 'miery', 'plan'].includes(h) ? h : 'prehlad'; render() }
window.addEventListener('hashchange', route)

/* ---------- dáta ---------- */
const setStatus = t => { $('#status').textContent = t }
async function reload(which) {
  try {
    const all = !which
    const jobs = []
    if (all || which === 'people') jobs.push(db.listPeople().then(p => { if (p.length) { PEOPLE = p.map(x => x.name); PCOL = Object.fromEntries(p.map(x => [x.name, x.color])) } }))
    if (all || which === 'workouts') jobs.push(db.listWorkouts().then(v => { W = v; unifyNames() }))
    if (all || which === 'measures') jobs.push(db.listMeasures().then(v => M = v))
    if (all || which === 'plans') jobs.push(db.getPlan().then(v => {
      PLAN = v
      // starší plán (12–15 opakovaní) → nový plán v2 pre všetkých; uloží ho prvý telefón s novou verziou
      if (!v || (v.version || 1) < PLAN_CUR.version) { PLAN = PLAN_CUR; db.savePlan(PLAN_CUR).catch(() => { }) }
    }))
    await Promise.all(jobs)
    setStatus(navigator.onLine ? '' : offlineMsg)
  } catch (err) {
    setStatus(navigator.onLine ? 'Dáta sa nepodarilo načítať (' + errText(err) + '). Skúšam znova…' : offlineMsg)
    clearTimeout(reload.t); reload.t = setTimeout(() => reload(), 8000)
  }
  render()
}
// Staré názvy cvikov v DB prepíše na platné (raz za reláciu pre každý záznam); v pamäti hneď
const aliasDone = new Set()
function unifyNames() {
  const todo = W.filter(w => (w.exercises || []).some(e => EX_ALIAS[String(e.n || '').trim()]))
  todo.forEach(w => { w.exercises = fixExNames(w.exercises) })
  if (!navigator.onLine) return
  todo.filter(w => !aliasDone.has(w.id)).forEach(w => { aliasDone.add(w.id); db.saveWorkout(w, w.id).catch(() => aliasDone.delete(w.id)) })
}
const pending = {}
function onLive(table, status) {
  if (table === '_status') { if (status === 'SUBSCRIBED') reload(); return }
  clearTimeout(pending[table]); pending[table] = setTimeout(() => reload(table), 250)
}
window.addEventListener('online', () => { setStatus(''); if (ready) reload() })
window.addEventListener('offline', () => setStatus(offlineMsg))
document.addEventListener('visibilitychange', () => { if (!document.hidden && ready) reload() })

/* ---------- prihlásenie ---------- */
const CFG_KEY = 'td-cfg'
function getCfg() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL, envKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(CFG_KEY) || '{}') } catch (e) { }
  const url = envUrl || saved.url, key = envKey || saved.key
  return url && key ? { url, key } : null
}
function screen(name) {
  const inApp = name === 'app'
  $('#app').hidden = !inApp; $('#auth').hidden = inApp
  document.body.classList.toggle('in', inApp)
  $('#fCfg').hidden = name !== 'cfg'; $('#fA').hidden = name !== 'login'; $('#noAccess').hidden = name !== 'noaccess'
  $('#aSub').textContent = name === 'cfg' ? 'Ešte treba pripojiť databázu Supabase.' : name === 'noaccess' ? 'Prihlásenie prebehlo, ale…' : 'Prihlás sa e-mailom, ktorý je v zozname partie.'
}
let signUpMode = false
function setMode(up) {
  signUpMode = up
  $('#aGo').textContent = up ? 'Vytvoriť účet' : 'Prihlásiť sa'
  $('#aMode').textContent = up ? 'Už mám účet – prihlásiť' : 'Nemám účet – vytvoriť'
  $('#aPass').autocomplete = up ? 'new-password' : 'current-password'
  $('#aErr').textContent = ''
}
$('#aMode').onclick = () => setMode(!signUpMode)
const authMsg = err => {
  const m = (err && err.message) || ''
  if (/invalid login/i.test(m)) return 'Nesprávny e-mail alebo heslo.'
  if (/not confirmed/i.test(m)) return 'E-mail ešte nie je potvrdený – pozri si schránku a klikni na odkaz.'
  if (/already registered|already exists/i.test(m)) return 'Tento e-mail už má účet, prihlás sa.'
  if (/password/i.test(m) && /least|short|weak/i.test(m)) return 'Heslo je príliš krátke alebo slabé (aspoň 6 znakov).'
  if (/fetch|network/i.test(m)) return 'Nedá sa spojiť so serverom. Skontroluj internet.'
  return 'Nepodarilo sa: ' + (m || 'neznáma chyba')
}
$('#fA').onsubmit = async e => {
  e.preventDefault()
  const email = $('#aEmail').value.trim(), pass = $('#aPass').value
  $('#aErr').textContent = ''
  await busy($('#aGo'), async () => {
    try {
      if (signUpMode) {
        const s = await db.signUp(email, pass)
        if (!s) { setMode(false); $('#aErr').textContent = 'Účet je vytvorený. Potvrď ho cez odkaz v e-maile a potom sa prihlás.' }
      } else await db.signIn(email, pass)
    } catch (err) { $('#aErr').textContent = authMsg(err) }
  })
}
$('#fCfg').onsubmit = e => {
  e.preventDefault()
  const url = $('#cUrl').value.trim().replace(/\/(rest\/v1\/?)?$/, ''), key = $('#cKey').value.trim()
  if (/^sb_secret_/.test(key) || /service_role/.test(key)) return $('#cErr').textContent = 'Toto je tajný kľúč – sem patrí publishable (sb_publishable_…).'
  try { localStorage.setItem(CFG_KEY, JSON.stringify({ url, key })) } catch (err) { }
  location.reload()
}
const doLogout = async () => { try { await db.signOut() } catch (e) { } }
$('#logout').onclick = doLogout
$('#naOut').onclick = doLogout
$('#naRetry').onclick = () => enter()

let entering = false
async function enter() {
  if (entering) return; entering = true
  try {
    let member
    try { member = await db.isMember() } catch (err) {
      screen('app'); ready = true; route(); setStatus(navigator.onLine ? 'Nedá sa overiť prístup (' + errText(err) + ').' : offlineMsg); return
    }
    if (!member) {
      const s = await db.getSession()
      $('#naMsg').textContent = `Účet ${s?.user?.email || ''} zatiaľ nemá prístup k denníku.`
      screen('noaccess'); return
    }
    screen('app'); ready = true; route()
    setStatus('Načítavam…')
    await reload()
    db.subscribe(onLive)
    liveRestore()
    try { localStorage.removeItem(UPD_LS) } catch (e) { }   // pri každom prihlásení/spustení over hneď
    autoUpdateCheck()
  } finally { entering = false }
}
function leave() {
  db.unsubscribe(); ready = false; W = []; M = []; PLAN = null; close()
  $('#aPass').value = ''; setMode(false); screen('login')
}

async function boot() {
  const cfg = getCfg()
  if (!cfg) {
    $('#cUrl').value = import.meta.env.VITE_SUPABASE_URL || ''
    screen('cfg'); return
  }
  db.initDb(cfg.url, cfg.key, { native: NATIVE })
  let session = null
  try { session = await db.getSession() } catch (e) { }
  db.onAuth((ev, s) => {
    if (ev === 'SIGNED_OUT') leave()
    else if (ev === 'SIGNED_IN' && !ready) setTimeout(enter, 0)
  })
  if (session) enter(); else screen('login')
}

/* ---------- Android / PWA ---------- */
async function nativeSetup() {
  try {
    // horná lišta je vždy na modrom pozadí → svetlé ikony; spodná sa riadi témou systému
    await SystemBars.setStyle({ style: SystemBarsStyle.Dark, bar: SystemBarType.StatusBar })
    await SystemBars.setStyle({ style: SystemBarsStyle.Default, bar: SystemBarType.NavigationBar })
  } catch (e) { }
  try {
    const { App } = await import('@capacitor/app')
    App.addListener('backButton', () => {
      if (anyOpen()) close()
      else if (ready && st.tab !== 'prehlad') location.hash = '#prehlad'
      else App.exitApp()
    })
  } catch (e) { }
}
if (NATIVE) nativeSetup()
else if ('serviceWorker' in navigator && import.meta.env.PROD) {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true })).catch(() => { })
}

boot()
