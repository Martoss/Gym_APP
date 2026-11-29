# Tréningový denník (Supabase verzia)

Kontext pre AI asistenta je v **CLAUDE.md**. Stačí otvoriť priečinok vo VS Code a povedať asistentovi
napr.: *„Prečítaj CLAUDE.md a postav appku podľa postupu.“*

## Čo je v balíku
| Súbor | Na čo je |
|---|---|
| `CLAUDE.md` | celé zadanie: funkcie, ľudia, posilňovňa, technika, postup |
| `.github/copilot-instructions.md` | to isté skrátene pre GitHub Copilot |
| `reference/claude-artifact.html` | pôvodná funkčná appka z Claude (vzor UI a logiky) |
| `supabase/schema.sql` | tabuľky, zabezpečenie (RLS) a realtime |
| `supabase/seed.sql` | vaše doterajšie dáta + tréningový plán |
| `data/export.json` | tie isté dáta v JSON |
| `public/manifest.webmanifest` | PWA manifest (ikony doplniť) |
| `.env.example` | vzor pre Supabase URL a kľúč |

## Prvé kroky
1. V Supabase vytvor projekt → SQL Editor → spusti `supabase/schema.sql`.
2. V `supabase/seed.sql` prepíš e-maily na vaše skutočné a spusti ho.
3. V Supabase → Authentication zapni prihlasovanie e-mailom.
4. Skopíruj `.env.example` na `.env` a doplň URL a **publishable** kľúč.
5. Vo VS Code nechaj asistenta postaviť appku podľa `CLAUDE.md`, potom `npm run dev`.

## Android APK (Capacitor 8)
- Zostavenie: `.\scripts\build-apk.ps1` → `..\Treningy.apk` (podpísané release APK).
- Nástroje sú prenosné v `C:\Users\Martin\dev-tools` (Node, JDK 21, Android SDK) – skript si ich nastaví sám.
- Supabase URL a publishable kľúč sa zapečú z `.env`. Ak kľúč chýba, appka si ho vypýta pri prvom spustení.
- Podpisový kľúč: `keys/treningy-release.jks` + `keys/keystore.properties`. **Zálohuj ich** – bez nich nepôjde
  nainštalovať aktualizáciu cez existujúcu appku. Necommitovať.
- Ikony: `npm run icons` (generuje PWA aj Android ikony zo `scripts/gen-icons.mjs`).
- Prihlasovanie: e-mail + heslo. Prístup k dátam majú len e-maily v tabuľke `allowed_emails`.

## Claude skill (zápis cez chat)
`npm run skill` vygeneruje prenosný skill `skill/treningovy-zapis/SKILL.md` (z pravidiel v `src/prompt.js` a plánu v `seed.sql`)
a zip `../treningovy-zapis-skill.zip` na nahratie do claude.ai → Settings → Capabilities → Skills.
Claude potom na opis tréningu odpovie kódom, ktorý sa vloží do appky cez „📋 Vložiť z chatu“.

## Zápis z príkazového riadku / cez Claude
`scripts/td.ps1` zapisuje tréningy a miery priamo do Supabase ako bežný používateľ (RLS, bez secret kľúča).
Raz: `.\scripts\td.ps1 login` (e-mail + heslo z appky, uloží sa šifrovane cez Windows DPAPI).
Potom napr. `.\scripts\td.ps1 recent`, `add-workout -Json trening.json` – popis príkazov je v hlavičke skriptu.
