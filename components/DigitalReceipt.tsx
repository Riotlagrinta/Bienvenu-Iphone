"use client";

import { formatPrice } from "@/lib/products-data";

export interface ReceiptItem {
  id?: string;
  title: string;
  condition?: "NEW" | "REFURBISHED";
  storage?: string;
  price: number;
  quantity: number;
}

export interface DigitalReceiptProps {
  orderRef: string;
  dateStr: string;
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  paymentMethod: "tmoney" | "flooz" | "cash";
  mobileNumber?: string;
  transactionRef?: string;
  items: ReceiptItem[];
  totalAmount: number;
}

export default function DigitalReceipt({
  orderRef,
  dateStr,
  customerName,
  customerPhone,
  address,
  city,
  paymentMethod,
  mobileNumber,
  transactionRef,
  items,
  totalAmount,
}: DigitalReceiptProps) {
  const handlePrint = () => {
    window.print();
  };

  const receiptNo = `REC-${orderRef.replace(/[^A-Z0-9]/gi, "")}`;
  const qrData = encodeURIComponent(
    `https://bienvenu-iphone.tg/receipt/${orderRef}`
  );
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${qrData}`;

  const isPaid = paymentMethod !== "cash" || Boolean(transactionRef);

  return (
    <div className="digital-receipt-wrapper" style={{ margin: "20px 0" }}>
      {/* Styles CSS d'impression */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .digital-receipt-card,
          .digital-receipt-card * {
            visibility: visible;
          }
          .digital-receipt-card {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            box-shadow: none !important;
            border: 1px solid #ddd !important;
            padding: 20px !important;
            background: #fff !important;
            color: #000 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Barre d'action haut (Boutons Imprimer / Suivi / Garantie) */}
      <div
        className="no-print"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
          gap: "10px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "1.2rem" }}>🧾</span>
          <strong>Reçu Numérique Officiel</strong>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <a
            href={`/orders/${orderRef}/tracking`}
            className="btn btn-secondary"
            style={{ padding: "8px 14px", fontSize: "0.85rem" }}
          >
            📍 Suivi Livraison
          </a>
          <a
            href={`/orders/${orderRef}/warranty`}
            className="btn btn-secondary"
            style={{ padding: "8px 14px", fontSize: "0.85rem" }}
          >
            🛡️ Certificat Garantie
          </a>
          <button
            onClick={handlePrint}
            className="btn btn-primary"
            style={{
              padding: "8px 16px",
              fontSize: "0.85rem",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            🖨️ Imprimer / PDF
          </button>
        </div>
      </div>

      {/* Carte du Reçu (Design Print & Web Premium) */}
      <div
        className="digital-receipt-card"
        style={{
          background: "var(--surface-strong)",
          border: "1px solid var(--line)",
          borderRadius: "20px",
          padding: "32px",
          boxShadow: "var(--shadow)",
          color: "var(--text)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Filigrane d'authenticité */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%) rotate(-25deg)",
            fontSize: "4.5rem",
            fontWeight: "900",
            opacity: 0.04,
            textTransform: "uppercase",
            userSelect: "none",
            pointerEvents: "none",
          }}
        >
          BIENVENU IPHONE
        </div>

        {/* En-tête du Reçu */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            borderBottom: "2px dashed var(--line)",
            paddingBottom: "20px",
            marginBottom: "24px",
            gap: "16px",
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: "1.5rem",
                fontWeight: "800",
                letterSpacing: "-0.03em",
              }}
            >
              Bienvenu iPhone Togo
            </h2>
            <p className="muted" style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>
              Boutique Premium Apple & Reconditionnés certifiés
            </p>
            <p className="muted" style={{ margin: "2px 0 0", fontSize: "0.8rem" }}>
              Lomé, Togo · Tél: +228 90 00 00 00
            </p>
          </div>

          <div style={{ textAlign: "right" }}>
            <span
              style={{
                display: "inline-block",
                padding: "4px 12px",
                borderRadius: "999px",
                background: isPaid ? "rgba(22, 163, 74, 0.15)" : "rgba(234, 88, 12, 0.15)",
                color: isPaid ? "#16a34a" : "#ea580c",
                fontWeight: "700",
                fontSize: "0.8rem",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: "8px",
              }}
            >
              {isPaid ? "✓ PAYÉ PAR MOBILE MONEY" : "PAYEMENT À LA LIVRAISON"}
            </span>
            <div style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
              N° Reçu : <strong>{receiptNo}</strong>
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
              Date : {dateStr}
            </div>
          </div>
        </div>

        {/* Informations Client & Livraison */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
            background: "var(--bg-soft)",
            padding: "16px",
            borderRadius: "14px",
            border: "1px solid var(--line)",
            marginBottom: "24px",
          }}
        >
          <div>
            <span style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              CLIENT
            </span>
            <strong style={{ display: "block", fontSize: "0.95rem", marginTop: "2px" }}>
              {customerName}
            </strong>
            <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
              🇹🇬 +228 {customerPhone}
            </span>
          </div>

          <div>
            <span style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              ADRESSE DE LIVRAISON
            </span>
            <strong style={{ display: "block", fontSize: "0.95rem", marginTop: "2px" }}>
              {address}, {city}
            </strong>
            <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
              {paymentMethod === "tmoney" && "T-Money (+228)"}
              {paymentMethod === "flooz" && "Moov Flooz (+228)"}
              {paymentMethod === "cash" && "Espèces à la livraison"}
            </span>
          </div>
        </div>

        {/* Tableau des Articles */}
        <div style={{ marginBottom: "24px" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
              fontSize: "0.9rem",
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: "1px solid var(--line)",
                  color: "var(--muted)",
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                <th style={{ padding: "8px 0" }}>Désignation Produit</th>
                <th style={{ padding: "8px", textAlign: "center" }}>Qté</th>
                <th style={{ padding: "8px 0", textAlign: "right" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: "12px 0" }}>
                    <strong style={{ display: "block", fontSize: "0.92rem" }}>
                      {item.title}
                    </strong>
                    <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                      {item.condition === "NEW" ? "Neuf" : "Reconditionné"}
                      {item.storage ? ` · ${item.storage}` : ""}
                    </span>
                  </td>
                  <td style={{ padding: "12px", textAlign: "center", fontWeight: "600" }}>
                    ×{item.quantity}
                  </td>
                  <td style={{ padding: "12px 0", textAlign: "right", fontWeight: "700" }}>
                    {formatPrice(item.price * item.quantity, "FCFA")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Détails du Paiement & Total */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            paddingTop: "16px",
            borderTop: "2px dashed var(--line)",
          }}
        >
          {/* Bloc QR Code & Preuve */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <img
              src={qrUrl}
              alt="QR Code Reçu"
              style={{
                width: "72px",
                height: "72px",
                borderRadius: "8px",
                border: "1px solid var(--line)",
                background: "#fff",
                padding: "4px",
              }}
            />
            <div>
              {transactionRef && (
                <div style={{ fontSize: "0.8rem" }}>
                  <span className="muted">Réf Transaction : </span>
                  <strong style={{ color: "var(--text)" }}>{transactionRef}</strong>
                </div>
              )}
              {mobileNumber && (
                <div style={{ fontSize: "0.8rem" }}>
                  <span className="muted">Débité sur : </span>
                  <strong>+228 {mobileNumber}</strong>
                </div>
              )}
              <span className="muted" style={{ fontSize: "0.72rem", display: "block", marginTop: "4px" }}>
                Scannez le QR Code pour vérifier l'authenticité
              </span>
            </div>
          </div>

          {/* Grand Total */}
          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              MONTANT TOTAL
            </span>
            <strong style={{ display: "block", fontSize: "1.8rem", color: "var(--text)", fontWeight: "800" }}>
              {formatPrice(totalAmount, "FCFA")}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}
