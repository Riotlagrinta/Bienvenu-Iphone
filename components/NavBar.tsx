"use client";

import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/CartProvider";
import { useRouter } from "next/navigation";

const publicNavItems = [
  { href: "/", label: "Accueil" },
  { href: "/products", label: "Boutique" },
  { href: "/trade-in", label: "Échange" },
  { href: "/valuation", label: "Estimation" },
];

import { useTheme } from "@/components/ThemeProvider";

export default function NavBar() {
  const { user, loading, signOut } = useAuth();
  const { count } = useCart();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="nav" aria-label="Navigation principale">
      {publicNavItems.map((item) => (
        <a key={item.href} href={item.href}>
          {item.label}
        </a>
      ))}

      {/* Séparateur */}
      <span className="nav-sep" aria-hidden="true" />

      {/* Panier avec badge */}
      <a href="/cart" className="nav-cart" aria-label={`Panier — ${count} article${count > 1 ? "s" : ""}`}>
        <span className="nav-cart-icon">🛒</span>
        {count > 0 && (
          <span className="cart-badge" aria-hidden="true">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </a>

      {/* Switch Thème Mode Sombre / Clair */}
      <button
        onClick={toggleTheme}
        className="theme-toggle-btn"
        aria-label="Basculer le mode sombre/clair"
        type="button"
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: "1.15rem",
          display: "flex",
          alignItems: "center",
          padding: "6px 8px",
          borderRadius: "8px",
          transition: "background 0.15s"
        }}
      >
        {theme === "light" ? "🌙" : "☀️"}
      </button>

      {/* Séparateur */}
      <span className="nav-sep" aria-hidden="true" />

      {loading ? (
        <span className="nav-loading" aria-label="Chargement session…" />
      ) : user ? (
        <>
          <a href="/dashboard" className="nav-link-account">
            Mon compte
          </a>
          <button
            className="nav-btn-signout"
            onClick={handleSignOut}
            type="button"
          >
            Déconnexion
          </button>
        </>
      ) : (
        <>
          <a href="/login" className="nav-link-cta">
            Connexion
          </a>
          <a href="/register" className="nav-link-register">
            Créer un compte
          </a>
        </>
      )}
    </nav>
  );
}
