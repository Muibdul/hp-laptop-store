import { useEffect } from "react";

const SITE = "HP Laptop Store";

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : SITE;
  }, [title]);
}