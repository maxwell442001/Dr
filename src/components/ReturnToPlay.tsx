"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { getDB, saveDB, ACLTest, YBalanceTest, FMSTest, Patient } from '@/lib/db';
import { showSuccess } from '@/utils/toast';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface RTPProps {
  patientId: string;
  patient: Patient;
}

const ReturnToPlay = ({ patientId, patient }: RTPProps) => {
  const [activeTab, setActiveTab] = useState<'ACL' | 'YBalance' | 'FMS'>('ACL');
  const [aclData, setAclData] = useState<ACLTest | null>(null);
  const [yData, setYData] = useState<YBalanceTest | null>(null);
  const [fmsData, setFmsData] = useState<FMSTest | null>(null);

  useEffect(() => {
    const db = getDB();
    setAclData(db.aclTests?.filter((t: ACLTest) => t.patientId === patientId).pop() || null);
    setYData(db.yBalanceTests?.filter((t: YBalanceTest) => t.patientId === patientId).pop() || null);
    setFmsData(db.fmsTests?.filter((t: FMSTest) => t.patientId === patientId).pop() || null);
  }, [patientId]);

  const calculateLSI = (affected: number, unaffected: number) => {
    if (!unaffected) return 0;
    return ((affected / unaffected) * 100).toFixed(1);
  };

  const handleSaveACL = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTest: ACLTest = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      date: new Date().toISOString(),
      singleHop: { affected: Number(formData.get('s_aff')), unaffected: Number(formData.get('s_unaff')) },
      tripleHop: { affected: Number(formData.get('t_aff')), unaffected: Number(formData.get('t_unaff')) },
      crossoverHop: { affected: Number(formData.get('c_aff')), unaffected: Number(formData.get('c_unaff')) },
      sideHop: { affected: Number(formData.get('si_aff')), unaffected: Number(formData.get('si_unaff')) },
    };
    const db = getDB();
    if (!db.aclTests) db.aclTests = [];
    db.aclTests.push(newTest);
    saveDB(db);
    setAclData(newTest);
    showSuccess('تم حفظ نتائج اختبارات القفز');
  };

  const handleSaveYBalance = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTest: YBalanceTest = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      date: new Date().toISOString(),
      anterior: Number(formData.get('ant')),
      posteromedial: Number(formData.get('pm')),
      posterolateral: Number(formData.get('pl')),
    };
    const db = getDB();
    if (!db.yBalanceTests) db.yBalanceTests = [];
    db.yBalanceTests.push(newTest);
    saveDB(db);
    setYData(newTest);
    showSuccess('تم حفظ نتائج اختبار التوازن');
  };

  const handleSaveFMS = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTest: FMSTest = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      date: new Date().toISOString(),
      scores: {
        deepSquat: Number(formData.get('ds')),
        hurdleStep: Number(formData.get('hs')),
        inlineLunge: Number(formData.get('il')),
        shoulderMobility: Number(formData.get('sm')),
        activeStraightLegRaise: Number(formData.get('aslr')),
        trunkStabilityPushup: Number(formData.get('tsp')),
        rotaryStability: Number(formData.get('rs')),
      }
    };
    const db = getDB();
    if (!db.fmsTests) db.fmsTests = [];
    db.fmsTests.push(newTest);
    saveDB(db);
    setFmsData(newTest);
    showSuccess('تم حفظ نتائج تقييم FMS');
  };

  const LSICard = ({ label, affected, unaffected }: any) => {
    const lsi = Number(calculateLSI(affected, unaffected));
    const isPass = lsi >= 90;
    return (
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-bold">{label}</span>
          {isPass ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-rose-500" />}
        </div>
        <div className="flex items-end gap-2">
          <span className={`text-2xl font-bold ${isPass ? 'text-emerald-600' : 'text-rose-600'}`}>{lsi}%</span>
          <span className="text-[10px] text-slate-400 mb-1">LSI</span>
        </div>
        <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
          <div className={`h-full ${isPass ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${Math.min(100, lsi)}%` }} />
        </div>
      </div>
    );
  };

  const calculateFmsTotal = () => {
    if (!fmsData) return 0;
    return Object.values(fmsData.scores).reduce((acc, curr) => acc + (curr as number), 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <Button variant={activeTab === 'ACL' ? 'default' : 'outline'} onClick={() => setActiveTab('ACL')}>ACL Battery</Button>
        <Button variant={activeTab === 'YBalance' ? 'default' : 'outline'} onClick={() => setActiveTab('YBalance')}>Y-Balance</Button>
        <Button variant={activeTab === 'FMS' ? 'default' : 'outline'} onClick={() => setActiveTab('FMS')}>FMS Score</Button>
      </div>

      {activeTab === 'ACL' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 border-none shadow-sm">
            <CardHeader><CardTitle className="text-sm font-bold">إدخال نتائج القفز (سم)</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSaveACL} className="space-y-4">
                {[
                  { id: 's', label: 'Single Hop' },
                  { id: 't', label: 'Triple Hop' },
                  { id: 'c', label: 'Crossover Hop' },
                  { id: 'si', label: 'Side Hop' }
                ].map(test => (
                  <div key={test.id} className="space-y-2">
                    <label className="text-xs font-medium">{test.label}</label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input name={`${test.id}_aff`} type="number" placeholder="المصاب" required />
                      <Input name={`${test.id}_unaff`} type="number" placeholder="السليم" required />
                    </div>
                  </div>
                ))}
                <Button type="submit" className="w-full bg-blue-600">حفظ وحساب LSI</Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {aclData ? (
              <>
                <LSICard label="Single Leg Hop" affected={aclData.singleHop.affected} unaffected={aclData.singleHop.unaffected} />
                <LSICard label="Triple Hop" affected={aclData.tripleHop.affected} unaffected={aclData.tripleHop.unaffected} />
                <LSICard label="Crossover Hop" affected={aclData.crossoverHop.affected} unaffected={aclData.crossoverHop.unaffected} />
                <LSICard label="Side Hop" affected={aclData.sideHop.affected} unaffected={aclData.sideHop.unaffected} />
              </>
            ) : (
              <div className="col-span-2 flex flex-col items-center justify-center p-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 text-slate-400">
                <Info className="w-8 h-8 mb-2" />
                <p>يرجى إدخال نتائج الاختبارات لعرض مؤشرات التماثل</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'YBalance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-none shadow-sm">
            <CardHeader><CardTitle className="text-sm font-bold">نتائج اختبار التوازن (سم)</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSaveYBalance} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium">Anterior</label>
                  <Input name="ant" type="number" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">Posteromedial</label>
                  <Input name="pm" type="number" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">Posterolateral</label>
                  <Input name="pl" type="number" required />
                </div>
                <Button type="submit" className="w-full bg-blue-600">حفظ النتيجة</Button>
              </form>
            </CardContent>
          </Card>

          {yData && (
            <Card className="border-none shadow-sm bg-blue-600 text-white">
              <CardHeader><CardTitle className="text-sm font-bold">النتيجة النهائية المركبة</CardTitle></CardHeader>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <div className="text-5xl font-bold mb-2">
                  {(((yData.anterior + yData.posteromedial + yData.posterolateral) / (3 * (patient.limbLength || 90))) * 100).toFixed(1)}%
                </div>
                <p className="text-blue-100 text-sm">Composite Score</p>
                {!patient.limbLength && (
                  <p className="mt-4 text-[10px] bg-blue-500/50 p-2 rounded">
                    * تم الحساب بناءً على طول طرف افتراضي (90سم). يرجى تحديث طول الطرف في بيانات المريض.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'FMS' && (
        <Card className="border-none shadow-sm">
          <CardHeader><CardTitle className="text-sm font-bold">تقييم Functional Movement Screen</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSaveFMS} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { id: 'ds', label: 'Deep Squat' },
                  { id: 'hs', label: 'Hurdle Step' },
                  { id: 'il', label: 'Inline Lunge' },
                  { id: 'sm', label: 'Shoulder Mobility' },
                  { id: 'aslr', label: 'Active Straight Leg Raise' },
                  { id: 'tsp', label: 'Trunk Stability Pushup' },
                  { id: 'rs', label: 'Rotary Stability' }
                ].map(move => (
                  <div key={move.id} className="space-y-2">
                    <div className="flex justify-between">
                      <label className="text-xs font-medium">{move.label}</label>
                      <span className="text-xs font-bold text-blue-600">0-3</span>
                    </div>
                    <Input name={move.id} type="number" min="0" max="3" required />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="text-lg font-bold">
                  إجمالي النقاط: {calculateFmsTotal()} / 21
                </div>
                <Button type="submit" className="bg-blue-600">حفظ التقييم</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ReturnToPlay;