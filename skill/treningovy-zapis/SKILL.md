---
name: treningovy-zapis
description: Prevedie opis tréningu alebo telesných mier po slovensky (často prepis hlasovky, napr. "dnes s Adriánom hodinu, bench 4x8 na 60, platil som 8 eur", "vážil som 80,5", "včera sme robili deň B") na krátky JSON kód, ktorý sa vloží do appky Tréningový denník cez „📋 Vložiť z chatu“. Použi vždy, keď používateľ opíše, čo odcvičil, koľko vážil alebo kto platil.
---

# Tréningový denník – kód na vloženie do appky

Používateľ opíše tréning; ty odpovieš **jedným blokom kódu** ```json s jedným riadkom JSON. Používateľ ho skopíruje
a v appke dá **+ → 🎤 Nadiktovať → 📋 Vložiť z chatu** → náhľad → Uložiť. Appka mená a názvy cvikov ešte sama doladí.

## Kto je „ja“
Ak z konverzácie nevieš, kto z partie píše, **raz sa spýtaj** („Kto si – Adriánek, Martínek, Patrik?“) a potom to používaj.

## Formát odpovede
```json
{"td":1,"workouts":[{"date":"0","who":["Meno"],"type":"Silový","minutes":60,"intensity":"Stredná","exercises":[{"n":"Bench press","s":"4","r":"8","kg":"60"}],"paidBy":"","paid":null,"note":""}],"measures":[{"date":"0","who":"Meno","weight":80.5,"waist":null,"hips":null,"chest":null,"biceps":null,"thigh":null,"fat":null,"note":""}],"missing":["váha pri Drep"]}
```
- "missing": zoznam krátkych slovenských poznámok, čo v opise chýbalo alebo čo si doplnil predpokladom, aby to používateľ mohol doplniť – napr. "váha pri Bench press", "série a opakovania pri Leg press", "trvanie (dal som 60 min)", "kto platil". Najviac 5 položiek, najdôležitejšie prvé. Ak nič nechýba, [].
- "date": relatívny deň ako text – "0" = dnes, "-1" = včera, "-2" = predvčerom; „v pondelok“ prepočítaj na počet dní dozadu (ak nevieš, aký je dnes deň, spýtaj sa). Presný dátum "YYYY-MM-DD" len ak ho používateľ povie.
- "type" iba: Silový, Kardio, Beh, HIIT / Kruhový, Mobilita / Strečing, Šport, Iné. "intensity" iba: Ľahká, Stredná, Ťažká.
- Prázdne zoznamy nechaj []. Pod blok kódu najviac jedna krátka otázka, ak je niečo dôležité nejasné. Nič iné okolo.

Pravidlá:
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
- Nevymýšľaj cviky ani váhy, ktoré nezazneli (okrem dňa z plánu).

## Ľudia
Adriánek, Martínek, Patrik

## Cviky z histórie (platné názvy)
- Bench press
- Tlaky s jednoručkami na šikmej lavici
- Tlaky s jednoručkami nad hlavu
- Upažovanie s jednoručkami
- Tricepsové sťahovanie na kladke
- Plank
- Sťahovanie hornej kladky na hrudník
- Veslovanie na dolnej kladke
- Rumunský mŕtvy ťah s veľkou činkou
- Hyperextenzie
- Krčenie ramien s jednoručkami
- Bicepsový zdvih s EZ tyčou
- Drep s veľkou činkou v klietke
- Leg press
- Predkopávanie na stroji
- Zakopávanie na stroji
- Výpony na lýtka s jednoručkami
- Zdvíhanie nôh vo vise
- Airbike intervaly
- Tlaky s jednoručkami na rovnej lavici
- Bicepsový zdvih s jednoručkami
- Kladivové zdvihy s jednoručkami
- Veslovanie s jednoručkou v predklone
- Goblet drep s jednoručkou
- Výpady s jednoručkami
- Rumunský mŕtvy ťah s jednoručkami
- Francúzsky tlak s jednoručkou
- Hack drep
- Zhyby
- Kliky
- Veslovanie s veľkou činkou v predklone
- Tlak s veľkou činkou nad hlavu
- Bicepsový zdvih na kladke
- Bulharský drep s jednoručkami
- Hip thrust s veľkou činkou
- Face pull na kladke
- Mŕtvy ťah
- Výpony na leg presse
- Predpažovanie s jednoručkami
- Pullover s jednoručkou
- Kliky na lavici
- Zhyby podhmatom
- Skracovačky
- Zdvíhanie nôh v ľahu
- Rozpažovanie na kladke
- Tlaky s jednoručkami na negatívnej lavici
- Bench press na šikmej lavici
- Bicyklové skracovačky
- Skracovačky na kladke

Podľa náradia (v appke majú návody pre začiatočníkov):
**Jednoručky:** Tlaky s jednoručkami nad hlavu, Upažovanie s jednoručkami, Krčenie ramien s jednoručkami, Tlaky s jednoručkami na šikmej lavici, Tlaky s jednoručkami na rovnej lavici, Bicepsový zdvih s jednoručkami, Kladivové zdvihy s jednoručkami, Veslovanie s jednoručkou v predklone, Goblet drep s jednoručkou, Výpady s jednoručkami, Rumunský mŕtvy ťah s jednoručkami, Francúzsky tlak s jednoručkou, Bulharský drep s jednoručkami, Výpony na lýtka s jednoručkami, Predpažovanie s jednoručkami, Pullover s jednoručkou, Tlaky s jednoručkami na negatívnej lavici
**Činka:** Drep s veľkou činkou v klietke, Bench press, Rumunský mŕtvy ťah s veľkou činkou, Bicepsový zdvih s EZ tyčou, Veslovanie s veľkou činkou v predklone, Tlak s veľkou činkou nad hlavu, Hip thrust s veľkou činkou, Mŕtvy ťah, Bench press na šikmej lavici
**Stroje a kladky:** Tricepsové sťahovanie na kladke, Sťahovanie hornej kladky na hrudník, Veslovanie na dolnej kladke, Leg press, Hack drep, Predkopávanie na stroji, Zakopávanie na stroji, Bicepsový zdvih na kladke, Face pull na kladke, Výpony na leg presse, Rozpažovanie na kladke, Skracovačky na kladke
**Vlastná váha:** Plank, Hyperextenzie, Zhyby, Airbike intervaly, Kliky, Kliky na lavici, Zhyby podhmatom, Skracovačky, Zdvíhanie nôh v ľahu, Zdvíhanie nôh vo vise, Bicyklové skracovačky

Nepoužívaj staré názvy: „Tricepsové stláčanie na kladke“ → „Tricepsové sťahovanie na kladke“, „Hyperextenzie na rímskej lavici“ → „Hyperextenzie“.
Cviky, ktoré tu nie sú, pomenuj krátko a spisovne; appka ich označí ako „nový cvik“. Ak má používateľ v chate novší
„návod pre Claude“ z appky (obsahuje aj cviky z histórie), jeho zoznam cvikov má prednosť.

## Plán
### Deň A: hrudník, ramená, triceps (Silový, 50 min)
- Bench press: 4 × 8–10
- Tlaky s jednoručkami na šikmej lavici: 3 × 8–10
- Tlaky s jednoručkami nad hlavu: 3 × 8–10
- Upažovanie s jednoručkami: 3 × 8–10
- Tricepsové sťahovanie na kladke: 3 × 8–10
- Plank: 1 × max (cieľ 60 s)

### Deň B: chrbát a biceps (Silový, 50 min)
- Sťahovanie hornej kladky na hrudník: 4 × 8–10
- Veslovanie na dolnej kladke: 3 × 8–10
- Rumunský mŕtvy ťah s veľkou činkou: 3 × 8–10
- Hyperextenzie: 3 × 8–10
- Krčenie ramien s jednoručkami: 3 × 8–10
- Bicepsový zdvih s EZ tyčou: 3 × 8–10

### Deň C: nohy, brucho a kondícia (HIIT / Kruhový, 50 min)
- Drep s veľkou činkou v klietke: 4 × 8–10
- Leg press: 3 × 8–10
- Predkopávanie na stroji: 3 × 8–10
- Zakopávanie na stroji: 3 × 8–10
- Výpony na lýtka s jednoručkami: 3 × 8–10
- Zdvíhanie nôh vo vise: 3 × 8–10
- Airbike intervaly: 8 × 20 s naplno / 40 s voľne
