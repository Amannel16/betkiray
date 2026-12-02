import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/rooms/SearchBar";
import heroImage from "@/assets/hero-image.jpg";
import { ShieldCheck, Video, Users, CheckCircle2, Sparkles, Building } from "lucide-react";
import { useTranslation } from "react-i18next";

const HeroSection = () => {
  const { t } = useTranslation();

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden py-16 md:py-24">
      {/* Background Image with modern cinematic dark gradient overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Modern Ethiopian apartment interior"
          className="w-full h-full object-cover scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/90 via-neutral-950/75 to-neutral-950/50 backdrop-blur-[1px]" />
      </div>

      {/* Decorative ambient gradient glows */}
      <div className="absolute -top-24 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Hero Content Container */}
      <div className="container relative z-10">
        <div className="max-w-3xl space-y-6 animate-slide-up">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs sm:text-sm font-semibold text-white tracking-wide">
              🇪🇹 Ethiopia's #1 Verified Property & Roommate Hub
            </span>
          </div>

          {/* Heading */}
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-[1.1] tracking-tight">
            Rent Verified Rooms &{" "}
            <span className="bg-gradient-to-r from-[#FF7A59] via-[#FF5A5F] to-amber-300 bg-clip-text text-transparent">
              Compatible Roommates
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg md:text-xl text-white/85 max-w-2xl font-normal leading-relaxed">
            Direct connections with verified room owners across Addis Ababa, Hawassa, and Adama.
            Transparent monthly pricing, zero broker fees, and verified roommate compatibility matching.
          </p>

          {/* Floating Airbnb-Style Search Bar */}
          <div className="pt-2">
            <SearchBar variant="hero" />
          </div>

          {/* Trust Value Badges (Airbnb / Zillow standard) */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-4 text-xs sm:text-sm text-white/90">
            <div className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Verified Landlords</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-amber-300" />
              <span>No Broker Fees (ደላላ የለም)</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <Video className="w-4 h-4 text-sky-400" />
              <span>Video Tours & In-App Chat</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
