"use client";

import React, { useEffect, useRef, useState } from "react";
import { createChart, ColorType, IChartApi, ISeriesApi, Time, CandlestickSeries, HistogramSeries } from "lightweight-charts";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LiveChartProps {
  asset: string;
}

export function LiveChart({ asset }: LiveChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<any>(null);
  
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [priceChange, setPriceChange] = useState<number>(0);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const handleResize = () => {
      chartRef.current?.applyOptions({
        width: chartContainerRef.current?.clientWidth,
      });
    };

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "rgba(255, 255, 255, 0.9)",
      },
      grid: {
        vertLines: { color: "rgba(255, 255, 255, 0.05)" },
        horzLines: { color: "rgba(255, 255, 255, 0.05)" },
      },
      width: chartContainerRef.current.clientWidth,
      height: 400,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        mode: 0,
      }
    });

    chartRef.current = chart;

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "oklch(0.65 0.2 145)", // Trading Buy Green
      downColor: "oklch(0.6 0.25 25)", // Trading Sell Red
      borderVisible: false,
      wickUpColor: "oklch(0.65 0.2 145)",
      wickDownColor: "oklch(0.6 0.25 25)",
    });
    
    candleSeriesRef.current = candleSeries;

    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: "oklch(0.65 0.25 260 / 20%)",
      priceFormat: {
        type: "volume",
      },
      priceScaleId: "", 
    });

    volumeSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.8, 
        bottom: 0,
      },
    });
    
    volumeSeriesRef.current = volumeSeries as any;

    // Generate dummy data
    const generateInitialData = () => {
      const data = [];
      const volumeData = [];
      let time = Math.floor(Date.now() / 1000) - 100 * 60; // 100 minutes ago
      let close = 1.0500 + Math.random() * 1000;
      
      if (asset.includes("BTC")) close = 60000;
      if (asset.includes("XAU")) close = 2300;
      
      for (let i = 0; i < 100; i++) {
        const open = close;
        const high = open + Math.random() * (open * 0.002);
        const low = open - Math.random() * (open * 0.002);
        close = open + (Math.random() - 0.5) * (open * 0.003);
        
        const color = close > open ? "rgba(34, 197, 94, 0.3)" : "rgba(239, 68, 68, 0.3)";
        const volume = Math.random() * 100;
        
        data.push({ time: time as Time, open, high, low, close });
        volumeData.push({ time: time as Time, value: volume, color });
        time += 60;
      }
      return { data, volumeData, lastClose: close, firstClose: data[0].close };
    };

    const { data, volumeData, lastClose, firstClose } = generateInitialData();
    candleSeries.setData(data);
    volumeSeries.setData(volumeData);
    
    setCurrentPrice(lastClose);
    setPriceChange(((lastClose - firstClose) / firstClose) * 100);
    setIsLoaded(true);

    // Live update simulation
    const interval = setInterval(() => {
      const lastBar = data[data.length - 1];
      const nextTime = (lastBar.time as number) + 60;
      
      const open = lastBar.close;
      const high = open + Math.random() * (open * 0.001);
      const low = open - Math.random() * (open * 0.001);
      const close = open + (Math.random() - 0.5) * (open * 0.002);
      
      const newCandle = { time: nextTime as Time, open, high, low, close };
      candleSeries.update(newCandle);
      data.push(newCandle);
      setCurrentPrice(close);
    }, 2000);

    window.addEventListener("resize", handleResize);

    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [asset]);

  return (
    <Card className="glass-panel overflow-hidden border-border/50 relative">
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center z-10 bg-background/50 backdrop-blur-sm">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      
      <div className="p-4 border-b border-border/50 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-lg flex items-center gap-2">
            {asset} 
            <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">Live</Badge>
          </h3>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold tracking-tight">
              {currentPrice.toFixed(asset.includes("BTC") ? 2 : 5)}
            </span>
            <span className={cn("text-sm font-medium", priceChange >= 0 ? "text-trading-buy" : "text-trading-sell")}>
              {priceChange >= 0 ? "+" : ""}{priceChange.toFixed(2)}%
            </span>
          </div>
        </div>
        
        <div className="flex gap-2 text-xs">
          {["1m", "5m", "15m", "1h", "4h"].map((tf) => (
            <button 
              key={tf}
              className={cn(
                "px-2 py-1 rounded transition-colors", 
                tf === "1m" ? "bg-primary/20 text-primary" : "hover:bg-accent text-muted-foreground"
              )}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
      
      <div className="p-1">
        <div ref={chartContainerRef} className="w-full h-[400px]" />
      </div>
    </Card>
  );
}
