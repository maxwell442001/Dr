"use client";

// Types
export interface Patient {
  id: string;
  name: string;
  age: number;
  weight: number;
  height: number;
  limbLength?: number;
  sport: string;
  position: string;
  phone: string;
  status: 'active' | 'archived';
  createdAt: string;
  injuryDate?: string;
  surgeryDate?: string;
  diagnosis?: string;
  currentPhase: number;
  packageBalance: number; // الرصيد المتبقي من الجلسات
  packageTotal: number;   // إجمالي الجلسات في الباقة الحالية
}

export interface RehabSession {
  id: string;
  patientId: string;
  date: string;
  exercise: string;
  reps: number;
  sets: number;
  intensity: number;
  painLevel: number;
  notes?: string;
  isPackageSession?: boolean; // هل تم خصمها من باقة؟
}

export interface Invoice {
  id: string;
  patientId: string;
  date: string;
  type: 'consultation' | 'session' | 'package' | 'assessment' | 'special_device';
  amount: number;
  paid: boolean;
  description: string;
  paymentMethod: 'cash' | 'transfer';
  sessionsCount?: number; // عدد الجلسات في حال كانت باقة
}

export const CLINIC_INFO = {
  name: "RehabPro Center",
  logo: "Activity",
  address: "القاهرة، مدينة نصر، شارع عباس العقاد",
  phone: "+20 123 456 789",
  taxId: "123-456-789"
};

// ... (بقية الأنواع والمراحل كما هي)
export interface RehabPhase {
  id: number;
  name: string;
  goals: string[];
  criteria: string[];
}

export const REHAB_PHASES: RehabPhase[] = [
  { id: 1, name: "مرحلة الحماية والتحكم في الألم", goals: ["تقليل التورم", "حماية الأنسجة", "تفعيل العضلة الرباعية"], criteria: ["ألم أقل من 3/10", "مد كامل للركبة", "تحكم جيد في الانقباض الإرادي"] },
  { id: 2, name: "مرحلة استعادة المدى الحركي والحمل الخفيف", goals: ["ثني الركبة الكامل", "تحسين نمط المشي", "بدء تمارين المقاومة الخفيفة"], criteria: ["مشية طبيعية بدون عرج", "ثني > 120 درجة", "توازن جيد على قدم واحدة"] },
  { id: 3, name: "مرحلة القوة العضلية والتحميل الوظيفي", goals: ["زيادة الكتلة العضلية", "تحسين القوة الانفجارية", "بدء تمارين الجري الخفيف"], criteria: ["LSI للقوة > 70%", "القدرة على القفز البسيط بدون ألم"] },
  { id: 4, name: "مرحلة الرشاقة والتمارين النوعية للرياضة", goals: ["تغيير الاتجاهات", "القفز والهبوط الصحيح", "تمارين السرعة"], criteria: ["LSI للقفز > 85%", "اجتياز اختبار Y-Balance بنجاح"] },
  { id: 5, name: "مرحلة العودة الكاملة للمنافسة", goals: ["الالتحامات الرياضية", "الأداء تحت ضغط", "الثقة النفسية الكاملة"], criteria: ["LSI > 90% في كافة الاختبارات", "جاهزية نفسية تامة"] }
];

export interface ACLTest { id: string; patientId: string; date: string; singleHop: { affected: number; unaffected: number }; tripleHop: { affected: number; unaffected: number }; crossoverHop: { affected: number; unaffected: number }; sideHop: { affected: number; unaffected: number }; }
export interface YBalanceTest { id: string; patientId: string; date: string; anterior: number; posteromedial: number; posterolateral: number; }
export interface FMSTest { id: string; patientId: string; date: string; scores: { deepSquat: number; hurdleStep: number; inlineLunge: number; shoulderMobility: number; activeStraightLegRaise: number; trunkStabilityPushup: number; rotaryStability: number; }; }
export interface ClinicalMetric { id: string; patientId: string; date: string; category: 'ROM' | 'Strength' | 'Girth' | 'Functional'; name: string; affectedValue: number; unaffectedValue?: number; unit: string; notes?: string; }
export interface ClinicalNote { id: string; patientId: string; date: string; content: string; author: string; }

const DB_KEY = 'rehab_pro_db';

export const getDB = () => {
  const data = localStorage.getItem(DB_KEY);
  return data ? JSON.parse(data) : { 
    patients: [], 
    sessions: [], 
    invoices: [], 
    metrics: [],
    notes: [],
    aclTests: [],
    yBalanceTests: [],
    fmsTests: []
  };
};

export const saveDB = (data: any) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const addPatient = (patient: Omit<Patient, 'id' | 'status' | 'createdAt' | 'currentPhase' | 'packageBalance' | 'packageTotal'>) => {
  const db = getDB();
  const newPatient: Patient = {
    ...patient,
    id: Math.random().toString(36).substr(2, 9).toUpperCase(),
    status: 'active',
    createdAt: new Date().toISOString(),
    currentPhase: 1,
    packageBalance: 0,
    packageTotal: 0
  };
  db.patients.push(newPatient);
  saveDB(db);
  return newPatient;
};

export const updatePatient = (id: string, updates: Partial<Patient>) => {
  const db = getDB();
  db.patients = db.patients.map((p: Patient) => 
    p.id === id ? { ...p, ...updates } : p
  );
  saveDB(db);
};

export const archivePatient = (id: string) => {
  const db = getDB();
  db.patients = db.patients.map((p: Patient) => 
    p.id === id ? { ...p, status: 'archived' } : p
  );
  saveDB(db);
};