"use client";

import { useActionState } from "react";
import { uploadBanner, removeBanner } from "@/lib/actions/banner";
import styles from "./forms.module.css";

// Admin-only: upload, replace or remove the banner of a tournament
export default function BannerManager({ tournamentId, hasBanner }) {
  const [state, formAction, pending] = useActionState(uploadBanner, null);

  return (
    <div>
      <form action={formAction} className={styles.form}>
        <input type="hidden" name="tournamentId" value={tournamentId} />
        <label className={styles.label}>
          {hasBanner ? "Replace banner" : "Upload banner"} (JPEG, PNG or WebP,
          max 5 MB, 16:9 works best)
          <input
            name="banner"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            className={styles.input}
          />
        </label>
        {state?.error && (
          <p role="alert" className={styles.error}>
            {state.error}
          </p>
        )}
        <div className={styles.actions}>
          <button type="submit" disabled={pending} className={styles.primary}>
            {pending ? "Uploading..." : "Upload"}
          </button>
          {state?.saved && !pending && <span className={styles.ok}>Saved.</span>}
        </div>
      </form>

      {hasBanner && (
        <form action={removeBanner} className={styles.form}>
          <input type="hidden" name="tournamentId" value={tournamentId} />
          <div className={styles.actions}>
            <button type="submit" className={styles.secondary}>
              Remove banner
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
