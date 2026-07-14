# Project Context

## Projet

Nom du projet: Bienvenu iPhone

Type: application web e-commerce premium

## Objectif

Créer une plateforme de vente d'appareils neufs et reconditionnés avec:

- paiement en ligne local au Togo
- compte client obligatoire pour réserver ou commander
- panier et checkout
- demandes de deal / échange
- estimation de valeur d'un appareil
- tableau de bord admin

## Direction produit

- site complet, pas seulement vitrine
- interface premium inspirée d'Apple
- français uniquement au départ
- devise locale (FCFA)
- contact via téléphone et WhatsApp
- produits neufs et reconditionnés

## Stack cible

- Next.js 16 avec App Router + Turbopack
- Supabase pour Postgres, Auth et Storage
- Prisma pour le schéma et les relations

## Règles métier validées

- le site est basé au Togo
- les paiements sont locaux pour l'instant (T-Money, Flooz — à intégrer)
- les clients doivent créer un compte pour réserver ou passer commande
- les échanges sont d'abord validés par le vendeur
- l'IA viendra plus tard pour aider à automatiser la validation des deals
- l'estimation de valeur se base sur la base de données du vendeur et sur l'état déclaré de l'appareil
- le vendeur doit avoir un dashboard admin

## Modules prévus

- accueil
- catalogue
- page produit
- panier
- checkout
- auth client
- réservation
- deals / échanges
- estimation de valeur
- admin

## Fichiers de cadrage

- `README.md`
- `ROADMAP.md`
- `TASKS.md`

## Journal des décisions

### 2026-07-03

- création du cadrage du projet
- choix d'une stack Next.js + Supabase + Prisma
- validation du positionnement premium
- validation du paiement local au Togo
- validation du compte obligatoire pour réserver ou commander
- validation du workflow deal manuel au départ
- validation du tableau de bord admin
- demande de suivi permanent de la discussion dans ce fichier
- création d'un fichier de modèle de données de référence
- création du premier schéma Prisma de référence
- création d'un fichier d'architecture applicative de référence
- création du squelette Next.js initial
- recopie des images produits dans `public/products`
- correction des vulnerabilites npm via override cible sur `next > postcss`

### 2026-07-04

- création de `lib/products-data.ts` : source de données statiques avec 17 produits, 4 catégories, helpers formatPrice / getProductBySlug / getRelatedProducts
- refonte complète de `app/products/page.tsx` : catalogue interactif avec filtres chips (catégories), toggle condition (Neuf/Reconditionné), tri (vedette/prix), grille responsive 4→3→2 colonnes, badges, alertes stock faible
- création de `app/products/[slug]/page.tsx` : page produit complète avec image sticky, prix + badge économie, indicateur stock, boutons réservation/panier, contact WhatsApp/Téléphone, specs, garantie reconditionnement, produits similaires
- ajout de ~580 lignes CSS dans `app/globals.css` pour le catalogue et la page produit
- correction du bug Next.js 15/16 : `params` des routes dynamiques est une `Promise`, usage de `await params`

## Modèle de données retenu

Entités principales:

- `Profile`
- `Role`
- `Category`
- `Brand`
- `Product`
- `ProductImage`
- `ProductSpecification`
- `InventoryMovement`
- `Cart`
- `CartItem`
- `Order`
- `OrderItem`
- `Payment`
- `Reservation`
- `TradeInRequest`
- `TradeInOffer`
- `ValuationRule`
- `ValuationReport`
- `Message`
- `AuditLog`

Statuts retenus:

- produit: `DRAFT`, `ACTIVE`, `OUT_OF_STOCK`, `ARCHIVED`
- condition: `NEW`, `REFURBISHED`
- commande: `PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`
- fulfillment: `PENDING`, `PACKING`, `READY`, `SHIPPED`, `DELIVERED`, `CANCELLED`
- paiement: `PENDING`, `PAID`, `FAILED`, `REFUNDED`
- réservation: `PENDING`, `APPROVED`, `REJECTED`, `EXPIRED`, `COMPLETED`
- deal: `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `CLOSED`
- offre deal: `PENDING`, `ACCEPTED`, `REJECTED`, `EXPIRED`, `CANCELLED`
- message: `UNREAD`, `READ`, `ARCHIVED`

## Schéma Prisma

Le schéma de référence est situé dans `prisma/schema.prisma`.
Il inclut:

- `Profile`
- `Category`
- `Brand`
- `Product`
- `ProductImage`
- `ProductSpecification`
- `InventoryMovement`
- `Cart`
- `CartItem`
- `Order`
- `OrderItem`
- `Payment`
- `Reservation`
- `TradeInRequest`
- `TradeInOffer`
- `ValuationRule`
- `ValuationReport`
- `Message`
- `AuditLog`

## Structure applicative

L'arborescence recommandée est décrite dans `APP_STRUCTURE.md`.
Elle sépare:

- `app/` pour les routes Next.js
- `components/` pour l'UI partagée
- `features/` pour la logique métier
- `lib/` pour les clients et helpers
- `docs/` pour la documentation

## Socle technique en place

- `package.json`
- `tsconfig.json`
- `next.config.mjs`
- `app/layout.tsx` — topbar sticky, nav, footer
- `app/globals.css` — design system complet (glassmorphism, palette crème, typographie premium)
- `app/page.tsx` — accueil avec hero, grille produits vedettes, features
- `app/products/page.tsx` — catalogue complet avec filtres et grille interactive
- `app/products/[slug]/page.tsx` — page produit complète
- `app/trade-in/page.tsx` — squelette
- `app/valuation/page.tsx` — squelette
- `app/login/page.tsx` — squelette
- `app/register/page.tsx` — squelette
- `app/dashboard/page.tsx` — squelette
- `lib/prisma.ts`
- `lib/supabase/server.ts`
- `lib/products-data.ts` — catalogue statique de 17 produits
- `.env.example`
- `public/products/` avec 17 images produits

## Etat actuel

Le projet dispose maintenant:

- du cadrage produit
- du modèle de données (Prisma)
- de la structure applicative
- d'un design system premium complet
- de l'accueil premium
- du **catalogue complet avec filtres** (17 produits, images réelles)
- de la **page produit individuelle** avec specs, stock, actions et produits similaires
- des squelettes pour : login, register, dashboard, trade-in, valuation

## Points ouverts

- moyens de paiement locaux exacts à intégrer (T-Money, Flooz)
- connexion Supabase à configurer (DATABASE_URL, SUPABASE_URL, SUPABASE_ANON_KEY)
- authentification client (login / register) à implémenter
- panier et checkout à créer
- dashboard admin à créer

## Prochaine étape recommandée

**Authentification Supabase** : pages login et register fonctionnelles, protection des routes, session utilisateur.
