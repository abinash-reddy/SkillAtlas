"use client";

import { useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  Position,
} from "@xyflow/react";
import type { EmployeeProfile } from "@/lib/types";
import { CATEGORY_COLORS, getScoreTone } from "@/lib/utils";

export function SkillGraphFlow({ employee }: { employee: EmployeeProfile }) {
  const { nodes, edges } = useMemo(() => {
    const skills = employee.skills.slice(0, 10);
    const roles = employee.roleFits.slice(0, 5);

    const skillHeight = 68;
    const totalSkillSpan = Math.max(skills.length - 1, 1) * skillHeight;
    const centerY = totalSkillSpan / 2 + 40;

    const builtNodes: Node[] = [
      {
        id: "employee-root",
        position: { x: 20, y: centerY - 28 },
        sourcePosition: Position.Right,
        data: {
          label: (
            <div className="text-left px-1">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/80">
                Employee
              </div>
              <div className="font-display font-bold text-sm text-white">
                {employee.name}
              </div>
              <div className="text-[11px] text-white/80">{employee.title}</div>
            </div>
          ),
        },
        style: {
          background: "linear-gradient(135deg, #1E40AF, #0D9488)",
          border: "1.5px solid #1E40AF",
          borderRadius: 16,
          padding: "10px 14px",
          width: 210,
          boxShadow: "0 12px 28px rgba(30, 64, 175, 0.25)",
          color: "#FFFFFF",
        },
      },
    ];

    const builtEdges: Edge[] = [];

    skills.forEach((sk, idx) => {
      const id = `skill-${idx}`;
      const color = CATEGORY_COLORS[sk.category] ?? "#1E40AF";
      const y = 40 + idx * skillHeight;

      builtNodes.push({
        id,
        position: { x: 320, y },
        targetPosition: Position.Left,
        sourcePosition: Position.Right,
        data: {
          label: (
            <div className="flex items-center justify-between gap-2 w-full">
              <div className="min-w-0 text-left">
                <div className="text-xs font-semibold text-[#141926] truncate">
                  {sk.name}
                </div>
                <div className="text-[10px] font-medium" style={{ color }}>
                  {sk.category}
                </div>
              </div>
              <span
                className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-md shrink-0"
                style={{
                  backgroundColor: `${color}1A`,
                  color,
                }}
              >
                {sk.proficiency}/5
              </span>
            </div>
          ),
        },
        style: {
          background: "#FFFFFF",
          border: `1.5px solid ${color}66`,
          borderRadius: 12,
          padding: "7px 10px",
          width: 196,
          boxShadow: "0 4px 12px rgba(20, 25, 38, 0.06)",
          color: "#141926",
        },
      });

      builtEdges.push({
        id: `e-emp-${id}`,
        source: "employee-root",
        target: id,
        animated: sk.proficiency >= 4,
        style: {
          stroke: color,
          strokeWidth: sk.proficiency >= 4 ? 2.2 : 1.3,
          opacity: 0.72,
        },
      });
    });

    const roleSpacing = Math.max(108, totalSkillSpan / Math.max(roles.length - 1, 1));

    roles.forEach((role, rIdx) => {
      const id = `role-${rIdx}`;
      const tone = getScoreTone(role.score);
      const y = 40 + rIdx * roleSpacing;

      builtNodes.push({
        id,
        position: { x: 630, y },
        targetPosition: Position.Left,
        data: {
          label: (
            <div className="flex items-center justify-between gap-2 w-full">
              <div className="text-left min-w-0">
                <div className="text-[10px] font-mono text-[#5C6478] uppercase">
                  Role Fit
                </div>
                <div className="text-xs font-semibold text-[#141926] truncate">
                  {role.roleName}
                </div>
              </div>
              <span
                className="font-mono text-xs font-bold px-2 py-0.5 rounded-full shrink-0"
                style={{
                  backgroundColor: `${tone.hex}1A`,
                  color: tone.hex,
                }}
              >
                {Math.round(role.score)}%
              </span>
            </div>
          ),
        },
        style: {
          background: "#FFFFFF",
          border: `1.5px solid ${tone.hex}88`,
          borderRadius: 14,
          padding: "9px 12px",
          width: 215,
          boxShadow:
            rIdx === 0
              ? `0 8px 22px ${tone.hex}25`
              : "0 4px 12px rgba(20, 25, 38, 0.06)",
          color: "#141926",
        },
      });

      const matchedLower = new Set(role.matchedSkills.map((m) => m.toLowerCase()));
      let connected = false;
      skills.forEach((sk, sIdx) => {
        if (matchedLower.has(sk.name.toLowerCase())) {
          connected = true;
          builtEdges.push({
            id: `e-sk-${sIdx}-${id}`,
            source: `skill-${sIdx}`,
            target: id,
            style: {
              stroke: tone.hex,
              strokeWidth: 1.5,
              opacity: 0.55,
            },
          });
        }
      });

      if (!connected && skills.length > 0) {
        builtEdges.push({
          id: `e-fallback-${id}`,
          source: `skill-0`,
          target: id,
          style: { stroke: "#CBD5E1", strokeWidth: 1, strokeDasharray: "4 4" },
        });
      }
    });

    return { nodes: builtNodes, edges: builtEdges };
  }, [employee]);

  return (
    <div className="h-[460px] w-full rounded-2xl overflow-hidden border border-[#E4DFD5] bg-[#FAF8F4]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="rgba(30, 64, 175, 0.12)" gap={24} />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            if (node.id === "employee-root") return "#1E40AF";
            if (node.id.startsWith("role-")) return "#0D9488";
            return "#E15A3A";
          }}
          maskColor="rgba(247, 245, 240, 0.72)"
        />
      </ReactFlow>
    </div>
  );
}
