/**
 * RehabPro TypeScript Database Types
 * Complete type definitions for all database tables
 */

// ============================================================================
// Auth Types
// ============================================================================

export interface Admin {
  id: string;
  username: string;
  password_hash: string;
  email?: string;
  role: 'super_admin' | 'admin';
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface AdminSession {
  id: string;
  admin_id: string;
  token: string;
  ip_address?: string;
  user_agent?: string;
  expires_at: string;
  created_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_id?: string;
  action: string;
  description?: string;
  affected_user_id?: string;
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  created_at: string;
}

// ============================================================================
// Organization Types
// ============================================================================

export interface ClinicInfo {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  tax_id?: string;
  logo_url?: string;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Patient Types
// ============================================================================

export interface Patient {
  id: string;
  patient_number: string;
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  age?: number;
  gender?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  weight?: number;
  height?: number;
  sport?: string;
  sport_position?: string;
  injury_type?: string;
  injury_date?: string;
  status: 'active' | 'archived' | 'discharged';
  current_phase?: number;
  package_balance: number;
  limb_length?: number;
  notes?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Clinical Types
// ============================================================================

export interface RehabSession {
  id: string;
  patient_id: string;
  session_number?: number;
  session_date: string;
  session_time?: string;
  duration_minutes?: number;
  therapist_name?: string;
  exercise_name?: string;
  reps?: number;
  sets?: number;
  intensity?: number;
  pain_level?: number;
  notes?: string;
  outcomes_achieved?: string;
  next_session_date?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface ClinicalMetric {
  id: string;
  patient_id: string;
  metric_date: string;
  category: 'ROM' | 'Strength' | 'Functional' | 'Pain' | 'Mobility';
  metric_name: string;
  measurement_unit?: string;
  affected_side_value?: number;
  unaffected_side_value?: number;
  progress_percentage?: number;
  notes?: string;
  measured_by?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface RehabPhase {
  id: string;
  phase_number: number;
  phase_name: string;
  description?: string;
  duration_days?: number;
  goals?: string[];
  criteria?: string[];
  exercises?: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TreatmentPlan {
  id: string;
  patient_id: string;
  plan_number: string;
  start_date: string;
  end_date?: string;
  duration_weeks?: number;
  current_phase?: number;
  estimated_sessions?: number;
  status: 'active' | 'completed' | 'on_hold';
  diagnosis?: string;
  treatment_goals?: string;
  precautions?: string;
  contraindications?: string;
  notes?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface PatientExercise {
  id: string;
  patient_id: string;
  exercise_name: string;
  description?: string;
  sets?: number;
  reps?: number;
  frequency_per_week?: number;
  duration_weeks?: number;
  prescribed_date?: string;
  progress_notes?: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface AssessmentReport {
  id: string;
  assessment_number: string;
  patient_id: string;
  assessment_date: string;
  assessment_type: 'initial' | 'progress' | 'final';
  performed_by?: string;
  diagnosis?: string;
  findings?: string;
  range_of_motion?: Record<string, any>;
  muscle_strength?: Record<string, any>;
  functional_limitations?: string;
  recommendations?: string;
  next_review_date?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Staff Types
// ============================================================================

export interface Therapist {
  id: string;
  therapist_number: string;
  first_name: string;
  last_name: string;
  specialization?: string;
  license_number?: string;
  phone?: string;
  email?: string;
  qualifications?: string;
  status: 'active' | 'inactive' | 'on_leave';
  hire_date?: string;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Service Types
// ============================================================================

export interface ServicePackage {
  id: string;
  package_name: string;
  package_code: string;
  description?: string;
  service_type: 'consultation' | 'therapy_session' | 'assessment';
  duration_minutes?: number;
  price: number;
  sessions_count?: number;
  package_duration_days?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Financial Types
// ============================================================================

export interface Invoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  invoice_date: string;
  due_date?: string;
  amount: number;
  paid_amount: number;
  paid: boolean;
  payment_date?: string;
  type: 'consultation' | 'session' | 'package' | 'assessment';
  description?: string;
  payment_method?: 'cash' | 'transfer' | 'card' | 'check';
  sessions_count?: number;
  notes?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  payment_reference: string;
  invoice_id?: string;
  patient_id: string;
  amount: number;
  payment_date: string;
  payment_method: 'cash' | 'transfer' | 'card' | 'check';
  payment_status: 'completed' | 'pending' | 'failed';
  transaction_reference?: string;
  notes?: string;
  received_by?: string;
  created_at: string;
}

// ============================================================================
// Attendance Types
// ============================================================================

export interface Attendance {
  id: string;
  patient_id: string;
  session_id?: string;
  attendance_date: string;
  status: 'present' | 'absent' | 'late' | 'cancelled';
  check_in_time?: string;
  check_out_time?: string;
  notes?: string;
  created_at: string;
}

// ============================================================================
// Document Types
// ============================================================================

export interface PatientDocument {
  id: string;
  patient_id: string;
  document_type: 'medical_record' | 'imaging' | 'prescription' | 'report';
  document_name: string;
  document_url?: string;
  file_size?: number;
  description?: string;
  uploaded_date?: string;
  created_at: string;
}

// ============================================================================
// Activity Log Types
// ============================================================================

export interface ActivityLog {
  id: string;
  user_id?: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  description?: string;
  changes?: Record<string, any>;
  ip_address?: string;
  created_at: string;
}

// ============================================================================
// Composite/Query Types
// ============================================================================

export interface PatientSummary extends Patient {
  total_sessions?: number;
  sessions_this_week?: number;
  total_invoiced?: number;
  total_paid?: number;
  outstanding_balance?: number;
  latest_assessment?: AssessmentReport;
  treatment_plan?: TreatmentPlan;
}

export interface financialSummary {
  total_patients: number;
  total_invoices: number;
  total_revenue: number;
  collected: number;
  outstanding: number;
  collection_rate: number;
}

export interface SessionReport {
  week: number;
  total_sessions: number;
  avg_pain_level: number;
  avg_intensity: number;
  therapists_count: number;
}

export interface TherapistSchedule {
  therapist_name: string;
  sessions: RehabSession[];
  total_duration: number;
  patient_count: number;
}

// ============================================================================
// Filter/Search Types
// ============================================================================

export interface PatientFilter {
  status?: 'active' | 'archived' | 'discharged';
  sport?: string;
  injury_type?: string;
  current_phase?: number;
  search?: string;
  date_from?: string;
  date_to?: string;
}

export interface InvoiceFilter {
  patient_id?: string;
  paid?: boolean;
  type?: string;
  date_from?: string;
  date_to?: string;
}

export interface SessionFilter {
  patient_id?: string;
  therapist?: string;
  date_from?: string;
  date_to?: string;
  pain_level?: number;
}

// ============================================================================
// Request/Response Types
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// ============================================================================
// Combined Database Type
// ============================================================================

export interface Database {
  admins: Admin[];
  admin_sessions: AdminSession[];
  admin_audit_logs: AdminAuditLog[];
  clinic_info: ClinicInfo[];
  patients: Patient[];
  rehab_sessions: RehabSession[];
  invoices: Invoice[];
  clinical_metrics: ClinicalMetric[];
  rehab_phases: RehabPhase[];
  treatment_plans: TreatmentPlan[];
  therapists: Therapist[];
  service_packages: ServicePackage[];
  patient_exercises: PatientExercise[];
  attendance: Attendance[];
  payments: Payment[];
  assessment_reports: AssessmentReport[];
  patient_documents: PatientDocument[];
  activity_logs: ActivityLog[];
}

// ============================================================================
// Export for convenience
// ============================================================================

export * from './admin-auth';
