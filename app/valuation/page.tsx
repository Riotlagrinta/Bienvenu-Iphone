"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/products-data";
import DevicePhotoUploader from "@/components/DevicePhotoUploader";
import InteractiveDevice2D from "@/components/InteractiveDevice2D";

type DeviceModel = "iphone15pro" | "iphone15" | "iphone14pro" | "iphone14" | "iphone13" | "iphone12" | "iphone11";
type StorageSize = "64" | "128" | "256" | "512";
type DeviceCondition = "perfect" | "good" | "scratched" | "broken";

// Liste des pannes matérielles courantes
interface DeviceFault {
  id: string;
  label: string;
  penaltyPct: number; // Pourcentage de réduction (ex: 0.15 = -15%)
  checked: boolean;
}

const COMMON_FAULTS: Omit<DeviceFault, "checked">[] = [
  { id: "faceid", label: "Face ID / Touch ID en panne", penaltyPct: 0.20 },
  { id: "screen_not_original", label: "Écran changé (non d'origine / Message important)", penaltyPct: 0.15 },
  { id: "camera_glass", label: "Vitre caméra arrière brisée ou rayée", penaltyPct: 0.10 },
  { id: "speaker", label: "Haut-parleur ou micro défectueux / Grésille", penaltyPct: 0.08 },
  { id: "charging_port", label: "Port de charge (Connecteur de charge) capricieux", penaltyPct: 0.10 },
  { id: "rear_glass", label: "Vitre arrière fissurée / cassée", penaltyPct: 0.15 },
  { id: "buttons", label: "Boutons physiques (Volume, Power) durs ou HS", penaltyPct: 0.05 },
];

const MODEL_VALUES: Record<DeviceModel, { label: string; base: number }> = {
  iphone15pro: { label: "iPhone 15 Pro / Pro Max", base: 650000 },
  iphone15: { label: "iPhone 15 / 15 Plus", base: 450000 },
  iphone14pro: { label: "iPhone 14 Pro / Pro Max", base: 500000 },
  iphone14: { label: "iPhone 14 / 14 Plus", base: 350000 },
  iphone13: { label: "iPhone 13 / 13 Pro", base: 300000 },
  iphone12: { label: "iPhone 12 / 12 Pro", base: 220000 },
  iphone11: { label: "iPhone 11 / 11 Pro", base: 150000 },
};

const STORAGE_MULTIPLIERS: Record<StorageSize, number> = {
  "64": 1.0,
  "128": 1.1,
  "256": 1.25,
  "512": 1.4,
};

const CONDITION_PENALTIES: Record<DeviceCondition, { label: string; penalty: number; desc: string }> = {
  perfect: { label: "Comme neuf / Parfait", penalty: 0, desc: "Aucune rayure visible, batterie d'origine saine." },
  good: { label: "Très bon état", penalty: 0.1, desc: "Micro-rayures superficielles sur l'écran ou le dos." },
  scratched: { label: "État correct", penalty: 0.25, desc: "Rayures visibles mais fonctionnel à 100%." },
  broken: { label: "Écran fissuré / Cassé", penalty: 0.5, desc: "Vitre brisée ou tactile défectueux." },
};

export default function ValuationPage() {
  const [model, setModel] = useState<DeviceModel>("iphone14pro");
  const [storage, setStorage] = useState<StorageSize>("128");
  const [condition, setCondition] = useState<DeviceCondition>("good");
  const [batteryLife, setBatteryLife] = useState<number>(85);
  
  // Liste des pannes cochées
  const [faults, setFaults] = useState<DeviceFault[]>(
    COMMON_FAULTS.map(f => ({ ...f, checked: false }))
  );
  
  // Panne personnalisée déclarée par l'utilisateur
  const [customFault, setCustomFault] = useState<string>("");
  
  const [estimatedValue, setEstimatedValue] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [aiAnalysis, setAiAnalysis] = useState<any | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  // Formulaire d'envoi vers échange
  const [firstName, setFirstName] = useState("");
  const [phone, setPhone] = useState("");
  const [photos, setPhotos] = useState<{ front: string | null; back: string | null }>({ front: null, back: null });

  const handleFaultChange = (id: string) => {
    setFaults(prev => prev.map(f => f.id === id ? { ...f, checked: !f.checked } : f));
    setSubmitted(false);
    setAiAnalysis(null);
  };

  const calculateEstimate = async () => {
    const base = MODEL_VALUES[model].base;
    const mult = STORAGE_MULTIPLIERS[storage];
    const condPenalty = CONDITION_PENALTIES[condition].penalty;
    
    // Pénalité batterie si < 85%
    let battPenalty = 0;
    if (batteryLife < 85 && batteryLife >= 80) {
      battPenalty = 0.05;
    } else if (batteryLife < 80) {
      battPenalty = 0.15;
    }

    // Cumul des pénalités des pannes cochées
    const faultsPenalty = faults.reduce((sum, f) => sum + (f.checked ? f.penaltyPct : 0), 0);
    
    // Pénalité forfaitaire supplémentaire si l'utilisateur déclare une panne personnalisée
    const customPenalty = customFault.trim() !== "" ? 0.08 : 0;

    const valueAfterStorage = base * mult;
    const finalValue = Math.max(
      30000, // Valeur minimale garantie pour pièces
      valueAfterStorage * (1 - condPenalty - battPenalty - faultsPenalty - customPenalty)
    );

    const roundedValue = Math.round(finalValue / 5000) * 5000;
    setEstimatedValue(roundedValue);
    setSubmitted(true);
    setAiLoading(true);

    const checkedFaultsList = faults.filter(f => f.checked).map(f => f.label);

    // 1. Sauvegarder en base via l'API d'estimation classique
    try {
      if (customFault.trim()) {
        checkedFaultsList.push(`Autre panne : ${customFault}`);
      }
      await fetch("/api/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceModel: MODEL_VALUES[model].label,
          batteryHealth: batteryLife,
          deviceStorage: storage,
          deviceCondition: CONDITION_PENALTIES[condition].label,
          estimatedMin: Math.round(roundedValue * 0.9 / 5000) * 5000,
          estimatedMax: Math.round(roundedValue * 1.1 / 5000) * 5000,
          notes: checkedFaultsList.join(", ") || "Aucune panne",
        }),
      });
    } catch (err) {
      console.error("Valuation auto-save failed:", err);
    }

    // 2. Analyser via l'Agent IA Groq
    try {
      const aiRes = await fetch("/api/ai/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: MODEL_VALUES[model].label,
          storage,
          batteryHealth: batteryLife,
          condition: CONDITION_PENALTIES[condition].label,
          declaredFaults: checkedFaultsList,
          customFaultNotes: customFault,
          calculatedPrice: roundedValue,
        }),
      });

      const aiData = await aiRes.json();
      if (aiData.success && aiData.analysis) {
        setAiAnalysis(aiData.analysis);
      }
    } catch (err) {
      console.error("AI Valuation analysis failed:", err);
    } finally {
      setAiLoading(false);
    }
  };

  // Préparer le message WhatsApp
  const checkedFaultsList = faults.filter(f => f.checked).map(f => f.label);
  if (customFault.trim()) {
    checkedFaultsList.push(`Autre panne : ${customFault}`);
  }
  const faultsString = checkedFaultsList.length > 0 
    ? `\nPannes déclarées : ${checkedFaultsList.join(", ")}` 
    : "\nAucune panne déclarée.";

  const hasPhotos = photos.front || photos.back;
  const photosText = hasPhotos ? `\n[Photos jointes: ${photos.front ? "Face Avant" : ""} ${photos.back ? "Face Arrière" : ""}]` : "";

  return (
    <main className="container" style={{ paddingBottom: "72px", paddingTop: "28px" }}>
      <nav className="breadcrumb" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link>
        <span className="breadcrumb-sep">›</span>
        <span>Estimation de valeur</span>
      </nav>

      <div className="cart-header">
        <div>
          <h1 className="catalog-title">Estimer mon iPhone</h1>
          <p className="muted">
            Obtenez une valeur d'échange instantanée en renseignant l'état matériel de votre ancien téléphone.
          </p>
        </div>
      </div>

      <div className="checkout-layout">
        {/* Formulaire d'estimation */}
        <div className="checkout-form-col">
          <div className="checkout-block">
            <h2 className="checkout-block-title">
              <span className="checkout-step-num">1</span>
              Détails de l'appareil
            </h2>

            <div className="form-group">
              <label htmlFor="model" className="form-label">Modèle de votre iPhone</label>
              <select
                id="model"
                className="form-input"
                value={model}
                onChange={(e) => {
                  setModel(e.target.value as DeviceModel);
                  setSubmitted(false);
                }}
              >
                {Object.entries(MODEL_VALUES).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Capacité de stockage</label>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "8px" }}>
                {(["64", "128", "256", "512"] as StorageSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setStorage(sz);
                      setSubmitted(false);
                    }}
                    className={`btn ${storage === sz ? "btn-primary" : "btn-secondary"}`}
                    style={{ padding: "8px 16px", borderRadius: "8px", fontSize: "0.9rem" }}
                  >
                    {sz} Go
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="battery" className="form-label">État de la batterie (%) : {batteryLife}%</label>
              <input
                id="battery"
                type="range"
                min="50"
                max="100"
                value={batteryLife}
                onChange={(e) => {
                  setBatteryLife(parseInt(e.target.value));
                  setSubmitted(false);
                }}
                style={{ width: "100%", accentColor: "var(--accent)", marginTop: "8px" }}
              />
              <span className="muted" style={{ fontSize: "0.8rem", marginTop: "4px", display: "block" }}>
                Regardez dans Réglages &gt; Batterie &gt; État de la santé de la batterie.
              </span>
            </div>
          </div>

          {/* Diagnostic 2D Interactif */}
          <div className="checkout-block">
            <h2 className="checkout-block-title" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span>📱</span> Diagnostic 2D Interactif
            </h2>
            <p className="muted" style={{ fontSize: "0.85rem", marginTop: "-6px", marginBottom: "16px" }}>
              Touchez directement l'illustration 2D ci-dessous pour signaler un défaut visuel (rayure, caméra ou vitre brisée) et ajuster instantanément votre devis.
            </p>
            <InteractiveDevice2D
              condition={condition}
              setCondition={(c) => {
                setCondition(c);
                setSubmitted(false);
              }}
              faults={faults}
              toggleFault={(id) => {
                handleFaultChange(id);
              }}
            />
          </div>

          {/* SECTION DES PANNES SPECIFIQUES */}
          <div className="checkout-block">
            <h2 className="checkout-block-title">
              <span className="checkout-step-num">2</span>
              Pannes matérielles spécifiques
            </h2>
            <p className="muted" style={{ fontSize: "0.85rem", marginTop: "-6px" }}>
              Cochez les pannes réelles présentes sur votre téléphone pour une estimation juste.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
              {faults.map(f => (
                <label key={f.id} style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "0.92rem", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={f.checked}
                    onChange={() => handleFaultChange(f.id)}
                    style={{ width: "18px", height: "18px", accentColor: "var(--accent)" }}
                  />
                  <span>{f.label}</span>
                </label>
              ))}
            </div>

            {/* Champ panne personnalisée */}
            <div className="form-group" style={{ marginTop: "18px", borderTop: "1px solid var(--line)", paddingTop: "18px" }}>
              <label htmlFor="customFault" className="form-label">Signaler une autre panne non répertoriée</label>
              <input
                id="customFault"
                type="text"
                className="form-input"
                placeholder="Ex: Face arrière décollée, capteur de proximité HS..."
                value={customFault}
                onChange={(e) => {
                  setCustomFault(e.target.value);
                  setSubmitted(false);
                }}
              />
            </div>
          </div>

          <div className="checkout-block">
            <h2 className="checkout-block-title">
              <span className="checkout-step-num">3</span>
              État cosmétique général (Coque & Châssis)
            </h2>

            <div className="payment-options">
              {Object.entries(CONDITION_PENALTIES).map(([key, val]) => (
                <label
                  key={key}
                  className={`payment-option ${condition === key ? "payment-option-active" : ""}`}
                  onClick={() => setSubmitted(false)}
                >
                  <input
                    type="radio"
                    name="condition"
                    value={key}
                    checked={condition === key}
                    onChange={() => setCondition(key as DeviceCondition)}
                    className="payment-radio"
                  />
                  <div style={{ paddingRight: "14px" }}>
                    <strong className="payment-label">{val.label}</strong>
                    <span className="payment-desc">{val.desc}</span>
                  </div>
                  {condition === key && (
                    <span className="payment-check">✓</span>
                  )}
                </label>
              ))}
            </div>

            <DevicePhotoUploader onChange={(p) => { setPhotos(p); setSubmitted(false); }} />

            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: "16px", padding: "12px 24px" }}
              onClick={calculateEstimate}
            >
              Calculer l'estimation instantanée
            </button>
          </div>
        </div>

        {/* Résultat de l'estimation */}
        <aside className="checkout-summary">
          <div className="cart-summary-card">
            <h2 className="cart-summary-title">Valeur estimée</h2>

            {submitted && estimatedValue !== null ? (
              <div style={{ textAlign: "center", padding: "16px 0" }}>
                <div style={{ fontSize: "0.85rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Estimation de reprise
                </div>
                <strong style={{ fontSize: "2.2rem", fontWeight: "800", color: "#16a34a", display: "block", margin: "8px 0" }}>
                  {formatPrice(estimatedValue, "FCFA")}
                </strong>
                <p className="muted" style={{ fontSize: "0.82rem", lineHeight: "1.4" }}>
                  Cette offre de reprise est basée sur les pannes déclarées sous réserve de vérification physique en magasin.
                </p>

                {/* Bloc d'Analyse par l'Agent IA Groq */}
                <div style={{ marginTop: "16px", padding: "14px", borderRadius: "14px", background: "var(--bg-soft)", border: "1px solid var(--line)", textAlign: "left" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ fontSize: "0.82rem", fontWeight: "700", display: "flex", alignItems: "center", gap: "6px" }}>
                      <span>🤖</span> Diagnostic IA Groq
                    </span>
                    {aiLoading ? (
                      <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>Analyse...</span>
                    ) : aiAnalysis ? (
                      <span style={{ fontSize: "0.75rem", background: "rgba(22, 163, 74, 0.15)", color: "#16a34a", padding: "2px 8px", borderRadius: "999px", fontWeight: "600" }}>
                        Confiance : {Math.round(aiAnalysis.confidenceScore * 100)}%
                      </span>
                    ) : null}
                  </div>

                  {aiLoading ? (
                    <p className="muted" style={{ fontSize: "0.78rem", margin: 0 }}>L'IA évalue la décote matérielle...</p>
                  ) : aiAnalysis ? (
                    <>
                      <p style={{ fontSize: "0.8rem", margin: "0 0 8px 0", color: "var(--text)", lineHeight: "1.4" }}>
                        {aiAnalysis.summary}
                      </p>
                      {aiAnalysis.keyObservations && aiAnalysis.keyObservations.length > 0 && (
                        <ul style={{ paddingLeft: "16px", margin: 0, fontSize: "0.76rem", color: "var(--muted)" }}>
                          {aiAnalysis.keyObservations.map((obs: string, idx: number) => (
                            <li key={idx} style={{ marginBottom: "2px" }}>{obs}</li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : null}
                </div>

                {hasPhotos && (
                  <div style={{ marginTop: "12px", textAlign: "left" }}>
                    <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>Photos jointes :</span>
                    <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                      {photos.front && (
                        <div style={{ width: "50px", height: "50px", borderRadius: "6px", overflow: "hidden", border: "1px solid var(--line)" }}>
                          <img src={photos.front} alt="Devant" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        </div>
                      )}
                      {photos.back && (
                        <div style={{ width: "50px", height: "50px", borderRadius: "6px", overflow: "hidden", border: "1px solid var(--line)" }}>
                          <img src={photos.back} alt="Derrière" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <hr style={{ margin: "24px 0", border: "none", borderTop: "1px solid var(--line)" }} />

                <h3 style={{ fontSize: "0.95rem", fontWeight: "700", textAlign: "left", marginBottom: "12px" }}>
                  Finaliser l'échange
                </h3>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px", textAlign: "left" }}>
                  <div className="form-group">
                    <label htmlFor="tradeName" className="form-label" style={{ fontSize: "0.8rem" }}>Votre prénom</label>
                    <input
                      id="tradeName"
                      type="text"
                      className="form-input"
                      style={{ padding: "8px 12px", fontSize: "0.88rem" }}
                      placeholder="Jean"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="tradePhone" className="form-label" style={{ fontSize: "0.8rem" }}>Téléphone Togo</label>
                    <input
                      id="tradePhone"
                      type="tel"
                      className="form-input"
                      style={{ padding: "8px 12px", fontSize: "0.88rem" }}
                      placeholder="90 00 00 00"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  
                  <a
                    href={`https://wa.me/22890000000?text=Bonjour,%20je%20souhaite%20faire%20un%20echange%20de%20mon%20${encodeURIComponent(MODEL_VALUES[model].label)}%20(${storage}Go)%20estime%20a%20${estimatedValue}%20FCFA.%20Nom:%20${encodeURIComponent(firstName)}%20-%20Tel:%20${encodeURIComponent(phone)}.${encodeURIComponent(faultsString)}${encodeURIComponent(photosText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{ marginTop: "10px", width: "100%", textAlign: "center" }}
                  >
                    🚀 Valider par WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "40px 16px" }}>
                <span style={{ fontSize: "2.5rem" }}>📱</span>
                <p className="muted" style={{ fontSize: "0.88rem", marginTop: "12px" }}>
                  Remplissez le formulaire de gauche puis cliquez sur "Calculer" pour voir l'estimation ici.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
