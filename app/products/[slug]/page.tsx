"use client";

import { useState, useEffect } from "react";
import { notFound, useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  formatPrice,
  type Product,
} from "@/lib/products-data";
import { useCart } from "@/components/CartProvider";
import { useAuth } from "@/components/AuthProvider";

export default function ProductPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [reserving, setReserving] = useState(false);
  const [reserved, setReserved] = useState(false);

  useEffect(() => {
    const loadProductData = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/products");
        const productsList: Product[] = await res.json();
        
        const activeProduct = productsList.find((p) => p.slug === params.slug);
        if (activeProduct) {
          setProduct(activeProduct);
          // Filtrer les produits similaires
          const filtered = productsList
            .filter((p) => p.id !== activeProduct.id && p.category === activeProduct.category)
            .slice(0, 4);
          setRelated(filtered);
        } else {
          setProduct(null);
        }
      } catch (err) {
        console.error("Failed to load product", err);
      } finally {
        setLoading(false);
      }
    };
    if (params.slug) {
      loadProductData();
    }
  }, [params.slug]);

  const handleAddToCart = () => {
    if (product) {
      addItem(product);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    }
  };

  const handleReserve = async () => {
    if (!product) return;
    if (!user) {
      router.push(`/login?redirect=/products/${product.slug}`);
      return;
    }

    setReserving(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });

      const data = await res.json();
      if (res.ok) {
        setReserved(true);
        setProduct((prev) => prev ? { ...prev, stockCount: prev.stockCount - 1 } : null);
      } else {
        alert(data.error || "Erreur lors de la réservation");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau");
    } finally {
      setReserving(false);
    }
  };

  if (loading) {
    return (
      <main className="container muted" style={{ paddingBottom: "72px", paddingTop: "80px", textAlign: "center" }}>
        <p>Chargement du produit...</p>
      </main>
    );
  }

  if (!product) {
    notFound();
  }

  return (
    <main className="container" style={{ paddingBottom: "72px" }}>
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link>
        <span className="breadcrumb-sep">›</span>
        <Link href="/products">Boutique</Link>
        <span className="breadcrumb-sep">›</span>
        <span>{product.title}</span>
      </nav>

      {/* Fiche produit */}
      <div className="pdp-grid">
        {/* Galerie */}
        <div className="pdp-gallery">
          <div className="pdp-image-main">
            <img src={product.image} alt={product.title} />
          </div>
        </div>

        {/* Détails */}
        <div className="pdp-details">
          <div className="pdp-badges">
            <span className={`condition-pill${product.condition === "REFURBISHED" ? " pill-reco" : " pill-new"}`}>
              {product.condition === "NEW" ? "Neuf" : "Reconditionné"}
            </span>
            {product.badge && (
              <span className={`product-badge${product.condition === "REFURBISHED" ? " badge-reco" : ""}`}>
                {product.badge}
              </span>
            )}
          </div>

          <h1 className="pdp-title">{product.title}</h1>
          <p className="pdp-subtitle muted">{product.subtitle}</p>

          {/* Prix */}
          <div className="pdp-pricing">
            <strong className="pdp-price">{formatPrice(product.price, product.currency)}</strong>
            {product.originalPrice && (
              <>
                <span className="pdp-original">{formatPrice(product.originalPrice, product.currency)}</span>
                <span className="pdp-saving">
                  −{formatPrice(product.originalPrice - product.price, product.currency)}
                </span>
              </>
            )}
          </div>

          {/* Variantes */}
          {(product.storage || product.color) && (
            <div className="pdp-variants">
              {product.storage && (
                <div className="pdp-variant-chip">{product.storage}</div>
              )}
              {product.color && (
                <div className="pdp-variant-chip">{product.color}</div>
              )}
            </div>
          )}

          {/* Stock */}
          <p className={`pdp-stock${product.inStock ? " in-stock" : " out-stock"}`}>
            {product.inStock
              ? product.stockCount <= 3
                ? `⚡ Plus que ${product.stockCount} disponible${product.stockCount > 1 ? "s" : ""}`
                : "✓ En stock"
              : "✗ Rupture de stock"}
          </p>

          {/* Actions */}
          <div className="pdp-actions">
            <button
              className="btn btn-primary btn-large"
              id={`reserve-${product.slug}`}
              onClick={handleReserve}
              disabled={!product.inStock || reserving || reserved}
              type="button"
            >
              {reserving ? "Réservation en cours..." : reserved ? "✓ Réservé (24h)" : "Réserver ce produit"}
            </button>

            <button
              className={`btn btn-secondary btn-large pdp-add-cart${added ? " btn-added" : ""}`}
              id={`cart-${product.slug}`}
              onClick={handleAddToCart}
              disabled={!product.inStock || added}
              type="button"
            >
              {added ? "✓ Ajouté au panier" : "Ajouter au panier"}
            </button>
          </div>

          {added && (
            <div className="pdp-cart-hint">
              <a href="/cart" className="auth-link">Voir le panier →</a>
            </div>
          )}

          {reserved && (
            <div className="pdp-cart-hint" style={{ color: "#16a34a", fontWeight: "600" }}>
              ✓ Produit réservé avec succès pendant 24 heures !
            </div>
          )}

          <p className="pdp-auth-note muted">
            Un compte client est requis pour réserver ou commander.{" "}
            <Link href="/login" style={{ color: "var(--accent)" }}>Se connecter</Link>
          </p>

          {/* Contact */}
          <div className="pdp-contact">
            <p className="muted" style={{ margin: "0 0 10px", fontSize: "0.9rem" }}>
              Questions ? Contactez-nous directement
            </p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <a
                href="https://wa.me/22890000000"
                className="btn btn-secondary"
                target="_blank"
                rel="noopener noreferrer"
                id={`whatsapp-${product.slug}`}
              >
                📲 WhatsApp
              </a>
              <a href="tel:+22890000000" className="btn btn-secondary" id={`tel-${product.slug}`}>
                📞 Appeler
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Description + Specs */}
      <div className="pdp-info-grid">
        <div className="pdp-section">
          <h2 className="pdp-section-title">Description</h2>
          <p className="pdp-description">{product.description}</p>
          {product.condition === "REFURBISHED" && (
            <div className="reco-guarantee">
              <strong>🛡️ Garantie reconditionnement</strong>
              <p>Chaque appareil reconditionné est testé, nettoyé et certifié par nos techniciens. Batterie vérifiée, état cosmétique contrôlé. Garantie incluse.</p>
            </div>
          )}
        </div>

        <div className="pdp-section">
          <h2 className="pdp-section-title">Caractéristiques</h2>
          <ul className="specs-list">
            {product.specs.map((spec) => (
              <li key={spec.key} className="spec-row">
                <span className="spec-key">{spec.key}</span>
                <span className="spec-value">{spec.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Produits similaires */}
      {related.length > 0 && (
        <section className="pdp-related">
          <h2 className="pdp-section-title">Produits similaires</h2>
          <div className="catalog-grid catalog-grid-sm">
            {related.map((rel) => (
              <Link key={rel.id} href={`/products/${rel.slug}`} className="catalog-card">
                <span className={`condition-pill${rel.condition === "REFURBISHED" ? " pill-reco" : " pill-new"}`}>
                  {rel.condition === "NEW" ? "Neuf" : "Reconditionné"}
                </span>
                <div className="catalog-visual">
                  <img src={rel.image} alt={rel.title} loading="lazy" />
                </div>
                <div className="catalog-info">
                  <h3 className="catalog-product-title">{rel.title}</h3>
                  <strong className="catalog-price">{formatPrice(rel.price, rel.currency)}</strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
