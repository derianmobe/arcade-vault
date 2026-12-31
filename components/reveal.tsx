"use client";

import { useEffect, useRef, type ReactNode } from "react";

// A block that fades in the first time it scrolls into view.
export function Reveal({
  as: Tag = "section",
  className,
  children,
  "aria-hidden": ariaHidden,
}: {
  as?: "section" | "div";
  className: string;
  children: ReactNode;
  "aria-hidden"?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add("in");
        observer.disconnect();
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`${className} reveal`} aria-hidden={ariaHidden}>
      {children}
    </Tag>
  );
}
