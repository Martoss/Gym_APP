# Tréningový denník – kontext projektu

Tento súbor je hlavný kontext pre AI asistenta vo VS Code (Claude Code, Copilot, Cursor…).
Prečítaj ho celý pred akoukoľvek zmenou. UI aj komunikácia s používateľom sú **po slovensky**.

## Čo budujeme

Mobilnú webovú appku (PWA, neskôr zabalenú do Android APK cez PWABuilder) na spoločné zapisovanie tréningov
pre partiu kamarátov, ktorí chodia spolu do posilňovne. Dáta sú v **Supabase** a synchronizujú sa živo
medzi viacerými telefónmi.

Appka je prepis existujúceho prototypu, ktorý bežal ako Claude artifact:
`reference/claude-artifact.html` – **jeden súbor s kompletným UI a logikou. Je to referencia správania a dizajnu.**
Prevezmi z neho vzhľad, texty, výpočty a grafy. Nahradiť treba iba dátovú vrstvu (`claude.use('db')` → Supabase).

## Ľudia

- **Adriánek** – farba `#2340ff` (modrá)
- **Martínek** – farba `#f2482a` (koralová)
- **Patrik** – farba `#10a99b` (tyrkysová)

Pozor: „Adriánik“ je preklep, je to ten istý človek ako Adriánek. Ďalších ľudí sa dá pridať v tabuľke `people`.

## Posilňovňa

**Solospace Gym, Provazníkova 890/40, Brno** – privátna samoobslužná posilňovňa, rezervuje sa celá na časový slot
(od ~160 Kč/hod), vstup PIN kódom, uterák povinný. Rezervovaný čas zahŕňa aj prezlečenie a sprchu.
Vybavenie: silová klietka s multipressom, leg press + hack drep, predkopávanie/zakopávanie, horná a dolná kladka,
polohovateľná lavica + lavica na negatív, hyperextenzia (rímska lavica), olympijská tyč, EZ tyče,
jednoručky 2,5–35 kg po 2,5 kg, hrazda, airbike (iné kardio nemajú).

## Funkcie (všetky už existujú v referencii)

1. **Prehľad** – KPI (počet tréningov, hodiny, tréningov týždenne, séria týždňov v rade, priemerná dĺžka),
   stĺpcový graf tréningov po týždňoch farebne podľa typu, heatmapa pravidelnosti (dni × týždne, intenzita = minúty),
   graf progresu (telesná váha / najvyššia váha v zvolenom cviku), „Kto platil“ (počet a suma €), rozdelenie podľa typu.
2. **Kalendár** – mesačná mriežka, farebné štítky tréningov a meraní, ťuk na deň → detail dňa + pridanie záznamu,
   režim „Vybrať obdobie v kalendári“ (dva kliky nastavia vlastný filter).
3. **Telesné miery** – graf vybranej miery v čase pre každú osobu + tabuľka meraní.
4. **Plán** – tréningový plán (dni A/B/C) z tabuľky `plans`; tlačidlo „Zapísať tento tréning“ predvyplní formulár
   cvikmi a poslednou zdvihnutou váhou.
5. **Globálne filtre** – obdobie (7 dní, 30 dní, 3 mesiace, tento rok, všetko, vlastné od–do) a osoba (Obaja/všetci, alebo jedna osoba).
   Všetky grafy a kalendár sa riadia filtrami. Filtre si pamätať v `localStorage`.
6. **Zadávanie bez písania** – bubliny (chips) na osoby, typ, intenzitu, kto platil; posuvník na trvanie + predvoľby;
   cviky ako riadky (názov s našepkávaním z histórie, série, opakovania, kg); miery s tlačidlami −/+ od poslednej hodnoty.
7. **Mobil** – spodné menu (Prehľad, Kalendár, veľké +, Miery, Plán), formuláre ako bottom-sheet so sticky „Uložiť“,
   filtre v mriežke (nie horizontálny scroll – to používateľom vadilo), safe-area paddingy.

### Číselníky
- Typ tréningu: Silový `#3352ff`, Kardio `#ef3f4a`, Beh `#f28c18` (tmavý režim `#c99400`), HIIT / Kruhový `#b436f0`, Mobilita / Strečing `#10a99b`, Šport `#c0398f`, Iné `#878da4`
  – tokeny `--t-*` v `src/style.css`, overené validátorom farieb (dataviz); Šport bol zelený a splýval s Mobilitou.
- UI pravidlá (v1.13): bez emoji v rozhraní (ikony SVG), tlačidlá a čipy ako pilulky, dotykové plochy ≥ 48/44 px,
  karty bez farebných pásikov (typ = farebná bodka), grafy s popisom po ťuknutí (`data-tip`).
- Intenzita: Ľahká, Stredná, Ťažká
- Miery: weight (kg), waist, hips, chest, biceps, thigh (cm), fat (%)

## Technické zadanie

- **Stack:** Vite + vanilla JS (alebo TypeScript), `@supabase/supabase-js` v2, `vite-plugin-pwa`. Žiadny ťažký framework netreba.
- **Konfigurácia:** `VITE_SUPABASE_URL` a `VITE_SUPABASE_PUBLISHABLE_KEY` v `.env` (vzor `.env.example`).
  Nikdy nepoužívaj `service_role`/secret kľúč vo frontende a necommituj `.env`.
- **Databáza:** `supabase/schema.sql` (tabuľky, RLS, realtime). Počiatočné dáta: `supabase/seed.sql`.
- **Auth:** e-mail (magic link alebo heslo). Prístup majú len e-maily v tabuľke `allowed_emails` (RLS to vynucuje).
- **Realtime:** odoberaj zmeny `workouts`, `measures`, `plans` cez `supabase.channel(...).on('postgres_changes', …)`,
  aby sa zápis z jedného telefónu hneď ukázal na ostatných.
- **Mapovanie polí** (artifact → Supabase): `who` (pole mien) → `who text[]`, `paidBy` → `paid_by`, `paid` → `paid_amount`,
  `exercises[{n,s,r,kg}]` → `exercises jsonb` (rovnaký tvar), `minutes`, `intensity`, `note`, `date` (YYYY-MM-DD).
- **Offline:** service worker cachuje app shell; zápisy bez siete stačí zatiaľ zablokovať s hláškou.
- **Bezpečnosť:** všetok text z DB vkladaj cez `textContent` alebo escapuj (referencia má funkciu `esc`).
- **Dátumy:** lokálny čas Europe/Prague, týždeň začína pondelkom, slovenské názvy mesiacov.
- **Deploy:** GitHub Pages, Netlify alebo Vercel (statický build `dist/`). Potom PWABuilder → Android APK.

## Postup (odporúčané poradie)

1. `npm create vite@latest . -- --template vanilla` a `npm i @supabase/supabase-js`, `npm i -D vite-plugin-pwa`
2. Spusti `supabase/schema.sql` a potom `supabase/seed.sql` v Supabase SQL Editore; doplň svoje e-maily do `allowed_emails`.
3. Prenes UI z `reference/claude-artifact.html` (CSS + HTML + JS) do `index.html` / `src/`.
4. Vytvor `src/db.js` s funkciami `listWorkouts`, `saveWorkout`, `deleteWorkout`, `listMeasures`, `saveMeasure`,
   `deleteMeasure`, `getPlan`, `subscribe(onChange)` a nahraď nimi volania `db.collection(...)` v referencii.
5. Pridaj prihlasovaciu obrazovku (e-mail) a odhlásenie.
6. PWA: `public/manifest.webmanifest` je pripravený; doplň ikony 192 a 512 px.
7. Build, deploy, otestuj na 2 telefónoch súčasne, potom PWABuilder.

## Čo nerobiť
- Nemeniť slovenské texty na angličtinu.
- Nevracať filtre do horizontálneho scrollu na mobile.
- Nepridávať ukážkové (fake) dáta do produkčnej DB.
