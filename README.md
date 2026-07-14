# Bienvenu iPhone

Plateforme e-commerce premium pour la vente d'appareils neufs et reconditionnés, avec commande en ligne, réservation obligatoire via compte client, demande de deal / échange, et estimation de valeur d'appareil basée sur les données du vendeur et l'état du produit.

## Vision

Créer une expérience proche du niveau d'exigence d'Apple :

- interface minimaliste et haut de gamme
- mise en valeur forte des produits
- navigation fluide et rapide
- parcours d'achat simple
- confiance, clarté et finition visuelle

## Objectifs métier

- vendre des produits en ligne
- permettre le paiement local au Togo
- supporter les produits neufs et reconditionnés
- permettre la réservation d'un produit via compte client
- permettre les demandes d'échange / deal
- proposer une estimation approximative de la valeur d'un appareil
- offrir un tableau de bord admin pour gérer le catalogue et les demandes

## Périmètre fonctionnel

### Côté client

- accueil premium avec produits phares
- catalogue multi-catégories
- filtres par type, état, prix, capacité, marque
- page détail produit
- panier
- paiement en ligne
- création de compte obligatoire pour réserver ou commander
- suivi de commande
- formulaire de demande d'échange
- estimation de valeur d'appareil
- contact téléphone et WhatsApp

### Côté vendeur

- gestion des catégories
- gestion des produits
- gestion du stock
- gestion des commandes
- gestion des réservations
- validation des demandes d'échange
- gestion des estimations de valeur
- suivi des clients
- tableau de bord de vente

## Stack cible

- **Front-end / Full-stack** : Next.js avec App Router
- **Backend / base de données** : Supabase Postgres
- **ORM** : Prisma
- **Auth** : Supabase Auth
- **Storage** : Supabase Storage pour les images produits
- **Paiement** : intégration locale au Togo dans un premier temps
- **Design** : UI premium inspirée d'Apple

## Pourquoi cette stack

Next.js App Router permet de construire une application web moderne avec routes imbriquées, layouts, server components et expérience fluide. Supabase fournit une base Postgres complète avec Auth et Storage. Prisma apporte une couche de modèle claire, des relations propres et des migrations maîtrisées.

## Architecture logique

### Modules principaux

- `marketing` : accueil, présentation, mise en avant de la marque
- `catalog` : catégories, produits, filtres, recherche
- `product` : page détail, images, spécifications, état, disponibilité
- `cart` : panier et préparation de commande
- `checkout` : paiement et validation
- `auth` : inscription, connexion, compte client
- `reservation` : réservation d'un produit après connexion
- `trade-in` : demande d'échange / deal
- `valuation` : estimation de la valeur d'un appareil
- `admin` : gestion complète du catalogue et des opérations

### Flux métier

1. le client parcourt le catalogue
2. il ouvre la fiche d'un produit
3. il ajoute au panier ou réserve un produit
4. il se connecte si nécessaire
5. il paie en ligne ou finalise la commande
6. il peut aussi proposer un appareil en échange
7. le vendeur valide les demandes de deal
8. le système calcule une estimation de valeur

## Modèle de données de départ

- `User`
- `Role`
- `Category`
- `Product`
- `ProductImage`
- `ProductCondition`
- `Inventory`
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

## Règles importantes

- la réservation et la commande exigent un compte client
- les demandes d'échange sont validées par le vendeur au début
- l'estimation de valeur doit rester explicable et traçable
- les produits doivent être classés entre neufs et reconditionnés
- le design doit rester sobre, luxueux et très orienté produit

## Évolution IA

La première version doit rester manuelle côté validation des deals. Ensuite, l'IA pourra apprendre à partir :

- des validations du vendeur
- des historiques de ventes
- des écarts entre estimation et prix final
- des critères d'état saisis par les clients

Objectif final : aider à proposer une estimation plus fiable et une pré-validation des deals.

## Dépendances à prévoir

- base Supabase configurée
- buckets Storage pour les images
- schéma Prisma initial
- stratégie d'authentification client / admin
- méthode de paiement locale

## Fichiers de cadrage

- `README.md` : vision et architecture
- `ROADMAP.md` : étapes de réalisation
- `TASKS.md` : tâches découpées

