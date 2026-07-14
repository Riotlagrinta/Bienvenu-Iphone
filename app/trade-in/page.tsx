"use client";

import { useState } from "react";
import Link from "next/link";
import DevicePhotoUploader from "@/components/DevicePhotoUploader";

export default function TradeInPage() {
  const [deviceModel, setDeviceModel] = useState("");
  const [deviceColor, setDeviceColor] = useState("");
  const [deviceStorage, setDeviceStorage] = useState("128");
  const [deviceCondition, setDeviceCondition] = useState("good");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deviceDescription, setDeviceDescription] = useState("");
  const [photos, setPhotos] = useState<{ front: string | null; back: string | null }>({ front: null, back: null });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceModel || !customerName || !customerPhone) {
      alert("Veuillez remplir les champs obligatoires (*)");
      return;
    }

    try {
      const res = await fetch("/api/trade-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceModel,
          deviceColor,
          deviceStorage,
          deviceCondition,
          deviceDescription,
          photos,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (res.status === 401) {
          alert("Veuillez vous connecter pour soumettre votre demande d'échange.");
          window.location.href = "/login?redirect=/trade-in";
          return;
        }
        alert(data.error || "Une erreur s'est produite lors de l'envoi.");
        return;
      }

      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert("Erreur réseau lors de la soumission de la demande.");
    }
  };

  const hasPhotos = photos.front || photos.back;
  const photosText = hasPhotos ? `\n[Photos jointes: ${photos.front ? "Face Avant" : ""} ${photos.back ? "Face Arrière" : ""}]` : "";

  if (submitted) {
    return (
      <main className="checkout-confirmed-page">
        <div className="checkout-confirmed-card">
          <div className="confirmed-icon-wrap">
            <span className="confirmed-icon">✓</span>
          </div>
          <h1 className="auth-title" style={{ marginTop: "20px" }}>Proposition reçue !</h1>
          <p className="auth-subtitle">
            Merci <strong>{customerName}</strong>. Votre proposition d'échange pour un <strong>{deviceModel}</strong> ({deviceStorage} Go) a bien été envoyée au vendeur.
          </p>
          <div className="confirmed-details">
            <div className="confirmed-row">
              <span>Modèle</span>
              <strong>{deviceModel} ({deviceColor || "N/A"})</strong>
            </div>
            <div className="confirmed-row">
              <span>Capacité</span>
              <strong>{deviceStorage} Go</strong>
            </div>
            <div className="confirmed-row">
              <span>État général</span>
              <strong>
                {deviceCondition === "perfect" && "Comme neuf"}
                {deviceCondition === "good" && "Très bon état"}
                {deviceCondition === "scratched" && "État correct"}
                {deviceCondition === "broken" && "Écran brisé / HS"}
              </strong>
            </div>
            {hasPhotos && (
              <div className="confirmed-row" style={{ flexDirection: "column", gap: "8px", alignItems: "flex-start" }}>
                <span>Photos de l'appareil</span>
                <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                  {photos.front && (
                    <div style={{ width: "80px", height: "80px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--line)" }}>
                      <img src={photos.front} alt="Devant" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  )}
                  {photos.back && (
                    <div style={{ width: "80px", height: "80px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--line)" }}>
                      <img src={photos.back} alt="Derrière" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="confirmed-contact">
            <p className="muted">Vous pouvez accélérer la validation en nous contactant :</p>
            <a
              href={`https://wa.me/22890000000?text=Bonjour,%20je%20viens%20de%20soumettre%20une%20demande%20d'echange%20pour%20un%20${encodeURIComponent(deviceModel)}%20(${deviceStorage}Go).%20Nom:%20${encodeURIComponent(customerName)}%20-%20Tel:%20${encodeURIComponent(customerPhone)}.${encodeURIComponent(photosText)}`}
              className="btn btn-primary"
              style={{ marginTop: "12px" }}
              target="_blank"
              rel="noopener noreferrer"
            >
              🚀 Envoyer sur WhatsApp
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container" style={{ paddingBottom: "72px", paddingTop: "28px" }}>
      <nav className="breadcrumb" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link>
        <span className="breadcrumb-sep">›</span>
        <span>Demande d'Échange</span>
      </nav>

      <div className="cart-header">
        <div>
          <h1 className="catalog-title">Proposer un Échange (Trade-in)</h1>
          <p className="muted">
            Soumettez les détails de votre smartphone actuel pour l'échanger contre un modèle disponible dans notre catalogue.
          </p>
        </div>
      </div>

      <div className="checkout-layout">
        <div className="checkout-form-col" style={{ maxWidth: "700px", margin: "0 auto" }}>
          <form onSubmit={handleSubmit} className="checkout-block">
            <h2 className="checkout-block-title">
              <span className="checkout-step-num">1</span>
              Votre smartphone actuel
            </h2>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="devModel" className="form-label">Modèle exact *</label>
                <input
                  id="devModel"
                  type="text"
                  className="form-input"
                  placeholder="Ex: iPhone 12 Pro Max, Samsung S22"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="devColor" className="form-label">Couleur</label>
                <input
                  id="devColor"
                  type="text"
                  className="form-input"
                  placeholder="Ex: Bleu Pacifique, Noir"
                  value={deviceColor}
                  onChange={(e) => setDeviceColor(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="devStorage" className="form-label">Stockage</label>
                <select
                  id="devStorage"
                  className="form-input"
                  value={deviceStorage}
                  onChange={(e) => setDeviceStorage(e.target.value)}
                >
                  <option value="64">64 Go</option>
                  <option value="128">128 Go</option>
                  <option value="256">256 Go</option>
                  <option value="512">512 Go</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="devCond" className="form-label">État cosmétique</label>
                <select
                  id="devCond"
                  className="form-input"
                  value={deviceCondition}
                  onChange={(e) => setDeviceCondition(e.target.value)}
                >
                  <option value="perfect">Comme neuf / Aucune rayure</option>
                  <option value="good">Très bon état / Micro-rayures</option>
                  <option value="scratched">État correct / Marques visibles</option>
                  <option value="broken">Vitre brisée / Bouton HS</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="devDesc" className="form-label">Description ou dysfonctionnements (optionnel)</label>
              <textarea
                id="devDesc"
                className="form-input"
                rows={3}
                placeholder="Ex: Batterie changée (100%), micro un peu faible, objectif photo intact..."
                value={deviceDescription}
                onChange={(e) => setDeviceDescription(e.target.value)}
                style={{ resize: "vertical" }}
              />
            </div>

            <DevicePhotoUploader onChange={setPhotos} />

            <h2 className="checkout-block-title" style={{ marginTop: "24px" }}>
              <span className="checkout-step-num">2</span>
              Vos coordonnées
            </h2>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="custName" className="form-label">Votre prénom et nom *</label>
                <input
                  id="custName"
                  type="text"
                  className="form-input"
                  placeholder="Jean Mensah"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="custPhone" className="form-label">Téléphone Togo (+228) *</label>
                <input
                  id="custPhone"
                  type="tel"
                  className="form-input"
                  placeholder="90 00 00 00"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              style={{ marginTop: "24px", width: "100%" }}
            >
              Envoyer ma demande d'échange
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
