"use client";

import { useCart } from "@/components/CartProvider";
import { useAuth } from "@/components/AuthProvider";
import { formatPrice } from "@/lib/products-data";
import Link from "next/link";

export default function CartPage() {
  const { items, count, total, removeItem, updateQty, clearCart } = useCart();
  const { user } = useAuth();

  // État vide
  if (items.length === 0) {
    return (
      <main className="cart-empty-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <span className="auth-icon">🛒</span>
          <h1 className="auth-title">Votre panier est vide</h1>
          <p className="auth-subtitle">
            Parcourez notre boutique et ajoutez des produits à votre panier.
          </p>
          <div style={{ marginTop: "28px" }}>
            <Link href="/products" className="btn btn-primary auth-submit">
              Voir la boutique
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const handleCheckout = () => {
    if (!user) {
      window.location.href = "/login";
    } else {
      // TODO: implémenter /checkout
      window.location.href = "/checkout";
    }
  };

  return (
    <main className="container" style={{ paddingBottom: "72px" }}>
      {/* Header */}
      <div className="cart-header">
        <div>
          <h1 className="catalog-title">Mon panier</h1>
          <p className="muted">
            {count} article{count > 1 ? "s" : ""}
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={clearCart}
          type="button"
          style={{ fontSize: "0.85rem" }}
        >
          Vider le panier
        </button>
      </div>

      <div className="cart-layout">
        {/* Liste des articles */}
        <div className="cart-items">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="cart-item">
              {/* Image */}
              <Link href={`/products/${product.slug}`} className="cart-item-img-wrap">
                <img
                  src={product.image}
                  alt={product.title}
                  className="cart-item-img"
                />
              </Link>

              {/* Infos */}
              <div className="cart-item-body">
                <div className="cart-item-top">
                  <div>
                    <Link href={`/products/${product.slug}`} className="cart-item-name">
                      {product.title}
                    </Link>
                    <p className="cart-item-meta muted">
                      {product.condition === "NEW" ? "Neuf" : "Reconditionné"}
                      {product.storage ? ` · ${product.storage}` : ""}
                      {product.color ? ` · ${product.color}` : ""}
                    </p>
                  </div>
                  <button
                    className="cart-item-remove"
                    onClick={() => removeItem(product.id)}
                    aria-label={`Supprimer ${product.title}`}
                    type="button"
                  >
                    ✕
                  </button>
                </div>

                {/* Contrôle quantité + prix */}
                <div className="cart-item-bottom">
                  <div className="qty-control">
                    <button
                      className="qty-btn"
                      onClick={() => updateQty(product.id, quantity - 1)}
                      disabled={quantity <= 1}
                      aria-label="Diminuer la quantité"
                      type="button"
                    >
                      −
                    </button>
                    <span className="qty-value">{quantity}</span>
                    <button
                      className="qty-btn"
                      onClick={() => updateQty(product.id, quantity + 1)}
                      disabled={quantity >= product.stockCount}
                      aria-label="Augmenter la quantité"
                      type="button"
                    >
                      +
                    </button>
                  </div>
                  <strong className="cart-item-price">
                    {formatPrice(product.price * quantity, product.currency)}
                  </strong>
                </div>

                {/* Alerte stock */}
                {quantity >= product.stockCount && (
                  <p className="stock-alert" style={{ marginTop: "8px" }}>
                    Quantité maximum atteinte
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Récapitulatif */}
        <aside className="cart-summary">
          <div className="cart-summary-card">
            <h2 className="cart-summary-title">Récapitulatif</h2>

            <div className="cart-summary-rows">
              <div className="cart-summary-row">
                <span>Sous-total ({count} article{count > 1 ? "s" : ""})</span>
                <strong>{formatPrice(total, "FCFA")}</strong>
              </div>
              <div className="cart-summary-row muted" style={{ fontSize: "0.85rem" }}>
                <span>Livraison</span>
                <span>À confirmer</span>
              </div>
            </div>

            <div className="cart-summary-total">
              <span>Total estimé</span>
              <strong className="cart-total-price">{formatPrice(total, "FCFA")}</strong>
            </div>

            <button
              className="btn btn-primary auth-submit"
              onClick={handleCheckout}
              type="button"
              style={{ marginTop: "20px" }}
            >
              {user ? "Passer la commande →" : "Se connecter pour commander →"}
            </button>

            {!user && (
              <p className="muted" style={{ textAlign: "center", fontSize: "0.82rem", marginTop: "12px" }}>
                Un compte est requis pour finaliser la commande.
              </p>
            )}

            <Link
              href="/products"
              className="cart-continue-link"
            >
              ← Continuer mes achats
            </Link>
          </div>

          {/* Réassurance */}
          <div className="cart-reassurance">
            <div className="reassurance-item">
              <span>🔒</span>
              <span>Paiement sécurisé (T-Money, Flooz)</span>
            </div>
            <div className="reassurance-item">
              <span>📞</span>
              <span>Support par WhatsApp</span>
            </div>
            <div className="reassurance-item">
              <span>🛡️</span>
              <span>Garantie sur les reconditionnés</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
