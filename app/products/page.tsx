"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  CATEGORIES,
  formatPrice,
  type Product,
  type ProductCategory,
  type ProductCondition,
} from "@/lib/products-data";
import { useCart } from "@/components/CartProvider";

export default function ProductsPage() {
  const { addItem } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/products");
        if (!res.ok) {
          throw new Error(`Erreur HTTP: ${res.status}`);
        }
        const data = await res.json();
        if (Array.isArray(data)) {
          setProducts(data);
        } else {
          console.error("Format inattendu, un tableau était attendu :", data);
          setProducts([]);
        }
      } catch (err) {
        console.error("Failed to fetch products", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleQuickAdd = (product: Product, e: React.MouseEvent) => {
    e.preventDefault(); // ne pas naviguer vers la page produit
    e.stopPropagation();
    addItem(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const [activeCategory, setActiveCategory] = useState<ProductCategory | "all">("all");
  const [activeCondition, setActiveCondition] = useState<ProductCondition | "all">("all");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const filtered = useMemo(() => {
    let list = [...products];

    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (activeCondition !== "all") {
      list = list.filter((p) => p.condition === activeCondition);
    }

    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));

    return list;
  }, [products, activeCategory, activeCondition, sortBy]);

  return (
    <main className="container" style={{ paddingBottom: "72px" }}>
      {/* Header */}
      <div className="catalog-header">
        <div>
          <h1 className="catalog-title">Boutique</h1>
          <p className="muted">{filtered.length} produit{filtered.length > 1 ? "s" : ""} disponible{filtered.length > 1 ? "s" : ""}</p>
        </div>
        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          aria-label="Trier les produits"
        >
          <option value="featured">À la une</option>
          <option value="price-asc">Prix croissant</option>
          <option value="price-desc">Prix décroissant</option>
        </select>
      </div>

      {/* Filtres catégories */}
      <div className="filter-bar">
        <div className="filter-chips" role="group" aria-label="Filtrer par catégorie">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              className={`chip${activeCategory === cat.value ? " chip-active" : ""}`}
              onClick={() => setActiveCategory(cat.value as typeof activeCategory)}
              aria-pressed={activeCategory === cat.value}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        <div className="condition-toggle" role="group" aria-label="Filtrer par condition">
          {([
            { value: "all", label: "Tous" },
            { value: "NEW", label: "Neuf" },
            { value: "REFURBISHED", label: "Reconditionné" },
          ] as const).map((c) => (
            <button
              key={c.value}
              className={`toggle-btn${activeCondition === c.value ? " toggle-active" : ""}`}
              onClick={() => setActiveCondition(c.value as typeof activeCondition)}
              aria-pressed={activeCondition === c.value}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grille produits */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "80px 0" }} className="muted">
          <p>Chargement du catalogue...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p>Aucun produit ne correspond à ces filtres.</p>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setActiveCategory("all");
              setActiveCondition("all");
            }}
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="catalog-grid">
          {filtered.map((product) => (
            <Link key={product.id} href={`/products/${product.slug}`} className="catalog-card" aria-label={`Voir ${product.title}`}>
              {/* Badge */}
              {product.badge && (
                <span className={`product-badge${product.condition === "REFURBISHED" ? " badge-reco" : ""}`}>
                  {product.badge}
                </span>
              )}

              {/* Condition pill */}
              <span className={`condition-pill${product.condition === "REFURBISHED" ? " pill-reco" : " pill-new"}`}>
                {product.condition === "NEW" ? "Neuf" : "Reconditionné"}
              </span>

              {/* Image */}
              <div className="catalog-visual">
                <img src={product.image} alt={product.title} loading="lazy" />
              </div>

              {/* Info */}
              <div className="catalog-info">
                <h2 className="catalog-product-title">{product.title}</h2>
                {product.storage && (
                  <p className="catalog-meta">{product.storage}{product.color ? ` · ${product.color}` : ""}</p>
                )}
                <div className="catalog-pricing">
                  <strong className="catalog-price">{formatPrice(product.price, product.currency)}</strong>
                  {product.originalPrice && (
                    <span className="catalog-original">{formatPrice(product.originalPrice, product.currency)}</span>
                  )}
                </div>
                {product.stockCount <= 3 && product.inStock && (
                  <p className="stock-alert">Plus que {product.stockCount} en stock</p>
                )}

                {/* Bouton ajout rapide */}
                {product.inStock && (
                  <button
                    className={`catalog-quick-add${addedId === product.id ? " quick-add-done" : ""}`}
                    onClick={(e) => handleQuickAdd(product, e)}
                    type="button"
                    aria-label={`Ajouter ${product.title} au panier`}
                  >
                    {addedId === product.id ? "✓" : "+"}
                  </button>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
