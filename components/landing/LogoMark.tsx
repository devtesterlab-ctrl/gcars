"use client";

import { useState } from "react";

export function LogoMark({ className = "h-20 sm:h-24 w-auto" }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/logo-gzcars.png"
        alt="GZCars"
        className={`${className} max-w-[360px] object-contain`}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span className="font-display text-xl tracking-tight text-white">
      GZ<span className="text-[#A6A6A6]">Cars</span>
    </span>
  );
}
