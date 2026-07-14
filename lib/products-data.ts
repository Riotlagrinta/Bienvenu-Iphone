export type ProductCondition = "NEW" | "REFURBISHED";

export type ProductCategory =
  | "iphone"
  | "mac"
  | "airpods"
  | "accessoires";

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  price: number;
  originalPrice?: number;
  currency: string;
  condition: ProductCondition;
  category: ProductCategory;
  image: string;
  images: string[];
  storage?: string;
  color?: string;
  isFeatured: boolean;
  inStock: boolean;
  stockCount: number;
  specs: { key: string; value: string }[];
  description: string;
  badge?: string;
}

export const PRODUCTS: Product[] = [
  {
    id: "1",
    slug: "iphone-17-pro-max",
    title: "iPhone 17 Pro Max",
    subtitle: "Titanium. Built for what's next.",
    price: 1_150_000,
    currency: "FCFA",
    condition: "NEW",
    category: "iphone",
    image: "/products/iphone-17-pro-max.jpg",
    images: ["/products/iphone-17-pro-max.jpg"],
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
      { key: "Batterie", value: "≥ 33h de lecture vidéo" },
      { key: "Connectivité", value: "5G, Wi-Fi 7, USB-C" },
    ],
    description:
      "Le iPhone 17 Pro Max est le smartphone le plus avancé d'Apple. Châssis en titane de grade aérospatial, écran ProMotion 120 Hz, puce A19 Pro et système de caméra professionnel pour des photos et vidéos de niveau cinéma.",
  },
  {
    id: "2",
    slug: "iphone-15-pro-max",
    title: "iPhone 15 Pro Max",
    subtitle: "Titanium. Ultra thin. Powerfully pro.",
    price: 950_000,
    originalPrice: 1_050_000,
    currency: "FCFA",
    condition: "NEW",
    category: "iphone",
    image: "/products/iphone-15-pro-max.jpg",
    images: ["/products/iphone-15-pro-max.jpg"],
    storage: "256 Go",
    color: "Titane naturel",
    isFeatured: true,
    inStock: true,
    stockCount: 5,
    specs: [
      { key: "Puce", value: "Apple A17 Pro" },
      { key: "Écran", value: "6,7\" Super Retina XDR ProMotion" },
      { key: "Stockage", value: "256 Go" },
      { key: "Caméra", value: "Triple 48 Mpx + Téléobjectif 5x" },
      { key: "Batterie", value: "≥ 29h de lecture vidéo" },
      { key: "Connectivité", value: "5G, Wi-Fi 6E, USB-C" },
    ],
    description:
      "L'iPhone 15 Pro Max offre le système de caméra le plus avancé jamais conçu pour un iPhone avec le téléobjectif tétraprisme 5x et la puce A17 Pro révolutionnaire.",
  },
  {
    id: "3",
    slug: "iphone-15-pro",
    title: "iPhone 15 Pro",
    subtitle: "Titanium. A17 Pro. Action button.",
    price: 820_000,
    currency: "FCFA",
    condition: "NEW",
    category: "iphone",
    image: "/products/iphone-15-pro.jpg",
    images: ["/products/iphone-15-pro.jpg"],
    storage: "128 Go",
    color: "Titane blanc",
    isFeatured: true,
    inStock: true,
    stockCount: 4,
    specs: [
      { key: "Puce", value: "Apple A17 Pro" },
      { key: "Écran", value: "6,1\" Super Retina XDR ProMotion" },
      { key: "Stockage", value: "128 Go" },
      { key: "Caméra", value: "Triple 48 Mpx + Téléobjectif 3x" },
      { key: "Batterie", value: "≥ 23h de lecture vidéo" },
      { key: "Bouton", value: "Action button personnalisable" },
    ],
    description:
      "L'iPhone 15 Pro est doté du bouton Action entièrement personnalisable, d'un châssis en titane de qualité aérospatiale et de la puce A17 Pro.",
  },
  {
    id: "4",
    slug: "iphone-14-pro-max",
    title: "iPhone 14 Pro Max",
    subtitle: "Dynamic Island. 48 Mpx. Always-On.",
    price: 720_000,
    originalPrice: 850_000,
    currency: "FCFA",
    condition: "NEW",
    category: "iphone",
    image: "/products/iphone-14-pro-max.jpg",
    images: ["/products/iphone-14-pro-max.jpg"],
    storage: "128 Go",
    color: "Noir sidéral",
    isFeatured: true,
    inStock: true,
    stockCount: 2,
    specs: [
      { key: "Puce", value: "Apple A16 Bionic" },
      { key: "Écran", value: "6,7\" Super Retina XDR Always-On" },
      { key: "Stockage", value: "128 Go" },
      { key: "Caméra", value: "Triple 48 Mpx" },
      { key: "Batterie", value: "≥ 29h de lecture vidéo" },
      { key: "Nouveauté", value: "Dynamic Island" },
    ],
    description:
      "L'iPhone 14 Pro Max a introduit le Dynamic Island et l'écran toujours actif, une révolution dans l'interface utilisateur Apple.",
  },
  {
    id: "5",
    slug: "apple-iphone-14",
    title: "iPhone 14",
    subtitle: "Crash detection. Emergency SOS.",
    price: 550_000,
    currency: "FCFA",
    condition: "NEW",
    category: "iphone",
    image: "/products/apple-iphone-14.jpg",
    images: ["/products/apple-iphone-14.jpg"],
    storage: "128 Go",
    color: "Minuit",
    isFeatured: false,
    inStock: true,
    stockCount: 6,
    specs: [
      { key: "Puce", value: "Apple A15 Bionic" },
      { key: "Écran", value: "6,1\" Super Retina XDR" },
      { key: "Stockage", value: "128 Go" },
      { key: "Caméra", value: "Double 12 Mpx" },
      { key: "Détection", value: "Détection de crash" },
      { key: "Réseau", value: "5G" },
    ],
    description:
      "L'iPhone 14 offre des technologies de sécurité avancées comme la détection de crash et le SOS d'urgence via satellite pour votre tranquillité d'esprit.",
  },
  {
    id: "6",
    slug: "iphone-13-128gb",
    title: "iPhone 13",
    subtitle: "Système de caméra avancé. Puce A15 Bionic.",
    price: 380_000,
    currency: "FCFA",
    condition: "REFURBISHED",
    category: "iphone",
    image: "/products/13-128gb-256gb.jpg",
    images: ["/products/13-128gb-256gb.jpg"],
    storage: "128 Go",
    color: "Minuit",
    isFeatured: false,
    inStock: true,
    stockCount: 8,
    badge: "Reconditionné A+",
    specs: [
      { key: "Puce", value: "Apple A15 Bionic" },
      { key: "Écran", value: "6,1\" Super Retina XDR" },
      { key: "Stockage", value: "128 Go" },
      { key: "Caméra", value: "Double 12 Mpx, mode Cinématique" },
      { key: "Batterie", value: "≥ 19h de lecture vidéo" },
      { key: "État", value: "Reconditionné Grade A+" },
    ],
    description:
      "iPhone 13 reconditionné Grade A+ — testé, nettoyé et certifié par nos techniciens. Batterie ≥ 90 %. Garantie 6 mois incluse.",
  },
  {
    id: "7",
    slug: "iphone-12",
    title: "iPhone 12",
    subtitle: "Puce A14 Bionic. 5G. OLED.",
    price: 280_000,
    currency: "FCFA",
    condition: "REFURBISHED",
    category: "iphone",
    image: "/products/iphone-12.jpg",
    images: ["/products/iphone-12.jpg"],
    storage: "64 Go",
    color: "Noir",
    isFeatured: false,
    inStock: true,
    stockCount: 10,
    badge: "Reconditionné A",
    specs: [
      { key: "Puce", value: "Apple A14 Bionic" },
      { key: "Écran", value: "6,1\" Super Retina XDR OLED" },
      { key: "Stockage", value: "64 Go" },
      { key: "Réseau", value: "5G" },
      { key: "Batterie", value: "≥ 17h de lecture vidéo" },
      { key: "État", value: "Reconditionné Grade A" },
    ],
    description:
      "iPhone 12 reconditionné Grade A — premier iPhone avec 5G. Testé et certifié. Garantie 3 mois incluse.",
  },
  {
    id: "8",
    slug: "iphone-xr",
    title: "iPhone XR",
    subtitle: "Liquid Retina. A12 Bionic.",
    price: 180_000,
    currency: "FCFA",
    condition: "REFURBISHED",
    category: "iphone",
    image: "/products/iphone-xr.jpg",
    images: ["/products/iphone-xr.jpg"],
    storage: "64 Go",
    color: "Noir",
    isFeatured: false,
    inStock: true,
    stockCount: 12,
    badge: "Bon rapport qualité/prix",
    specs: [
      { key: "Puce", value: "Apple A12 Bionic" },
      { key: "Écran", value: "6,1\" Liquid Retina LCD" },
      { key: "Stockage", value: "64 Go" },
      { key: "Caméra", value: "12 Mpx, mode Portrait" },
      { key: "Batterie", value: "≥ 16h de lecture vidéo" },
      { key: "État", value: "Reconditionné Grade B+" },
    ],
    description:
      "L'iPhone XR reconditionné est le meilleur rapport qualité/prix de notre catalogue. Solide, beau et rapide pour tous les usages du quotidien.",
  },
  {
    id: "9",
    slug: "iphone-11-64gb",
    title: "iPhone 11",
    subtitle: "Double caméra. Night mode.",
    price: 145_000,
    currency: "FCFA",
    condition: "REFURBISHED",
    category: "iphone",
    image: "/products/iphone-11-64gb.jpg",
    images: ["/products/iphone-11-64gb.jpg"],
    storage: "64 Go",
    color: "Noir",
    isFeatured: false,
    inStock: true,
    stockCount: 7,
    specs: [
      { key: "Puce", value: "Apple A13 Bionic" },
      { key: "Écran", value: "6,1\" Liquid Retina" },
      { key: "Stockage", value: "64 Go" },
      { key: "Caméra", value: "Double 12 Mpx, mode Nuit" },
      { key: "Batterie", value: "≥ 17h de lecture vidéo" },
      { key: "État", value: "Reconditionné Grade B" },
    ],
    description:
      "L'iPhone 11 reconditionné est une valeur sûre à prix accessible. Mode Nuit, double caméra et Face ID pour un usage quotidien confortable.",
  },
  {
    id: "10",
    slug: "macbook-air-m4",
    title: "MacBook Air M4",
    subtitle: "Puissance silencieuse. Design ultra-fin.",
    price: 1_250_000,
    currency: "FCFA",
    condition: "NEW",
    category: "mac",
    image: "/products/macbook-air-m4.jpg",
    images: ["/products/macbook-air-m4.jpg"],
    storage: "256 Go SSD",
    color: "Minuit",
    isFeatured: true,
    inStock: true,
    stockCount: 2,
    badge: "Nouveau",
    specs: [
      { key: "Puce", value: "Apple M4" },
      { key: "Mémoire", value: "16 Go RAM unifiée" },
      { key: "Stockage", value: "256 Go SSD NVMe" },
      { key: "Écran", value: "13,6\" Liquid Retina 2560×1664" },
      { key: "Autonomie", value: "Jusqu'à 18h" },
      { key: "Poids", value: "1,24 kg" },
    ],
    description:
      "Le MacBook Air M4 est l'ordinateur portable le plus vendu au monde. Sans ventilateur, silencieux, ultra-fin avec une autonomie de 18 heures et la puce M4 d'Apple.",
  },
  {
    id: "11",
    slug: "apple-macbook-air-m2",
    title: "MacBook Air M2",
    subtitle: "Puce M2. Refonte complète du design.",
    price: 980_000,
    originalPrice: 1_100_000,
    currency: "FCFA",
    condition: "NEW",
    category: "mac",
    image: "/products/apple-macbook-air-m2.jpg",
    images: ["/products/apple-macbook-air-m2.jpg"],
    storage: "256 Go SSD",
    color: "Gris sidéral",
    isFeatured: false,
    inStock: true,
    stockCount: 3,
    specs: [
      { key: "Puce", value: "Apple M2" },
      { key: "Mémoire", value: "8 Go RAM unifiée" },
      { key: "Stockage", value: "256 Go SSD" },
      { key: "Écran", value: "13,6\" Liquid Retina" },
      { key: "Autonomie", value: "Jusqu'à 18h" },
      { key: "Connectique", value: "2× USB-C Thunderbolt, MagSafe 3" },
    ],
    description:
      "Le MacBook Air M2 a réinventé le design avec son châssis sans encoche, l'écran Liquid Retina et la puce M2 pour des performances exceptionnelles.",
  },
  {
    id: "12",
    slug: "airpods-pro-2",
    title: "AirPods Pro 2",
    subtitle: "Réduction de bruit active. Audio spatial.",
    price: 185_000,
    currency: "FCFA",
    condition: "NEW",
    category: "airpods",
    image: "/products/airpods-pro-2.jpg",
    images: ["/products/airpods-pro-2.jpg"],
    isFeatured: true,
    inStock: true,
    stockCount: 15,
    specs: [
      { key: "Puce", value: "Apple H2" },
      { key: "ANC", value: "Réduction active du bruit 2e génération" },
      { key: "Audio", value: "Audio spatial personnalisé" },
      { key: "Autonomie", value: "6h (30h avec boîtier)" },
      { key: "Résistance", value: "IPX4" },
      { key: "Boîtier", value: "USB-C + MagSafe" },
    ],
    description:
      "Les AirPods Pro 2 offrent la meilleure réduction de bruit active du marché avec la puce H2, l'audio spatial adaptatif et jusqu'à 30 heures d'autonomie totale.",
  },
  {
    id: "13",
    slug: "apple-airpods-4",
    title: "AirPods 4",
    subtitle: "Nouveau design. Son de qualité Pro.",
    price: 120_000,
    currency: "FCFA",
    condition: "NEW",
    category: "airpods",
    image: "/products/apple-airpods-4.jpg",
    images: ["/products/apple-airpods-4.jpg"],
    isFeatured: false,
    inStock: true,
    stockCount: 20,
    specs: [
      { key: "Puce", value: "Apple H2" },
      { key: "Son", value: "Audio spatial adaptatif" },
      { key: "Autonomie", value: "5h (30h avec boîtier)" },
      { key: "Résistance", value: "IPX4" },
      { key: "Boîtier", value: "USB-C" },
      { key: "Forme", value: "Intra-auriculaire open-ear" },
    ],
    description:
      "Les AirPods 4 apportent un son de qualité Pro dans un format ouvert repensé. Audio spatial, puce H2 et un nouveau design ajusté pour un confort maximal.",
  },
  {
    id: "14",
    slug: "casque-apple",
    title: "AirPods Max",
    subtitle: "Son haute fidélité. Design premium.",
    price: 320_000,
    currency: "FCFA",
    condition: "NEW",
    category: "airpods",
    image: "/products/casque-apple.jpg",
    images: ["/products/casque-apple.jpg"],
    isFeatured: false,
    inStock: true,
    stockCount: 4,
    specs: [
      { key: "Type", value: "Casque circum-auriculaire" },
      { key: "Puce", value: "Apple H1 (×2)" },
      { key: "ANC", value: "Réduction active du bruit" },
      { key: "Son", value: "Audio spatial dynamique" },
      { key: "Autonomie", value: "20h" },
      { key: "Connectique", value: "USB-C, Lightning (boîtier)" },
    ],
    description:
      "Les AirPods Max offrent une expérience audio immersive avec 40 mm de pilotes d'amplitude dynamique, une réduction de bruit active et le mode Transparence.",
  },
  {
    id: "15",
    slug: "adaptateur-usb-c-20w",
    title: "Adaptateur USB-C 20W",
    subtitle: "Charge rapide Apple officielle.",
    price: 18_000,
    currency: "FCFA",
    condition: "NEW",
    category: "accessoires",
    image: "/products/adaptador-usb-c-de-20w-apple-original.jpg",
    images: ["/products/adaptador-usb-c-de-20w-apple-original.jpg"],
    isFeatured: false,
    inStock: true,
    stockCount: 50,
    specs: [
      { key: "Puissance", value: "20W" },
      { key: "Connecteur", value: "USB-C" },
      { key: "Compatibilité", value: "iPhone 8 et supérieur, iPad" },
      { key: "Certifié", value: "Apple MFi" },
    ],
    description:
      "L'adaptateur secteur USB-C 20W d'Apple permet une charge rapide de votre iPhone. Certifié Apple MFi pour une sécurité maximale.",
  },
  {
    id: "16",
    slug: "pochette-iphone",
    title: "Pochette iPhone",
    subtitle: "Protection slim et premium.",
    price: 15_000,
    currency: "FCFA",
    condition: "NEW",
    category: "accessoires",
    image: "/products/pochette-iphone.jpg",
    images: ["/products/pochette-iphone.jpg"],
    isFeatured: false,
    inStock: true,
    stockCount: 30,
    specs: [
      { key: "Matière", value: "Cuir synthétique premium" },
      { key: "Compatibilité", value: "iPhone 13, 14, 15 Series" },
      { key: "Protection", value: "Chocs et rayures" },
      { key: "Accès", value: "Boutons et ports dégagés" },
    ],
    description:
      "Pochette de protection slim en cuir synthétique premium. Finition soignée pour un look élégant tout en protégeant efficacement votre iPhone.",
  },
  {
    id: "17",
    slug: "power-bank",
    title: "Power Bank 20 000 mAh",
    subtitle: "Batterie portable haute capacité.",
    price: 35_000,
    currency: "FCFA",
    condition: "NEW",
    category: "accessoires",
    image: "/products/power-bank.jpg",
    images: ["/products/power-bank.jpg"],
    isFeatured: false,
    inStock: true,
    stockCount: 25,
    specs: [
      { key: "Capacité", value: "20 000 mAh" },
      { key: "Sorties", value: "2× USB-A + 1× USB-C" },
      { key: "Charge rapide", value: "18W Power Delivery" },
      { key: "Poids", value: "420g" },
    ],
    description:
      "Power bank 20 000 mAh compatible iPhone, iPad et tout appareil USB. Charge rapide 18W pour recharger vos appareils 3 à 5 fois par charge.",
  },
];

export const CATEGORIES: { value: ProductCategory | "all"; label: string; icon: string }[] = [
  { value: "all", label: "Tout", icon: "◈" },
  { value: "iphone", label: "iPhone", icon: "📱" },
  { value: "mac", label: "Mac", icon: "💻" },
  { value: "airpods", label: "AirPods", icon: "🎧" },
  { value: "accessoires", label: "Accessoires", icon: "🔌" },
];

export function formatPrice(price: number, currency: string = "FCFA"): string {
  return `${price.toLocaleString("fr-FR")} ${currency}`;
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, limit);
}
