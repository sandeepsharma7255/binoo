import React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AlertOctagon } from "lucide-react";

interface RiskMeterProps {
  level: "Low" | "Medium" | "High" | "Extreme";
}

export function RiskMeter({ level }: RiskMeterProps) {
  const getLevelInfo = () => {
    switch (level) {
      case "Low":
        return { color: "bg-emerald-500", text: "text-emerald-500", width: "w-1/4" };
      case "Medium":
        return { color: "bg-amber-500", text: "text-amber-500", width: "w-2/4" };
      case "High":
        return { color: "bg-orange-500", text: "text-orange-500", width: "w-3/4" };
      case "Extreme":
        return { color: "bg-red-500", text: "text-red-500", width: "w-full" };
      default:
        return { color: "bg-muted", text: "text-muted-foreground", width: "w-0" };
    }
  };

  const info = getLevelInfo();

  return (
    <Card className="glass-panel p-5 border-border/50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          Market Risk
        </h3>
        <span className={cn("text-sm font-bold uppercase tracking-wider", info.text)}>
          {level}
        </span>
      </div>
      
      <div className="h-2 w-full bg-secondary rounded-full overflow-hidden mb-4">
        <div 
          className={cn("h-full rounded-full transition-all duration-1000 ease-out", info.color, info.width)}
        />
      </div>
      
      <div className="flex items-start gap-3 bg-secondary/30 p-3 rounded-lg border border-border/50">
        <AlertOctagon className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          High volatility detected in current market conditions. Ensure proper risk management and avoid risking more than 1% of your account on a single trade.
        </p>
      </div>
    </Card>
  );
}
