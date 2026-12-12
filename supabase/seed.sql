-- Počiatočné dáta prenesené z Claude denníka (29. 11. 2026). Ukážkové záznamy sú vynechané.
-- 1) Sem doplň e-maily, s ktorými sa budete prihlasovať:
insert into public.allowed_emails (email) values
  ('adrianek@example.com'),
  ('martinek@example.com'),
  ('patrik@example.com')
on conflict do nothing;

insert into public.people (name, color) values
  ('Adriánek', '#2340ff'),
  ('Martínek', '#f2482a'),
  ('Patrik',   '#10a99b')
on conflict (name) do update set color = excluded.color;

insert into public.workouts (date, who, type, minutes, intensity, exercises, note) values
  ('2026-11-29', array['Adriánek','Martínek'], 'Silový', 60, 'Stredná',
   '[{"n":"Tricepsové sťahovanie na kladke","s":"","r":"","kg":""},
     {"n":"Krčenie ramien s jednoručkami","s":"","r":"","kg":""},
     {"n":"Hyperextenzie","s":"","r":"","kg":""}]'::jsonb,
   'Trvanie a série doplniť');

insert into public.plans (id, data) values ('main', $json$
{
  "version": 2,
  "title": "Plán pre Solospace Gym, Provazníkova 40, Brno",
  "intro": "3 tréningy týždenne (napr. po, st, pi), medzi nimi deň oddychu. Cvičíte spolu rovnaké cviky, každý so svojou váhou. Pri väčšine cvikov 8–10 opakovaní – keď zvládneš všetky série po 10, pridaj váhu a začni znova od 8. Rezervovaný čas zahŕňa aj prezlečenie a sprchu, preto je každý deň na zhruba 50 minút cvičenia. Začnite 5 minútami na airbiku.",
  "days": [
    {
      "name": "Deň A: hrudník, ramená, triceps",
      "focus": "Klietka, jednoručky, kladka",
      "type": "Silový",
      "minutes": 50,
      "ex": [
        {
          "n": "Drep s veľkou činkou v klietke",
          "s": "4",
          "r": "8–10",
          "tip": "Bezpečnostné ramená nastavte tesne pod spodnú polohu drepu."
        },
        {
          "n": "Bench press",
          "s": "4",
          "r": "8–10",
          "tip": "V klietke s bezpečnostnými ramenami, druhý istí."
        },
        {
          "n": "Tlaky s jednoručkami nad hlavu",
          "s": "3",
          "r": "8–10",
          "tip": "V sede na polohovateľnej lavici."
        },
        {
          "n": "Upažovanie s jednoručkami",
          "s": "3",
          "r": "8–10",
          "tip": "Ľahká váha, bez švihu."
        },
        {
          "n": "Tricepsové sťahovanie na kladke",
          "s": "3",
          "r": "8–10",
          "tip": "Horná kladka, lakte pri tele."
        },
        {
          "n": "Plank",
          "s": "3",
          "r": "40 s"
        }
      ]
    },
    {
      "name": "Deň B: chrbát a biceps",
      "focus": "Kladky, hyperextenzia, hrazda",
      "type": "Silový",
      "minutes": 50,
      "ex": [
        {
          "n": "Sťahovanie hornej kladky na hrudník",
          "s": "4",
          "r": "8–10",
          "tip": "Ťahaj lakťami dole, hrudník hore."
        },
        {
          "n": "Veslovanie na dolnej kladke",
          "s": "3",
          "r": "8–10",
          "tip": "Na konci pohybu stiahni lopatky."
        },
        {
          "n": "Rumunský mŕtvy ťah s veľkou činkou",
          "s": "3",
          "r": "8–10",
          "tip": "Rovný chrbát, zadok tlač dozadu."
        },
        {
          "n": "Hyperextenzie",
          "s": "3",
          "r": "8–10",
          "tip": "Hore len po rovnú líniu tela. Keď je 10 ľahké, drž kotúč na hrudi."
        },
        {
          "n": "Krčenie ramien s jednoručkami",
          "s": "3",
          "r": "8–10",
          "tip": "Jednoručky majú až do 35 kg."
        },
        {
          "n": "Bicepsový zdvih s EZ tyčou",
          "s": "3",
          "r": "8–10"
        }
      ]
    },
    {
      "name": "Deň C: nohy a kondícia",
      "focus": "Leg press, hack drep, airbike",
      "type": "HIIT / Kruhový",
      "minutes": 50,
      "ex": [
        {
          "n": "Leg press",
          "s": "3",
          "r": "8–10"
        },
        {
          "n": "Hack drep",
          "s": "3",
          "r": "8–10",
          "tip": "Na tom istom stroji ako leg press."
        },
        {
          "n": "Predkopávanie na stroji",
          "s": "3",
          "r": "8–10"
        },
        {
          "n": "Zakopávanie na stroji",
          "s": "3",
          "r": "8–10"
        },
        {
          "n": "Tlaky s jednoručkami na šikmej lavici",
          "s": "3",
          "r": "8–10"
        },
        {
          "n": "Zhyby",
          "s": "3",
          "r": "max",
          "tip": "Kto ešte nezvládne, robí pomalé spúšťanie zhora."
        },
        {
          "n": "Airbike intervaly",
          "s": "8",
          "r": "20 s naplno / 40 s voľne"
        }
      ]
    }
  ],
  "rules": [
    "Opakovania 8–10 (dvojitá progresia): s rovnakou váhou pridávaj opakovania. Keď zvládneš všetky série po 10, nabudúce pridaj 2,5 kg a začni znova od 8. Appka ti to pri zápise predvyplní.",
    "Pri každom cviku si zapíšte váhu a opakovania – bez toho appka nevie poradiť, kedy pridať.",
    "Posledné 1–2 opakovania majú byť ťažké, ale technicky čisté. Ak sa pohyb kazí, uber.",
    "Medzi sériami 1,5–2 minúty. Keď cvičí jeden, druhý oddychuje alebo istí.",
    "Medzi tréningami aspoň 1 deň oddychu (napr. po–st–pi). Appka ti v Prehľade ukáže, či je dnes tréning alebo oddych.",
    "Keď vás cviky omrzia, dajte 🔀 Zapísať s variáciami – vymení cviky za iné na tie isté svaly.",
    "Rezervácia beží aj počas prezliekania a sprchy, nechajte si na to 10 minút.",
    "Uterák je v gyme povinný a PIN nájdete v účte cez Zobraziť PIN 24 hodín pred termínom.",
    "Kardio je tam len airbike, bežecký pás ani veslo nemajú."
  ]
}
$json$::jsonb)
on conflict (id) do update set data = excluded.data;
