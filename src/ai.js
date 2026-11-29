// Prevod voľného opisu (diktát) na záznamy tréningov a mier cez Claude.
// Každý používateľ má vlastný API kľúč uložený len v telefóne (localStorage).
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { getKey } from './aiconf.js'

export const MODEL = 'claude-opus-5-5'

const SYSTEM = `Si pomocník appky Tréningový denník pre partiu kamarátov, ktorí spolu chodia do posilňovne (Solospace Gym, Brno).
Z voľného opisu po slovensky (často prepis hlasovej správy, môže mať preklepy a hovorové výrazy) vyrob záznamy tréningov a telesných mier.

Pravidlá:
- Ľudia: používaj len mená zo zoznamu "Ľudia". "ja / som / mne / mňa" = osoba "Ja" z kontextu. Prezývky a skomoleniny priraď k najbližšiemu menu (napr. Adrián, Adriánik, Adik → Adriánek; Paťo → Patrik; Martin → Martínek).
  "my / sme / spolu" bez mien = osoba "Ja" a ľudia spomenutí v texte; ak nie je jasné, kto ešte bol, daj tam len "Ja" a otázku do "question".
- Dátum YYYY-MM-DD: predvolene dnes; "včera", "predvčerom", "v pondelok" = posledný taký deň v minulosti (vrátane dneška, ak je dnes ten deň a hovorí o dnešku).
- Typ: Silový (činky, stroje, kladky, klietka), Kardio (len airbike), Beh, HIIT / Kruhový (kruhový tréning, intervaly, deň C z plánu), Mobilita / Strečing, Šport, Iné.
- Trvanie v minútach: "hodinu" = 60, "hodinu a pol" = 90. Ak nezaznelo, použi minúty dňa z plánu, inak 60.
- Intenzita: Stredná; "dalo zabrať, ťažké, na doraz, zničený" → Ťažká; "ľahko, regenerácia, pohodička" → Ľahká.
- Cviky: "n" = PRESNE existujúci názov zo zoznamu "Cviky z histórie", ak ide o ten istý cvik (napr. "bench" → "Bench press"), lebo inak sa rozbijú grafy progresu.
  Ak nie je v histórii, použi názov z plánu, inak krátky spisovný slovenský názov. "s" = počet sérií, "r" = opakovania, "kg" = váha ako text s desatinnou bodkou (napr. "62.5").
  Neznáme alebo vlastná váha → "". Rôzne váhy v sériách → "kg" = najťažšia séria, detail daj do "note".
- "Robili sme deň A/B/C" → cviky, série a opakovania z plánu toho dňa, typ a minúty z plánu; váhy len ak zazneli.
- Rôzne váhy pre rôznych ľudí na tom istom cviku → urob samostatný tréning pre každého človeka (rovnaký dátum, typ, trvanie), aby sedel jeho progres. Platbu daj len k jednému z nich.
- Platba: "platil som 8 eur" → paidBy = osoba "Ja", paid = 8. Bez platby paidBy = "" a paid = null. Sumu v Kč prepočítaj na € (25 Kč = 1 €) a pôvodnú sumu napíš do "note".
- "note": krátko po slovensky to, čo sa nezmestilo do polí (pocity, čo nabudúce). Inak "".
- Miery: "vážil som 80,5" → measures s weight 80.5. Pás, boky, hrudník, biceps, stehno v cm; tuk v %. Nezadané hodnoty = null.
- Ak text neobsahuje žiadny tréning ani mieru, vráť prázdne polia a do "question" napíš, čo chýba.
- "question": krátka otázka po slovensky, len ak je niečo dôležité naozaj nejasné (napr. kto cvičil). Inak "".
- Nevymýšľaj cviky ani váhy, ktoré nezazneli (okrem dňa z plánu).`

const Ex = z.object({ n: z.string(), s: z.string(), r: z.string(), kg: z.string() })

export function buildSchema(types, intensities) {
  const Workout = z.object({
    date: z.string(), who: z.array(z.string()), type: z.enum(types), minutes: z.number().int(),
    intensity: z.enum(intensities), exercises: z.array(Ex), paidBy: z.string(), paid: z.number().nullable(), note: z.string(),
  })
  const num = z.number().nullable()
  const Measure = z.object({
    date: z.string(), who: z.string(), weight: num, waist: num, hips: num, chest: num, biceps: num, thigh: num, fat: num, note: z.string(),
  })
  return z.object({ workouts: z.array(Workout), measures: z.array(Measure), question: z.string() })
}

const DAYS = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota']

/** ctx: { today, me, people[], exercises[{n,kg,date}], plan, recent[] } */
function contextText(ctx) {
  const d = new Date()
  const lines = [
    `Dnes: ${ctx.today} (${DAYS[d.getDay()]})`,
    `Ja: ${ctx.me}`,
    `Ľudia: ${ctx.people.join(', ')}`,
    `Cviky z histórie (názov | posledná váha): ${ctx.exercises.length ? '\n' + ctx.exercises.map(e => `- ${e.n}${e.kg ? ` | ${e.kg} kg (${e.date})` : ''}`).join('\n') : 'zatiaľ žiadne'}`,
  ]
  if (ctx.plan && Array.isArray(ctx.plan.days)) {
    lines.push('Plán:\n' + ctx.plan.days.map(day => `* ${day.name} (typ ${day.type}, ${day.minutes} min): ` + (day.ex || []).map(e => `${e.n} ${e.s}×${e.r}`).join('; ')).join('\n'))
  }
  if (ctx.recent.length) {
    lines.push('Posledné tréningy:\n' + ctx.recent.map(w => `- ${w.date} ${w.who.join(', ')}: ${w.type}, ${w.minutes} min; ` + (w.exercises || []).filter(e => e.n).map(e => `${e.n} ${e.s || '?'}×${e.r || '?'}${e.kg ? ' ' + e.kg + ' kg' : ''}`).join('; ')).join('\n'))
  }
  return lines.join('\n\n')
}

export class AiError extends Error { }

export async function parseEntry(text, ctx, schema) {
  const apiKey = getKey()
  if (!apiKey) throw new AiError('Najprv si v Nastaveniach zadaj svoj Claude API kľúč.')
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 2 })
  let res
  try {
    res = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: betaZodOutputFormat(schema) },
      system: SYSTEM,
      messages: [{ role: 'user', content: `${contextText(ctx)}\n\n---\nOpis od používateľa:\n${text}` }],
    })
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) throw new AiError('API kľúč je neplatný. Skontroluj ho v Nastaveniach.')
    if (err instanceof Anthropic.PermissionDeniedError) throw new AiError('Tento API kľúč nemá prístup k modelu.')
    if (err instanceof Anthropic.RateLimitError) throw new AiError('Priveľa požiadaviek alebo došiel kredit na API účte. Skús o chvíľu.')
    if (err instanceof Anthropic.BadRequestError) throw new AiError('Claude požiadavku odmietol: ' + (err.message || 'chybná požiadavka'))
    if (err instanceof Anthropic.APIConnectionError) throw new AiError('Nedá sa spojiť s Claude. Skontroluj internet.')
    if (err instanceof Anthropic.APIError) throw new AiError(`Chyba Claude API (${err.status}). Skús znova.`)
    throw new AiError('Spracovanie zlyhalo: ' + (err?.message || err))
  }
  if (res.stop_reason === 'refusal') throw new AiError('Claude tento text odmietol spracovať.')
  if (res.stop_reason === 'max_tokens') throw new AiError('Odpoveď bola príliš dlhá. Skús kratší opis.')
  if (!res.parsed_output) throw new AiError('Claude nevrátil čitateľný výsledok. Skús znova.')
  return res.parsed_output
}
