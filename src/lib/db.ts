"use client";

export const CLINIC_INFO = {
  name: "RehabPro Clinic",
  address: "القاهرة، مدينة نصر",
  phone: "0123456789",
  logo: "/logo.png",
  taxId: "123-456-789"
};

/**
 * Returns current date in Egypt timezone (YYYY-MM-DD)
 */
export const getEgyptDate = () => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
};

/**
 * Returns current date and time in Egypt timezone (YYYY-MM-DDTHH:mm:ss)
 */
export const getEgyptDateTime = () => {
  const now = new Date();
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(now);
  return `${date}T${time}`;
};

/**
 * Returns current time in Egypt timezone (HH:mm)
 */
export const getEgyptTime = () => {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(new Date());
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
  isSelected?: boolean;
  limbLength?: number;
  notes?: string;
  country?: string;
  city?: string;
  club?: string;
  treatmentType?: 'sessions' | 'period';
  treatmentValue?: string; // Number of sessions or duration (e.g. "12 sessions" or "2 weeks")
  referralSource?: 'self' | 'doctor';
  referringDoctor?: string;
  category?: 'rehab' | 'performance' | 'recovery' | 'club';
  archiveDate?: string;
  archiveReason?: string;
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
  attended?: boolean;
  price?: number;
  isPaid?: boolean;
}

export interface PatientImage {
  id: string;
  patientId: string;
  date: string;
  base64: string;
  fileName: string;
  mimeType: string;
  caption?: string;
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
  images?: PatientImage[];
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
  metrics: [],
  images: []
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
    createdAt: getEgyptDate(),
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

export const restorePatient = (id: string) => {
  const db = getDB();
  const index = db.patients.findIndex(p => p.id === id);
  if (index !== -1) {
    db.patients[index].status = 'active';
    saveDB(db);
  }
};

export const togglePatientStatus = (id: string) => {
  const db = getDB();
  const index = db.patients.findIndex(p => p.id === id);
  if (index !== -1) {
    db.patients[index].status = db.patients[index].status === 'active' ? 'archived' : 'active';
    saveDB(db);
    return db.patients[index].status;
  }
  return null;
};

export const togglePatientSelection = (id: string, sessionDate?: string) => {
  const db = getDB();
  const index = db.patients.findIndex(p => p.id === id);
  if (index !== -1) {
    const isNowSelected = !db.patients[index].isSelected;

    // When patient is checked, archive them and create a new one for next day
    if (isNowSelected) {
      const patient = db.patients[index];

      // Record a session attendance
      const newSession: RehabSession = {
        id: Math.random().toString(36).substr(2, 9),
        patientId: id,
        patientName: patient.name,
        date: sessionDate || getEgyptDate(),
        exercise: 'حضور جلسة علاجية',
        reps: 0,
        sets: 0,
        intensity: 0,
        painLevel: 0,
        notes: 'تم تسجيل الحضور من قائمة المصابين',
        attended: true,
      };
      db.sessions.push(newSession);

      // Archive the current patient
      db.patients[index].status = 'archived';
      db.patients[index].archiveDate = getEgyptDate();
      db.patients[index].archiveReason = 'تم أرشفة تلقائية بعد حضور الجلسة';

      // Create a new patient for the next day with same data
      const newPatient: Patient = {
        ...patient,
        id: Math.random().toString(36).substr(2, 9),
        name: `${patient.name} (جديد)`,
        status: 'active',
        isSelected: false,
        created_at: getEgyptDateTime(),
      };
      db.patients.push(newPatient);
    }
    // When unchecking - do nothing, just leave the patient as is (don't archive, don't create new)

    saveDB(db);
    return db.patients[index].isSelected;
  }
  return null;
};

export const addSession = (session: Omit<RehabSession, 'id' | 'createdAt'>) => {
  const db = getDB();
  const newSession: RehabSession = {
    ...session,
    id: Math.random().toString(36).substr(2, 9),
    createdAt: getEgyptDateTime(),
  };
  db.sessions.push(newSession);
  saveDB(db);
  return newSession;
};

export const searchPatients = (nameQuery: string): Patient[] => {
  const db = getDB();
  if (!nameQuery.trim()) return [];
  
  // Function to normalize Arabic text (remove diacritics and normalize hamzas)
  const normalize = (text: string): string => {
    return text
      .normalize('NFD')
      .replace(/[\u064B-\u0652\u0640]/g, '') // Remove Arabic diacritics
      .replace(/[أإا]/g, 'ا') // Normalize all forms of alef to plain alef
      .replace(/ى/g, 'ي') // Normalize ya
      .toLowerCase();
  };
  
  const query = normalize(nameQuery.trim());
  return db.patients.filter(p => 
    normalize(p.name).includes(query)
  );
};

export const getPatientById = (id: string): Patient | undefined => {
  const db = getDB();
  return db.patients.find(p => p.id === id);
};

/**
 * Get all sessions for a patient
 */
export const getPatientSessions = (patientId: string): RehabSession[] => {
  const db = getDB();
  return db.sessions
    .filter((s: RehabSession) => s.patientId === patientId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const getAllPatients = (): Patient[] => {
  const db = getDB();
  return db.patients;
};

/**
 * Add a new image for a patient
 */
export const addPatientImage = (
  patientId: string,
  file: File,
  base64: string,
  caption?: string
): PatientImage => {
  const db = getDB();
  const newImage: PatientImage = {
    id: Math.random().toString(36).substr(2, 9),
    patientId,
    date: getEgyptDate(),
    base64,
    fileName: file.name,
    mimeType: file.type,
    caption: caption || undefined,
  };
  
  if (!db.images) {
    db.images = [];
  }
  db.images.push(newImage);
  saveDB(db);
  return newImage;
};

/**
 * Get all images for a patient
 */
export const getPatientImages = (patientId: string): PatientImage[] => {
  const db = getDB();
  if (!db.images) return [];
  return db.images
    .filter(img => img.patientId === patientId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

/**
 * Delete an image
 */
export const deletePatientImage = (imageId: string): void => {
  const db = getDB();
  if (db.images) {
    db.images = db.images.filter(img => img.id !== imageId);
    saveDB(db);
  }
};

/**
 * Delete a patient completely
 */
export const deletePatient = (id: string): void => {
  const db = getDB();
  db.patients = db.patients.filter(p => p.id !== id);
  db.sessions = db.sessions.filter(s => s.patientId !== id);
  db.invoices = db.invoices.filter(inv => inv.patientId !== id);
  if (db.images) {
    db.images = db.images.filter(img => img.patientId !== id);
  }
  saveDB(db);
};

/**
 * Delete a session
 */
export const deleteSession = (sessionId: string): void => {
  const db = getDB();
  db.sessions = db.sessions.filter(s => s.id !== sessionId);
  saveDB(db);
};

/**
 * Delete an invoice
 */
export const deleteInvoice = (invoiceId: string): void => {
  const db = getDB();
  db.invoices = db.invoices.filter(inv => inv.id !== invoiceId);
  saveDB(db);
};