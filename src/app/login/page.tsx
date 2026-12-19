import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import styles from "./page.module.css";

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1>Connexion</h1>
        <p className={styles.description}>
          Connectez-vous pour accéder à votre espace personnel.
        </p>
        <AuthForm mode="login" />
        <p className={styles.switch}>
          Vous n’avez pas encore de compte ?{" "}
          <Link href="/register">Créer un compte</Link>
        </p>
      </section>
    </main>
  );
}