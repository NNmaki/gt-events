import { Suspense } from "react";
import UnsubscribeForm from "./UnsubscribeForm";
import styles from "@/components/forms.module.css";

export const metadata = {
  title: "Unsubscribe – FIN GT-Events",
  robots: { index: false },
};

async function UnsubscribeContent({ searchParams }) {
  const { token } = await searchParams;
  return <UnsubscribeForm token={typeof token === "string" ? token : ""} />;
}

export default function UnsubscribePage({ searchParams }) {
  return (
    <main className={styles.main}>
      <h1>Unsubscribe</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <UnsubscribeContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
