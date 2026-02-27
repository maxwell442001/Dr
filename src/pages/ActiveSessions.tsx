"use client";

import React, { useState, useEffect } from 'react';
import { getDB, addSession, Patient, RehabSession, getEgyptDate } from '@/lib/db';
import { showSuccess, showError } from '@/utils/toast';
import Layout from '@/components/Layout';
import {
    Check, X, Save, User, DollarSign, FileText,
    Clock, Activity, AlertCircle, ChevronRight,
    CreditCard, Search, Zap
} from 'lucide-react';

// Design Tokens matching Dashboard (Index.tsx)
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');

  :root {
    --rp-bg-dark:     #080C16;
    --rp-surf:        #0F1624;
    --rp-surf2:       #161F32;
    --rp-surf3:       #1C2640;
    --rp-bord:        rgba(255,255,255,0.055);
    --rp-bord2:        rgba(255,255,255,0.09);
    --rp-gold-n:      #d8d2c8;
    --rp-gold-br:     #d8d2c8;
    --rp-blu:         #d8d2c8;
    --rp-tel:         #d8d2c8;
    --rp-err:         #F87171;
    --rp-suc:         #34D399;
    --rp-txt:         #EEF2FF;
    --rp-txt-mut:     #6B7A99;
    --rp-f-d:         'Cairo', sans-serif;
    --rp-f-b:         'Tajawal', sans-serif;
  }

  .log-root { font-family: var(--rp-f-b); color: var(--rp-txt); direction: rtl; }
  
  .card-premium {
    background: var(--rp-surf);
    border: 1px solid var(--rp-bord);
    border-radius: 18px;
    transition: all 0.25s ease;
    overflow: hidden;
  }
  .card-premium:hover {
    transform: translateY(-2px);
    box-shadow: 0 15px 35px rgba(0,0,0,0.4);
    border-color: var(--rp-bord2);
  }

  .btn-gold {
    background: linear-gradient(135deg, var(--rp-gold-n), var(--rp-gold-br));
    color: #1a0f00;
    font-family: var(--rp-f-d);
    font-weight: 700;
    transition: all 0.2s;
  }
  .btn-gold:hover { transform: scale(1.02); opacity: 0.9; }
  .btn-gold:active { transform: scale(0.98); }

  .price-input {
    background: var(--rp-surf2);
    border: 1px solid var(--rp-bord);
    border-radius: 10px;
    color: var(--rp-gold-br);
    font-family: var(--rp-f-d);
    font-weight: 900;
    text-align: center;
    transition: all 0.2s;
  }
  .price-input:focus {
    border-color: var(--rp-gold-n);
    box-shadow: 0 0 10px rgba(216,210,200,0.2);
  }

  @keyframes pulse-glow {
    0% { box-shadow: 0 0 0 0 rgba(216,210,200,0.4); }
    70% { box-shadow: 0 0 0 10px rgba(216,210,200,0); }
    100% { box-shadow: 0 0 0 0 rgba(216,210,200,0); }
  }
  .pulse-active { animation: pulse-glow 2s infinite; }
`;

interface DailyLogEntry {
    patientId: string;
    patientName: string;
    attended: boolean;
    notes: string;
    price: string;
    isPaid: boolean;
    isSaving: boolean;
    injuryType?: string;
}

const ActiveSessions = () => {
    const [entries, setEntries] = useState<DailyLogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const db = getDB();
        const activePatients = db.patients.filter(p => p.status === 'active');

        const initialEntries = activePatients.map(p => ({
            patientId: p.id,
            patientName: p.name,
            attended: false,
            notes: '',
            price: '',
            isPaid: false,
            isSaving: false,
            injuryType: p.injuryType
        }));

        setEntries(initialEntries);
        setLoading(false);
    }, []);

    const handleToggleAttendance = (index: number) => {
        const newEntries = [...entries];
        newEntries[index].attended = !newEntries[index].attended;
        setEntries(newEntries);
    };

    const handleTogglePaid = (index: number) => {
        const newEntries = [...entries];
        newEntries[index].isPaid = !newEntries[index].isPaid;
        setEntries(newEntries);
    };

    const handleChange = (index: number, field: string, value: any) => {
        const newEntries = [...entries];
        (newEntries[index] as any)[field] = value;
        setEntries(newEntries);
    };

    const handleSave = async (index: number) => {
        const entry = entries[index];
        if (!entry.attended) {
            showError('يرجى تحديد الحضور أولاً');
            return;
        }

        const newEntries = [...entries];
        newEntries[index].isSaving = true;
        setEntries(newEntries);

        try {
            addSession({
                patientId: entry.patientId,
                patientName: entry.patientName,
                date: getEgyptDate(),
                attended: true,
                notes: entry.notes,
                price: parseFloat(entry.price) || 0,
                isPaid: entry.isPaid,
                exercise: 'جلسة علاجية',
                reps: 0,
                sets: 0,
                intensity: 0,
                painLevel: 0
            });

            showSuccess(`تم تسجيل جلسة ${entry.patientName} بنجاح`);

            newEntries[index].isSaving = false;
            newEntries[index].attended = false;
            newEntries[index].notes = '';
            newEntries[index].price = '';
            newEntries[index].isPaid = false;
            setEntries(newEntries);
        } catch (err) {
            showError('فشل حفظ الجلسة');
            newEntries[index].isSaving = false;
            setEntries(newEntries);
        }
    };

    const filteredEntries = entries.filter(e =>
        e.patientName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) return (
        <Layout>
            <div style={{ background: '#080C16', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6B7A99' }}>
                جاري التحميل...
            </div>
        </Layout>
    );

    return (
        <Layout>
            <style>{CSS}</style>
            <div className="log-root" style={{ minHeight: "100vh", background: "#080C16", padding: "28px 32px 48px" }}>

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_#d8d2c8]"></span>
                            <p style={{ color: "var(--rp-txt-mut)", fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>نظام التحضير الذكي</p>
                        </div>
                        <h1 style={{ fontFamily: "var(--rp-f-d)", fontWeight: 900, fontSize: 32, color: "var(--rp-txt)", lineHeight: 1 }}>
                            سجل الجلسات اليومي
                        </h1>
                        <p style={{ color: "var(--rp-txt-mut)", fontSize: 13, marginTop: 8 }}>
                            {new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div style={{ position: 'relative' }}>
                            <Search size={18} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--rp-txt-mut)' }} />
                            <input
                                type="text"
                                placeholder="بحث عن مريض..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{
                                    width: 280, height: 46, padding: '0 45px 0 15px', background: 'var(--rp-surf2)',
                                    border: '1px solid var(--rp-bord)', borderRadius: 12, color: 'var(--rp-txt)',
                                    fontSize: 14, outline: 'none'
                                }}
                                className="focus:border-blue-500/50 transition-all"
                            />
                        </div>
                        <div style={{ background: 'var(--rp-surf2)', padding: '0 20px', height: 46, borderRadius: 12, border: '1px solid var(--rp-bord)', display: 'flex', alignItems: 'center', gap: 12 }}>
                            <User size={18} color="var(--rp-tel)" />
                            <div style={{ textAlign: 'left' }}>
                                <p style={{ fontSize: 10, color: 'var(--rp-txt-mut)', fontWeight: 700 }}>العدد</p>
                                <p style={{ fontSize: 14, fontWeight: 900, color: 'var(--rp-txt)' }}>{entries.length}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Entries List */}
                <div className="grid grid-cols-1 gap-4">
                    {filteredEntries.map((entry, idx) => (
                        <div
                            key={entry.patientId}
                            className="card-premium p-5"
                            style={{
                                background: entry.attended ? 'var(--rp-surf2)' : 'var(--rp-surf)',
                                borderColor: entry.attended ? 'rgba(216,210,200,0.3)' : 'var(--rp-bord)'
                            }}
                        >
                            <div className="flex flex-col lg:flex-row lg:items-center gap-8">

                                {/* Patient Info */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '280px' }}>
                                    <div style={{
                                        width: 52, height: 52, borderRadius: 15,
                                        background: entry.attended ? 'linear-gradient(135deg, #d8d2c8, #d8d2c8)' : 'var(--rp-surf2)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontFamily: 'var(--rp-f-d)', fontWeight: 900, fontSize: 20, color: '#fff',
                                        boxShadow: entry.attended ? '0 8px 20px rgba(216,210,200,0.3)' : 'none',
                                        transition: 'all 0.3s'
                                    }}>
                                        {entry.patientName.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--rp-txt)', fontFamily: 'var(--rp-f-d)' }}>{entry.patientName}</h3>
                                        <p style={{ fontSize: 11, color: 'var(--rp-txt-mut)', marginTop: 4 }}>{entry.injuryType || 'إصابة عامة'}</p>
                                    </div>
                                </div>

                                {/* Operation Controls */}
                                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-center">

                                    {/* Attendance Check */}
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => handleToggleAttendance(idx)}
                                            style={{
                                                flex: 1, height: 48, borderRadius: 12,
                                                background: entry.attended ? 'rgba(52,211,153,0.1)' : 'var(--rp-surf2)',
                                                border: entry.attended ? '1px solid var(--rp-suc)' : '1px solid var(--rp-bord)',
                                                color: entry.attended ? 'var(--rp-suc)' : 'var(--rp-txt-mut)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                                fontWeight: 700, fontSize: 13, transition: 'all 0.2s'
                                            }}
                                        >
                                            {entry.attended ? (
                                                <>
                                                    <Check size={18} strokeWidth={3} />
                                                    <span>تم تسجيل الحضور</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Clock size={18} />
                                                    <span>تسجيل حضور اليوم</span>
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    {/* Notes input */}
                                    <div style={{ position: 'relative' }}>
                                        <FileText size={14} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--rp-txt-mut)' }} />
                                        <input
                                            type="text"
                                            placeholder="ملحوظة عن حالة اليوم..."
                                            value={entry.notes}
                                            onChange={(e) => handleChange(idx, 'notes', e.target.value)}
                                            style={{
                                                width: '100%', height: 48, padding: '0 40px 0 15px', background: 'var(--rp-surf2)',
                                                border: '1px solid var(--rp-bord)', borderRadius: 12, color: 'var(--rp-txt)',
                                                fontSize: 13, outline: 'none'
                                            }}
                                            className="focus:border-white/20"
                                        />
                                    </div>

                                    {/* Price & Paid Status */}
                                    <div className="flex items-center gap-3">
                                        <div style={{ position: 'relative', flex: 1 }}>
                                            <input
                                                type="number"
                                                placeholder="0.00"
                                                value={entry.price}
                                                onChange={(e) => handleChange(idx, 'price', e.target.value)}
                                                className="price-input w-full h-[48px]"
                                                style={{ padding: '0 10px 0 35px' }}
                                            />
                                            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 10, color: 'var(--rp-txt-mut)', fontWeight: 700 }}>EGP</span>
                                        </div>
                                        <button
                                            onClick={() => handleTogglePaid(idx)}
                                            style={{
                                                width: 48, height: 48, borderRadius: 12,
                                                background: entry.isPaid ? 'var(--rp-blu)' : 'var(--rp-surf2)',
                                                color: entry.isPaid ? 'white' : 'var(--rp-txt-mut)',
                                                border: '1px solid var(--rp-bord)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s'
                                            }}
                                            title="تم الدفع"
                                        >
                                            <DollarSign size={20} />
                                        </button>
                                    </div>

                                    {/* Save Action */}
                                    <button
                                        onClick={() => handleSave(idx)}
                                        disabled={entry.isSaving || !entry.attended}
                                        className={`btn-gold w-full h-[48px] rounded-12 flex items-center justify-center gap-2 ${(!entry.attended || entry.isSaving) ? 'opacity-20 grayscale cursor-not-allowed' : ''}`}
                                        style={{ borderRadius: 12 }}
                                    >
                                        {entry.isSaving ? 'جارِ الحفظ...' : (
                                            <>
                                                <Zap size={18} fill="currentColor" />
                                                حفظ السجل اليومي
                                            </>
                                        )}
                                    </button>

                                </div>
                            </div>
                        </div>
                    ))}

                    {filteredEntries.length === 0 && (
                        <div style={{ textAlign: "center", padding: "80px 0", color: "var(--rp-txt-mut)" }}>
                            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--rp-surf2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                                <Search size={32} />
                            </div>
                            <p style={{ fontSize: 16, fontFamily: "var(--rp-f-d)" }}>لا يوجد مصابين نشطين حالياً</p>
                            <p style={{ fontSize: 12, marginTop: 8 }}>تأكد من وجود مصابين بحالة "نشط" في النظام</p>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default ActiveSessions;
