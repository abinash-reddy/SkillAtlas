"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Send,
  AlertCircle,
  Loader2,
  ArrowUpRight,
  User,
  Lightbulb,
} from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { formatDuration } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  matchedEmployees?: Array<{ id: string; name: string; title: string }>;
  keyInsights?: string[];
  recommendedAction?: string;
  providerUsed?: string;
  modelUsed?: string;
  durationMs?: number;
  error?: boolean;
  details?: string;
}

const SUGGESTED_QUESTIONS = [
  "Who can lead a cloud migration?",
  "Which skills is my team missing for an ML project?",
  "Who is closest to being ready for Cloud Architect?",
  "Which employees have strong TypeScript and React skills?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm **Ask SkillAtlas**. I answer questions strictly from your stored employee skills, proficiency ratings, and role benchmarks. Ask me about project staffing, hidden gaps, or readiness across your team.",
      keyInsights: [
        "Grounded in real employee records from data/db.json",
        "Powered by Gemini with automatic Groq fallback",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const askQuestion = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: q,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const history = messages
        .filter((m) => !m.error && m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, history }),
      });

      const json = (await res.json()) as {
        answer?: string;
        matchedEmployees?: Array<{ id: string; name: string; title: string }>;
        keyInsights?: string[];
        recommendedAction?: string;
        providerUsed?: string;
        modelUsed?: string;
        durationMs?: number;
        error?: string;
        details?: string;
      };

      if (!res.ok || !json.answer) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            error: true,
            content:
              json.error ??
              "Ask SkillAtlas couldn't generate an answer right now. Check your API keys in .env.local.",
            details: json.details,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: json.answer ?? "",
          matchedEmployees: json.matchedEmployees ?? [],
          keyInsights: json.keyInsights ?? [],
          recommendedAction: json.recommendedAction,
          providerUsed: json.providerUsed,
          modelUsed: json.modelUsed,
          durationMs: json.durationMs,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          error: true,
          content:
            "Network error while contacting Ask SkillAtlas. Please try again.",
          details: err instanceof Error ? err.message : undefined,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#0D9488]">
          Workforce Intelligence Chat
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141926] mt-1">
          Ask SkillAtlas
        </h1>
        <p className="text-sm text-[#5C6478] mt-1">
          Ask natural-language questions about staffing, team strengths, and
          skill gaps grounded in your stored employee data.
        </p>
      </div>

      {/* Suggested prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => void askQuestion(q)}
            className="text-xs px-3.5 py-2 rounded-full border border-[#E4DFD5] bg-white text-[#374151] hover:border-[#0D9488]/50 hover:text-[#1E40AF] transition-all inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3 h-3 text-[#0D9488]" />
            {q}
          </button>
        ))}
      </div>

      {/* Chat Stream */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 min-h-[420px] flex flex-col gap-5">
        <div className="flex-1 space-y-5 max-h-[540px] overflow-y-auto pr-1">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="shrink-0 mt-1">
                  <LogoMark className="w-8 h-8" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed space-y-3 ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-[#1E40AF] to-[#0D9488] text-white"
                    : msg.error
                      ? "bg-[#DC2626]/10 border border-[#DC2626]/35 text-[#DC2626]"
                      : "bg-[#FAF8F4] border border-[#E4DFD5] text-[#141926]"
                }`}
              >
                {msg.error && (
                  <div className="flex items-center gap-2 font-semibold text-xs">
                    <AlertCircle className="w-4 h-4" />
                    AI Request Failed
                  </div>
                )}

                <p className="whitespace-pre-line">{msg.content.replaceAll("**", "")}</p>

                {msg.details && (
                  <p className="text-[11px] font-mono text-[#141926]/70 break-words">
                    {msg.details}
                  </p>
                )}

                {msg.matchedEmployees && msg.matchedEmployees.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {msg.matchedEmployees.map((emp) => (
                      <Link
                        key={emp.id}
                        href={`/employees/${emp.id}`}
                        className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-[#1E40AF]/20 border border-[#1E40AF]/35 text-[#141926] hover:border-[#0D9488]/60 transition-colors"
                      >
                        <User className="w-3 h-3 text-[#0D9488]" />
                        {emp.name}
                        <ArrowUpRight className="w-3 h-3 text-[#5C6478]" />
                      </Link>
                    ))}
                  </div>
                )}

                {msg.keyInsights && msg.keyInsights.length > 0 && (
                  <ul className="space-y-1 text-xs text-[#374151] border-t border-[#E4DFD5] pt-2.5">
                    {msg.keyInsights.map((insight, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Lightbulb className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" />
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {msg.recommendedAction && (
                  <div className="text-xs rounded-xl bg-[#0D9488]/10 border border-[#0D9488]/25 px-3 py-2 text-[#0D9488]">
                    <span className="font-semibold">Next step:</span>{" "}
                    {msg.recommendedAction}
                  </div>
                )}

                {msg.modelUsed && (
                  <div className="flex items-center gap-2 text-[10px] font-mono text-[#5C6478] pt-1">
                    <span>{msg.modelUsed}</span>
                    {msg.durationMs ? (
                      <span>· {formatDuration(msg.durationMs)}</span>
                    ) : null}
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-xs text-[#5C6478]">
              <LogoMark className="w-8 h-8" />
              <div className="rounded-2xl bg-[#FAF8F4] border border-[#E4DFD5] px-4 py-3 inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#0D9488]" />
                Querying stored employee profiles...
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void askQuestion(input);
          }}
          className="flex items-center gap-3 border-t border-[#E4DFD5] pt-4"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your team's skills, role readiness, or gaps..."
            className="flex-1 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-4 py-3 text-sm text-[#141926] placeholder:text-[#5C6478]/60 focus:outline-none focus:border-[#1E40AF]/60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="gradient-btn px-5 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
