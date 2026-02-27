import { useState, useEffect, useCallback } from 'react';
import { mainSupabase } from '@/lib/main-supabase';
import { getPatients, getSessionsSupabase } from '@/lib/supabase-client';
import { getFinancialDashboard } from '@/lib/backend-rpc';
import { format } from 'date-fns';

export interface Notification {
    id: string;
    type: 'announcement' | 'smart_alert';
    severity: 'info' | 'warning' | 'danger' | 'success';
    title: string;
    message: string;
    timestamp: string;
    path?: string;
    isRead: boolean;
    metadata?: any;
}

export const useNotifications = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = useCallback(async () => {
        try {
            setIsLoading(true);
            const readStatus = JSON.parse(localStorage.getItem('rehab_pro_read_notifications') || '{}');

            const allNotifications: Notification[] = [];

            // 1. Fetch Global Announcements
            const { data: announcements } = await mainSupabase
                .from('platform_announcements')
                .select('*')
                .eq('is_active', true)
                .order('created_at', { ascending: false });

            if (announcements) {
                announcements.forEach((ann: any) => {
                    allNotifications.push({
                        id: `ann-${ann.id}`,
                        type: 'announcement',
                        severity: ann.type === 'error' ? 'danger' : (ann.type || 'info'),
                        title: ann.title,
                        message: ann.message,
                        timestamp: ann.created_at,
                        isRead: !!readStatus[`ann-${ann.id}`],
                        metadata: ann
                    });
                });
            }

            // 2. Generate Smart Alerts (Logic based)
            const patients = await getPatients();
            const sessions = await getSessionsSupabase(20);
            const financials = await getFinancialDashboard(format(new Date(), 'yyyy-MM'));

            // Low Package Balance
            patients.forEach((p: any) => {
                if (p.package_balance > 0 && p.package_balance <= 2) {
                    const alertId = `smart-pkg-${p.id}`;
                    allNotifications.push({
                        id: alertId,
                        type: 'smart_alert',
                        severity: 'warning',
                        title: 'رصيد باقة منخفض',
                        message: `المصاب ${p.first_name} ${p.last_name} متبقي له ${p.package_balance} جلسات فقط.`,
                        timestamp: new Date().toISOString(),
                        path: `/patient/${p.id}`,
                        isRead: !!readStatus[alertId]
                    });
                }
            });

            // High Pain
            sessions.forEach((s: any) => {
                if (s.pain_level >= 7) {
                    const alertId = `smart-pain-${s.id}`;
                    allNotifications.push({
                        id: alertId,
                        type: 'smart_alert',
                        severity: 'danger',
                        title: 'تنبيه ألم مرتفع',
                        message: `سجل ${s.patientName} مستوى ألم ${s.pain_level}/10 في جلسة ${s.exercise_name || 'التمارين'}.`,
                        timestamp: s.created_at || new Date().toISOString(),
                        path: `/patient/${s.patient_id}`,
                        isRead: !!readStatus[alertId]
                    });
                }
            });

            // Financials
            if (financials && financials.length > 0 && financials[0].outstanding_amount > 2000) {
                const alertId = `smart-fin-today`;
                allNotifications.push({
                    id: alertId,
                    type: 'smart_alert',
                    severity: 'info',
                    title: 'مديونيات مرتفعة',
                    message: `إجمالي المستحقات غير المحصلة تجاوز ${financials[0].outstanding_amount.toLocaleString()} ج.م.`,
                    timestamp: new Date().toISOString(),
                    path: '/finance',
                    isRead: !!readStatus[alertId]
                });
            }

            // Sort by timestamp and read status
            const sorted = allNotifications.sort((a, b) => {
                // Unread first
                if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
                // Then by time
                return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
            });

            setNotifications(sorted);
            setUnreadCount(sorted.filter(n => !n.isRead).length);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const markAsRead = (id: string) => {
        const readStatus = JSON.parse(localStorage.getItem('rehab_pro_read_notifications') || '{}');
        readStatus[id] = true;
        localStorage.setItem('rehab_pro_read_notifications', JSON.stringify(readStatus));

        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
    };

    const markAllAsRead = () => {
        const readStatus = JSON.parse(localStorage.getItem('rehab_pro_read_notifications') || '{}');
        notifications.forEach(n => { readStatus[n.id] = true; });
        localStorage.setItem('rehab_pro_read_notifications', JSON.stringify(readStatus));

        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        setUnreadCount(0);
    };

    useEffect(() => {
        fetchNotifications();

        // Subscribe to real-time announcements
        const channel = mainSupabase
            .channel('announcements-changes')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'platform_announcements' }, () => {
                fetchNotifications();
            })
            .subscribe();

        return () => {
            mainSupabase.removeChannel(channel);
        };
    }, [fetchNotifications]);

    return { notifications, unreadCount, isLoading, markAsRead, markAllAsRead, refresh: fetchNotifications };
};
