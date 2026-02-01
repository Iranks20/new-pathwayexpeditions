import React, { useEffect, useRef, useState } from "react";
import { cloudinaryOptimize, cloudinaryPlaceholder } from "@/lib/utils";

type Props = {
  src?: string;
  alt?: string; // unused for backgrounds but kept for parity
  className?: string;
  fadeMs?: number;
  widthHint?: number;
  objectPositionY?: number;
  onClick?: (e: React.MouseEvent) => void;
};

export default function BackgroundCrossfadeImage({
  src,
  className = "",
  fadeMs = 400,
  widthHint,
  objectPositionY,
  onClick,
}: Props) {
  const optimizedSrc = src ? (widthHint ? cloudinaryOptimize(src, widthHint) : src) : undefined;
  const placeholder = src ? cloudinaryPlaceholder(src) : undefined;

  const [current, setCurrent] = useState<string | undefined>(optimizedSrc || placeholder);
  const [prev, setPrev] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(true);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!optimizedSrc) return;
    if (optimizedSrc === current) return;

    const img = new Image();
    img.src = optimizedSrc;
    img.onload = async () => {
      try {
        if ((img as any).decode) await (img as any).decode();
      } catch (e) {
        // ignore
      }

      setPrev(current ?? null);
      setCurrent(optimizedSrc);

      // ensure CSS transition runs
      setShowNew(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setShowNew(true)));

      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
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

  const backgroundPosition = objectPositionY !== undefined ? `center ${objectPositionY}%` : "center";

  return (
    <div
      className={`relative ${className}`}
      style={{ overflow: "hidden", backgroundColor: "#000" }}
      onClick={onClick}
      aria-hidden
    >
      {/* previous layer */}
      {prev && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${prev})`,
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
            backgroundPosition,
            transition: `opacity ${fadeMs}ms ease`,
            opacity: showNew ? 0 : 1,
          }}
        />
      )}

      {/* current layer */}
      {current && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${current})`,
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
            backgroundPosition,
            transition: `opacity ${fadeMs}ms ease`,
            opacity: showNew ? 1 : 0,
          }}
        />
      )}
    </div>
  );
}
