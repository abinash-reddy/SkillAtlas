"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Circle,
  XCircle,
  Sparkles,
  Zap,
} from "lucide-react";
import type { AgentTraceStep } from "@/lib/types";
import { cn, formatDuration } from "@/lib/utils";

interface AgentTracePanelProps {
  steps: AgentTraceStep[];
  isRunning?: boolean;
}

export function AgentTracePanel({ steps, isRunning }: AgentTracePanelProps) {
  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "w-8 h-8 rounded-xl flex items-center justify-center bg-[#1E40AF]/10 border border-[#1E40AF]/25",
              isRunning && "pulse-node"
            )}
          >
            <Zap className="w-4 h-4 text-[#1E40AF]" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm text-[#141926]">
              Agent Trace
            </h3>
            <p className="text-xs text-[#5C6478]">
              Live 5-step dual-provider pipeline
            </p>
          </div>
        </div>
        {isRunning && (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#0F766E] bg-[#0D9488]/12 border border-[#0D9488]/30 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488] animate-ping" />
            Running
          </span>
        )}
      </div>

      <ol className="relative space-y-3">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const isDone = step.status === "done";
          const isFallback = step.status === "fallback";
          const isActive = step.status === "running";
          const isError = step.status === "error";

          return (
            <motion.li
              key={step.key}
              initial={{ opacity: 0.75, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: index * 0.04 }}
              className="relative flex gap-3.5"
            >
              {!isLast && (
                <div
                  className={cn(
                    "absolute left-[15px] top-8 bottom-[-12px] w-px transition-colors duration-300",
                    isDone || isFallback
                      ? "bg-[#0D9488]/60"
                      : isActive
                        ? "bg-[#1E40AF]/60"
                        : "bg-[#E4DFD5]"
                  )}
                />
              )}

              <div
                className={cn(
                  "relative z-10 w-8 h-8 rounded-full shrink-0 flex items-center justify-center border transition-all duration-300",
                  isDone &&
                    "bg-[#0D9488]/15 border-[#0D9488]/50 text-[#0F766E]",
                  isFallback &&
                    "bg-[#D97706]/15 border-[#D97706]/50 text-[#B45309]",
                  isActive &&
                    "bg-[#1E40AF] border-[#1E40AF] text-white pulse-node",
                  isError &&
                    "bg-[#DC2626]/12 border-[#DC2626]/50 text-[#DC2626]",
                  step.status === "pending" &&
                    "bg-[#F7F5F0] border-[#D7D1C5] text-[#8B93B0]"
                )}
              >
                {isDone && <CheckCircle2 className="w-4 h-4" />}
                {isFallback && <AlertTriangle className="w-4 h-4" />}
                {isActive && <Loader2 className="w-4 h-4 animate-spin" />}
                {isError && <XCircle className="w-4 h-4" />}
                {step.status === "pending" && <Circle className="w-3.5 h-3.5" />}
              </div>

              <div
                className={cn(
                  "flex-1 rounded-xl px-3.5 py-2.5 border transition-colors",
                  isActive
                    ? "bg-[#1E40AF]/[0.06] border-[#1E40AF]/35"
                    : isDone
                      ? "bg-[#0D9488]/[0.06] border-[#0D9488]/25"
                      : isFallback
                        ? "bg-[#D97706]/[0.07] border-[#D97706]/30"
                        : isError
                          ? "bg-[#DC2626]/[0.06] border-[#DC2626]/30"
                          : "bg-[#FAF8F4] border-[#ECE7DD]"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-[#5C6478]">
                      0{step.step}
                    </span>
                    <span className="text-sm font-medium text-[#141926]">
                      {step.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border",
                        (step.providerUsed ?? step.preferredProvider) === "gemini"
                          ? "bg-[#1E40AF]/10 text-[#1E40AF] border-[#1E40AF]/25"
                          : "bg-[#0D9488]/12 text-[#0F766E] border-[#0D9488]/30"
                      )}
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      {step.modelUsed ??
                        (step.preferredProvider === "gemini"
                          ? "Gemini"
                          : "Groq")}
                    </span>
                    {step.durationMs > 0 && (
                      <span className="text-[11px] font-mono text-[#5C6478]">
                        {formatDuration(step.durationMs)}
                      </span>
                    )}
                  </div>
                </div>

                {step.summary && (
                  <p className="mt-1.5 text-xs text-[#374151] leading-relaxed">
                    {step.summary}
                  </p>
                )}

                {step.status === "fallback" && step.fallbackReason && (
                  <p className="mt-1 text-[11px] text-[#B45309]">
                    Fallback triggered: {step.fallbackReason}
                  </p>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
