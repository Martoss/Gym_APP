// Knižnica cvikov s návodmi pre začiatočníkov (Solospace Gym). Názvy "n" sú platné názvy pre záznamy a grafy.
// Pózy pre figure.js: anchor = [kĺb, x, y] (zem y=0), uhly v stupňoch. props: ['rect', x, y, w, h] | ['line', x1, y1, x2, y2] | ['circle', x, y, r].

export const CATS = ['Jednoručky', 'Činka', 'Stroje a kladky', 'Vlastná váha']

export const BASICS = [
  ['Rozcvička 5–10 minút', 'Začni na airbiku (3–5 min ľahko), potom pár krúžkov ramenami a bokmi. Prvý cvik daj najprv 1–2 série s ľahkou váhou.'],
  ['Najprv technika, potom váha', 'Váhu zvoľ tak, aby si posledné 2 opakovania dal s námahou, ale stále technicky správne. Ak sa pohyb kazí, uber.'],
  ['Dýchanie', 'Pri námahe (zdvíhaš, tlačíš) vydýchni, pri spúšťaní sa nadýchni. Pri drepe a mŕtvom ťahu sa pred pohybom nadýchni do brucha a spevni ho.'],
  ['Pomaly a pod kontrolou', 'Spúšťaj váhu pomaly (asi 2–3 sekundy), hore pokojne. Žiadne švihanie ani hádzanie váhou.'],
  ['Prestávky', 'Medzi sériami 1,5–2 minúty. Medzi cvikmi si pripravte náradie a napite sa.'],
  ['Koľko opakovaní a kedy pridať', 'Na rast svalov a sily rob 8–10 opakovaní. S rovnakou váhou pridávaj opakovania; keď zvládneš 3 série po 10, nabudúce pridaj najmenší krok (jednoručky 2,5 kg, tyč 2,5–5 kg) a začni znova od 8. Zapisuj si váhy aj opakovania – appka ti to predvyplní.'],
  ['Bezpečnosť', 'Pri drepe a bench presse vždy nastav bezpečnostné ramená v klietke. Pri ťažkých sériách nech druhý istí. Ostrá bolesť v kĺbe = stop.'],
  ['Na konci', 'Pár minút ľahkého strečingu stehien, zadku, hrudníka a ramien. Svalovica 1–2 dni po tréningu je na začiatku normálna.'],
]

const STAND = { torso: 90, thigh: -90, shin: -90 }
const SEAT = [['rect', 78, 30, 48, 6], ['line', 84, 0, 84, 30], ['line', 120, 0, 120, 30]]
const SEAT_BACK = [...SEAT, ['rect', 88, 36, 5, 78]]
const FLAT_BENCH = [['rect', 55, 30, 82, 6], ['line', 62, 0, 62, 30], ['line', 130, 0, 130, 30]]

export const EXERCISES = [
  // ---------- Činka ----------
  {
    n: 'Drep s veľkou činkou v klietke', cat: 'Činka', muscles: 'stehná, zadok, stred tela', eq: 'olympijská tyč, silová klietka',
    start: { anchor: ['an', 100, 0], torso: 85, thigh: -92, shin: -88, uarm: -150, farm: 35 },
    end: { anchor: ['an', 100, 0], torso: 55, thigh: -15, shin: -115, uarm: -175, farm: 10 },
    tool: 'bb', props: [['rect', 62, 0, 4, 146], ['rect', 140, 0, 4, 146], ['line', 58, 42, 148, 42]],
    how: [
      'Tyč v klietke nastav do výšky pliec a bezpečnostné ramená tesne pod najnižšiu polohu drepu.',
      'Podlez pod tyč, polož ju na horný chrbát (na svaly, nie na krk), chyť ju širšie ako plecia a odstúp 2 kroky dozadu.',
      'Chodidlá na šírku pliec, špičky mierne von. Nadýchni sa do brucha a spevni ho.',
      'Choď dole, akoby si si sadal na stoličku za sebou. Kolená idú v smere špičiek, chrbát je rovný.',
      'Keď sú stehná aspoň vodorovne, zatlač celým chodidlom do zeme a vstaň. Hore vydýchni.',
    ],
    mistakes: ['Kolená padajú dovnútra.', 'Päty sa odliepajú od zeme.', 'Okrúhly chrbát v spodnej polohe.'],
    tip: 'Prvé tréningy len s prázdnou tyčou (20 kg). Hĺbku zvyšuj postupne.',
  },
  {
    n: 'Bench press', cat: 'Činka', muscles: 'hrudník, predné plecia, triceps', eq: 'olympijská tyč, lavica v klietke',
    start: { anchor: ['hip', 118, 40], torso: 180, thigh: -10, shin: -95, uarm: 90, farm: 90 },
    end: { anchor: ['hip', 118, 40], torso: 180, thigh: -10, shin: -95, uarm: -60, farm: 85 },
    tool: 'bb', props: FLAT_BENCH,
    how: [
      'Ľahni si na lavicu tak, aby bola tyč nad očami. Chodidlá pevne na zemi.',
      'Chyť tyč o niečo širšie ako plecia, lopatky stiahni k sebe a zatlač do lavice.',
      'Vyber tyč a podrž ju s vystretými rukami nad plecami.',
      'Pomaly ju spusti na spodnú časť hrudníka, lakte asi 45° od tela.',
      'Zatlač tyč späť hore nad plecia. Pri tlačení vydýchni.',
    ],
    mistakes: ['Odrážanie tyče od hrudníka.', 'Lakte roztiahnuté do strán (90°).', 'Zadok sa dvíha z lavice.'],
    tip: 'Vždy nastav bezpečnostné ramená, pri ťažších sériách nech druhý istí. Začni s prázdnou tyčou.',
  },
  {
    n: 'Rumunský mŕtvy ťah s veľkou činkou', cat: 'Činka', muscles: 'zadné stehná, zadok, spodný chrbát', eq: 'olympijská tyč',
    start: { anchor: ['an', 100, 0], ...STAND, shin: -88, uarm: -90, farm: -90 },
    end: { anchor: ['an', 100, 0], torso: 35, thigh: -44, shin: -85, uarm: -91, farm: -91 },
    tool: 'bb', props: [],
    how: [
      'Stoj s tyčou v rukách pred stehnami, chodidlá na šírku bokov, kolená mierne pokrčené.',
      'Zadok tlač dozadu a predkláňaj sa s rovným chrbtom. Tyč kĺže tesne po stehnách.',
      'Choď dole, kým necítiš ťah v zadnej strane stehien (zvyčajne tyč pod kolená).',
      'Zatlač boky dopredu a vzpriam sa. Hore nezakláňaj.',
    ],
    mistakes: ['Okrúhly chrbát.', 'Tyč ďaleko od nôh.', 'Drep namiesto predklonu – kolená sa veľa ohýbajú.'],
    tip: 'Je to pohyb bokov, nie chrbta. Nauč sa ho najprv s jednoručkami alebo prázdnou tyčou.',
  },
  {
    n: 'Bicepsový zdvih s EZ tyčou', cat: 'Činka', muscles: 'biceps, predlaktie', eq: 'EZ tyč',
    start: { anchor: ['an', 100, 0], ...STAND, uarm: -88, farm: -85 },
    end: { anchor: ['an', 100, 0], ...STAND, uarm: -80, farm: 70 },
    tool: 'ez', props: [],
    how: [
      'Stoj vzpriamene, EZ tyč drž podhmatom na šikmých častiach, ruky natiahnuté pred stehnami.',
      'Lakte drž pri tele a vytoč tyč k hrudníku.',
      'Hore na chvíľu zastav a stlač biceps.',
      'Pomaly spúšťaj späť do natiahnutých rúk.',
    ],
    mistakes: ['Švihanie trupom.', 'Lakte idú dopredu.', 'Rýchle spúšťanie.'],
    tip: 'Radšej ľahšia váha a čistý pohyb. Biceps je malý sval.',
  },

  // ---------- Jednoručky ----------
  {
    n: 'Tlaky s jednoručkami nad hlavu', cat: 'Jednoručky', muscles: 'plecia, triceps', eq: 'jednoručky, polohovateľná lavica (opierka zvislo)',
    start: { anchor: ['hip', 100, 36], torso: 90, thigh: 0, shin: -90, uarm: -80, farm: 95 },
    end: { anchor: ['hip', 100, 36], torso: 90, thigh: 0, shin: -90, uarm: 88, farm: 92 },
    tool: 'db', props: SEAT_BACK,
    how: [
      'Opierku lavice daj zvislo. Sadni si, chrbát opri, chodidlá na zemi.',
      'Jednoručky zdvihni k plecom, dlane smerujú dopredu.',
      'Vytlač ich nad hlavu, kým nemáš skoro vystreté ruky.',
      'Pomaly ich spusti späť k plecom.',
    ],
    mistakes: ['Prehnutie v krížoch – drž brucho spevnené.', 'Spúšťanie len do polovice.'],
    tip: 'Začni s 6–10 kg v každej ruke.',
  },
  {
    n: 'Upažovanie s jednoručkami', cat: 'Jednoručky', muscles: 'bočné plecia', eq: 'jednoručky',
    start: { view: 'front', uarm: -95, farm: -95 },
    end: { view: 'front', uarm: -8, farm: -2 },
    tool: 'db', props: [],
    how: [
      'Stoj vzpriamene, jednoručky pri stehnách, lakte mierne pokrčené.',
      'Zdvíhaj ruky do strán, kým nie sú vo výške pliec (ako písmeno T).',
      'Na chvíľu zastav a pomaly spúšťaj späť.',
    ],
    mistakes: ['Švihanie a hádzanie jednoručkami.', 'Zdvíhanie nad plecia a krčenie.'],
    tip: 'Veľmi ľahko – 4–6 kg úplne stačí. Tento cvik pustí aj malá váha.',
  },
  {
    n: 'Krčenie ramien s jednoručkami', cat: 'Jednoručky', muscles: 'trapézy (horná časť chrbta)', eq: 'jednoručky (až do 35 kg)',
    start: { view: 'front', uarm: -92, farm: -92, lift: 0 },
    end: { view: 'front', uarm: -92, farm: -92, lift: 8 },
    tool: 'db', props: [],
    how: [
      'Stoj vzpriamene s jednoručkami pri bokoch, ruky natiahnuté.',
      'Vytiahni plecia čo najvyššie k ušiam – ruky sa neohýbajú.',
      'Hore na sekundu zastav a pomaly spusti.',
    ],
    mistakes: ['Krúženie plecami.', 'Ohýbanie lakťov.'],
    tip: 'Tu môžeš ísť aj s ťažšími jednoručkami (16–25 kg), pohyb je malý.',
  },
  {
    n: 'Tlaky s jednoručkami na šikmej lavici', cat: 'Jednoručky', muscles: 'horný hrudník, plecia, triceps', eq: 'jednoručky, polohovateľná lavica (opierka asi 30°)',
    start: { anchor: ['hip', 118, 38], torso: 145, thigh: -5, shin: -95, uarm: -100, farm: 80 },
    end: { anchor: ['hip', 118, 38], torso: 145, thigh: -5, shin: -95, uarm: 90, farm: 90 },
    tool: 'db', props: [['rect', 100, 29, 40, 6], ['line', 118, 33, 70, 66], ['line', 108, 0, 108, 29], ['line', 132, 0, 132, 29]],
    how: [
      'Opierku nastav na 2.–3. dierku (asi 30°). Sadni si s jednoručkami na stehnách.',
      'Ľahni si a jednoručky zdvihni k bokom hrudníka, dlane dopredu.',
      'Vytlač ich hore nad plecia.',
      'Pomaly ich spusti k hrudníku, lakte asi 45° od tela.',
    ],
    mistakes: ['Príliš strmá opierka (z toho sú tlaky nad hlavu).', 'Narážanie jednoručiek hore o seba.'],
    tip: 'Začni s 8–12 kg v ruke.',
  },
  {
    n: 'Tlaky s jednoručkami na rovnej lavici', cat: 'Jednoručky', muscles: 'hrudník, plecia, triceps', eq: 'jednoručky, rovná lavica',
    start: { anchor: ['hip', 118, 40], torso: 180, thigh: -10, shin: -95, uarm: -60, farm: 85 },
    end: { anchor: ['hip', 118, 40], torso: 180, thigh: -10, shin: -95, uarm: 90, farm: 90 },
    tool: 'db', props: FLAT_BENCH,
    how: [
      'Sadni si na koniec lavice, jednoručky polož na stehná.',
      'Ľahni si a jednoručky prenes k hrudníku. Lopatky stiahni k sebe.',
      'Vytlač ich hore nad hrudník.',
      'Pomaly ich spusti k bokom hrudníka.',
    ],
    mistakes: ['Lakte roztiahnuté do strán.', 'Spúšťanie len do polovice.'],
    tip: 'Dobrá náhrada bench pressu, keď nemáš istiaceho. Začni s 8–12 kg.',
  },
  {
    n: 'Bicepsový zdvih s jednoručkami', cat: 'Jednoručky', muscles: 'biceps, predlaktie', eq: 'jednoručky',
    start: { anchor: ['an', 100, 0], ...STAND, uarm: -88, farm: -85 },
    end: { anchor: ['an', 100, 0], ...STAND, uarm: -80, farm: 70 },
    tool: 'db', props: [],
    how: [
      'Stoj vzpriamene, jednoručky pri stehnách, dlane dopredu.',
      'Lakte pri tele, vytoč jednoručky k plecom.',
      'Pomaly ich spusti dole do natiahnutých rúk.',
    ],
    mistakes: ['Švihanie trupom.', 'Lakte sa hýbu dopredu a dozadu.'],
    tip: 'Môžeš striedať ruky. Začni so 6–10 kg.',
  },
  {
    n: 'Kladivové zdvihy s jednoručkami', cat: 'Jednoručky', muscles: 'biceps, predlaktie', eq: 'jednoručky',
    start: { anchor: ['an', 100, 0], ...STAND, uarm: -88, farm: -85 },
    end: { anchor: ['an', 100, 0], ...STAND, uarm: -80, farm: 70 },
    tool: 'dbv', props: [],
    how: [
      'Stoj vzpriamene, jednoručky pri stehnách, dlane smerujú k telu (ako keď držíš kladivo).',
      'Lakte pri tele, zdvihni jednoručky k plecom – dlane stále k sebe.',
      'Pomaly spusti dole.',
    ],
    mistakes: ['Švihanie.', 'Krútenie zápästím.'],
    tip: 'Zvyčajne zvládneš o trochu viac než pri klasickom zdvihu.',
  },
  {
    n: 'Veslovanie s jednoručkou v predklone', cat: 'Jednoručky', muscles: 'chrbát (široký sval), biceps', eq: 'jednoručka, rovná lavica',
    start: { anchor: ['hip', 100, 72], torso: 170, thigh: -80, shin: -100, thigh2: -90, shin2: 0, foot2: -90, uarm: -90, farm: -90, uarm2: -90, farm2: -90 },
    end: { anchor: ['hip', 100, 72], torso: 170, thigh: -80, shin: -100, thigh2: -90, shin2: 0, foot2: -90, uarm: 40, farm: -110, uarm2: -90, farm2: -90 },
    tool: 'db', props: [['rect', 40, 27, 100, 6], ['line', 48, 0, 48, 27], ['line', 132, 0, 132, 27]],
    how: [
      'Jedno koleno a tú istú ruku opri o lavicu, druhá noha stojí na zemi. Chrbát rovno ako stôl.',
      'Voľnou rukou chyť jednoručku, ruka visí kolmo dole.',
      'Ťahaj lakeť hore a dozadu k boku, kým nie je jednoručka pri rebrách.',
      'Pomaly spusti dole. Sprav všetky opakovania a vymeň strany.',
    ],
    mistakes: ['Otáčanie trupu nahor.', 'Ťahanie len predlaktím – mysli na lakeť.'],
    tip: 'Začni s 10–14 kg. Chrbát znesie viac ako ruky.',
  },
  {
    n: 'Goblet drep s jednoručkou', cat: 'Jednoručky', muscles: 'stehná, zadok, stred tela', eq: 'jednoručka',
    start: { anchor: ['an', 100, 0], torso: 88, thigh: -92, shin: -88, uarm: -110, farm: 50 },
    end: { anchor: ['an', 100, 0], torso: 65, thigh: -12, shin: -112, uarm: -125, farm: 35 },
    tool: 'dbv', props: [],
    how: [
      'Jednoručku drž zvislo pred hrudníkom oboma rukami (za horný kotúč).',
      'Chodidlá o niečo širšie ako plecia, špičky mierne von.',
      'Sadni si do drepu medzi kolená, lakte idú dovnútra kolien. Chrbát rovno.',
      'Zatlač celým chodidlom a vstaň.',
    ],
    mistakes: ['Päty sa dvíhajú.', 'Kolená padajú dovnútra.'],
    tip: 'Najlepší cvik na naučenie drepu. Začni s 10–16 kg.',
  },
  {
    n: 'Výpady s jednoručkami', cat: 'Jednoručky', muscles: 'stehná, zadok, rovnováha', eq: 'jednoručky',
    start: { anchor: ['an', 115, 0], torso: 90, thigh: -63, shin: -63, thigh2: -110, shin2: -132, foot2: -35, uarm: -90, farm: -90 },
    end: { anchor: ['an', 115, 0], torso: 88, thigh: -5, shin: -100, thigh2: -93, shin2: 175, foot2: -35, uarm: -90, farm: -90 },
    tool: 'db', props: [],
    how: [
      'Stoj s jednoručkami pri bokoch. Urob veľký krok dopredu (asi 2 chodidlá).',
      'Spusti sa rovno dole, kým zadné koleno takmer neklesne na zem.',
      'Predné koleno je nad chodidlom, nie pred špičkou. Trup vzpriamene.',
      'Zatlač prednou nohou a vráť sa hore. Sprav opakovania a vymeň nohy.',
    ],
    mistakes: ['Príliš krátky krok.', 'Predné koleno padá dovnútra.'],
    tip: 'Najprv bez váhy, kým nemáš istú rovnováhu. Potom 2× 6–10 kg.',
  },
  {
    n: 'Rumunský mŕtvy ťah s jednoručkami', cat: 'Jednoručky', muscles: 'zadné stehná, zadok, spodný chrbát', eq: 'jednoručky',
    start: { anchor: ['an', 100, 0], ...STAND, shin: -88, uarm: -90, farm: -90 },
    end: { anchor: ['an', 100, 0], torso: 35, thigh: -44, shin: -85, uarm: -91, farm: -91 },
    tool: 'db', props: [],
    how: [
      'Stoj s jednoručkami pred stehnami, kolená mierne pokrčené.',
      'Zadok tlač dozadu a predkláňaj sa s rovným chrbtom, jednoručky kĺžu po nohách.',
      'Keď cítiš ťah v zadnej strane stehien, zatlač boky dopredu a vzpriam sa.',
    ],
    mistakes: ['Okrúhly chrbát.', 'Jednoručky ďaleko od nôh.'],
    tip: 'Ideálny cvik na naučenie pohybu z bokov pred veľkou tyčou. 2× 10–16 kg.',
  },
  {
    n: 'Francúzsky tlak s jednoručkou', cat: 'Jednoručky', muscles: 'triceps', eq: 'jednoručka, lavica s opierkou',
    start: { anchor: ['hip', 100, 36], torso: 90, thigh: 0, shin: -90, uarm: 98, farm: -105 },
    end: { anchor: ['hip', 100, 36], torso: 90, thigh: 0, shin: -90, uarm: 95, farm: 90 },
    tool: 'dbv', props: SEAT_BACK,
    how: [
      'Sadni si s oporou chrbta. Jednu jednoručku chyť oboma rukami za horný kotúč.',
      'Zdvihni ju nad hlavu, lakte smerujú dopredu ku stropu.',
      'Pomaly ju spúšťaj za hlavu – hýbu sa len predlaktia.',
      'Vystri ruky späť nad hlavu.',
    ],
    mistakes: ['Lakte sa roztvárajú do strán.', 'Prehnutie v krížoch.'],
    tip: 'Začni s 8–12 kg a pomaly – jednoručka ide za hlavou.',
  },

  // ---------- Stroje a kladky ----------
  {
    n: 'Tricepsové sťahovanie na kladke', cat: 'Stroje a kladky', muscles: 'triceps', eq: 'horná kladka, rovná tyčka alebo lano',
    start: { anchor: ['an', 90, 0], torso: 82, thigh: -90, shin: -90, uarm: -95, farm: 25 },
    end: { anchor: ['an', 90, 0], torso: 82, thigh: -90, shin: -90, uarm: -92, farm: -80 },
    tool: 'handle', cable: [128, 148], props: [['rect', 132, 0, 8, 150]],
    how: [
      'Postav sa čelom ku kladke, chyť rukoväť nadhmatom, lakte pritlač k bokom.',
      'Zatlač rukoväť dole, kým nemáš vystreté ruky.',
      'Pomaly pusti späť hore do výšky hrudníka – lakte sa nehýbu.',
    ],
    mistakes: ['Lakte odchádzajú od tela.', 'Pomáhanie si celým telom.'],
    tip: 'Začni s 10–20 kg na stroji.',
  },
  {
    n: 'Sťahovanie hornej kladky na hrudník', cat: 'Stroje a kladky', muscles: 'široký sval chrbta, biceps', eq: 'horná kladka so sedákom',
    start: { anchor: ['hip', 92, 40], torso: 98, thigh: 0, shin: -95, uarm: 84, farm: 86 },
    end: { anchor: ['hip', 92, 40], torso: 98, thigh: 0, shin: -95, uarm: -100, farm: 70 },
    tool: 'handle', cable: [92, 152], props: [['rect', 72, 31, 46, 6], ['line', 95, 0, 95, 31], ['circle', 122, 49, 5], ['line', 150, 0, 150, 156]],
    how: [
      'Sadni si, kolená zakliesni pod podložky. Tyč chyť širšie ako plecia.',
      'Mierne sa zakloň, hrudník vystri.',
      'Ťahaj tyč k hornej časti hrudníka – lakte idú dole a dozadu.',
      'Pomaly ju pusti späť hore do vystretých rúk.',
    ],
    mistakes: ['Ťahanie za hlavu.', 'Veľké zakláňanie a hojdanie.'],
    tip: 'Mysli na to, že lakte ťaháš do vreciek nohavíc. Začni s 25–35 kg.',
  },
  {
    n: 'Veslovanie na dolnej kladke', cat: 'Stroje a kladky', muscles: 'stred chrbta, široký sval, biceps', eq: 'dolná kladka, V-rukoväť',
    start: { anchor: ['hip', 75, 22], torso: 82, thigh: 15, shin: -15, uarm: -5, farm: -5 },
    end: { anchor: ['hip', 75, 22], torso: 95, thigh: 15, shin: -15, uarm: -150, farm: 15 },
    tool: 'handle', cable: [178, 14], props: [['rect', 52, 13, 50, 6], ['rect', 146, 2, 5, 34], ['line', 182, 0, 182, 60]],
    how: [
      'Sadni si, chodidlá opri o podložku, kolená mierne pokrčené. Chyť rukoväť.',
      'Vzpriam chrbát, ruky natiahnuté pred sebou.',
      'Ťahaj rukoväť k bruchu, lakte popri tele, lopatky stiahni k sebe.',
      'Pomaly pusti ruky dopredu – chrbát sa nehrbí.',
    ],
    mistakes: ['Hojdanie trupom dopredu a dozadu.', 'Hrbenie sa pri púšťaní.'],
    tip: 'Začni s 25–35 kg.',
  },
  {
    n: 'Leg press', cat: 'Stroje a kladky', muscles: 'stehná, zadok', eq: 'leg press stroj',
    start: { anchor: ['hip', 60, 30], torso: 135, thigh: 42, shin: 38, uarm: -100, farm: -40 },
    end: { anchor: ['hip', 60, 30], torso: 135, thigh: 85, shin: -5, uarm: -100, farm: -40 },
    tool: 'sled', toolAt: ['an'], props: [['rect', 42, 22, 36, 6], ['line', 55, 26, 25, 60], ['line', 95, 45, 180, 112], ['line', 40, 0, 40, 22], ['line', 75, 0, 75, 22]],
    how: [
      'Sadni si, chrbát a zadok opri. Chodidlá na platňu na šírku bokov.',
      'Vytlač platňu a odisti poistky. Kolená nezamykaj úplne.',
      'Pomaly pokrč kolená, kým nie sú asi v 90°.',
      'Zatlač celým chodidlom späť hore.',
    ],
    mistakes: ['Zadok sa dvíha zo sedadla (príliš hlboko).', 'Úplne zamknuté kolená hore.', 'Kolená padajú dovnútra.'],
    tip: 'Začni s ľahkou váhou a pridávaj – nohy sú silné. Na konci vždy zaisti poistky.',
  },
  {
    n: 'Hack drep', cat: 'Stroje a kladky', muscles: 'stehná (predná strana), zadok', eq: 'hack drep (ten istý stroj ako leg press)',
    start: { anchor: ['an', 110, 8], torso: 108, thigh: -75, shin: -100, uaR: -160, faR: 150 },
    end: { anchor: ['an', 110, 8], torso: 108, thigh: -10, shin: -118, uaR: -160, faR: 150 },
    tool: 'pad', toolAt: ['sh'], props: [['rect', 96, 2, 34, 6, 1], ['line', 62, 20, 104, 150]],
    how: [
      'Postav sa na platňu chrbtom k opierke, plecia pod podložky, chodidlá na šírku pliec.',
      'Odisti stroj a stoj vzpriamene.',
      'Pomaly choď do drepu, kým nie sú stehná asi vodorovne.',
      'Zatlač celým chodidlom a vystri sa.',
    ],
    mistakes: ['Päty sa dvíhajú z platne.', 'Kolená padajú dovnútra.'],
    tip: 'Na stroji si nájdi a vyskúšaj poistky ešte pred prvou sériou.',
  },
  {
    n: 'Predkopávanie na stroji', cat: 'Stroje a kladky', muscles: 'predná strana stehien', eq: 'stroj na predkopávanie / zakopávanie',
    start: { anchor: ['hip', 95, 45], torso: 95, thigh: 0, shin: -88, uarm: -95, farm: -60 },
    end: { anchor: ['hip', 95, 45], torso: 95, thigh: 0, shin: -8, uarm: -95, farm: -60 },
    tool: 'pad', toolAt: ['an'], props: [['rect', 76, 36, 56, 6], ['rect', 82, 42, 5, 64], ['line', 104, 0, 104, 36]],
    how: [
      'Opierku nastav tak, aby kolená boli na okraji sedadla. Valec je nad členkami.',
      'Drž sa rukovätí pri sedadle.',
      'Vystri nohy, hore na chvíľu zastav.',
      'Pomaly pokrč nohy späť.',
    ],
    mistakes: ['Kopanie švihom.', 'Zadok sa dvíha zo sedadla.'],
    tip: 'Začni s 15–25 kg, pohyb pomaly.',
  },
  {
    n: 'Zakopávanie na stroji', cat: 'Stroje a kladky', muscles: 'zadná strana stehien', eq: 'stroj na predkopávanie / zakopávanie',
    start: { anchor: ['hip', 95, 45], torso: 95, thigh: 0, shin: -8, uarm: -95, farm: -60 },
    end: { anchor: ['hip', 95, 45], torso: 95, thigh: 0, shin: -100, uarm: -95, farm: -60 },
    tool: 'pad', toolAt: ['an'], props: [['rect', 76, 36, 56, 6], ['rect', 82, 42, 5, 64], ['line', 104, 0, 104, 36], ['circle', 124, 52, 5]],
    how: [
      'Nastav stroj na zakopávanie: valec pod lýtka, horný valec na stehná.',
      'Kolená sú na okraji sedadla, drž sa rukovätí.',
      'Pokrč nohy čo najviac pod sedadlo.',
      'Pomaly ich vystri späť.',
    ],
    mistakes: ['Rýchle púšťanie.', 'Dvíhanie bokov.'],
    tip: 'Začni s 15–25 kg.',
  },

  // ---------- Vlastná váha / ostatné ----------
  {
    n: 'Plank', cat: 'Vlastná váha', muscles: 'brucho, stred tela', eq: 'podložka',
    start: { anchor: ['an', 25, 6], torso: 13, thigh: -167, shin: -167, foot: -80, uarm: -90, farm: 0 },
    end: { anchor: ['an', 25, 6], torso: 13, thigh: -167, shin: -167, foot: -80, uarm: -90, farm: 0 },
    props: [['rect', 10, 0, 180, 2, 1]],
    how: [
      'Opri sa o predlaktia (lakte pod plecami) a o špičky.',
      'Telo je rovné ako doska od hlavy po päty. Stiahni brucho a zadok.',
      'Dýchaj pokojne a vydrž zadaný čas.',
    ],
    mistakes: ['Prepadnuté boky.', 'Zadok vysoko hore.', 'Zadržiavanie dychu.'],
    tip: 'Začni s 3× 20–30 sekúnd a pridávaj po 5–10 s.',
  },
  {
    n: 'Hyperextenzie', cat: 'Vlastná váha', muscles: 'spodný chrbát, zadok, zadné stehná', eq: 'hyperextenzia (rímska lavica)',
    start: { anchor: ['an', 55, 22], torso: -75, thigh: -135, shin: -135, foot: 135, uaR: -155, faR: 140 },
    end: { anchor: ['an', 55, 22], torso: 45, thigh: -135, shin: -135, foot: 135, uaR: -155, faR: 140 },
    props: [['circle', 100, 62, 6], ['circle', 60, 30, 4], ['line', 52, 0, 100, 56], ['line', 30, 0, 130, 0]],
    how: [
      'Nastav podložku tak, aby bola tesne pod bokmi a ty si sa mohol voľne predkloniť.',
      'Päty zapri pod valce, ruky prekríž na hrudi.',
      'S rovným chrbtom sa predkloň dole.',
      'Zdvihni sa hore len do rovnej línie tela – nezakláňaj sa.',
    ],
    mistakes: ['Zakláňanie hore (prehnutie).', 'Švihanie.'],
    tip: 'Najprv bez záťaže 3× 8–10. Keď je 10 ľahké, drž kotúč na hrudi (5–10 kg).',
  },
  {
    n: 'Zhyby', cat: 'Vlastná váha', muscles: 'chrbát, biceps', eq: 'hrazda',
    start: { anchor: ['wr', 100, 148], torso: 92, thigh: -100, shin: -170, uarm: 92, farm: 90 },
    end: { anchor: ['wr', 100, 148], torso: 100, thigh: -100, shin: -170, uarm: -55, farm: 100 },
    props: [['line', 55, 148, 145, 148], ['line', 58, 0, 58, 148], ['line', 142, 0, 142, 148]],
    how: [
      'Chyť hrazdu nadhmatom o niečo širšie ako plecia a zaves sa.',
      'Stiahni lopatky dole a ťahaj sa hore, kým nemáš bradu nad hrazdou.',
      'Pomaly sa spusti do visu s vystretými rukami.',
    ],
    mistakes: ['Hojdanie a kopanie nohami.', 'Len polovičné opakovania.'],
    tip: 'Ak to ešte nejde: vyskoč hore a spúšťaj sa čo najpomalšie (3–5 s). Aj to buduje silu.',
  },
  {
    n: 'Airbike intervaly', cat: 'Vlastná váha', muscles: 'kondícia, celé telo', eq: 'airbike',
    start: { anchor: ['hip', 88, 64], torso: 62, thigh: -25, shin: -110, thigh2: -60, shin2: -75, uarm: -20, farm: 15, uarm2: -45, farm2: 0 },
    end: { anchor: ['hip', 88, 64], torso: 62, thigh: -60, shin: -75, thigh2: -25, shin2: -110, uarm: -45, farm: 0, uarm2: -20, farm2: 15 },
    props: [['circle', 158, 34, 24], ['line', 88, 58, 112, 12], ['line', 112, 12, 150, 92], ['rect', 76, 58, 22, 5], ['circle', 112, 12, 7]],
    how: [
      'Sedadlo nastav tak, aby bola noha dole takmer vystretá.',
      'Šliapaj a zároveň tlač a ťahaj rukoväte.',
      'Interval: 20 s naplno, 40 s voľne. Opakuj 8×.',
      'Na konci 2–3 minúty voľne došliapať.',
    ],
    mistakes: ['Vyletieť naplno hneď v prvom intervale.', 'Hrbenie sa.'],
    tip: 'Prvý raz radšej 5 intervalov – airbike je zradne náročný.',
  },

  // ---------- variácie (nové cviky) ----------
  {
    n: 'Kliky', cat: 'Vlastná váha', muscles: 'hrudník, triceps, stred tela', eq: 'podložka',
    start: { anchor: ['an', 30, 6], torso: 22.7, thigh: -157.3, shin: -157.3, foot: -80, uarm: -90, farm: -90 },
    end: { anchor: ['an', 30, 6], torso: 8, thigh: -172, shin: -172, foot: -80, uarm: -167.8, farm: -43.3 },
    props: [['rect', 10, 0, 180, 2, 1]],
    how: [
      'Dlane polož na zem o niečo širšie ako plecia, nohy natiahni dozadu na špičky.',
      'Telo drž rovno ako dosku – stiahni brucho aj zadok.',
      'Pokrč lakte (smerujú šikmo dozadu) a spusti hrudník takmer k zemi.',
      'Vytlač sa späť hore do vystretých rúk.',
    ],
    mistakes: ['Prepadnuté boky.', 'Lakte roztiahnuté do strán.', 'Len polovičný pohyb.'],
    tip: 'Ak 8 nezvládneš, rob ich s rukami na lavici (čím vyššie, tým ľahšie). Keď dáš 3× 10, polož nohy na lavicu.',
  },
  {
    n: 'Veslovanie s veľkou činkou v predklone', cat: 'Činka', muscles: 'stred chrbta, široký sval, biceps', eq: 'olympijská tyč alebo EZ tyč',
    start: { anchor: ['an', 100, 0], torso: 35, thigh: -44, shin: -85, uarm: -90, farm: -90 },
    end: { anchor: ['an', 100, 0], torso: 35, thigh: -44, shin: -85, uarm: -170, farm: -80 },
    tool: 'bb', props: [],
    how: [
      'Chyť tyč nadhmatom na šírku pliec, kolená mierne pokrč a predkloň sa s rovným chrbtom (trup asi 45°).',
      'Tyč visí pod plecami na vystretých rukách.',
      'Pritiahni tyč k spodnej časti brucha, lakte idú popri tele dozadu, lopatky stiahni.',
      'Pomaly spusti dole – trup sa nehýbe.',
    ],
    mistakes: ['Okrúhly chrbát.', 'Švihanie trupom hore-dole.'],
    tip: 'Začni s prázdnou tyčou (20 kg) alebo EZ tyčou, kým nemáš istý predklon.',
  },
  {
    n: 'Tlak s veľkou činkou nad hlavu', cat: 'Činka', muscles: 'plecia, triceps, stred tela', eq: 'olympijská tyč, silová klietka',
    start: { anchor: ['an', 100, 0], ...STAND, uarm: -70, farm: 100 },
    end: { anchor: ['an', 100, 0], ...STAND, uarm: 88, farm: 92 },
    tool: 'bb', pad: 24, props: [['rect', 62, 0, 4, 146], ['rect', 140, 0, 4, 146]],
    how: [
      'Tyč v klietke nastav do výšky pliec, chyť ju o niečo širšie ako plecia a vyber ju na predné plecia.',
      'Stoj pevne, chodidlá na šírku bokov, stiahni brucho a zadok.',
      'Vytlač tyč rovno nad hlavu – hlavu na chvíľu stiahni dozadu, nech tyč prejde.',
      'Pomaly ju spusti späť na plecia.',
    ],
    mistakes: ['Prehnutie v krížoch.', 'Tyč ide pred hlavou namiesto nad ňu.'],
    tip: 'Je to ťažký cvik – začni s prázdnou tyčou (20 kg).',
  },
  {
    n: 'Bicepsový zdvih na kladke', cat: 'Stroje a kladky', muscles: 'biceps, predlaktie', eq: 'dolná kladka, rovná tyčka',
    start: { anchor: ['an', 95, 0], ...STAND, uarm: -88, farm: -85 },
    end: { anchor: ['an', 95, 0], ...STAND, uarm: -80, farm: 70 },
    tool: 'handle', cable: [138, 10], props: [['rect', 142, 0, 8, 150]],
    how: [
      'Postav sa čelom ku dolnej kladke, chyť tyčku podhmatom, ruky natiahnuté.',
      'Lakte pri tele, vytoč tyčku k hrudníku.',
      'Pomaly ju pusti späť dole – kladka ťahá rovnomerne celý pohyb.',
    ],
    mistakes: ['Švihanie trupom.', 'Lakte idú dopredu.'],
    tip: 'Dobrá variácia k EZ tyči – kladka drží napätie aj dole. Začni s 10–20 kg.',
  },
  {
    n: 'Bulharský drep s jednoručkami', cat: 'Jednoručky', muscles: 'stehná, zadok, rovnováha', eq: 'jednoručky, lavica',
    start: { anchor: ['an', 120, 0], torso: 85, thigh: -75, shin: -95, thigh2: -120, shin2: -177.5, foot2: 180, uarm: -90, farm: -90 },
    end: { anchor: ['an', 120, 0], torso: 80, thigh: -10, shin: -105, thigh2: -114.7, shin2: 119.2, foot2: 180, uarm: -90, farm: -90 },
    tool: 'db', props: [['rect', 25, 30, 55, 5], ['line', 32, 0, 32, 30], ['line', 73, 0, 73, 30]],
    how: [
      'Postav sa asi krok pred lavicu, zadnú nohu polož nártom na lavicu.',
      'Jednoručky drž pri bokoch, trup vzpriamene.',
      'Spusti sa rovno dole, kým predné stehno nie je skoro vodorovne.',
      'Zatlač prednou nohou a vráť sa hore. Sprav opakovania a vymeň nohy.',
    ],
    mistakes: ['Predná noha príliš blízko lavice.', 'Predné koleno padá dovnútra.'],
    tip: 'Najprv bez váhy – je to ťažšie, ako vyzerá. Potom 2× 6–10 kg.',
  },
  {
    n: 'Hip thrust s veľkou činkou', cat: 'Činka', muscles: 'zadok, zadné stehná', eq: 'olympijská tyč, lavica, podložka na tyč',
    start: { anchor: ['sh', 60, 34], torso: 150, thigh: 40, shin: -80, uarm: -57, farm: 0 },
    end: { anchor: ['sh', 60, 34], torso: 180, thigh: 0, shin: -104, uarm: -27, farm: 29.6 },
    tool: 'bb', props: [['rect', 18, 26, 44, 6], ['line', 24, 0, 24, 26], ['line', 56, 0, 56, 26]],
    how: [
      'Sadni si na zem, lopatky opri o okraj lavice. Tyč (s podložkou) polož cez boky.',
      'Chodidlá na zem na šírku bokov, kolená pokrčené.',
      'Zatlač pätami a zdvihni boky, kým telo od pliec po kolená netvorí rovnú líniu. Hore stlač zadok.',
      'Pomaly spusti boky dole.',
    ],
    mistakes: ['Prehnutie v krížoch hore.', 'Tlačenie cez špičky namiesto piat.'],
    tip: 'Začni s prázdnou tyčou, zadok znesie veľa – pridávaj rýchlejšie.',
  },
  {
    n: 'Face pull na kladke', cat: 'Stroje a kladky', muscles: 'zadné plecia, horný chrbát', eq: 'horná kladka, lano',
    start: { anchor: ['an', 85, 0], torso: 88, thigh: -90, shin: -90, uarm: 5, farm: 5 },
    end: { anchor: ['an', 85, 0], torso: 88, thigh: -90, shin: -90, uarm: -175, farm: 30 },
    tool: 'handle', cable: [140, 118], props: [['rect', 144, 0, 8, 150]],
    how: [
      'Kladku nastav do výšky tváre, chyť lano oboma rukami, ustúp, ruky natiahnuté.',
      'Ťahaj lano k tvári, lakte idú do strán a vysoko.',
      'Na konci roztiahni lano a stiahni lopatky, akoby si ukazoval svaly.',
      'Pomaly pusti ruky dopredu.',
    ],
    mistakes: ['Príliš ťažká váha a zakláňanie.', 'Lakte padajú dole.'],
    tip: 'Ľahko a pomaly, 10–20 kg. Skvelé pre zdravé plecia popri tlakoch.',
  },
]

export const byName = Object.fromEntries(EXERCISES.map(e => [e.n, e]))

// Variácie na tie isté svaly (obojsmerné). Pri 🔀 sa vyberie tá, ktorú si najdlhšie nerobil.
const VARIANTS = {
  'Drep s veľkou činkou v klietke': ['Goblet drep s jednoručkou', 'Hack drep', 'Bulharský drep s jednoručkami', 'Leg press'],
  'Bench press': ['Tlaky s jednoručkami na rovnej lavici', 'Tlaky s jednoručkami na šikmej lavici', 'Kliky'],
  'Tlaky s jednoručkami nad hlavu': ['Tlak s veľkou činkou nad hlavu'],
  'Upažovanie s jednoručkami': ['Face pull na kladke'],
  'Tricepsové sťahovanie na kladke': ['Francúzsky tlak s jednoručkou'],
  'Sťahovanie hornej kladky na hrudník': ['Zhyby', 'Veslovanie s jednoručkou v predklone'],
  'Veslovanie na dolnej kladke': ['Veslovanie s jednoručkou v predklone', 'Veslovanie s veľkou činkou v predklone'],
  'Rumunský mŕtvy ťah s veľkou činkou': ['Rumunský mŕtvy ťah s jednoručkami', 'Hip thrust s veľkou činkou'],
  'Hyperextenzie': ['Rumunský mŕtvy ťah s jednoručkami', 'Hip thrust s veľkou činkou'],
  'Krčenie ramien s jednoručkami': ['Face pull na kladke'],
  'Bicepsový zdvih s EZ tyčou': ['Bicepsový zdvih s jednoručkami', 'Kladivové zdvihy s jednoručkami', 'Bicepsový zdvih na kladke'],
  'Leg press': ['Hack drep', 'Goblet drep s jednoručkou', 'Bulharský drep s jednoručkami'],
  'Hack drep': ['Leg press', 'Goblet drep s jednoručkou'],
  'Predkopávanie na stroji': ['Výpady s jednoručkami', 'Bulharský drep s jednoručkami'],
  'Zakopávanie na stroji': ['Rumunský mŕtvy ťah s jednoručkami', 'Hip thrust s veľkou činkou'],
  'Tlaky s jednoručkami na šikmej lavici': ['Tlaky s jednoručkami na rovnej lavici', 'Bench press', 'Kliky'],
  'Zhyby': ['Sťahovanie hornej kladky na hrudník'],
}
const VAR_MAP = {}
for (const [a, list] of Object.entries(VARIANTS)) for (const b of list) {
  (VAR_MAP[a] ||= new Set()).add(b); (VAR_MAP[b] ||= new Set()).add(a)
}
/** Variácie cviku (len cviky, ktoré majú návod), v poradí ako sú uvedené. */
export const variantsOf = n => [...(VAR_MAP[n] || [])].filter(v => v !== n && byName[v])
/** Priame variácie z plánu (na 🔀 zápis) – ak nie sú, použije všetky. */
export const planVariantsOf = n => (VARIANTS[n] || []).filter(v => byName[v])

export const REST = [
  ['Oddych medzi tréningami', '3 tréningy týždenne a medzi nimi aspoň 1 deň oddychu (napr. po–st–pi). Ten istý sval potrebuje asi 48 hodín, kým sa zotaví – svaly rastú počas oddychu, nie počas cvičenia.'],
  ['Spánok', '7–9 hodín denne. Málo spánku = slabší výkon, horšia regenerácia a väčšia chuť na sladké.'],
  ['Aktívny oddych', 'V deň oddychu je v pohode prechádzka, bicykel alebo 10–15 minút strečingu. Ťažký tréning nie.'],
  ['Kedy pridať deň voľna', 'Keď si stále unavený, bolia ťa kĺby alebo ti výkon klesá dva tréningy po sebe. Raz za 6–8 týždňov si môžeš dať ľahší týždeň (o tretinu nižšie váhy).'],
  ['Svalovica vs. bolesť', 'Svalovica 1–2 dni po tréningu je normálna a nie je dôvod netrénovať. Ostrá bolesť v kĺbe alebo pri pohybe áno – vtedy cvik vynechaj.'],
]
export const FOOD = [
  ['Bielkoviny', 'Asi 1,6–2 g na kg telesnej váhy denne (pri 80 kg je to 130–160 g). Rozdeľ ich do 3–4 jedál: mäso, ryby, vajcia, tvaroh, skyr, syr, strukoviny; proteín je len pohodlný doplnok.'],
  ['Koľko jesť', 'Na naberanie svalov jedz o trochu viac, ako spáliš (+200–300 kcal), na chudnutie o trochu menej (−300–500 kcal). Raz týždenne sa ráno odváž a zapíš do Mier – podľa trendu uprav jedlo.'],
  ['Pred a po tréningu', '2–3 hodiny pred tréningom normálne jedlo so sacharidmi a bielkovinami (ryža, cestoviny, pečivo + mäso či vajcia). Po tréningu do pár hodín jedlo s bielkovinami.'],
  ['Pitie', '2–3 litre vody denne, na tréning fľaša. Sladené nápoje a alkohol obmedz – alkohol zhoršuje regeneráciu.'],
  ['Zelenina a ovocie', 'Ku každému jedlu niečo zelené alebo ovocie – vláknina, vitamíny a lepší pocit sýtosti.'],
  ['Doplnky', 'Nepotrebuješ ich. Najlepšie overený je kreatín (3–5 g denne, každý deň). Ostatné až keď je v poriadku jedlo a spánok.'],
]
