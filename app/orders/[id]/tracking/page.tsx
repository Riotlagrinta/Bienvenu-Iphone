"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/products-data";

interface TrackingPageProps {
  params: Promise<{ id: string }>;
}

const STEPS = [
  { status: "PENDING", label: "Commande enregistrée", desc: "La commande est enregistrée dans notre système." },
  { status: "CONFIRMED", label: "Préparation en magasin", desc: "Contrôle technique et emballage de l'appareil à Lomé." },
  { status: "SHIPPED", label: "En cours de livraison", desc: "Le livreur est en route vers votre adresse." },
  { status: "DELIVERED", label: "Commande livrée", desc: "Colis remis en mains propres au client." },
];

export default function OrderTrackingPage({ params }: TrackingPageProps) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/orders`);
        if (!res.ok) throw new Error("Erreur de chargement de la commande");
        const orders = await res.json();
        
        const found = orders.find((o: any) => o.id === orderId || o.orderRef === orderId);
        if (found) {
          setOrder(found);
        } else {
          setError("Commande introuvable");
        }
      } catch (err: any) {
        console.error("Failed to load tracking:", err);
        setError(err.message || "Impossible de charger le suivi de livraison");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <main className="container" style={{ padding: "80px 0", textAlign: "center" }}>
        <div className="btn-spinner" style={{ width: "36px", height: "36px", margin: "0 auto 16px" }} />
        <p className="muted">Chargement du suivi en temps réel...</p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="container" style={{ padding: "80px 0", textAlign: "center" }}>
        <h2>📍 Suivi de livraison introuvable</h2>
        <p className="muted">{error || "La commande n'a pas été trouvée."}</p>
        <Link href="/" className="btn btn-secondary" style={{ marginTop: "16px" }}>
          Retour à l'accueil
        </Link>
      </main>
    );
  }

  // Déterminer l'index de l'étape actuelle
  const getStepIndex = (status: string) => {
    switch (status) {
      case "PENDING": return 0;
      case "CONFIRMED": return 1;
      case "SHIPPED": return 2;
      case "DELIVERED": return 3;
      default: return 1;
    }
  };

  const currentStepIdx = getStepIndex(order.status);

  return (
    <main className="container" style={{ paddingBottom: "72px", paddingTop: "28px" }}>
      <nav className="breadcrumb" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link>
        <span className="breadcrumb-sep">›</span>
        <Link href="/dashboard">Mon compte</Link>
        <span className="breadcrumb-sep">›</span>
        <span>Suivi {order.orderRef}</span>
      </nav>

      <div className="cart-header">
        <div>
          <h1 className="catalog-title">Suivi de livraison en temps réel</h1>
          <p className="muted">
            Commande <strong>{order.orderRef}</strong> · Passée le {new Date(order.createdAt).toLocaleDateString("fr-FR")}
          </p>
        </div>
      </div>

      <div className="checkout-layout">
        {/* Colonne gauche : Stepper et Détails */}
        <div className="checkout-form-col">
          {/* Stepper de Livraison */}
          <div className="checkout-block">
            <h2 className="checkout-block-title">
              <span className="checkout-step-num">📍</span>
              Avancement de la livraison ({order.city})
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: "20px", marginTop: "24px", position: "relative" }}>
              {STEPS.map((step, idx) => {
                const isPassed = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;

                return (
                  <div key={step.status} style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
                    {/* Indicateur de cercle */}
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        background: isPassed ? (isCurrent ? "var(--accent)" : "#16a34a") : "var(--bg-soft)",
                        color: isPassed ? "#fff" : "var(--muted)",
                        border: isPassed ? "none" : "1px solid var(--line)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "bold",
                        fontSize: "0.9rem",
                        zIndex: 2,
                        flexShrink: 0,
                      }}
                    >
                      {isPassed ? (isCurrent ? "➔" : "✓") : idx + 1}
                    </div>

                    {/* Contenu de l'étape */}
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: "0.98rem", display: "block", color: isPassed ? "var(--text)" : "var(--muted)" }}>
                        {step.label}
                      </strong>
                      <span className="muted" style={{ fontSize: "0.85rem", lineHeight: "1.4" }}>
                        {step.desc}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fiche Livreur & Infoline */}
          <div className="checkout-block">
            <h2 className="checkout-block-title" style={{ fontSize: "1.05rem" }}>
              🛵 Livreur Assigné - Express Lomé
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginTop: "12px" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  background: "var(--bg-soft)",
                  border: "1px solid var(--line)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "22px",
                }}
              >
                👨‍✈️
              </div>
              <div>
                <strong style={{ fontSize: "0.95rem", display: "block" }}>Service Express Bienvenu iPhone</strong>
                <span className="muted" style={{ fontSize: "0.85rem" }}>Livraison sécurisée avec vérification sur place</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "18px", flexWrap: "wrap" }}>
              <a
                href={`https://wa.me/22890000000?text=Bonjour,%20je%20souhaite%20suivre%20ma%20commande%20${order.orderRef}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ padding: "8px 16px", fontSize: "0.88rem" }}
              >
                📲 Suivre via WhatsApp
              </a>
              <a
                href="tel:+22890000000"
                className="btn btn-secondary"
                style={{ padding: "8px 16px", fontSize: "0.88rem" }}
              >
                📞 Appeler la Boutique
              </a>
            </div>
          </div>
        </div>

        {/* Colonne droite : Actions Rapides */}
        <aside className="checkout-summary">
          <div className="cart-summary-card">
            <h2 className="cart-summary-title">Documents Officiels</h2>
            <p className="muted" style={{ fontSize: "0.84rem", marginBottom: "16px" }}>
              Consultez vos documents numériques téléchargeables et imprimables.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <Link
                href={`/orders/${order.id}/receipt`}
                className="btn btn-secondary"
                style={{ width: "100%", justifyContent: "flex-start", padding: "10px 14px", fontSize: "0.88rem" }}
              >
                🧾 Voir le Reçu / Facture PDF ↗
              </Link>
              <Link
                href={`/orders/${order.id}/warranty`}
                className="btn btn-secondary"
                style={{ width: "100%", justifyContent: "flex-start", padding: "10px 14px", fontSize: "0.88rem" }}
              >
                🛡️ Certificat de Garantie Officiel ↗
              </Link>
            </div>

            <hr style={{ margin: "20px 0", border: "none", borderTop: "1px solid var(--line)" }} />

            <div style={{ fontSize: "0.85rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span className="muted">Destinataire :</span>
                <strong>{order.customerFirstName} {order.customerLastName}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span className="muted">Adresse :</span>
                <strong>{order.address}, {order.city}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="muted">Montant Total :</span>
                <strong style={{ color: "#16a34a" }}>{formatPrice(order.totalAmount, "FCFA")}</strong>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
