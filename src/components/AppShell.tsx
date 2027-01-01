"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Menu,
  X,
  Upload,
  Sparkles,
} from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/employees", label: "Employees", icon: Users },
  { href: "/roles", label: "Roles", icon: Briefcase },
  { href: "/chat", label: "Ask SkillAtlas", icon: Sparkles },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#141926] relative">
        {/* Soft editorial ambient color washes */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
        >
          <div className="absolute -top-48 -left-48 w-[560px] h-[560px] rounded-full bg-[#1E40AF]/[0.06] blur-[130px]" />
          <div className="absolute top-1/4 -right-48 w-[520px] h-[520px] rounded-full bg-[#0D9488]/[0.07] blur-[130px]" />
          <div className="absolute bottom-0 left-1/3 w-[480px] h-[480px] rounded-full bg-[#E15A3A]/[0.05] blur-[140px]" />
        </div>

        {/* Sticky Glass Navbar */}
        <header className="sticky top-0 z-50 border-b border-[#E4DFD5] bg-[#F7F5F0]/85 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <Logo size="md" />

            <nav className="hidden md:flex items-center gap-1 rounded-full border border-[#E4DFD5] bg-white/80 p-1 shadow-sm">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative px-4 py-1.5 rounded-full text-sm font-medium inline-flex items-center gap-2 transition-colors",
                      active
                        ? "text-[#1E40AF]"
                        : "text-[#5C6478] hover:text-[#141926]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#1E40AF]/10 border border-[#1E40AF]/25"
                      />
                    )}
                    <Icon className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/employees?upload=1"
                className="gradient-btn px-4 py-2 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Upload Employees
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg border border-[#E4DFD5] bg-white text-[#141926]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="md:hidden overflow-hidden border-t border-[#E4DFD5] bg-white/95 backdrop-blur-xl"
              >
                <div className="px-4 py-4 flex flex-col gap-2">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active =
                      pathname === item.href ||
                      pathname?.startsWith(`${item.href}/`);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2.5",
                          active
                            ? "bg-[#1E40AF]/10 text-[#1E40AF] border border-[#1E40AF]/25"
                            : "text-[#5C6478] hover:bg-[#F7F5F0] hover:text-[#141926]"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                  <Link
                    href="/employees?upload=1"
                    onClick={() => setMobileOpen(false)}
                    className="gradient-btn mt-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Employees
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main className="flex-1">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>

        <footer className="border-t border-[#E4DFD5] bg-white/75 mt-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col items-center md:items-start gap-2">
              <Logo size="sm" />
              <p className="text-xs text-[#5C6478]">
                Map every skill. Close every gap. Powered by Gemini &amp; Groq.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-[#5C6478]">
              <Link href="/" className="hover:text-[#1E40AF] transition-colors">
                Home
              </Link>
              <Link href="/dashboard" className="hover:text-[#1E40AF] transition-colors">
                Dashboard
              </Link>
              <Link href="/employees" className="hover:text-[#1E40AF] transition-colors">
                Employees
              </Link>
              <Link href="/roles" className="hover:text-[#1E40AF] transition-colors">
                Roles
              </Link>
              <Link href="/chat" className="hover:text-[#1E40AF] transition-colors">
                Ask SkillAtlas
              </Link>
            </div>
            <p className="text-xs text-[#5C6478] font-mono">
              © {new Date().getFullYear()} SkillAtlas
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
