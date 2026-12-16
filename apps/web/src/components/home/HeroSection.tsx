import SearchBar from "@/components/rooms/SearchBar";
import heroImage from "@/assets/hero-image.jpg";
import { ShieldCheck, Video, CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";

const HeroSection = () => {
  const { t } = useTranslation();

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden py-16 md:py-24">
      {/* Background Image with modern cinematic dark gradient overlay */}
      <div className="absolute inset-0 z-0">
        <picture><source type="image/webp" srcSet="/hero-720.webp 720w, /hero-1280.webp 1280w, /hero-1920.webp 1920w" sizes="100vw"/><img
          src={heroImage} width={1920} height={929} {...{fetchpriority:"high"}}
          alt="Modern Ethiopian apartment interior"
          className="w-full h-full object-cover scale-105 transition-transform duration-1000 ease-out"
        /></picture>
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/80 md:to-background/15 rtl:bg-gradient-to-l" />
      </div>

      {/* Hero Content Container */}
      <div className="container relative z-10">
        <div className="max-w-3xl space-y-6 animate-slide-up">
          {/* Heading */}
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-primary leading-[1.1] tracking-tight">
            {t("how.step1Title")} &amp;{" "}
            <span className="underline decoration-brand-orange decoration-4 underline-offset-8">
              {t("nav.roommates")}
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg md:text-xl text-foreground max-w-2xl font-normal leading-relaxed">
            {t("how.step1Desc")}
          </p>

          {/* Floating Airbnb-Style Search Bar */}
          <div className="pt-2">
            <SearchBar variant="hero" />
          </div>

          {/* Trust Value Badges (Airbnb / Zillow standard) */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-4 text-xs sm:text-sm text-foreground">
            <div className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-success" />
              <span>{t("how.step2Title")}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span>{t("nav.browse")}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <Video className="w-4 h-4 text-primary" />
              <span>Video Tours & In-App Chat</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
