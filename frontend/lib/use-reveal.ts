"use client";
import { useEffect, useRef } from "react";

// Visible items start with the server-rendered CSS. Only defer offscreen items,
// so hydration never hides a card that was already on screen.
export function useReveal<T extends HTMLElement>(
  selector: string,
  group?: string,
) {
  const root = useRef<T>(null);
  useEffect(() => {
    if (!root.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.toggleAttribute("data-offscreen", !isIntersecting);
        if (isIntersecting) observer.unobserve(target);
      }
    });
    root.current
      .querySelectorAll(selector)
      .forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [selector, group]);
  return root;
}
