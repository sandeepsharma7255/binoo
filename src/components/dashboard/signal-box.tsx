"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { ArrowUpCircle, ArrowDownCircle, Clock, AlertTriangle, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

interface SignalBoxProps {
  direction: "BUY" | "SELL" | "NEUTRAL";
  confidence: number;
  expiry: string;
  reason: string;
  indicators: string[];
}

export function SignalBox({ direction, confidence, expiry, reason, indicators }: SignalBoxProps) {
  const isBuy = direction === "BUY";
  const isSell = direction === "SELL";
  const isNeutral = direction === "NEUTRAL";

  return (
    <Card className="glass-panel overflow-hidden border-border/50 relative flex flex-col h-full">
      {/* Background glow based on direction */}
      <div 
        className={cn(
          "absolute -top-24 -right-24 w-48 h-48 rounded-full blur-[80px] opacity-20 pointer-events-none transition-colors duration-1000",
          isBuy ? "bg-trading-buy" : isSell ? "bg-trading-sell" : "bg-muted"
        )} 
      />
      
      <div className="p-5 border-b border-border/50">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            AI Signal Prediction
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
            </span>
          </h3>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-secondary/50 px-2.5 py-1 rounded-md">
            <Clock className="w-3.5 h-3.5" />
            Expiry: {expiry}
          </div>
        </div>

        <div className="flex items-center gap-6 mt-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            key={direction}
            className="flex-1"
          >
            <div className={cn(
              "flex flex-col items-center justify-center py-6 rounded-xl border border-white/5 relative overflow-hidden",
              isBuy ? "bg-trading-buy/10" : isSell ? "bg-trading-sell/10" : "bg-muted/10"
            )}>
              <div className={cn(
                "absolute inset-0 opacity-20",
                isBuy ? "bg-gradient-to-t from-trading-buy/30 to-transparent" : 
                isSell ? "bg-gradient-to-t from-trading-sell/30 to-transparent" : ""
              )} />
              
              {isBuy ? (
                <ArrowUpCircle className="w-12 h-12 text-trading-buy mb-2 animate-bounce shadow-trading-buy drop-shadow-md" />
              ) : isSell ? (
                <ArrowDownCircle className="w-12 h-12 text-trading-sell mb-2 animate-bounce shadow-trading-sell drop-shadow-md" />
              ) : (
                <div className="w-12 h-12 rounded-full border-2 border-muted-foreground/50 mb-2 flex items-center justify-center">
                  <div className="w-6 h-1 bg-muted-foreground/50 rounded-full" />
                </div>
              )}
              
              <span className={cn(
                "text-3xl font-black tracking-tight",
                isBuy ? "text-trading-buy" : isSell ? "text-trading-sell" : "text-muted-foreground"
              )}>
                {direction}
              </span>
            </div>
          </motion.div>

          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="relative w-32 h-32 flex items-center justify-center">
              {/* Circular Progress */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  className="text-muted/30 stroke-current"
                  strokeWidth="8"
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                ></circle>
                <motion.circle
                  initial={{ strokeDasharray: "0 251.2" }}
                  animate={{ strokeDasharray: `${(confidence / 100) * 251.2} 251.2` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className={cn(
                    "stroke-current",
                    confidence > 75 ? "text-trading-buy" : confidence > 50 ? "text-amber-500" : "text-trading-sell"
                  )}
                  strokeWidth="8"
                  strokeLinecap="round"
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                ></motion.circle>
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold">{confidence}%</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Confidence</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h4 className="text-sm font-medium mb-2 text-foreground/80">AI Reasoning:</h4>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {reason}
        </p>

        <div className="flex flex-wrap gap-2 mt-auto mb-6">
          {indicators.map((ind, i) => (
            <span key={i} className="text-xs px-2 py-1 rounded-md bg-secondary border border-white/5 text-secondary-foreground">
              {ind}
            </span>
          ))}
        </div>

        {/* Mandatory Disclaimer */}
        <div className="mt-auto bg-destructive/10 border border-destructive/20 rounded-lg p-3 flex gap-3 items-start">
          <ShieldAlert className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <p className="text-[11px] text-destructive/90 leading-tight">
            <strong>Educational Purpose Only:</strong> This analysis is probabilistic and does not guarantee future market movement. Trading involves significant risk of loss. Do not use this for actual financial decisions.
          </p>
        </div>
      </div>
    </Card>
  );
}
