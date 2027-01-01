"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Upload,
  FileText,
  Table2,
  ClipboardPaste,
  X,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Filter,
} from "lucide-react";
import type {
  AgentStreamEvent,
  AgentTraceStep,
  EmployeeProfile,
  RoleProfile,
} from "@/lib/types";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { AgentTracePanel } from "@/components/AgentTracePanel";
import { SkeletonCard } from "@/components/LoadingSkeleton";
import { cn, getScoreTone } from "@/lib/utils";

const INITIAL_TRACE: AgentTraceStep[] = [
  {
    step: 1,
    key: "extract",
    label: "Skill Extractor",
    preferredProvider: "gemini",
    providerUsed: null,
    modelUsed: null,
    status: "pending",
    durationMs: 0,
  },
  {
    step: 2,
    key: "normalize",
    label: "Skill Normalizer",
    preferredProvider: "gemini",
    providerUsed: null,
    modelUsed: null,
    status: "pending",
    durationMs: 0,
  },
  {
    step: 3,
    key: "match",
    label: "Role Matcher",
    preferredProvider: "groq",
    providerUsed: null,
    modelUsed: null,
    status: "pending",
    durationMs: 0,
  },
  {
    step: 4,
    key: "gap",
    label: "Gap Analyzer",
    preferredProvider: "groq",
    providerUsed: null,
    modelUsed: null,
    status: "pending",
    durationMs: 0,
  },
  {
    step: 5,
    key: "plan",
    label: "Learning Path Planner",
    preferredProvider: "gemini",
    providerUsed: null,
    modelUsed: null,
    status: "pending",
    durationMs: 0,
  },
];

const SAMPLE_RESUME = `Jordan Vance — Senior Cloud & Backend Engineer
Location: Austin, TX | Department: Platform Engineering

Summary:
6+ years building distributed TypeScript/Node.js APIs and cloud-native infrastructure on AWS and Kubernetes. Passionate about reliability, developer tooling, and mentoring engineers.

Experience:
- Lead migration of 18 legacy EC2 services onto Amazon EKS (Kubernetes) using Terraform modules, reducing monthly infrastructure spend by 28%.
- Designed event-driven Node.js and PostgreSQL billing microservices processing 6,500 requests/second with strict TypeScript and Zod validation.
- Built CI/CD pipelines with GitHub Actions, Docker multi-stage builds, and OpenTelemetry/Grafana observability dashboards.
- Mentored 4 junior engineers and led quarterly architecture design reviews with product leadership.

Skills: TypeScript, Node.js, PostgreSQL, AWS, Kubernetes, Terraform, Docker, CI/CD Pipelines, Observability, System Design, Stakeholder Communication.`;

function EmployeesContent() {
  const searchParams = useSearchParams();
  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
  const [roles, setRoles] = useState<RoleProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");

  // Upload drawer state
  const [showUpload, setShowUpload] = useState(
    searchParams.get("upload") === "1"
  );
  const [inputMode, setInputMode] = useState<"file" | "paste">("paste");
  const [rawText, setRawText] = useState("");
  const [sourceType, setSourceType] = useState<"pdf" | "csv" | "text">("text");
  const [fileName, setFileName] = useState<string | null>(null);
  const [targetRoleId, setTargetRoleId] = useState("cloud-architect");
  const [overrideName, setOverrideName] = useState("");
  const [isParsing, setIsParsing] = useState(false);

  // Agent execution state
  const [isRunning, setIsRunning] = useState(false);
  const [trace, setTrace] = useState<AgentTraceStep[]>(INITIAL_TRACE);
  const [agentError, setAgentError] = useState<{
    message: string;
    details?: string;
  } | null>(null);
  const [createdEmployee, setCreatedEmployee] =
    useState<EmployeeProfile | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [empRes, roleRes] = await Promise.all([
        fetch("/api/employees", { cache: "no-store" }),
        fetch("/api/roles", { cache: "no-store" }),
      ]);
      const empJson = (await empRes.json()) as { employees: EmployeeProfile[] };
      const roleJson = (await roleRes.json()) as { roles: RoleProfile[] };
      setEmployees(empJson.employees ?? []);
      setRoles(roleJson.roles ?? []);
      if (roleJson.roles?.length && !targetRoleId) {
        setTargetRoleId(roleJson.roles[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
    if (searchParams.get("upload") === "1") {
      setShowUpload(true);
    }
  }, [searchParams]);

  const departments = useMemo(() => {
    return Array.from(new Set(employees.map((e) => e.department))).sort();
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter((e) => {
      if (departmentFilter !== "all" && e.department !== departmentFilter) {
        return false;
      }
      if (roleFilter !== "all" && e.targetRoleId !== roleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.skills.some((s) => s.name.toLowerCase().includes(q))
      );
    });
  }, [employees, query, departmentFilter, roleFilter]);

  const handleFileUpload = async (file: File) => {
    setIsParsing(true);
    setAgentError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload/parse", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        text?: string;
        sourceType?: "pdf" | "csv" | "text";
        fileName?: string;
        error?: string;
      };
      if (!res.ok || !json.text) {
        throw new Error(json.error ?? "Failed to parse uploaded file.");
      }
      setRawText(json.text);
      setSourceType(json.sourceType ?? "text");
      setFileName(json.fileName ?? file.name);
    } catch (err) {
      setAgentError({
        message: err instanceof Error ? err.message : "File parsing failed.",
      });
    } finally {
      setIsParsing(false);
    }
  };

  const handleRunAgent = async () => {
    if (rawText.trim().length < 20) {
      setAgentError({
        message:
          "Please upload a PDF/CSV or paste at least 20 characters of employee data.",
      });
      return;
    }

    setIsRunning(true);
    setAgentError(null);
    setCreatedEmployee(null);
    setTrace(INITIAL_TRACE.map((s) => ({ ...s, status: "pending", durationMs: 0 })));

    try {
      const res = await fetch("/api/agent/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText,
          sourceType,
          targetRoleId,
          overrideName: overrideName.trim() || undefined,
        }),
      });

      if (!res.ok || !res.body) {
        const errJson = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errJson.error ?? "Failed to start AI agent stream.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";

        for (const chunk of parts) {
          const line = chunk.trim();
          if (!line.startsWith("data:")) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          const evt = JSON.parse(jsonStr) as AgentStreamEvent;

          if (evt.type === "step_start" || evt.type === "step_complete") {
            setTrace((prev) =>
              prev.map((s) => (s.step === evt.step.step ? evt.step : s))
            );
          } else if (evt.type === "step_error") {
            setTrace((prev) =>
              prev.map((s) => (s.step === evt.step.step ? evt.step : s))
            );
          } else if (evt.type === "complete") {
            setTrace(evt.trace);
            setCreatedEmployee(evt.employee);
            setEmployees((prev) => [evt.employee, ...prev]);
          } else if (evt.type === "error") {
            setAgentError({ message: evt.message, details: evt.details });
          }
        }
      }
    } catch (err) {
      setAgentError({
        message:
          err instanceof Error
            ? err.message
            : "Something went wrong while running the SkillAtlas agent.",
      });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#1E40AF]">
            Talent Directory
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141926] mt-1">
            Employees
          </h1>
          <p className="text-sm text-[#5C6478] mt-1">
            Search, filter, or upload a resume PDF, CSV, or raw profile to run
            the live 5-step AI skill agent.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUpload((v) => !v)}
          className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 self-start sm:self-auto"
        >
          {showUpload ? (
            <>
              <X className="w-4 h-4" />
              Close Upload Panel
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Upload &amp; Analyze
            </>
          )}
        </button>
      </div>

      {/* Upload & Live Agent Trace Panel */}
      <AnimatePresence>
        {showUpload && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="glass-card rounded-3xl p-6 border border-[#1E40AF]/35 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Input Form */}
              <div className="lg:col-span-7 space-y-5">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#141926]">
                      Run SkillAtlas Agent
                    </h2>
                    <p className="text-xs text-[#5C6478] mt-0.5">
                      Upload a PDF resume, CSV sheet, or paste text to map a new
                      employee.
                    </p>
                  </div>
                  <div className="flex rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-1">
                    <button
                      type="button"
                      onClick={() => setInputMode("paste")}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors",
                        inputMode === "paste"
                          ? "bg-[#1E40AF] text-white"
                          : "text-[#5C6478] hover:text-[#141926]"
                      )}
                    >
                      <ClipboardPaste className="w-3.5 h-3.5" />
                      Paste Text
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMode("file")}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors",
                        inputMode === "file"
                          ? "bg-[#1E40AF] text-white"
                          : "text-[#5C6478] hover:text-[#141926]"
                      )}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      PDF / CSV
                    </button>
                  </div>
                </div>

                {inputMode === "file" ? (
                  <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#1E40AF]/40 bg-[#FAF8F4] hover:border-[#0D9488]/60 transition-colors p-8 cursor-pointer text-center">
                    <div className="w-12 h-12 rounded-2xl bg-[#1E40AF]/15 border border-[#1E40AF]/35 flex items-center justify-center mb-3 text-[#0D9488]">
                      {fileName?.endsWith(".csv") ? (
                        <Table2 className="w-6 h-6" />
                      ) : (
                        <Upload className="w-6 h-6" />
                      )}
                    </div>
                    <p className="text-sm font-medium text-[#141926]">
                      {isParsing
                        ? "Parsing uploaded file..."
                        : fileName
                          ? `Loaded: ${fileName}`
                          : "Drop a PDF resume, CSV, or TXT file here"}
                    </p>
                    <p className="text-xs text-[#5C6478] mt-1">
                      Parsed server-side with pdf-parse &amp; papaparse
                    </p>
                    <input
                      type="file"
                      accept=".pdf,.csv,.txt,.md"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleFileUpload(file);
                      }}
                    />
                  </label>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label htmlFor="resume-text" className="text-xs font-medium text-[#374151]">
                        Resume / Profile Text
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setRawText(SAMPLE_RESUME);
                          setSourceType("text");
                          setFileName(null);
                        }}
                        className="text-xs text-[#0D9488] hover:underline inline-flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" />
                        Load Sample Resume
                      </button>
                    </div>
                    <textarea
                      id="resume-text"
                      name="resumeText"
                      value={rawText}
                      onChange={(e) => {
                        setRawText(e.target.value);
                        setSourceType("text");
                      }}
                      rows={7}
                      placeholder="Paste employee resume, LinkedIn bio, or skills summary..."
                      className="w-full rounded-2xl border border-[#E4DFD5] bg-[#FAF8F4] px-4 py-3 text-sm text-[#141926] placeholder:text-[#5C6478]/60 focus:outline-none focus:border-[#1E40AF]/60"
                    />
                  </div>
                )}

                {rawText && inputMode === "file" && (
                  <div className="rounded-xl bg-[#F3F0E9] border border-[#E4DFD5] p-3 text-xs text-[#374151] max-h-28 overflow-y-auto font-mono">
                    {rawText.slice(0, 450)}
                    {rawText.length > 450 ? "…" : ""}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="target-role-select" className="block text-xs font-medium text-[#374151] mb-1.5">
                      Target Role
                    </label>
                    <select
                      id="target-role-select"
                      name="targetRoleId"
                      value={targetRoleId}
                      onChange={(e) => setTargetRoleId(e.target.value)}
                      className="w-full rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#141926] focus:outline-none focus:border-[#1E40AF]/60"
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id} className="bg-white">
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="override-name" className="block text-xs font-medium text-[#374151] mb-1.5">
                      Employee Name (optional override)
                    </label>
                    <input
                      id="override-name"
                      name="overrideName"
                      value={overrideName}
                      onChange={(e) => setOverrideName(e.target.value)}
                      placeholder="Auto-detected by Gemini"
                      className="w-full rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#141926] placeholder:text-[#5C6478]/60 focus:outline-none focus:border-[#1E40AF]/60"
                    />
                  </div>
                </div>

                {agentError && (
                  <div className="rounded-xl border border-[#DC2626]/40 bg-[#DC2626]/10 p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <p className="font-semibold text-[#DC2626]">
                        {agentError.message}
                      </p>
                      {agentError.details && (
                        <p className="text-[#141926]/75 font-mono break-words">
                          {agentError.details}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {createdEmployee && (
                  <div className="rounded-xl border border-[#0D9488]/40 bg-[#0D9488]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0" />
                      <div className="text-xs">
                        <p className="font-semibold text-[#141926]">
                          {createdEmployee.name} mapped &amp; saved!
                        </p>
                        <p className="text-[#374151]">
                          {createdEmployee.skills.length} skills ·{" "}
                          {Math.round(
                            createdEmployee.gapAnalysis.overallReadiness
                          )}
                          % readiness
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/employees/${createdEmployee.id}`}
                      className="px-3.5 py-2 rounded-lg bg-[#0D9488] text-white font-semibold text-xs inline-flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      Open Profile <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={isRunning || isParsing}
                    onClick={() => void handleRunAgent()}
                    className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Sparkles className="w-4 h-4" />
                    {isRunning ? "Running 5-Step Agent..." : "Analyze with AI Agent"}
                  </button>
                  <span className="text-xs text-[#5C6478]">
                    Uses real Gemini + Groq API routes (no mock responses)
                  </span>
                </div>
              </div>

              {/* Right: Live Agent Trace */}
              <div className="lg:col-span-5">
                <AgentTracePanel steps={trace} isRunning={isRunning} />
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5C6478] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="employee-search"
            name="employeeSearch"
            aria-label="Search employees"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by employee name, title, department, or skill..."
            className="w-full rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] pl-10 pr-4 py-2.5 text-sm text-[#141926] placeholder:text-[#5C6478]/60 focus:outline-none focus:border-[#1E40AF]/60"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-4 h-4 text-[#5C6478] hidden sm:block ml-1" />
          <select
            id="department-filter"
            name="departmentFilter"
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3 py-2.5 text-xs text-[#141926] focus:outline-none"
          >
            <option value="all" className="bg-white">
              All Departments
            </option>
            {departments.map((d) => (
              <option key={d} value={d} className="bg-white">
                {d}
              </option>
            ))}
          </select>
          <select
            id="role-filter"
            name="roleFilter"
            aria-label="Filter by target role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3 py-2.5 text-xs text-[#141926] focus:outline-none"
          >
            <option value="all" className="bg-white">
              All Target Roles
            </option>
            {roles.map((r) => (
              <option key={r.id} value={r.id} className="bg-white">
                {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Employee Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} className="h-52" />
          ))}
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#141926]">
            No matching employees found
          </p>
          <p className="text-sm text-[#5C6478] mt-1">
            Try clearing your search filters or upload a new employee resume.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEmployees.map((emp, idx) => {
            const readiness = Math.round(emp.gapAnalysis?.overallReadiness ?? 0);
            const tone = getScoreTone(readiness);
            const topSkills = [...emp.skills]
              .sort((a, b) => b.proficiency - a.proficiency)
              .slice(0, 4);

            return (
              <motion.div
                key={emp.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.03 }}
              >
                <Link
                  href={`/employees/${emp.id}`}
                  className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col h-full group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <EmployeeAvatar
                        name={emp.name}
                        gradient={emp.avatarGradient}
                        size="md"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display font-semibold text-base text-[#141926] truncate group-hover:text-[#0D9488] transition-colors">
                          {emp.name}
                        </h3>
                        <p className="text-xs text-[#5C6478] truncate">
                          {emp.title}
                        </p>
                        <p className="text-[11px] text-[#1E40AF] mt-0.5">
                          {emp.department}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 px-2.5 py-1 rounded-full text-xs font-mono font-semibold border",
                        tone.bg,
                        tone.text,
                        tone.border
                      )}
                    >
                      {readiness}%
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-[#5C6478] line-clamp-2 leading-relaxed">
                    {emp.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {topSkills.map((sk) => (
                      <span
                        key={sk.name}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-[#F3F0E9] border border-[#E4DFD5] text-[#141926]"
                      >
                        {sk.name}{" "}
                        <span className="font-mono text-[#0D9488]">
                          {sk.proficiency}
                        </span>
                      </span>
                    ))}
                    {emp.skills.length > 4 && (
                      <span className="text-[11px] px-2 py-1 rounded-lg text-[#5C6478]">
                        +{emp.skills.length - 4}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between text-xs border-t border-[#ECE7DD] mt-4">
                    <span className="text-[#5C6478] truncate">
                      Target:{" "}
                      <span className="text-[#141926]">
                        {emp.gapAnalysis?.targetRoleName}
                      </span>
                    </span>
                    <span className="text-[#0D9488] inline-flex items-center gap-1 shrink-0 font-medium">
                      Profile <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function EmployeesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          <SkeletonCard className="h-52" />
          <SkeletonCard className="h-52" />
          <SkeletonCard className="h-52" />
        </div>
      }
    >
      <EmployeesContent />
    </Suspense>
  );
}
