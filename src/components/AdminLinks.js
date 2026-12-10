import Link from "next/link";
import { getSession } from "@/lib/session";
import { logout } from "@/app/login/actions";
import styles from "./Footer.module.css";

// Shows "Admin" for visitors and the username with a sign-out button for admins
export default async function AdminLinks() {
  const session = await getSession();

  if (!session) {
    return (
      <Link href="/login" className={styles.admin}>
        Admin
      </Link>
    );
  }

  // return (
  //   <form action={logout} className={styles.adminForm}>
  //     <span>Signed in as {session.username}</span>
  //     <button type="submit" className={styles.signOut}>
  //       Sign out
  //     </button>
  //   </form>
  // );

return (
    <form action={logout} className={styles.adminForm}>
      <Link href="/admin/participants" className={styles.admin}>
        Drivers
      </Link>
      <span>Signed in as {session.username}</span>
      <button type="submit" className={styles.signOut}>
        Sign out
      </button>
    </form>
  );


}


  