import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/rooms/SearchBar";
import heroImage from "@/assets/hero-image.jpg";
import { ArrowRight, Shield, Clock, HeartHandshake } from "lucide-react";
import { useTranslation } from "react-i18next";

const HeroSection = () => {
  const { t } = useTranslation();
  return (
    <section className="relative min-h-[85vh] flex items-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Beautiful modern apartment interior"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/30" />
      </div>

      {/* Content */}
      <div className="container relative z-10 py-12 md:py-20">
        <div className="max-w-2xl space-y-6 animate-slide-up">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm font-medium text-primary-foreground">
              {t("hero.badge")}
            </span>
          </div>

          {/* Heading */}
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight">
            {t("hero.titleTop")}
            <span className="block text-primary">{t("hero.titleBottom")}</span>
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-primary-foreground/80 max-w-lg">
            {t("hero.subtitle")}
          </p>

          {/* Search Bar */}
          <div className="pt-4">
            <SearchBar variant="hero" />
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap gap-6 pt-4">
            <div className="flex items-center gap-2 text-primary-foreground/80">
              <Shield className="w-5 h-5 text-primary" />
              <span className="text-sm">{t("hero.verified")}</span>
            </div>
            <div className="flex items-center gap-2 text-primary-foreground/80">
              <Clock className="w-5 h-5 text-primary" />
              <span className="text-sm">{t("hero.quickResponse")}</span>
            </div>
            <div className="flex items-center gap-2 text-primary-foreground/80">
              <HeartHandshake className="w-5 h-5 text-primary" />
              <span className="text-sm">{t("hero.secure")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
