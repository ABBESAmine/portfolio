-- is_admin() : l'utilisateur connecté est-il dans public.admin_users ?
--
-- Les règles d'écriture de skills, experiences et projects (« ALL » avec
-- is_admin()) en dépendent. admin_users a RLS activée sans aucune règle, et
-- c'est voulu : la liste des admins ne doit pas être lisible par l'API. Une
-- fonction qui tourne avec les droits de l'appelant n'y voyait donc aucune
-- ligne, et tous les ajouts répondaient 403 (42501, « new row violates
-- row-level security policy »).
--
-- SECURITY DEFINER la fait tourner avec les droits de son propriétaire, qui
-- passe outre la RLS d'admin_users. search_path vide : chaque nom est qualifié
-- par son schéma, pour qu'un objet homonyme créé ailleurs ne soit jamais pris.
--
-- Appliqué à la main dans le SQL Editor le 16/12/2026 ; définition relue avec
-- pg_get_functiondef. Ne pas ajouter de règle de lecture sur admin_users.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.admin_users a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$function$;
