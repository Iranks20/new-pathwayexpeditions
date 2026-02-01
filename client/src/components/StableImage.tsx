import React, { useEffect, useRef } from "react";
import { cloudinaryOptimize } from "@/lib/utils";

type Props = {
  src?: string;
  alt?: string;
  className?: string;
  widthHint?: number;
  objectPositionY?: number;
  onClick?: (e: React.MouseEvent) => void;
};

export default function StableImage({ src, alt = "", className = "", widthHint, objectPositionY, onClick }: Props) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const requestRef = useRef(0);

  const optimizedSrc = src ? (widthHint ? cloudinaryOptimize(src, widthHint) : src) : undefined;

  // Set initial src once on mount (if provided)
  useEffect(() => {
    if (!imgRef.current) return;
    if (!optimizedSrc) return;
    imgRef.current.src = optimizedSrc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!optimizedSrc) return;
    // If the img already has the same src, nothing to do
    if (imgRef.current && imgRef.current.src && imgRef.current.src.includes(optimizedSrc)) return;

    const thisReq = ++requestRef.current;

    const pre = new Image();
    pre.src = optimizedSrc;

    const onLoaded = async () => {
      // ensure fully decoded when possible
      try {
        if ((pre as any).decode) await (pre as any).decode();
      } catch (e) {
        // ignore decoding errors
      }

      // If another request started after this one, bail out
      if (thisReq !== requestRef.current) return;

      // finally update the actual <img> DOM element's src (no remount)
      if (imgRef.current) {
        imgRef.current.src = optimizedSrc;
      }
    };

    pre.onload = onLoaded;

    return () => {
      // cancel preload by bumping request id
      requestRef.current++;
      pre.onload = null;
    };
  }, [optimizedSrc]);

  const posStyle = objectPositionY !== undefined ? { objectPosition: `center ${objectPositionY}%` } : { objectPosition: "center" };

  return (
    <div className={`relative ${className}`} style={{ overflow: "hidden", backgroundColor: "#000" }} onClick={onClick}>
      <img
        ref={imgRef}
        alt={alt}
        // do NOT pass src prop here — we control it via the ref to avoid React overwriting it
        decoding="async"
        style={{ width: "100%", height: "100%", objectFit: "cover", ...posStyle }}
      />
    </div>
  );
}
