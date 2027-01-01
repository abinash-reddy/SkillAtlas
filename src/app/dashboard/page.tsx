"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import {
  Users,
  Sparkles,
  Target,
  AlertTriangle,
  ArrowUpRight,
  Upload,
  RefreshCw,
} from "lucide-react";
import type { DashboardPayload } from "@/lib/types";
import { CountUp } from "@/components/CountUp";
import { PageSkeleton } from "@/components/LoadingSkeleton";
import { cn, getHeatCellColor, getScoreTone } from "@/lib/utils";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load dashboard metrics.");
      const json = (await res.json()) as DashboardPayload;
      setData(json);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  if (loading) return <PageSkeleton />;

  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="glass-card rounded-2xl p-10 border border-[#DC2626]/30">
          <AlertTriangle className="w-10 h-10 text-[#DC2626] mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#141926]">
            Unable to load dashboard
          </h2>
          <p className="text-sm text-[#5C6478] mt-2">{error}</p>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="gradient-btn mt-5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const criticalGapTotal = data.biggestGaps.reduce(
    (sum, g) => sum + g.criticalCount,
    0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#0D9488]">
            Workforce Overview
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141926] mt-1">
            Team Skill Dashboard
          </h1>
          <p className="text-sm text-[#5C6478] mt-1">
            Live coverage, proficiency distribution, and priority gaps across{" "}
            <span className="font-mono text-[#141926]">
              {data.totalEmployees}
            </span>{" "}
            mapped employees.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="px-3.5 py-2 rounded-xl border border-[#E4DFD5] bg-white text-sm text-[#374151] hover:border-[#1E40AF]/35 inline-flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <Link
            href="/employees?upload=1"
            className="gradient-btn px-4 py-2 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Add Employee
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Employees",
            value: data.totalEmployees,
            suffix: "",
            icon: Users,
            accent: "#1E40AF",
            sub: `${data.totalRoles} role profiles active`,
          },
          {
            label: "Unique Skills Mapped",
            value: data.totalUniqueSkills,
            suffix: "",
            icon: Sparkles,
            accent: "#0D9488",
            sub: "Across 7 taxonomy categories",
          },
          {
            label: "Avg Role Readiness",
            value: data.averageRoleReadiness,
            suffix: "%",
            icon: Target,
            accent: "#0284C7",
            sub: "Benchmark vs. current level",
          },
          {
            label: "Critical Gap Flags",
            value: criticalGapTotal,
            suffix: "",
            icon: AlertTriangle,
            accent: "#D97706",
            sub: `${data.biggestGaps.length} recurring team gaps`,
          },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="glass-card glass-card-hover rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#5C6478] font-medium">
                  {kpi.label}
                </span>
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center border"
                  style={{
                    backgroundColor: `${kpi.accent}1A`,
                    borderColor: `${kpi.accent}45`,
                    color: kpi.accent,
                  }}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 text-3xl font-bold text-[#141926]">
                <CountUp end={kpi.value} suffix={kpi.suffix} />
              </div>
              <p className="mt-1 text-xs text-[#5C6478]">{kpi.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Skills */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#141926]">
                Top Team Skills
              </h2>
              <p className="text-xs text-[#5C6478]">
                Number of employees holding each normalized skill
              </p>
            </div>
            <Link
              href="/employees"
              className="text-xs text-[#0D9488] hover:underline inline-flex items-center gap-1"
            >
              View roster <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.topSkills.slice(0, 8)}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <XAxis
                  type="number"
                  stroke="#5C6478"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={130}
                  stroke="#374151"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(30,64,175,0.07)" }}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E4DFD5",
                    borderRadius: "12px",
                    color: "#141926",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" name="Employees" radius={[0, 8, 8, 0]} animationDuration={500}>
                  {data.topSkills.slice(0, 8).map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={idx % 2 === 0 ? "#1E40AF" : "#0D9488"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skills by Category */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="font-display text-lg font-semibold text-[#141926]">
              Skills by Category
            </h2>
            <p className="text-xs text-[#5C6478]">
              Distribution across the 7 SkillAtlas taxonomy domains
            </p>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.skillsByCategory}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  animationDuration={500}
                >
                  {data.skillsByCategory.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E4DFD5",
                    borderRadius: "12px",
                    color: "#141926",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {data.skillsByCategory.map((cat) => (
              <div
                key={cat.category}
                className="flex items-center justify-between rounded-lg bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
              >
                <span className="inline-flex items-center gap-2 text-[#374151] truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.category}
                </span>
                <span className="font-mono text-[#141926]">{cat.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Biggest Team Gaps + Readiness */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#141926]">
                Biggest Team Gaps
              </h2>
              <p className="text-xs text-[#5C6478]">
                Missing or weak skills impacting target role readiness
              </p>
            </div>
            <Link
              href="/chat"
              className="text-xs text-[#D97706] hover:underline inline-flex items-center gap-1"
            >
              Ask AI <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data.biggestGaps.length === 0 ? (
            <p className="text-sm text-[#5C6478] py-8 text-center">
              No gaps detected across current employee profiles.
            </p>
          ) : (
            <div className="space-y-3">
              {data.biggestGaps.map((g) => (
                <div
                  key={g.skill}
                  className="rounded-xl bg-[#FAF8F4] border border-[#EAE5DB] p-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm text-[#141926]">
                        {g.skill}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F3F0E9] text-[#5C6478]">
                        {g.category}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C6478] mt-1">
                      Affects{" "}
                      <span className="font-mono text-[#141926]">
                        {g.affectedEmployees}
                      </span>{" "}
                      employee{g.affectedEmployees === 1 ? "" : "s"} · Avg gap{" "}
                      <span className="font-mono text-[#D97706]">
                        -{g.avgGap} lv
                      </span>
                    </p>
                  </div>
                  {g.criticalCount > 0 ? (
                    <span className="shrink-0 text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#DC2626]/15 text-[#DC2626] border border-[#DC2626]/30">
                      {g.criticalCount} critical
                    </span>
                  ) : (
                    <span className="shrink-0 text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#D97706]/15 text-[#D97706] border border-[#D97706]/30">
                      Upskill
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Readiness Ranking */}
        <div className="lg:col-span-6 glass-card rounded-2xl p-6">
          <div className="mb-5">
            <h2 className="font-display text-lg font-semibold text-[#141926]">
              Role Readiness Snapshot
            </h2>
            <p className="text-xs text-[#5C6478]">
              Each team member&apos;s current score for their assigned target role
            </p>
          </div>
          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {data.readinessDistribution.map((item, idx) => {
              const tone = getScoreTone(item.readiness);
              return (
                <div key={item.name + idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#141926] font-medium">
                      {item.name}{" "}
                      <span className="text-[#5C6478] font-normal">
                        · {item.targetRole}
                      </span>
                    </span>
                    <span className={cn("font-mono font-semibold", tone.text)}>
                      {Math.round(item.readiness)}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#ECE7DD] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, item.readiness)}%` }}
                      transition={{ duration: 0.7, delay: idx * 0.03 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: tone.hex }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Team Skill Heatmap */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#141926]">
              Team Skill Heatmap
            </h2>
            <p className="text-xs text-[#5C6478]">
              Employees × top skills (proficiency 0–5). Click any name to open their full profile.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-[#5C6478]">
            <span>0</span>
            {[0, 1, 2, 3, 4, 5].map((lv) => (
              <span
                key={lv}
                title={`Level ${lv}`}
                className="w-4 h-4 rounded-sm border border-[#E4DFD5]"
                style={{ backgroundColor: getHeatCellColor(lv) }}
              />
            ))}
            <span>5</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-1.5 min-w-[780px]">
            <thead>
              <tr>
                <th className="text-left text-xs font-medium text-[#5C6478] pb-2 pr-3 sticky left-0 bg-white/95">
                  Employee
                </th>
                {data.heatmap.skills.map((skill) => (
                  <th
                    key={skill}
                    className="text-center text-[11px] font-medium text-[#374151] pb-2 px-1 max-w-[92px] truncate"
                    title={skill}
                  >
                    {skill.length > 12 ? `${skill.slice(0, 11)}…` : skill}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.heatmap.rows.map((row) => (
                <tr key={row.employeeId}>
                  <td className="pr-3 py-1 whitespace-nowrap sticky left-0 bg-white/95">
                    <Link
                      href={`/employees/${row.employeeId}`}
                      className="text-sm font-medium text-[#141926] hover:text-[#0D9488] transition-colors"
                    >
                      {row.employeeName}
                    </Link>
                    <p className="text-[11px] text-[#5C6478] leading-tight">
                      {row.title}
                    </p>
                  </td>
                  {data.heatmap.skills.map((skill) => {
                    const lv = row.scores[skill] ?? 0;
                    return (
                      <td key={skill} className="p-0">
                        <Link
                          href={`/employees/${row.employeeId}`}
                          title={`${row.employeeName} · ${skill}: ${lv}/5`}
                          className="h-9 rounded-lg border border-[#ECE7DD] flex items-center justify-center font-mono text-xs transition-transform hover:scale-105 hover:border-[#1E40AF]/40"
                          style={{
                            backgroundColor: getHeatCellColor(lv),
                            color: lv >= 3 ? "#FFFFFF" : lv > 0 ? "#141926" : "#9CA3AF",
                            fontWeight: lv >= 3 ? 700 : 500,
                          }}
                        >
                          {lv === 0 ? "–" : lv}
                        </Link>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
