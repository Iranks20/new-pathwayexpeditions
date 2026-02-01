import React, { useCallback, useEffect, useRef } from "react";
import { cloudinaryOptimize, cloudinaryPlaceholder } from "@/lib/utils";

type Props = {
  src?: string;
  className?: string;
  widthHint?: number;
  objectPositionY?: number; // percentage 0-100
  backgroundColor?: string;
  onClick?: (e: React.MouseEvent) => void;
};

export default function CanvasImage({ src, className = "", widthHint, objectPositionY, backgroundColor = "#000", onClick }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const optimizedSrc = src ? (widthHint ? cloudinaryOptimize(src, widthHint) : src) : undefined;

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.floor(rect.width * dpr));
    const height = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
  }, []);

  // Draw helper: cover mode with vertical focus
  const drawImageToCanvas = useCallback((img: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // clear and fill background
    ctx.save();
    ctx.fillStyle = backgroundColor;
    const rect = canvas.getBoundingClientRect();
    ctx.fillRect(0, 0, rect.width, rect.height);

    // compute cover sizing using CSS-like logic
    const canvasW = rect.width;
    const canvasH = rect.height;
    const imgW = img.naturalWidth;
    const imgH = img.naturalHeight;

    const scale = Math.max(canvasW / imgW, canvasH / imgH);
    const scaledW = imgW * scale;
    const scaledH = imgH * scale;

    const dx = (canvasW - scaledW) / 2;

    // vertical focal position: objectPositionY is percentage of vertical focal point on image
    const focalPercent = objectPositionY !== undefined ? (objectPositionY / 100) : 0.5;
    // compute dy so that focal point in image maps to center of canvas
    const focalYOnImage = imgH * focalPercent;
    const focalYOnCanvas = scaledH * (focalYOnImage / imgH) + dx * 0; // not using dx

    // center canvas center vertically: centerCanvasY = canvasH/2
    let dy = canvasH / 2 - (focalYOnImage * scale);

    // clamp so we don't leave empty bars
    if (dy > 0) dy = 0;
    if (dy + scaledH < canvasH) dy = canvasH - scaledH;

    // Because we used getBoundingClientRect which returns CSS pixels, but ctx transform hasn't been set to DPR, we need to draw using CSS pixels coordinates (since we set transform earlier)
    ctx.drawImage(img, dx, dy, scaledW, scaledH);
    ctx.restore();
  }, [backgroundColor, objectPositionY]);

  useEffect(() => {
    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    if (canvasRef.current && canvasRef.current.parentElement) ro.observe(canvasRef.current.parentElement);
    window.addEventListener("resize", resizeCanvas);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", resizeCanvas);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [resizeCanvas]);

  useEffect(() => {
    if (!optimizedSrc) {
      // clear canvas
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, rect.width, rect.height);
      return;
    }

    // Draw placeholder immediately (fast LQIP) to avoid blank frames
    const placeholderUrl = cloudinaryPlaceholder(src || "");
    const placeholderImg = new Image();
    placeholderImg.crossOrigin = "anonymous";
    placeholderImg.src = placeholderUrl;
    placeholderImg.onload = () => {
      // draw placeholder (no decode wait)
      if (placeholderImg) {
        drawImageToCanvas(placeholderImg);
      }
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = optimizedSrc;

    let cancelled = false;

    img.onload = async () => {
      if (cancelled) return;
      try {
        if ((img as any).decode) await (img as any).decode();
      } catch (e) {
        // ignore
      }
      imgRef.current = img;

      // schedule draw on next RAF to reduce paint artifacts
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        drawImageToCanvas(img);
      });
    };

    img.onerror = () => {
      // on error, fill background
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, rect.width, rect.height);
    };

    return () => {
      cancelled = true;
    };
  }, [optimizedSrc, drawImageToCanvas, backgroundColor, src]);

  return (
    <div className={className} style={{ width: "100%", height: "100%", backgroundColor }} onClick={onClick}>
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}
