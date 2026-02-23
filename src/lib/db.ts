"use client";

export const CLINIC_INFO = {
  name: "RehabPro Clinic",
  address: "القاهرة، مدينة نصر",
  phone: "0123456789",
  logo: "/logo.png",
  taxId: "123-456-789" // مضاف
};

export const REHAB_PHASES = [
  { 
    id: 1, 
    name: "الحماية والتحكم في الألم",
    goals: ["تقليل التورم", "حماية الأنسجة"], // مضاف
    criteria: ["القدرة على المشي بدون عكازات"] // مضاف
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
}

export interface RehabSession {
  id: string;
  patientId: string;
  date: string;
  exercise: string;
  reps: number;
  sets: number;
  intensity: number;
  painLevel: number; // مضاف
  notes?: string;
}

export interface Invoice {
  id: string;
  patientId: string;
  date: string;
  type: 'consultation' | 'session' | 'package' | 'assessment'; // مضاف assessment
  amount: number;
  paid: boolean;
  description: string;
  paymentMethod: 'cash' | 'transfer'; // مضاف
  sessionsCount?: number; // مضاف
}

export interface ClinicalMetric {
  id: string;
  patientId: string;
  date: string;
  category: 'ROM' | 'Strength' | 'Functional'; // مضاف
  name: string; // مضاف
  unit: string;
  affectedValue: number; // مضاف
  unaffectedValue?: number; // مضاف
}

// ... بقية الواجهات (ACLTest, YBalanceTest, FMSTest) والوظائف المساعدة تبقى كما هي