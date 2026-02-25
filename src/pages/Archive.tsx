"use client";

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, Patient, saveDB, getPatientById } from '@/lib/db';
import { RefreshCw, Search, Archive as ArchiveIcon, Plus, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { showSuccess } from '@/utils/toast';
import { useNavigate } from 'react-router-dom';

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
    --rp-success:     #34D399;
    --rp-text:        #EEF2FF;
    --rp-text-muted:  #6B7A99;
    --rp-font-d:      'Cairo', sans-serif;
    --rp-font-b:      'Tajawal', sans-serif;
    --rp-r:           16px;
  }

  .rp-root { font-family: var(--rp-font-b); color: var(--rp-text); direction: rtl; }
  .rp-root ::-webkit-scrollbar { width: 4px; height: 4px; }
  .rp-root ::-webkit-scrollbar-track { background: transparent; }
  .rp-root ::-webkit-scrollbar-thumb { background: var(--rp-border2); border-radius: 99px; }

  @keyframes rp-fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }
  .rp-fadeUp  { animation: rp-fadeUp .45s ease both; }
  .rp-card-hover { transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease; }
  .rp-card-hover:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(0,0,0,.35); border-color: var(--rp-border2) !important; }
  .rp-row-hover { transition: background .15s, border-color .15s; }
  .rp-row-hover:hover { background: var(--rp-surface3) !important; border-color: rgba(200,168,75,.18) !important; }
`;

const Archive = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'archived' | 'active'>('archived');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'rehab' | 'performance' | 'recovery' | 'club'>('all');
  const [expandedPatient, setExpandedPatient] = useState<string | null>(null);

  const loadPatients = () => {
    const db = getDB();
    setPatients(db.patients);
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const toggleStatus = (id: string, current: string) => {
    const db = getDB();
    db.patients = db.patients.map((p: Patient) =>
      p.id === id ? { ...p, status: current === 'active' ? 'archived' : 'active' } : p
    );
    saveDB(db);
    loadPatients();
    showSuccess(current === 'active' ? 'تم تعطيل حساب المصاب بنجاح' : 'تم تنشيط حساب المصاب بنجاح');
  };

  const handleDeletePatient = (id: string, name: string) => {
    if (window.confirm(`هل أنت متأكد من حذف المصاب "${name}" نهائياً؟`)) {
      const db = getDB();
      db.patients = db.patients.filter((p: Patient) => p.id !== id);
      db.sessions = db.sessions.filter((s: any) => s.patientId !== id);
      saveDB(db);
      loadPatients();
      showSuccess('تم حذف المصاب بنجاح');
    }
  };

  const handleAddNewPatient = (patientId: string) => {
    const patient = getPatientById(patientId);
    if (patient) {
      navigate('/add-patient', { state: { prefilledPatient: patient } });
    }
  };

  const filtered = patients.filter(p =>
    p.status === activeTab &&
    (selectedCategory === 'all' || p.category === selectedCategory) &&
    (p.name.includes(searchTerm) || p.phone?.includes(searchTerm))
  );

  const getCategoryLabel = (category?: string): string => {
    switch(category) {
      case 'rehab': return '🎯 تأهيل';
      case 'performance': return '🚀 تحسين أداء';
      case 'recovery': return '❄️ استشفاء';
      case 'club': return '🏆 النادي';
      default: return 'بدون فئة';
    }
  };

  const getPatientSessions = (patientId: string) => {
    return getDB().sessions
      .filter((s: any) => s.patientId === patientId)
      .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const renderExpandedSessions = (patientId: string) => {
    const sessions = getPatientSessions(patientId);
    
    if (sessions.length === 0) {
      return <div style={{ color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>لا توجد جلسات مسجلة</div>;
    }
    
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {sessions.map((session: any, idx: number) => (
          <div
            key={session.id || idx}
            style={{
              background: "var(--rp-surface)",
              border: "1px solid var(--rp-border)",
              borderRadius: 12,
              padding: 16,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: 16,
            }}
          >
            <div>
              <div style={{ fontSize: 11, color: "var(--rp-text-muted)", marginBottom: 4, fontFamily: "var(--rp-font-b)" }}>التاريخ</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)" }}>
                {new Date(session.date).toLocaleDateString('ar-EG')}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--rp-text-muted)", marginBottom: 4, fontFamily: "var(--rp-font-b)" }}>الوقت</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)" }}>
                {session.time || '-'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--rp-text-muted)", marginBottom: 4, fontFamily: "var(--rp-font-b)" }}>نوع الجلسة</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)" }}>
                {session.type || session.exercise || '-'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--rp-text-muted)", marginBottom: 4, fontFamily: "var(--rp-font-b)" }}>السعر</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--rp-success)", fontFamily: "var(--rp-font-b)" }}>
                {session.price ? `${session.price} ₪` : '-'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--rp-text-muted)", marginBottom: 4, fontFamily: "var(--rp-font-b)" }}>الحضور</div>
              <div style={{ fontSize: 13, fontWeight: 600, fontFamily: "var(--rp-font-b)" }}>
                {session.attended === true ? (
                  <span style={{ color: "var(--rp-success)" }}>حضر</span>
                ) : session.attended === false ? (
                  <span style={{ color: "#F87171" }}>لم يحضر</span>
                ) : (
                  <span style={{ color: "var(--rp-text-muted)" }}>-</span>
                )}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--rp-text-muted)", marginBottom: 4, fontFamily: "var(--rp-font-b)" }}>مستوى الألم</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)" }}>
                {session.painLevel !== undefined ? `${session.painLevel}/10` : '-'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--rp-text-muted)", marginBottom: 4, fontFamily: "var(--rp-font-b)" }}>مدة الجلسة</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)" }}>
                {session.duration ? `${session.duration} دقيقة` : '-'}
              </div>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <div style={{ fontSize: 11, color: "var(--rp-text-muted)", marginBottom: 4, fontFamily: "var(--rp-font-b)" }}>التعليقات والملاحظات</div>
              <div style={{ fontSize: 13, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)", background: "var(--rp-surface3)", padding: 12, borderRadius: 8 }}>
                {session.notes || session.exercises || '-'}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="rp-root" style={{ background: "var(--rp-bg)", minHeight: "100vh", padding: "32px" }}>
        <div style={{ marginBottom: "32px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: "rgba(200,168,75,0.15)", border: "1px solid rgba(200,168,75,0.3)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--rp-gold)"
            }}>
              <ArchiveIcon size={20} />
            </div>
            <h1 style={{
              fontSize: 32, fontWeight: 900, fontFamily: "var(--rp-font-d)",
              margin: 0, color: "var(--rp-text)"
            }}>
              الأرشيف
            </h1>
          </div>
          <p style={{ color: "var(--rp-text-muted)", fontSize: 14, fontFamily: "var(--rp-font-b)", margin: 0 }}>
            إدارة تنشيط وتعطيل حسابات المصابين والأرشفة
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 20, background: 'var(--rp-surface)', padding: 4, borderRadius: 12, width: 'fit-content', border: '1px solid var(--rp-border)' }}>
          {[
            { id: 'archived', label: 'المصابين المؤرشفين', icon: ArchiveIcon },
            { id: 'active', label: 'المصابين النشطين', icon: RefreshCw },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 9,
                border: 'none', cursor: 'pointer', fontFamily: 'var(--rp-font-b)', fontSize: 13, fontWeight: 700,
                background: activeTab === t.id ? 'var(--rp-gold)' : 'transparent',
                color: activeTab === t.id ? '#1a0f00' : 'var(--rp-text-muted)',
                transition: 'all .2s',
              }}
            >
              <t.icon size={14} />
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'الكل', icon: '📊' },
            { id: 'rehab', label: '🎯 تأهيل', icon: '🎯' },
            { id: 'performance', label: '🚀 تحسين أداء', icon: '🚀' },
            { id: 'recovery', label: '❄️ استشفاء', icon: '❄️' },
            { id: 'club', label: '🏆 النادي', icon: '🏆' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id as any)}
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                border: selectedCategory === cat.id ? '2px solid var(--rp-gold)' : '1px solid var(--rp-border)',
                background: selectedCategory === cat.id ? 'rgba(200,168,75,0.1)' : 'var(--rp-surface)',
                color: selectedCategory === cat.id ? 'var(--rp-gold)' : 'var(--rp-text-muted)',
                fontFamily: 'var(--rp-font-b)',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all .2s',
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div style={{ marginBottom: "32px", maxWidth: "400px" }}>
          <div style={{ position: "relative" }}>
            <Search style={{
              position: "absolute", right: "12px", top: "50%",
              transform: "translateY(-50%)", color: "var(--rp-text-muted)",
              width: 16, height: 16
            }} />
            <Input
              placeholder="بحث في الأرشيف..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                background: "var(--rp-surface)",
                border: "1px solid var(--rp-border)",
                borderRadius: "var(--rp-r)",
                color: "var(--rp-text)",
                paddingRight: "40px",
                fontFamily: "var(--rp-font-b)",
              }}
            />
          </div>
        </div>

        <div
          className="rp-card-hover rp-fadeUp"
          style={{
            background: "var(--rp-surface)",
            border: "1px solid var(--rp-border)",
            borderRadius: "var(--rp-r)",
            overflow: "hidden",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--rp-surface2)", borderBottom: "1px solid var(--rp-border2)" }}>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}></th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>الرقم التعريفي</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>الاسم</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>الفئة</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>نوع الإصابة</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>الرياضة / النادي</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>تاريخ الأرشفة</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>عدد الجلسات</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>سعر الجلسة</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>حضر</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>التعليق</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={12} style={{ padding: "48px 20px", textAlign: "center", color: "var(--rp-text-muted)", fontSize: 14, borderTop: "1px solid var(--rp-border)" }}>
                      لا توجد نتائج
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <React.Fragment key={p.id}>
                      <tr className="rp-row-hover" style={{ borderTop: "1px solid var(--rp-border)" }}>
                        <td style={{ padding: "16px 20px" }}>
                          <button
                            onClick={() => setExpandedPatient(expandedPatient === p.id ? null : p.id)}
                            style={{ background: "none", border: "none", cursor: "pointer", padding: 4, display: "flex", alignItems: "center", color: "var(--rp-gold)" }}
                          >
                            {expandedPatient === p.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </button>
                        </td>
                        <td style={{ padding: "16px 20px", fontSize: 12, fontFamily: "monospace", fontWeight: 700, color: "var(--rp-gold)" }}>{p.id}</td>
                        <td style={{ padding: "16px 20px", fontSize: 13, fontWeight: 600, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)" }}>{p.name}</td>
                        <td style={{ padding: "16px 20px", fontSize: 13, fontWeight: 600, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)" }}>{getCategoryLabel(p.category)}</td>
                        <td style={{ padding: "16px 20px", fontSize: 13, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>{p.injuryType || 'بدون'}</td>
                        <td style={{ padding: "16px 20px", fontSize: 13, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>{p.club || p.sport || 'بدون'}</td>
                        <td style={{ padding: "16px 20px", fontSize: 13, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)" }}>{new Date(p.createdAt).toLocaleDateString('ar-EG')}</td>
                        <td style={{ padding: "16px 20px", fontSize: 13, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)", fontWeight: 700 }}>{getDB().sessions.filter(s => s.patientId === p.id).length}</td>
                        <td style={{ padding: "16px 20px", fontSize: 13, color: "var(--rp-text)", fontFamily: "var(--rp-font-b)", fontWeight: 700 }}>
                          {(() => {
                            const sessions = getPatientSessions(p.id);
                            return sessions[0]?.price ? `${sessions[0].price} ₪` : '-';
                          })()}
                        </td>
                        <td style={{ padding: "16px 20px", fontSize: 13, fontFamily: "var(--rp-font-b)" }}>
                          {(() => {
                            const sessions = getPatientSessions(p.id);
                            const attended = sessions[0]?.attended;
                            if (attended === true) return <span style={{ color: "var(--rp-success)", fontWeight: 700 }}>نعم</span>;
                            if (attended === false) return <span style={{ color: "#F87171", fontWeight: 700 }}>لا</span>;
                            return '-';
                          })()}
                        </td>
                        <td style={{ padding: "16px 20px", fontSize: 13, color: "var(--rp-text-muted)", fontFamily: "var(--rp-font-b)", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {(() => {
                            const sessions = getPatientSessions(p.id);
                            return sessions[0]?.notes || '-';
                          })()}
                        </td>
                        <td style={{ padding: "16px 20px", textAlign: "center" }}>
                          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                            <button
                              onClick={() => handleAddNewPatient(p.id)}
                              title="إضافة مصاب جديد باستخدام البيانات القديمة"
                              style={{
                                display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 14px",
                                background: "rgba(79,142,247,0.12)", border: "1px solid rgba(79,142,247,0.3)",
                                borderRadius: "10px", color: "#4F8EF7", fontFamily: "var(--rp-font-b)", fontSize: 12, fontWeight: 700,
                                cursor: "pointer", transition: "all .2s ease",
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(79,142,247,0.2)"; e.currentTarget.style.borderColor = "rgba(79,142,247,0.5)"; }}
                              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(79,142,247,0.12)"; e.currentTarget.style.borderColor = "rgba(79,142,247,0.3)"; }}
                            >
                              <Plus size={14} />
                              إضافة جديد
                            </button>
                            <button
                              onClick={() => toggleStatus(p.id, p.status)}
                              style={{
                                display: "inline-flex", alignItems: "center", gap: "8px", padding: "8px 16px",
                                background: p.status === 'active' ? "rgba(248,113,113,0.12)" : "rgba(52,211,153,0.12)",
                                border: `1px solid ${p.status === 'active' ? "rgba(248,113,113,0.3)" : "rgba(52,211,153,0.3)"}`,
                                borderRadius: "10px", color: p.status === 'active' ? "#F87171" : "var(--rp-success)",
                                fontFamily: "var(--rp-font-b)", fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all .2s ease",
                              }}
                            >
                              {p.status === 'active' ? <><ArchiveIcon size={14} /> تعطيل</> : <><RefreshCw size={14} /> تنشيط</>}
                            </button>
                            <button
                              onClick={() => handleDeletePatient(p.id, p.name)}
                              title="حذف المصاب نهائياً"
                              style={{
                                display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 14px",
                                background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.3)",
                                borderRadius: "10px", color: "#F87171", fontFamily: "var(--rp-font-b)", fontSize: 12, fontWeight: 700,
                                cursor: "pointer", transition: "all .2s ease",
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(248,113,113,0.2)"; e.currentTarget.style.borderColor = "rgba(248,113,113,0.5)"; }}
                              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(248,113,113,0.12)"; e.currentTarget.style.borderColor = "rgba(248,113,113,0.3)"; }}
                            >
                              <Trash2 size={14} />
                              حذف
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedPatient === p.id && (
                        <tr>
                          <td colSpan={12} style={{ padding: "0 20px 20px", background: "var(--rp-surface2)" }}>
                            <div style={{ padding: "16px 0" }}>
                              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--rp-gold)", marginBottom: 16, fontFamily: "var(--rp-font-b)" }}>
                                {`سجل الجلسات (${getPatientSessions(p.id).length})`}
                              </div>
                              {renderExpandedSessions(p.id)}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Archive;
