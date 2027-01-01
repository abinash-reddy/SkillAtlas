import type {
  DatabaseSchema,
  EmployeeProfile,
  GapItem,
  LearningWeek,
  NormalizedSkill,
  RoleFitScore,
  RoleProfile,
  SkillCategory,
} from "./types";

export const SEED_ROLES: RoleProfile[] = [
  {
    id: "frontend-developer",
    name: "Frontend Developer",
    department: "Product Engineering",
    description:
      "Builds responsive, accessible, high-performance web interfaces with modern React, TypeScript, and design systems.",
    color: "#7C5CFF",
    requirements: [
      { skill: "TypeScript", category: "Programming", requiredLevel: 4, weight: 3 },
      { skill: "React", category: "Programming", requiredLevel: 5, weight: 3 },
      { skill: "Next.js", category: "Programming", requiredLevel: 4, weight: 2 },
      { skill: "CSS & Tailwind", category: "Programming", requiredLevel: 4, weight: 2 },
      { skill: "Testing (Playwright/Jest)", category: "Tools", requiredLevel: 3, weight: 2 },
      { skill: "UI/UX Design Systems", category: "Domain", requiredLevel: 3, weight: 2 },
      { skill: "Performance Optimization", category: "Domain", requiredLevel: 3, weight: 1 },
      { skill: "Stakeholder Communication", category: "Soft Skills", requiredLevel: 3, weight: 1 },
    ],
  },
  {
    id: "backend-developer",
    name: "Backend Developer",
    department: "Platform Engineering",
    description:
      "Designs reliable APIs, microservices, data models, and low-latency distributed systems powering core products.",
    color: "#6366F1",
    requirements: [
      { skill: "TypeScript", category: "Programming", requiredLevel: 4, weight: 2 },
      { skill: "Node.js", category: "Programming", requiredLevel: 4, weight: 3 },
      { skill: "Python", category: "Programming", requiredLevel: 3, weight: 2 },
      { skill: "PostgreSQL", category: "Data", requiredLevel: 4, weight: 3 },
      { skill: "REST & GraphQL APIs", category: "Programming", requiredLevel: 4, weight: 3 },
      { skill: "Docker", category: "Cloud", requiredLevel: 3, weight: 2 },
      { skill: "System Design", category: "Domain", requiredLevel: 4, weight: 2 },
      { skill: "Automated Testing", category: "Tools", requiredLevel: 3, weight: 1 },
    ],
  },
  {
    id: "data-engineer",
    name: "Data Engineer",
    department: "Data & Analytics",
    description:
      "Builds resilient ETL/ELT pipelines, lakehouse architectures, and high-trust analytical datasets at scale.",
    color: "#38BDF8",
    requirements: [
      { skill: "Python", category: "Programming", requiredLevel: 4, weight: 3 },
      { skill: "SQL", category: "Data", requiredLevel: 5, weight: 3 },
      { skill: "Apache Spark", category: "Data", requiredLevel: 4, weight: 2 },
      { skill: "dbt", category: "Data", requiredLevel: 4, weight: 2 },
      { skill: "Airflow", category: "Tools", requiredLevel: 4, weight: 2 },
      { skill: "AWS", category: "Cloud", requiredLevel: 4, weight: 2 },
      { skill: "Data Modeling", category: "Data", requiredLevel: 4, weight: 3 },
      { skill: "PostgreSQL", category: "Data", requiredLevel: 3, weight: 1 },
    ],
  },
  {
    id: "ml-engineer",
    name: "ML Engineer",
    department: "AI & Research",
    description:
      "Trains, evaluates, and deploys machine learning and LLM systems into production with strong observability.",
    color: "#A78BFA",
    requirements: [
      { skill: "Python", category: "Programming", requiredLevel: 5, weight: 3 },
      { skill: "PyTorch", category: "AI/ML", requiredLevel: 4, weight: 3 },
      { skill: "LLM & RAG", category: "AI/ML", requiredLevel: 4, weight: 3 },
      { skill: "MLOps", category: "AI/ML", requiredLevel: 4, weight: 2 },
      { skill: "SQL", category: "Data", requiredLevel: 3, weight: 2 },
      { skill: "Docker", category: "Cloud", requiredLevel: 3, weight: 2 },
      { skill: "Feature Engineering", category: "AI/ML", requiredLevel: 4, weight: 2 },
      { skill: "AWS", category: "Cloud", requiredLevel: 3, weight: 1 },
    ],
  },
  {
    id: "devops-engineer",
    name: "DevOps Engineer",
    department: "Infrastructure",
    description:
      "Automates CI/CD delivery, Kubernetes orchestration, infrastructure-as-code, and 24/7 service reliability.",
    color: "#2DD4BF",
    requirements: [
      { skill: "Kubernetes", category: "Cloud", requiredLevel: 4, weight: 3 },
      { skill: "Docker", category: "Cloud", requiredLevel: 5, weight: 3 },
      { skill: "Terraform", category: "Cloud", requiredLevel: 4, weight: 3 },
      { skill: "AWS", category: "Cloud", requiredLevel: 4, weight: 2 },
      { skill: "CI/CD Pipelines", category: "Tools", requiredLevel: 4, weight: 3 },
      { skill: "Observability", category: "Tools", requiredLevel: 4, weight: 2 },
      { skill: "Linux", category: "Tools", requiredLevel: 4, weight: 2 },
      { skill: "Incident Response", category: "Soft Skills", requiredLevel: 3, weight: 1 },
    ],
  },
  {
    id: "cloud-architect",
    name: "Cloud Architect",
    department: "Infrastructure",
    description:
      "Leads enterprise cloud migrations, multi-region resilience, FinOps governance, and zero-trust security architecture.",
    color: "#14B8A6",
    requirements: [
      { skill: "AWS", category: "Cloud", requiredLevel: 5, weight: 3 },
      { skill: "Kubernetes", category: "Cloud", requiredLevel: 4, weight: 2 },
      { skill: "Terraform", category: "Cloud", requiredLevel: 4, weight: 3 },
      { skill: "Cloud Security", category: "Cloud", requiredLevel: 4, weight: 3 },
      { skill: "System Design", category: "Domain", requiredLevel: 5, weight: 3 },
      { skill: "FinOps & Cost Optimization", category: "Domain", requiredLevel: 3, weight: 2 },
      { skill: "Stakeholder Communication", category: "Soft Skills", requiredLevel: 4, weight: 2 },
      { skill: "Observability", category: "Tools", requiredLevel: 3, weight: 1 },
    ],
  },
  {
    id: "qa-engineer",
    name: "QA Engineer",
    department: "Quality Engineering",
    description:
      "Safeguards product quality through automated end-to-end suites, load testing, and shift-left testing practices.",
    color: "#FBBF24",
    requirements: [
      { skill: "Testing (Playwright/Jest)", category: "Tools", requiredLevel: 5, weight: 3 },
      { skill: "Automated Testing", category: "Tools", requiredLevel: 4, weight: 3 },
      { skill: "TypeScript", category: "Programming", requiredLevel: 3, weight: 2 },
      { skill: "CI/CD Pipelines", category: "Tools", requiredLevel: 3, weight: 2 },
      { skill: "API Testing", category: "Tools", requiredLevel: 4, weight: 3 },
      { skill: "SQL", category: "Data", requiredLevel: 3, weight: 1 },
      { skill: "Attention to Detail", category: "Soft Skills", requiredLevel: 4, weight: 2 },
      { skill: "Performance Optimization", category: "Domain", requiredLevel: 3, weight: 1 },
    ],
  },
  {
    id: "product-manager",
    name: "Product Manager",
    department: "Product",
    description:
      "Defines product strategy, aligns cross-functional teams, validates customer outcomes, and ships high-impact roadmaps.",
    color: "#F472B6",
    requirements: [
      { skill: "Product Strategy", category: "Domain", requiredLevel: 5, weight: 3 },
      { skill: "Stakeholder Communication", category: "Soft Skills", requiredLevel: 5, weight: 3 },
      { skill: "User Research", category: "Domain", requiredLevel: 4, weight: 3 },
      { skill: "SQL", category: "Data", requiredLevel: 3, weight: 2 },
      { skill: "A/B Experimentation", category: "Data", requiredLevel: 4, weight: 2 },
      { skill: "Agile Leadership", category: "Soft Skills", requiredLevel: 4, weight: 2 },
      { skill: "UI/UX Design Systems", category: "Domain", requiredLevel: 3, weight: 1 },
      { skill: "LLM & RAG", category: "AI/ML", requiredLevel: 2, weight: 1 },
    ],
  },
];

function computeRoleFits(
  skills: NormalizedSkill[],
  roles: RoleProfile[]
): RoleFitScore[] {
  const skillMap = new Map<string, number>();
  for (const s of skills) {
    skillMap.set(s.name.toLowerCase(), s.proficiency);
  }

  return roles
    .map((role) => {
      let earned = 0;
      let total = 0;
      const matched: string[] = [];

      for (const req of role.requirements) {
        total += req.requiredLevel * req.weight;
        const current = skillMap.get(req.skill.toLowerCase()) ?? 0;
        const capped = Math.min(current, req.requiredLevel);
        earned += capped * req.weight;
        if (current >= Math.max(2, req.requiredLevel - 1)) {
          matched.push(req.skill);
        }
      }

      const score = total > 0 ? Math.round((earned / total) * 100) : 0;
      const rationale =
        score >= 80
          ? `Strong alignment with ${role.name} requirements across ${matched.length} core competencies.`
          : score >= 55
            ? `Solid foundation for ${role.name} with targeted upskilling needed in a few priority areas.`
            : `Emerging alignment with ${role.name}; best suited as a longer-term growth transition.`;

      return {
        roleId: role.id,
        roleName: role.name,
        score,
        rationale,
        matchedSkills: matched,
      };
    })
    .sort((a, b) => b.score - a.score);
}

function computeGaps(
  skills: NormalizedSkill[],
  role: RoleProfile
): {
  targetRoleId: string;
  targetRoleName: string;
  overallReadiness: number;
  summary: string;
  gaps: GapItem[];
} {
  const skillMap = new Map<string, number>();
  for (const s of skills) {
    skillMap.set(s.name.toLowerCase(), s.proficiency);
  }

  const gaps: GapItem[] = [];
  let earned = 0;
  let total = 0;

  for (const req of role.requirements) {
    const current = skillMap.get(req.skill.toLowerCase()) ?? 0;
    total += req.requiredLevel * req.weight;
    earned += Math.min(current, req.requiredLevel) * req.weight;

    if (current < req.requiredLevel) {
      const gap = req.requiredLevel - current;
      const weighted = gap * req.weight;
      const priority: GapItem["priority"] =
        current === 0 && req.weight >= 3
          ? "Critical"
          : weighted >= 6 || gap >= 3
            ? "Critical"
            : weighted >= 4 || gap >= 2
              ? "High"
              : req.weight >= 2
                ? "Medium"
                : "Low";
      gaps.push({
        skill: req.skill,
        category: req.category,
        requiredLevel: req.requiredLevel,
        currentLevel: current,
        gap,
        priority,
        reason:
          current === 0
            ? `Not yet demonstrated; required at level ${req.requiredLevel}/5 for ${role.name}.`
            : `Currently level ${current}/5; needs +${gap} level growth to reach the ${role.name} benchmark (${req.requiredLevel}/5).`,
      });
    }
  }

  const priorityRank = { Critical: 0, High: 1, Medium: 2, Low: 3 };
  gaps.sort(
    (a, b) =>
      priorityRank[a.priority] - priorityRank[b.priority] || b.gap - a.gap
  );

  const overallReadiness = total > 0 ? Math.round((earned / total) * 100) : 100;
  const summary =
    gaps.length === 0
      ? `Fully meets all benchmark requirements for ${role.name}. Focus on mentorship and strategic leadership.`
      : `${gaps.length} skill gap${gaps.length === 1 ? "" : "s"} identified for ${role.name}. Closing the top ${Math.min(3, gaps.length)} will deliver the fastest readiness gain.`;

  return {
    targetRoleId: role.id,
    targetRoleName: role.name,
    overallReadiness,
    summary,
    gaps,
  };
}

function buildSeedLearningPath(
  targetRoleName: string,
  gaps: GapItem[]
): { durationWeeks: number; objective: string; weeks: LearningWeek[] } {
  const focusGaps = gaps.slice(0, 6);
  if (focusGaps.length === 0) {
    return {
      durationWeeks: 2,
      objective: `Advance mastery and technical leadership as a ${targetRoleName}.`,
      weeks: [
        {
          week: 1,
          title: "Architecture Review & Mentorship",
          focusSkills: ["System Design", "Stakeholder Communication"],
          topics: ["Design review facilitation", "RFC writing standards"],
          practiceProject: "Lead a cross-team architecture review for an upcoming initiative.",
          milestone: "Publish an approved technical RFC.",
          estimatedHours: 5,
        },
        {
          week: 2,
          title: "Optimization & Benchmark Audit",
          focusSkills: ["Performance Optimization", "Observability"],
          topics: ["SLI/SLO calibration", "Bottleneck profiling"],
          practiceProject: "Audit one production workflow and document 3 latency wins.",
          milestone: "Reduce target p95 latency or cost metric by 15%.",
          estimatedHours: 6,
        },
      ],
    };
  }

  const weeks: LearningWeek[] = focusGaps.slice(0, 5).map((g, idx) => ({
    week: idx + 1,
    title: `Close ${g.skill} Gap (Lv.${g.currentLevel} → Lv.${g.requiredLevel})`,
    focusSkills: [g.skill],
    topics: [
      `Core ${g.skill} fundamentals & production patterns`,
      `Common pitfalls when scaling ${g.skill} in ${g.category}`,
      `Hands-on best practices mapped to ${targetRoleName}`,
    ],
    practiceProject: `Build a focused mini-project applying ${g.skill} to solve a realistic team workflow bottleneck, with tests and documentation.`,
    milestone: `Demonstrate ${g.skill} at level ${Math.min(5, g.currentLevel + 1)}+ in a peer code or architecture review.`,
    estimatedHours: g.priority === "Critical" ? 8 : 6,
  }));

  return {
    durationWeeks: weeks.length,
    objective: `Raise readiness for ${targetRoleName} by systematically addressing the highest-priority missing and weak skills.`,
    weeks,
  };
}

interface RawSeedEmployee {
  id: string;
  name: string;
  title: string;
  department: string;
  email: string;
  avatarGradient: [string, string];
  summary: string;
  targetRoleId: string;
  skills: Array<[string, SkillCategory, number, string]>;
}

const RAW_SEED_EMPLOYEES: RawSeedEmployee[] = [
  {
    id: "emp-aria-patel",
    name: "Aria Patel",
    title: "Senior Frontend Engineer",
    department: "Product Engineering",
    email: "aria.patel@skillatlas.io",
    avatarGradient: ["#7C5CFF", "#2DD4BF"],
    summary:
      "Design-systems focused engineer with deep expertise in React, TypeScript, and accessible Next.js web applications.",
    targetRoleId: "frontend-developer",
    skills: [
      ["React", "Programming", 5, "Led migration of 40+ legacy views to React 19 server and client components."],
      ["TypeScript", "Programming", 5, "Authored strict shared typing packages used by 6 product squads."],
      ["Next.js", "Programming", 4, "Architected App Router storefront with sub-second LCP scores."],
      ["CSS & Tailwind", "Programming", 5, "Built the company design-token library and Tailwind theme."],
      ["Testing (Playwright/Jest)", "Tools", 4, "Cut frontend regression bugs 52% via Playwright visual smoke tests."],
      ["UI/UX Design Systems", "Domain", 4, "Partnered with design to ship 38 WCAG AA accessible primitives."],
      ["Performance Optimization", "Domain", 3, "Reduced bundle size by 34% through route-level code splitting."],
      ["Stakeholder Communication", "Soft Skills", 4, "Ran weekly cross-functional UI critique and roadmap syncs."],
    ],
  },
  {
    id: "emp-marcus-chen",
    name: "Marcus Chen",
    title: "Staff Cloud Engineer",
    department: "Infrastructure",
    email: "marcus.chen@skillatlas.io",
    avatarGradient: ["#2DD4BF", "#38BDF8"],
    summary:
      "Multi-region cloud specialist who led two zero-downtime AWS migrations and standardized Terraform across 18 accounts.",
    targetRoleId: "cloud-architect",
    skills: [
      ["AWS", "Cloud", 5, "Architected active-active multi-region EKS clusters across 3 AWS regions."],
      ["Kubernetes", "Cloud", 5, "Managed 120+ production microservices on Kubernetes with HPA."],
      ["Terraform", "Cloud", 5, "Built reusable Terraform modules cutting env provisioning from days to 12 minutes."],
      ["Cloud Security", "Cloud", 4, "Implemented IAM least-privilege boundaries, KMS rotation, and zero-trust VPCs."],
      ["Docker", "Cloud", 5, "Standardized distroless multi-stage container builds across engineering."],
      ["Observability", "Tools", 4, "Rolled out OpenTelemetry, Prometheus, and Grafana SLO dashboards."],
      ["System Design", "Domain", 4, "Designed high-availability disaster recovery architecture with 5-min RPO."],
      ["FinOps & Cost Optimization", "Domain", 3, "Saved $280k/yr via Savings Plans and spot node autoscaling."],
      ["Stakeholder Communication", "Soft Skills", 4, "Presented cloud migration readiness reviews to VP and CTO."],
      ["CI/CD Pipelines", "Tools", 4, "Automated progressive canary deploys via GitHub Actions and ArgoCD."],
    ],
  },
  {
    id: "emp-priya-nair",
    name: "Priya Nair",
    title: "Machine Learning Engineer",
    department: "AI & Research",
    email: "priya.nair@skillatlas.io",
    avatarGradient: ["#A78BFA", "#F472B6"],
    summary:
      "Applied AI engineer specializing in PyTorch modeling, production RAG pipelines, and LLM evaluation harnesses.",
    targetRoleId: "ml-engineer",
    skills: [
      ["Python", "Programming", 5, "Built production inference services and evaluation pipelines in Python."],
      ["PyTorch", "AI/ML", 5, "Fine-tuned transformer rankers improving search NDCG by 11%."],
      ["LLM & RAG", "AI/ML", 4, "Shipped hybrid semantic + BM25 RAG copilot serving 25k weekly queries."],
      ["Feature Engineering", "AI/ML", 4, "Designed real-time behavioral feature stores for fraud scoring."],
      ["MLOps", "AI/ML", 3, "Deployed model registries with MLflow and automated drift alerts."],
      ["SQL", "Data", 4, "Wrote complex warehouse queries for offline cohort evaluation."],
      ["Docker", "Cloud", 3, "Containerized GPU inference workers for staging and prod."],
      ["AWS", "Cloud", 2, "Basic SageMaker and S3 experience for training job artifacts."],
    ],
  },
  {
    id: "emp-david-okafor",
    name: "David Okafor",
    title: "Backend Software Engineer",
    department: "Platform Engineering",
    email: "david.okafor@skillatlas.io",
    avatarGradient: ["#6366F1", "#7C5CFF"],
    summary:
      "API and database specialist building resilient billing, auth, and webhook infrastructure in Node.js and PostgreSQL.",
    targetRoleId: "backend-developer",
    skills: [
      ["Node.js", "Programming", 5, "Maintained core event-driven Node.js billing API at 8k RPS."],
      ["TypeScript", "Programming", 4, "Migrated 120k lines of legacy JavaScript services to strict TypeScript."],
      ["PostgreSQL", "Data", 5, "Tuned partitioning and indexing cutting p99 query latency from 900ms to 42ms."],
      ["REST & GraphQL APIs", "Programming", 4, "Designed versioned GraphQL federation layer for mobile and web clients."],
      ["Docker", "Cloud", 3, "Maintains local dev compose stacks and production Dockerfiles."],
      ["System Design", "Domain", 3, "Led design of idempotent webhook delivery queue with dead-letter retries."],
      ["Automated Testing", "Tools", 4, "Achieved 88% integration test coverage using Vitest and Testcontainers."],
      ["Python", "Programming", 2, "Wrote internal data-backfill CLI utilities in Python."],
    ],
  },
  {
    id: "emp-elena-morales",
    name: "Elena Morales",
    title: "Senior Data Engineer",
    department: "Data & Analytics",
    email: "elena.morales@skillatlas.io",
    avatarGradient: ["#38BDF8", "#2DD4BF"],
    summary:
      "Warehouse and streaming architect experienced in dbt, Airflow, SQL optimization, and Spark pipelines.",
    targetRoleId: "data-engineer",
    skills: [
      ["SQL", "Data", 5, "Authored canonical revenue and retention marts used by executive leadership."],
      ["Python", "Programming", 4, "Developed custom Airflow operators and ingestion connectors in Python."],
      ["dbt", "Data", 5, "Scaled dbt project to 240+ tested models with automated freshness checks."],
      ["Airflow", "Tools", 4, "Orchestrated 95 daily DAGs with 99.6% on-time SLA completion."],
      ["Data Modeling", "Data", 5, "Designed dimensional star schema consolidating 7 legacy ERP sources."],
      ["Apache Spark", "Data", 3, "Processed 1.4TB daily clickstream logs with PySpark batch jobs."],
      ["PostgreSQL", "Data", 4, "Managed CDC replication from transactional Postgres into lakehouse."],
      ["AWS", "Cloud", 3, "Operated S3, Glue, and Redshift workloads for analytics engineering."],
    ],
  },
  {
    id: "emp-samir-hassan",
    name: "Samir Hassan",
    title: "DevOps Engineer",
    department: "Infrastructure",
    email: "samir.hassan@skillatlas.io",
    avatarGradient: ["#2DD4BF", "#7C5CFF"],
    summary:
      "Automation-first reliability engineer streamlining CI/CD workflows, Linux systems, and container security.",
    targetRoleId: "devops-engineer",
    skills: [
      ["Docker", "Cloud", 4, "Built golden base images reducing CVE footprint across 30 services."],
      ["CI/CD Pipelines", "Tools", 5, "Reduced median PR-to-production deploy time from 45 min to 9 min."],
      ["Linux", "Tools", 4, "Deep experience troubleshooting systemd, networking, and kernel tuning."],
      ["Kubernetes", "Cloud", 3, "Operated staging clusters and Helm chart releases."],
      ["Terraform", "Cloud", 2, "Contributed minor updates to existing VPC and IAM Terraform modules."],
      ["Observability", "Tools", 3, "Built alert routing rules in PagerDuty and Grafana dashboards."],
      ["AWS", "Cloud", 3, "Administers EC2, RDS, and CloudFront configurations."],
      ["Incident Response", "Soft Skills", 4, "Coordinated blameless postmortems and on-call runbook hygiene."],
    ],
  },
  {
    id: "emp-chloe-kim",
    name: "Chloe Kim",
    title: "Product Manager",
    department: "Product",
    email: "chloe.kim@skillatlas.io",
    avatarGradient: ["#F472B6", "#7C5CFF"],
    summary:
      "Outcome-driven PM focused on enterprise workflows, experimentation, and AI-assisted productivity tools.",
    targetRoleId: "product-manager",
    skills: [
      ["Product Strategy", "Domain", 5, "Owned 2026 enterprise roadmap growing net revenue retention to 124%."],
      ["Stakeholder Communication", "Soft Skills", 5, "Aligned engineering, sales, and exec teams through quarterly OKRs."],
      ["User Research", "Domain", 4, "Conducted 60+ structured customer discovery interviews."],
      ["Agile Leadership", "Soft Skills", 4, "Coached 2 squads through continuous discovery and sprint planning."],
      ["A/B Experimentation", "Data", 3, "Designed onboarding experiments lifting activation rate by 14%."],
      ["SQL", "Data", 2, "Writes self-serve funnel queries in Postgres for feature tracking."],
      ["UI/UX Design Systems", "Domain", 3, "Reviews Figma prototypes closely with product designers."],
    ],
  },
  {
    id: "emp-liam-o-connor",
    name: "Liam O'Connor",
    title: "QA Automation Engineer",
    department: "Quality Engineering",
    email: "liam.oconnor@skillatlas.io",
    avatarGradient: ["#FBBF24", "#F472B6"],
    summary:
      "Shift-left quality advocate specializing in Playwright end-to-end automation, API contract testing, and release gates.",
    targetRoleId: "qa-engineer",
    skills: [
      ["Testing (Playwright/Jest)", "Tools", 5, "Built parallelized Playwright suite cutting runtime from 38m to 7m."],
      ["Automated Testing", "Tools", 4, "Established contract testing patterns across 12 critical endpoints."],
      ["API Testing", "Tools", 4, "Automated GraphQL and REST regression checks in CI pipelines."],
      ["Attention to Detail", "Soft Skills", 5, "Flagged 18 high-severity edge cases prior to major billing launch."],
      ["TypeScript", "Programming", 3, "Authors custom Playwright fixtures and typed test helpers."],
      ["CI/CD Pipelines", "Tools", 3, "Configured sharded test runners with artifact trace uploads."],
      ["SQL", "Data", 2, "Runs verification queries against staging database snapshots."],
    ],
  },
  {
    id: "emp-sofia-rossi",
    name: "Sofia Rossi",
    title: "Full-Stack Developer",
    department: "Product Engineering",
    email: "sofia.rossi@skillatlas.io",
    avatarGradient: ["#7C5CFF", "#38BDF8"],
    summary:
      "Versatile full-stack builder bridging polished React interfaces with scalable Node.js and Postgres backends.",
    targetRoleId: "backend-developer",
    skills: [
      ["React", "Programming", 4, "Shipped interactive analytics builder used by 1,200 enterprise admins."],
      ["TypeScript", "Programming", 4, "Shares Zod validation schemas across frontend and API boundaries."],
      ["Next.js", "Programming", 4, "Built full-stack internal operations console on Next.js App Router."],
      ["Node.js", "Programming", 3, "Implemented REST endpoints and background cron processors."],
      ["REST & GraphQL APIs", "Programming", 3, "Designed public reporting API endpoints with rate limiting."],
      ["PostgreSQL", "Data", 3, "Authored Prisma migrations and analytical aggregation queries."],
      ["CSS & Tailwind", "Programming", 4, "Crafts responsive dark-mode UI layouts with smooth transitions."],
      ["Docker", "Cloud", 2, "Uses Docker locally for reproducible API testing."],
    ],
  },
  {
    id: "emp-noah-williams",
    name: "Noah Williams",
    title: "Data Analyst",
    department: "Data & Analytics",
    email: "noah.williams@skillatlas.io",
    avatarGradient: ["#38BDF8", "#7C5CFF"],
    summary:
      "Analytical problem solver transitioning from BI reporting into full data engineering and ML pipelines.",
    targetRoleId: "data-engineer",
    skills: [
      ["SQL", "Data", 4, "Built executive KPI dashboards and cohort churn analyses in SQL."],
      ["Python", "Programming", 3, "Automated weekly forecasting scripts using pandas and scikit-learn."],
      ["A/B Experimentation", "Data", 4, "Owned statistical significance evaluation for growth experiments."],
      ["Data Modeling", "Data", 2, "Assists analytics engineers with staging view transformations."],
      ["dbt", "Data", 2, "Contributes documentation and basic SQL models in dbt."],
      ["Stakeholder Communication", "Soft Skills", 4, "Translates complex findings into concise executive briefs."],
    ],
  },
  {
    id: "emp-meera-krishnan",
    name: "Meera Krishnan",
    title: "Site Reliability Engineer",
    department: "Infrastructure",
    email: "meera.krishnan@skillatlas.io",
    avatarGradient: ["#2DD4BF", "#A78BFA"],
    summary:
      "Production reliability engineer passionate about Kubernetes observability, incident readiness, and cloud security.",
    targetRoleId: "cloud-architect",
    skills: [
      ["Kubernetes", "Cloud", 4, "Led EKS upgrade across 4 production clusters with zero downtime."],
      ["Observability", "Tools", 5, "Designed unified golden-signal dashboards and burn-rate alerting."],
      ["Docker", "Cloud", 4, "Optimizes container startup latency and image supply-chain signing."],
      ["Linux", "Tools", 5, "Resolves deep kernel, DNS, and load-balancer outages under pressure."],
      ["AWS", "Cloud", 4, "Experienced with Route53, IAM, EKS, VPC peering, and CloudWatch."],
      ["Incident Response", "Soft Skills", 5, "Incident commander for P0/P1 events; cut MTTR by 41%."],
      ["Terraform", "Cloud", 3, "Manages monitoring and alert infrastructure as code."],
      ["Cloud Security", "Cloud", 3, "Coordinates quarterly SOC 2 security control audits."],
    ],
  },
  {
    id: "emp-lucas-berg",
    name: "Lucas Berg",
    title: "Junior Software Engineer",
    department: "Product Engineering",
    email: "lucas.berg@skillatlas.io",
    avatarGradient: ["#818CF8", "#2DD4BF"],
    summary:
      "Fast-learning engineer with strong computer science fundamentals and growing interest in AI-powered web apps.",
    targetRoleId: "ml-engineer",
    skills: [
      ["Python", "Programming", 3, "Built REST scrapers and data-cleaning notebooks in Python."],
      ["TypeScript", "Programming", 3, "Contributes bug fixes and small features to the web dashboard."],
      ["React", "Programming", 3, "Developed reusable form components and empty states."],
      ["SQL", "Data", 2, "Comfortable with joins, aggregations, and basic indexing."],
      ["LLM & RAG", "AI/ML", 2, "Prototyped an internal docs Q&A hackathon bot using embeddings."],
      ["Testing (Playwright/Jest)", "Tools", 2, "Writes unit tests for new frontend utility modules."],
    ],
  },
];

export function createSeedDatabase(): DatabaseSchema {
  const now = new Date().toISOString();
  const roleMap = new Map(SEED_ROLES.map((r) => [r.id, r]));

  const employees: EmployeeProfile[] = RAW_SEED_EMPLOYEES.map((raw) => {
    const skills: NormalizedSkill[] = raw.skills.map(
      ([name, category, proficiency, evidence]) => ({
        name,
        category,
        proficiency,
        evidence,
      })
    );
    const targetRole = roleMap.get(raw.targetRoleId) ?? SEED_ROLES[0];
    const roleFits = computeRoleFits(skills, SEED_ROLES);
    const gapAnalysis = computeGaps(skills, targetRole);
    const learningPath = buildSeedLearningPath(targetRole.name, gapAnalysis.gaps);

    return {
      id: raw.id,
      name: raw.name,
      title: raw.title,
      department: raw.department,
      email: raw.email,
      avatarSeed: raw.id,
      avatarGradient: raw.avatarGradient,
      summary: raw.summary,
      targetRoleId: targetRole.id,
      sourceType: "seed",
      skills,
      roleFits,
      gapAnalysis,
      learningPath,
      createdAt: now,
      updatedAt: now,
    };
  });

  return {
    roles: SEED_ROLES,
    employees,
    updatedAt: now,
  };
}
