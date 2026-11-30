import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function getReducedMotionPreference(
  matchMedia: Pick<Window, "matchMedia"> = window,
): boolean {
  return matchMedia.matchMedia(QUERY).matches;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => getReducedMotionPreference());

  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}
