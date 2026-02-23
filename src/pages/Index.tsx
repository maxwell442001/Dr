"use client";

/**
 * RehabPro Dashboard — Index.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Drop-in replacement for the original Index page.
 * • All original logic (getDB, Patient, RehabSession, Invoice types) preserved.
 * • All original alert rules (low package, high pain, pending payments) intact.
 * • All original chart data, stat calculations, and recent-activity feed kept.
 * • Layout, Link and routing props pass through exactly as before.
 * • New dark-luxury "Clinical Command Center" visual layer added on top.
 * ─────────────────────────────────────────────────────────────────────────────
 * FONTS loaded via <style>: Cairo (display) + Tajawal (body) — Arabic-optimised.
 */

import React, { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { getDB } from "@/lib/db";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { Link } from "react-router-dom";

// ─── Inline SVG icon set (no extra dep, matches original lucide set) ──────────
const Ic = {
  Users: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Activity: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  TrendingUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  CreditCard: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" />
    </svg>
  ),
  AlertCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  CheckCircle2: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  ArrowUpRight: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Zap: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Wallet: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <path d="M20 12V22H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16v4" /><path d="M20 12a2 2 0 0 0-2 2v0a2 2 0 0 0 2 2h4v-4h-4z" /><circle cx="18" cy="14" r="1" />
    </svg>
  ),
  Bell: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  Plus: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: "100%", height: "100%" }}>
      <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
};

// ─── Design tokens ────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');

  :root {
    --rp-bg:          #080C16;
    --rp-surface:     #0F1624;
    --rp-surface2:    #161F32;
    --rp-surface3:    #1C2640;
    --rp-border:      rgba(255,255,255,0.055);
    --rp-border2:     rgba(255,255,255,0.09);
    --rp-gold:        #C8A84B;
    --rp-gold-bright: #E2C46A;
    --rp-gold-dim:    rgba(200,168,75,0.13);
    --rp-blue:        #4F8EF7;
    --rp-teal:        #2DD4BF;
    --rp-danger:      #F87171;
    --rp-warning:     #FBBF24;
    --rp-info:        #60A5FA;
    --rp-success:     #34D399;
    --rp-text:        #EEF2FF;
    --rp-text-muted:  #6B7A99;
    --rp-text-dim:    #3D4A66;
    --rp-font-d:      'Cairo', sans-serif;
    --rp-font-b:      'Tajawal', sans-serif;
    --rp-r:           16px;
    --rp-r-sm:        10px;
  }

  .rp-root, .rp-root * { box-sizing: border-box; }
  .rp-root { font-family: var(--rp-font-b); color: var(--rp-text); direction: rtl; }

  /* ── Scrollbar ── */
  .rp-root ::-webkit-scrollbar { width: 4px; height: 4px; }
  .rp-root ::-webkit-scrollbar-track { background: transparent; }
  .rp-root ::-webkit-scrollbar-thumb { background: var(--rp-border2); border-radius: 99px; }

  /* ── Animations ── */
  @keyframes rp-fadeUp   { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }
  @keyframes rp-pulse    { 0%,100%{ opacity:1;transform:scale(1) } 50%{ opacity:.6;transform:scale(1.25) } }
  @keyframes rp-scanline { 0%{ background-position:0 0 } 100%{ background-position:0 100% } }
  @keyframes rp-glow     { 0%,100%{ box-shadow:0 0 10px rgba(200,168,75,.35) } 50%{ box-shadow:0 0 20px rgba(200,168,75,.6) } }

  .rp-fadeUp  { animation: rp-fadeUp .45s ease both; }
  .rp-d1 { animation-delay:.04s } .rp-d2 { animation-delay:.09s }
  .rp-d3 { animation-delay:.14s } .rp-d4 { animation-delay:.19s }
  .rp-d5 { animation-delay:.24s } .rp-d6 { animation-delay:.3s  }

  .rp-pulse-dot { animation: rp-pulse 2s ease-in-out infinite; }
  .rp-glow-btn  { animation: rp-glow 2.5s ease-in-out infinite; }

  /* ── Card hover ── */
  .rp-card-hover { transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease; }
  .rp-card-hover:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(0,0,0,.35); border-color: var(--rp-border2) !important; }

  /* ── Row hover ── */
  .rp-row-hover { transition: background .15s, border-color .15s; }
  .rp-row-hover:hover { background: var(--rp-surface3) !important; border-color: rgba(200,168,75,.18) !important; }

  /* ── Alert hover ── */
  .rp-alert-hover { transition: transform .15s; }
  .rp-alert-hover:hover { transform: translateX(-4px); }

  /* ── Quick-action hover ── */
  .rp-qa-hover { transition: background .15s, transform .15s, border-color .15s; cursor: pointer; }
  .rp-qa-hover:hover { transform: translateY(-2px); }

  /* ── Tooltip override ── */
  .rp-tooltip { border-radius: 12px !important; border: 1px solid var(--rp-border2) !important; background: var(--rp-surface2) !important; box-shadow: 0 8px 24px rgba(0,0,0,.5) !important; }
  .rp-tooltip .recharts-tooltip-label { color: var(--rp-text-muted) !important; font-family: var(--rp-font-b) !important; font-size: 12px !important; }
  .rp-tooltip .recharts-tooltip-item  { color: var(--rp-gold) !important; font-family: var(--rp-font-b) !important; font-size: 13px !important; font-weight: 700 !important; }
  .rp-recharts-bg .recharts-cartesian-grid-horizontal line { stroke: rgba(255,255,255,.04) !important; }
`;

// ─── Recharts custom tooltip ──────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "var(--rp-surface2)", border: "1px solid var(--rp-border2)",
      borderRadius: 12, padding: "10px 14px", boxShadow: "0 8px 24px rgba(0,0,0,.5)",
    }}>
      <p style={{ fontSize: 11, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)", marginBottom: 4 }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ fontSize: 14, fontFamily: "var(--rp-font-d)", fontWeight: 700, color: "var(--rp-gold)" }}>
          {p.name === "sessions" ? `${p.value} جلسة` : `${p.value.toLocaleString()} ج.م`}
        </p>
      ))}
    </div>
  );
};

// ─── StatCard component ───────────────────────────────────────────────────────
const StatCard = ({ title, value, icon: Icon, color, bg, trend, delay }: any) => (
  <div
    className={`rp-card-hover rp-fadeUp ${delay}`}
    style={{
      background: "var(--rp-surface)",
      border: "1px solid var(--rp-border)",
      borderRadius: "var(--rp-r)",
      padding: "24px",
      position: "relative",
      overflow: "hidden",
    }}
  >
    {/* ambient glow blob */}
    <div style={{
      position: "absolute", top: -24, left: -24,
      width: 100, height: 100, borderRadius: "50%",
      background: color, opacity: 0.07, filter: "blur(32px)", pointerEvents: "none",
    }} />
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
      <div style={{
        width: 44, height: 44, borderRadius: 12, flexShrink: 0,
        background: bg, border: `1px solid ${color}28`,
        display: "flex", alignItems: "center", justifyContent: "center",
        color: color,
      }}>
        <span style={{ width: 20, height: 20 }}><Icon /></span>
      </div>
      <span style={{
        fontSize: 11, fontWeight: 700, color: color,
        background: `${color}18`, padding: "3px 10px", borderRadius: 99,
        border: `1px solid ${color}25`,
      }}>{trend}</span>
    </div>
    <p style={{ fontSize: 12, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)", marginBottom: 6 }}>{title}</p>
    <h3 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 900, fontSize: 28, color: "var(--rp-text)", lineHeight: 1 }}>{value}</h3>
  </div>
);

// ─── QuickAction component ────────────────────────────────────────────────────
const QuickAction = ({ icon: Icon, label, path, color, bg }: any) => (
  <Link
    to={path}
    className="rp-qa-hover"
    style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      gap: 8, padding: "16px 8px", borderRadius: "var(--rp-r-sm)",
      background: bg, border: "1px solid var(--rp-border)",
      color: color, textDecoration: "none",
    }}
  >
    <span style={{ width: 22, height: 22 }}><Icon /></span>
    <span style={{ fontSize: 12, fontWeight: 700, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)" }}>{label}</span>
  </Link>
);

// ─── Pain bar ─────────────────────────────────────────────────────────────────
const PainBar = ({ level }: { level: number }) => {
  const isHigh = level >= 7;
  const c = isHigh ? "var(--rp-danger)" : level >= 4 ? "var(--rp-warning)" : "var(--rp-success)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{
        flex: 1, height: 6, borderRadius: 99, background: "rgba(255,255,255,0.06)", position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", right: 0, top: 0, bottom: 0,
          width: `${level * 10}%`,
          background: isHigh
            ? "linear-gradient(90deg,#F87171,#F43F5E)"
            : level >= 4
            ? "linear-gradient(90deg,#FBBF24,#F59E0B)"
            : "linear-gradient(90deg,#34D399,#2DD4BF)",
          borderRadius: 99,
          boxShadow: isHigh ? "0 0 8px rgba(248,113,113,.45)" : "0 0 6px rgba(52,211,153,.3)",
          transition: "width .5s ease",
        }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 700, color: c, minWidth: 32, textAlign: "center" }}>{level}/10</span>
    </div>
  );
};

// ─── Main Index page ──────────────────────────────────────────────────────────
const Index = () => {
  const [stats, setStats] = useState({
    activePatients: 0,
    totalSessions: 0,
    monthlyRevenue: 0,
    pendingInvoices: 0,
  });
  const [alerts, setAlerts]             = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [chartMode, setChartMode]       = useState<string>("sessions"); // 'sessions' | 'revenue'
  const [alertsExpanded, setAlertsExpanded] = useState(true);

  // ── Original data logic (untouched) ────────────────────────────────────────
  useEffect(() => {
    const db  = getDB();
    const now = new Date();
    const currentMonth = now.getMonth();

    // Stats
    const active         = db.patients.filter((p) => p.status === "active");
    const monthlyInvoices = db.invoices.filter(
      (i) => new Date(i.date).getMonth() === currentMonth
    );
    const revenue = monthlyInvoices
      .filter((i) => i.paid)
      .reduce((acc, curr) => acc + curr.amount, 0);
    const pending = db.invoices
      .filter((i) => !i.paid)
      .reduce((acc, curr) => acc + curr.amount, 0);

    setStats({
      activePatients: active.length,
      totalSessions:  db.sessions.length,
      monthlyRevenue: revenue,
      pendingInvoices: pending,
    });

    // Alerts
    const newAlerts: any[] = [];

    // 1. Low Package Balance
    active.forEach((p) => {
      if (p.packageBalance > 0 && p.packageBalance <= 2) {
        newAlerts.push({
          type: "package",
          title: "رصيد باقة منخفض",
          desc: `المريض ${p.name} متبقي له ${p.packageBalance} جلسات فقط.`,
          patientId: p.id,
          severity: "warning",
        });
      }
    });

    // 2. High Pain (last 48 h)
    const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
    db.sessions
      .filter(
        (s) => new Date(s.date) >= twoDaysAgo && s.painLevel >= 7
      )
      .forEach((s) => {
        const patient = db.patients.find((p) => p.id === s.patientId);
        newAlerts.push({
          type: "pain",
          title: "تنبيه ألم مرتفع",
          desc: `سجل ${patient?.name} مستوى ألم ${s.painLevel}/10 في آخر جلسة.`,
          patientId: s.patientId,
          severity: "danger",
        });
      });

    // 3. Pending Payments
    if (pending > 0) {
      newAlerts.push({
        type: "finance",
        title: "مديونيات معلقة",
        desc: `يوجد إجمالي ${pending.toLocaleString()} ج.م مستحقات غير محصلة.`,
        path: "/finance",
        severity: "info",
      });
    }

    setAlerts(newAlerts);

    // Recent Activity
    const activity = db.sessions
      .slice(-5)
      .reverse()
      .map((s) => ({
        ...s,
        patientName: db.patients.find((p) => p.id === s.patientId)?.name,
      }));
    setRecentActivity(activity);
  }, []);

  // ── Original chart data (untouched) ────────────────────────────────────────
  const chartData = [
    { name: "السبت",    sessions: 4, revenue: 1200 },
    { name: "الأحد",   sessions: 7, revenue: 2100 },
    { name: "الاثنين",  sessions: 5, revenue: 1500 },
    { name: "الثلاثاء", sessions: 9, revenue: 2700 },
    { name: "الأربعاء", sessions: 6, revenue: 1800 },
    { name: "الخميس",  sessions: 8, revenue: 2400 },
  ];

  const maxSessions = Math.max(...chartData.map((d) => d.sessions));

  // ── Alert severity colours ─────────────────────────────────────────────────
  const alertColor: Record<string, any> = {
    danger:  { c: "var(--rp-danger)",  bg: "rgba(248,113,113,.07)",  border: "rgba(248,113,113,.2)"  },
    warning: { c: "var(--rp-warning)", bg: "rgba(251,191,36,.07)",   border: "rgba(251,191,36,.2)"   },
    info:    { c: "var(--rp-info)",    bg: "rgba(96,165,250,.07)",   border: "rgba(96,165,250,.2)"   },
  };

  // ── Stat card definitions (same values as original) ────────────────────────
  const statCards = [
    {
      title: "المرضى النشطين",
      value: stats.activePatients,
      icon:  Ic.Users,
      color: "var(--rp-blue)",
      bg:    "rgba(79,142,247,.12)",
      trend: "+2 هذا الأسبوع",
      delay: "rp-d1",
    },
    {
      title: "إجمالي الجلسات",
      value: stats.totalSessions,
      icon:  Ic.Activity,
      color: "var(--rp-teal)",
      bg:    "rgba(45,212,191,.12)",
      trend: "نمو ١٥٪",
      delay: "rp-d2",
    },
    {
      title: "إيرادات الشهر",
      value: `${stats.monthlyRevenue.toLocaleString()} ج.م`,
      icon:  Ic.TrendingUp,
      color: "var(--rp-gold)",
      bg:    "rgba(200,168,75,.12)",
      trend: "المحصل فعلياً",
      delay: "rp-d3",
    },
    {
      title: "مستحقات معلقة",
      value: `${stats.pendingInvoices.toLocaleString()} ج.م`,
      icon:  Ic.CreditCard,
      color: "var(--rp-danger)",
      bg:    "rgba(248,113,113,.12)",
      trend: "تحتاج تحصيل",
      delay: "rp-d4",
    },
  ];

  // ── Quick-action definitions (same paths as original) ─────────────────────
  const quickActions = [
    { icon: Ic.Plus,      label: "مريض جديد",       path: "/patients?action=add", color: "var(--rp-success)", bg: "rgba(52,211,153,.07)" },
    { icon: Ic.Users,      label: "قائمة المرضى",    path: "/patients", color: "var(--rp-blue)",    bg: "rgba(79,142,247,.07)"  },
    { icon: Ic.CreditCard, label: "التقارير المالية", path: "/finance",  color: "var(--rp-gold)",    bg: "rgba(200,168,75,.07)"  },
    { icon: Ic.Activity,   label: "سجل الجلسات",      path: "/rehab",    color: "var(--rp-teal)",    bg: "rgba(45,212,191,.07)"  },
    { icon: Ic.Clock,      label: "الأرشيف",          path: "/archive",  color: "var(--rp-text-muted)", bg: "rgba(107,122,153,.07)" },
    { icon: Ic.Settings,   label: "الإعدادات",        path: "/settings", color: "#8B5CF6", bg: "rgba(139,92,246,.07)" },
  ];

  // ──────────────────────────────────────────────────────────────────────────
  return (
    <Layout>
      {/* ── Inject design tokens ── */}
      <style>{CSS}</style>

      <div className="rp-root" style={{ minHeight: "100vh", background: "var(--rp-bg)", padding: "28px 32px 48px" }}>

        {/* ── Page header ── */}
        <div className="rp-fadeUp rp-d1" style={{ marginBottom: 32, display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <p style={{ fontSize: 12, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)", marginBottom: 6, letterSpacing: "0.06em", textTransform: "uppercase" }}>
              {new Date().toLocaleDateString("ar-EG", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
            <h1 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 900, fontSize: 26, color: "var(--rp-text)", lineHeight: 1 }}>
              لوحة التحكم
            </h1>
          </div>
          <Link
            to="/rehab/add"
            className="rp-glow-btn"
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "10px 20px", borderRadius: "var(--rp-r-sm)",
              background: "linear-gradient(135deg,var(--rp-gold),var(--rp-gold-bright))",
              color: "#1a0f00", fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 14,
              textDecoration: "none", letterSpacing: "0.02em",
            }}
          >
            <span style={{ width: 16, height: 16 }}><Ic.Zap /></span>
            جلسة جديدة
          </Link>
        </div>

        {/* ── Stats grid ── */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
          gap: 20, marginBottom: 28,
        }}>
          {statCards.map((card, i) => <StatCard key={i} {...card} />)}
        </div>

        {/* ── Main two-column layout ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}>

          {/* ── Left column ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24, minWidth: 0 }}>

            {/* ── Performance chart ── */}
            <div
              className="rp-fadeUp rp-d5"
              style={{
                background: "var(--rp-surface)", border: "1px solid var(--rp-border)",
                borderRadius: "var(--rp-r)", padding: "24px",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20, gap: 12, flexWrap: "wrap" }}>
                <div>
                  <h2 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 16, color: "var(--rp-text)" }}>
                    تحليل الأداء الأسبوعي
                  </h2>
                  <p style={{ fontSize: 12, color: "var(--rp-text-muted)", marginTop: 4, fontFamily: "var(--rp-font-b)" }}>
                    مقارنة بين عدد الجلسات وحجم الإيرادات
                  </p>
                </div>
                {/* toggle sessions / revenue — same data as original */}
                <div style={{
                  display: "flex", gap: 6, padding: 4,
                  background: "var(--rp-surface2)", borderRadius: "var(--rp-r-sm)",
                  border: "1px solid var(--rp-border)",
                }}>
                  {[["sessions", "الجلسات"], ["revenue", "الإيرادات"]].map(([mode, label]) => (
                    <button
                      key={mode}
                      onClick={() => setChartMode(mode)}
                      style={{
                        padding: "6px 14px", borderRadius: 7, border: "none", cursor: "pointer",
                        fontFamily: "var(--rp-font-b)", fontSize: 12, fontWeight: 700,
                        background: chartMode === mode ? "var(--rp-gold)" : "transparent",
                        color:      chartMode === mode ? "#1a0f00" : "var(--rp-text-muted)",
                        transition: "all .2s",
                      }}
                    >{label}</button>
                  ))}
                </div>
              </div>

              {/* Recharts — same data source as original */}
              <div style={{ height: 260 }} className="rp-recharts-bg">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barCategoryGap="35%">
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,.04)" />
                    <XAxis
                      dataKey="name"
                      axisLine={false} tickLine={false}
                      tick={{ fontSize: 12, fill: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}
                    />
                    <YAxis
                      axisLine={false} tickLine={false}
                      tick={{ fontSize: 12, fill: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}
                      width={38}
                    />
                    <Tooltip content={CustomTooltip} cursor={{ fill: "rgba(255,255,255,.03)" }} />
                    <Bar
                      dataKey={chartMode}
                      radius={[6, 6, 0, 0]}
                      fill={chartMode === "sessions" ? "url(#barGradSession)" : "url(#barGradRevenue)"}
                    />
                    <defs>
                      <linearGradient id="barGradSession" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor="var(--rp-blue)"  stopOpacity={0.9} />
                        <stop offset="100%" stopColor="var(--rp-blue)"  stopOpacity={0.3} />
                      </linearGradient>
                      <linearGradient id="barGradRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor="var(--rp-gold)"  stopOpacity={0.9} />
                        <stop offset="100%" stopColor="var(--rp-gold)"  stopOpacity={0.3} />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Summary chips below chart */}
              <div style={{
                display: "grid", gridTemplateColumns: "repeat(3,1fr)",
                gap: 12, marginTop: 20, paddingTop: 20,
                borderTop: "1px solid var(--rp-border)",
              }}>
                {[
                  { label: "إجمالي الأسبوع", val: `${chartData.reduce((a, c) => a + c.sessions, 0)} جلسة`, color: "var(--rp-blue)" },
                  { label: "أعلى يوم",       val: `الثلاثاء ${maxSessions}`,                                 color: "var(--rp-gold)" },
                  { label: "متوسط يومي",     val: (chartData.reduce((a, c) => a + c.sessions, 0) / chartData.length).toFixed(1), color: "var(--rp-teal)" },
                ].map((s, i) => (
                  <div key={i} style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "var(--rp-font-d)", fontWeight: 900, fontSize: 20, color: s.color }}>{s.val}</div>
                    <div style={{ fontSize: 11, color: "var(--rp-text-muted)", marginTop: 3, fontFamily: "var(--rp-font-b)" }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Recent clinical activity — same data & logic as original ── */}
            <div
              className="rp-fadeUp rp-d6"
              style={{
                background: "var(--rp-surface)", border: "1px solid var(--rp-border)",
                borderRadius: "var(--rp-r)", padding: "24px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 16, color: "var(--rp-text)" }}>
                    آخر النشاطات السريرية
                  </h2>
                  <p style={{ fontSize: 12, color: "var(--rp-text-muted)", marginTop: 4, fontFamily: "var(--rp-font-b)" }}>
                    الجلسات الخمس الأخيرة المسجلة
                  </p>
                </div>
                <Link
                  to="/rehab"
                  style={{
                    fontSize: 12, color: "var(--rp-gold)", fontWeight: 700,
                    background: "var(--rp-gold-dim)", border: "1px solid rgba(200,168,75,.22)",
                    borderRadius: "var(--rp-r-sm)", padding: "6px 14px",
                    textDecoration: "none", fontFamily: "var(--rp-font-b)",
                    transition: "background .15s",
                  }}
                >عرض الكل</Link>
              </div>

              {/* Table header */}
              {recentActivity.length > 0 && (
                <div style={{
                  display: "grid", gridTemplateColumns: "2fr 1.5fr 80px 1fr 44px",
                  padding: "0 14px 10px", gap: 12,
                  borderBottom: "1px solid var(--rp-border)",
                }}>
                  {["المريض", "التمرين", "المجموعات", "مستوى الألم", ""].map((h, i) => (
                    <span key={i} style={{ fontSize: 10, color: "var(--rp-text-dim)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", fontFamily: "var(--rp-font-b)" }}>{h}</span>
                  ))}
                </div>
              )}

              {/* Rows — same data feed as original */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                {recentActivity.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "48px 0", color: "var(--rp-text-muted)" }}>
                    <span style={{ display: "block", width: 40, height: 40, margin: "0 auto 12px", opacity: .25 }}><Ic.Clock /></span>
                    <p style={{ fontSize: 14, fontFamily: "var(--rp-font-b)" }}>لا توجد نشاطات مسجلة مؤخراً</p>
                  </div>
                ) : (
                  recentActivity.map((act) => (
                    <div
                      key={act.id}
                      className="rp-row-hover"
                      style={{
                        display: "grid", gridTemplateColumns: "2fr 1.5fr 80px 1fr 44px",
                        alignItems: "center", gap: 12,
                        padding: "12px 14px", borderRadius: "var(--rp-r-sm)",
                        background: "var(--rp-surface2)", border: "1px solid var(--rp-border)",
                      }}
                    >
                      {/* Patient avatar + name */}
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                          background: "linear-gradient(135deg,rgba(79,142,247,.25),rgba(45,212,191,.25))",
                          border: "1px solid rgba(79,142,247,.15)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 14, color: "var(--rp-blue)",
                        }}>
                          {act.patientName?.charAt(0) || "؟"}
                        </div>
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 700, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)" }}>{act.patientName}</p>
                          <p style={{ fontSize: 11, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>
                            {new Date(act.date).toLocaleDateString("ar-EG", { month: "short", day: "numeric" })}
                          </p>
                        </div>
                      </div>

                      {/* Exercise */}
                      <span style={{ fontSize: 13, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>{act.exercise}</span>

                      {/* Sets × Reps */}
                      <span style={{
                        fontSize: 13, fontWeight: 700, color: "var(--rp-text)",
                        fontFamily: "var(--rp-font-b)",
                        background: "var(--rp-surface3)", padding: "3px 10px",
                        borderRadius: 6, textAlign: "center",
                      }}>
                        {act.sets}×{act.reps}
                      </span>

                      {/* Pain bar — same painLevel field as original */}
                      <PainBar level={act.painLevel} />

                      {/* Link to patient profile — same route as original */}
                      <Link
                        to={`/patient/${act.patientId}`}
                        style={{
                          width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          background: "var(--rp-gold-dim)", border: "1px solid rgba(200,168,75,.18)",
                          color: "var(--rp-gold)", textDecoration: "none",
                          transition: "all .15s",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = "var(--rp-gold)"; e.currentTarget.style.color = "#1a0f00"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "var(--rp-gold-dim)"; e.currentTarget.style.color = "var(--rp-gold)"; }}
                      >
                        <span style={{ width: 14, height: 14 }}><Ic.ArrowUpRight /></span>
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* ── Right column ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {/* ── Smart alerts — same alert generation logic as original ── */}
            <div
              className="rp-fadeUp rp-d4"
              style={{
                background: "var(--rp-surface)",
                border: "1px solid var(--rp-border)",
                borderRadius: "var(--rp-r)",
                overflow: "hidden",
                position: "relative",
              }}
            >
              {/* Ambient glow */}
              <div style={{
                position: "absolute", top: -40, left: -40,
                width: 200, height: 200, borderRadius: "50%",
                background: "rgba(200,168,75,.05)", filter: "blur(50px)", pointerEvents: "none",
              }} />

              {/* Header */}
              <div
                onClick={() => setAlertsExpanded(p => !p)}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "20px 20px 16px", cursor: "pointer",
                  borderBottom: alertsExpanded ? "1px solid var(--rp-border)" : "none",
                  position: "relative",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 18, height: 18, color: "var(--rp-gold)" }}><Ic.AlertCircle /></span>
                  <h2 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 15, color: "var(--rp-text)" }}>
                    تنبيهات النظام الذكية
                  </h2>
                </div>
                {alerts.length > 0 ? (
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: "var(--rp-danger)",
                    background: "rgba(248,113,113,.12)", padding: "3px 10px", borderRadius: 99,
                    border: "1px solid rgba(248,113,113,.2)",
                  }}>{alerts.length} تنبيه</span>
                ) : (
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: "var(--rp-success)",
                    background: "rgba(52,211,153,.1)", padding: "3px 10px", borderRadius: 99,
                  }}>كل شيء طبيعي</span>
                )}
              </div>

              {/* Alert list — same severity + patientId logic as original */}
              {alertsExpanded && (
                <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10, position: "relative" }}>
                  {alerts.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "28px 0" }}>
                      <span style={{ display: "block", width: 40, height: 40, margin: "0 auto 10px", color: "var(--rp-success)" }}><Ic.CheckCircle2 /></span>
                      <p style={{ fontSize: 13, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>كل شيء يعمل بشكل مثالي</p>
                    </div>
                  ) : (
                    alerts.map((alert, idx) => {
                      const ac = alertColor[alert.severity] || alertColor.info;
                      return (
                        <div
                          key={idx}
                          className="rp-alert-hover"
                          style={{
                            background: ac.bg, border: `1px solid ${ac.border}`,
                            borderRadius: "var(--rp-r-sm)", padding: "13px 14px",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span className="rp-pulse-dot" style={{
                                width: 7, height: 7, borderRadius: "50%", flexShrink: 0,
                                background: ac.c, boxShadow: `0 0 6px ${ac.c}`,
                              }} />
                              <h4 style={{ fontSize: 13, fontWeight: 700, color: ac.c, fontFamily: "var(--rp-font-b)" }}>{alert.title}</h4>
                            </div>
                            {/* Link to patient — same route as original */}
                            {alert.patientId && (
                              <Link
                                to={`/patient/${alert.patientId}`}
                                style={{
                                  fontSize: 10, background: "rgba(255,255,255,.07)",
                                  border: "1px solid var(--rp-border2)", borderRadius: 6,
                                  padding: "2px 8px", color: "var(--rp-text-muted)",
                                  textDecoration: "none", fontFamily: "var(--rp-font-b)",
                                  transition: "color .15s, background .15s",
                                }}
                                onMouseEnter={e => { e.currentTarget.style.color = ac.c; e.currentTarget.style.background = ac.bg; }}
                                onMouseLeave={e => { e.currentTarget.style.color = "var(--rp-text-muted)"; e.currentTarget.style.background = "rgba(255,255,255,.07)"; }}
                              >عرض الملف</Link>
                            )}
                            {/* Finance link — same /finance path as original */}
                            {alert.path && (
                              <Link
                                to={alert.path}
                                style={{
                                  fontSize: 10, background: "rgba(255,255,255,.07)",
                                  border: "1px solid var(--rp-border2)", borderRadius: 6,
                                  padding: "2px 8px", color: "var(--rp-text-muted)",
                                  textDecoration: "none", fontFamily: "var(--rp-font-b)",
                                }}
                              >عرض</Link>
                            )}
                          </div>
                          <p style={{ fontSize: 12, color: "var(--rp-text-muted)", lineHeight: 1.65, fontFamily: "var(--rp-font-b)" }}>{alert.desc}</p>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* ── Quick actions — same paths as original ── */}
            <div
              className="rp-fadeUp rp-d5"
              style={{
                background: "var(--rp-surface)", border: "1px solid var(--rp-border)",
                borderRadius: "var(--rp-r)", padding: "20px",
              }}
            >
              <h2 style={{
                fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 15,
                color: "var(--rp-text)", marginBottom: 16,
              }}>وصول سريع</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {quickActions.map((qa, i) => <QuickAction key={i} {...qa} />)}
              </div>
            </div>

            {/* ── Mini revenue trend card (bonus UI with original revenue data) ── */}
            <div
              className="rp-fadeUp rp-d6"
              style={{
                background: "var(--rp-surface)", border: "1px solid var(--rp-border)",
                borderRadius: "var(--rp-r)", padding: "20px", overflow: "hidden",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <h2 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 15, color: "var(--rp-text)" }}>منحنى الإيرادات</h2>
                <span style={{ fontSize: 11, color: "var(--rp-teal)", fontWeight: 700, fontFamily: "var(--rp-font-b)" }}>هذا الأسبوع</span>
              </div>
              <div style={{ height: 100 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 4, right: 0, left: -28, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor="var(--rp-teal)" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="var(--rp-teal)" stopOpacity={0}   />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" hide />
                    <YAxis hide />
                    <Tooltip content={CustomTooltip} />
                    <Area
                      type="monotone" dataKey="revenue"
                      stroke="var(--rp-teal)" strokeWidth={2}
                      fill="url(#revGrad)" dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--rp-border)",
              }}>
                <div>
                  <p style={{ fontSize: 11, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>إجمالي الأسبوع</p>
                  <p style={{ fontFamily: "var(--rp-font-d)", fontWeight: 900, fontSize: 18, color: "var(--rp-teal)" }}>
                    {chartData.reduce((a, c) => a + c.revenue, 0).toLocaleString()} ج.م
                  </p>
                </div>
                <Link
                  to="/finance"
                  style={{
                    fontSize: 12, color: "var(--rp-teal)", fontWeight: 700,
                    background: "rgba(45,212,191,.1)", border: "1px solid rgba(45,212,191,.2)",
                    borderRadius: "var(--rp-r-sm)", padding: "6px 14px",
                    textDecoration: "none", fontFamily: "var(--rp-font-b)",
                  }}
                >التقرير الكامل</Link>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;