"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Next.js leaves the focus alone on navigation. When the focused link goes away
 * with the old page, the next Tab would skip the new page. So when no visible
 * control has the focus, this moves it to the element with `targetId`.
 */
export function NavigationFocus({ targetId }: { targetId: string }) {
  const address = `${usePathname()}?${useSearchParams()}`;
  const shownAddress = useRef(address);

  useEffect(() => {
    if (address === shownAddress.current) {
      return;
    }
    shownAddress.current = address;

    // Next.js can keep the old page in the document and only hide it. A hidden
    // element has no boxes.
    const focused = document.activeElement;
    if (
      focused &&
      focused !== document.body &&
      focused.getClientRects().length > 0
    ) {
      return;
    }
    const target = document.getElementById(targetId);
    if (target) {
      focusOnce(target);
    }
  }, [address, targetId]);

  return null;
}

/**
 * Focuses an element that is not a control. With a permanent `tabindex`, a click
 * on plain text inside it would focus it too, and the next Tab would start from
 * its top.
 */
function focusOnce(element: HTMLElement) {
  const release = () => {
    element.removeAttribute("tabindex");
    element.removeEventListener("blur", release);
    element.removeEventListener("pointerdown", release);
  };
  element.addEventListener("blur", release);
  element.addEventListener("pointerdown", release);
  element.tabIndex = -1;
  // The router has already set the scroll position.
  element.focus({ preventScroll: true });
}
