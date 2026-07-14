"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { PRODUCTS, formatPrice } from "@/lib/products-data";
import { getDailyDeliveryToken } from "@/lib/delivery-service";
import QRCode from "qrcode";

type AdminTab = "overview" | "products" | "orders" | "tradeins" | "clients" | "notifications" | "settings";

// ─── Données simulées commandes ────────────────────────────────────────────────
const MOCK_ORDERS = [
  { ref: "BIV-K8J2X", customer: "Koffi Mensah", product: "iPhone 17 Pro Max", amount: 1_150_000, status: "confirmed", date: "2026-07-07", payment: "T-Money" },
  { ref: "BIV-A3N7P", customer: "Amina Touré", product: "MacBook Air M4", amount: 945_000, status: "pending", date: "2026-07-07", payment: "Flooz" },
  { ref: "BIV-R5T1Q", customer: "Romain Agbeko", product: "AirPods Pro 2", amount: 195_000, status: "delivered", date: "2026-07-06", payment: "Livraison" },
  { ref: "BIV-M9L4W", customer: "Marie Sossou", product: "iPhone 14 Pro Max", amount: 780_000, status: "confirmed", date: "2026-07-06", payment: "T-Money" },
  { ref: "BIV-E2V8H", customer: "Edem Konan", product: "iPhone 12", amount: 190_000, status: "cancelled", date: "2026-07-05", payment: "Flooz" },
];

const MOCK_NOTIFICATIONS = [
  { id: 1, title: "Nouveau message WhatsApp reçu", message: "Demande de transaction pour iPhone 14 Pro Max de Romain.", time: "Il y a 5 min", read: false, icon: "💬" },
  { id: 2, title: "Nouvelle commande BIV-A3N7P", message: "Amina Touré a validé une commande de 945,000 FCFA par Flooz.", time: "Il y a 10 min", read: false, icon: "🛒" },
  { id: 3, title: "Alerte de reprise d'appareil", message: "Estimation de reprise complétée pour un iPhone 13 (280,000 FCFA).", time: "Il y a 1 heure", read: true, icon: "📱" },
  { id: 4, title: "Stock critique", message: "Le stock de l'iPhone 17 Pro Max est maintenant à 1.", time: "Il y a 3 heures", read: true, icon: "⚠️" },
];

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  pending:   { label: "En attente",  cls: "status-pending" },
  confirmed: { label: "Confirmée",   cls: "status-confirmed" },
  delivered: { label: "Livrée",      cls: "status-delivered" },
  cancelled: { label: "Annulée",     cls: "status-cancelled" },
  PENDING:   { label: "En attente",  cls: "status-pending" },
  CONFIRMED: { label: "Confirmée",   cls: "status-confirmed" },
  DELIVERED: { label: "Livrée",      cls: "status-delivered" },
  CANCELLED: { label: "Annulée",     cls: "status-cancelled" },
};

// ─── Composant KPI ─────────────────────────────────────────────────────────────
function KpiCard({ icon, label, value, sub, color = "var(--text)" }: {
  icon: string; label: string; value: string; sub?: string; color?: string;
}) {
  return (
    <div className="admin-kpi">
      <span className="admin-kpi-icon" style={{ background: `${color}18` }}>{icon}</span>
      <div>
        <p className="admin-kpi-label">{label}</p>
        <strong className="admin-kpi-value" style={{ color }}>{value}</strong>
        {sub && <span className="admin-kpi-sub">{sub}</span>}
      </div>
    </div>
  );
}

// ─── Dashboard principal ───────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [dailyToken, setDailyToken] = useState<string>("");

  // États pour les produits dynamiques
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);

  // États pour la modale de modification
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editStock, setEditStock] = useState<number>(0);
  const [editImage, setEditImage] = useState<string>("");
  const [savingProduct, setSavingProduct] = useState<boolean>(false);

  // États pour les données d'administration réelles
  const [orders, setOrders] = useState<any[]>([]);
  const [tradeIns, setTradeIns] = useState<any[]>([]);
  const [valuations, setValuations] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState<boolean>(true);

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchAdminData = async () => {
    try {
      setLoadingAdminData(true);
      const res = await fetch("/api/admin/dashboard");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setTradeIns(data.tradeIns || []);
        setValuations(data.valuations || []);
        setReservations(data.reservations || []);
        setProfiles(data.profiles || []);
      }
    } catch (err) {
      console.error("Failed to fetch admin data", err);
    } finally {
      setLoadingAdminData(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchAdminData();
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/login");
      } else {
        const role = (user as any).role || (user.user_metadata as any)?.role;
        if (role !== "ADMIN" && role !== "SELLER") {
          router.replace("/");
        }
      }
    }
  }, [user, loading, router]);

  // Générer le QR Code sécurisé renouvelé toutes les 24h
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = getDailyDeliveryToken();
      setDailyToken(token);
      
      const host = window.location.origin;
      const deliveryUrl = `${host}/delivery?token=${token}`;
      
      QRCode.toDataURL(
        deliveryUrl,
        { width: 200, margin: 2, color: { dark: "#111111", light: "#ffffff" } },
        (err, url) => {
          if (!err) setQrCodeUrl(url);
        }
      );
    }
  }, []);

  // Handler de modification de produit
  const handleEditClick = (product: any) => {
    setEditingProduct(product);
    setEditPrice(product.price);
    setEditStock(product.stockCount);
    setEditImage(product.image);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      setSavingProduct(true);
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingProduct.id,
          price: editPrice,
          stockQuantity: editStock,
          image: editImage,
        }),
      });

      if (res.ok) {
        await fetchProducts();
        setEditingProduct(null);
      } else {
        alert("Erreur lors de l'enregistrement");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch("/api/admin/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });
      if (res.ok) {
        await fetchAdminData();
      } else {
        alert("Erreur lors de la mise à jour du statut");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau");
    }
  };

  const handleUpdateReservationStatus = async (reservationId: string, reservationStatus: string) => {
    try {
      const res = await fetch("/api/admin/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reservationId, reservationStatus }),
      });
      if (res.ok) {
        await fetchAdminData();
      } else {
        alert("Erreur lors de la mise à jour de la réservation");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau");
    }
  };

  const handleUpdateTradeInStatus = async (tradeInId: string, tradeInStatus: string, finalPrice?: number) => {
    try {
      const res = await fetch("/api/admin/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tradeInId, tradeInStatus, finalPrice }),
      });
      if (res.ok) {
        await fetchAdminData();
      } else {
        alert("Erreur lors de la mise à jour de l'échange");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau");
    }
  };

  const handleUpdateProfile = async (profileId: string, profileRole?: string, profileIsActive?: boolean) => {
    try {
      const res = await fetch("/api/admin/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId, profileRole, profileIsActive }),
      });
      if (res.ok) {
        await fetchAdminData();
      } else {
        alert("Erreur lors de la mise à jour du profil");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau");
    }
  };

  // Vérification de sécurité active
  const role = (user as any)?.role || (user?.user_metadata as any)?.role;
  const isAuthorized = user && (role === "ADMIN" || role === "SELLER");

  if (loading || !isAuthorized) {
    return (
      <main className="auth-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <span className="auth-icon">🔐</span>
          <h1 className="auth-title">Accès Limité</h1>
          <p className="auth-subtitle">Vérification des droits d'accès en cours…</p>
        </div>
      </main>
    );
  }

  // Calculs stats basés sur les produits et commandes dynamiques
  const totalProducts = products.length;
  const inStockCount = products.filter((p) => p.inStock).length;
  const lowStockCount = products.filter((p) => p.inStock && p.stockCount <= 3).length;
  const totalRevenue = orders.filter((o) => o.status !== "CANCELLED").reduce((s, o) => s + o.totalAmount, 0);
  const pendingOrders = orders.filter((o) => o.status === "PENDING").length;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const pendingReservations = valuations.length; // Ou utiliser les vraies réservations
  const pendingTradeIns = tradeIns.filter((t) => t.status === "SUBMITTED").length;
  const activeReservationsCount = reservations.filter((r) => r.status === "PENDING").length;

  const tabs: { id: AdminTab; label: string; icon: string; badge?: number }[] = [
    { id: "overview",  label: "Vue d'ensemble", icon: "📊" },
    { id: "products",  label: "Catalogue",       icon: "📦" },
    { id: "orders",    label: "Commandes",        icon: "🛒", badge: pendingOrders },
    { id: "tradeins",  label: "Échanges & Réservations", icon: "🔄", badge: pendingTradeIns + activeReservationsCount },
    { id: "clients",   label: "Clients & Rôles",  icon: "👥", badge: profiles.filter(p => !p.isActive).length },
    { id: "notifications", label: "Notifications", icon: "🔔", badge: unreadCount },
    { id: "settings",  label: "Paramètres",       icon: "⚙️" },
  ];

  return (
    <main className="container" style={{ paddingBottom: "72px" }}>
      {/* ── En-tête ── */}
      <div className="admin-header">
        <div>
          <h1 className="catalog-title">Dashboard Admin</h1>
          <p className="muted">Connecté en tant que <strong>{user?.email || "Mode Démo Admin"}</strong></p>
        </div>
        <div className="admin-header-actions">
          <a href="/products" className="btn btn-secondary" style={{ fontSize: "0.85rem" }}>
            Voir la boutique ↗
          </a>
        </div>
      </div>

      {/* ── Navigation onglets ── */}
      <div className="admin-tabs">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={`admin-tab${activeTab === t.id ? " admin-tab-active" : ""}`}
            onClick={() => setActiveTab(t.id)}
            type="button"
            style={{ position: "relative" }}
          >
            <span>{t.icon}</span>
            {t.label}
            {t.badge !== undefined && t.badge > 0 && (
              <span className="tab-badge" style={{
                position: "absolute",
                top: "4px",
                right: "-2px",
                background: "#e53e3e",
                color: "#fff",
                borderRadius: "50%",
                width: "16px",
                height: "16px",
                fontSize: "0.68rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "700"
              }}>
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════
          Onglet 1 — Vue d'ensemble
      ══════════════════════════════════════════════ */}
      {activeTab === "overview" && (
        <div className="admin-content">
          {/* KPIs */}
          <div className="admin-kpi-grid">
            <KpiCard icon="💰" label="Revenus totaux" value={formatPrice(totalRevenue, "FCFA")} sub="Commandes non annulées" color="#0f62fe" />
            <KpiCard icon="📦" label="Produits actifs" value={`${inStockCount} / ${totalProducts}`} sub="En stock" color="#16a34a" />
            <KpiCard icon="⚡" label="Stock faible" value={`${lowStockCount} produit${lowStockCount > 1 ? "s" : ""}`} sub="≤ 3 unités" color="#d97706" />
            <KpiCard icon="🕐" label="Commandes en attente" value={`${pendingOrders}`} sub="À traiter" color="#dc2626" />
          </div>

          {/* Alertes stock */}
          {lowStockCount > 0 && (
            <div className="admin-section">
              <h2 className="admin-section-title">⚠️ Alertes stock faible</h2>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Produit</th>
                      <th>Catégorie</th>
                      <th>Condition</th>
                      <th>Stock</th>
                      <th>Prix</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.filter((p) => p.inStock && p.stockCount <= 3).map((p) => (
                      <tr key={p.id}>
                        <td><strong>{p.title}</strong></td>
                        <td className="muted">{p.category}</td>
                        <td>
                          <span className={`condition-pill ${p.condition === "NEW" ? "pill-new" : "pill-reco"}`} style={{ fontSize: "0.75rem" }}>
                            {p.condition === "NEW" ? "Neuf" : "Reconditionné"}
                          </span>
                        </td>
                        <td><span className="stock-alert" style={{ margin: 0 }}>⚡ {p.stockCount} restant{p.stockCount > 1 ? "s" : ""}</span></td>
                        <td>{formatPrice(p.price, p.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Commandes récentes */}
          <div className="admin-section">
            <div className="admin-section-header">
              <h2 className="admin-section-title">Commandes récentes</h2>
              <button className="btn btn-secondary" style={{ fontSize: "0.82rem" }} onClick={() => setActiveTab("orders")}>
                Voir tout →
              </button>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Référence</th>
                    <th>Client</th>
                    <th>Date</th>
                    <th>Montant</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingAdminData ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", padding: "20px" }} className="muted">Chargement…</td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", padding: "20px" }} className="muted">Aucune commande récente</td>
                    </tr>
                  ) : (
                    orders.slice(0, 3).map((o) => (
                      <tr key={o.id}>
                        <td><code className="order-ref">{o.orderNumber}</code></td>
                        <td>{o.customerName}</td>
                        <td className="muted" style={{ fontSize: "0.82rem" }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td><strong>{formatPrice(o.totalAmount, "FCFA")}</strong></td>
                        <td>
                          <span className={`order-status ${STATUS_LABELS[o.status]?.cls || "status-pending"}`}>
                            {STATUS_LABELS[o.status]?.label || o.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          Onglet 2 — Catalogue
      ══════════════════════════════════════════════ */}
      {activeTab === "products" && (
        <div className="admin-content">
          <div className="admin-section-header" style={{ marginBottom: "20px" }}>
            <h2 className="admin-section-title" style={{ margin: 0 }}>
              {totalProducts} produits
            </h2>
            <button className="btn btn-primary" style={{ fontSize: "0.85rem" }} type="button">
              + Ajouter un produit
            </button>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Produit</th>
                  <th>Catégorie</th>
                  <th>Condition</th>
                  <th>Prix</th>
                  <th>Stock</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {loadingProducts ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: "40px" }} className="muted">
                      Chargement du catalogue...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: "40px" }} className="muted">
                      Aucun produit trouvé.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="admin-product-thumb">
                          <img src={p.image} alt={p.title} />
                        </div>
                      </td>
                      <td>
                        <strong style={{ fontSize: "0.9rem" }}>{p.title}</strong>
                        {p.storage && <span className="muted" style={{ display: "block", fontSize: "0.78rem" }}>{p.storage}{p.color ? ` · ${p.color}` : ""}</span>}
                      </td>
                      <td className="muted" style={{ textTransform: "capitalize" }}>{p.category}</td>
                      <td>
                        <span className={`condition-pill ${p.condition === "NEW" ? "pill-new" : "pill-reco"}`} style={{ fontSize: "0.75rem" }}>
                          {p.condition === "NEW" ? "Neuf" : "Reconditionné"}
                        </span>
                      </td>
                      <td><strong style={{ fontSize: "0.9rem" }}>{formatPrice(p.price, p.currency)}</strong></td>
                      <td>
                        {!p.inStock ? (
                          <span style={{ color: "#dc2626", fontSize: "0.82rem" }}>Rupture</span>
                        ) : p.stockCount <= 3 ? (
                          <span className="stock-alert" style={{ margin: 0, fontSize: "0.82rem" }}>⚡ {p.stockCount}</span>
                        ) : (
                          <span style={{ color: "#16a34a", fontSize: "0.82rem" }}>✓ {p.stockCount}</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <a href={`/products/${p.slug}`} className="admin-action-btn" title="Voir">👁</a>
                          <button 
                            className="admin-action-btn" 
                            title="Modifier" 
                            type="button"
                            onClick={() => handleEditClick(p)}
                          >
                            ✏️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          Onglet 3 — Commandes
      ══════════════════════════════════════════════ */}
      {activeTab === "orders" && (
        <div className="admin-content">
          <h2 className="admin-section-title" style={{ marginBottom: "20px" }}>
            {orders.length} commande{orders.length > 1 ? "s" : ""} reçue{orders.length > 1 ? "s" : ""}
          </h2>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Client</th>
                  <th>Téléphone</th>
                  <th>Articles</th>
                  <th>Montant</th>
                  <th>Date</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingAdminData ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: "center", padding: "40px" }} className="muted">
                      Chargement des commandes...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: "center", padding: "40px" }} className="muted">
                      Aucune commande enregistrée.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id}>
                      <td><code className="order-ref">{o.orderNumber}</code></td>
                      <td><strong style={{ fontSize: "0.9rem" }}>{o.customerName}</strong></td>
                      <td className="muted" style={{ fontSize: "0.85rem" }}>+228 {o.customerPhone}</td>
                      <td className="muted" style={{ fontSize: "0.85rem" }}>
                        {o.items?.map((item: any) => `${item.productName} (x${item.quantity})`).join(", ") || "Aucun article"}
                      </td>
                      <td><strong>{formatPrice(o.totalAmount, "FCFA")}</strong></td>
                      <td className="muted" style={{ fontSize: "0.82rem" }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`order-status ${STATUS_LABELS[o.status]?.cls || "status-pending"}`}>
                          {STATUS_LABELS[o.status]?.label || o.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          {o.status === "PENDING" && (
                            <button
                              className="btn btn-primary"
                              style={{ fontSize: "0.75rem", padding: "6px 10px" }}
                              onClick={() => handleUpdateOrderStatus(o.id, "CONFIRMED")}
                              type="button"
                            >
                              Confirmer
                            </button>
                          )}
                          {o.status === "CONFIRMED" && (
                            <button
                              className="btn btn-primary"
                              style={{ fontSize: "0.75rem", padding: "6px 10px", background: "#16a34a" }}
                              onClick={() => handleUpdateOrderStatus(o.id, "DELIVERED")}
                              type="button"
                            >
                              Livrer
                            </button>
                          )}
                          {o.status !== "DELIVERED" && o.status !== "CANCELLED" && (
                            <button
                              className="btn btn-secondary"
                              style={{ fontSize: "0.75rem", padding: "6px 10px", color: "#dc2626" }}
                              onClick={() => handleUpdateOrderStatus(o.id, "CANCELLED")}
                              type="button"
                            >
                              Annuler
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          Onglet — Échanges & Estimations (Trade-ins)
      ══════════════════════════════════════════════ */}
      {activeTab === "tradeins" && (
        <div className="admin-content animate-fade-in">
          {/* Section 1 — Échanges */}
          <div className="admin-section">
            <h2 className="admin-section-title">🔄 Demandes d'échange ({tradeIns.length})</h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Appareil</th>
                    <th>Capacité</th>
                    <th>État déclaré</th>
                    <th>Pannes / Notes</th>
                    <th>Date</th>
                    <th>Prix Estimé</th>
                    <th>Prix Final</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingAdminData ? (
                    <tr>
                      <td colSpan={10} style={{ textAlign: "center", padding: "30px" }} className="muted">Chargement...</td>
                    </tr>
                  ) : tradeIns.length === 0 ? (
                    <tr>
                      <td colSpan={10} style={{ textAlign: "center", padding: "30px" }} className="muted">Aucun échange demandé en base</td>
                    </tr>
                  ) : (
                    tradeIns.map((t) => {
                      const estimatedVal = t.expectedValue ? Number(t.expectedValue) : null;
                      const finalVal = t.offer?.offeredCashAmount ? Number(t.offer.offeredCashAmount) : null;
                      const diff = estimatedVal && finalVal ? finalVal - estimatedVal : null;

                      return (
                        <tr key={t.id}>
                          <td><strong>ID: {t.profileId.slice(0, 8)}...</strong></td>
                          <td><strong>{t.clientDeviceBrand} {t.clientDeviceModel}</strong></td>
                          <td className="muted">{t.clientDeviceStorage}</td>
                          <td>
                            <span className="condition-pill pill-reco" style={{ fontSize: "0.75rem" }}>
                              {t.clientDeviceCondition}
                            </span>
                          </td>
                          <td className="muted" style={{ fontSize: "0.85rem" }}>{t.clientDeviceNotes || "Aucune description"}</td>
                          <td className="muted" style={{ fontSize: "0.82rem" }}>{new Date(t.createdAt).toLocaleDateString()}</td>
                          <td>
                            {estimatedVal ? (
                              <strong className="pdp-price" style={{ fontSize: "0.85rem" }}>{formatPrice(estimatedVal, "FCFA")}</strong>
                            ) : (
                              <span className="muted">—</span>
                            )}
                          </td>
                          <td>
                            {finalVal ? (
                              <div>
                                <strong style={{ color: "#16a34a", fontSize: "0.85rem" }}>{formatPrice(finalVal, "FCFA")}</strong>
                                {diff !== null && (
                                  <div style={{ fontSize: "0.72rem", color: diff >= 0 ? "#16a34a" : "#dc2626", fontWeight: "600" }}>
                                    {diff >= 0 ? "+" : ""}{formatPrice(diff, "FCFA")}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="muted">—</span>
                            )}
                          </td>
                          <td>
                            <span className={`order-status ${t.status === "APPROVED" ? "status-delivered" : t.status === "REJECTED" ? "status-cancelled" : "status-pending"}`}>
                              {t.status === "APPROVED" ? "Accepté" : t.status === "REJECTED" ? "Refusé" : "En attente"}
                            </span>
                          </td>
                          <td>
                            {t.status === "SUBMITTED" && (
                              <div style={{ display: "flex", gap: "6px" }}>
                                <button
                                  className="btn btn-primary"
                                  style={{ fontSize: "0.75rem", padding: "6px 10px", background: "#16a34a" }}
                                  onClick={() => {
                                    const priceStr = prompt("Saisissez le prix de reprise final négocié (FCFA) :");
                                    if (priceStr !== null) {
                                      const finalPrice = parseFloat(priceStr);
                                      if (!isNaN(finalPrice)) {
                                        handleUpdateTradeInStatus(t.id, "APPROVED", finalPrice);
                                      } else {
                                        alert("Veuillez saisir un nombre valide");
                                      }
                                    }
                                  }}
                                  type="button"
                                >
                                  Accepter
                                </button>
                                <button
                                  className="btn btn-secondary"
                                  style={{ fontSize: "0.75rem", padding: "6px 10px", color: "#dc2626" }}
                                  onClick={() => handleUpdateTradeInStatus(t.id, "REJECTED")}
                                  type="button"
                                >
                                  Refuser
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2 — Réservations */}
          <div className="admin-section" style={{ marginTop: "40px" }}>
            <h2 className="admin-section-title">📅 Réservations de produits ({reservations.length})</h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Produit réservé</th>
                    <th>Date de création</th>
                    <th>Expire le</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingAdminData ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: "30px" }} className="muted">Chargement...</td>
                    </tr>
                  ) : reservations.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: "30px" }} className="muted">Aucune réservation en base</td>
                    </tr>
                  ) : (
                    reservations.map((r) => (
                      <tr key={r.id}>
                        <td><strong>{r.profile?.fullName || "Anonyme"}</strong></td>
                        <td><strong>{r.product?.title}</strong></td>
                        <td className="muted" style={{ fontSize: "0.82rem" }}>{new Date(r.createdAt).toLocaleString()}</td>
                        <td className="muted" style={{ fontSize: "0.82rem" }}>{new Date(r.expiresAt).toLocaleString()}</td>
                        <td>
                          <span className={`order-status ${r.status === "CONFIRMED" ? "status-confirmed" : r.status === "COMPLETED" ? "status-delivered" : r.status === "CANCELLED" ? "status-cancelled" : "status-pending"}`}>
                            {r.status === "PENDING" && "En attente"}
                            {r.status === "CONFIRMED" && "Validée (24h)"}
                            {r.status === "COMPLETED" && "Honorée (Achat)"}
                            {r.status === "CANCELLED" && "Annulée"}
                          </span>
                        </td>
                        <td>
                          {r.status === "PENDING" && (
                            <div style={{ display: "flex", gap: "6px" }}>
                              <button
                                className="btn btn-primary"
                                style={{ fontSize: "0.75rem", padding: "6px 10px" }}
                                onClick={() => handleUpdateReservationStatus(r.id, "CONFIRMED")}
                                type="button"
                              >
                                Confirmer
                              </button>
                              <button
                                className="btn btn-secondary"
                                style={{ fontSize: "0.75rem", padding: "6px 10px", color: "#dc2626" }}
                                onClick={() => handleUpdateReservationStatus(r.id, "CANCELLED")}
                                type="button"
                              >
                                Annuler
                              </button>
                            </div>
                          )}
                          {r.status === "CONFIRMED" && (
                            <div style={{ display: "flex", gap: "6px" }}>
                              <button
                                className="btn btn-primary"
                                style={{ fontSize: "0.75rem", padding: "6px 10px", background: "#16a34a" }}
                                onClick={() => handleUpdateReservationStatus(r.id, "COMPLETED")}
                                type="button"
                              >
                                Terminer l'achat
                              </button>
                              <button
                                className="btn btn-secondary"
                                style={{ fontSize: "0.75rem", padding: "6px 10px", color: "#dc2626" }}
                                onClick={() => handleUpdateReservationStatus(r.id, "CANCELLED")}
                                type="button"
                              >
                                Annuler
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 3 — Estimations */}
          <div className="admin-section" style={{ marginTop: "40px" }}>
            <h2 className="admin-section-title">📱 Estimations générées en ligne ({valuations.length})</h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Appareil</th>
                    <th>Batterie</th>
                    <th>Stockage</th>
                    <th>État</th>
                    <th>Estimation Min</th>
                    <th>Estimation Max</th>
                    <th>Pannes / Notes</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingAdminData ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: "30px" }} className="muted">Chargement...</td>
                    </tr>
                  ) : valuations.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: "30px" }} className="muted">Aucune estimation calculée en ligne</td>
                    </tr>
                  ) : (
                    valuations.map((v) => (
                      <tr key={v.id}>
                        <td><strong>{v.deviceBrand} {v.deviceModel}</strong></td>
                        <td className="muted">{v.batteryHealth}</td>
                        <td className="muted">{v.deviceStorage}</td>
                        <td>
                          <span className="condition-pill pill-new" style={{ fontSize: "0.75rem" }}>
                            {v.deviceCondition}
                          </span>
                        </td>
                        <td><strong style={{ color: "#16a34a" }}>{formatPrice(v.estimatedMin, "FCFA")}</strong></td>
                        <td><strong style={{ color: "#16a34a" }}>{formatPrice(v.estimatedMax, "FCFA")}</strong></td>
                        <td className="muted" style={{ fontSize: "0.82rem" }}>{v.notes}</td>
                        <td className="muted" style={{ fontSize: "0.82rem" }}>{new Date(v.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          Onglet — Clients & Rôles
      ══════════════════════════════════════════════ */}
      {activeTab === "clients" && (
        <div className="admin-content animate-fade-in">
          <div className="admin-section">
            <h2 className="admin-section-title">👥 Comptes utilisateurs ({profiles.length})</h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nom Complet</th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Rôle</th>
                    <th>Créé le</th>
                    <th>État du compte</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingAdminData ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "30px" }} className="muted">Chargement...</td>
                    </tr>
                  ) : profiles.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "30px" }} className="muted">Aucun client enregistré en base</td>
                    </tr>
                  ) : (
                    profiles.map((p) => (
                      <tr key={p.id}>
                        <td><strong>{p.fullName}</strong></td>
                        <td>{p.email || "Non renseigné"}</td>
                        <td className="muted">{p.phone || "Non renseigné"}</td>
                        <td>
                          <span className={`pill ${p.role === "ADMIN" ? "pill-reco" : p.role === "SELLER" ? "pill-new" : ""}`} style={{ fontSize: "0.75rem", textTransform: "uppercase" }}>
                            {p.role}
                          </span>
                        </td>
                        <td className="muted" style={{ fontSize: "0.82rem" }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span className={`order-status ${p.isActive ? "status-delivered" : "status-cancelled"}`}>
                            {p.isActive ? "Actif" : "Suspendu"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                            {/* Toggle Actif / Suspendu */}
                            <button
                              className="btn btn-secondary"
                              style={{ fontSize: "0.75rem", padding: "6px 10px", color: p.isActive ? "#dc2626" : "#16a34a" }}
                              onClick={() => handleUpdateProfile(p.id, undefined, !p.isActive)}
                              type="button"
                            >
                              {p.isActive ? "Suspendre" : "Activer"}
                            </button>
                            
                            {/* Cycle Rôle */}
                            <select
                              value={p.role}
                              onChange={(e) => handleUpdateProfile(p.id, e.target.value)}
                              style={{ fontSize: "0.75rem", padding: "4px 8px", borderRadius: "6px", border: "1px solid var(--line)" }}
                            >
                              <option value="CUSTOMER">Client</option>
                              <option value="SELLER">Vendeur</option>
                              <option value="ADMIN">Admin</option>
                            </select>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          Onglet — Notifications
      ══════════════════════════════════════════════ */}
      {activeTab === "notifications" && (
        <div className="admin-content animate-fade-in">
          <div className="admin-section-header" style={{ marginBottom: "20px" }}>
            <h2 className="admin-section-title" style={{ margin: 0 }}>
              Notifications reçues ({unreadCount} non lues)
            </h2>
            {unreadCount > 0 && (
              <button
                className="btn btn-secondary"
                style={{ fontSize: "0.82rem" }}
                onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                type="button"
              >
                Tout marquer comme lu
              </button>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {notifications.map((n) => (
              <div
                key={n.id}
                className="checkout-block"
                style={{
                  padding: "20px",
                  borderLeft: n.read ? "1px solid var(--line)" : "4px solid var(--accent)",
                  background: n.read ? "var(--surface-strong)" : "rgba(15, 98, 254, 0.03)",
                  position: "relative"
                }}
              >
                <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
                  <span style={{ fontSize: "1.5rem" }}>{n.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "8px" }}>
                      <strong style={{ fontSize: "0.95rem" }}>{n.title}</strong>
                      <span className="muted" style={{ fontSize: "0.78rem" }}>{n.time}</span>
                    </div>
                    <p className="muted" style={{ margin: "6px 0 0", fontSize: "0.88rem" }}>{n.message}</p>
                  </div>
                  {!n.read && (
                    <button
                      className="admin-action-btn"
                      title="Marquer comme lu"
                      style={{ fontSize: "0.75rem", padding: "4px" }}
                      onClick={() => setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, read: true } : item))}
                      type="button"
                    >
                      ✓
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          Onglet 4 — Paramètres
      ══════════════════════════════════════════════ */}
      {activeTab === "settings" && (
        <div className="admin-content">
          <div className="admin-settings-grid">
            <div className="checkout-block">
              <h2 className="checkout-block-title" style={{ fontSize: "1rem" }}>Informations boutique</h2>
              <div className="form-group">
                <label className="form-label">Nom de la boutique</label>
                <input type="text" className="form-input" defaultValue="Bienvenu iPhone" />
              </div>
              <div className="form-group">
                <label className="form-label">Numéro WhatsApp</label>
                <div className="phone-input-wrap">
                  <span className="phone-prefix">🇹🇬 +228</span>
                  <input type="tel" className="form-input phone-input" defaultValue="90000000" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Numéro T-Money (réception paiements)</label>
                <div className="phone-input-wrap">
                  <span className="phone-prefix">🇹🇬 +228</span>
                  <input type="tel" className="form-input phone-input" placeholder="90 00 00 00" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Numéro Flooz (réception paiements)</label>
                <div className="phone-input-wrap">
                  <span className="phone-prefix">🇹🇬 +228</span>
                  <input type="tel" className="form-input phone-input" placeholder="99 00 00 00" />
                </div>
              </div>
              <button className="btn btn-primary" style={{ alignSelf: "flex-start" }} type="button">
                Enregistrer
              </button>
            </div>

            <div className="checkout-block">
              <h2 className="checkout-block-title" style={{ fontSize: "1rem" }}>Mon compte</h2>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-input" defaultValue={user?.email ?? "admin@exemple.com"} readOnly style={{ opacity: 0.7 }} />
              </div>
              <div className="form-group">
                <label className="form-label">Nouveau mot de passe</label>
                <input type="password" className="form-input" placeholder="••••••••" />
              </div>
              <button className="btn btn-secondary" style={{ alignSelf: "flex-start" }} type="button">
                Changer le mot de passe
              </button>
            </div>

            {/* Bloc Accès Livreur QR Code */}
            <div className="checkout-block" style={{ gridColumn: "1 / -1", textAlign: "center" }}>
              <h2 className="checkout-block-title" style={{ fontSize: "1.1rem", justifyContent: "center" }}>
                🚪 Accès Portail Livreur (Sécurisé)
              </h2>
              <p className="muted" style={{ fontSize: "0.85rem", maxWidth: "600px", margin: "10px auto 20px" }}>
                Le livreur doit scanner ce code QR pour accéder à l'interface de livraison et aux notifications de course en temps réel.
                <br />
                <strong style={{ color: "#e53e3e" }}>🔒 Ce code expire et se renouvelle automatiquement toutes les 24 heures.</strong>
              </p>

              {qrCodeUrl ? (
                <div style={{ display: "inline-block", background: "#fff", padding: "16px", borderRadius: "16px", border: "1px solid var(--line)" }}>
                  <img src={qrCodeUrl} alt="Livreur QR Code" style={{ display: "block" }} />
                  <code style={{ display: "block", marginTop: "10px", fontSize: "0.8rem", color: "#111", fontWeight: "700" }}>
                    Token actif : {dailyToken}
                  </code>
                </div>
              ) : (
                <p className="muted">Génération du code QR...</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Modale de modification de produit ── */}
      {editingProduct && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.5)",
          backdropFilter: "blur(6px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px"
        }}>
          <form 
            onSubmit={handleSaveProduct}
            className="checkout-block animate-fade-in" 
            style={{ 
              maxWidth: "500px", 
              width: "100%", 
              background: "var(--surface)", 
              border: "1px solid var(--line)",
              borderRadius: "16px",
              boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)",
              padding: "24px",
              margin: 0
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 className="checkout-block-title" style={{ margin: 0, fontSize: "1.2rem" }}>
                Modifier l'article
              </h2>
              <button 
                type="button" 
                onClick={() => setEditingProduct(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "1.2rem",
                  cursor: "pointer",
                  color: "var(--text-muted)"
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <strong style={{ fontSize: "1.1rem", display: "block", marginBottom: "4px" }}>
                {editingProduct.title}
              </strong>
              <span className="muted" style={{ fontSize: "0.85rem" }}>
                {editingProduct.storage ? `${editingProduct.storage} · ` : ""}{editingProduct.color || ""}
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">Prix (FCFA)</label>
              <input 
                type="number" 
                className="form-input" 
                value={editPrice}
                onChange={(e) => setEditPrice(Number(e.target.value))}
                required
                min={0}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Quantité en stock</label>
              <input 
                type="number" 
                className="form-input" 
                value={editStock}
                onChange={(e) => setEditStock(Number(e.target.value))}
                required
                min={0}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Photo du produit</label>
              <div style={{ display: "flex", gap: "16px", alignItems: "center", marginTop: "8px" }}>
                <div style={{ width: "80px", height: "80px", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--line)", background: "#fff" }}>
                  <img src={editImage || "/placeholder.jpg"} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div style={{ flex: 1 }}>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageUpload}
                    style={{ display: "none" }}
                    id="edit-product-image-upload"
                  />
                  <label 
                    htmlFor="edit-product-image-upload" 
                    className="btn btn-secondary" 
                    style={{ display: "inline-block", fontSize: "0.82rem", cursor: "pointer" }}
                  >
                    Choisir une photo
                  </label>
                  <p className="muted" style={{ fontSize: "0.72rem", marginTop: "6px", marginBottom: 0 }}>
                    Format PNG ou JPG. Recommandé : 800x800px.
                  </p>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
              <button 
                type="button" 
                className="btn btn-secondary" 
                style={{ flex: 1 }}
                onClick={() => setEditingProduct(null)}
                disabled={savingProduct}
              >
                Annuler
              </button>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ flex: 1 }}
                disabled={savingProduct}
              >
                {savingProduct ? "Enregistrement..." : "Sauvegarder"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

