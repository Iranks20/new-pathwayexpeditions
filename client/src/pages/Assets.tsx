import React, { useMemo, useState } from "react";
import ImageLightbox from "@/components/ImageLightbox";
import LazyImage from "@/components/LazyImage";
import { cloudinaryOptimize } from "@/lib/utils";
import { cloudSequences } from "@/components/ActivitiesSection";
import { allTours } from "@/components/ToursSection";

export default function AssetsPage() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  // Gather local generated images
  const localImages = useMemo(() => {
    try {
      const modules = (import.meta as any).globEager(`@assets/generated_images/**/*.{jpg,jpeg,png,webp}`) as Record<string, any>;
      const imgs = Object.values(modules).map((m) => m?.default).filter(Boolean) as string[];
      return imgs;
    } catch (e) {
      return [] as string[];
    }
  }, []);

  const cloudImages = useMemo(() => {
    const arr: string[] = [];
    Object.values(cloudSequences).forEach((list) => {
      if (Array.isArray(list)) arr.push(...list.filter(Boolean));
    });
    return arr;
  }, []);

  const tourImages = useMemo(() => {
    const arr: string[] = [];
    (allTours || []).forEach((t: any) => {
      if (t.image) arr.push(t.image);
      if (Array.isArray(t.images)) arr.push(...t.images);
    });
    return arr;
  }, []);

  const allImages = useMemo(() => {
    const set = new Set<string>();
    [...localImages, ...cloudImages, ...tourImages].forEach((u) => {
      if (!u) return;
      // exclude videos
      if (u.endsWith('.mp4') || u.endsWith('.webm')) return;
      set.add(u);
    });
    return Array.from(set);
  }, [localImages, cloudImages, tourImages]);

  const handleOpen = (i: number) => {
    setIndex(i);
    setOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-4">Assets Library</h1>
      <p className="text-muted-foreground mb-6">All images used on the site (excluding mp4/webm videos).</p>

      {!allImages.length && (
        <div className="text-sm text-muted-foreground">No assets found.</div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {allImages.map((src, i) => (
          <button key={src} onClick={() => handleOpen(i)} className="overflow-hidden rounded-md shadow-sm bg-gray-100">
            <LazyImage src={src} alt={`asset-${i}`} widthHint={600} className="w-full h-36 object-cover" />
          </button>
        ))}
      </div>

      <ImageLightbox
        images={allImages}
        open={open}
        initialIndex={index}
        onOpenChange={setOpen}
      />
    </div>
  );
}
