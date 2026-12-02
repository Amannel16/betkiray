import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className,
  size = "md",
  showTagline = false,
}) => {
  const iconSizes = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <div className={cn("flex items-center gap-2.5 group select-none", className)}>
      {/* Sleek architectural house + keyhole gradient icon */}
      <div
        className={cn(
          iconSizes[size],
          "relative rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 group-hover:scale-105 overflow-hidden",
          "bg-gradient-to-tr from-[#E05638] via-[#FF5A5F] to-[#FF7A59]"
        )}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-3/5 h-3/5 text-white drop-shadow-xs"
        >
          {/* Modern minimal roof & walls */}
          <path
            d="M16 4.5L4 14.5V26.5C4 27.0523 4.44772 27.5 5 27.5H11.5V19.5C11.5 18.9477 11.9477 18.5 12.5 18.5H19.5C20.0523 18.5 20.5 18.9477 20.5 19.5V27.5H27C27.5523 27.5 28 27.0523 28 26.5V14.5L16 4.5Z"
            fill="currentColor"
            fillOpacity="0.95"
          />
          {/* Keyhole / doorway accent */}
          <circle cx="16" cy="14" r="2" fill="#E05638" />
          <path d="M15 15.5H17V19.5H15V15.5Z" fill="#E05638" />
          {/* Subtle shine dot */}
          <circle cx="21" cy="9" r="1.2" fill="#FFFFFF" fillOpacity="0.8" />
        </svg>
      </div>

      <div className="flex flex-col leading-tight">
        <div className="flex items-baseline gap-1.5">
          <span
            className={cn(
              textSizes[size],
              "font-display font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary"
            )}
          >
            Bet<span className="text-primary font-black">kiray</span>
          </span>
          <span className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase opacity-80 hidden sm:inline">
            ቤትኪራይ
          </span>
        </div>
        {showTagline && (
          <span className="text-[11px] text-muted-foreground font-medium">
            Ethiopia Room Rental & Roommates
          </span>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;
