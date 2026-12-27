"use client";

import { CircleAlertIcon, RotateCwIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/** The message for every failed RAWG request. "Try again" loads the page data again. */
export function RequestFailed() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Alert variant="destructive" className="max-w-xl p-5">
      <CircleAlertIcon />
      <AlertTitle>We couldn&apos;t load the games</AlertTitle>
      <AlertDescription>
        The game database didn&apos;t respond. Try again in a moment.
      </AlertDescription>
      <Button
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
        Try again
      </Button>
    </Alert>
  );
}
