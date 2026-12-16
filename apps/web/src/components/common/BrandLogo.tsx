import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

const sizes = { sm: "h-10", md: "h-12", lg: "h-20" };

export function BrandLogo({ className, size = "md", showTagline = false }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex flex-col items-start gap-1", className)}>
      <img src="/BetKiray-Logo.png" alt="Betkiray" width={480} height={320}
        className={cn("w-auto max-w-full rounded-md object-contain", sizes[size])} />
      {showTagline && <span className="text-xs text-muted-foreground">Ethiopia Rental Marketplace</span>}
    </span>
  );
}

export default BrandLogo;
