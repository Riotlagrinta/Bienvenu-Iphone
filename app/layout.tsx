import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { CartProvider } from "@/components/CartProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import { PWARegister } from "@/components/PWARegister";
import NavBar from "@/components/NavBar";
import AIChatWidget from "@/components/AIChatWidget";
import MobileBottomNav from "@/components/MobileBottomNav";

export const metadata: Metadata = {
  title: "Bienvenu iPhone",
  description:
    "Boutique premium d'appareils neufs et reconditionnés avec paiement local, réservation et échange.",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    apple: "/app-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Bienvenu iPhone",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body suppressHydrationWarning>
        <ThemeProvider>
          <AuthProvider>
            <PWARegister />
            <CartProvider>
              <div className="shell">
                <header className="topbar">
                  <div className="container topbar-inner">
                    <a href="/" className="brand">
                      <span className="brand-mark">Bienvenu iPhone</span>
                      <span className="brand-subtitle">
                        Premium devices · paiements locaux · échange
                      </span>
                    </a>
                    <NavBar />
                  </div>
                </header>
                {children}
                <AIChatWidget />
                <MobileBottomNav />
                <footer className="footer">
                  <div className="container">
                    <p>
                      Site e-commerce premium pour le Togo. Paiement local,
                      commande, réservation et échange.
                    </p>
                  </div>
                </footer>
              </div>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

