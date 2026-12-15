import { useEffect } from "react";

const BASE_TITLE = "SIJA Nine — Student Portfolio Platform";

export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · SIJA Nine` : BASE_TITLE;
    return () => {
      document.title = BASE_TITLE;
    };
  }, [title]);
}
