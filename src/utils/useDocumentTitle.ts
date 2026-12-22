import { useEffect } from "react";

const SITE = "D&S";

/** Brauzer tabidagi nom: "Katalog — D&S" */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : `${SITE} — kiyim lekalolari`;
  }, [title]);
}
