"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from "recharts";
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Trash2,
  Route,
  Target,
  Sparkles,
  BookOpen,
} from "lucide-react";
import {
  SKILL_CATEGORIES,
  type EmployeeProfile,
} from "@/lib/types";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { SkillGraphFlow } from "@/components/SkillGraphFlow";
import { AgentTracePanel } from "@/components/AgentTracePanel";
import { PageSkeleton } from "@/components/LoadingSkeleton";
import {
  CATEGORY_COLORS,
  cn,
  getPriorityTone,
  getScoreTone,
} from "@/lib/utils";

export default function EmployeeProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [employee, setEmployee] = useState<EmployeeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/employees/${params.id}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Employee profile not found.");
        const json = (await res.json()) as { employee: EmployeeProfile };
        setEmployee(json.employee);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load employee."
        );
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [params.id]);

  const radarData = useMemo(() => {
    if (!employee) return [];
    const buckets = new Map<string, { sum: number; count: number }>();
    for (const sk of employee.skills) {
      const b = buckets.get(sk.category) ?? { sum: 0, count: 0 };
      b.sum += sk.proficiency;
      b.count += 1;
      buckets.set(sk.category, b);
    }
    return SKILL_CATEGORIES.map((category) => {
      const b = buckets.get(category);
      const score = b ? Number((b.sum / b.count).toFixed(1)) : 0;
      return {
        category: category === "Soft Skills" ? "Soft" : category,
        fullCategory: category,
        score,
      };
    });
  }, [employee]);

  const handleDelete = async () => {
    if (!employee) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/employees/${employee.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/employees");
      }
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageSkeleton />;

  if (error || !employee) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="glass-card rounded-2xl p-10">
          <AlertTriangle className="w-10 h-10 text-[#DC2626] mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#141926]">
            {error ?? "Employee not found"}
          </h2>
          <Link
            href="/employees"
            className="gradient-btn mt-5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Employees
          </Link>
        </div>
      </div>
    );
  }

  const readiness = Math.round(employee.gapAnalysis?.overallReadiness ?? 0);
  const tone = getScoreTone(readiness);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Breadcrumb + Delete */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/employees"
          className="text-sm text-[#5C6478] hover:text-[#1E40AF] inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Employees
        </Link>
        <button
          type="button"
          onClick={() => void handleDelete()}
          disabled={deleting}
          className="px-3.5 py-2 rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/10 text-[#DC2626] hover:bg-[#DC2626]/20 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          {deleting ? "Removing..." : "Remove"}
        </button>
      </div>

      {/* Hero Profile Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-[#1E40AF]/25 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <EmployeeAvatar
            name={employee.name}
            gradient={employee.avatarGradient}
            size="lg"
          />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141926]">
                {employee.name}
              </h1>
              <span className="text-[11px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-[#1E40AF]/20 text-[#1E40AF] border border-[#1E40AF]/35">
                {employee.sourceType}
              </span>
            </div>
            <p className="text-sm text-[#374151]">
              {employee.title} ·{" "}
              <span className="text-[#0D9488]">{employee.department}</span>
            </p>
            <p className="text-sm text-[#5C6478] max-w-2xl leading-relaxed">
              {employee.summary}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0 rounded-2xl border border-[#E4DFD5] bg-[#F3F0E9] p-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#5C6478]">
              Target Role Readiness
            </p>
            <p className="text-sm font-semibold text-[#141926] mt-0.5">
              {employee.gapAnalysis?.targetRoleName}
            </p>
            <p className="text-xs text-[#5C6478] mt-0.5">
              {employee.gapAnalysis?.gaps.length ?? 0} gap
              {employee.gapAnalysis?.gaps.length === 1 ? "" : "s"} identified
            </p>
          </div>
          <div
            className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center border font-mono text-xl font-bold",
              tone.bg,
              tone.text,
              tone.border
            )}
          >
            {readiness}%
          </div>
        </div>
      </div>

      {/* Radar Chart + Role Fits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-card rounded-2xl p-6">
          <div className="mb-3">
            <h2 className="font-display text-lg font-semibold text-[#141926]">
              Skill Radar
            </h2>
            <p className="text-xs text-[#5C6478]">
              Average proficiency (0–5) across taxonomy categories
            </p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="#E4DFD5" />
                <PolarAngleAxis
                  dataKey="category"
                  tick={{ fill: "#374151", fontSize: 11 }}
                />
                <PolarRadiusAxis
                  domain={[0, 5]}
                  tickCount={6}
                  tick={{ fill: "#5C6478", fontSize: 10 }}
                  axisLine={false}
                />
                <Radar
                  name="Proficiency"
                  dataKey="score"
                  stroke="#0D9488"
                  fill="#1E40AF"
                  fillOpacity={0.4}
                  strokeWidth={2}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E4DFD5",
                    borderRadius: "12px",
                    color: "#141926",
                    fontSize: "12px",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Role Fit Scores */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-[#0D9488]" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#141926]">
                Role-Fit Scores
              </h2>
              <p className="text-xs text-[#5C6478]">
                Weighted alignment against all role profiles (0–100)
              </p>
            </div>
          </div>
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {employee.roleFits.map((fit) => {
              const t = getScoreTone(fit.score);
              return (
                <div
                  key={fit.roleId}
                  className={cn(
                    "rounded-xl p-3 border",
                    fit.roleId === employee.targetRoleId
                      ? "bg-[#1E40AF]/10 border-[#1E40AF]/40"
                      : "bg-[#FCFBF8] border-[#EAE5DB]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-[#141926]">
                      {fit.roleName}
                      {fit.roleId === employee.targetRoleId && (
                        <span className="ml-2 text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#0D9488]/20 text-[#0D9488]">
                          Target
                        </span>
                      )}
                    </span>
                    <span className={cn("font-mono font-bold", t.text)}>
                      {Math.round(fit.score)} / 100
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#ECE7DD] overflow-hidden mt-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, fit.score)}%` }}
                      transition={{ duration: 0.7 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: t.hex }}
                    />
                  </div>
                  <p className="text-[11px] text-[#5C6478] mt-1.5">
                    {fit.rationale}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive React Flow Graph */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#141926]">
              Interactive Skill Graph
            </h2>
            <p className="text-xs text-[#5C6478]">
              Employee → Normalized Skills → Role Fit Scores. Drag nodes, zoom,
              and pan to explore connections.
            </p>
          </div>
          <span className="text-[11px] font-mono text-[#0F766E] bg-[#0D9488]/12 border border-[#0D9488]/30 px-2.5 py-1 rounded-full self-start">
            React Flow
          </span>
        </div>
        <SkillGraphFlow employee={employee} />
      </div>

      {/* Proficiency Bars + Gaps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-card rounded-2xl p-6">
          <div className="mb-4">
            <h2 className="font-display text-lg font-semibold text-[#141926]">
              Normalized Skills &amp; Evidence
            </h2>
            <p className="text-xs text-[#5C6478]">
              Proficiency rated 1–5 with source evidence quotes
            </p>
          </div>
          <div className="space-y-4">
            {employee.skills.map((sk) => {
              const color = CATEGORY_COLORS[sk.category] ?? "#1E40AF";
              return (
                <div
                  key={sk.name}
                  className="rounded-xl bg-[#FCFBF8] border border-[#ECE7DD] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-medium text-[#141926] truncate">
                        {sk.name}
                      </span>
                      <span
                        className="text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: `${color}22`,
                          color,
                        }}
                      >
                        {sk.category}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-white shrink-0">
                      {sk.proficiency} / 5
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#ECE7DD] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(sk.proficiency / 5) * 100}%` }}
                      transition={{ duration: 0.65 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                  <p className="text-[11px] text-[#5C6478] mt-2 italic">
                    &ldquo;{sk.evidence}&rdquo;
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ranked Gap Analysis */}
        <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#D97706]" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#141926]">
                Skill Gaps for {employee.gapAnalysis?.targetRoleName}
              </h2>
              <p className="text-xs text-[#5C6478]">
                {employee.gapAnalysis?.summary}
              </p>
            </div>
          </div>

          {employee.gapAnalysis?.gaps.length === 0 ? (
            <div className="rounded-xl bg-[#0D9488]/10 border border-[#0D9488]/30 p-6 text-center">
              <CheckCircle2 className="w-8 h-8 text-[#0D9488] mx-auto mb-2" />
              <p className="text-sm font-medium text-[#141926]">
                All target role requirements met!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {employee.gapAnalysis.gaps.map((g) => (
                <div
                  key={g.skill}
                  className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD5] p-4"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-medium text-sm text-[#141926]">
                      {g.skill}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full border",
                        getPriorityTone(g.priority)
                      )}
                    >
                      {g.priority}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-4 text-xs font-mono text-[#374151]">
                    <span>Current: Lv.{g.currentLevel}</span>
                    <span>Required: Lv.{g.requiredLevel}</span>
                    <span className="text-[#D97706]">Gap: -{g.gap}</span>
                  </div>
                  <p className="text-xs text-[#5C6478] mt-2 leading-relaxed">
                    {g.reason}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Learning Path Timeline */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0D9488]/15 border border-[#0D9488]/35 flex items-center justify-center text-[#0D9488]">
              <Route className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#141926]">
                Personalized Learning Path
              </h2>
              <p className="text-xs text-[#5C6478]">
                {employee.learningPath.objective}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#0F766E] bg-[#0D9488]/12 border border-[#0D9488]/30 px-3 py-1 rounded-full self-start">
            <Clock className="w-3.5 h-3.5" />
            {employee.learningPath.durationWeeks} weeks
          </span>
        </div>

        <ol className="relative space-y-4 border-l border-[#1E40AF]/35 ml-3 pl-6">
          {employee.learningPath.weeks.map((wk) => (
            <li key={wk.week} className="relative">
              <span className="absolute -left-[33px] top-4 w-4 h-4 rounded-full bg-white border-2 border-[#0D9488] shadow-[0_0_12px_rgba(13,148,136,0.35)]" />
              <div className="rounded-2xl bg-[#FAF8F4] border border-[#E4DFD5] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#0D9488]">
                      Week {wk.week}
                    </span>
                    <h3 className="font-display text-base font-semibold text-[#141926]">
                      {wk.title}
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-[#5C6478] bg-[#F3F0E9] px-2.5 py-1 rounded-lg">
                    ~{wk.estimatedHours} hrs
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {wk.focusSkills.map((fs) => (
                    <span
                      key={fs}
                      className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#1E40AF]/20 text-[#1E40AF] border border-[#1E40AF]/35"
                    >
                      {fs}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                  <div className="rounded-xl bg-[#FAF8F4] p-3 border border-[#ECE7DD]">
                    <p className="text-[11px] font-medium text-[#374151] flex items-center gap-1.5 mb-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#1E40AF]" />
                      Topics
                    </p>
                    <ul className="space-y-1 text-xs text-[#5C6478]">
                      {wk.topics.map((t) => (
                        <li key={t}>• {t}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#FAF8F4] p-3 border border-[#ECE7DD]">
                    <p className="text-[11px] font-medium text-[#374151] flex items-center gap-1.5 mb-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#0D9488]" />
                      Practice Project
                    </p>
                    <p className="text-xs text-[#5C6478] leading-relaxed">
                      {wk.practiceProject}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF8F4] p-3 border border-[#ECE7DD]">
                    <p className="text-[11px] font-medium text-[#374151] flex items-center gap-1.5 mb-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#D97706]" />
                      Milestone
                    </p>
                    <p className="text-xs text-[#5C6478] leading-relaxed">
                      {wk.milestone}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Persisted Agent Trace (for AI-analyzed uploads) */}
      {employee.agentTrace && employee.agentTrace.length > 0 && (
        <AgentTracePanel steps={employee.agentTrace} />
      )}
    </div>
  );
}
