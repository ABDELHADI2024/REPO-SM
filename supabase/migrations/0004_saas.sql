-- ============================================================
-- SMS PRO V1 - Migration 0004 : SaaS (schema separe `saas`)
-- SEPARATION STRICTE : finance SaaS (plateforme) jamais melee a la
-- finance scolaire. RLS active sur toutes les tables exposees.
-- ============================================================

create schema if not exists saas;

create table saas.prospects (
  id uuid primary key default gen_random_uuid(),
  nom_ecole text not null,
  contact_nom text not null,
  contact_email text not null,
  telephone text,
  ville text,
  statut text not null default 'nouveau' check (statut in ('nouveau','contacte','offre_envoyee','negociation','gagne','perdu')),
  notes text,
  created_at timestamptz not null default now()
);

create table saas.offres (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,            -- ex: STARTER, PRO, GROUPE
  nom text not null,
  prix_mensuel numeric(10,2) not null check (prix_mensuel >= 0),
  max_etablissements int not null default 1,
  max_eleves int not null default 500,
  modules_inclus text[] not null default '{}',
  essai_jours int not null default 14,
  actif boolean not null default true
);

insert into saas.offres (code, nom, prix_mensuel, max_etablissements, max_eleves, modules_inclus) values
  ('STARTER','Starter',490,1,300,'{scolarite,vie_scolaire,communication}'),
  ('PRO','Pro',990,1,1000,'{scolarite,vie_scolaire,finance,pedagogie,services,communication,pilotage}'),
  ('GROUPE','Groupe',2490,10,10000,'{scolarite,vie_scolaire,finance,pedagogie,services,communication,pilotage,api}');

create table saas.abonnements (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid not null references public.etablissements(id) on delete cascade,
  offre_id uuid not null references saas.offres(id) on delete restrict,
  statut text not null default 'essai' check (statut in ('essai','actif','suspendu','resilie')),
  date_debut date not null default current_date,
  date_fin date,
  created_at timestamptz not null default now()
);

create table saas.factures_saas (
  id uuid primary key default gen_random_uuid(),
  abonnement_id uuid not null references saas.abonnements(id) on delete cascade,
  numero text not null unique,
  montant numeric(10,2) not null,
  devise text not null default 'MAD',
  periode_debut date not null,
  periode_fin date not null,
  statut text not null default 'emise' check (statut in ('emise','payee','en_retard','annulee')),
  emise_at timestamptz not null default now()
);

create table saas.paiements_saas (
  id uuid primary key default gen_random_uuid(),
  facture_id uuid not null references saas.factures_saas(id) on delete cascade,
  montant numeric(10,2) not null check (montant > 0),
  moyen text not null check (moyen in ('carte','virement','prelevement')),
  reference_externe text,
  paye_at timestamptz not null default now()
);

create table saas.tickets_support (
  id uuid primary key default gen_random_uuid(),
  etablissement_id uuid references public.etablissements(id) on delete set null,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  sujet text not null,
  description text not null,
  priorite text not null default 'normale' check (priorite in ('basse','normale','haute','critique')),
  statut text not null default 'ouvert' check (statut in ('ouvert','en_cours','resolu','ferme')),
  created_at timestamptz not null default now()
);

create index on saas.abonnements (etablissement_id);
