"use client";

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, Patient, saveDB } from '@/lib/db';
import { RefreshCw, Search, Archive as ArchiveIcon } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { showSuccess } from '@/utils/toast';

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
  const [archivedPatients, setArchivedPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const db = getDB();
    setArchivedPatients(db.patients.filter((p: Patient) => p.status === 'archived'));
  }, []);

  const restorePatient = (id: string) => {
    const db = getDB();
    db.patients = db.patients.map((p: Patient) => 
      p.id === id ? { ...p, status: 'active' } : p
    );
    saveDB(db);
    setArchivedPatients(db.patients.filter((p: Patient) => p.status === 'archived'));
    showSuccess('تم استعادة المريض للقائمة النشطة');
  };

  const filtered = archivedPatients.filter(p => p.name.includes(searchTerm));

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="rp-root" style={{ background: "var(--rp-bg)", minHeight: "100vh", padding: "32px" }}>
        {/* Header */}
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
            إدارة وسترجاع المرضى المؤرشفين
          </p>
        </div>

        {/* Search Bar */}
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

        {/* Archive Table */}
        <div
          className="rp-card-hover rp-fadeUp"
          style={{
            background: "var(--rp-surface)",
            border: "1px solid var(--rp-border)",
            borderRadius: "var(--rp-r)",
            overflow: "hidden",
          }}
        >
          <div style={{
            overflowX: "auto"
          }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
            }}>
              <thead>
                <tr style={{
                  background: "var(--rp-surface2)",
                  borderBottom: "1px solid var(--rp-border2)",
                }}>
                  <th style={{
                    padding: "16px 20px",
                    textAlign: "right",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "var(--rp-text-muted)",
                    fontFamily: "var(--rp-font-b)",
                  }}>الرقم التعريفي</th>
                  <th style={{
                    padding: "16px 20px",
                    textAlign: "right",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "var(--rp-text-muted)",
                    fontFamily: "var(--rp-font-b)",
                  }}>الاسم</th>
                  <th style={{
                    padding: "16px 20px",
                    textAlign: "right",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "var(--rp-text-muted)",
                    fontFamily: "var(--rp-font-b)",
                  }}>الرياضة</th>
                  <th style={{
                    padding: "16px 20px",
                    textAlign: "right",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "var(--rp-text-muted)",
                    fontFamily: "var(--rp-font-b)",
                  }}>تاريخ الأرشفة</th>
                  <th style={{
                    padding: "16px 20px",
                    textAlign: "center",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "var(--rp-text-muted)",
                    fontFamily: "var(--rp-font-b)",
                  }}>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{
                      padding: "48px 20px",
                      textAlign: "center",
                      color: "var(--rp-text-muted)",
                      fontSize: 14,
                      borderTop: "1px solid var(--rp-border)",
                    }}>
                      الأرشيف فارغ حالياً
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr
                      key={p.id}
                      className="rp-row-hover"
                      style={{
                        borderTop: "1px solid var(--rp-border)",
                      }}
                    >
                      <td style={{
                        padding: "16px 20px",
                        fontSize: 12,
                        fontFamily: "monospace",
                        fontWeight: 700,
                        color: "var(--rp-gold)",
                      }}>{p.id}</td>
                      <td style={{
                        padding: "16px 20px",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "var(--rp-text)",
                        fontFamily: "var(--rp-font-b)",
                      }}>{p.name}</td>
                      <td style={{
                        padding: "16px 20px",
                        fontSize: 13,
                        color: "var(--rp-text-muted)",
                        fontFamily: "var(--rp-font-b)",
                      }}>{p.sport}</td>
                      <td style={{
                        padding: "16px 20px",
                        fontSize: 13,
                        color: "var(--rp-text-muted)",
                        fontFamily: "var(--rp-font-b)",
                      }}>
                        {new Date(p.createdAt).toLocaleDateString('ar-EG')}
                      </td>
                      <td style={{
                        padding: "16px 20px",
                        textAlign: "center",
                      }}>
                        <button
                          onClick={() => restorePatient(p.id)}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            padding: "8px 12px",
                            background: "rgba(52,211,153,0.12)",
                            border: "1px solid rgba(52,211,153,0.3)",
                            borderRadius: "8px",
                            color: "var(--rp-success)",
                            fontFamily: "var(--rp-font-b)",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                            transition: "all .2s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "rgba(52,211,153,0.2)";
                            e.currentTarget.style.borderColor = "rgba(52,211,153,0.5)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "rgba(52,211,153,0.12)";
                            e.currentTarget.style.borderColor = "rgba(52,211,153,0.3)";
                          }}
                        >
                          <RefreshCw size={14} />
                          استعادة النشاط
                        </button>
                      </td>
                    </tr>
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