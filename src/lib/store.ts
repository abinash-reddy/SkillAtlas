import fs from "node:fs";
import path from "node:path";
import { createSeedDatabase } from "./seed";
import type {
  DashboardPayload,
  DatabaseSchema,
  EmployeeProfile,
  RoleProfile,
  SkillCategory,
} from "./types";
import { CATEGORY_COLORS } from "./utils";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "skillatlas-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

function ensureDataFile(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seeded = createSeedDatabase();
    writeDatabase(seeded);
    return seeded;
  }
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  const parsed = JSON.parse(raw) as DatabaseSchema;
  if (!Array.isArray(parsed.roles) || !Array.isArray(parsed.employees)) {
    const seeded = createSeedDatabase();
    writeDatabase(seeded);
    return seeded;
  }
  return parsed;
}

export function readDatabase(): DatabaseSchema {
  return ensureDataFile();
}

export function writeDatabase(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const payload: DatabaseSchema = {
    ...db,
    updatedAt: new Date().toISOString(),
  };
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), "utf-8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function getEmployees(): EmployeeProfile[] {
  return readDatabase().employees;
}

export function getEmployeeById(id: string): EmployeeProfile | undefined {
  return readDatabase().employees.find((e) => e.id === id);
}

export function upsertEmployee(employee: EmployeeProfile): EmployeeProfile {
  const db = readDatabase();
  const idx = db.employees.findIndex((e) => e.id === employee.id);
  if (idx >= 0) {
    db.employees[idx] = { ...employee, updatedAt: new Date().toISOString() };
  } else {
    db.employees.unshift(employee);
  }
  writeDatabase(db);
  return employee;
}

export function deleteEmployee(id: string): boolean {
  const db = readDatabase();
  const next = db.employees.filter((e) => e.id !== id);
  if (next.length === db.employees.length) return false;
  db.employees = next;
  writeDatabase(db);
  return true;
}

export function getRoles(): RoleProfile[] {
  return readDatabase().roles;
}

export function getRoleById(id: string): RoleProfile | undefined {
  return readDatabase().roles.find((r) => r.id === id);
}

export function upsertRole(role: RoleProfile): RoleProfile {
  const db = readDatabase();
  const idx = db.roles.findIndex((r) => r.id === role.id);
  if (idx >= 0) {
    db.roles[idx] = role;
  } else {
    db.roles.push(role);
  }
  writeDatabase(db);
  return role;
}

export function deleteRole(id: string): boolean {
  const db = readDatabase();
  const next = db.roles.filter((r) => r.id !== id);
  if (next.length === db.roles.length) return false;
  db.roles = next;
  writeDatabase(db);
  return true;
}

export function buildDashboardPayload(): DashboardPayload {
  const db = readDatabase();
  const { employees, roles } = db;

  const skillStats = new Map<
    string,
    { category: SkillCategory; count: number; totalProf: number }
  >();
  const categoryStats = new Map<
    SkillCategory,
    { count: number; totalProf: number }
  >();
  const gapStats = new Map<
    string,
    {
      category: SkillCategory;
      affectedEmployees: number;
      totalGap: number;
      criticalCount: number;
    }
  >();

  let readinessSum = 0;

  for (const emp of employees) {
    readinessSum += emp.gapAnalysis?.overallReadiness ?? 0;

    for (const skill of emp.skills) {
      const existing = skillStats.get(skill.name) ?? {
        category: skill.category,
        count: 0,
        totalProf: 0,
      };
      existing.count += 1;
      existing.totalProf += skill.proficiency;
      skillStats.set(skill.name, existing);

      const cat = categoryStats.get(skill.category) ?? {
        count: 0,
        totalProf: 0,
      };
      cat.count += 1;
      cat.totalProf += skill.proficiency;
      categoryStats.set(skill.category, cat);
    }

    for (const g of emp.gapAnalysis?.gaps ?? []) {
      const existing = gapStats.get(g.skill) ?? {
        category: g.category,
        affectedEmployees: 0,
        totalGap: 0,
        criticalCount: 0,
      };
      existing.affectedEmployees += 1;
      existing.totalGap += g.gap;
      if (g.priority === "Critical") existing.criticalCount += 1;
      gapStats.set(g.skill, existing);
    }
  }

  const topSkills = Array.from(skillStats.entries())
    .map(([name, s]) => ({
      name,
      category: s.category,
      count: s.count,
      avgProficiency: Number((s.totalProf / s.count).toFixed(1)),
    }))
    .sort((a, b) => b.count - a.count || b.avgProficiency - a.avgProficiency)
    .slice(0, 12);

  const biggestGaps = Array.from(gapStats.entries())
    .map(([skill, g]) => ({
      skill,
      category: g.category,
      affectedEmployees: g.affectedEmployees,
      avgGap: Number((g.totalGap / g.affectedEmployees).toFixed(1)),
      criticalCount: g.criticalCount,
    }))
    .sort(
      (a, b) =>
        b.criticalCount - a.criticalCount ||
        b.affectedEmployees - a.affectedEmployees ||
        b.avgGap - a.avgGap
    )
    .slice(0, 8);

  const skillsByCategory = Array.from(categoryStats.entries())
    .map(([category, c]) => ({
      category,
      count: c.count,
      avgProficiency: Number((c.totalProf / c.count).toFixed(1)),
      color: CATEGORY_COLORS[category] ?? "#7C5CFF",
    }))
    .sort((a, b) => b.count - a.count);

  const heatmapSkills = topSkills.slice(0, 10).map((s) => s.name);
  const heatmapRows = employees.map((emp) => {
    const scores: Record<string, number> = {};
    const empSkillMap = new Map(
      emp.skills.map((s) => [s.name.toLowerCase(), s.proficiency])
    );
    for (const sk of heatmapSkills) {
      scores[sk] = empSkillMap.get(sk.toLowerCase()) ?? 0;
    }
    return {
      employeeId: emp.id,
      employeeName: emp.name,
      title: emp.title,
      scores,
    };
  });

  const readinessDistribution = employees
    .map((emp) => ({
      name: emp.name.split(" ")[0],
      readiness: emp.gapAnalysis?.overallReadiness ?? 0,
      targetRole: emp.gapAnalysis?.targetRoleName ?? "Unassigned",
    }))
    .sort((a, b) => b.readiness - a.readiness);

  return {
    totalEmployees: employees.length,
    totalRoles: roles.length,
    totalUniqueSkills: skillStats.size,
    averageRoleReadiness:
      employees.length > 0 ? Math.round(readinessSum / employees.length) : 0,
    topSkills,
    biggestGaps,
    skillsByCategory,
    heatmap: {
      skills: heatmapSkills,
      rows: heatmapRows,
    },
    readinessDistribution,
  };
}
