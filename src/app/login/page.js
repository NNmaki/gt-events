import LoginForm from "./LoginForm";
import styles from "./page.module.css";

export const metadata = { title: "Admin login – GT Events" };

export default function LoginPage() {
  return (
    <main className={styles.main}>
      <h1>Admin login</h1>
      <LoginForm />
    </main>
  );
}
