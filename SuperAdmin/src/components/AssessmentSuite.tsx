"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Plus, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { getDB, saveDB, ClinicalMetric } from '@/lib/db';
import { showSuccess } from '@/utils/toast';
import { GlowCard, GlassBadge } from './GlowCard';

interface AssessmentSuiteProps {
  patientId: string;
}

const AssessmentSuite = ({ patientId }: AssessmentSuiteProps) => {
  const [metrics, setMetrics] = useState<ClinicalMetric[]>([]);
  const [activeCategory, setActiveCategory] = useState<ClinicalMetric['category']>('ROM');

  useEffect(() => {
    const db = getDB();
    setMetrics((db.metrics || []).filter((m: ClinicalMetric) => m.patientId === patientId));
  }, [patientId]);

  const handleAddMetric = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newMetric: ClinicalMetric = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      date: new Date().toISOString(),
      category: activeCategory,
      name: formData.get('name') as string,
      affectedValue: Number(formData.get('affectedValue')),
      unaffectedValue: formData.get('unaffectedValue') ? Number(formData.get('unaffectedValue')) : undefined,
      unit: formData.get('unit') as string,
    };

    const db = getDB();
    if (!db.metrics) db.metrics = [];
    db.metrics.push(newMetric);
    saveDB(db);
    // Sync with Supabase
    import('@/lib/supabase-client').then(({ addMetricSupabase }) => {
      addMetricSupabase({
        id: newMetric.id,
        patient_id: newMetric.patientId,
        metric_date: newMetric.date,
        category: newMetric.category,
        metric_name: newMetric.name,
        affected_side_value: newMetric.affectedValue,
        unaffected_side_value: newMetric.unaffectedValue || null,
        measurement_unit: newMetric.unit,
      });
    });
    setMetrics([...metrics, newMetric]);
    showSuccess('تم تسجيل القياس بنجاح');
    (e.target as HTMLFormElement).reset();
  };

  const getComparison = (metricName: string) => {
    const filtered = metrics.filter(m => m.name === metricName).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    if (filtered.length < 2) return null;

    const latest = filtered[filtered.length - 1];
    const previous = filtered[filtered.length - 2];
    const diff = latest.affectedValue - previous.affectedValue;
    const percent = ((diff / previous.affectedValue) * 100).toFixed(1);

    return { diff, percent, latest, previous };
  };

  const uniqueMetricNames = Array.from(new Set(metrics.filter(m => m.category === activeCategory).map(m => m.name)));

  const chartData = metrics
    .filter(m => m.category === activeCategory)
    .reduce((acc: any[], curr) => {
      const date = new Date(curr.date).toLocaleDateString('ar-EG');
      let entry = acc.find(d => d.date === date);
      if (!entry) {
        entry = { date };
        acc.push(entry);
      }
      entry[curr.name] = curr.affectedValue;
      return acc;
    }, []);

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'ROM', label: 'المدى الحركي (ROM)' },
          { id: 'Strength', label: 'القوة العضلية' },
          { id: 'Girth', label: 'القياسات الأنثروبومترية' },
          { id: 'Functional', label: 'الاختبارات الوظيفية' }
        ].map((cat) => (
          <Button
            key={cat.id}
            variant={activeCategory === cat.id ? 'default' : 'outline'}
            onClick={() => setActiveCategory(cat.id as any)}
            className="whitespace-nowrap"
          >
            {cat.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlowCard className="lg:col-span-1">
          <div className="space-y-4">
            <GlassBadge>إدخال قياس جديد</GlassBadge>
            <form onSubmit={handleAddMetric} className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-xs font-medium">اسم القياس / الاختبار</label>
                <Input name="name" placeholder="مثال: Knee Flexion" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium">الطرف المصاب</label>
                  <Input name="affectedValue" type="number" step="0.1" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">الطرف السليم (اختياري)</label>
                  <Input name="unaffectedValue" type="number" step="0.1" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium">وحدة القياس</label>
                <Input name="unit" placeholder="Degrees, kg, cm, sec..." required />
              </div>
              <Button type="submit" className="w-full bg-blue-600">حفظ القياس</Button>
            </form>
          </div>
        </GlowCard>

        <GlowCard className="lg:col-span-2" variant="hue">
          <div className="space-y-4">
            <GlassBadge>منحنى التطور</GlassBadge>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" tick={{ fill: '#FFFFFF', fontSize: 12 }} />
                  <YAxis stroke="rgba(255,255,255,0.5)" tick={{ fill: '#FFFFFF', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#1B3158', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', color: '#FFFFFF' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px', color: '#FFFFFF' }} />
                  {uniqueMetricNames.map((name, index) => (
                    <Line
                      key={name}
                      type="monotone"
                      dataKey={name}
                      stroke={`hsl(${index * 45}, 70%, 50%)`}
                      strokeWidth={2}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </GlowCard>
      </div>

      <GlowCard>
        <div className="space-y-4">
          <GlassBadge>المقارنة التلقائية ونسب التحسن</GlassBadge>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">القياس</TableHead>
                <TableHead className="text-right">آخر نتيجة</TableHead>
                <TableHead className="text-right">النتيجة السابقة</TableHead>
                <TableHead className="text-right">نسبة التحسن</TableHead>
                <TableHead className="text-right">مقارنة بالطرف السليم</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {uniqueMetricNames.map(name => {
                const comp = getComparison(name);
                const latest = metrics.filter(m => m.name === name).pop();
                if (!latest) return null;

                const symmetry = latest.unaffectedValue
                  ? ((latest.affectedValue / latest.unaffectedValue) * 100).toFixed(1) + '%'
                  : 'N/A';

                return (
                  <TableRow key={name}>
                    <TableCell className="font-bold">{name}</TableCell>
                    <TableCell>{latest.affectedValue} {latest.unit}</TableCell>
                    <TableCell>{comp ? `${comp.previous.affectedValue} ${latest.unit}` : '-'}</TableCell>
                    <TableCell>
                      {comp ? (
                        <div className={`flex items-center gap-1 font-bold ${Number(comp.percent) >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {Number(comp.percent) >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                          {comp.percent}%
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-white/10 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-[#5D8B37] h-full"
                            style={{ width: latest.unaffectedValue ? `${Math.min(100, (latest.affectedValue / latest.unaffectedValue) * 100)}%` : '0%' }}
                          />
                        </div>
                        <span className="text-xs font-mono text-white/70">{symmetry}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {uniqueMetricNames.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-400">لا توجد قياسات مسجلة لهذه الفئة</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </GlowCard>
    </div>
  );
};

export default AssessmentSuite;
