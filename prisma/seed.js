const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const PRODUCTS = [
  {
    id: "1",
    slug: "iphone-17-pro-max",
    title: "iPhone 17 Pro Max",
    subtitle: "Titanium. Built for what's next.",
    price: 1150000,
    currency: "FCFA",
    condition: "NEW",
    category: "iphone",
    image: "/products/iphone-17-pro-max.jpg",
    storage: "256 Go",
    color: "Titanium naturel",
    isFeatured: true,
    inStock: true,
    stockCount: 3,
    badge: "Nouveau",
    specs: [
      { key: "Puce", value: "Apple A19 Pro" },
      { key: "Écran", value: "6,9\" Super Retina XDR ProMotion" },
      { key: "Stockage", value: "256 Go" },
      { key: "Caméra", value: "Triple 48 Mpx + Téléobjectif 5x" },
    ],
    description: "Le iPhone 17 Pro Max est le smartphone le plus avancé d'Apple. Châssis en titane de grade aérospatial, écran ProMotion 120 Hz, puce A19 Pro."
  },
  {
    id: "2",
    slug: "iphone-15-pro-max",
    title: "iPhone 15 Pro Max",
    subtitle: "Titanium. Ultra thin. Powerfully pro.",
    price: 950000,
    currency: "FCFA",
    condition: "NEW",
    category: "iphone",
    image: "/products/iphone-15-pro-max.jpg",
    storage: "256 Go",
    color: "Titane naturel",
    isFeatured: true,
    inStock: true,
    stockCount: 5,
    specs: [
      { key: "Puce", value: "Apple A17 Pro" },
      { key: "Écran", value: "6,7\" Super Retina XDR ProMotion" },
    ],
    description: "L'iPhone 15 Pro Max offre le système de caméra le plus avancé jamais conçu pour un iPhone."
  },
  {
    id: "3",
    slug: "iphone-15-pro",
    title: "iPhone 15 Pro",
    subtitle: "Titanium. A17 Pro. Action button.",
    price: 820000,
    currency: "FCFA",
    condition: "NEW",
    category: "iphone",
    image: "/products/iphone-15-pro.jpg",
    storage: "128 Go",
    color: "Titane blanc",
    isFeatured: false,
    inStock: true,
    stockCount: 4,
    specs: [
      { key: "Puce", value: "Apple A17 Pro" },
    ],
    description: "Le iPhone 15 Pro embarque toute la puissance du titane et de la puce A17 Pro."
  },
  {
    id: "4",
    slug: "iphone-14-pro-max",
    title: "iPhone 14 Pro Max",
    subtitle: "Dynamic Island. 48MP Camera.",
    price: 780000,
    currency: "FCFA",
    condition: "REFURBISHED",
    category: "iphone",
    image: "/products/iphone-14-pro-max.jpg",
    storage: "256 Go",
    color: "Violet intense",
    isFeatured: false,
    inStock: true,
    stockCount: 2,
    specs: [
      { key: "Puce", value: "Apple A16 Bionic" },
    ],
    description: "L'iPhone 14 Pro Max inaugure la Dynamic Island et un capteur photo 48 Mpx."
  },
  {
    id: "5",
    slug: "iphone-13-128gb",
    title: "iPhone 13 128GB",
    subtitle: "Your new superpower.",
    price: 360000,
    currency: "FCFA",
    condition: "REFURBISHED",
    category: "iphone",
    image: "/products/13-128gb-256gb.jpg",
    storage: "128 Go",
    color: "Bleu",
    isFeatured: false,
    inStock: true,
    stockCount: 8,
    specs: [],
    description: "L'iPhone 13. Écran Super Retina XDR plus lumineux. Puce A15 Bionic."
  },
  {
    id: "6",
    slug: "macbook-air-m4",
    title: "MacBook Air M4",
    subtitle: "Lean. Mean. M4 machine.",
    price: 1250000,
    currency: "FCFA",
    condition: "NEW",
    category: "mac",
    image: "/products/macbook-air-m4.jpg",
    storage: "512 Go",
    color: "Minuit",
    isFeatured: true,
    inStock: true,
    stockCount: 2,
    badge: "Populaire",
    specs: [
      { key: "Puce", value: "Apple M4" },
    ],
    description: "Le MacBook Air M4 combine une finesse incroyable avec des performances exceptionnelles."
  },
  {
    id: "7",
    slug: "airpods-pro-2",
    title: "AirPods Pro 2",
    subtitle: "Active Noise Cancellation.",
    price: 195000,
    currency: "FCFA",
    condition: "NEW",
    category: "airpods",
    image: "/products/airpods-pro-2.jpg",
    isFeatured: false,
    inStock: true,
    stockCount: 15,
    specs: [],
    description: "Les AirPods Pro 2 redéfinissent l'expérience audio avec une réduction du bruit active."
  }
];

async function main() {
  console.log("Starting seed...");

  // 1. Créer la marque Apple
  const apple = await prisma.brand.upsert({
    where: { slug: "apple" },
    update: {},
    create: {
      name: "Apple",
      slug: "apple",
      isActive: true,
    },
  });

  // 2. Créer les catégories
  const categoryMap = {};
  const categories = ["iphone", "mac", "airpods", "accessoires"];
  for (const cat of categories) {
    const dbCat = await prisma.category.upsert({
      where: { slug: cat },
      update: {},
      create: {
        name: cat.toUpperCase(),
        slug: cat,
        isActive: true,
      },
    });
    categoryMap[cat] = dbCat.id;
  }

  // 3. Insérer les produits
  for (const prod of PRODUCTS) {
    const dbProduct = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        basePrice: prod.price,
        salePrice: prod.price,
        stockQuantity: prod.stockCount,
        status: prod.inStock ? "ACTIVE" : "OUT_OF_STOCK",
      },
      create: {
        title: prod.title,
        slug: prod.slug,
        description: prod.description,
        brandId: apple.id,
        categoryId: categoryMap[prod.category],
        condition: prod.condition,
        status: prod.inStock ? "ACTIVE" : "OUT_OF_STOCK",
        basePrice: prod.price,
        salePrice: prod.price,
        currency: prod.currency,
        stockQuantity: prod.stockCount,
        isFeatured: prod.isFeatured,
        isPublished: true,
      },
    });

    // Mettre à jour l'image principale
    await prisma.productImage.deleteMany({
      where: { productId: dbProduct.id },
    });
    await prisma.productImage.create({
      data: {
        productId: dbProduct.id,
        url: prod.image,
        isPrimary: true,
      },
    });

    // Ajouter les spécifications
    for (const spec of prod.specs) {
      await prisma.productSpecification.upsert({
        where: {
          productId_key: {
            productId: dbProduct.id,
            key: spec.key,
          },
        },
        update: { value: spec.value },
        create: {
          productId: dbProduct.id,
          key: spec.key,
          value: spec.value,
        },
      });
    }
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
