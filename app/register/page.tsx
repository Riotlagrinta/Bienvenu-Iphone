"use client";

import { useState, FormEvent } from "react";

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: `${firstName.trim()} ${lastName.trim()}`,
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Une erreur s'est produite lors de l'inscription.");
        setLoading(false);
      } else {
        setSuccess(true);
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setError("Une erreur réseau s'est produite.");
      setLoading(false);
    }
  };

  if (success) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <span className="auth-icon">✅</span>
            <h1 className="auth-title">Compte créé !</h1>
            <p className="auth-subtitle">
              Votre compte a été créé avec succès. Vous pouvez maintenant vous connecter.
            </p>
          </div>
          <div className="auth-footer" style={{ marginTop: "24px" }}>
            <a href="/login" className="btn btn-primary auth-submit">
              Aller à la connexion
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        {/* En-tête */}
        <div className="auth-header">
          <span className="auth-icon">👤</span>
          <h1 className="auth-title">Créer un compte</h1>
          <p className="auth-subtitle">
            Un compte est nécessaire pour réserver ou commander.
          </p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName" className="form-label">
                Prénom
              </label>
              <input
                id="firstName"
                type="text"
                className="form-input"
                placeholder="Jean"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                autoComplete="given-name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="lastName" className="form-label">
                Nom
              </label>
              <input
                id="lastName"
                type="text"
                className="form-input"
                placeholder="Dupont"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                autoComplete="family-name"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-email" className="form-label">
              Adresse email
            </label>
            <input
              id="reg-email"
              type="email"
              className="form-input"
              placeholder="vous@exemple.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password" className="form-label">
              Mot de passe
            </label>
            <input
              id="reg-password"
              type="password"
              className="form-input"
              placeholder="••••••••  (min. 6 caractères)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirm" className="form-label">
              Confirmer le mot de passe
            </label>
            <input
              id="confirm"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>

          {error && (
            <div className="form-error" role="alert">
              <span>⚠️</span> {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={loading}
          >
            {loading ? (
              <span className="btn-spinner" aria-hidden="true" />
            ) : null}
            {loading ? "Création en cours…" : "Créer mon compte"}
          </button>
        </form>

        {/* Pied de page */}
        <div className="auth-footer">
          <p>
            Déjà un compte ?{" "}
            <a href="/login" className="auth-link">
              Se connecter
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}

