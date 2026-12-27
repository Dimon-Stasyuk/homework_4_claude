/** Drawn stand-in for a cover image, so that the styleguide needs no game data. */
export function SampleCover() {
  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label="Sample cover: a lighthouse at dusk"
      className="block aspect-video w-full rounded-lg"
    >
      <defs>
        <linearGradient id="sample-cover-sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#12323f" />
          <stop offset=".55" stopColor="#2f6a73" />
          <stop offset="1" stopColor="#e3a77c" />
        </linearGradient>
      </defs>
      <path fill="url(#sample-cover-sky)" d="M0 0h640v360H0z" />
      <circle cx="210" cy="232" r="34" fill="#f6d3a8" />
      <path
        fill="#f7e6bd"
        opacity=".26"
        d="M412 88-20 20v76zM424 88l236-38v68z"
      />
      <path fill="#2a5a63" d="M0 238q120-24 230-2t240-4 170 8v120H0z" />
      <path fill="#1b2f33" d="M310 300q40-62 90-68l50-2q70 16 130 70z" />
      <path fill="#efe6d6" d="m396 234 9-130h28l10 130z" />
      <path fill="#b5493a" d="M401 160h36l2 24h-40zM398 206h43l2 22h-47z" />
      <path fill="#fdf0c4" d="M406 78h26v26h-26z" />
      <path fill="#7d2f28" d="m402 78 17-18 17 18z" />
      <path fill="#173f49" d="M0 300q160-24 330-2t310-6v68H0z" />
    </svg>
  );
}
