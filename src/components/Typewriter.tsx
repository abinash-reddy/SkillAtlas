"use client";

import { useEffect, useState } from "react";

interface TypewriterProps {
  text: string;
  speedMs?: number;
  className?: string;
}

export function Typewriter({
  text,
  speedMs = 42,
  className = "",
}: TypewriterProps) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setDisplayed(text);
      setDone(true);
      return;
    }

    let idx = 0;
    const timer = setInterval(() => {
      idx += 1;
      setDisplayed(text.slice(0, idx));
      if (idx >= text.length) {
        clearInterval(timer);
        setDone(true);
      }
    }, speedMs);

    return () => clearInterval(timer);
  }, [text, speedMs]);

  return (
    <span className={className}>
      {displayed}
      <span
        aria-hidden="true"
        className={`inline-block w-[2px] h-[1em] ml-1 align-middle bg-[#0D9488] ${
          done ? "animate-pulse" : ""
        }`}
      />
    </span>
  );
}
