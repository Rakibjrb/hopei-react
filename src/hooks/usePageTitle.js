import { useEffect } from "react";
import { SITE } from "../lib/constants";

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} — ${SITE.name}`
      : `${SITE.name} — ${SITE.tagline}`;
  }, [title]);
}
