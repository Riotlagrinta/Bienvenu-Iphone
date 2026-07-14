"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import DigitalReceipt from "@/components/DigitalReceipt";

interface ReceiptPageProps {
  params: Promise<{ id: string }>;
}

export default function OrderReceiptPage({ params }: ReceiptPageProps) {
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
        if (!res.ok) throw new Error("Erreur de récupération des commandes");
        const orders = await res.json();
        
        const found = orders.find((o: any) => o.id === orderId || o.orderRef === orderId);
        if (found) {
          setOrder(found);
        } else {
          setError("Commande introuvable");
        }
      } catch (err: any) {
        console.error("Failed to load receipt:", err);
        setError(err.message || "Impossible de charger la facture");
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
        <p className="muted">Chargement du reçu numérique...</p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="container" style={{ padding: "80px 0", textAlign: "center" }}>
        <h2>⚠️ Reçu non disponible</h2>
        <p className="muted">{error || "La commande recherchée n'a pas été trouvée."}</p>
        <Link href="/" className="btn btn-secondary" style={{ marginTop: "16px" }}>
          Retour à l'accueil
        </Link>
      </main>
    );
  }

  return (
    <main className="container" style={{ paddingBottom: "72px", paddingTop: "28px" }}>
      <nav className="breadcrumb no-print" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link>
        <span className="breadcrumb-sep">›</span>
        <Link href="/dashboard">Mon compte</Link>
        <span className="breadcrumb-sep">›</span>
        <span>Reçu {order.orderRef}</span>
      </nav>

      <DigitalReceipt
        orderRef={order.orderRef}
        dateStr={new Date(order.createdAt).toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
        customerName={`${order.customerFirstName} ${order.customerLastName}`}
        customerPhone={order.customerPhone}
        address={order.address}
        city={order.city}
        paymentMethod={order.paymentMethod || "cash"}
        mobileNumber={order.mobileNumber || ""}
        transactionRef={order.notes?.match(/Réf: ([^\s|]+)/)?.[1] || ""}
        items={order.items.map((i: any) => ({
          title: i.product?.title || i.title || "Produit Apple",
          condition: i.product?.condition || "NEW",
          storage: i.product?.storage,
          price: Number(i.price),
          quantity: i.quantity,
        }))}
        totalAmount={Number(order.totalAmount)}
      />
    </main>
  );
}
