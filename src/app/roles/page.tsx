"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Plus,
  Save,
  Trash2,
  Edit3,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  SKILL_CATEGORIES,
  type RoleProfile,
  type RoleRequirement,
  type SkillCategory,
} from "@/lib/types";
import { SkeletonCard } from "@/components/LoadingSkeleton";
import { CATEGORY_COLORS } from "@/lib/utils";

const EMPTY_ROLE: RoleProfile = {
  id: "",
  name: "",
  department: "Engineering",
  description: "",
  color: "#1E40AF",
  requirements: [
    { skill: "", category: "Programming", requiredLevel: 4, weight: 2 },
  ],
};

export default function RolesPage() {
  const [roles, setRoles] = useState<RoleProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<RoleProfile | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadRoles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/roles", { cache: "no-store" });
      const json = (await res.json()) as { roles: RoleProfile[] };
      setRoles(json.roles ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRoles();
  }, []);

  const updateReq = (idx: number, patch: Partial<RoleRequirement>) => {
    if (!editing) return;
    const next = editing.requirements.map((r, i) =>
      i === idx ? { ...r, ...patch } : r
    );
    setEditing({ ...editing, requirements: next });
  };

  const addReq = () => {
    if (!editing) return;
    setEditing({
      ...editing,
      requirements: [
        ...editing.requirements,
        { skill: "", category: "Programming", requiredLevel: 3, weight: 2 },
      ],
    });
  };

  const removeReq = (idx: number) => {
    if (!editing || editing.requirements.length <= 1) return;
    setEditing({
      ...editing,
      requirements: editing.requirements.filter((_, i) => i !== idx),
    });
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    setFeedback(null);
    try {
      const cleaned = {
        ...editing,
        requirements: editing.requirements.filter((r) => r.skill.trim().length > 0),
      };
      if (!cleaned.name.trim() || !cleaned.description.trim() || cleaned.requirements.length === 0) {
        throw new Error("Please fill in role name, description, and at least one skill requirement.");
      }

      const url = isNew ? "/api/roles" : `/api/roles/${editing.id}`;
      const method = isNew ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleaned),
      });
      const json = (await res.json()) as { role?: RoleProfile; error?: string };
      if (!res.ok || !json.role) {
        throw new Error(json.error ?? "Failed to save role.");
      }
      await loadRoles();
      setEditing(null);
      setIsNew(false);
      setFeedback({
        type: "success",
        text: `Saved role profile "${json.role.name}".`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save role.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    const res = await fetch(`/api/roles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRoles((prev) => prev.filter((r) => r.id !== id));
      setFeedback({ type: "success", text: `Removed role "${name}".` });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#0D9488]">
            Role Benchmarks
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141926] mt-1">
            Target Role Profiles
          </h1>
          <p className="text-sm text-[#5C6478] mt-1">
            View and customize the skill requirement profiles used by the AI
            Role Matcher and Gap Analyzer.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setEditing({ ...EMPTY_ROLE });
            setFeedback(null);
          }}
          className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Role Profile
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm flex items-center gap-2 border ${
            feedback.type === "success"
              ? "bg-[#0D9488]/10 border-[#0D9488]/35 text-[#0D9488]"
              : "bg-[#DC2626]/10 border-[#DC2626]/35 text-[#DC2626]"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Editor Modal / Inline Card */}
      {editing && (
        <div className="glass-card rounded-3xl p-6 border border-[#1E40AF]/40 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#141926]">
              {isNew ? "Create Role Profile" : `Edit ${editing.name}`}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-2 rounded-lg text-[#5C6478] hover:text-[#1E40AF] hover:bg-[#F3F0E9]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[#374151] mb-1">
                Role Name
              </label>
              <input
                value={editing.name}
                onChange={(e) =>
                  setEditing({ ...editing, name: e.target.value })
                }
                placeholder="e.g., Security Engineer"
                className="w-full rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#1E40AF]/60"
              />
            </div>
            <div>
              <label className="block text-xs text-[#374151] mb-1">
                Department
              </label>
              <input
                value={editing.department}
                onChange={(e) =>
                  setEditing({ ...editing, department: e.target.value })
                }
                className="w-full rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#1E40AF]/60"
              />
            </div>
            <div>
              <label className="block text-xs text-[#374151] mb-1">
                Accent Color
              </label>
              <input
                type="color"
                value={editing.color}
                onChange={(e) =>
                  setEditing({ ...editing, color: e.target.value })
                }
                className="w-full h-[42px] rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-2 cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#374151] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              className="w-full rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#1E40AF]/60"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#141926]">
                Skill Requirements
              </h3>
              <button
                type="button"
                onClick={addReq}
                className="text-xs text-[#0D9488] hover:underline inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Requirement
              </button>
            </div>

            {editing.requirements.map((req, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-xl bg-[#FAF8F4] border border-[#ECE7DD] p-3"
              >
                <input
                  value={req.skill}
                  onChange={(e) => updateReq(idx, { skill: e.target.value })}
                  placeholder="Skill name"
                  className="sm:col-span-4 rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-xs text-white focus:outline-none"
                />
                <select
                  value={req.category}
                  onChange={(e) =>
                    updateReq(idx, {
                      category: e.target.value as SkillCategory,
                    })
                  }
                  className="sm:col-span-3 rounded-lg border border-[#E4DFD5] bg-white px-2.5 py-2 text-xs text-white focus:outline-none"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-white">
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={req.requiredLevel}
                  onChange={(e) =>
                    updateReq(idx, { requiredLevel: Number(e.target.value) })
                  }
                  className="sm:col-span-2 rounded-lg border border-[#E4DFD5] bg-white px-2.5 py-2 text-xs text-[#141926] font-mono focus:outline-none"
                >
                  {[1, 2, 3, 4, 5].map((lv) => (
                    <option key={lv} value={lv} className="bg-white">
                      Lv. {lv}
                    </option>
                  ))}
                </select>
                <select
                  value={req.weight}
                  onChange={(e) =>
                    updateReq(idx, { weight: Number(e.target.value) })
                  }
                  className="sm:col-span-2 rounded-lg border border-[#E4DFD5] bg-white px-2.5 py-2 text-xs text-[#141926] font-mono focus:outline-none"
                >
                  {[1, 2, 3].map((w) => (
                    <option key={w} value={w} className="bg-white">
                      Wt. {w}x
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => removeReq(idx)}
                  disabled={editing.requirements.length <= 1}
                  className="sm:col-span-1 p-2 rounded-lg text-[#5C6478] hover:text-[#DC2626] disabled:opacity-30 justify-self-end"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Role Profile"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 rounded-xl border border-[#E4DFD5] text-sm text-[#5C6478] hover:text-[#141926]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Roles Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} className="h-56" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {roles.map((role, idx) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              className="glass-card glass-card-hover rounded-2xl p-6 flex flex-col"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0"
                    style={{
                      backgroundColor: `${role.color}22`,
                      borderColor: `${role.color}55`,
                      color: role.color,
                    }}
                  >
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#141926]">
                      {role.name}
                    </h3>
                    <p className="text-xs text-[#5C6478]">{role.department}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setEditing({
                        ...role,
                        requirements: role.requirements.map((r) => ({ ...r })),
                      });
                    }}
                    className="p-2 rounded-lg border border-[#E4DFD5] text-[#374151] hover:border-[#1E40AF]/50 hover:text-[#1E40AF] transition-colors"
                    aria-label={`Edit ${role.name}`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(role.id, role.name)}
                    className="p-2 rounded-lg border border-[#E4DFD5] text-[#5C6478] hover:border-[#DC2626]/40 hover:text-[#DC2626] transition-colors"
                    aria-label={`Delete ${role.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-3 text-xs text-[#5C6478] leading-relaxed">
                {role.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {role.requirements.map((req) => {
                  const color = CATEGORY_COLORS[req.category] ?? "#1E40AF";
                  return (
                    <span
                      key={req.skill}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-[#FAF8F4] border border-[#E4DFD5] text-[#141926] inline-flex items-center gap-1.5"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      {req.skill}
                      <span className="font-mono text-[#0D9488]">
                        L{req.requiredLevel}
                      </span>
                    </span>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
