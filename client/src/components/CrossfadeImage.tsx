import React, { useEffect, useRef, useState } from "react";
import { cloudinaryOptimize } from "@/lib/utils";

type Props = {
  src?: string;
  alt?: string;
  className?: string;
  fadeMs?: number;
  widthHint?: number;
  objectPosition?: "top" | "center" | "bottom";
  objectPositionY?: number;
  onClick?: (e: React.MouseEvent) => void;
};

export default function CrossfadeImage({
  src,
  alt = "",
  className = "",
  fadeMs = 400,
  widthHint,
  objectPosition = "center",
  objectPositionY,
  onClick,
}: Props) {
  const optimizedSrc = src ? (widthHint ? cloudinaryOptimize(src, widthHint) : src) : undefined;

  const [current, setCurrent] = useState<string | undefined>(optimizedSrc);
  const [prev, setPrev] = useState<string | null>(null);
  // showNew controls the opacity: when true, current is visible (opacity 1), prev hidden (0)
  // When false, prev is visible and current is hidden (used during the crossfade setup)
  const [showNew, setShowNew] = useState(true);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!optimizedSrc) return;
    if (optimizedSrc === current) return;

    const img = new Image();
    img.src = optimizedSrc;
    img.onload = async () => {
      // Ensure the image is fully decoded (avoids brief blank/white frames on some browsers)
      try {
        if ((img as any).decode) {
          await (img as any).decode();
        }
      } catch (e) {
        // decoding not supported or failed - proceed anyway
      }

      // Prepare for crossfade: keep prev = current (old image), set current to new image but keep it hidden
      setPrev(current ?? null);
      setCurrent(optimizedSrc);

      // Hide the new image immediately, then in next frame show it so transitions run
      setShowNew(false);
      // next frame
      requestAnimationFrame(() => requestAnimationFrame(() => setShowNew(true)));

      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }

      // remove the previous image after the fade completes
      timeoutRef.current = window.setTimeout(() => {
        setPrev(null);
        timeoutRef.current = null;
      }, fadeMs);
    };

    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [optimizedSrc, current, fadeMs]);

  // objectPosition style
  const posStyle = objectPositionY !== undefined ? { objectPosition: `center ${objectPositionY}%` } : undefined;

  return (
    <div className={`relative ${className}`} style={{ overflow: "hidden", backgroundColor: "#000" }} onClick={onClick}>
      {prev && (
        <img
          src={prev}
          alt={alt}
          aria-hidden
          decoding="async"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            ...posStyle,
            transition: `opacity ${fadeMs}ms ease`,
            opacity: showNew ? 0 : 1,
          }}
        />
      )}

      {current && (
        <img
          key={current}
          src={current}
          alt={alt}
          decoding="async"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            ...posStyle,
            transition: `opacity ${fadeMs}ms ease`,
            opacity: showNew ? 1 : 0,
          }}
        />
      )}
    </div>
  );
}
