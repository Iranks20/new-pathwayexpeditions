import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Users, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import ImageLightbox from "@/components/ImageLightbox";
import BookingDialog from "./BookingDialog";
import CanvasImage from "./CanvasImage";

interface TourCardProps {
  title: string;
  location: string;
  duration: string;
  price: number;
  image: string;
  images?: string[];
  description: string;
  groupSize: string;
}

export default function TourCard({ 
  title, 
  location, 
  duration, 
  price, 
  image, 
  images,
  description,
  groupSize 
}: TourCardProps) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Use provided images array or fall back to single image; filter falsy entries
  const imageArray = (images && images.length > 0 ? images : [image]).filter(Boolean);
  const primaryImage = imageArray[0];

  const openLightbox = (index = 0) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleLightboxIndexChange = (idx: number) => setLightboxIndex(idx);

  return (
    <>
      <Card className="overflow-hidden hover-elevate transition-all duration-300 cursor-pointer group h-full flex flex-col" data-testid={`card-tour-${title.toLowerCase().replace(/\s+/g, "-")}`}>
        <div className="relative h-56 overflow-hidden">
          <CanvasImage
            src={primaryImage}
            widthHint={1200}
            objectPositionY={undefined}
            className="w-full h-full"
            onClick={() => openLightbox(0)}
          />

          {/* Fullscreen */}
          <div className="absolute top-4 left-4 flex items-center gap-2 z-40">
            <button
              onClick={() => openLightbox(0)}
              aria-label="Open image"
              className="bg-black/40 text-white p-2 rounded-full hover:bg-black/60 transition-opacity"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>

          <div className="absolute top-4 right-4">
            <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm shadow-md">
              {duration}
            </Badge>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        <CardContent className="p-6 flex-1 flex flex-col">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-xl font-semibold line-clamp-1">{title}</h3>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
            <MapPin className="h-4 w-4" />
            <span>{location}</span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{description}</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{duration}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{groupSize}</span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="px-6 pb-6 pt-0 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="text-sm text-muted-foreground">From</div>
            <div className="text-2xl font-bold text-primary">${price.toLocaleString()}</div>
          </div>
          <Button 
            variant="default" 
            onClick={() => setBookingOpen(true)}
            className="shadow-md"
            data-testid={`button-book-${title.toLowerCase().replace(/\s+/g, "-")}`}
          >
            Book Now
          </Button>
        </CardFooter>
      </Card>

      <BookingDialog
        open={bookingOpen}
        onOpenChange={setBookingOpen}
        type="tour"
        itemName={title}
        itemPrice={price}
        itemImage={image}
      />
      <ImageLightbox
        images={imageArray}
        open={lightboxOpen}
        initialIndex={lightboxIndex}
        onOpenChange={setLightboxOpen}
        onIndexChange={handleLightboxIndexChange}
      />
    </>
  );
}
