"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthForm(
  { mode }: { mode: "login" | "register" }
) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const data = Object.fromEntries(
      new FormData(e.currentTarget));
    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setLoading(false);

    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Une erreur est survenue");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }
  return (
    <form onSubmit={onSubmit}>
      {mode === "register" && (
        <label>
          Nom
          <input name="name" placeholder="Votre nom"
            autoComplete="name" required />
        </label>
      )}
      <label>
        Adresse e-mail
        <input name="email" type="email"
          placeholder="vous@exemple.com" autoComplete="email" required />
      </label>
      <label>
        Mot de passe
        <input name="password" type="password"
          placeholder="Votre mot de passe"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required />
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={loading}>
        {loading ? "Patientez..." : mode === "login"
          ? "Se connecter" : "S'inscrire"}
      </button>
    </form>
  );
}