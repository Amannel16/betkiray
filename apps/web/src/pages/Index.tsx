import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import HeroSection from "@/components/home/HeroSection";
import RoommatesBanner from "@/components/home/RoommatesBanner";
import FeaturedRooms from "@/components/home/FeaturedRooms";
import HowItWorks from "@/components/home/HowItWorks";
import CTASection from "@/components/home/CTASection";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 pb-20 md:pb-0">
        <HeroSection />
        <RoommatesBanner />
        <FeaturedRooms />
        <HowItWorks />
        <CTASection />
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
};

export default Index;
