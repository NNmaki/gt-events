import { getTrackCountry } from "@/lib/tracks";
import Flag from "./Flag";

// Track name with the venue's country flag in front of it
export default function TrackName({ name }) {
  return (
    <>
      <Flag code={getTrackCountry(name)} before />
      {name}
    </>
  );
}
