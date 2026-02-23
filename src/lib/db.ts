"use client";

// --- Types & Interfaces ---

export interface ClinicSettings {
  name: string;
  logo: string;
  address: string;
  phone: string;
  taxId: string;
  currency: string;
}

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
  packageBalance: number;
  packageTotal: number;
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
  isPackageSession?: boolean;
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
  sessionsCount?: number;
}

export interface ClinicalMetric {
  id: string;
  patientId: string;
  date: string;
  category: 'ROM' | 'Strength' | 'Girth' | 'Functional';
  name: string;
  affectedValue: number;
  unaffectedValue?: number;
  unit: string;
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  date: string;
  content: string;
  author: string;
}

export interface ACLTest {
  id: string;
  patientId: string;
  date: string;
  singleHop: { affected: number; unaffected: number };
  tripleHop: { affected: number; unaffected: number };
  crossoverHop: { affected: number; unaffected: number };
  sideHop: { affected: number; unaffected: number };
}

export interface YBalanceTest {
  id: string;
  patientId: string;
  date: string;
  anterior: number;
  posteromedial: number;
  posterolateral: number;
}

export interface FMSTest {
  id: string;
  patientId: string;
  date: string;
  scores: {
    deepSquat: number;
    hurdleStep: number;
    inlineLunge: number;
    shoulderMobility: number;
    activeStraightLegRaise: number;
    trunkStabilityPushup: number;
    rotaryStability: number;
  };
}

// --- Constants ---

export const CLINIC_INFO = {
  name: "RehabPro Center",
  logo: "Activity",
  address: "القاهرة، مدينة نصر",
  phone: "+20 123 456 789",
  taxId: "123-456-789",
  currency: "ج.م"
};

export const REHAB_PHASES = [
  { id: 1, name: "مرحلة الحماية والتحكم في الألم", goals: ["تقليل التورم", "حماية الأنسجة"], criteria: ["ألم < 3/10", "مد كامل"] },
  { id: 2, name: "مرحلة استعادة المدى الحركي", goals: ["ثني كامل", "تحسين المشي"], criteria: ["مشية طبيعية", "ثني > 120"] },
  { id: 3, name: "مرحلة القوة العضلية", goals: ["زيادة الكتلة", "تحميل وظيفي"], criteria: ["LSI > 70%"] },
  { id: 4, name: "مرحلة الرشاقة", goals: ["تغيير اتجاه", "قفز"], criteria: ["LSI > 85%"] },
  { id: 5, name: "العودة للمنافسة", goals: ["التحامات", "أداء رياضي"], criteria: ["LSI > 90%"] }
];

const DB_KEY = 'rehab_pro_db_v2';

// --- Core DB Functions ---

export const getDB = () => {
  const data = localStorage.getItem(DB_KEY);
  if (!data) return seedDB();
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error("Failed to parse DB", e);
    return seedDB();
  }
};

export const saveDB = (data: any) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

// --- Helper Queries ---

export const dbQuery = {
  getPatient: (id: string) => getDB().patients.find((p: Patient) => p.id === id),
  
  getPatientSessions: (patientId: string) => 
    getDB().sessions.filter((s: RehabSession) => s.patientId === patientId)
      .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      
  getPatientInvoices: (patientId: string) => 
    getDB().invoices.filter((i: Invoice) => i.patientId === patientId),
    
  getClinicSettings: (): ClinicSettings => getDB().settings || CLINIC_INFO
};

// --- Mutation Functions ---

export const addPatient = (patient: Omit<Patient, 'id' | 'status' | 'createdAt' | 'currentPhase' | 'packageBalance' | 'packageTotal'>) => {
  const db = getDB();
  const newPatient: Patient = {
    ...patient,
    id: Math.random().toString(36).substr(2, 6).toUpperCase(),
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
  db.patients = db.patients.map((p: Patient) => p.id === id ? { ...p, ...updates } : p);
  saveDB(db);
};

export const archivePatient = (id: string) => {
  const db = getDB();
  db.patients = db.patients.map((p: Patient) => p.id === id ? { ...p, status: 'archived' } : p);
  saveDB(db);
};

// --- Seeding Mechanism ---

function seedDB() {
  const initialData = {
    settings: CLINIC_INFO,
    patients: [
      {
        id: "P101",
        name: "محمد أحمد علي",
        age: 24,
        weight: 75,
        height: 180,
        sport: "كرة قدم",
        position: "مهاجم",
        phone: "01012345678",
        status: 'active',
        createdAt: new Date().toISOString(),
        currentPhase: 3,
        packageBalance: 5,
        packageTotal: 12,
        diagnosis: "قطع في الرباط الصليبي الأمامي (ACL Reconstruction)"
      }
    ],
    sessions: [],
    invoices: [],
    metrics: [],
    notes: [],
    aclTests: [],
    yBalanceTests: [],
    fmsTests: []
  };
  saveDB(initialData);
  return initialData;
}