"use client";

import React, { useState } from "react";
import { AssetSelector } from "@/components/dashboard/asset-selector";
import { LiveChart } from "@/components/dashboard/live-chart";
import { SignalBox } from "@/components/dashboard/signal-box";
import { IndicatorsPanel } from "@/components/dashboard/indicators-panel";
import { RiskMeter } from "@/components/dashboard/risk-meter";
import { Activity } from "lucide-react";

export default function DashboardPage() {
  const [selectedAsset, setSelectedAsset] = useState("EURUSD");

  // In a real app, these would come from an API or WebSocket context
  const mockSignal = {
    direction: "BUY" as const,
    confidence: 82,
    expiry: "5 minutes",
    reason: "RSI is heavily oversold (28.5) and indicating a potential reversal. MACD shows slowing bearish momentum. Price has reached a strong historical support zone.",
    indicators: ["RSI Oversold", "Support Level Reached", "Volume Increasing"],
  };

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gradient flex items-center gap-3">
            <Activity className="h-8 w-8 text-primary" />
            Live Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Real-time market analysis and probability insights.</p>
        </div>
        <AssetSelector value={selectedAsset} onChange={setSelectedAsset} />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (Chart) */}
        <div className="lg:col-span-2 space-y-6">
          <LiveChart asset={selectedAsset} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <IndicatorsPanel />
            <RiskMeter level="High" />
          </div>
        </div>
        
        {/* Right Column (Signal Box) */}
        <div className="lg:col-span-1 h-full">
          <div className="sticky top-6 h-[calc(100vh-120px)] min-h-[600px]">
             <SignalBox {...mockSignal} />
          </div>
        </div>

      </div>
    </div>
  );
}
