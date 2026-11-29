// Spoločné pravidlá prekladu opisu tréningu → záznamy. Používa ich diktovanie cez API (ai.js)
// aj "návod pre Claude" na kopírovanie do bežného chatu. Bez závislostí (nenačítava SDK).

export const RULES = `Pravidlá:
- Ľudia: používaj len mená zo zoznamu "Ľudia". "ja / som / mne / mňa" = osoba "Ja". Prezývky a skomoleniny priraď k najbližšiemu menu (napr. Adrián, Adriánik, Adik → Adriánek; Paťo → Patrik; Martin → Martínek).
  "my / sme / spolu" bez mien = osoba "Ja" a ľudia spomenutí v texte; ak nie je jasné, kto ešte bol, daj tam len "Ja" a spýtaj sa.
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
- Miery: "vážil som 80,5" → measures s weight 80.5. Pás (waist), boky (hips), hrudník (chest), biceps, stehno (thigh) v cm; tuk (fat) v %. Nezadané hodnoty = null.
- Nevymýšľaj cviky ani váhy, ktoré nezazneli (okrem dňa z plánu).`

export const MISSING_RULE = `- "missing": zoznam krátkych slovenských poznámok, čo v opise chýbalo alebo čo si doplnil predpokladom, aby to používateľ mohol doplniť – napr. "váha pri Bench press", "série a opakovania pri Leg press", "trvanie (dal som 60 min)", "kto platil". Najviac 5 položiek, najdôležitejšie prvé. Ak nič nechýba, [].`

/** Systémové pokyny pre diktovanie cez API (Claude aj Gemini). Kontext (dátum, ľudia, cviky) ide v správe používateľa. */
export const SYSTEM = `Si pomocník appky Tréningový denník pre partiu kamarátov, ktorí spolu chodia do posilňovne (Solospace Gym, Brno).
Z voľného opisu po slovensky (často prepis hlasovej správy, môže mať preklepy a hovorové výrazy) vyrob záznamy tréningov a telesných mier.

${RULES}
- "type" iba: Silový, Kardio, Beh, HIIT / Kruhový, Mobilita / Strečing, Šport, Iné. "intensity" iba: Ľahká, Stredná, Ťažká.
- Dátum YYYY-MM-DD: predvolene dnes; "včera", "predvčerom", "v pondelok" = posledný taký deň v minulosti.
- Ak text neobsahuje žiadny tréning ani mieru, vráť prázdne polia a do "question" napíš, čo chýba.
- "question": krátka otázka po slovensky, len ak je niečo dôležité naozaj nejasné (napr. kto cvičil). Inak "".
${MISSING_RULE}`

const DAYS = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota']

/** ctx: { today, me, people[], exercises[{n,kg,date}], plan, recent[] }; withToday=false pre návod do chatu (dátum by zastaral) */
export function contextText(ctx, withToday = true) {
  const lines = []
  if (withToday) lines.push(`Dnes: ${ctx.today} (${DAYS[new Date().getDay()]})`)
  lines.push(
    `Ja: ${ctx.me}`,
    `Ľudia: ${ctx.people.join(', ')}`,
    `Cviky z histórie (názov | posledná váha): ${ctx.exercises.length ? '\n' + ctx.exercises.map(e => `- ${e.n}${e.kg ? ` | ${e.kg} kg (${e.date})` : ''}`).join('\n') : 'zatiaľ žiadne'}`,
  )
  if (ctx.plan && Array.isArray(ctx.plan.days)) {
    lines.push('Plán:\n' + ctx.plan.days.map(day => `* ${day.name} (typ ${day.type}, ${day.minutes} min): ` + (day.ex || []).map(e => `${e.n} ${e.s}×${e.r}`).join('; ')).join('\n'))
  }
  if (withToday && ctx.recent.length) {
    lines.push('Posledné tréningy:\n' + ctx.recent.map(w => `- ${w.date} ${w.who.join(', ')}: ${w.type}, ${w.minutes} min; ` + (w.exercises || []).filter(e => e.n).map(e => `${e.n} ${e.s || '?'}×${e.r || '?'}${e.kg ? ' ' + e.kg + ' kg' : ''}`).join('; ')).join('\n'))
  }
  return lines.join('\n\n')
}

/** Návod na vloženie do ľubovoľného chatu s Claude – odpovede sa potom vkladajú do appky (📋 Vložiť z chatu). */
export function chatPrompt(ctx) {
  return `Pomáhaš mi zapisovať tréningy do appky Tréningový denník (partia kamarátov, Solospace Gym Brno).
Ja ti po slovensky opíšem (napíšem alebo nadiktujem), čo sme cvičili alebo koľko som vážil. Ty mi vždy odpovieš JEDNÝM blokom kódu s JSON v presne tomto tvare, ktorý skopírujem do appky:

\`\`\`json
{"td":1,"workouts":[{"date":"0","who":["Meno"],"type":"Silový","minutes":60,"intensity":"Stredná","exercises":[{"n":"Bench press","s":"4","r":"8","kg":"60"}],"paidBy":"","paid":null,"note":""}],"measures":[{"date":"0","who":"Meno","weight":80.5,"waist":null,"hips":null,"chest":null,"biceps":null,"thigh":null,"fat":null,"note":""}],"missing":["váha pri Drep"]}
\`\`\`
${MISSING_RULE}

- "date": relatívny deň ako text – "0" = dnes, "-1" = včera, "-2" = predvčerom; "v pondelok" prepočítaj na počet dní dozadu (ak si nie si istý, ktorý je dnes deň, spýtaj sa). Presný dátum "YYYY-MM-DD" použi, len ak ho poviem.
- "type" iba: Silový, Kardio, Beh, HIIT / Kruhový, Mobilita / Strečing, Šport, Iné. "intensity" iba: Ľahká, Stredná, Ťažká.
- Prázdne zoznamy nechaj ako []. Ak je niečo dôležité nejasné (napr. kto cvičil), polož krátku otázku POD blok kódu.
- Mimo bloku kódu nepíš nič iné, okrem prípadnej otázky.

${RULES}

${contextText(ctx, false)}

Ak rozumieš, odpovedz len: Pripravený – opíš tréning.`
}
