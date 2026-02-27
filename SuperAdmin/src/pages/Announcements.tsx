"use client";

import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { supabase } from "@/lib/supabase";
import {
    Bell, Send, Info, AlertTriangle, CheckCircle,
    Trash2, Search, Filter, Megaphone, Clock
} from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";

const Announcements = () => {
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    // Form state
    const [newAnnouncement, setNewAnnouncement] = useState({
        title: "",
        message: "",
        type: "info",
        priority: "normal",
        target_tenant_id: "",
        is_active: true
    });

    const [tenants, setTenants] = useState<any[]>([]);

    useEffect(() => {
        fetchAnnouncements();
        fetchTenants();
    }, []);

    const fetchAnnouncements = async () => {
        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('platform_announcements')
                .select('*, sender:sender_id(username), tenant:target_tenant_id(name)')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setAnnouncements(data || []);
        } catch (error: any) {
            showError("خطأ في جلب التنبيهات: " + error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchTenants = async () => {
        try {
            const { data, error } = await supabase
                .from('tenants')
                .select('id, name')
                .eq('status', 'active');
            if (error) throw error;
            setTenants(data || []);
        } catch (error) {
            console.error("Error fetching tenants:", error);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newAnnouncement.title || !newAnnouncement.message) {
            showError("يرجى إدخال العنوان والرسالة");
            return;
        }

        setIsSaving(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();

            const { error } = await supabase
                .from('platform_announcements')
                .insert([{
                    ...newAnnouncement,
                    sender_id: user?.id,
                    target_tenant_id: newAnnouncement.target_tenant_id || null
                }]);

            if (error) throw error;

            showSuccess("تم إرسال التنبيه بنجاح");
            setNewAnnouncement({
                title: "",
                message: "",
                type: "info",
                priority: "normal",
                target_tenant_id: "",
                is_active: true
            });
            fetchAnnouncements();
        } catch (error: any) {
            showError("خطأ في إرسال التنبيه: " + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("هل أنت متأكد من حذف هذا التنبيه؟")) return;

        try {
            const { error } = await supabase
                .from('platform_announcements')
                .delete()
                .eq('id', id);

            if (error) throw error;
            showSuccess("تم حذف التنبيه");
            fetchAnnouncements();
        } catch (error: any) {
            showError("خطأ في الحذف: " + error.message);
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'warning': return <AlertTriangle className="text-yellow-500" />;
            case 'success': return <CheckCircle className="text-green-500" />;
            case 'error': return <Trash2 className="text-red-500" />;
            default: return <Info className="text-blue-500" />;
        }
    };

    const filteredAnnouncements = announcements.filter(a =>
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.message.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Layout>
            <div className="space-y-8 animate-in fade-in duration-500">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 font-cairo">الإشعارات العامة</h1>
                        <p className="text-slate-500 mt-2">إرسال تنبيهات وتحديثات لجميع العيادات أو عيادة محددة</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Send Announcement Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 sticky top-24">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <Send className="w-5 h-5 text-blue-600" />
                                إرسال تنبيه جديد
                            </h2>
                            <form onSubmit={handleCreate} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">العنوان</label>
                                    <input
                                        type="text"
                                        value={newAnnouncement.title}
                                        onChange={e => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        placeholder="مثلاً: تحديث نظام جديد"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">الرسالة</label>
                                    <textarea
                                        rows={4}
                                        value={newAnnouncement.message}
                                        onChange={e => setNewAnnouncement({ ...newAnnouncement, message: e.target.value })}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        placeholder="اكتب تفاصيل الإشعار هنا..."
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">النوع</label>
                                        <select
                                            value={newAnnouncement.type}
                                            onChange={e => setNewAnnouncement({ ...newAnnouncement, type: e.target.value })}
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                                        >
                                            <option value="info">معلومات</option>
                                            <option value="warning">تحذير</option>
                                            <option value="success">نجاح</option>
                                            <option value="error">تنبيه خطر</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">الأولوية</label>
                                        <select
                                            value={newAnnouncement.priority}
                                            onChange={e => setNewAnnouncement({ ...newAnnouncement, priority: e.target.value })}
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                                        >
                                            <option value="low">منخفضة</option>
                                            <option value="normal">عادية</option>
                                            <option value="high">عالية</option>
                                            <option value="urgent">عاجل جداً</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">العيادة المستهدفة</label>
                                    <select
                                        value={newAnnouncement.target_tenant_id}
                                        onChange={e => setNewAnnouncement({ ...newAnnouncement, target_tenant_id: e.target.value })}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                                    >
                                        <option value="">جميع العيادات (عام)</option>
                                        {tenants.map(t => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200 disabled:opacity-50"
                                >
                                    <Send className="w-5 h-5" />
                                    {isSaving ? "جاري الإرسال..." : "إرسال الإشعار الآن"}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Announcements List */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100">
                            <Search className="w-5 h-5 text-slate-400" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="flex-1 bg-transparent border-none outline-none font-bold"
                                placeholder="بحث في الإشعارات..."
                            />
                        </div>

                        {isLoading ? (
                            <div className="p-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                                <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                                <p className="text-slate-500 font-bold">جاري تحميل سجل الإشعارات...</p>
                            </div>
                        ) : filteredAnnouncements.length === 0 ? (
                            <div className="p-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                                <Megaphone className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                                <p className="text-slate-500 font-bold">لا يوجد إشعارات مرسلة حالياً</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredAnnouncements.map((ann) => (
                                    <div key={ann.id} className="bg-white p-6 rounded-2xl border border-slate-100 hover:shadow-md transition-all group">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-start gap-4">
                                                <div className={`p-3 rounded-xl ${ann.type === 'warning' ? 'bg-yellow-100' :
                                                        ann.type === 'success' ? 'bg-green-100' :
                                                            ann.type === 'error' ? 'bg-red-100' : 'bg-blue-100'
                                                    }`}>
                                                    {getTypeIcon(ann.type)}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h3 className="font-bold text-slate-900 text-lg">{ann.title}</h3>
                                                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${ann.priority === 'urgent' ? 'bg-red-600 text-white' :
                                                                ann.priority === 'high' ? 'bg-orange-100 text-orange-600' :
                                                                    'bg-slate-100 text-slate-600'
                                                            }`}>
                                                            {ann.priority}
                                                        </span>
                                                    </div>
                                                    <p className="text-slate-600 whitespace-pre-wrap mb-4">{ann.message}</p>
                                                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />
                                                            {new Date(ann.created_at).toLocaleString('ar-EG')}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Globe className="w-3 h-3" />
                                                            مستهدف: {ann.tenant?.name || "الجميع (عام)"}
                                                        </span>
                                                        {ann.sender && (
                                                            <span>المرسل: {ann.sender.username}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleDelete(ann.id)}
                                                className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-600 transition-all"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Announcements;
