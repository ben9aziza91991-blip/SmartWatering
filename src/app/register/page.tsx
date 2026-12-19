import { register } from "./actions";
import Link from "next/link";
import styles from "./page.module.css";

export default function RegisterPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1>Créer un compte</h1>
        <p className={styles.description}>
          Rejoignez-nous et créez votre espace personnel en quelques secondes.
        </p>
        <form action={register}>
          <label>
            Nom
            <input name="name" placeholder="Votre nom"
              autoComplete="name" required />
          </label>
          <label>
            Adresse e-mail
            <input name="email" type="email"
              placeholder="vous@exemple.com" autoComplete="email" required />
          </label>
          <label>
            Mot de passe
            <input name="password" type="password"
              placeholder="Choisissez un mot de passe"
              autoComplete="new-password" required />
          </label>
          <button type="submit">Créer mon compte</button>
        </form>
        <p className={styles.switch}>
          Vous avez déjà un compte ?{" "}
          <Link href="/login">Se connecter</Link>
        </p>
      </section>
    </main>
  );
}