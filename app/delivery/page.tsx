"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  loadDeliveryJobs,
  updateDeliveryJobStatus,
  validateDeliveryToken,
  DeliveryJob,
} from "@/lib/delivery-service";
import { formatPrice } from "@/lib/products-data";

function DeliveryPortalContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";

  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [jobs, setJobs] = useState<DeliveryJob[]>([]);

  // Vérifier la sécurité du token
  useEffect(() => {
    if (token) {
      const isValid = validateDeliveryToken(token);
      setAuthorized(isValid);
      if (isValid) {
        setJobs(loadDeliveryJobs());
      }
    } else {
      setAuthorized(false);
    }
  }, [token]);

  // Écouter les changements en temps réel (notifications push simulées via LocalStorage events)
  useEffect(() => {
    if (!authorized) return;

    const handleUpdate = () => {
      setJobs(loadDeliveryJobs());
      
      // Notification sonore ou vibration si API disponible
      if ("vibrate" in navigator) {
        navigator.vibrate([200, 100, 200]);
      }
    };

    window.addEventListener("storage_jobs_updated", handleUpdate);
    // Poll toutes les 5 secondes pour être sûr
    const interval = setInterval(handleUpdate, 5000);

    return () => {
      window.removeEventListener("storage_jobs_updated", handleUpdate);
      clearInterval(interval);
    };
  }, [authorized]);

  const handleUpdateStatus = (jobId: string, newStatus: "picked_up" | "delivered") => {
    updateDeliveryJobStatus(jobId, newStatus);
    setJobs(loadDeliveryJobs());
  };

  if (authorized === null) {
    return (
      <main className="auth-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <span className="auth-icon">⏳</span>
          <p className="auth-subtitle">Vérification de l'autorisation de livraison…</p>
        </div>
      </main>
    );
  }

  if (authorized === false) {
    return (
      <main className="auth-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <span className="auth-icon">🚫</span>
          <h1 className="auth-title" style={{ color: "#dc2626" }}>Accès Refusé</h1>
          <p className="auth-subtitle" style={{ marginTop: "12px" }}>
            Le token d'accès livreur est manquant, invalide ou a expiré (renouvelé toutes les 24h).
          </p>
          <p className="muted" style={{ fontSize: "0.82rem", marginTop: "16px" }}>
            Veuillez scanner le code QR mis à jour depuis le Dashboard administrateur.
          </p>
        </div>
      </main>
    );
  }

  const pendingJobs = jobs.filter(j => j.status === "pending");
  const activeJobs = jobs.filter(j => j.status === "picked_up");
  const completedJobs = jobs.filter(j => j.status === "delivered");

  return (
    <main className="container" style={{ paddingBottom: "72px", paddingTop: "28px" }}>
      <div className="cart-header">
        <div>
          <h1 className="catalog-title" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            🚚 Portail Livreur <span style={{ fontSize: "0.85rem", background: "#16a34a", color: "#fff", padding: "4px 8px", borderRadius: "8px" }}>Actif</span>
          </h1>
          <p className="muted">
            Gestion et suivi en temps réel des courses de livraison à Lomé et régions.
          </p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginTop: "20px" }}>
        
        {/* SECTION 1: NOUVELLES COURSES DISPONIBLES */}
        <section className="admin-section">
          <h2 className="admin-section-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            🔔 Nouvelles commandes prêtes ({pendingJobs.length})
          </h2>
          {pendingJobs.length === 0 ? (
            <div className="checkout-block" style={{ textAlign: "center", padding: "32px" }}>
              <p className="muted" style={{ margin: 0 }}>Aucune livraison en attente pour le moment.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {pendingJobs.map(job => (
                <div key={job.id} className="checkout-block" style={{ borderLeft: "4px solid #d97706" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                    <strong>Commande {job.orderRef}</strong>
                    <span className="muted" style={{ fontSize: "0.8rem" }}>Reçu à {job.updatedAt}</span>
                  </div>
                  
                  <div style={{ marginTop: "12px", fontSize: "0.9rem" }}>
                    <p style={{ margin: "4px 0" }}>👤 <strong>Client :</strong> {job.customerName} (<a href={`tel:${job.customerPhone}`} className="auth-link">{job.customerPhone}</a>)</p>
                    <p style={{ margin: "4px 0" }}>📍 <strong>Adresse :</strong> {job.address}, {job.city}</p>
                    <p style={{ margin: "4px 0" }}>📦 <strong>Articles :</strong> {job.itemsSummary}</p>
                    <p style={{ margin: "4px 0" }}>💰 <strong>Montant :</strong> {formatPrice(job.totalAmount, "FCFA")} ({job.paymentMethod})</p>
                  </div>

                  <div style={{ marginTop: "16px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    {job.coordinates && (
                      <a href={job.coordinates} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: "8px 14px", fontSize: "0.85rem" }}>
                        🗺️ Voir itinéraire GPS
                      </a>
                    )}
                    <button
                      onClick={() => handleUpdateStatus(job.id, "picked_up")}
                      className="btn btn-primary"
                      style={{ padding: "8px 16px", fontSize: "0.85rem", background: "#d97706" }}
                      type="button"
                    >
                      🏍️ Récupérer la course
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 2: EN COURS */}
        {activeJobs.length > 0 && (
          <section className="admin-section">
            <h2 className="admin-section-title" style={{ color: "var(--accent)" }}>
              🏍️ Livraisons en cours ({activeJobs.length})
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {activeJobs.map(job => (
                <div key={job.id} className="checkout-block" style={{ borderLeft: "4px solid var(--accent)", background: "rgba(15, 98, 254, 0.02)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                    <strong>Commande {job.orderRef}</strong>
                    <span className="muted" style={{ fontSize: "0.8rem" }}>En transit</span>
                  </div>

                  <div style={{ marginTop: "12px", fontSize: "0.9rem" }}>
                    <p style={{ margin: "4px 0" }}>👤 <strong>Client :</strong> {job.customerName} (<a href={`tel:${job.customerPhone}`} className="auth-link">{job.customerPhone}</a>)</p>
                    <p style={{ margin: "4px 0" }}>📍 <strong>Adresse :</strong> {job.address}, {job.city}</p>
                    <p style={{ margin: "4px 0" }}>💰 <strong>Montant à percevoir :</strong> {formatPrice(job.totalAmount, "FCFA")} ({job.paymentMethod})</p>
                  </div>

                  <div style={{ marginTop: "16px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    {job.coordinates && (
                      <a href={job.coordinates} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: "8px 14px", fontSize: "0.85rem" }}>
                        🗺️ Naviguer GPS
                      </a>
                    )}
                    <button
                      onClick={() => handleUpdateStatus(job.id, "delivered")}
                      className="btn btn-primary"
                      style={{ padding: "8px 16px", fontSize: "0.85rem", background: "#16a34a" }}
                      type="button"
                    >
                      ✓ Livré avec succès
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 3: LIVRÉES */}
        {completedJobs.length > 0 && (
          <section className="admin-section">
            <h2 className="admin-section-title" style={{ color: "#16a34a" }}>
              ✅ Livrées aujourd'hui ({completedJobs.length})
            </h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Ref</th>
                    <th>Client</th>
                    <th>Montant</th>
                    <th>Paiement</th>
                    <th>Heure</th>
                  </tr>
                </thead>
                <tbody>
                  {completedJobs.map(job => (
                    <tr key={job.id}>
                      <td><code className="order-ref">{job.orderRef}</code></td>
                      <td>{job.customerName}</td>
                      <td>{formatPrice(job.totalAmount, "FCFA")}</td>
                      <td className="muted">{job.paymentMethod}</td>
                      <td style={{ color: "#16a34a" }}>✓ {job.updatedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default function DeliveryPortalPage() {
  return (
    <Suspense
      fallback={
        <main className="auth-page">
          <div className="auth-card" style={{ textAlign: "center" }}>
            <span className="auth-icon">⏳</span>
            <p className="auth-subtitle">Vérification de l'autorisation de livraison…</p>
          </div>
        </main>
      }
    >
      <DeliveryPortalContent />
    </Suspense>
  );
}
