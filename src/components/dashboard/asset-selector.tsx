"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const assets = [
  { value: "EURUSD", label: "EUR/USD", type: "Forex" },
  { value: "BTCUSD", label: "BTC/USD", type: "Crypto" },
  { value: "XAUUSD", label: "Gold", type: "Commodity" },
  { value: "USDJPY", label: "USD/JPY", type: "Forex" },
  { value: "OTC1", label: "EUR/USD (OTC)", type: "OTC" },
];

export function AssetSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const [open, setOpen] = React.useState(false);

  const selectedAsset = assets.find((a) => a.value === value) || assets[0];

  return (
    <div className="relative">
      <Button
        variant="outline"
        role="combobox"
        aria-expanded={open}
        className="w-[240px] justify-between glass text-lg font-semibold h-14"
        onClick={() => setOpen(!open)}
      >
        <div className="flex flex-col items-start gap-1">
          <span>{selectedAsset?.label}</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
            {selectedAsset?.type}
          </span>
        </div>
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>

      {open && (
        <div className="absolute top-16 z-50 w-[240px] rounded-md border border-border bg-popover text-popover-foreground shadow-md outline-none animate-in fade-in-0 zoom-in-95 glass-panel">
          <div className="overflow-hidden p-1">
            {assets.map((asset) => (
              <div
                key={asset.value}
                className={cn(
                  "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-3 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
                  value === asset.value ? "bg-accent/50 text-accent-foreground" : ""
                )}
                onClick={() => {
                  onChange(asset.value);
                  setOpen(false);
                }}
              >
                <div className="flex flex-col">
                  <span className="font-medium">{asset.label}</span>
                  <span className="text-[10px] text-muted-foreground">{asset.type}</span>
                </div>
                <Check
                  className={cn(
                    "ml-auto h-4 w-4",
                    value === asset.value ? "opacity-100" : "opacity-0"
                  )}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
