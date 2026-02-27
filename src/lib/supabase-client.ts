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
  // Map frontend Patient to Supabase patients table columns
  const nameParts = (patientData.name || '').trim().split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || firstName;

  const supabaseRow: any = {
    patient_number: `P-${Date.now()}`,
    first_name: firstName,
    last_name: lastName,
    age: patientData.age || null,
    phone: patientData.phone || null,
    weight: patientData.weight || null,
    height: patientData.height || null,
    sport: patientData.sport || null,
    sport_position: patientData.position || patientData.sport_position || null,
    injury_type: patientData.injury_type || patientData.injuryType || null,
    status: patientData.status || 'active',
    current_phase: patientData.current_phase || patientData.currentPhase || 1,
    package_balance: patientData.package_balance || patientData.packageBalance || 0,
    limb_length: patientData.limb_length || patientData.limbLength || null,
    notes: patientData.notes || null,
    city: patientData.city || null,
    email: patientData.email || null,
    gender: patientData.gender || null,
    date_of_birth: patientData.dateOfBirth || patientData.date_of_birth || null,
    performance_data: patientData.performanceData || patientData.performance_data || {},
    recovery_data: patientData.recoveryData || patientData.recovery_data || {},
    club_data: patientData.clubData || patientData.club_data || {},
    club: patientData.club || null,
    category: patientData.category || null,
    profession: patientData.profession || null,
    how_did_they_know: patientData.howDidTheyKnow || patientData.how_did_they_know || null,
    medical_diagnosis: patientData.medicalDiagnosis || patientData.medical_diagnosis || null,
    injury_side: patientData.injurySide || patientData.injury_side || null,
    injury_type_detail: patientData.injuryTypeDetail || patientData.injury_type_detail || null,
    injury_date: patientData.injuryDate || patientData.injury_date || null,
    injury_mechanism: patientData.injuryMechanism || patientData.injury_mechanism || null,
    injury_recurred: patientData.injuryRecurred || patientData.injury_recurred || null,
    injury_comment: patientData.injuryComment || patientData.injury_comment || null,
    assessment: patientData.assessment || null,
    primary_goal: patientData.primaryGoal || patientData.primary_goal || null,
    program_type: patientData.programType || patientData.program_type || null,
    treatment_type: patientData.treatmentType || patientData.treatment_type || null,
    treatment_value: patientData.treatmentValue || patientData.treatment_value || null,
    referral_source: patientData.referralSource || patientData.referral_source || null,
    referring_doctor: patientData.referringDoctor || patientData.referring_doctor || null,
  };

  const { data, error } = await supabase
    .from('patients')
    .insert([supabaseRow])
    .select();

  if (error) {
    console.error('Error adding patient:', error);
    return null;
  }
  return data?.[0] || null;
};

export const updatePatientSupabase = async (patientId: string, updates: any) => {
  // Clean up - only send valid Supabase columns
  const validColumns: Record<string, any> = {};
  const columnMap: Record<string, string> = {
    status: 'status',
    age: 'age',
    phone: 'phone',
    weight: 'weight',
    height: 'height',
    sport: 'sport',
    notes: 'notes',
    city: 'city',
    current_phase: 'current_phase',
    currentPhase: 'current_phase',
    package_balance: 'package_balance',
    packageBalance: 'package_balance',
    limb_length: 'limb_length',
    limbLength: 'limb_length',
    injury_type: 'injury_type',
    injuryType: 'injury_type',
    sport_position: 'sport_position',
    position: 'sport_position',
    email: 'email',
    dateOfBirth: 'date_of_birth',
    date_of_birth: 'date_of_birth',
    performanceData: 'performance_data',
    performance_data: 'performance_data',
    recoveryData: 'recovery_data',
    recovery_data: 'recovery_data',
    clubData: 'club_data',
    club_data: 'club_data',
    gender: 'gender',
    club: 'club',
    category: 'category',
    profession: 'profession',
    how_did_they_know: 'how_did_they_know',
    howDidTheyKnow: 'how_did_they_know',
    medical_diagnosis: 'medical_diagnosis',
    medicalDiagnosis: 'medical_diagnosis',
    injury_side: 'injury_side',
    injurySide: 'injury_side',
    injury_type_detail: 'injury_type_detail',
    injuryTypeDetail: 'injury_type_detail',
    injury_date: 'injury_date',
    injuryDate: 'injury_date',
    injury_mechanism: 'injury_mechanism',
    injuryMechanism: 'injury_mechanism',
    injury_recurred: 'injury_recurred',
    injuryRecurred: 'injury_recurred',
    injury_comment: 'injury_comment',
    injuryComment: 'injury_comment',
    assessment: 'assessment',
    primary_goal: 'primary_goal',
    primaryGoal: 'primary_goal',
    program_type: 'program_type',
    programType: 'program_type',
    treatment_type: 'treatment_type',
    treatmentType: 'treatment_type',
    treatment_value: 'treatment_value',
    treatmentValue: 'treatment_value',
    referral_source: 'referral_source',
    referralSource: 'referral_source',
    referring_doctor: 'referring_doctor',
    referringDoctor: 'referring_doctor'
  };

  for (const [key, val] of Object.entries(updates)) {
    if (columnMap[key] && val !== undefined) {
      validColumns[columnMap[key]] = val;
    }
  }

  // Handle name update
  if (updates.name) {
    const nameParts = updates.name.trim().split(' ');
    validColumns.first_name = nameParts[0] || '';
    validColumns.last_name = nameParts.slice(1).join(' ') || nameParts[0];
  }

  if (Object.keys(validColumns).length === 0) return null;

  // Try to find UUID for this patient
  const { data: existing } = await supabase
    .from('patients')
    .select('id')
    .or(`patient_number.eq.P-${patientId},id.eq.${patientId.length === 36 ? patientId : '00000000-0000-0000-0000-000000000000'}`);

  const uuid = existing?.[0]?.id;
  if (!uuid) {
    console.warn('Patient not found in Supabase for update:', patientId);
    return null;
  }

  const { data, error } = await supabase
    .from('patients')
    .update(validColumns)
    .eq('id', uuid)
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

export const deletePatientFromSupabase = async (patientId: string) => {
  // Try to find UUID
  const { data: existing } = await supabase
    .from('patients')
    .select('id')
    .or(`patient_number.eq.P-${patientId},id.eq.${patientId.length === 36 ? patientId : '00000000-0000-0000-0000-000000000000'}`);

  const uuid = existing?.[0]?.id;
  if (!uuid) {
    console.warn('Patient not found in Supabase for deletion:', patientId);
    return null;
  }

  // Delete related records first
  await supabase.from('rehab_sessions').delete().eq('patient_id', uuid);
  await supabase.from('invoices').delete().eq('patient_id', uuid);
  await supabase.from('clinical_metrics').delete().eq('patient_id', uuid);

  const { data, error } = await supabase
    .from('patients')
    .delete()
    .eq('id', uuid)
    .select();

  if (error) {
    console.error('Error deleting patient:', error);
    return null;
  }
  return data?.[0] || null;
};

// ─────────────────────────────────────────────────────────────────────
// Session Functions
// ─────────────────────────────────────────────────────────────────────

export const getSessionsByPatient = async (patientId: string) => {
  const { data, error } = await supabase
    .from('rehab_sessions')
    .select('*')
    .eq('patient_id', patientId)
    .order('session_date', { ascending: false });

  if (error) {
    console.error('Error fetching sessions:', error);
    return [];
  }
  return data || [];
};

export const getSessionsSupabase = async (limit: number = 10) => {
  const { data, error } = await supabase
    .from('rehab_sessions')
    .select('*, patients(first_name, last_name)')
    .order('session_date', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching recent sessions:', error);
    return [];
  }

  return (data || []).map((s: any) => ({
    ...s,
    patientName: s.patients ? `${s.patients.first_name} ${s.patients.last_name}` : 'غير معروف'
  }));
};

export const addSessionSupabase = async (sessionData: any) => {
  // First find the patient UUID
  const localPatientId = sessionData.patient_id || sessionData.patientId;
  let patientUUID = localPatientId;

  if (localPatientId && localPatientId.length !== 36) {
    const { data: patientRow } = await supabase
      .from('patients')
      .select('id')
      .eq('patient_number', `P-${localPatientId}`);

    if (patientRow?.[0]) {
      patientUUID = patientRow[0].id;
    } else {
      console.warn('Patient not found in Supabase for session:', localPatientId);
      return null;
    }
  }

  const supabaseRow: any = {
    patient_id: patientUUID,
    session_date: sessionData.date || sessionData.session_date || new Date().toISOString().split('T')[0],
    session_time: sessionData.time || sessionData.session_time || null,
    duration_minutes: sessionData.duration || sessionData.duration_minutes || null,
    exercise_name: sessionData.exercise || sessionData.exercise_name || null,
    reps: sessionData.reps || null,
    sets: sessionData.sets || null,
    intensity: sessionData.intensity || null,
    pain_level: sessionData.pain_level || sessionData.painLevel || null,
    notes: sessionData.notes || null,
  };

  const { data, error } = await supabase
    .from('rehab_sessions')
    .insert([supabaseRow])
    .select();

  if (error) {
    console.error('Error adding session:', error);
    return null;
  }
  return data?.[0] || null;
};

export const deleteSessionFromSupabase = async (sessionId: string) => {
  // Try direct UUID first, fallback to search
  const { data, error } = await supabase
    .from('rehab_sessions')
    .delete()
    .eq('id', sessionId)
    .select();

  if (error) {
    console.error('Error deleting session:', error);
    return null;
  }
  return data?.[0] || null;
};

export const updateSessionSupabase = async (sessionId: string, updates: any) => {
  const { data, error } = await supabase
    .from('rehab_sessions')
    .update(updates)
    .eq('id', sessionId)
    .select();

  if (error) {
    console.error('Error updating session:', error);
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
    .order('invoice_date', { ascending: false });

  if (error) {
    console.error('Error fetching invoices:', error);
    return [];
  }
  return data || [];
};

export const addInvoiceSupabase = async (invoiceData: any) => {
  // Find patient UUID
  const localPatientId = invoiceData.patient_id || invoiceData.patientId;
  let patientUUID = localPatientId;

  if (localPatientId && localPatientId.length !== 36) {
    const { data: patientRow } = await supabase
      .from('patients')
      .select('id')
      .eq('patient_number', `P-${localPatientId}`);

    if (patientRow?.[0]) {
      patientUUID = patientRow[0].id;
    } else {
      console.warn('Patient not found in Supabase for invoice:', localPatientId);
      return null;
    }
  }

  const supabaseRow: any = {
    invoice_number: `INV-${Date.now()}`,
    patient_id: patientUUID,
    invoice_date: invoiceData.date || invoiceData.invoice_date || new Date().toISOString().split('T')[0],
    amount: invoiceData.amount || 0,
    paid: invoiceData.paid || false,
    type: invoiceData.type || null,
    description: invoiceData.description || null,
    payment_method: invoiceData.payment_method || invoiceData.paymentMethod || null,
    sessions_count: invoiceData.sessions_count || invoiceData.sessionsCount || null,
  };

  const { data, error } = await supabase
    .from('invoices')
    .insert([supabaseRow])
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

export const deleteInvoiceFromSupabase = async (invoiceId: string) => {
  const { data, error } = await supabase
    .from('invoices')
    .delete()
    .eq('id', invoiceId)
    .select();

  if (error) {
    console.error('Error deleting invoice:', error);
    return null;
  }
  return data?.[0] || null;
};

// ─────────────────────────────────────────────────────────────────────
// Image Functions (New)
// ─────────────────────────────────────────────────────────────────────

export const uploadPatientImage = async (patientId: string, imageFile: File, caption?: string, date?: string) => {
  try {
    // Read as Base64
    const reader = new FileReader();

    return new Promise((resolve, reject) => {
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];

        const { data, error } = await supabase
          .from('patient_images')
          .insert([{
            patient_id: patientId,
            date: date || new Date().toISOString().split('T')[0],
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
// Patient Files Functions (PDF, Images, etc.)
// ─────────────────────────────────────────────────────────────────────

export const uploadPatientFile = async (patientId: string, file: File, caption?: string, date?: string) => {
  try {
    const reader = new FileReader();

    return new Promise((resolve, reject) => {
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];

        // Determine file type
        let file_type = 'other';
        if (file.type.startsWith('image/') || file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp|heic)$/)) {
          file_type = 'image';
        } else if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
          file_type = 'pdf';
        }

        const { data, error } = await supabase
          .from('patient_files')
          .insert([{
            patient_id: patientId,
            date: date || new Date().toISOString().split('T')[0],
            base64: base64,
            file_name: file.name,
            mime_type: file.type,
            file_size: file.size,
            file_type: file_type,
            caption: caption || null,
          }])
          .select();

        if (error) {
          console.error('Error uploading file:', error);
          reject(error);
        } else {
          resolve(data?.[0]);
        }
      };

      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  } catch (error) {
    console.error('Error in uploadPatientFile:', error);
    throw error;
  }
};

export const getPatientFiles = async (patientId: string) => {
  const { data, error } = await supabase
    .from('patient_files')
    .select('*')
    .eq('patient_id', patientId)
    .order('date', { ascending: false });

  if (error) {
    console.error('Error fetching files:', error);
    return [];
  }
  return data || [];
};

export const deletePatientFile = async (fileId: string) => {
  const { error } = await supabase
    .from('patient_files')
    .delete()
    .eq('id', fileId);

  if (error) {
    console.error('Error deleting file:', error);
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
// ─────────────────────────────────────────────────────────────────────
// Clinic Settings Functions
// ─────────────────────────────────────────────────────────────────────

export const getClinicSettings = async () => {
  const { data, error } = await supabase
    .from('clinic_settings')
    .select('*')
    .single();

  if (error) {
    console.error('Error fetching clinic settings:', error);
    return null;
  }
  return data;
};

export const updateClinicSettings = async (updates: any) => {
  const { data, error } = await supabase
    .from('clinic_settings')
    .update(updates)
    .eq('id', '00000000-0000-0000-0000-000000000001')
    .select();

  if (error) {
    console.error('Error updating clinic settings:', error);
    return null;
  }
  return data?.[0] || null;
};
