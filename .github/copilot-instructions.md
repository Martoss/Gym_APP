Kompletný kontext projektu je v súbore `CLAUDE.md` v koreni repozitára – riaď sa ním.
Skrátene: slovenská PWA na zapisovanie tréningov pre partiu (Adriánek, Martínek, Patrik), Vite + vanilla JS + Supabase
(schéma v `supabase/schema.sql`, RLS cez `allowed_emails`, realtime). Referenčné UI a logika: `reference/claude-artifact.html`.
Nikdy nepoužívaj service_role kľúč vo frontende, texty nechaj po slovensky, text z DB escapuj.
