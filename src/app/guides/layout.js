import Backdrop from "@/components/Backdrop";

// Background for the guides page and any future guide pages
export default function GuidesLayout({ children }) {
  return (
    <>
      <Backdrop image="/images/fin_gt_events_background_guides.webp" />
      {children}
    </>
  );
}
