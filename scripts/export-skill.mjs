// Vygeneruje prenosný Claude skill "treningovy-zapis" (pre claude.ai / Claude appku / Claude Code)
// z tých istých pravidiel, aké používa appka (src/prompt.js), + plán zo supabase/seed.sql.
// Použitie: npm run skill   → skill/treningovy-zapis/SKILL.md + ../treningovy-zapis-skill.zip
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const { RULES, MISSING_RULE } = await import(pathToFileURL(join(ROOT, 'src/prompt.js')).href)

// plán z seed.sql (JSON medzi $json$ … $json$)
const seed = readFileSync(join(ROOT, 'supabase/seed.sql'), 'utf8')
const plan = JSON.parse(seed.split('$json$')[1])
const people = [...seed.matchAll(/\('([^']+)',\s*'#[0-9a-fA-F]{6}'\)/g)].map(m => m[1])

// platné názvy cvikov: plán + EX_ALIAS (staré → nové) z main.js
const main = readFileSync(join(ROOT, 'src/main.js'), 'utf8')
const aliasSrc = (main.match(/const EX_ALIAS = (\{[^\n]*\})/) || [])[1] || '{}'
const alias = JSON.parse(aliasSrc.replace(/'/g, '"'))
const { EXERCISES, CATS } = await import(pathToFileURL(join(ROOT, 'src/exercises.js')).href)
const planEx = [...new Set([...plan.days.flatMap(d => d.ex.map(e => e.n)), ...EXERCISES.map(e => e.n)])]
const byCat = CATS.map(c => `**${c}:** ` + EXERCISES.filter(e => e.cat === c).map(e => e.n).join(', ')).join('\n')

const md = `---
name: treningovy-zapis
description: Prevedie opis tréningu alebo telesných mier po slovensky (často prepis hlasovky, napr. "dnes s Adriánom hodinu, bench 4x8 na 60, platil som 8 eur", "vážil som 80,5", "včera sme robili deň B") na krátky JSON kód, ktorý sa vloží do appky Tréningový denník cez „📋 Vložiť z chatu“. Použi vždy, keď používateľ opíše, čo odcvičil, koľko vážil alebo kto platil.
---

# Tréningový denník – kód na vloženie do appky

Používateľ opíše tréning; ty odpovieš **jedným blokom kódu** \`\`\`json s jedným riadkom JSON. Používateľ ho skopíruje
a v appke dá **+ → 🎤 Nadiktovať → 📋 Vložiť z chatu** → náhľad → Uložiť. Appka mená a názvy cvikov ešte sama doladí.

## Kto je „ja“
Ak z konverzácie nevieš, kto z partie píše, **raz sa spýtaj** („Kto si – ${people.join(', ')}?“) a potom to používaj.

## Formát odpovede
\`\`\`json
{"td":1,"workouts":[{"date":"0","who":["Meno"],"type":"Silový","minutes":60,"intensity":"Stredná","exercises":[{"n":"Bench press","s":"4","r":"8","kg":"60"}],"paidBy":"","paid":null,"note":""}],"measures":[{"date":"0","who":"Meno","weight":80.5,"waist":null,"hips":null,"chest":null,"biceps":null,"thigh":null,"fat":null,"note":""}],"missing":["váha pri Drep"]}
\`\`\`
${MISSING_RULE}
- "date": relatívny deň ako text – "0" = dnes, "-1" = včera, "-2" = predvčerom; „v pondelok“ prepočítaj na počet dní dozadu (ak nevieš, aký je dnes deň, spýtaj sa). Presný dátum "YYYY-MM-DD" len ak ho používateľ povie.
- "type" iba: Silový, Kardio, Beh, HIIT / Kruhový, Mobilita / Strečing, Šport, Iné. "intensity" iba: Ľahká, Stredná, Ťažká.
- Prázdne zoznamy nechaj []. Pod blok kódu najviac jedna krátka otázka, ak je niečo dôležité nejasné. Nič iné okolo.

${RULES}

## Ľudia
${people.join(', ')}

## Cviky z histórie (platné názvy)
${planEx.map(n => '- ' + n).join('\n')}

Podľa náradia (v appke majú návody pre začiatočníkov):
${byCat}
${Object.keys(alias).length ? '\nNepoužívaj staré názvy: ' + Object.entries(alias).map(([o, n]) => `„${o}“ → „${n}“`).join(', ') + '.' : ''}
Cviky, ktoré tu nie sú, pomenuj krátko a spisovne; appka ich označí ako „nový cvik“. Ak má používateľ v chate novší
„návod pre Claude“ z appky (obsahuje aj cviky z histórie), jeho zoznam cvikov má prednosť.

## Plán
${plan.days.map(d => `### ${d.name} (${d.type}, ${d.minutes} min)\n` + d.ex.map(e => `- ${e.n}: ${e.s} × ${e.r}`).join('\n')).join('\n\n')}
`

const dir = join(ROOT, 'skill/treningovy-zapis')
mkdirSync(dir, { recursive: true })
writeFileSync(join(dir, 'SKILL.md'), md, 'utf8')
console.log('SKILL.md:', md.length, 'znakov')

// zip pre nahratie do claude.ai (priečinok treningovy-zapis/ v koreni zipu)
const zip = join(ROOT, '..', 'treningovy-zapis-skill.zip')
if (existsSync(zip)) rmSync(zip)
if (process.platform === 'win32') {
  // .NET ZipArchive – cesty s "/" (Compress-Archive v PS 5.1 dáva "\", čo Linux nerozbalí správne)
  const ps = `Add-Type -AssemblyName System.IO.Compression; Add-Type -AssemblyName System.IO.Compression.FileSystem;
    $z = [IO.Compression.ZipFile]::Open('${zip}', 'Create');
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, '${join(dir, 'SKILL.md')}', 'treningovy-zapis/SKILL.md');
    $z.Dispose()`
  execFileSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' })
  console.log('ZIP:', zip)
}
