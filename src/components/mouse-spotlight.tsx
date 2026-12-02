
"use client";

import { useState, type MouseEvent, type ReactNode } from "react";

export default function MouseSpotlight({
  children,
}: {
  children: ReactNode;
}) {
  const [position, setPosition] = useState({ x: -1000, y: -1000 });

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    if (window.matchMedia("(hover: none)").matches) return;

    setPosition({
      x: e.clientX,
      y: e.clientY,
    });
  }

  return (
    <div onMouseMove={handleMouseMove} className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 hidden md:block"
        style={{
          background: `radial-gradient(
            320px circle at ${position.x}px ${position.y}px,
            var(--spotlight-green),
            var(--spotlight-blue) 42%,
            transparent 76%
          )`,
        }}
      />
      {children}
    </div>
  );
}
