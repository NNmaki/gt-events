import { Suspense } from "react";
import ConfirmForm from "./ConfirmForm";
import styles from "@/components/forms.module.css";

export const metadata = {
  title: "Confirm subscription – FIN GT-Events",
  robots: { index: false },
};

async function ConfirmContent({ searchParams }) {
  const { token } = await searchParams;
  return <ConfirmForm token={typeof token === "string" ? token : ""} />;
}

export default function ConfirmPage({ searchParams }) {
  return (
    <main className={styles.main}>
      <h1>Confirm subscription</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <ConfirmContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
