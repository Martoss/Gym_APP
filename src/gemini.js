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
    missing: { type: 'ARRAY', items: S('STRING') },
    transcript: S('STRING'),
  },
  required: ['workouts', 'measures', 'question', 'missing'],
}

export class GeminiError extends Error { }

/** text = písaný opis (môže byť prázdny pri nahrávke); audio = { b64 } WAV nahrávka (voliteľné) */
export async function parseEntry(text, ctx, audio) {
  const key = getKey('gemini')
  if (!key) throw new GeminiError('Najprv si v Nastaveniach zadaj svoj Gemini API kľúč.')
  const parts = audio
    ? [{ text: `${contextText(ctx)}\n\n---\nOpis od používateľa je v priloženej hlasovej nahrávke (po slovensky).${text ? `\nPísané doplnenie: ${text}` : ''}\n"transcript" = doslovný prepis nahrávky.` },
       { inline_data: { mime_type: 'audio/wav', data: audio.b64 } }]
    : [{ text: `${contextText(ctx)}\n\n---\nOpis od používateľa:\n${text}` }]
  const body = {
    system_instruction: { parts: [{ text: SYSTEM + '\n- Nezadané miery a platbu vynechaj (nepíš 0).\n- "transcript": pri hlasovej nahrávke jej doslovný prepis, inak "".' }] },
    contents: [{ role: 'user', parts }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, maxOutputTokens: 8192 },
  }
  // Rýchlosť: prepis tréningu nepotrebuje "premýšľanie". Ak model úroveň neprijme, skúsi sa LOW, potom bez nastavenia.
  const call = async level => {
    const b = level ? { ...body, generationConfig: { ...body.generationConfig, thinkingConfig: { thinkingLevel: level } } } : body
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 60000)
    try {
      const r = await fetch(`${URL(MODEL)}?key=${encodeURIComponent(key)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), signal: ac.signal })
      return [r, await r.json().catch(() => ({}))]
    } finally { clearTimeout(t) }
  }
  let res, data
  try {
    for (const level of ['MINIMAL', 'LOW', null]) {
      [res, data] = await call(level)
      const m = (data.error && data.error.message) || ''
      if (!(res.status === 400 && level && /think/i.test(m))) break   // iná chyba alebo úspech → koniec
    }
  } catch (err) {
    if (err && err.name === 'AbortError') throw new GeminiError('Gemini neodpovedal do 60 s. Skús znova (alebo kratší opis).')
    throw new GeminiError('Nedá sa spojiť s Gemini. Skontroluj internet.')
  }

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
    return { workouts: o.workouts || [], measures: o.measures || [], question: o.question || '', missing: o.missing || [], transcript: o.transcript || '' }
  } catch (err) { throw new GeminiError('Gemini nevrátil čitateľný výsledok. Skús znova.') }
}
