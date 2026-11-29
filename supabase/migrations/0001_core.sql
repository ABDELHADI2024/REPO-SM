-- ============================================================
-- SMS PRO V1 - Migration 0001 : socle multi-etablissements
-- SGBD : Supabase PostgreSQL 15+. Executive avec supabase db push.
-- ============================================================

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- ---------- Types communs ----------
create type statut_presence as enum ('present','absent','retard','autorisation_sortie');
create type statut_echeance as enum ('en_attente','payee','partielle','annulee');

-- ---------- Helpers auth.uid ----------
create or replace function public.auth_uid() returns uuid
language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;

-- ---------- Referentiel plateforme (super admin) ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nom_complet text not null,
  email text not null unique,
  telephone text,
  locale text not null default 'fr' check (locale in ('fr','ar','en')),
  actif boolean not null default true,
  mfa_requis boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.proprietaires (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  raison_sociale text not null,
  created_at timestamptz not null default now()
);

create table public.groupes_scolaires (
  id uuid primary key default gen_random_uuid(),
  proprietaire_id uuid not null references public.proprietaires(id) on delete cascade,
  nom text not null,
  created_at timestamptz not null default now()
);

-- ---------- Etablissements ----------
create table public.etablissements (
  id uuid primary key default gen_random_uuid(),
  groupe_id uuid references public.groupes_scolaires(id) on delete set null,
  nom text not null,
  code text not null unique,
  adresse text,
  ville text,
  pays text default 'MA',
  logo_url text,
  couleur_primaire text not null default '#0f766e',
  couleur_secondaire text not null default '#f59e0b',
  devise text not null default 'MAD',
  fuseau text not null default 'Africa/Casablanca',
  actif boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.annees_scolaires (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  libelle text not null check (libelle ~ '^[0-9]{4}-[0-9]{4}$'),
  date_debut date not null,
  date_fin date not null,
  active boolean not null default false,
  cloturee boolean not null default false,
  unique (etablissement_id, libelle),
  check (date_fin > date_debut)
);

-- ---------- Gouvernance : fonctions, affectations, permissions ----------
create table public.fonctions (
  cle text primary key,
  libelle text not null,
  pere text references public.fonctions(cle) on delete set null,
  est_saas boolean not null default false, -- fonction de plateforme (jamais finance scolaire)
  systeme boolean not null default false,  -- non supprimable
  created_at timestamptz not null default now()
);

insert into public.fonctions (cle, libelle, est_saas, systeme) values
  ('super_admin','Super Admin',true,true),
  ('proprietaire','Proprietaire',false,true),
  ('directeur_general','Directeur general',false,true),
  ('direction_pedagogique','Direction pedagogique',false,true),
  ('administration','Administration scolaire',false,true),
  ('secretariat','Secretariat',false,false),
  ('resp_paiement','Responsable Paiement',false,false),
  ('caissier','Caissier',false,false),
  ('enseignant','Enseignant',false,true),
  ('parent','Parent',false,true),
  ('eleve','Eleve',false,true),
  ('rh','RH',false,false),
  ('transport','Transport',false,false),
  ('restauration','Restauration',false,false),
  ('vie_scolaire','Vie scolaire',false,false),
  ('support_plateforme','Support plateforme',true,false),
  ('facturation_saas','Facturation SaaS',true,false);

-- fonctions configurelles par etablissement (activation/desactivation locale)
create table public.fonctions_etablissement (
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  fonction_cle text not null references public.fonctions(cle) on delete cascade,
  active boolean not null default true,
  primary key (etablissement_id, fonction_cle)
);

create table public.affectations (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  fonction_cle text not null references public.fonctions(cle) on delete cascade,
  active boolean not null default true,
  debut date not null default current_date,
  fin date,
  created_at timestamptz not null default now(),
  unique (profile_id, etablissement_id, fonction_cle, debut)
);
create index on public.affectations (profile_id, etablissement_id) where active;

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  fonction_cle text not null references public.fonctions(cle) on delete cascade,
  module text not null,
  action text not null check (action in ('lire','ecrire','valider','exporter')),
  unique (fonction_cle, module, action)
);

-- ---------- Journal d'audit ----------
create table public.journal_audit (
  id bigserial primary key,
  etablissement_id uuid references public.etablissements(id) on delete set null,
  profile_id uuid references public.profiles(id) on delete set null,
  action text not null,
  table_cible text,
  ligne_cible uuid,
  details jsonb,
  created_at timestamptz not null default now()
);
create index on public.journal_audit (etablissement_id, created_at desc);
