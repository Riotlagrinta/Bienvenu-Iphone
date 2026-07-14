const featuredProducts = [
  { title: "iPhone 15 Pro", price: "850,000 FCFA", image: "/products/iphone-15-pro.jpg" },
  { title: "iPhone 14 Pro Max", price: "720,000 FCFA", image: "/products/iphone-14-pro-max.jpg" },
  { title: "MacBook Air M4", price: "1,150,000 FCFA", image: "/products/macbook-air-m4.jpg" },
  { title: "AirPods Pro 2", price: "180,000 FCFA", image: "/products/airpods-pro-2.jpg" },
];

const features = [
  {
    title: "Achat en ligne",
    text: "Catalogue complet, panier, checkout et paiement local au Togo.",
  },
  {
    title: "Reservation obligatoire",
    text: "Le client se connecte pour reserver un produit ou finaliser une commande.",
  },
  {
    title: "Echange intelligent",
    text: "Le vendeur valide les deals au debut, avec une future aide IA progressive.",
  },
];

export default function HomePage() {
  return (
    <>
      <main className="container">
        <section className="hero">
          <div className="hero-grid">
            <div className="hero-card">
              <div>
                <span className="eyebrow">Boutique premium au Togo</span>
                <h1>Des appareils impeccables, une experience d'achat fluide.</h1>
                <p className="lead">
                  Bienvenu iPhone vend des appareils neufs et reconditionnes avec un site complet:
                  paiement local, reservation, commande, echange et estimation de valeur.
                </p>
                <div className="hero-actions">
                  <a className="btn btn-primary" href="/products">Decouvrir la boutique</a>
                  <a className="btn btn-secondary" href="/valuation">Estimer mon appareil</a>
                </div>
              </div>
            </div>

            <div className="hero-aside">
              <div className="panel">
                <p className="muted" style={{ marginTop: 0 }}>Points forts</p>
                <div className="stat-grid">
                  <div className="stat">
                    <strong>2</strong>
                    <span>types de produits: neuf et reconditionne</span>
                  </div>
                  <div className="stat">
                    <strong>100%</strong>
                    <span>francais au lancement</span>
                  </div>
                  <div className="stat">
                    <strong>1</strong>
                    <span>compte client obligatoire</span>
                  </div>
                  <div className="stat">
                    <strong>AI</strong>
                    <span>assistance future pour les deals</span>
                  </div>
                </div>
              </div>

              <div className="panel">
                <p className="muted" style={{ marginTop: 0 }}>Services visibles</p>
                <p style={{ margin: 0, lineHeight: 1.75 }}>
                  Telephone, WhatsApp, commande en ligne, reservation, estimation et tableau de bord admin.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <div>
              <h2>Produits en avant</h2>
              <p>Les visuels produits seront relies a tes images locales une fois l'import final prepare.</p>
            </div>
          </div>
          <div className="grid grid-products">
            {featuredProducts.map((product) => (
              <article className="product-card" key={product.title}>
                <div className="product-visual">
                  <img src={product.image} alt={product.title} />
                </div>
                <h3>{product.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{product.price}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <div>
              <h2>Fonctionnalites principales</h2>
              <p>Le socle est pense pour un e-commerce premium evolutif.</p>
            </div>
          </div>
          <div className="grid feature-grid">
            {features.map((feature) => (
              <article className="feature" key={feature.title}>
                <h3>{feature.title}</h3>
                <p className="muted" style={{ lineHeight: 1.75 }}>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
