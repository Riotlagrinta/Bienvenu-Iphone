# Application Structure

## Objectif

Définir une arborescence propre pour une application Next.js premium, évolutive, compatible avec Supabase et Prisma.

## Racine recommandée

- `app/` : routes et layouts
- `components/` : composants partagés
- `features/` : modules métier
- `lib/` : clients, helpers, logique technique
- `prisma/` : schéma et migrations
- `public/` : assets statiques
- `styles/` : styles globaux et design tokens
- `types/` : types TypeScript partagés
- `docs/` : documentation produit et technique

## Structure proposée

```text
app/
  (marketing)/
    page.tsx
    layout.tsx
    about/page.tsx
    contact/page.tsx
    faq/page.tsx
  (shop)/
    products/page.tsx
    products/[slug]/page.tsx
    cart/page.tsx
    checkout/page.tsx
    reservations/page.tsx
  (trade-in)/
    trade-in/page.tsx
    valuation/page.tsx
  (auth)/
    login/page.tsx
    register/page.tsx
    forgot-password/page.tsx
  (dashboard)/
    dashboard/layout.tsx
    dashboard/page.tsx
    dashboard/products/page.tsx
    dashboard/categories/page.tsx
    dashboard/orders/page.tsx
    dashboard/reservations/page.tsx
    dashboard/trade-ins/page.tsx
    dashboard/valuations/page.tsx
    dashboard/customers/page.tsx
    dashboard/settings/page.tsx
  api/
    payments/
    webhook/
    trade-in/
    valuation/
    auth/

components/
  ui/
  layout/
  navigation/
  product/
  cart/
  checkout/
  trade-in/
  valuation/
  dashboard/

features/
  auth/
  catalog/
  cart/
  checkout/
  orders/
  reservations/
  trade-in/
  valuation/
  admin/

lib/
  supabase/
  prisma/
  auth/
  payments/
  validation/
  constants/
  utils/

styles/
  globals.css
  tokens.css

types/
  auth.ts
  product.ts
  order.ts
  trade-in.ts
  valuation.ts

docs/
  architecture/
  product/
  api/
```

## Découpage métier

### `marketing`

Contient les pages de présentation, les bannières, les produits phares et l’identité de marque.

### `shop`

Contient le catalogue, le panier, le checkout et les réservations.

### `trade-in`

Contient la demande d’échange et l’estimation de valeur.

### `auth`

Contient l’inscription et la connexion.

### `dashboard`

Contient l’interface admin et vendeur.

## Conventions de développement

- routes groupées par domaine
- composants réutilisables dans `components/ui`
- logique métier isolée dans `features`
- accès base de données centralisé dans `lib/prisma`
- accès Supabase centralisé dans `lib/supabase`
- validation d’entrée centralisée dans `lib/validation`

## Ordre de construction recommandé

1. socle technique
2. authentification
3. catalogue
4. panier et checkout
5. réservation
6. deals / échanges
7. estimation
8. dashboard admin

