/**
 * AI Context Builder — Fetches Supabase data to feed AI assistant
 * Builds compact text summaries for the system prompt
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Build full clinic context for the AI system prompt
 */
export async function buildClinicContext(): Promise<string> {
    const parts: string[] = [];

    try {
        // 1. Patient statistics
        const { count: totalPatients } = await supabase
            .from('patients')
            .select('*', { count: 'exact', head: true });

        const { count: activePatients } = await supabase
            .from('patients')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'active');

        const { count: archivedPatients } = await supabase
            .from('patients')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'archived');

        parts.push(`📊 إحصائيات المصابين:
- إجمالي المصابين: ${totalPatients || 0}
- المصابين النشطين: ${activePatients || 0}
- المصابين المؤرشفين: ${archivedPatients || 0}`);

        // 2. Recent patients (last 10)
        const { data: recentPatients } = await supabase
            .from('patients')
            .select('id, first_name, last_name, sport, injury_type, status, created_at')
            .order('created_at', { ascending: false })
            .limit(10);

        if (recentPatients && recentPatients.length > 0) {
            const patientList = recentPatients.map(p =>
                `  - ${p.first_name} ${p.last_name} | رياضة: ${p.sport || '—'} | إصابة: ${p.injury_type || '—'} | حالة: ${p.status}`
            ).join('\n');
            parts.push(`\n👥 آخر المصابين المسجلين:\n${patientList}`);
        }

        // 3. Session statistics
        const { count: totalSessions } = await supabase
            .from('rehab_sessions')
            .select('*', { count: 'exact', head: true });

        const today = new Date().toISOString().split('T')[0];
        const { count: todaySessions } = await supabase
            .from('rehab_sessions')
            .select('*', { count: 'exact', head: true })
            .eq('session_date', today);

        // Sessions this week
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const { count: weekSessions } = await supabase
            .from('rehab_sessions')
            .select('*', { count: 'exact', head: true })
            .gte('session_date', weekAgo.toISOString().split('T')[0]);

        parts.push(`\n🏋️ إحصائيات الجلسات:
- إجمالي الجلسات: ${totalSessions || 0}
- جلسات اليوم: ${todaySessions || 0}
- جلسات هذا الأسبوع: ${weekSessions || 0}`);

        // 4. Financial summary
        const { data: invoices } = await supabase
            .from('invoices')
            .select('amount, paid, paid_amount');

        if (invoices && invoices.length > 0) {
            const totalRevenue = invoices.reduce((sum, inv) => sum + (Number(inv.paid_amount) || 0), 0);
            const totalPending = invoices.filter(inv => !inv.paid).reduce((sum, inv) => sum + ((Number(inv.amount) || 0) - (Number(inv.paid_amount) || 0)), 0);
            const paidCount = invoices.filter(inv => inv.paid).length;
            const pendingCount = invoices.filter(inv => !inv.paid).length;

            parts.push(`\n💰 الملخص المالي:
- إجمالي المحصل: ${totalRevenue.toLocaleString()} ج.م
- مستحقات معلقة: ${totalPending.toLocaleString()} ج.م
- فواتير مدفوعة: ${paidCount}
- فواتير معلقة: ${pendingCount}`);
        }

        // 5. Recent sessions (last 5)
        const { data: recentSessions } = await supabase
            .from('rehab_sessions')
            .select(`
        id,
        session_date,
        exercise_name,
        sets,
        reps,
        intensity,
        pain_level,
        patient_id,
        patients!inner(first_name, last_name)
      `)
            .order('session_date', { ascending: false })
            .limit(5);

        if (recentSessions && recentSessions.length > 0) {
            const sessionList = recentSessions.map(s => {
                const patient = (s as any).patients;
                const name = patient ? `${patient.first_name} ${patient.last_name}` : 'غير معروف';
                return `  - ${name} | ${s.exercise_name || 'جلسة'} | شدة: ${s.intensity || '—'}/10 | ألم: ${s.pain_level || '—'}/10 | ${s.session_date}`;
            }).join('\n');
            parts.push(`\n📋 آخر الجلسات:\n${sessionList}`);
        }

        // 6. Alerts
        const alerts: string[] = [];

        // High pain patients
        const { data: highPainSessions } = await supabase
            .from('rehab_sessions')
            .select('patient_id, pain_level, patients!inner(first_name, last_name)')
            .gte('pain_level', 7)
            .order('session_date', { ascending: false })
            .limit(5);

        if (highPainSessions && highPainSessions.length > 0) {
            highPainSessions.forEach(s => {
                const p = (s as any).patients;
                alerts.push(`⚠️ مستوى ألم مرتفع (${s.pain_level}/10) — ${p?.first_name} ${p?.last_name}`);
            });
        }

        if (alerts.length > 0) {
            parts.push(`\n🚨 تنبيهات:\n${alerts.join('\n')}`);
        }

        parts.push(`\n📅 التاريخ الحالي: ${new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`);

    } catch (error) {
        console.error('Error building AI context:', error);
        parts.push('⚠️ تعذر تحميل بعض البيانات.');
    }

    return parts.join('\n');
}

/**
 * Build context for a specific patient
 */
export async function buildPatientContext(patientId: string): Promise<string> {
    try {
        const { data: patient } = await supabase
            .from('patients')
            .select('*')
            .eq('id', patientId)
            .single();

        if (!patient) return 'لم يتم العثور على المصاب.';

        const { data: sessions } = await supabase
            .from('rehab_sessions')
            .select('*')
            .eq('patient_id', patientId)
            .order('session_date', { ascending: false })
            .limit(10);

        const { data: invoices } = await supabase
            .from('invoices')
            .select('*')
            .eq('patient_id', patientId);

        const totalPaid = invoices?.reduce((sum, inv) => sum + (Number(inv.paid_amount) || 0), 0) || 0;
        const totalPending = invoices?.filter(inv => !inv.paid).reduce((sum, inv) => sum + ((Number(inv.amount) || 0) - (Number(inv.paid_amount) || 0)), 0) || 0;

        return `🏥 ملف المصاب: ${patient.first_name} ${patient.last_name}
- الرياضة: ${patient.sport || '—'}
- المركز: ${patient.sport_position || '—'}
- نوع الإصابة: ${patient.injury_type || '—'}
- الحالة: ${patient.status}
- الوزن: ${patient.weight || '—'} كجم
- الطول: ${patient.height || '—'} سم
- العمر: ${patient.age || '—'}

📊 إحصائيات الجلسات:
- عدد الجلسات: ${sessions?.length || 0}
- آخر جلسة: ${sessions?.[0]?.session_date || '—'}
- متوسط الشدة: ${sessions && sessions.length > 0 ? (sessions.reduce((a, s) => a + (s.intensity || 0), 0) / sessions.length).toFixed(1) : '—'}

💰 المالية:
- المدفوع: ${totalPaid.toLocaleString()} ج.م
- المعلق: ${totalPending.toLocaleString()} ج.م`;
    } catch (error) {
        console.error('Error building patient context:', error);
        return 'تعذر تحميل بيانات المصاب.';
    }
}
