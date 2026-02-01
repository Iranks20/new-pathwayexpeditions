import React, { useEffect, useRef } from "react";
import CanvasImage from "./CanvasImage";

interface Props {
  images: string[];
  index: number;
  onIndexChange: (idx: number) => void;
  widthHint?: number;
  objectPositionY?: number;
  className?: string;
  onImageClick?: (e: React.MouseEvent) => void;
}

export default function TourCarousel({ images, index, onIndexChange, widthHint, objectPositionY, className = "", onImageClick }: Props) {
  const touchStartX = useRef<number | null>(null);

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onIndexChange((index === 0) ? images.length - 1 : index - 1);
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onIndexChange((index === images.length - 1) ? 0 : index + 1);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0].clientX;
    const delta = endX - touchStartX.current;
    const threshold = 50;
    if (delta > threshold) handlePrev();
    else if (delta < -threshold) handleNext();
    touchStartX.current = null;
  };

  return (
    <div className={`relative h-full ${className}`} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <CanvasImage
        src={images[index]}
        widthHint={widthHint}
        objectPositionY={objectPositionY}
        className="w-full h-full"
        onClick={onImageClick}
      />

      {/* Navigation arrows */}
      {images.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute -left-4 top-1/2 -translate-y-1/2 bg-black/30 p-2 rounded-full text-white hover:bg-black/50 z-30"
            aria-label="Previous image"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <button
            onClick={handleNext}
            className="absolute -right-4 top-1/2 -translate-y-1/2 bg-black/30 p-2 rounded-full text-white hover:bg-black/50 z-30"
            aria-label="Next image"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>

          {/* Image counter */}
          <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm z-20">
            {index + 1}/{images.length}
          </div>
        </>
      )}

      {/* Dots */}
      {images.length > 1 && (
        <div className="flex items-center justify-center gap-2 mt-2 absolute left-1/2 -translate-x-1/2 bottom-2 z-30">
          {images.map((_, idx) => (
            <button
              key={idx}
              onClick={(e) => { e.stopPropagation(); onIndexChange(idx); }}
              aria-label={`Show image ${idx + 1}`}
              className={`w-2 h-2 rounded-full transition-all ${index === idx ? "bg-primary" : "bg-muted-foreground/40"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
