"use client";

import { Gamepad2Icon } from "lucide-react";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export type CoverProps = { src: string | null } & Pick<
  ImageProps,
  "sizes" | "loading" | "fetchPriority"
>;

/** A 16:9 cover without alt text: the name of the game always stands next to it. */
export function Cover({ src, ...imageProps }: CoverProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-muted">
      {src && src !== failedSrc ? (
        <Image
          {...imageProps}
          src={src}
          alt=""
          fill
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <Gamepad2Icon
          aria-hidden
          className="size-1/4 max-w-16 text-muted-foreground"
        />
      )}
    </div>
  );
}
