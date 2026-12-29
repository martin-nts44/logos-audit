-- Données des visiteurs. Le contenu du site (arguments, verdicts, sources) n'est pas ici : il vient des fichiers du dépôt.
-- Un avis sur Dieu peut révéler une croyance : on garde le minimum, et chaque ligne a une fin de vie (voir src/lib/purge.ts).

create table propositions (
  id               uuid primary key,
  numero           bigint generated always as identity unique,
  type             text not null check (type in ('argument', 'reponse', 'source', 'erreur', 'contestation')),
  camp             text check (camp in ('contre', 'pour')),
  argument_id      text,                       -- argument du site visé (réponse, source, erreur, contestation)
  texte            text not null check (length(texte) <= 5000),
  source           text check (length(source) <= 500),
  pseudo           text check (length(pseudo) <= 40),
  courriel         text check (length(courriel) <= 254),
  garder_courriel  boolean not null default false, -- le visiteur veut être prévenu si le verdict change plus tard
  consentement_le  timestamptz not null,
  consentement_version text not null,
  empreinte_texte  text not null,
  statut           text not null check (statut in ('a_confirmer', 'en_attente', 'precision', 'acceptee', 'jugee', 'reliee', 'refusee')),
  message          text check (length(message) <= 2000),   -- ce que l'administration répond (précision demandée, raison du refus)
  precision        text check (length(precision) <= 3000), -- réponse du visiteur à une demande de précision
  lie_a            text,                       -- argument du site qui répond déjà à la proposition
  verdict          text check (verdict in ('refute', 'affaibli', 'ouvert', 'tient', 'litige', 'deja_connu')),
  verdict_raison   text check (length(verdict_raison) <= 2000),
  avis             jsonb,
  suivi_id         uuid,                       -- abonnement né de cette proposition : effacé avec elle
  exporte_le       timestamptz,
  cree_le          timestamptz not null default now(),
  confirme_le      timestamptz,
  repondu_le       timestamptz,
  maj_le           timestamptz not null default now()
);
create index propositions_statut on propositions (statut, cree_le);
-- Un même texte n'est gardé qu'une fois, même si deux envois arrivent en même temps.
create unique index propositions_empreinte on propositions (empreinte_texte) where statut <> 'refusee';

create table suivis (
  id                 uuid primary key,
  argument_id        text not null,
  courriel           text not null check (length(courriel) <= 254),
  courriel_empreinte text not null,
  verdict_connu      text not null,
  statut             text not null check (statut in ('a_confirmer', 'actif')),
  consentement_le    timestamptz not null,
  cree_le            timestamptz not null default now(),
  confirme_le        timestamptz,
  unique (argument_id, courriel_empreinte)
);

-- Seule l'empreinte SHA-256 du jeton est gardée : une copie de la base ne donne aucun lien utilisable.
create table jetons (
  empreinte      text primary key check (length(empreinte) = 64),
  usage          text not null check (usage in ('confirmer', 'suivi', 'desinscription')),
  proposition_id uuid references propositions (id) on delete cascade,
  suivi_id       uuid references suivis (id) on delete cascade,
  expire_le      timestamptz not null,
  cree_le        timestamptz not null default now(),
  check ((proposition_id is null) <> (suivi_id is null))
);
create index jetons_proposition on jetons (proposition_id);
create index jetons_suivi on jetons (suivi_id);

-- Boîte d'envoi locale : aucun e-mail ne part d'ici.
create table courriels (
  id             uuid primary key,
  proposition_id uuid references propositions (id) on delete cascade,
  suivi_id       uuid references suivis (id) on delete cascade,
  modele         text not null,
  destinataire   text not null,
  sujet          text not null,
  texte          text not null,
  html           text not null,
  etat           text not null default 'local' check (etat in ('local', 'envoye', 'echec')),
  cree_le        timestamptz not null default now()
);
create index courriels_date on courriels (cree_le desc);

-- Journal : qui (rôle), quoi, sur quel objet. Jamais de texte, de pseudo, d'e-mail ni d'adresse IP.
create table journal (
  id     bigint generated always as identity primary key,
  le     timestamptz not null default now(),
  acteur text not null check (acteur in ('visiteur', 'administration', 'systeme')),
  action text not null,
  objet  text,
  detail text check (length(detail) <= 120)
);
create index journal_date on journal (le desc);

-- Limites d'envoi : la clé est une empreinte de l'adresse IP, avec un sel tiré au hasard chaque jour puis effacé.
create table sels (
  jour date primary key,
  sel  text not null
);
create table limites (
  cle       text not null,
  fenetre   bigint not null,
  nombre    integer not null default 0,
  expire_le timestamptz not null,
  primary key (cle, fenetre)
);

-- Verdicts vus par scripts/prevenir.mjs lors de son dernier passage.
create table verdicts_connus (
  argument_id text primary key,
  verdict     text not null
);
