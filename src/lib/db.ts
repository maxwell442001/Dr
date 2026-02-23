"use client";

// Types
export interface Patient {
  id: string;
  name: string;
  age: number;
  weight: number;
  height: number;
  sport: string;
  position: string;
  phone: string;
  status: 'active' | 'archived';
  createdAt: string;
}

export interface RehabSession {
  id: string;
  patientId: string;
  date: string;
  exercise: string;
  reps: number;
  sets: number;
  intensity: number; // 1-10
  notes?: string;
}

export interface Invoice {
  id: string;
  patientId: string;
  date: string;
  type: 'consultation' | 'session' | 'package';
  amount: number;
  paid: boolean;
  description: string;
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
  notes?: string;
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  date: string;
  content: string;
  author: string;
}

// Mock DB Helper
const DB_KEY = 'rehab_pro_db';

export const getDB = () => {
  const data = localStorage.getItem(DB_KEY);
  return data ? JSON.parse(data) : { 
    patients: [], 
    sessions: [], 
    invoices: [], 
    metrics: [],
    notes: [] 
  };
};

export const saveDB = (data: any) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const addPatient = (patient: Omit<Patient, 'id' | 'status' | 'createdAt'>) => {
  const db = getDB();
  const newPatient: Patient = {
    ...patient,
    id: Math.random().toString(36).substr(2, 9).toUpperCase(),
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  db.patients.push(newPatient);
  saveDB(db);
  return newPatient;
};

export const archivePatient = (id: string) => {
  const db = getDB();
  db.patients = db.patients.map((p: Patient) => 
    p.id === id ? { ...p, status: 'archived' } : p
  );
  saveDB(db);
};