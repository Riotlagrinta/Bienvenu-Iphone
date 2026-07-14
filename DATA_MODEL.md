# Data Model

## Principe général

La base doit couvrir:

- le catalogue
- les commandes et paiements
- les réservations
- les demandes de deal / échange
- l'estimation de valeur
- l'administration
- la traçabilité

Le site utilise Supabase Auth pour l'authentification.  
Les données métier sont stockées dans des tables applicatives reliées aux utilisateurs Supabase.

## Entités principales

### Identity

#### `Profile`

Représente le compte applicatif lié à un utilisateur authentifié.

Champs principaux:

- `id`
- `authUserId`
- `fullName`
- `phone`
- `email`
- `role`
- `avatarUrl`
- `isActive`
- `createdAt`
- `updatedAt`

#### `Role`

Définit le niveau d'accès.

Valeurs prévues:

- `CUSTOMER`
- `ADMIN`
- `SELLER`

### Catalogue

#### `Category`

Catégorie produit.

Champs principaux:

- `id`
- `name`
- `slug`
- `description`
- `icon`
- `isActive`

#### `Brand`

Marque du produit.

Champs principaux:

- `id`
- `name`
- `slug`
- `isActive`

#### `Product`

Produit vendu sur le site.

Champs principaux:

- `id`
- `title`
- `slug`
- `description`
- `brandId`
- `categoryId`
- `condition`
- `status`
- `basePrice`
- `salePrice`
- `currency`
- `stockQuantity`
- `isFeatured`
- `isPublished`
- `createdAt`
- `updatedAt`

#### `ProductImage`

Images associées à un produit.

Champs principaux:

- `id`
- `productId`
- `url`
- `alt`
- `sortOrder`
- `isPrimary`

#### `ProductSpecification`

Caractéristiques détaillées d'un produit.

Champs principaux:

- `id`
- `productId`
- `key`
- `value`

### Stock

#### `InventoryMovement`

Historique des entrées et sorties de stock.

Champs principaux:

- `id`
- `productId`
- `type`
- `quantity`
- `reason`
- `referenceId`
- `createdAt`

### Commande

#### `Cart`

Panier d'un client.

Champs principaux:

- `id`
- `profileId`
- `status`
- `createdAt`
- `updatedAt`

#### `CartItem`

Article d'un panier.

Champs principaux:

- `id`
- `cartId`
- `productId`
- `quantity`
- `unitPrice`

#### `Order`

Commande client.

Champs principaux:

- `id`
- `orderNumber`
- `profileId`
- `status`
- `paymentStatus`
- `fulfillmentStatus`
- `subtotal`
- `deliveryFee`
- `discountAmount`
- `totalAmount`
- `currency`
- `customerName`
- `customerPhone`
- `deliveryAddress`
- `notes`
- `createdAt`
- `updatedAt`

#### `OrderItem`

Ligne de commande.

Champs principaux:

- `id`
- `orderId`
- `productId`
- `productName`
- `quantity`
- `unitPrice`
- `totalPrice`

#### `Payment`

Paiement lié à une commande.

Champs principaux:

- `id`
- `orderId`
- `provider`
- `reference`
- `amount`
- `currency`
- `status`
- `paidAt`

#### `Reservation`

Réservation d'un produit.

Champs principaux:

- `id`
- `profileId`
- `productId`
- `status`
- `reservedUntil`
- `depositAmount`
- `createdAt`

### Deal / échange

#### `TradeInRequest`

Demande d'échange déposée par un client.

Champs principaux:

- `id`
- `profileId`
- `status`
- `clientDeviceBrand`
- `clientDeviceModel`
- `clientDeviceStorage`
- `clientDeviceCondition`
- `clientDeviceBatteryHealth`
- `clientDeviceNotes`
- `expectedValue`
- `createdAt`

#### `TradeInOffer`

Offre faite par le vendeur après analyse.

Champs principaux:

- `id`
- `tradeInRequestId`
- `offeredCashAmount`
- `offeredProductId`
- `differenceAmount`
- `status`
- `sellerNotes`
- `createdAt`

### Estimation

#### `ValuationRule`

Règle de calcul utilisée pour estimer la valeur.

Champs principaux:

- `id`
- `name`
- `deviceType`
- `brandId`
- `modelName`
- `storage`
- `baseValue`
- `conditionMultiplier`
- `batteryMultiplier`
- `screenMultiplier`
- `isActive`

#### `ValuationReport`

Résultat d'estimation généré pour un appareil.

Champs principaux:

- `id`
- `profileId`
- `tradeInRequestId`
- `deviceBrand`
- `deviceModel`
- `deviceStorage`
- `deviceCondition`
- `batteryHealth`
- `estimatedMin`
- `estimatedMax`
- `currency`
- `method`
- `createdAt`

### Communication et audit

#### `Message`

Message client ou vendeur.

Champs principaux:

- `id`
- `profileId`
- `subject`
- `content`
- `status`
- `createdAt`

#### `AuditLog`

Historique des actions sensibles.

Champs principaux:

- `id`
- `profileId`
- `action`
- `entityType`
- `entityId`
- `metadata`
- `createdAt`

## Relations clés

- un `Profile` possède un `Role`
- une `Category` possède plusieurs `Product`
- une `Brand` possède plusieurs `Product`
- un `Product` possède plusieurs `ProductImage`
- un `Product` possède plusieurs `ProductSpecification`
- un `Product` possède plusieurs `InventoryMovement`
- un `Profile` possède un `Cart`
- un `Cart` possède plusieurs `CartItem`
- un `Profile` possède plusieurs `Order`
- un `Order` possède plusieurs `OrderItem`
- un `Order` peut avoir un ou plusieurs `Payment`
- un `Profile` peut avoir plusieurs `Reservation`
- un `Profile` peut avoir plusieurs `TradeInRequest`
- une `TradeInRequest` peut avoir une `TradeInOffer`
- une `TradeInRequest` peut avoir un `ValuationReport`
- un `Profile` peut avoir plusieurs `Message`
- un `Profile` peut avoir plusieurs `AuditLog`

## Statuts recommandés

### Product status

- `DRAFT`
- `ACTIVE`
- `OUT_OF_STOCK`
- `ARCHIVED`

### Product condition

- `NEW`
- `REFURBISHED`

### Order status

- `PENDING`
- `CONFIRMED`
- `PROCESSING`
- `SHIPPED`
- `DELIVERED`
- `CANCELLED`

### Fulfillment status

- `PENDING`
- `PACKING`
- `READY`
- `SHIPPED`
- `DELIVERED`
- `CANCELLED`

### Payment status

- `PENDING`
- `PAID`
- `FAILED`
- `REFUNDED`

### Reservation status

- `PENDING`
- `APPROVED`
- `REJECTED`
- `EXPIRED`
- `COMPLETED`

### Trade-in status

- `SUBMITTED`
- `UNDER_REVIEW`
- `APPROVED`
- `REJECTED`
- `CLOSED`

### Trade-in offer status

- `PENDING`
- `ACCEPTED`
- `REJECTED`
- `EXPIRED`
- `CANCELLED`

### Message status

- `UNREAD`
- `READ`
- `ARCHIVED`

## Notes de conception

- Les utilisateurs viennent de Supabase Auth, mais il faut une table applicative `Profile`.
- Les produits doivent rester éditables sans casser l'historique des commandes.
- Les prix commandés doivent être figés dans `OrderItem`.
- Les estimations doivent être historisées pour entraîner une future aide IA.
- Les règles d'évaluation doivent être séparées des résultats d'évaluation.

## Schéma Prisma

Le premier schéma de référence est défini dans `prisma/schema.prisma`.
Il couvre:

- les rôles
- le catalogue
- les images
- le panier
- les commandes
- les paiements
- les réservations
- les deals
- les estimations
- les messages
- l'audit

Ce schéma est volontairement orienté MVP évolutif. Il pourra être affiné après validation du workflow métier final.
