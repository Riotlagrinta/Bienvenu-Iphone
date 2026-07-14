"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import WarrantyCertificate from "@/components/WarrantyCertificate";

interface WarrantyPageProps {
  params: Promise<{ id: string }>;
}

export default function OrderWarrantyPage({ params }: WarrantyPageProps) {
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
        console.error("Failed to load warranty:", err);
        setError(err.message || "Impossible de charger la garantie");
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
        <p className="muted">Génération du certificat de garantie...</p>
      </main>
    );
  }

  if (error || !order || !order.items || order.items.length === 0) {
    return (
      <main className="container" style={{ padding: "80px 0", textAlign: "center" }}>
        <h2>⚠️ Certificat de garantie indisponible</h2>
        <p className="muted">{error || "Aucun appareil éligible trouvé pour cette commande."}</p>
        <Link href="/" className="btn btn-secondary" style={{ marginTop: "16px" }}>
          Retour à l'accueil
        </Link>
      </main>
    );
  }

  // Prendre le premier produit de la commande
  const firstItem = order.items[0];

  return (
    <main className="container" style={{ paddingBottom: "72px", paddingTop: "28px" }}>
      <nav className="breadcrumb no-print" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link>
        <span className="breadcrumb-sep">›</span>
        <Link href="/dashboard">Mon compte</Link>
        <span className="breadcrumb-sep">›</span>
        <span>Garantie {order.orderRef}</span>
      </nav>

      <WarrantyCertificate
        orderRef={order.orderRef}
        customerName={`${order.customerFirstName} ${order.customerLastName}`}
        productTitle={firstItem.product?.title || firstItem.title || "Appareil Apple"}
        productCondition={firstItem.product?.condition || "NEW"}
        storage={firstItem.product?.storage}
        color={firstItem.product?.color}
        purchaseDate={order.createdAt}
      />
    </main>
  );
}
