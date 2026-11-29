-- ============================================================
-- SMS PRO V1 - Migration 0002 : scolarite, pedagogie, vie scolaire
-- ============================================================

-- ---------- Classes & matieres ----------
create table public.niveaux (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  libelle text not null,
  ordre int not null,
  unique (etablissement_id, libelle)
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  niveau_id uuid not null references public.niveaux(id) on delete restrict,
  libelle text not null,
  capacite int not null default 40,
  tuteur_profile_id uuid references public.profiles(id) on delete set null,
  unique (annee_id, libelle)
);

create table public.matieres (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  libelle text not null,
  coefficient numeric(4,2) not null default 1 check (coefficient > 0),
  unique (etablissement_id, libelle)
);

create table public.affectations_enseignant (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  classe_id uuid not null references public.classes(id) on delete cascade,
  matiere_id uuid not null references public.matieres(id) on delete cascade,
  active boolean not null default true,
  unique (annee_id, profile_id, classe_id, matiere_id)
);

-- ---------- Emploi du temps (anti-chevauchement en DB) ----------
create table public.creneaux (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  classe_id uuid not null references public.classes(id) on delete cascade,
  matiere_id uuid references public.matieres(id) on delete set null,
  enseignant_id uuid references public.profiles(id) on delete set null,
  salle text,
  jour int not null check (jour between 1 and 7),
  heure_debut time not null,
  heure_fin time not null,
  check (heure_fin > heure_debut),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.creneaux (annee_id, classe_id, jour);

-- Exclusion : pas de chevauchement pour la meme classe
alter table public.creneaux add constraint no_overlap_classe
  exclude using gist (
    classe_id with =,
    jour with =,
    tsrange(heure_debut, heure_fin) with &&
  );
create unique index no_overlap_enseignant on public.creneaux (enseignant_id, jour, heure_debut)
  where enseignant_id is not null;
-- NB : le chevauchement enseignant complet est verifie applicativement via @sms/core
-- et par contrainte d'exclusion ci-dessous (btree_gist requis).

create extension if not exists btree_gist;
alter table public.creneaux add constraint no_overlap_enseignant_excl
  exclude using gist (
    enseignant_id with =,
    jour with =,
    tsrange(heure_debut, heure_fin) with &&
  ) where (enseignant_id is not null);

-- ---------- Eleves & responsables legaux ----------
create table public.eleves (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  matricule text not null,
  nom text not null,
  prenom text not null,
  date_naissance date,
  sexe char(1) check (sexe in ('M','F')),
  photo_url text,
  statut text not null default 'actif' check (statut in ('prospect','candidat','inscrit','archive','sorti')),
  created_at timestamptz not null default now(),
  unique (etablissement_id, matricule)
);

create table public.responsables_legaux (
  id uuid primary key default gen_random_uuid(),
  eleve_id uuid not null references public.eleves(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  type_responsable text not null default 'principal' check (type_responsable in ('principal','secondaire')),
  lien_parente text,
  statut_acces text not null default 'aucun' check (statut_acces in ('aucun','demande','approuve','revoque')),
  unique (eleve_id, type_responsable)
);

-- ---------- Admissions / inscriptions ----------
create table public.candidatures (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  eleve_id uuid references public.eleves(id) on delete set null,
  nom_candidat text not null,
  classe_cible_id uuid references public.classes(id) on delete set null,
  pieces_qualifiees boolean not null default false,
  decision text check (decision in ('en_attente','acceptee','refusee','liste_attente')),
  decided_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.inscriptions (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  eleve_id uuid not null references public.eleves(id) on delete cascade,
  classe_id uuid references public.classes(id) on delete set null,
  statut text not null default 'active' check (statut in ('active','ajustee','annulee','sortie')),
  date_inscription date not null default current_date,
  created_at timestamptz not null default now(),
  unique (annee_id, eleve_id)
);

-- ---------- Presences ----------
create table public.pointages_presence (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  creneau_id uuid references public.creneaux(id) on delete set null,
  eleve_id uuid not null references public.eleves(id) on delete cascade,
  date_pointage date not null,
  statut statut_presence not null,
  minutes_retard int check (minutes_retard > 0),
  saisi_par uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (eleve_id, date_pointage, creneau_id)
);
alter table public.pointages_presence
  add constraint retard_minutes check (statut <> 'retard' or minutes_retard is not null);

create table public.justifications (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  pointage_id uuid not null references public.pointages_presence(id) on delete cascade,
  motif text not null check (length(btrim(motif)) > 0),
  statut text not null default 'en_attente' check (statut in ('en_attente','acceptee','refusee')),
  demande_par uuid references public.profiles(id) on delete set null,
  decide_par uuid references public.profiles(id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (pointage_id, statut)
);

-- ---------- Pedagogie : evaluations, notes, bulletins ----------
create table public.evaluations (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  classe_id uuid not null references public.classes(id) on delete cascade,
  matiere_id uuid not null references public.matieres(id) on delete cascade,
  periode text not null check (periode in ('T1','T2','T3')),
  coefficient numeric(4,2) not null default 1 check (coefficient > 0),
  date_evaluation date,
  publiee boolean not null default false,
  visa_valide boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  eleve_id uuid not null references public.eleves(id) on delete cascade,
  valeur numeric(5,2) not null check (valeur between 0 and 20),
  annee_scolaire text not null,
  revision int not null default 1,
  saisi_par uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (evaluation_id, eleve_id)
);

create table public.bulletins (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  eleve_id uuid not null references public.eleves(id) on delete cascade,
  periode text not null check (periode in ('T1','T2','T3')),
  moyenne numeric(5,2),
  publie boolean not null default false,
  archive boolean not null default false,
  published_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  unique (annee_id, eleve_id, periode)
);

-- Ajustement d'inscription : refuse si un bulletin de l'annee est publie/archive
create or replace function public.verifier_ajustement_inscription() returns trigger
language plpgsql as $$
begin
  if exists (
    select 1 from public.bulletins b
    where b.annee_id = new.annee_id and b.eleve_id = new.eleve_id and (b.publie or b.archive)
  ) then
    raise exception 'Ajustement refuse : un bulletin publie existe deja pour cet eleve et cette annee.';
  end if;
  return new;
end $$;
create trigger trg_ajustement_inscription before update of statut on public.inscriptions
  for each row when (old.statut = 'active' and new.statut in ('ajustee','annulee','sortie'))
  execute function public.verifier_ajustement_inscription();

-- Cloture pedagogique : activation uniquement par le Directeur general (verifie aussi cote app)
create table public.clotures_pedagogiques (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  annee_id uuid not null references public.annees_scolaires(id) on delete cascade,
  activee_par uuid not null references public.profiles(id) on delete set null,
  activee_at timestamptz not null default now(),
  unique (annee_id)
);

-- Devoirs
create table public.devoirs (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  classe_id uuid not null references public.classes(id) on delete cascade,
  matiere_id uuid not null references public.matieres(id) on delete cascade,
  auteur_id uuid not null references public.profiles(id) on delete cascade,
  titre text not null,
  consigne text,
  date_remise date,
  publie boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.rendus_devoirs (
  id uuid primary key default gen_random_uuid(),
  devoir_id uuid not null references public.devoirs(id) on delete cascade,
  eleve_id uuid not null references public.eleves(id) on delete cascade,
  fichier_url text,
  rendu_at timestamptz not null default now(),
  note numeric(5,2) check (note between 0 and 20),
  corrige_at timestamptz,
  corrige_par uuid references public.profiles(id) on delete set null,
  unique (devoir_id, eleve_id)
);
