"use client";

import { useState } from "react";

export function HeroVideo() {
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;

  return (
    <>
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/hero-poster.webp"
        aria-hidden="true"
        onError={() => setHidden(true)}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
      >
        <source src="/hero-gzcars.mp4" type="video/mp4" />
      </video>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#050505]/65" />
    </>
  );
}
