import Backdrop from "@/components/Backdrop";

// Background for the championship list and every championship page
export default function ChampionshipsLayout({ children }) {
  return (
    <>
      <Backdrop image="/images/fin_gt_events_background_championship.webp" />
      {children}
    </>
  );
}
