-- Un projet sans lien est enregistré avec link = null.
--
-- Avant, l'absence de lien était stockée en "#", ce qui donnait des cartes
-- cliquables menant nulle part. Le site lit encore "#" comme une absence de
-- lien : cette migration peut passer avant ou après le déploiement du code.
-- Chaque instruction est sans effet si elle a déjà été appliquée.

alter table public.projects alter column link drop not null;
alter table public.projects alter column link drop default;

update public.projects
set link = null
where link is not null and btrim(link) in ('', '#');
