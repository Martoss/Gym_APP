// Prevod voľného opisu (diktát) na záznamy tréningov a mier cez Claude.
// Každý používateľ má vlastný API kľúč uložený len v telefóne (localStorage).
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { getKey } from './aiconf.js'
import { RULES, contextText } from './prompt.js'

export const MODEL = 'claude-opus-5-5'

const SYSTEM = `Si pomocník appky Tréningový denník pre partiu kamarátov, ktorí spolu chodia do posilňovne (Solospace Gym, Brno).
Z voľného opisu po slovensky (často prepis hlasovej správy, môže mať preklepy a hovorové výrazy) vyrob záznamy tréningov a telesných mier.

${RULES}
- Dátum YYYY-MM-DD: predvolene dnes; "včera", "predvčerom", "v pondelok" = posledný taký deň v minulosti.
- Ak text neobsahuje žiadny tréning ani mieru, vráť prázdne polia a do "question" napíš, čo chýba.
- "question": krátka otázka po slovensky, len ak je niečo dôležité naozaj nejasné (napr. kto cvičil). Inak "".`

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
