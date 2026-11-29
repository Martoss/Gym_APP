// Diktovanie cez Google Gemini API (bezplatný kľúč z aistudio.google.com → Get API key).
// REST generateContent + JSON výstup podľa schémy. Výsledok sa ešte normalizuje v main.js (normalizeEntries).
import { getKey } from './aiconf.js'
import { SYSTEM, contextText } from './prompt.js'

// Alias, ktorý Google prepína na najnovší Flash model (s 2-týždňovým ohlásením) – APK tak nezastará.
export const MODEL = 'gemini-flash-latest'
const URL = m => `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`

const S = t => ({ type: t })
const SCHEMA = {
  type: 'OBJECT',
  properties: {
    workouts: {
      type: 'ARRAY', items: {
        type: 'OBJECT',
        properties: {
          date: S('STRING'), who: { type: 'ARRAY', items: S('STRING') }, type: S('STRING'), minutes: S('INTEGER'), intensity: S('STRING'),
          exercises: { type: 'ARRAY', items: { type: 'OBJECT', properties: { n: S('STRING'), s: S('STRING'), r: S('STRING'), kg: S('STRING') }, required: ['n', 's', 'r', 'kg'] } },
          paidBy: S('STRING'), paid: S('NUMBER'), note: S('STRING'),
        },
        required: ['date', 'who', 'type', 'minutes', 'intensity', 'exercises'],
      },
    },
    measures: {
      type: 'ARRAY', items: {
        type: 'OBJECT',
        properties: { date: S('STRING'), who: S('STRING'), weight: S('NUMBER'), waist: S('NUMBER'), hips: S('NUMBER'), chest: S('NUMBER'), biceps: S('NUMBER'), thigh: S('NUMBER'), fat: S('NUMBER'), note: S('STRING') },
        required: ['date', 'who'],
      },
    },
    question: S('STRING'),
  },
  required: ['workouts', 'measures', 'question'],
}

export class GeminiError extends Error { }

export async function parseEntry(text, ctx) {
  const key = getKey('gemini')
  if (!key) throw new GeminiError('Najprv si v Nastaveniach zadaj svoj Gemini API kľúč.')
  const body = {
    system_instruction: { parts: [{ text: SYSTEM + '\n- Nezadané miery a platbu vynechaj (nepíš 0).' }] },
    contents: [{ role: 'user', parts: [{ text: `${contextText(ctx)}\n\n---\nOpis od používateľa:\n${text}` }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, maxOutputTokens: 8192 },
  }
  let res, data
  try {
    res = await fetch(`${URL(MODEL)}?key=${encodeURIComponent(key)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    data = await res.json().catch(() => ({}))
  } catch (err) { throw new GeminiError('Nedá sa spojiť s Gemini. Skontroluj internet.') }

  if (!res.ok) {
    const e = data.error || {}, reason = (e.details || []).map(d => d.reason).find(Boolean) || e.status || ''
    if (reason === 'API_KEY_INVALID' || /api key not valid/i.test(e.message || '')) throw new GeminiError('Gemini API kľúč je neplatný. Skontroluj ho v Nastaveniach.')
    if (res.status === 429) throw new GeminiError('Bezplatný limit Gemini je na chvíľu vyčerpaný. Skús o minútu.')
    if (res.status === 403) throw new GeminiError('Tento kľúč nemá prístup ku Gemini API.')
    throw new GeminiError(`Chyba Gemini (${res.status}): ${e.message || 'skús znova'}`)
  }
  if (data.promptFeedback?.blockReason) throw new GeminiError('Gemini tento text odmietol spracovať.')
  const cand = (data.candidates || [])[0]
  if (!cand) throw new GeminiError('Gemini nevrátil odpoveď. Skús znova.')
  if (cand.finishReason === 'MAX_TOKENS') throw new GeminiError('Odpoveď bola príliš dlhá. Skús kratší opis.')
  if (cand.finishReason && !['STOP', 'FINISH_REASON_UNSPECIFIED'].includes(cand.finishReason)) throw new GeminiError('Gemini tento text odmietol spracovať (' + cand.finishReason + ').')
  const out = (cand.content?.parts || []).filter(p => !p.thought && typeof p.text === 'string').map(p => p.text).join('')
  try {
    const s = out.indexOf('{'), e = out.lastIndexOf('}')
    const o = JSON.parse(out.slice(s, e + 1))
    return { workouts: o.workouts || [], measures: o.measures || [], question: o.question || '' }
  } catch (err) { throw new GeminiError('Gemini nevrátil čitateľný výsledok. Skús znova.') }
}
