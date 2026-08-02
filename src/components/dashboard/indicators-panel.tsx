import React from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface IndicatorProps {
  name: string;
  value: string;
  status: "bullish" | "bearish" | "neutral";
  progress?: number;
}

const IndicatorRow = ({ name, value, status, progress }: IndicatorProps) => {
  return (
    <div className="flex flex-col gap-1.5 py-2">
      <div className="flex justify-between items-center text-sm">
        <span className="text-muted-foreground font-medium">{name}</span>
        <div className="flex items-center gap-2">
          <span className="font-mono text-foreground">{value}</span>
          <span className={cn(
            "text-[10px] uppercase font-bold px-1.5 py-0.5 rounded",
            status === "bullish" ? "bg-trading-buy/20 text-trading-buy" : 
            status === "bearish" ? "bg-trading-sell/20 text-trading-sell" : 
            "bg-muted text-muted-foreground"
          )}>
            {status}
          </span>
        </div>
      </div>
      {progress !== undefined && (
        <Progress 
          value={progress} 
          className="h-1 bg-secondary" 
          indicatorClassName={cn(
            status === "bullish" ? "bg-trading-buy" : 
            status === "bearish" ? "bg-trading-sell" : 
            "bg-muted-foreground"
          )}
        />
      )}
    </div>
  );
};

export function IndicatorsPanel() {
  // Mock data for indicators
  const indicators: IndicatorProps[] = [
    { name: "RSI (14)", value: "28.5", status: "bullish", progress: 28.5 },
    { name: "MACD (12, 26)", value: "-0.0012", status: "bearish", progress: 40 },
    { name: "EMA (20)", value: "1.0850", status: "bearish" },
    { name: "EMA (50)", value: "1.0875", status: "bearish" },
    { name: "Stoch RSI", value: "85.2", status: "bearish", progress: 85.2 },
    { name: "Bollinger Bands", value: "Lower Touch", status: "bullish" },
    { name: "ATR", value: "0.0015", status: "neutral" },
  ];

  return (
    <Card className="glass-panel p-5 border-border/50 h-full flex flex-col">
      <h3 className="font-semibold text-lg mb-4">Technical Indicators</h3>
      <div className="space-y-1 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {indicators.map((ind, i) => (
          <IndicatorRow key={i} {...ind} />
        ))}
      </div>
    </Card>
  );
}
