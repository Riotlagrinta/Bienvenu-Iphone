"use client";

import { useState, useEffect } from "react";
import { formatPrice } from "@/lib/products-data";

interface MobileMoneySimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  operator: "tmoney" | "flooz";
  phoneNumber: string;
  amount: number;
  onSuccess: (transactionRef: string) => void;
}

export default function MobileMoneySimulatorModal({
  isOpen,
  onClose,
  operator,
  phoneNumber,
  amount,
  onSuccess,
}: MobileMoneySimulatorModalProps) {
  const [step, setStep] = useState<"init" | "prompt_pin" | "processing" | "success">("init");
  const [pin, setPin] = useState("");
  const [progressText, setProgressText] = useState("Initialisation de la session USSD...");
  const [generatedRef, setGeneratedRef] = useState("");

  const opName = operator === "tmoney" ? "T-Money (Togocom)" : "Moov Flooz (Moov Africa)";
  const ussdCode = operator === "tmoney" ? "*145#" : "*155#";
  const opColor = operator === "tmoney" ? "#0f62fe" : "#ea580c";

  useEffect(() => {
    if (isOpen) {
      setStep("init");
      setPin("");
      const timer = setTimeout(() => {
        setStep("prompt_pin");
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirmPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) return;

    setStep("processing");
    setProgressText("Envoi de la demande de prélèvement...");

    setTimeout(() => {
      setProgressText("Vérification du solde du compte...");
    }, 1200);

    setTimeout(() => {
      setProgressText("Validation de la transaction par l'opérateur...");
    }, 2400);

    setTimeout(() => {
      const refPrefix = operator === "tmoney" ? "TM" : "FL";
      const randomDigits = Math.floor(100000 + Math.random() * 900000);
      const finalRef = `${refPrefix}-${new Date().getFullYear()}-${randomDigits}`;
      setGeneratedRef(finalRef);
      setStep("success");
    }, 3600);
  };

  const handleFinish = () => {
    onSuccess(generatedRef);
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "rgba(0, 0, 0, 0.65)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "380px",
          background: "var(--surface-strong)",
          borderRadius: "24px",
          border: `2px solid ${opColor}`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
          overflow: "hidden",
          color: "var(--text)",
        }}
      >
        {/* Header USSD */}
        <div
          style={{
            background: opColor,
            color: "#fff",
            padding: "16px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "1.4rem" }}>📲</span>
            <div>
              <strong style={{ fontSize: "0.95rem", display: "block" }}>{opName}</strong>
              <span style={{ fontSize: "0.75rem", opacity: 0.9 }}>Session USSD {ussdCode}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.2)",
              border: "none",
              color: "#fff",
              borderRadius: "50%",
              width: "28px",
              height: "28px",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        {/* Corps de la simulation */}
        <div style={{ padding: "24px 20px" }}>
          {step === "init" && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div className="btn-spinner" style={{ width: "32px", height: "32px", margin: "0 auto 16px" }} />
              <p style={{ fontSize: "0.9rem", color: "var(--muted)" }}>
                Connexion au réseau {operator.toUpperCase()}...
              </p>
            </div>
          )}

          {step === "prompt_pin" && (
            <form onSubmit={handleConfirmPin}>
              <div
                style={{
                  background: "var(--bg-soft)",
                  padding: "14px",
                  borderRadius: "14px",
                  marginBottom: "18px",
                  border: "1px solid var(--line)",
                  fontSize: "0.88rem",
                  lineHeight: "1.5",
                }}
              >
                Payer <strong>{formatPrice(amount, "FCFA")}</strong> à <strong>Bienvenu iPhone Togo</strong> depuis le numéro <strong>+228 {phoneNumber}</strong>.
              </div>

              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label htmlFor="ussdPin" className="form-label" style={{ fontSize: "0.85rem" }}>
                  Entrez votre code PIN secret à 4 chiffres (fictif) :
                </label>
                <input
                  id="ussdPin"
                  type="password"
                  maxLength={4}
                  autoFocus
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  placeholder="••••"
                  className="form-input"
                  style={{
                    letterSpacing: "8px",
                    textAlign: "center",
                    fontSize: "1.4rem",
                    fontWeight: "bold",
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={pin.length < 4}
                className="btn btn-primary"
                style={{
                  width: "100%",
                  background: opColor,
                  color: "#fff",
                  padding: "12px",
                  borderRadius: "999px",
                  fontSize: "0.95rem",
                }}
              >
                Valider le transfert ({formatPrice(amount, "FCFA")})
              </button>
            </form>
          )}

          {step === "processing" && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div
                className="btn-spinner"
                style={{
                  width: "36px",
                  height: "36px",
                  margin: "0 auto 16px",
                  borderTopColor: opColor,
                }}
              />
              <strong style={{ fontSize: "0.95rem", display: "block", marginBottom: "6px" }}>
                Traitement en cours...
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0 }}>
                {progressText}
              </p>
            </div>
          )}

          {step === "success" && (
            <div style={{ textAlign: "center", padding: "10px 0" }}>
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  background: "rgba(22, 163, 74, 0.15)",
                  color: "#16a34a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "28px",
                  margin: "0 auto 16px",
                }}
              >
                ✓
              </div>

              <strong style={{ fontSize: "1.1rem", display: "block", color: "#16a34a" }}>
                Paiement accepté !
              </strong>
              <p style={{ fontSize: "0.85rem", color: "var(--muted)", margin: "6px 0 16px" }}>
                Le transfert de {formatPrice(amount, "FCFA")} a été exécuté avec succès.
              </p>

              <div
                style={{
                  background: "var(--bg-soft)",
                  padding: "12px",
                  borderRadius: "12px",
                  border: "1px solid var(--line)",
                  marginBottom: "20px",
                }}
              >
                <span style={{ fontSize: "0.75rem", color: "var(--muted)", display: "block" }}>
                  RÉFÉRENCE TRANSACTION OPERATEUR
                </span>
                <strong style={{ fontSize: "1rem", letterSpacing: "1px", color: "var(--text)" }}>
                  {generatedRef}
                </strong>
              </div>

              <button
                type="button"
                onClick={handleFinish}
                className="btn btn-primary"
                style={{ width: "100%", padding: "12px" }}
              >
                Insérer la référence dans la commande →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
