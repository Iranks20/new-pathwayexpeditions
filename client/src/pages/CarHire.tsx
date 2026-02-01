import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VehiclesSection from "@/components/VehiclesSection";
import PageHero from "@/components/PageHero";
import CarHireHighlights from "@/components/CarHireHighlights";
import CarHireSupportSection from "@/components/CarHireSupportSection";
import CarHireFAQSection from "@/components/CarHireFAQSection";
import TrustBadges from "@/components/TrustBadges";
// Using Cloudinary poster as fallback (original local asset missing)
const carHero = "https://res.cloudinary.com/dnjdl9nuo/image/upload/v1766399335/Land_rover_dzstse.jpg";

export default function CarHirePage() {
  return (
    <div className="min-h-screen">
      <Header forceDark />
      <main>
        <div className="pt-16" />
        <PageHero
          title="Car Hire Services"
          subtitle="Reliable, comfortable vehicles for safaris, business, and city trips."
          backgroundImage={carHero}
          backgroundPositionY={76}
          primaryCta={{ label: "View Rates", href: "/car-hire/rates" }}
          secondaryCta={{ label: "View Vehicles", href: "#vehicles" }}
        />

        <TrustBadges />
        <CarHireHighlights />
        <VehiclesSection />
        <CarHireSupportSection />
        <CarHireFAQSection />
      </main>
      <Footer />
    </div>
  );
}


