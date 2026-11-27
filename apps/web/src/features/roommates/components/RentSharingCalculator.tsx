import React, { useState } from "react";
import { Calculator, Users, Zap, Shield, Sparkles, Check, Copy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface RentSharingCalculatorProps {
  initialTotalRent?: number;
  initialOccupants?: number;
  initialUtilities?: number;
  initialDeposit?: number;
  utilitiesIncluded?: boolean;
  className?: string;
}

export const RentSharingCalculator: React.FC<RentSharingCalculatorProps> = ({
  initialTotalRent = 12000,
  initialOccupants = 2,
  initialUtilities = 1000,
  initialDeposit = 12000,
  utilitiesIncluded = false,
  className = "",
}) => {
  const { t } = useTranslation();
  const [totalRent, setTotalRent] = useState<number>(initialTotalRent);
  const [roommatesCount, setRoommatesCount] = useState<number>(initialOccupants);
  const [utilities, setUtilities] = useState<number>(utilitiesIncluded ? 0 : initialUtilities);
  const [deposit, setDeposit] = useState<number>(initialDeposit);
  const [splitMethod, setSplitMethod] = useState<"EQUAL" | "MASTER_STANDARD">("EQUAL");
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Equal split
  const equalRentPerPerson = roommatesCount > 0 ? Math.round(totalRent / roommatesCount) : 0;
  const equalUtilityPerPerson =
    utilitiesIncluded || roommatesCount === 0 ? 0 : Math.round(utilities / roommatesCount);
  const equalDepositPerPerson = roommatesCount > 0 ? Math.round(deposit / roommatesCount) : 0;
  const equalMonthlyTotal = equalRentPerPerson + equalUtilityPerPerson;

  // Master bedroom vs Standard bedroom (60/40 or proportional)
  const masterRentShare = Math.round(totalRent * 0.58);
  const standardRentShare =
    roommatesCount > 1 ? Math.round((totalRent - masterRentShare) / (roommatesCount - 1)) : masterRentShare;

  const handleCopyBreakdown = () => {
    const text = `🏠 YegnaBet Rent-Sharing Breakdown:
• Total Monthly Rent: ${totalRent.toLocaleString()} ETB
• Roommates: ${roommatesCount}
• Monthly Share: ~${equalRentPerPerson.toLocaleString()} ETB / person
• Est. Utilities: ~${equalUtilityPerPerson.toLocaleString()} ETB / person
• Total Monthly Due: ~${equalMonthlyTotal.toLocaleString()} ETB / person
• Initial Deposit: ~${equalDepositPerPerson.toLocaleString()} ETB / person`;

    navigator.clipboard.writeText(text);
    setIsCopied(true);
    toast.success(t("roommates.calculator.copied", "Rent breakdown copied to clipboard!"));
    setTimeout(() => setIsCopied(false), 2500);
  };

  return (
    <Card className={`border-border bg-card/60 backdrop-blur-sm shadow-sm overflow-hidden ${className}`}>
      <CardHeader className="bg-primary/5 border-b border-border/50 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base sm:text-lg">
                {t("roommates.calculator.title", "Rent & Expense Sharing Calculator")}
              </CardTitle>
              <CardDescription className="text-xs">
                {t("roommates.calculator.subtitle", "Calculate transparent, fair splits for rent, utilities, and deposits in Birr (ETB).")}
              </CardDescription>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyBreakdown}
            className="text-xs gap-1 hidden sm:flex"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {isCopied ? t("common.copied", "Copied") : t("common.copy", "Copy Summary")}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 space-y-5">
        <Tabs value={splitMethod} onValueChange={(v) => setSplitMethod(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="EQUAL">
              {t("roommates.calculator.equalSplit", "Equal Split (Standard)")}
            </TabsTrigger>
            <TabsTrigger value="MASTER_STANDARD">
              {t("roommates.calculator.roomSizeSplit", "Master vs. Standard Room")}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground flex justify-between">
              <span>{t("roommates.calculator.totalRent", "Total Property Rent")}</span>
              <span className="font-semibold text-foreground">{totalRent.toLocaleString()} ETB</span>
            </Label>
            <div className="relative">
              <Input
                type="number"
                min={1000}
                step={500}
                value={totalRent}
                onChange={(e) => setTotalRent(Math.max(0, Number(e.target.value)))}
                className="pr-12 text-sm"
              />
              <span className="absolute right-3 top-2.5 text-xs text-muted-foreground font-medium">ETB</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground flex justify-between">
              <span>{t("roommates.calculator.roommatesCount", "Number of People Sharing")}</span>
              <span className="font-semibold text-foreground">{roommatesCount} {t("roommates.people", "people")}</span>
            </Label>
            <div className="flex items-center gap-3 pt-2">
              <Slider
                value={[roommatesCount]}
                min={2}
                max={6}
                step={1}
                onValueChange={(val) => setRoommatesCount(val[0])}
                className="flex-1"
              />
              <span className="text-sm font-bold w-6 text-center">{roommatesCount}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground flex justify-between">
              <span>{t("roommates.calculator.utilitiesEstimate", "Est. Monthly Utilities (Water, Power, Wifi)")}</span>
              <span className="font-semibold text-foreground">{utilities.toLocaleString()} ETB</span>
            </Label>
            <div className="relative">
              <Input
                type="number"
                min={0}
                step={100}
                value={utilities}
                onChange={(e) => setUtilities(Math.max(0, Number(e.target.value)))}
                className="pr-12 text-sm"
              />
              <span className="absolute right-3 top-2.5 text-xs text-muted-foreground font-medium">ETB</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground flex justify-between">
              <span>{t("roommates.calculator.deposit", "Total Security Deposit (One-time)")}</span>
              <span className="font-semibold text-foreground">{deposit.toLocaleString()} ETB</span>
            </Label>
            <div className="relative">
              <Input
                type="number"
                min={0}
                step={500}
                value={deposit}
                onChange={(e) => setDeposit(Math.max(0, Number(e.target.value)))}
                className="pr-12 text-sm"
              />
              <span className="absolute right-3 top-2.5 text-xs text-muted-foreground font-medium">ETB</span>
            </div>
          </div>
        </div>

        {/* Calculation Result Cards */}
        {splitMethod === "EQUAL" ? (
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 sm:p-5 mt-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  {t("roommates.calculator.yourShare", "Your Monthly Contribution")}
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-foreground mt-0.5">
                  {equalMonthlyTotal.toLocaleString()}{" "}
                  <span className="text-sm font-normal text-muted-foreground">{t("roommates.perMonth", "ETB / month")}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center border-t sm:border-t-0 sm:border-l border-border/80 pt-3 sm:pt-0 sm:pl-4">
                <div className="p-2 rounded-lg bg-card border border-border/40">
                  <div className="text-[11px] text-muted-foreground">{t("roommates.rent", "Rent")}</div>
                  <div className="text-xs font-bold text-foreground">{equalRentPerPerson.toLocaleString()} ETB</div>
                </div>
                <div className="p-2 rounded-lg bg-card border border-border/40">
                  <div className="text-[11px] text-muted-foreground">{t("roommates.bills", "Bills")}</div>
                  <div className="text-xs font-bold text-foreground">{equalUtilityPerPerson.toLocaleString()} ETB</div>
                </div>
                <div className="p-2 rounded-lg bg-card border border-border/40">
                  <div className="text-[11px] text-muted-foreground">{t("roommates.depositShare", "Deposit")}</div>
                  <div className="text-xs font-bold text-foreground">{equalDepositPerPerson.toLocaleString()} ETB</div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                {t("roommates.calculator.masterRoom", "Master Bedroom")}
              </span>
              <div className="text-xl font-bold text-foreground">
                {(masterRentShare + equalUtilityPerPerson).toLocaleString()} ETB
                <span className="text-xs font-normal text-muted-foreground"> / {t("roommates.month", "month")}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("roommates.calculator.masterRoomDesc", "Includes private bathroom or larger space (~58% share).")}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t("roommates.calculator.standardRoom", "Standard Bedroom")}
              </span>
              <div className="text-xl font-bold text-foreground">
                {(standardRentShare + equalUtilityPerPerson).toLocaleString()} ETB
                <span className="text-xs font-normal text-muted-foreground"> / {t("roommates.month", "month")}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("roommates.calculator.standardRoomDesc", "Shared bathroom & standard floorplan (~42% share).")}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

