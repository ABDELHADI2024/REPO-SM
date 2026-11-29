-- ============================================================
-- SMS PRO V1 - Migration 0003 : finance scolaire, services, RH,
-- communication. NB : finance SaaS = schema separe (0004).
-- ============================================================

-- ---------- Finance scolaire ----------
create table public.tarifs (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  libelle text not null,
  montant numeric(12,2) not null check (montant >= 0),
  periodicite text not null default 'annuel' check (periodicite in ('mensuel','trimestriel','annuel')),
  unique (annee_id, libelle)
);

create table public.echeances (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  eleve_id uuid not null references public.eleves(id) on delete cascade,
  tarif_id uuid not null references public.tarifs(id) on delete restrict,
  montant numeric(12,2) not null check (montant >= 0),
  montant_paye numeric(12,2) not null default 0,
  date_echeance date not null,
  statut statut_echeance not null default 'en_attente',
  created_at timestamptz not null default now()
);
-- REGLE HISTORIQUE : aucune facture en double pour le meme tarif/eleve (hors annulees)
create unique index no_double_echeance on public.echeances (eleve_id, tarif_id)
  where statut <> 'annulee';

create table public.encaissements (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  echeance_id uuid not null references public.echeances(id) on delete restrict,
  montant numeric(12,2) not null check (montant > 0),
  mode text not null check (mode in ('especes','cheque','virement','carte')),
  recu_numero text,
  encaisse_par uuid not null references public.profiles(id) on delete set null,
  encaisse_at timestamptz not null default now(),
  remise_id uuid
);

create table public.remises_banque (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  reference text not null,
  montant numeric(12,2) not null,
  date_remise date not null default current_date,
  unique (etablissement_id, reference)
);
alter table public.encaissements
  add constraint fk_encaissement_remise foreign key (remise_id) references public.remises_banque(id);

create table public.ecritures_comptables (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  journal text not null,
  date_ecriture date not null default current_date,
  libelle text not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.lignes_ecriture (
  id uuid primary key default gen_random_uuid(),
  ecriture_id uuid not null references public.ecritures_comptables(id) on delete cascade,
  compte text not null,
  debit numeric(12,2) not null default 0 check (debit >= 0),
  credit numeric(12,2) not null default 0 check (credit >= 0),
  check (not (debit > 0 and credit > 0))
);
-- REGLE HISTORIQUE : ecriture equilibree (somme debit = somme credit)
create or replace function public.verifier_ecriture_equilibree() returns trigger
language plpgsql as $$
declare d numeric; c numeric;
begin
  select coalesce(sum(debit),0), coalesce(sum(credit),0)
    into d, c from public.lignes_ecriture where ecriture_id = new.ecriture_id;
  if round(d,2) <> round(c,2) then
    raise exception 'Ecriture desequilibree : debit % != credit %', d, c;
  end if;
  return new;
end $$;
create constraint trigger trg_ecriture_equilibree
  after insert on public.lignes_ecriture deferrable initially deferred
  for each row execute function public.verifier_ecriture_equilibree();

-- ---------- Transport ----------
create table public.vehicules (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  immatriculation text not null,
  capacite int not null check (capacite > 0),
  itineraire text,
  unique (etablissement_id, immatriculation)
);

create table public.affectations_transport (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  vehicule_id uuid not null references public.vehicules(id) on delete cascade,
  eleve_id uuid not null references public.eleves(id) on delete cascade,
  active boolean not null default true
);
-- un seul vehicule actif par eleve
create unique index un_seul_vehicule_actif on public.affectations_transport (eleve_id) where active;

-- capacite verifiee applicativement (@sms/core) et par trigger
create or replace function public.verifier_capacite_transport() returns trigger
language plpgsql as $$
declare cap int; pris int;
begin
  select capacite into cap from public.vehicules where id = new.vehicule_id;
  select count(*) into pris from public.affectations_transport
    where vehicule_id = new.vehicule_id and active and id <> new.id;
  if new.active and pris >= cap then
    raise exception 'Capacite atteinte (%) pour ce vehicule.', cap;
  end if;
  return new;
end $$;
create trigger trg_capacite_transport before insert or update on public.affectations_transport
  for each row execute function public.verifier_capacite_transport();

create table public.points_transport (
  id bigserial primary key,
  affectation_id uuid not null references public.affectations_transport(id) on delete cascade,
  date_pointage date not null,
  sens text not null check (sens in ('montee','descente')),
  heure time not null default current_time,
  unique (affectation_id, date_pointage, sens)
);

-- ---------- Restauration ----------
create table public.repas (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  eleve_id uuid not null references public.eleves(id) on delete cascade,
  date_repas date not null,
  formule text not null default 'standard' check (formule in ('standard','speciale')),
  pointe boolean not null default false,
  unique (eleve_id, date_repas) -- REGLE HISTORIQUE : pas de doublon eleve/date
);

-- ---------- Bibliotheque ----------
create table public.livres (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  titre text not null,
  auteur text,
  exemplaires_total int not null check (exemplaires_total >= 0),
  exemplaires_empruntes int not null default 0,
  check (exemplaires_empruntes between 0 and exemplaires_total)
);

create table public.emprunts_livres (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  livre_id uuid not null references public.livres(id) on delete cascade,
  emprunteur_profile_id uuid references public.profiles(id) on delete set null,
  date_emprunt date not null default current_date,
  date_retour_prevue date not null,
  date_retour_reelle date,
  unique (livre_id, emprunteur_profile_id, date_emprunt)
);

-- ---------- Personnel & RH ----------
create table public.personnel (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  nom text not null,
  prenom text not null,
  poste text,
  date_embauche date,
  statut text not null default 'actif' check (statut in ('actif','conge','suspendu','sorti'))
);

create table public.contrats (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  personnel_id uuid not null references public.personnel(id) on delete cascade,
  type_contrat text not null check (type_contrat in ('CDI','CDD','vacataire','stage')),
  date_debut date not null,
  date_fin date,
  salaire_base numeric(12,2),
  archive boolean not null default false
);

create table public.conges (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  personnel_id uuid not null references public.personnel(id) on delete cascade,
  date_debut date not null,
  date_fin date not null,
  motif text,
  statut text not null default 'en_attente' check (statut in ('en_attente','approuvee','refusee')),
  -- REGLE HISTORIQUE : approbateur distinct du demandeur
  demande_par uuid not null references public.profiles(id) on delete set null,
  approbateur uuid references public.profiles(id) on delete set null,
  check (date_fin >= date_debut)
);

-- ---------- Communication ----------
create table public.messages_internes (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  expediteur_id uuid not null references public.profiles(id) on delete cascade,
  sujet text not null,
  corps text not null,
  created_at timestamptz not null default now()
);

create table public.messages_destinataires (
  message_id uuid not null references public.messages_internes(id) on delete cascade,
  destinataire_id uuid not null references public.profiles(id) on delete cascade,
  lu_at timestamptz,
  primary key (message_id, destinataire_id)
);

create table public.annonces (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  auteur_id uuid not null references public.profiles(id) on delete cascade,
  titre text not null,
  corps text not null,
  publiee boolean not null default false,
  publiee_at timestamptz,
  created_at timestamptz not null default now()
);

-- Notifications automatiques (devoirs publies, absences publiees, etc.)
create table public.notifications (
  id bigserial primary key,
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  destinataire_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  titre text not null,
  corps text,
  lu boolean not null default false,
  canal text not null default 'app' check (canal in ('app','email','push')),
  created_at timestamptz not null default now()
);
create index on public.notifications (destinataire_id, lu, created_at desc);

-- Exemple de notification automatique : devoir publie -> portail familial
create or replace function public.notifier_devoir_publie() returns trigger
language plpgsql as $$
declare e record;
begin
  if new.publie and (tg_op = 'INSERT' or not old.publie) then
    for e in
      select distinct rl.profile_id as parent_id
      from public.inscriptions i
      join public.responsables_legaux rl on rl.eleve_id = i.eleve_id and rl.statut_acces = 'approuve'
      where i.annee_id = (select annee_id from public.classes where id = new.classe_id)
        and i.statut = 'active'
    loop
      insert into public.notifications (etablissement_id, destinataire_id, type, titre, corps)
      values (new.etablissement_id, e.parent_id, 'devoir', 'Nouveau devoir publie', new.titre);
    end loop;
  end if;
  return new;
end $$;
create trigger trg_notifier_devoir after update of publie on public.devoirs
  for each row execute function public.notifier_devoir_publie();
