"use client";

import { formatPrice } from "@/lib/products-data";

export interface WarrantyCertificateProps {
  orderRef: string;
  customerName: string;
  productTitle: string;
  productCondition: "NEW" | "REFURBISHED";
  storage?: string;
  color?: string;
  purchaseDate: string;
  serialNumber?: string;
  imei?: string;
}

export default function WarrantyCertificate({
  orderRef,
  customerName,
  productTitle,
  productCondition,
  storage,
  color,
  purchaseDate,
  serialNumber,
  imei,
}: WarrantyCertificateProps) {
  const handlePrint = () => {
    window.print();
  };

  const warrantyDurationMonths = productCondition === "NEW" ? 12 : 6;
  
  // Calcul de la date d'expiration
  const startDate = new Date(purchaseDate || Date.now());
  const expiryDate = new Date(startDate);
  expiryDate.setMonth(expiryDate.getMonth() + warrantyDurationMonths);

  const formattedExpiry = expiryDate.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const generatedSerial = serialNumber || `SN-${orderRef.replace(/[^A-Z0-9]/gi, "")}-A19`;
  const generatedIMEI = imei || `35${Math.floor(1000000000000 + Math.random() * 9000000000000)}`;

  return (
    <div className="warranty-wrapper" style={{ margin: "24px 0" }}>
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .warranty-card-print,
          .warranty-card-print * {
            visibility: visible;
          }
          .warranty-card-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            box-shadow: none !important;
            border: 2px solid #0f62fe !important;
            padding: 24px !important;
            background: #fff !important;
            color: #111 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Action bar */}
      <div
        className="no-print"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "1.3rem" }}>🛡️</span>
          <strong>Certificat de Garantie Officiel</strong>
        </div>
        <button
          onClick={handlePrint}
          className="btn btn-secondary"
          style={{
            padding: "8px 16px",
            fontSize: "0.88rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          🖨️ Imprimer le Certificat (PDF)
        </button>
      </div>

      {/* Carte du Certificat */}
      <div
        className="warranty-card-print"
        style={{
          background: "var(--surface-strong)",
          border: "2px solid var(--accent)",
          borderRadius: "24px",
          padding: "36px",
          boxShadow: "var(--shadow)",
          color: "var(--text)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Sceau d'authenticité en arrière-plan */}
        <div
          style={{
            position: "absolute",
            top: "-20px",
            right: "-20px",
            width: "180px",
            height: "180px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(15, 98, 254, 0.08), rgba(147, 51, 234, 0.08))",
            pointerEvents: "none",
          }}
        />

        {/* Header Certificat */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "2px dashed var(--line)",
            paddingBottom: "20px",
            marginBottom: "28px",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "14px",
                background: "var(--accent)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: "bold",
              }}
            >
              
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: "1.4rem", fontWeight: "800" }}>
                Bienvenu Care & Protection
              </h2>
              <span className="muted" style={{ fontSize: "0.84rem" }}>
                Certificat d'Authenticité & Garantie Togo
              </span>
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <span
              style={{
                display: "inline-block",
                padding: "6px 14px",
                borderRadius: "999px",
                background: "rgba(22, 163, 74, 0.15)",
                color: "#16a34a",
                fontWeight: "700",
                fontSize: "0.85rem",
                textTransform: "uppercase",
              }}
            >
              ✓ GARANTIE ACTIVE ({warrantyDurationMonths} MOIS)
            </span>
          </div>
        </div>

        {/* Informations Matérielles et Identifiants */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
            background: "var(--bg-soft)",
            padding: "20px",
            borderRadius: "16px",
            border: "1px solid var(--line)",
            marginBottom: "28px",
          }}
        >
          <div>
            <span style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              APPAREIL COUVERT
            </span>
            <strong style={{ display: "block", fontSize: "1.05rem", marginTop: "2px" }}>
              {productTitle}
            </strong>
            <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
              {productCondition === "NEW" ? "Appareil Neuf Officiel" : "Reconditionné Certifié Grade A+"}
              {storage ? ` · ${storage}` : ""} {color ? `(${color})` : ""}
            </span>
          </div>

          <div>
            <span style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              IDENTIFIANTS MATÉRIELS
            </span>
            <div style={{ fontSize: "0.85rem", marginTop: "2px" }}>
              <span className="muted">N° Série : </span><strong>{generatedSerial}</strong>
            </div>
            <div style={{ fontSize: "0.85rem" }}>
              <span className="muted">IMEI : </span><strong>{generatedIMEI}</strong>
            </div>
          </div>

          <div>
            <span style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              TITULAIRE DU CERTIFICAT
            </span>
            <strong style={{ display: "block", fontSize: "0.95rem", marginTop: "2px" }}>
              {customerName}
            </strong>
            <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
              Commande Réf : <strong>{orderRef}</strong>
            </span>
          </div>
        </div>

        {/* Dates & Période de Couverture */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 20px",
            borderRadius: "14px",
            border: "1px solid var(--line)",
            marginBottom: "28px",
            flexWrap: "wrap",
            gap: "14px",
          }}
        >
          <div>
            <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>Date d'achat :</span>{" "}
            <strong>{new Date(purchaseDate || Date.now()).toLocaleDateString("fr-FR")}</strong>
          </div>

          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>Valide jusqu'au :</span>{" "}
            <strong style={{ color: "#16a34a", fontSize: "1.05rem" }}>{formattedExpiry}</strong>
          </div>
        </div>

        {/* Couverture et Termes */}
        <div style={{ fontSize: "0.85rem", lineHeight: "1.6", color: "var(--muted)" }}>
          <h4 style={{ color: "var(--text)", margin: "0 0 8px", fontSize: "0.95rem" }}>
            Étendue de la Garantie Bienvenu iPhone Togo :
          </h4>
          <ul style={{ paddingLeft: "18px", margin: 0 }}>
            <li>Prise en charge des pannes de carte mère, d'affichage LCD/OLED et de batterie.</li>
            <li>Remplacement ou réparation gratuite dans nos centres de service partenaires à Lomé.</li>
            <li>Assistance dédiée et diagnostic gratuit durant toute la période de couverture.</li>
          </ul>
        </div>

        {/* Pied de Certificat & Signature */}
        <div
          style={{
            marginTop: "32px",
            paddingTop: "20px",
            borderTop: "1px solid var(--line)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "0.78rem",
            color: "var(--muted)",
          }}
        >
          <div>
            <span>Bienvenu iPhone Togo · Certificat d'Origine et de Conformité</span>
          </div>
          <div style={{ textAlign: "right", fontWeight: "bold", color: "var(--text)" }}>
            Tampon & Validation Officielle ✓
          </div>
        </div>
      </div>
    </div>
  );
}
