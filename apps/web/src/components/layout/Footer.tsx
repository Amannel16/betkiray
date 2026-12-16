import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, ShieldCheck, Send, ExternalLink, Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BrandLogo } from "@/components/common/BrandLogo";

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800 mt-auto">
      <div className="container py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-2">
            <Link to="/" className="inline-block">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#E05638] via-[#FF5A5F] to-[#FF7A59] flex items-center justify-center text-white shadow-md">
                  <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6 text-white">
                    <path
                      d="M16 4.5L4 14.5V26.5C4 27.0523 4.44772 27.5 5 27.5H11.5V19.5C11.5 18.9477 11.9477 18.5 12.5 18.5H19.5C20.0523 18.5 20.5 18.9477 20.5 19.5V27.5H27C27.5523 27.5 28 27.0523 28 26.5V14.5L16 4.5Z"
                      fill="currentColor"
                    />
                    <circle cx="16" cy="14" r="2" fill="#E05638" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="font-display text-2xl font-black text-white tracking-tight">
                    Bet<span className="text-primary font-black">kiray</span>
                  </span>
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest">
                    ቤትኪራይ • ETHIOPIA
                  </span>
                </div>
              </div>
            </Link>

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
        <div className="border-t border-neutral-800/80 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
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
  );
};

export default Footer;
