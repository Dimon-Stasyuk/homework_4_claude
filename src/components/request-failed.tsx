"use client";

import { CircleAlertIcon, RotateCwIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useTransition } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/**
 * The message when a request fails. "Try again" loads the page data again. Pass
 * a title when the default does not fit, as a heading if the page has no other.
 */
export function RequestFailed({
  children = "We couldn't load the games",
}: {
  children?: ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Alert variant="destructive" className="max-w-xl p-5">
      <CircleAlertIcon />
      <AlertTitle>{children}</AlertTitle>
      <AlertDescription>
        The game database didn&apos;t respond. Try again in a moment.
      </AlertDescription>
      {/* Without `aria-live`, the new label would announce the whole alert again. */}
      <Button
        aria-live="off"
        variant="outline"
        size="lg"
        className="col-start-2 mt-3 justify-self-start text-foreground aria-disabled:opacity-50"
        disabled={isPending}
        focusableWhenDisabled
        onClick={() => startTransition(() => router.refresh())}
      >
        <span className={isPending ? "motion-safe:animate-spin" : undefined}>
          <RotateCwIcon aria-hidden />
        </span>
        {isPending ? "Loading…" : "Try again"}
      </Button>
    </Alert>
  );
}
