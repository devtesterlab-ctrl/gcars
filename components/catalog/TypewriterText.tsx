"use client";

import { useEffect, useState } from "react";

interface TypewriterTextProps {
  prefix: string;
  highlight?: string;
  speedMs?: number;
}

export function TypewriterText({ prefix, highlight = "", speedMs = 34 }: TypewriterTextProps) {
  const fullText = prefix + highlight;
  const [count, setCount] = useState(fullText.length);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setCount(fullText.length);
      setTyping(false);
      return;
    }

    setCount(0);
    setTyping(true);
    let current = 0;

    const timer = window.setInterval(() => {
      current += 1;
      setCount(current);
      if (current >= fullText.length) {
        window.clearInterval(timer);
        setTyping(false);
      }
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [fullText, speedMs]);

  const visiblePrefix = prefix.slice(0, Math.min(count, prefix.length));
  const visibleHighlight =
    count > prefix.length ? highlight.slice(0, count - prefix.length) : "";

  return (
    <span>
      {visiblePrefix}
      {visibleHighlight ? <span>{visibleHighlight}</span> : null}
      <span
        aria-hidden="true"
        className={`ml-0.5 inline-block h-[0.88em] w-[2.5px] translate-y-[0.06em] rounded-full bg-white border border-neutral-400 ${ typing ? "animate-pulse" : "opacity-0 transition-opacity duration-500" }`}
      />
    </span>
  );
}
