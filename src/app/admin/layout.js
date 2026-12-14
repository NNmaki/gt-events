import Backdrop from "@/components/Backdrop";

// Same background for every admin page (participants, new championship, ...)
export default function AdminLayout({ children }) {
  return (
    <>
      <Backdrop image="/images/fin_gt_events_background_races.webp" />
      {children}
    </>
  );
}
