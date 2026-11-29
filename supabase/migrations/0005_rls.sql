-- ============================================================
-- SMS PRO V1 - Migration 0005 : Row Level Security
-- Principe : RLS sur TOUTES les tables exposees. Un utilisateur
-- n'accede qu'aux lignes de ses etablissements avec affectation
-- active. Les fonctions SaaS n'accedent qu'au schema saas.
-- ============================================================

-- Fonction helper : etablissements accessibles a l'utilisateur courant
create or replace function public.mes_etablissements() returns setof uuid
language sql stable security definer set search_path = public as $$
  select etablissement_id from public.affectations
  where profile_id = public.auth_uid() and active;
$$;

create or replace function public.a_fonction(p_etab uuid, p_fonction text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.affectations
    where profile_id = public.auth_uid() and etablissement_id = p_etab
      and fonction_cle = p_fonction and active
  ) or exists (
    select 1 from public.affectations a join public.fonctions f on f.cle = a.fonction_cle
    where a.profile_id = public.auth_uid() and a.active and f.cle = 'super_admin'
  );
$$;

create or replace function public.est_super_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.affectations a join public.fonctions f on f.cle = a.fonction_cle
    where a.profile_id = public.auth_uid() and a.active and f.est_saas and f.cle = 'super_admin'
  );
$$;

-- ---------- Profiles ----------
alter table public.profiles enable row level security;
create policy profiles_self_select on public.profiles for select
  using (id = public.auth_uid() or public.est_super_admin());
create policy profiles_self_update on public.profiles for update
  using (id = public.auth_uid());
create policy profiles_insert_self on public.profiles for insert
  with check (id = public.auth_uid());

-- ---------- Gouvernance ----------
alter table public.etablissements enable row level security;
create policy etab_select on public.etablissements for select
  using (id in (select public.mes_etablissements()) or public.est_super_admin());
create policy etab_write on public.etablissements for all
  using (public.a_fonction(id, 'proprietaire') or public.a_fonction(id, 'directeur_general'))
  with check (public.a_fonction(id, 'proprietaire') or public.a_fonction(id, 'directeur_general'));

alter table public.affectations enable row level security;
create policy aff_select on public.affectations for select
  using (profile_id = public.auth_uid()
    or etablissement_id in (select public.mes_etablissements())
    or public.est_super_admin());
create policy aff_manage on public.affectations for all
  using (etablissement_id in (select public.mes_etablissements())
      and (public.a_fonction(etablissement_id,'proprietaire') or public.a_fonction(etablissement_id,'directeur_general')))
  with check (etablissement_id in (select public.mes_etablissements())
      and (public.a_fonction(etablissement_id,'proprietaire') or public.a_fonction(etablissement_id,'directeur_general')));

alter table public.fonctions enable row level security;
create policy fonctions_read on public.fonctions for select using (true);
alter table public.fonctions_etablissement enable row level security;
create policy fonctions_etab on public.fonctions_etablissement for all
  using (etablissement_id in (select public.mes_etablissements()))
  with check (etablissement_id in (select public.mes_etablissements()));
alter table public.permissions enable row level security;
create policy permissions_read on public.permissions for select using (true);

alter table public.journal_audit enable row level security;
create policy audit_select on public.journal_audit for select
  using (etablissement_id in (select public.mes_etablissements()) or public.est_super_admin());
create policy audit_insert on public.journal_audit for insert
  with check (etablissement_id in (select public.mes_etablissements()));

-- ---------- Modele generique : tables liees a un etablissement ----------
do $$
declare t text;
begin
  foreach t in array array[
    'annees_scolaires','niveaux','classes','matieres','affectations_enseignant',
    'creneaux','eleves','responsables_legaux','candidatures','inscriptions',
    'pointages_presence','justifications','evaluations','notes','bulletins',
    'clotures_pedagogiques','devoirs',
    'tarifs','echeances','encaissements','remises_banque','ecritures_comptables',
    'vehicules','affectations_transport','points_transport','repas','livres','emprunts_livres',
    'personnel','contrats','conges','messages_internes','annonces','notifications'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format($f$
      create policy %I_isolation on public.%I for all
        using (etablissement_id in (select public.mes_etablissements()))
        with check (etablissement_id in (select public.mes_etablissements()))
    $f$, t, t);
  end loop;
end $$;

-- ---------- Policies fines supplementaires ----------
-- Les parents approuves voient leurs enfants
create policy parent_voir_enfants on public.eleves for select
  using (id in (
    select rl.eleve_id from public.responsables_legaux rl
    where rl.profile_id = public.auth_uid() and rl.statut_acces = 'approuve'
  ));
create policy parent_voir_bulletins on public.bulletins for select
  using (eleve_id in (
    select rl.eleve_id from public.responsables_legaux rl
    where rl.profile_id = public.auth_uid() and rl.statut_acces = 'approuve'
  ));

-- Tables sans etablissement_id : policies dediees
alter table public.rendus_devoirs enable row level security;
create policy rendus_select on public.rendus_devoirs for select
  using (exists (
    select 1 from public.devoirs d
    where d.id = devoir_id
      and (d.etablissement_id in (select public.mes_etablissements())
        or eleve_id in (
          select rl.eleve_id from public.responsables_legaux rl
          where rl.profile_id = public.auth_uid() and rl.statut_acces = 'approuve'
        ))
  ));
create policy rendus_write on public.rendus_devoirs for insert
  with check (exists (
    select 1 from public.devoirs d where d.id = devoir_id
      and d.etablissement_id in (select public.mes_etablissements())
  ));

alter table public.lignes_ecriture enable row level security;
create policy lignes_select on public.lignes_ecriture for select
  using (exists (
    select 1 from public.ecritures_comptables e
    where e.id = ecriture_id
      and e.etablissement_id in (select public.mes_etablissements())
  ));
create policy lignes_write on public.lignes_ecriture for insert
  with check (exists (
    select 1 from public.ecritures_comptables e
    where e.id = ecriture_id
      and e.etablissement_id in (select public.mes_etablissements())
  ));

alter table public.messages_destinataires enable row level security;
create policy msg_dest_select on public.messages_destinataires for select
  using (destinataire_id = public.auth_uid()
    or exists (
      select 1 from public.messages_internes m
      where m.id = message_id
        and (m.expediteur_id = public.auth_uid()
          or m.etablissement_id in (select public.mes_etablissements()))
    ));
create policy msg_dest_update on public.messages_destinataires for update
  using (destinataire_id = public.auth_uid())
  with check (destinataire_id = public.auth_uid());

-- ---------- Schema SaaS : reserve aux fonctions plateforme ----------
alter table saas.prospects enable row level security;
create policy saas_prospects on saas.prospects for all
  using (public.est_super_admin()) with check (public.est_super_admin());
alter table saas.offres enable row level security;
create policy saas_offres_read on saas.offres for select using (true);
alter table saas.abonnements enable row level security;
create policy saas_abonnements_admin on saas.abonnements for all
  using (public.est_super_admin()) with check (public.est_super_admin());
alter table saas.factures_saas enable row level security;
create policy saas_factures_admin on saas.factures_saas for all
  using (public.est_super_admin()) with check (public.est_super_admin());
alter table saas.paiements_saas enable row level security;
create policy saas_paiements_admin on saas.paiements_saas for all
  using (public.est_super_admin()) with check (public.est_super_admin());
alter table saas.tickets_support enable row level security;
create policy saas_tickets on saas.tickets_support for all
  using (profile_id = public.auth_uid() or public.est_super_admin())
  with check (profile_id = public.auth_uid() or public.est_super_admin());

-- ---------- Storage : documents etablissement ----------
insert into storage.buckets (id, name, public) values ('documents','documents',false) on conflict do nothing;
create policy storage_etab_select on storage.objects for select
  using (bucket_id = 'documents' and ((storage.foldername(name))[1])::uuid in (select public.mes_etablissements()));
create policy storage_etab_write on storage.objects for insert
  with check (bucket_id = 'documents' and ((storage.foldername(name))[1])::uuid in (select public.mes_etablissements()));
