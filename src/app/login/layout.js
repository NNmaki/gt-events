import Backdrop from "@/components/Backdrop";

// Same background as the races pages
export default function LoginLayout({ children }) {
  return (
    <>
      <Backdrop image="/images/fin_gt_events_background_races.webp" />
      {children}
    </>
  );
}
