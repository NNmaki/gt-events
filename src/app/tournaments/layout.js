import Backdrop from "@/components/Backdrop";

// Background for the tournament list and every tournament page
export default function TournamentsLayout({ children }) {
  return (
    <>
      <Backdrop image="/images/fin_gt_events_background_weekly_tournaments.webp" />
      {children}
    </>
  );
}
