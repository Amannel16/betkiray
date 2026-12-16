import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BrandLogo } from "@/components/common/BrandLogo";
import { DiscoverySupplement } from "@/DiscoverySupplement";

const Footer = () => {
  const { t } = useTranslation();

  return (
    <>
    <DiscoverySupplement />
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800 mt-auto">
      <div className="container py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-2">
            <Link to="/" className="inline-block" aria-label="Betkiray home"><BrandLogo /></Link>

            <p className="text-neutral-400 text-sm max-w-sm leading-relaxed">
              {t("footer.tagline")}
            </p>


          </div>

          {/* Tenants Links */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm uppercase tracking-wider">For Renters</h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li>
                <Link to="/rooms" className="hover:text-white transition-colors">
                  Browse Verified Rooms
                </Link>
              </li>
              <li>
                <Link to="/roommates" className="hover:text-white transition-colors">
                  Find a Roommate
                </Link>
              </li>
              <li>
                <Link to="/roommates" className="hover:text-white transition-colors">
                  Rent-Sharing Calculator
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-white transition-colors">
                  Saved Favorites
                </Link>
              </li>
            </ul>
          </div>

          {/* Landlords Links */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm uppercase tracking-wider">For Landlords</h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li>
                <Link to="/auth?mode=register&role=owner" className="hover:text-white transition-colors">
                  Post a Property
                </Link>
              </li>
              <li>
                <Link to="/owner" className="hover:text-white transition-colors">
                  Landlord Dashboard
                </Link>
              </li>
              <li>
                <Link to="/rooms" className="hover:text-white transition-colors">
                  Listing Boost & Top Ranking
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-white transition-colors">
                  Landlord Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm uppercase tracking-wider">Contact & Support</h4>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li><a href="/contact">Contact and help</a></li>
              <li><a href="/about">About Betkiray</a></li>
              <li><a href="/guides">Rental guides</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-neutral-800/80 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>
            &copy; {new Date().getFullYear()} Betkiray (ቤትኪራይ). All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="/guides/safety">Rental safety</a>
            <span className="flex items-center gap-1 text-neutral-400">
              Made with AA for Ethiopia
            </span>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
};

export default Footer;
