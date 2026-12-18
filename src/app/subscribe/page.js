import SubscribeForm from "./SubscribeForm";
import styles from "@/components/forms.module.css";

export const metadata = { title: "Subscribe to results – FIN GT-Events" };

export default function SubscribePage() {
  return (
    <main className={styles.main}>
      <h1>Subscribe to results</h1>
      <p className={styles.intro}>
        Get an email with the results and the updated standings after each
        weekend tournament. You need the code from the organiser, and you
        confirm your address from a link we send you.
      </p>
      <SubscribeForm />
    </main>
  );
}
