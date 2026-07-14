"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { useAuth } from "@/components/AuthProvider";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  const { user } = useAuth();

  const navItems = [
    { href: "/", label: "Accueil", icon: "🏠" },
    { href: "/products", label: "Boutique", icon: "📱" },
    { href: "/valuation", label: "Reprise", icon: "🔄" },
    { href: "/cart", label: "Panier", icon: "🛒", badge: count },
    { href: user ? "/dashboard" : "/login", label: user ? "Compte" : "Connexion", icon: "👤" },
  ];

  return (
    <nav className="mobile-bottom-nav">
      <style jsx global>{`
        .mobile-bottom-nav {
          display: none;
        }

        @media (max-width: 768px) {
          .mobile-bottom-nav {
            display: flex;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 64px;
            background: var(--surface);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-top: 1px solid var(--line);
            z-index: 9998;
            align-items: center;
            justify-content: space-around;
            padding: 0 8px;
            box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.08);
          }

          .mobile-nav-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            text-decoration: none;
            color: var(--muted);
            font-size: 0.72rem;
            font-weight: 500;
            width: 20%;
            height: 100%;
            position: relative;
            transition: color 0.15s ease;
          }

          .mobile-nav-item-active {
            color: var(--accent);
            font-weight: 700;
          }

          .mobile-nav-icon {
            font-size: 1.25rem;
            line-height: 1;
          }

          .mobile-nav-badge {
            position: absolute;
            top: 6px;
            right: 18%;
            background: #dc2626;
            color: #fff;
            border-radius: 999px;
            padding: 2px 6px;
            font-size: 0.65rem;
            font-weight: bold;
            line-height: 1;
          }

          /* Ajouter du padding en bas des pages pour que le contenu ne soit pas masqué par la barre */
          body {
            padding-bottom: 64px !important;
          }
        }
      `}</style>

      {navItems.map((item) => {
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`mobile-nav-item${isActive ? " mobile-nav-item-active" : ""}`}
          >
            <span className="mobile-nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="mobile-nav-badge">
                {item.badge > 9 ? "9+" : item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
