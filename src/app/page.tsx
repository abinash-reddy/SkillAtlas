"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Upload,
  Sparkles,
  FileSearch,
  Layers,
  Target,
  AlertTriangle,
  Route,
  CheckCircle2,
} from "lucide-react";
import { SkillNetworkBg } from "@/components/SkillNetworkBg";
import { Typewriter } from "@/components/Typewriter";
import { CountUp } from "@/components/CountUp";

const HERO_WORDS = ["Turn", "every", "resume", "into", "a", "living"];

const AGENT_STEPS = [
  {
    num: "01",
    title: "Skill Extractor",
    provider: "Gemini",
    color: "#1E40AF",
    icon: FileSearch,
    desc: "Parses PDFs, CSVs, and pasted text to extract every skill with verbatim evidence quotes.",
  },
  {
    num: "02",
    title: "Skill Normalizer",
    provider: "Gemini",
    color: "#2563EB",
    icon: Layers,
    desc: "Merges duplicates into a 7-category taxonomy and rates proficiency on a 1–5 scale.",
  },
  {
    num: "03",
    title: "Role Matcher",
    provider: "Groq",
    color: "#0D9488",
    icon: Target,
    desc: "Benchmarks normalized skills against role profiles and scores fit from 0 to 100.",
  },
  {
    num: "04",
    title: "Gap Analyzer",
    provider: "Groq",
    color: "#D97706",
    icon: AlertTriangle,
    desc: "Identifies missing and weak competencies for the target role, ranked by priority.",
  },
  {
    num: "05",
    title: "Learning Path Planner",
    provider: "Gemini",
    color: "#0284C7",
    icon: Route,
    desc: "Generates a week-by-week upskilling roadmap with projects and milestones.",
  },
];

const FEATURES = [
  {
    title: "Evidence-Backed Extraction",
    desc: "No black-box keyword guesses. Every extracted skill cites the exact resume or CSV quote that proves it, normalized into a clean enterprise taxonomy.",
    image: "/images/feature-extract.jpg",
    alt: "AI scanning a resume glass card to extract glowing skill nodes",
    accent: "#1E40AF",
    tag: "Steps 01–02 · Gemini",
  },
  {
    title: "Precision Gap Analysis",
    desc: "Overlay employee proficiency against customizable role benchmarks to instantly spot critical bottlenecks across individuals and entire squads.",
    image: "/images/feature-gaps.jpg",
    alt: "Translucent radar chart highlighting violet, teal, and amber skill gaps",
    accent: "#D97706",
    tag: "Steps 03–04 · Groq",
  },
  {
    title: "Actionable Learning Paths",
    desc: "Turn gaps into momentum. Each employee receives a tailored week-by-week curriculum complete with topics, practice projects, and review milestones.",
    image: "/images/feature-learning.jpg",
    alt: "Ascending luminous glass pathway representing a personalized learning roadmap",
    accent: "#0D9488",
    tag: "Step 05 · Gemini",
  },
];

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      {/* HERO */}
      <section className="relative min-h-[86vh] flex items-center grid-bg">
        <SkillNetworkBg />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F7F5F0]/35 via-[#F7F5F0]/65 to-[#F7F5F0]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#1E40AF]/35 bg-white px-3.5 py-1.5 text-xs font-medium text-[#141926] backdrop-blur-md"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>Multi-Step AI Workforce Intelligence · Gemini + Groq</span>
            </motion.div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08]">
              {HERO_WORDS.map((word, idx) => (
                <motion.span
                  key={word + idx}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.42,
                    delay: 0.08 + idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block mr-3 text-[#141926]"
                >
                  {word}
                </motion.span>
              ))}
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.48 }}
                className="inline-block text-shimmer"
              >
                skill atlas.
              </motion.span>
            </h1>

            <p className="text-lg sm:text-xl font-medium text-[#0D9488]">
              <Typewriter text="Map every skill. Close every gap." speedMs={46} />
            </p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-base text-[#5C6478] max-w-xl leading-relaxed"
            >
              Upload resumes, CSV rosters, or raw profiles. Our 5-step dual-provider
              AI agent extracts skills with evidence, maps role readiness, pinpoints
              team gaps, and builds personalized upskilling roadmaps in seconds.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Link
                href="/dashboard"
                className="gradient-btn px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2"
              >
                Try the Demo
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/employees?upload=1"
                className="px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-[#141926] border border-[#D7D1C5] bg-white hover:border-[#0D9488]/50 hover:bg-[#F0EDE6] transition-all inline-flex items-center gap-2 backdrop-blur-md"
              >
                <Upload className="w-4 h-4 text-[#0D9488]" />
                Upload Employees
              </Link>
            </motion.div>

            <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5C6478]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" />
                12 seeded profiles ready
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E40AF]" />
                Zod-validated JSON pipeline
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D97706]" />
                Automatic provider fallback
              </span>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-3xl p-2 glass-card border border-[#1E40AF]/30 shadow-[0_0_60px_rgba(124,92,255,0.2)]">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                <Image
                  src="/images/hero-network.jpg"
                  alt="Glowing 3D holographic skill network connecting team members in SkillAtlas"
                  fill
                  priority
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141926]/20 via-transparent to-transparent" />
              </div>
              {/* Floating micro badge */}
              <div className="absolute -bottom-4 left-6 glass-card rounded-2xl px-4 py-2.5 border border-[#0D9488]/35 flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488] pulse-node" />
                <div>
                  <p className="text-[11px] text-[#5C6478] leading-none">
                    Agent Pipeline
                  </p>
                  <p className="text-xs font-mono font-semibold text-[#141926] mt-1">
                    5 Live Steps · SSE Stream
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Seeded Employees", value: 12, suffix: "", color: "text-[#1E40AF]" },
            { label: "Role Benchmarks", value: 8, suffix: "", color: "text-[#0D9488]" },
            { label: "AI Agent Steps", value: 5, suffix: "", color: "text-[#D97706]" },
            { label: "Structured Validation", value: 100, suffix: "%", color: "text-[#0284C7]" },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.45 }}
              className="glass-card glass-card-hover rounded-2xl p-6 text-center"
            >
              <div className={`text-3xl sm:text-4xl font-bold ${stat.color}`}>
                <CountUp end={stat.value} suffix={stat.suffix} />
              </div>
              <p className="mt-2 text-xs sm:text-sm text-[#5C6478]">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS - 5 AGENT STEPS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#0D9488] mb-3">
            How It Works
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#141926]">
            Five coordinated AI steps, streamed live
          </h2>
          <p className="mt-3 text-[#5C6478]">
            Every upload triggers a transparent Agent Trace pairing Gemini and Groq,
            with strict Zod schema validation and automatic failover.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {AGENT_STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between relative"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center border"
                      style={{
                        backgroundColor: `${step.color}20`,
                        borderColor: `${step.color}55`,
                        color: step.color,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs text-[#5C6478]">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-base text-[#141926]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#5C6478] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#ECE7DD]">
                  <span
                    className="inline-flex items-center gap-1.5 text-[11px] font-mono"
                    style={{ color: step.color }}
                  >
                    <Sparkles className="w-3 h-3" />
                    Primary: {step.provider}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* FEATURE CARDS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.article
              key={f.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="glass-card glass-card-hover rounded-3xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={f.image}
                  alt={f.alt}
                  fill
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141926]/20 via-transparent to-transparent" />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <span
                  className="text-[11px] font-mono uppercase tracking-wider mb-2"
                  style={{ color: f.accent }}
                >
                  {f.tag}
                </span>
                <h3 className="font-display text-xl font-bold text-[#141926]">
                  {f.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#5C6478] leading-relaxed flex-1">
                  {f.desc}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* PRODUCT PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6 }}
          className="glass-card rounded-3xl p-6 sm:p-10 border border-[#1E40AF]/25 relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#0D9488]/12 blur-[100px]" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#1E40AF]">
                Command Center
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#141926] leading-tight">
                See your entire team&apos;s skill topology at a glance
              </h2>
              <p className="text-sm sm:text-base text-[#5C6478] leading-relaxed">
                Explore the live team heatmap, category breakdown, critical role gaps,
                interactive React Flow graphs, and conversational Ask SkillAtlas
                insights — all preloaded with 12 realistic profiles.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/dashboard"
                  className="gradient-btn px-5 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
                >
                  Open Live Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/chat"
                  className="px-5 py-3 rounded-xl text-sm font-semibold text-[#141926] border border-[#D7D1C5] hover:border-[#1E40AF]/50 transition-colors"
                >
                  Ask SkillAtlas
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#E4DFD5] shadow-2xl">
                <Image
                  src="/images/dashboard-preview.jpg"
                  alt="SkillAtlas dark SaaS analytics dashboard showing heatmap, radar chart, and skill graph"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
