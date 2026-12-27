"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Next.js leaves the focus alone on navigation. When the focused link goes away
 * with the old page, the next Tab would skip the new page. This moves the focus
 * to the element with `targetId`, which needs `tabIndex={-1}`.
 */
export function NavigationFocus({ targetId }: { targetId: string }) {
  const address = `${usePathname()}?${useSearchParams()}`;
  const shownAddress = useRef(address);

  useEffect(() => {
    if (address === shownAddress.current) {
      return;
    }
    shownAddress.current = address;

    // Next.js can keep the old page in the document and only hide it.
    const focused = document.activeElement;
    if (
      focused &&
      focused !== document.body &&
      focused.checkVisibility({ visibilityProperty: true })
    ) {
      return;
    }
    // The router has already set the scroll position.
    document.getElementById(targetId)?.focus({ preventScroll: true });
  }, [address, targetId]);

  return null;
}
