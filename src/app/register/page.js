import { getCountries } from "@/lib/countries";
import RegisterForm from "./RegisterForm";
import styles from "./page.module.css";

export const metadata = { title: "Register as a driver – GT Events" };

export default function RegisterPage() {
  return (
    <main className={styles.main}>
      <h1>Register as a driver</h1>
      <p className={styles.intro}>
        Add yourself to the driver list. You need the registration code from the
        organiser. An admin approves new drivers before they can race.
      </p>
      <RegisterForm countries={getCountries()} />
    </main>
  );
}
