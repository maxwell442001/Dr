import { useState, useEffect, useCallback } from 'react';
import { getClinicDashboardMetrics, getFinancialDashboard } from '@/lib/backend-rpc';
import { getPatients, getSessionsSupabase } from '@/lib/supabase-client';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

export const useDashboardData = () => {
    const [stats, setStats] = useState({
        activePatients: 0,
        totalSessions: 0,
        monthlyRevenue: 0,
        pendingInvoices: 0,
        newPatients: 0,
    });
    const [alerts, setAlerts] = useState<any[]>([]);
    const [recentActivity, setRecentActivity] = useState<any[]>([]);
    const [chartData, setChartData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            const now = new Date();
            const startDate = format(startOfMonth(now), 'yyyy-MM-dd');
            const endDate = format(endOfMonth(now), 'yyyy-MM-dd');

            // 1. Fetch Clinic Metrics from RPC
            const metrics = await getClinicDashboardMetrics(startDate, endDate);

            // 2. Fetch Financials from RPC
            const financials = await getFinancialDashboard(format(now, 'yyyy-MM'));

            // 3. Fetch active patients for alerts
            const activePatients = await getPatients();

            // 4. Fetch recent sessions
            const sessions = await getSessionsSupabase(5);

            // Aggregating Stats
            if (metrics && metrics.length > 0) {
                const m = metrics[0];
                setStats({
                    activePatients: m.active_patients || 0,
                    totalSessions: m.total_sessions || 0,
                    monthlyRevenue: m.total_revenue || 0,
                    pendingInvoices: m.pending_revenue || 0,
                    newPatients: m.new_patients || 0,
                });
            } else {
                // Fallback or handle empty metrics
                setStats({
                    activePatients: activePatients.length,
                    totalSessions: 0, // Should fetch total sessions count
                    monthlyRevenue: 0,
                    pendingInvoices: 0,
                    newPatients: 0,
                });
            }

            // Proccess Recent Activity
            setRecentActivity(sessions || []);

            // Process Alerts
            const newAlerts: any[] = [];

            // Low Package Balance
            activePatients.forEach((p: any) => {
                if (p.package_balance > 0 && p.package_balance <= 2) {
                    newAlerts.push({
                        type: "package",
                        title: "رصيد باقة منخفض",
                        desc: `المصاب ${p.name} متبقي له ${p.package_balance} جلسات فقط.`,
                        patientId: p.id,
                        severity: "warning",
                    });
                }
            });

            // High Pain
            sessions.forEach((s: any) => {
                if (s.pain_level >= 7) {
                    newAlerts.push({
                        type: "pain",
                        title: "تنبيه ألم مرتفع",
                        desc: `سجل ${s.patient_name || 'مصاب'} مستوى ألم ${s.pain_level}/10 في آخر جلسة.`,
                        patientId: s.patient_id,
                        severity: "danger",
                    });
                }
            });

            // Pending Revenues
            if (financials && financials.length > 0 && financials[0].outstanding_amount > 0) {
                newAlerts.push({
                    type: "finance",
                    title: "مديونيات معلقة",
                    desc: `يوجد إجمالي ${financials[0].outstanding_amount.toLocaleString()} ج.م مستحقات غير محصلة.`,
                    path: "/finance",
                    severity: "info",
                });
            }

            setAlerts(newAlerts);

            // Process recent sessions for chart
            const sessionsFull = await getSessionsSupabase(100); // Fetch more for chart

            // Generate dynamic chart data for the last 7 days
            const days = [];
            const arabicDays: Record<string, string> = {
                'Saturday': 'السبت',
                'Sunday': 'الأحد',
                'Monday': 'الاثنين',
                'Tuesday': 'الثلاثاء',
                'Wednesday': 'الأربعاء',
                'Thursday': 'الخميس',
                'Friday': 'الجمعة',
            };

            for (let i = 6; i >= 0; i--) {
                const d = subDays(now, i);
                const dStr = format(d, 'yyyy-MM-dd');

                // Count sessions for this day
                const daySessions = sessionsFull.filter((s: any) =>
                    s.date === dStr || (s.created_at && s.created_at.startsWith(dStr))
                );

                days.push({
                    name: arabicDays[format(d, 'EEEE')] || format(d, 'EEEE'),
                    sessions: daySessions.length,
                    revenue: daySessions.reduce((acc, curr) => acc + (curr.price || 0), 0),
                });
            }

            setChartData(days);

        } catch (err: any) {
            setError(err?.message || 'فشل تحميل بيانات لوحة التحكم');
            console.error('Dashboard data error:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return { stats, alerts, recentActivity, chartData, isLoading, error, refetch: fetchData };
};
