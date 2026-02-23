"use client";

export const CLINIC_INFO = {
  name: "RehabPro Clinic",
  address: "القاهرة، مدينة نصر",
  phone: "0123456789",
  logo: "/logo.png",
  taxId: "123-456-789"
};

export const REHAB_PHASES = [
  { 
    id: 1, 
    name: "الحماية والتحكم في الألم",
    goals: ["تقليل التورم", "حماية الأنسجة"],
    criteria: ["القدرة على المشي بدون عكازات"]
  },
  { 
    id: 2, 
    name: "استعادة المدى الحركي",
    goals: ["الوصول للمدى الكامل"],
    criteria: ["مدى حركي كامل غير مؤلم"]
  },
  { id: 3, name: "التقوية العضلية الأولية", goals: [], criteria: [] },
  { id: 4, name: "التأهيل الوظيفي المتقدم", goals: [], criteria: [] },
  { id: 5, name: "العودة للملاعب", goals: [], criteria: [] }
];

export interface Patient {
  id: string;
  name: string;
  age: number;
  weight: number;
  height: number;
  sport: string;
  position: string;
  phone: string;
  injuryType: string;
  status: 'active' | 'archived';
  createdAt: string;
  packageBalance: number;
  currentPhase: number;
  limbLength?: number;
  notes?: string;
}

export interface RehabSession {
  id: string;
  patientId: string;
  patientName?: string;
  date: string;
  time?: string;
  type?: string;
  exercise: string;
  reps: number;
  sets: number;
  intensity: number;
  painLevel: number;
  painBefore?: number;
  painAfter?: number;
  duration?: number;
  exercises?: string;
  status?: string;
  isPackageSession?: boolean;
  notes?: string;
  createdAt?: string;
}

export interface Invoice {
  id: string;
  patientId: string;
  date: string;
  type: 'consultation' | 'session' | 'package' | 'assessment';
  amount: number;
  paid: boolean;
  description: string;
  paymentMethod: 'cash' | 'transfer';
  sessionsCount?: number;
}

export interface ClinicalMetric {
  id: string;
  patientId: string;
  date: string;
  category: 'ROM' | 'Strength' | 'Functional' | 'Girth';
  name: string;
  unit: string;
  affectedValue: number;
  unaffectedValue?: number;
}

export interface DB {
  patients: Patient[];
  sessions: RehabSession[];
  invoices: Invoice[];
  metrics: ClinicalMetric[];
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  date: string;
  content: string;
  author: string;
}

export interface FMSTest {
  id: string;
  patientId: string;
  date: string;
  squat: number;
  hurdleStep: number;
  lunge: number;
  shoulderMobility: number;
  activeStraightLegRaise: number;
  trunkStability: number;
  rotaryStability: number;
  totalScore: number;
  scores?: Record<string, number>;
}

const initialData: DB = {
  patients: [
    {
      id: '1',
      name: 'أحمد محمد',
      age: 25,
      weight: 75,
      height: 180,
      sport: 'كرة القدم',
      position: 'مهاجم',
      phone: '01012345678',
      injuryType: 'تمزق الرباط الصليبي الأمامي',
      status: 'active',
      createdAt: '2024-01-15',
      packageBalance: 12,
      currentPhase: 2,
      limbLength: 95
    },
    {
      id: '2',
      name: 'محمد علي',
      age: 22,
      weight: 70,
      height: 175,
      sport: 'كرة السلة',
      position: 'لاعب',
      phone: '01023456789',
      injuryType: 'إلتواء الكاحل',
      status: 'active',
      createdAt: '2024-02-01',
      packageBalance: 8,
      currentPhase: 1
    }
  ],
  sessions: [
    {
      id: '1',
      patientId: '1',
      date: '2024-03-01',
      exercise: 'تمارين نطاق الحركة',
      reps: 15,
      sets: 3,
      intensity: 6,
      painLevel: 2,
      notes: 'تحسن ملحوظ'
    }
  ],
  invoices: [
    {
      id: '1',
      patientId: '1',
      date: '2024-01-15',
      type: 'package',
      amount: 3000,
      paid: true,
      description: 'باقة علاجية - 20 جلسة',
      paymentMethod: 'transfer',
      sessionsCount: 20
    }
  ],
  metrics: []
};

export const getDB = (): DB => {
  if (typeof window === 'undefined') return initialData;
  
  const stored = localStorage.getItem('clinicDB');
  if (stored) {
    const parsed = JSON.parse(stored);
    // Migration: rename clinicalMetrics to metrics if needed
    if (parsed.clinicalMetrics && !parsed.metrics) {
      parsed.metrics = parsed.clinicalMetrics;
      delete parsed.clinicalMetrics;
    }
    return parsed;
  }
  
  localStorage.setItem('clinicDB', JSON.stringify(initialData));
  return initialData;
};

export const saveDB = (data: DB) => {
  localStorage.setItem('clinicDB', JSON.stringify(data));
};

export const addPatient = (data: Omit<Patient, 'id' | 'status' | 'createdAt' | 'packageBalance' | 'currentPhase'>) => {
  const db = getDB();
  const newPatient: Patient = {
    ...data,
    id: Date.now().toString(),
    status: 'active',
    createdAt: new Date().toISOString().split('T')[0],
    packageBalance: 0,
    currentPhase: 1
  };
  db.patients.push(newPatient);
  saveDB(db);
  return newPatient;
};

export const updatePatient = (id: string, data: Partial<Patient>) => {
  const db = getDB();
  const index = db.patients.findIndex(p => p.id === id);
  if (index !== -1) {
    db.patients[index] = { ...db.patients[index], ...data };
    saveDB(db);
  }
  return db.patients[index];
};

export const archivePatient = (id: string) => {
  const db = getDB();
  const index = db.patients.findIndex(p => p.id === id);
  if (index !== -1) {
    db.patients[index].status = 'archived';
    saveDB(db);
  }
};