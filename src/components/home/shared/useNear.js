import { useEffect, useState } from "react";

/**
 * Becomes true once the element is within about a screen of the viewport,
 * and stays true.
 *
 * Used to fetch pictures that are waiting off to the side or below the
 * screen. The browser will not load those by itself until they are actually
 * shown, which is too late for a slide that is about to move in.
 */
export default function useNear(ref, margin = "100% 0px") {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: margin }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, margin]);

  return near;
}
