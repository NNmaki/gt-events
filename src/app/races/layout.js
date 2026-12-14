import Backdrop from "@/components/Backdrop";

// Background for the race list and every race page
export default function RacesLayout({ children }) {
  return (
    <>
      <Backdrop image="/images/fin_gt_events_background_races.webp" />
      {children}
    </>
  );
}
