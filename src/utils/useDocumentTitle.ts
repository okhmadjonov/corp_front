import { useEffect } from "react";

const SITE = "sololearn.uz";

/** Brauzer tabidagi nom: "Kiyimlar — sololearn.uz" */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : `${SITE} — kiyimlar va andozalar`;
  }, [title]);
}
