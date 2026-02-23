"use client";

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, RehabSession, Patient } from '@/lib/db';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Activity, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const Rehab = () => {
  const [sessions, setSessions] = useState<(RehabSession & { patientName: string })[]>([]);

  useEffect(() => {
    const db = getDB();
    const allSessions = db.sessions.map((s: RehabSession) => {
      const patient = db.patients.find((p: Patient) => p.id === s.patientId);
      return { ...s, patientName: patient?.name || 'مريض غير معروف' };
    });
    setSessions(allSessions.reverse());
  }, []);

  return (
    <Layout>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="text-right">التاريخ</TableHead>
              <TableHead className="text-right">المريض</TableHead>
              <TableHead className="text-right">التمرين</TableHead>
              <TableHead className="text-right">الجرعة (مجموعات × تكرار)</TableHead>
              <TableHead className="text-center">الشدة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-slate-400">
                  لا توجد جلسات مسجلة حالياً
                </TableCell>
              </TableRow>
            ) : (
              sessions.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="text-sm">
                    {new Date(s.date).toLocaleDateString('ar-EG')}
                  </TableCell>
                  <TableCell>
                    <Link to={`/patient/${s.patientId}`} className="flex items-center gap-2 text-blue-600 hover:underline">
                      <User className="w-3 h-3" />
                      {s.patientName}
                    </Link>
                  </TableCell>
                  <TableCell className="font-medium">{s.exercise}</TableCell>
                  <TableCell>{s.sets} × {s.reps}</TableCell>
                  <TableCell className="text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      s.intensity > 7 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {s.intensity}/10
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Layout>
  );
};

export default Rehab;