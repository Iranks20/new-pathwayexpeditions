import React, { useEffect, useRef, useState } from "react";
import { cloudinaryOptimize } from "@/lib/utils";

type Props = {
  src: string;
  alt?: string;
  className?: string;
  widthHint?: number;
  style?: React.CSSProperties;
};

export default function LazyImage({ src, alt = "", className = "", widthHint, style }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // If IntersectionObserver unsupported, load immediately
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            obs.disconnect();
            return;
          }
        }
      },
      { rootMargin: "200px" }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const optimized = visible ? cloudinaryOptimize(src, widthHint || 800) : undefined;

  return (
    <div ref={containerRef} className={className} style={{ position: "relative", overflow: "hidden", ...style }}>
      {visible ? (
        <img src={optimized} alt={alt} className="w-full h-full object-cover" loading="lazy" />
      ) : (
        <div aria-hidden className="w-full h-full bg-gray-100" />
      )}
    </div>
  );
}
