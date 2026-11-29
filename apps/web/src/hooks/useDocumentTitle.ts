import { useEffect } from "react";

const SITE_NAME = "Catalogue";

/** Names the browser tab after the current page, e.g. "Gold Dragon Ring – Catalogue". */
export function useDocumentTitle(pageTitle?: string) {
  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} – ${SITE_NAME}` : SITE_NAME;
  }, [pageTitle]);
}
