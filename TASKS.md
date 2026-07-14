# Tasks

## Cadrage produit

- [x] définir les catégories de produits — 4 catégories : iPhone, Mac, AirPods, Accessoires
- [x] définir les moyens de paiement locaux — T-Money, Flooz (simulation SMS et validation à la livraison)
- [x] définir les règles de réservation — blocage du stock sur 24h avec ré-incrémentation automatique si rejeté
- [x] définir le workflow de deal / échange — soumission de l'appareil du client et diagnostic
- [x] définir les critères d'estimation de valeur — diagnostic interactif 2D d'iPhone
- [x] valider le ton visuel premium — direction artistique Apple, glassmorphism, typographie serif

## Architecture technique

- [x] initialiser l'application Next.js — Next.js 16 App Router, Turbopack
- [x] configurer l'architecture App Router — routes : /, /products, /products/[slug], /login, /register, /dashboard, /trade-in, /valuation
- [x] connecter la base de données locale (SQLite & Prisma)
- [x] connecter et basculer sur Supabase local (PostgreSQL & Docker)
- [x] définir les migrations initiales et pousser le schéma
- [x] préparer les environnements `.env` — `.env` complété avec Supabase local
- [x] préparer le stockage des images — 17 images copiées dans `public/products/`

## Authentification

- [x] créer l'inscription client locale
- [x] créer la connexion client locale
- [x] créer la connexion admin sécurisée par cookie JWT
- [x] protéger les routes privées (Dashboard)
- [x] gérer la session utilisateur via API `/api/auth/me`

## Catalogue

- [x] créer la liste des produits — 17 produits avec vraies images, prix FCFA
- [x] créer le détail produit — page `/products/[slug]` avec specs, stock, actions
- [x] créer les filtres — chips catégorie + toggle condition + tri
- [x] afficher les produits neufs et reconditionnés — pills visuelles sur chaque carte
- [x] gérer les images produit — images locales liées depuis `lib/products-data.ts`

## Achat

- [x] créer le panier interactif
- [x] créer le checkout complet
- [x] gérer les réservations de produits (24h) en base de données
- [x] enregistrer les commandes de façon persistante dans la base PostgreSQL Supabase
- [x] suivre les paiements (T-Money/Flooz ou Cash à la livraison)
- [x] implémenter une simulation complète et dynamique de paiement Mobile Money local (T-Money/Flooz) avec statut en temps réel et validation automatique

## Deal / échange

- [x] créer le formulaire de demande d'échange avec photos
- [x] enregistrer les informations de l'appareil du client dans la base PostgreSQL Supabase
- [x] créer le tableau de validation vendeur (Dashboard)
- [x] gérer l'acceptation ou le refus des échanges avec prix final négocié
- [x] préparer la future couche d'assistance IA

## Estimation

- [x] créer le formulaire d'estimation
- [x] définir les règles de calcul de valorisation
- [x] enregistrer les rapports d'estimation
- [x] afficher une fourchette de valeur
- [x] historiser les écarts avec le prix final

## Admin

- [x] créer le dashboard admin complet
- [x] gérer les produits (édition prix, stock et image)
- [x] gérer les catégories
- [x] gérer le stock (déduit automatiquement aux achats/réservations)
- [x] gérer les commandes (confirmation, livraison, annulation)
- [x] gérer les deals/échanges et réservations
- [x] gérer les clients (activation/suspension et rôles)

## UI / UX

- [x] créer une direction artistique premium — fond crème, glassmorphism, topbar blur
- [x] définir la typographie et les couleurs — Iowan Old Style serif + Avenir Next, palette neutre premium
- [x] créer une navigation simple — topbar sticky responsive avec nav principale
- [x] améliorer les animations — transitions d'onglets, survol des cartes, effets de rebond au clic
- [x] optimiser la version mobile — responsive 4→3→2→1 colonnes selon viewport

## Lancement

- [x] vérifier les parcours critiques (via agent de test de bout en bout)
- [x] tester le paiement Mobile Money (simulation code SMS)
- [x] tester la réservation (24h bloquante)
- [x] tester l'échange avec photos
- [x] tester l'administration (commandes, réservations, échanges, clients)
- [x] préparer la mise en production (Supabase connecté et schéma prêt)
