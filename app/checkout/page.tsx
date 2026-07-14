"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/products-data";
import Link from "next/link";

type PaymentMethod = "tmoney" | "flooz" | "cash";

interface CheckoutForm {
  firstName: string;
  lastName: string;
  phone: string;
  city: string;
  address: string;
  coordinates: string; // Lien GPS
  paymentMethod: PaymentMethod;
  mobileNumber: string;
  transactionRef: string;
  notes: string;
}

const INITIAL_FORM: CheckoutForm = {
  firstName: "",
  lastName: "",
  phone: "",
  city: "Lomé",
  address: "",
  coordinates: "",
  paymentMethod: "tmoney",
  mobileNumber: "",
  transactionRef: "",
  notes: "",
};

import { addDeliveryJob } from "@/lib/delivery-service";

// ─── Validation numéro Togo ────────────────────────────────────────────────────
function formatTogoPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 8) return digits;
  if (digits.startsWith("228") && digits.length === 11) return digits.slice(3);
  return digits;
}

function isValidTogoPhone(phone: string): boolean {
  const d = phone.replace(/\D/g, "");
  return d.length === 8 && /^(9[0-9]|7[0-9])/.test(d);
}

// ─── Composant principal ───────────────────────────────────────────────────────

import MobileMoneySimulatorModal from "@/components/MobileMoneySimulatorModal";
import DigitalReceipt from "@/components/DigitalReceipt";

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const { items, count, total, clearCart } = useCart();
  const router = useRouter();

  const [form, setForm] = useState<CheckoutForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<CheckoutForm>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [orderRef, setOrderRef] = useState("");
  const [locating, setLocating] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [confirmedOrderData, setConfirmedOrderData] = useState<any>(null);

  // Redirection si non connecté ou panier vide
  useEffect(() => {
    if (!authLoading) {
      if (!user) { router.replace("/login"); return; }
      if (items.length === 0 && !confirmed) { router.replace("/cart"); }
    }
  }, [user, authLoading, items.length, confirmed, router]);

  // Pré-remplir depuis le compte
  useEffect(() => {
    if (user?.user_metadata) {
      setForm((f) => ({
        ...f,
        firstName: user.user_metadata.first_name ?? "",
        lastName: user.user_metadata.last_name ?? "",
      }));
    }
  }, [user]);

  const set = (field: keyof CheckoutForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  // Géolocalisation GPS
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const link = `https://www.google.com/maps?q=${latitude},${longitude}`;
        setForm((f) => ({ ...f, coordinates: link }));
        setLocating(false);
      },
      (error) => {
        console.error("GPS Error:", error);
        alert("Impossible de récupérer la position GPS. Assurez-vous d'avoir autorisé la localisation.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // ─── Validation ───────────────────────────────────────────────────────────────
  function validate(): boolean {
    const e: Partial<CheckoutForm> = {};

    if (!form.firstName.trim()) e.firstName = "Prénom requis";
    if (!form.lastName.trim()) e.lastName = "Nom requis";
    if (!isValidTogoPhone(form.phone)) e.phone = "Numéro Togo invalide (8 chiffres)";
    if (!form.address.trim()) e.address = "Adresse requise";

    if (form.paymentMethod !== "cash") {
      if (!form.mobileNumber.trim()) {
        e.mobileNumber = "Numéro Mobile Money requis";
      } else if (!isValidTogoPhone(form.mobileNumber)) {
        e.mobileNumber = "Numéro Togo invalide (8 chiffres)";
      }
      if (!form.transactionRef.trim()) {
        e.transactionRef = "Référence de transaction requise";
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // ─── Soumission ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);

    try {
      const notesFormatted = form.notes.trim() + 
        (form.transactionRef ? ` | Paiement ${form.paymentMethod.toUpperCase()} Réf: ${form.transactionRef}` : "");

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone,
          city: form.city,
          address: form.address,
          paymentMethod: form.paymentMethod,
          mobileNumber: form.mobileNumber,
          notes: notesFormatted,
          items: items,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Une erreur s'est produite lors de la validation.");
        setSubmitting(false);
      } else {
        setOrderRef(data.orderRef);
        setConfirmedOrderData({
          orderRef: data.orderRef,
          dateStr: new Date().toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          customerName: `${form.firstName} ${form.lastName}`,
          customerPhone: form.phone,
          address: form.address,
          city: form.city,
          paymentMethod: form.paymentMethod,
          mobileNumber: form.mobileNumber,
          transactionRef: form.transactionRef,
          items: items.map(i => ({
            title: i.product.title,
            condition: i.product.condition,
            storage: i.product.storage,
            price: i.product.price,
            quantity: i.quantity,
          })),
          totalAmount: total,
        });

        // Envoi de la course au livreur
        addDeliveryJob({
          orderRef: data.orderRef,
          customerName: `${form.firstName} ${form.lastName}`,
          customerPhone: form.phone,
          city: form.city,
          address: form.address,
          coordinates: form.coordinates || undefined,
          itemsSummary: items.map(i => `${i.product.title} (x${i.quantity})`).join(", "),
          totalAmount: total,
          paymentMethod: form.paymentMethod === "cash" ? "Espèces à la livraison" : form.paymentMethod.toUpperCase()
        });

        clearCart();
        setConfirmed(true);
        setSubmitting(false);
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau lors de la commande.");
      setSubmitting(false);
    }
  };

  // ─── États de chargement et garde ─────────────────────────────────────────────
  if (authLoading || (!user && !confirmed)) {
    return (
      <main className="auth-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <span className="auth-icon">⏳</span>
          <p className="auth-subtitle">Chargement…</p>
        </div>
      </main>
    );
  }

  // ─── Écran de confirmation avec Reçu Numérique ─────────────────────────────────
  if (confirmed && confirmedOrderData) {
    return (
      <main className="container" style={{ paddingBottom: "72px", paddingTop: "28px" }}>
        <div className="checkout-confirmed-card" style={{ maxWidth: "800px", margin: "0 auto" }}>
          <div className="confirmed-icon-wrap">
            <span className="confirmed-icon">✓</span>
          </div>
          <h1 className="auth-title" style={{ marginTop: "20px", textAlign: "center" }}>Commande enregistrée avec succès !</h1>
          <p className="auth-subtitle" style={{ textAlign: "center" }}>
            Merci {form.firstName} ! Votre commande <strong>{orderRef}</strong> a bien été prise en compte.
          </p>

          {/* Reçu Numérique */}
          <DigitalReceipt
            orderRef={confirmedOrderData.orderRef}
            dateStr={confirmedOrderData.dateStr}
            customerName={confirmedOrderData.customerName}
            customerPhone={confirmedOrderData.customerPhone}
            address={confirmedOrderData.address}
            city={confirmedOrderData.city}
            paymentMethod={confirmedOrderData.paymentMethod}
            mobileNumber={confirmedOrderData.mobileNumber}
            transactionRef={confirmedOrderData.transactionRef}
            items={confirmedOrderData.items}
            totalAmount={confirmedOrderData.totalAmount}
          />

          <div className="confirmed-contact" style={{ textAlign: "center", marginTop: "20px" }}>
            <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
              <a href="https://wa.me/22890000000" className="btn btn-primary" target="_blank" rel="noopener noreferrer">
                📲 Service Client WhatsApp
              </a>
              <Link href="/" className="btn btn-secondary">
                Retour à l'accueil
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const isMobileMoney = form.paymentMethod !== "cash";

  // ─── Formulaire de checkout ────────────────────────────────────────────────────
  return (
    <main className="container" style={{ paddingBottom: "72px" }}>
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Fil d'Ariane" style={{ paddingTop: "28px" }}>
        <Link href="/">Accueil</Link>
        <span className="breadcrumb-sep">›</span>
        <Link href="/cart">Panier</Link>
        <span className="breadcrumb-sep">›</span>
        <span>Commander</span>
      </nav>

      <h1 className="catalog-title" style={{ marginBottom: "8px" }}>Finaliser la commande</h1>
      <p className="muted" style={{ marginBottom: "36px" }}>
        {count} article{count > 1 ? "s" : ""} · Total {formatPrice(total, "FCFA")}
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="checkout-layout">

          {/* ── Colonne gauche : formulaire ── */}
          <div className="checkout-form-col">

            {/* Bloc 1 — Informations personnelles */}
            <div className="checkout-block">
              <h2 className="checkout-block-title">
                <span className="checkout-step-num">1</span>
                Informations personnelles
              </h2>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName" className="form-label">Prénom *</label>
                  <input
                    id="firstName" type="text" className={`form-input${errors.firstName ? " form-input-error" : ""}`}
                    value={form.firstName} onChange={set("firstName")}
                    placeholder="Jean" autoComplete="given-name"
                  />
                  {errors.firstName && <span className="field-error">{errors.firstName}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="lastName" className="form-label">Nom *</label>
                  <input
                    id="lastName" type="text" className={`form-input${errors.lastName ? " form-input-error" : ""}`}
                    value={form.lastName} onChange={set("lastName")}
                    placeholder="Dupont" autoComplete="family-name"
                  />
                  {errors.lastName && <span className="field-error">{errors.lastName}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="phone" className="form-label">Téléphone *</label>
                <div className="phone-input-wrap">
                  <span className="phone-prefix">🇹🇬 +228</span>
                  <input
                    id="phone" type="tel" className={`form-input phone-input${errors.phone ? " form-input-error" : ""}`}
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: formatTogoPhone(e.target.value) }))}
                    placeholder="90 00 00 00" autoComplete="tel" maxLength={10}
                  />
                </div>
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>
            </div>

            {/* Bloc 2 — Livraison */}
            <div className="checkout-block">
              <h2 className="checkout-block-title">
                <span className="checkout-step-num">2</span>
                Adresse de livraison
              </h2>

              <div className="form-group">
                <label htmlFor="city" className="form-label">Ville *</label>
                <select id="city" className="form-input" value={form.city} onChange={set("city")}>
                  <option value="Lomé">Lomé</option>
                  <option value="Kpalimé">Kpalimé</option>
                  <option value="Atakpamé">Atakpamé</option>
                  <option value="Sokodé">Sokodé</option>
                  <option value="Kara">Kara</option>
                  <option value="Dapaong">Dapaong</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="address" className="form-label">Adresse précise *</label>
                <input
                  id="address" type="text" className={`form-input${errors.address ? " form-input-error" : ""}`}
                  value={form.address} onChange={set("address")}
                  placeholder="Quartier, rue, repère…" autoComplete="street-address"
                />
                {errors.address && <span className="field-error">{errors.address}</span>}
              </div>

              {/* Géolocalisation GPS */}
              <div className="form-group">
                <label className="form-label">Localisation précise (GPS)</label>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleGetLocation}
                    disabled={locating}
                    style={{ fontSize: "0.85rem", padding: "10px 16px" }}
                  >
                    {locating ? "📍 Localisation en cours..." : "📍 Partager ma position exacte"}
                  </button>
                  {form.coordinates && (
                    <span style={{ color: "#16a34a", fontSize: "0.85rem", fontWeight: "600" }}>
                      ✓ Position enregistrée
                    </span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="notes" className="form-label">Instructions (optionnel)</label>
                <textarea
                  id="notes" className="form-input" rows={3}
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Couleur de portail, point de repère…"
                  style={{ resize: "vertical", minHeight: "80px" }}
                />
              </div>
            </div>

            {/* Bloc 3 — Paiement */}
            <div className="checkout-block">
              <h2 className="checkout-block-title">
                <span className="checkout-step-num">3</span>
                Mode de paiement
              </h2>

              <div className="payment-options">
                {(
                  [
                    { value: "tmoney", label: "T-Money", icon: "📱", desc: "Paiement mobile T-Money" },
                    { value: "flooz", label: "Flooz", icon: "💳", desc: "Paiement mobile Flooz" },
                    { value: "cash", label: "À la livraison", icon: "💵", desc: "Paiement en espèces à la réception" },
                  ] as const
                ).map((opt) => (
                  <label
                    key={opt.value}
                    className={`payment-option${form.paymentMethod === opt.value ? " payment-option-active" : ""}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.value}
                      checked={form.paymentMethod === opt.value}
                      onChange={() => setForm((f) => ({ ...f, paymentMethod: opt.value }))}
                      className="payment-radio"
                    />
                    <span className="payment-icon">{opt.icon}</span>
                    <div>
                      <strong className="payment-label">{opt.label}</strong>
                      <span className="payment-desc">{opt.desc}</span>
                    </div>
                    {form.paymentMethod === opt.value && (
                      <span className="payment-check">✓</span>
                    )}
                  </label>
                ))}
              </div>

              {isMobileMoney && (
                <div className="form-group" style={{ marginTop: "20px" }}>
                  <label htmlFor="mobileNumber" className="form-label">
                    Numéro {form.paymentMethod === "tmoney" ? "T-Money" : "Flooz"} *
                  </label>
                  <div className="phone-input-wrap">
                    <span className="phone-prefix">🇹🇬 +228</span>
                    <input
                      id="mobileNumber" type="tel"
                      className={`form-input phone-input${errors.mobileNumber ? " form-input-error" : ""}`}
                      value={form.mobileNumber}
                      onChange={(e) => setForm((f) => ({ ...f, mobileNumber: formatTogoPhone(e.target.value) }))}
                      placeholder="90 00 00 00" maxLength={10}
                    />
                  </div>
                  {errors.mobileNumber && <span className="field-error">{errors.mobileNumber}</span>}
                  
                  <div style={{ marginTop: "16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                      <label htmlFor="transactionRef" className="form-label" style={{ margin: 0 }}>
                        Référence de transaction *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (!isValidTogoPhone(form.mobileNumber)) {
                            alert("Veuillez renseigner un numéro Togo valide (8 chiffres) avant de lancer la simulation.");
                            return;
                          }
                          setShowSimulator(true);
                        }}
                        style={{
                          background: "var(--accent)",
                          color: "#fff",
                          border: "none",
                          borderRadius: "999px",
                          padding: "4px 12px",
                          fontSize: "0.78rem",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                      >
                        ⚡ Simuler le paiement USSD ({form.paymentMethod.toUpperCase()})
                      </button>
                    </div>
                    <input
                      id="transactionRef" type="text"
                      className={`form-input${errors.transactionRef ? " form-input-error" : ""}`}
                      value={form.transactionRef}
                      onChange={(e) => setForm((f) => ({ ...f, transactionRef: e.target.value }))}
                      placeholder="Ex: TX-874251... ou cliquez sur Simuler ci-dessus"
                    />
                    {errors.transactionRef && <span className="field-error">{errors.transactionRef}</span>}
                  </div>
                  
                  <p className="muted" style={{ fontSize: "0.82rem", marginTop: "10px", lineHeight: "1.4" }}>
                    ℹ️ Veuillez effectuer le transfert vers le compte de la boutique 
                    <strong> {form.paymentMethod === "tmoney" ? "T-Money : +228 90 12 34 56" : "Flooz : +228 70 12 34 56"}</strong>, 
                    ou utilisez le bouton <strong>"Simuler"</strong> ci-dessus pour simuler la transaction instantanément.
                  </p>
                </div>
              )}

              {/* Modal de Simulation USSD */}
              <MobileMoneySimulatorModal
                isOpen={showSimulator}
                onClose={() => setShowSimulator(false)}
                operator={form.paymentMethod === "flooz" ? "flooz" : "tmoney"}
                phoneNumber={form.mobileNumber}
                amount={total}
                onSuccess={(ref) => {
                  setForm((f) => ({ ...f, transactionRef: ref }));
                  setErrors((prev) => ({ ...prev, transactionRef: undefined }));
                }}
              />
            </div>
          </div>

          {/* ── Colonne droite : récapitulatif ── */}
          <aside className="checkout-summary">
            <div className="cart-summary-card">
              <h2 className="cart-summary-title">Votre commande</h2>

              <div className="checkout-items-list">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="checkout-item">
                    <div className="checkout-item-img">
                      <img src={product.image} alt={product.title} />
                    </div>
                    <div className="checkout-item-info">
                      <p className="checkout-item-name">{product.title}</p>
                      <p className="muted" style={{ fontSize: "0.8rem", margin: 0 }}>
                        {product.condition === "NEW" ? "Neuf" : "Reconditionné"}
                        {product.storage ? ` · ${product.storage}` : ""}
                      </p>
                    </div>
                    <div className="checkout-item-right">
                      <span className="checkout-qty">×{quantity}</span>
                      <strong className="checkout-item-price">
                        {formatPrice(product.price * quantity, product.currency)}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary-rows" style={{ marginTop: "16px" }}>
                <div className="cart-summary-row">
                  <span>Sous-total</span>
                  <strong>{formatPrice(total, "FCFA")}</strong>
                </div>
                <div className="cart-summary-row muted" style={{ fontSize: "0.85rem" }}>
                  <span>Livraison</span>
                  <span>À confirmer</span>
                </div>
              </div>

              <div className="cart-summary-total" style={{ marginTop: "16px" }}>
                <span>Total</span>
                <strong className="cart-total-price">{formatPrice(total, "FCFA")}</strong>
              </div>

              <button
                type="submit"
                className="btn btn-primary auth-submit"
                disabled={submitting}
                style={{ marginTop: "24px" }}
              >
                {submitting ? (
                  <><span className="btn-spinner" /> Traitement…</>
                ) : (
                  <>Confirmer la commande →</>
                )}
              </button>

              <p className="muted" style={{ textAlign: "center", fontSize: "0.8rem", marginTop: "12px" }}>
                🔒 Vos données sont sécurisées
              </p>
            </div>
          </aside>
        </div>
      </form>
    </main>
  );
}
