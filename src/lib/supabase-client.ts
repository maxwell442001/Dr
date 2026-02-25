// Supabase Client Configuration
// src/lib/supabase-client.ts

import { createClient } from '@supabase/supabase-js';

// تأكد من إضافة متغيرات البيئة
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');

// ─────────────────────────────────────────────────────────────────────
// Patient Functions
// ─────────────────────────────────────────────────────────────────────

export const getPatients = async () => {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching patients:', error);
    return [];
  }
  return data || [];
};

export const addPatientSupabase = async (patientData: any) => {
  const { data, error } = await supabase
    .from('patients')
    .insert([patientData])
    .select();
  
  if (error) {
    console.error('Error adding patient:', error);
    return null;
  }
  return data?.[0] || null;
};

export const updatePatientSupabase = async (patientId: string, updates: any) => {
  const { data, error } = await supabase
    .from('patients')
    .update(updates)
    .eq('id', patientId)
    .select();
  
  if (error) {
    console.error('Error updating patient:', error);
    return null;
  }
  return data?.[0] || null;
};

export const getPatientById = async (patientId: string) => {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('id', patientId)
    .single();
  
  if (error) {
    console.error('Error fetching patient:', error);
    return null;
  }
  return data;
};

export const archivePatientSupabase = async (patientId: string) => {
  return updatePatientSupabase(patientId, { status: 'archived' });
};

// ─────────────────────────────────────────────────────────────────────
// Session Functions
// ─────────────────────────────────────────────────────────────────────

export const getSessionsByPatient = async (patientId: string) => {
  const { data, error } = await supabase
    .from('rehab_sessions')
    .select('*')
    .eq('patient_id', patientId)
    .order('date', { ascending: false });
  
  if (error) {
    console.error('Error fetching sessions:', error);
    return [];
  }
  return data || [];
};

export const addSessionSupabase = async (sessionData: any) => {
  const { data, error } = await supabase
    .from('rehab_sessions')
    .insert([sessionData])
    .select();
  
  if (error) {
    console.error('Error adding session:', error);
    return null;
  }
  return data?.[0] || null;
};

// ─────────────────────────────────────────────────────────────────────
// Invoice Functions
// ─────────────────────────────────────────────────────────────────────

export const getInvoicesByPatient = async (patientId: string) => {
  const { data, error } = await supabase
    .from('invoices')
    .select('*')
    .eq('patient_id', patientId)
    .order('date', { ascending: false });
  
  if (error) {
    console.error('Error fetching invoices:', error);
    return [];
  }
  return data || [];
};

export const addInvoiceSupabase = async (invoiceData: any) => {
  const { data, error } = await supabase
    .from('invoices')
    .insert([invoiceData])
    .select();
  
  if (error) {
    console.error('Error adding invoice:', error);
    return null;
  }
  return data?.[0] || null;
};

export const updateInvoiceSupabase = async (invoiceId: string, updates: any) => {
  const { data, error } = await supabase
    .from('invoices')
    .update(updates)
    .eq('id', invoiceId)
    .select();
  
  if (error) {
    console.error('Error updating invoice:', error);
    return null;
  }
  return data?.[0] || null;
};

// ─────────────────────────────────────────────────────────────────────
// Image Functions (New)
// ─────────────────────────────────────────────────────────────────────

export const uploadPatientImage = async (patientId: string, imageFile: File, caption?: string) => {
  try {
    // القراءة كـ Base64
    const reader = new FileReader();
    
    return new Promise((resolve, reject) => {
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        
        const { data, error } = await supabase
          .from('patient_images')
          .insert([{
            patient_id: patientId,
            date: new Date().toISOString().split('T')[0],
            base64: base64,
            file_name: imageFile.name,
            mime_type: imageFile.type,
            caption: caption || null,
          }])
          .select();
        
        if (error) {
          console.error('Error uploading image:', error);
          reject(error);
        } else {
          resolve(data?.[0]);
        }
      };
      
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(imageFile);
    });
  } catch (error) {
    console.error('Error in uploadPatientImage:', error);
    throw error;
  }
};

export const getPatientImages = async (patientId: string) => {
  const { data, error } = await supabase
    .from('patient_images')
    .select('*')
    .eq('patient_id', patientId)
    .order('date', { ascending: false });
  
  if (error) {
    console.error('Error fetching images:', error);
    return [];
  }
  return data || [];
};

export const deletePatientImage = async (imageId: string) => {
  const { error } = await supabase
    .from('patient_images')
    .delete()
    .eq('id', imageId);
  
  if (error) {
    console.error('Error deleting image:', error);
    return false;
  }
  return true;
};

// ─────────────────────────────────────────────────────────────────────
// Metrics Functions
// ─────────────────────────────────────────────────────────────────────

export const getMetricsByPatient = async (patientId: string) => {
  const { data, error } = await supabase
    .from('clinical_metrics')
    .select('*')
    .eq('patient_id', patientId)
    .order('date', { ascending: false });
  
  if (error) {
    console.error('Error fetching metrics:', error);
    return [];
  }
  return data || [];
};

export const addMetricSupabase = async (metricData: any) => {
  const { data, error } = await supabase
    .from('clinical_metrics')
    .insert([metricData])
    .select();
  
  if (error) {
    console.error('Error adding metric:', error);
    return null;
  }
  return data?.[0] || null;
};

// ─────────────────────────────────────────────────────────────────────
// Notes Functions
// ─────────────────────────────────────────────────────────────────────

export const getNotesByPatient = async (patientId: string) => {
  const { data, error } = await supabase
    .from('clinical_notes')
    .select('*')
    .eq('patient_id', patientId)
    .order('date', { ascending: false });
  
  if (error) {
    console.error('Error fetching notes:', error);
    return [];
  }
  return data || [];
};

export const addNoteSupabase = async (noteData: any) => {
  const { data, error } = await supabase
    .from('clinical_notes')
    .insert([noteData])
    .select();
  
  if (error) {
    console.error('Error adding note:', error);
    return null;
  }
  return data?.[0] || null;
};

// ─────────────────────────────────────────────────────────────────────
// Summary Views
// ─────────────────────────────────────────────────────────────────────

export const getPatientSummary = async (patientId: string) => {
  const { data, error } = await supabase
    .from('patient_summary')
    .select('*')
    .eq('id', patientId)
    .single();
  
  if (error) {
    console.error('Error fetching patient summary:', error);
    return null;
  }
  return data;
};

export const getPendingSessions = async () => {
  const { data, error } = await supabase
    .from('pending_sessions')
    .select('*');
  
  if (error) {
    console.error('Error fetching pending sessions:', error);
    return [];
  }
  return data || [];
};

export const getPendingPayments = async () => {
  const { data, error } = await supabase
    .from('pending_payments')
    .select('*');
  
  if (error) {
    console.error('Error fetching pending payments:', error);
    return [];
  }
  return data || [];
};
