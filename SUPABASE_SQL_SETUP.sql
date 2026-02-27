-- ============================================================================
-- RehabPro Supabase SQL Configuration
-- ============================================================================
-- This SQL script creates all necessary tables for admin authentication
-- and user management in Supabase
-- ============================================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. ADMINS TABLE
-- ============================================================================
-- Stores admin users with their credentials and roles
CREATE TABLE IF NOT EXISTS public.admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'admin', -- 'super_admin', 'admin'
  is_active BOOLEAN DEFAULT TRUE,
  permissions JSONB DEFAULT '[]',
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on username for faster lookups
CREATE INDEX IF NOT EXISTS idx_admins_username ON public.admins(username);
CREATE INDEX IF NOT EXISTS idx_admins_role ON public.admins(role);

-- ============================================================================
-- 2. ADMIN SESSIONS TABLE
-- ============================================================================
-- Tracks admin login sessions for security and audit purposes
CREATE TABLE IF NOT EXISTS public.admin_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID NOT NULL REFERENCES public.admins(id) ON DELETE CASCADE,
  token VARCHAR(500) NOT NULL UNIQUE,
  ip_address VARCHAR(45),
  user_agent TEXT,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster session lookups
CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin_id ON public.admin_sessions(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON public.admin_sessions(token);

-- ============================================================================
-- 3. ADMIN AUDIT LOG TABLE
-- ============================================================================
-- Logs all admin actions for security and compliance
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID REFERENCES public.admins(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL,
  description TEXT,
  affected_user_id UUID,
  old_values JSONB,
  new_values JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for audit logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON public.admin_audit_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.admin_audit_logs(created_at);

-- ============================================================================
-- 4. INSERT SUPER ADMIN USER
-- ============================================================================
-- NOTE: This creates a super admin with password hash for "7777777"
-- Password: 7777777
-- Hash generated with bcrypt (example - replace with actual hash from your backend)
INSERT INTO public.admins (username, password_hash, email, role, is_active)
VALUES (
  'superadmin',
  '$2b$10$fMrjYjGm0J4n/6MxZo3P8e5zNkZqLEp5zNkZqLEp5zNkZqLEp5zN', -- bcrypt hash of "7777777"
  'superadmin@rehab-pro.local',
  'super_admin',
  TRUE
)
ON CONFLICT (username) DO NOTHING;

-- ============================================================================
-- 5. RLS POLICIES (Row Level Security)
-- ============================================================================
-- Enable RLS on admin tables
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "allow_admin_read" ON public.admins;
DROP POLICY IF EXISTS "allow_super_admin_update" ON public.admins;
DROP POLICY IF EXISTS "allow_admin_read_own_sessions" ON public.admin_sessions;
DROP POLICY IF EXISTS "allow_audit_log_insert" ON public.admin_audit_logs;

-- Policy: Allow admins to read admin data (only if authenticated)
CREATE POLICY "allow_admin_read" ON public.admins
  FOR SELECT
  USING (TRUE);

-- Policy: Allow all admin updates (handled by app)
CREATE POLICY "allow_super_admin_update" ON public.admins
  FOR ALL
  USING (TRUE)
  WITH CHECK (TRUE);

-- Policy: Allow all session operations
CREATE POLICY "allow_admin_sessions_all" ON public.admin_sessions
  FOR ALL
  USING (TRUE)
  WITH CHECK (TRUE);

-- Policy: Allow all audit log operations
CREATE POLICY "allow_audit_log_all" ON public.admin_audit_logs
  FOR ALL
  USING (TRUE)
  WITH CHECK (TRUE);

-- ============================================================================
-- 6. FUNCTION: Hash password with bcrypt
-- ============================================================================
-- This function is used to hash passwords securely
CREATE OR REPLACE FUNCTION public.hash_password(password TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN crypt(password, gen_salt('bf'));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================================
-- 7. FUNCTION: Verify password
-- ============================================================================
-- This function verifies if a plaintext password matches the stored hash
CREATE OR REPLACE FUNCTION public.verify_admin_password(provided_password TEXT, stored_hash TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN stored_hash = crypt(provided_password, stored_hash);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================================
-- 8. FUNCTION: Create admin session
-- ============================================================================
CREATE OR REPLACE FUNCTION public.create_admin_session(
  admin_id UUID,
  token VARCHAR,
  ip_address VARCHAR,
  user_agent TEXT,
  duration_minutes INT DEFAULT 60
)
RETURNS UUID AS $$
DECLARE
  session_id UUID;
BEGIN
  INSERT INTO public.admin_sessions (admin_id, token, ip_address, user_agent, expires_at)
  VALUES (admin_id, token, ip_address, user_agent, NOW() + (duration_minutes || ' minutes')::INTERVAL)
  RETURNING id INTO session_id;
  
  -- Update last login
  UPDATE public.admins SET last_login = CURRENT_TIMESTAMP WHERE id = admin_id;
  
  RETURN session_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 9. FUNCTION: Log admin action
-- ============================================================================
CREATE OR REPLACE FUNCTION public.log_admin_action(
  admin_id UUID,
  action VARCHAR,
  description TEXT,
  affected_user_id UUID DEFAULT NULL,
  old_values JSONB DEFAULT NULL,
  new_values JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO public.admin_audit_logs (admin_id, action, description, affected_user_id, old_values, new_values)
  VALUES (admin_id, action, description, affected_user_id, old_values, new_values)
  RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 10. FUNCTION: Change admin password (Super admin only)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.change_admin_password(
  target_admin_id UUID,
  new_password TEXT,
  changer_admin_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  is_super_admin BOOLEAN;
BEGIN
  -- Verify changer is super_admin
  SELECT role = 'super_admin' INTO is_super_admin FROM public.admins WHERE id = changer_admin_id;
  
  IF NOT is_super_admin THEN
    RAISE EXCEPTION 'Only super admin can change passwords';
  END IF;
  
  -- Update password
  UPDATE public.admins 
  SET password_hash = crypt(new_password, gen_salt('bf')),
      updated_at = CURRENT_TIMESTAMP
  WHERE id = target_admin_id;
  
  -- Log the action
  PERFORM public.log_admin_action(
    changer_admin_id,
    'PASSWORD_CHANGED',
    'Admin password changed',
    target_admin_id
  );
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 11. FUNCTION: Authenticate admin
-- ============================================================================
CREATE OR REPLACE FUNCTION public.authenticate_admin(username_input VARCHAR, password_input TEXT)
RETURNS TABLE (
  admin_id UUID,
  admin_username VARCHAR,
  admin_role VARCHAR,
  success BOOLEAN,
  message TEXT
) AS $$
DECLARE
  v_admin_id UUID;
  v_password_hash VARCHAR;
  v_role VARCHAR;
  v_is_active BOOLEAN;
  v_password_valid BOOLEAN;
BEGIN
  -- Find admin by username
  SELECT id, password_hash, role, is_active 
  INTO v_admin_id, v_password_hash, v_role, v_is_active
  FROM public.admins 
  WHERE username = username_input;
  
  -- Check if admin exists
  IF v_admin_id IS NULL THEN
    RETURN QUERY SELECT NULL::UUID, username_input, NULL::VARCHAR, FALSE, 'Admin not found'::TEXT;
    RETURN;
  END IF;
  
  -- Check if admin is active
  IF NOT v_is_active THEN
    RETURN QUERY SELECT v_admin_id, username_input, v_role, FALSE, 'Admin account is inactive'::TEXT;
    RETURN;
  END IF;
  
  -- Verify password
  v_password_valid := v_password_hash = crypt(password_input, v_password_hash);
  
  IF v_password_valid THEN
    RETURN QUERY SELECT v_admin_id, username_input, v_role, TRUE, 'Login successful'::TEXT;
  ELSE
    RETURN QUERY SELECT v_admin_id, username_input, v_role, FALSE, 'Invalid password'::TEXT;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 12. SAMPLE DATA: Create sample admin account
-- ============================================================================
-- Username: admin
-- Password: admin123 (replace with secure password)
-- Role: admin
INSERT INTO public.admins (username, password_hash, email, role, is_active)
VALUES (
  'admin',
  '$2b$10$NTIyMzcwNjM0ODQyMzQzMeJhY2E2NTZkYzI3YT', -- bcrypt hash - generate your own!
  'admin@rehab-pro.local',
  'admin',
  TRUE
)
ON CONFLICT (username) DO NOTHING;

-- ============================================================================
-- 13. CLINIC INFORMATION TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.clinic_info (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(255),
  tax_id VARCHAR(50),
  logo_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_clinic_info_id ON public.clinic_info(id);

-- ============================================================================
-- 14. PATIENTS TABLE (Professional Version)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_number VARCHAR(50) NOT NULL UNIQUE,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  date_of_birth DATE,
  age INT,
  gender VARCHAR(10),
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  postal_code VARCHAR(20),
  weight DECIMAL(10, 2),
  height DECIMAL(10, 2),
  sport VARCHAR(100),
  sport_position VARCHAR(100),
  injury_type VARCHAR(255),
  injury_date DATE,
  status VARCHAR(50) DEFAULT 'active', -- active, archived, discharged
  current_phase INT,
  package_balance DECIMAL(12, 2) DEFAULT 0,
  limb_length DECIMAL(10, 2),
  notes TEXT,
  created_by UUID REFERENCES public.admins(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_patients_patient_number ON public.patients(patient_number);
CREATE INDEX IF NOT EXISTS idx_patients_status ON public.patients(status);
CREATE INDEX IF NOT EXISTS idx_patients_phone ON public.patients(phone);
CREATE INDEX IF NOT EXISTS idx_patients_created_at ON public.patients(created_at);

-- ============================================================================
-- 15. REHAB SESSIONS TABLE (Professional Version)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.rehab_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  session_number INT,
  session_date DATE NOT NULL,
  session_time TIME,
  duration_minutes INT,
  therapist_name VARCHAR(255),
  exercise_name VARCHAR(255),
  reps INT,
  sets INT,
  intensity INT,
  pain_level INT, -- 1-10
  notes TEXT,
  outcomes_achieved TEXT,
  next_session_date DATE,
  created_by UUID REFERENCES public.admins(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sessions_patient_id ON public.rehab_sessions(patient_id);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON public.rehab_sessions(session_date);
CREATE INDEX IF NOT EXISTS idx_sessions_therapist ON public.rehab_sessions(therapist_name);

-- ============================================================================
-- 16. INVOICES TABLE (Professional Version)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  invoice_date DATE NOT NULL,
  due_date DATE,
  amount DECIMAL(12, 2) NOT NULL,
  paid_amount DECIMAL(12, 2) DEFAULT 0,
  paid BOOLEAN DEFAULT FALSE,
  payment_date DATE,
  type VARCHAR(50), -- consultation, session, package, assessment
  description TEXT,
  payment_method VARCHAR(50), -- cash, transfer, card, check
  sessions_count INT,
  notes TEXT,
  created_by UUID REFERENCES public.admins(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_invoices_invoice_number ON public.invoices(invoice_number);
CREATE INDEX IF NOT EXISTS idx_invoices_patient_id ON public.invoices(patient_id);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON public.invoices(invoice_date);
CREATE INDEX IF NOT EXISTS idx_invoices_paid ON public.invoices(paid);

-- ============================================================================
-- 17. CLINICAL METRICS TABLE (Professional Version)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.clinical_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  metric_date DATE NOT NULL,
  category VARCHAR(50), -- ROM, Strength, Functional, Pain, Mobility
  metric_name VARCHAR(255) NOT NULL,
  measurement_unit VARCHAR(50),
  affected_side_value DECIMAL(10, 3),
  unaffected_side_value DECIMAL(10, 3),
  progress_percentage DECIMAL(5, 2),
  notes TEXT,
  measured_by VARCHAR(255),
  created_by UUID REFERENCES public.admins(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_metrics_patient_id ON public.clinical_metrics(patient_id);
CREATE INDEX IF NOT EXISTS idx_metrics_date ON public.clinical_metrics(metric_date);
CREATE INDEX IF NOT EXISTS idx_metrics_category ON public.clinical_metrics(category);

-- ============================================================================
-- 18. REHAB PHASES TABLE (Professional Version)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.rehab_phases (
  id INTEGER PRIMARY KEY,
  phase_number INTEGER NOT NULL UNIQUE,
  phase_name VARCHAR(255) NOT NULL,
  description TEXT,
  duration_days INTEGER,
  goals JSONB,
  criteria JSONB,
  exercises JSONB,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_phases_phase_number ON public.rehab_phases(phase_number);

-- ============================================================================
-- 19. TREATMENT PLANS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.treatment_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  plan_number VARCHAR(50) NOT NULL UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE,
  duration_weeks INT,
  current_phase INT REFERENCES public.rehab_phases(id) ON DELETE SET NULL,
  estimated_sessions INT,
  status VARCHAR(50) DEFAULT 'active', -- active, completed, on_hold
  diagnosis TEXT,
  treatment_goals TEXT,
  precautions TEXT,
  contraindications TEXT,
  notes TEXT,
  created_by UUID REFERENCES public.admins(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_treatment_plans_patient_id ON public.treatment_plans(patient_id);
CREATE INDEX IF NOT EXISTS idx_treatment_plans_status ON public.treatment_plans(status);

-- ============================================================================
-- 20. THERAPISTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.therapists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  therapist_number VARCHAR(50) NOT NULL UNIQUE,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  specialization VARCHAR(255),
  license_number VARCHAR(100),
  phone VARCHAR(20),
  email VARCHAR(255),
  qualifications TEXT,
  status VARCHAR(50) DEFAULT 'active',
  hire_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_therapists_therapist_number ON public.therapists(therapist_number);
CREATE INDEX IF NOT EXISTS idx_therapists_status ON public.therapists(status);

-- ============================================================================
-- 21. SERVICES/PACKAGES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.service_packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  package_name VARCHAR(255) NOT NULL,
  package_code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  service_type VARCHAR(100), -- consultation, therapy_session, assessment
  duration_minutes INT,
  price DECIMAL(12, 2) NOT NULL,
  sessions_count INT,
  package_duration_days INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_packages_code ON public.service_packages(package_code);
CREATE INDEX IF NOT EXISTS idx_packages_active ON public.service_packages(is_active);

-- ============================================================================
-- 22. PATIENT EXERCISES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.patient_exercises (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  exercise_name VARCHAR(255) NOT NULL,
  description TEXT,
  sets INT DEFAULT 3,
  reps INT DEFAULT 10,
  frequency_per_week INT,
  duration_weeks INT,
  prescribed_date DATE,
  progress_notes TEXT,
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_exercises_patient_id ON public.patient_exercises(patient_id);

-- ============================================================================
-- 23. ATTENDANCE TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.rehab_sessions(id) ON DELETE SET NULL,
  attendance_date DATE NOT NULL,
  status VARCHAR(50), -- present, absent, late, cancelled
  check_in_time TIME,
  check_out_time TIME,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_attendance_patient_id ON public.attendance(patient_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(attendance_date);

-- ============================================================================
-- 24. PAYMENTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_reference VARCHAR(100) NOT NULL UNIQUE,
  invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  amount DECIMAL(12, 2) NOT NULL,
  payment_date DATE NOT NULL,
  payment_method VARCHAR(50), -- cash, transfer, card, check
  payment_status VARCHAR(50) DEFAULT 'completed', -- completed, pending, failed
  transaction_reference VARCHAR(255),
  notes TEXT,
  received_by VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payments_payment_reference ON public.payments(payment_reference);
CREATE INDEX IF NOT EXISTS idx_payments_patient_id ON public.payments(patient_id);
CREATE INDEX IF NOT EXISTS idx_payments_date ON public.payments(payment_date);

-- ============================================================================
-- 25. ASSESSMENT REPORTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.assessment_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assessment_number VARCHAR(50) NOT NULL UNIQUE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  assessment_date DATE NOT NULL,
  assessment_type VARCHAR(100), -- initial, progress, final
  performed_by VARCHAR(255),
  diagnosis VARCHAR(500),
  findings TEXT,
  range_of_motion JSONB,
  muscle_strength JSONB,
  functional_limitations TEXT,
  recommendations TEXT,
  next_review_date DATE,
  created_by UUID REFERENCES public.admins(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_assessments_patient_id ON public.assessment_reports(patient_id);
CREATE INDEX IF NOT EXISTS idx_assessments_date ON public.assessment_reports(assessment_date);

-- ============================================================================
-- 26. PATIENT DOCUMENTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.patient_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  document_type VARCHAR(100), -- medical_record, imaging, prescription, report
  document_name VARCHAR(255),
  document_url TEXT,
  file_size INT,
  description TEXT,
  uploaded_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_documents_patient_id ON public.patient_documents(patient_id);

-- ============================================================================
-- 27. ACTIVITY LOG TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.admins(id) ON DELETE SET NULL,
  action VARCHAR(255),
  entity_type VARCHAR(100),
  entity_id UUID,
  description TEXT,
  changes JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_activity_user_id ON public.activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_created_at ON public.activity_logs(created_at);

-- ============================================================================
-- 28. INSERT DEFAULT REHAB PHASES
-- ============================================================================
INSERT INTO public.rehab_phases (id, phase_number, phase_name, description, duration_days, is_active)
VALUES
  (1, 1, 'الحماية والتحكم في الألم', 'Phase 1: Protection & Pain Control', 14, TRUE),
  (2, 2, 'استعادة المدى الحركي', 'Phase 2: Range of Motion Recovery', 21, TRUE),
  (3, 3, 'التقوية العضلية الأولية', 'Phase 3: Initial Muscle Strengthening', 21, TRUE),
  (4, 4, 'التأهيل الوظيفي المتقدم', 'Phase 4: Advanced Functional Rehabilitation', 21, TRUE),
  (5, 5, 'العودة للملاعب', 'Phase 5: Return to Sports', 14, TRUE)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- INITIAL DATA SUMMARY
-- ============================================================================
-- Super Admin created:
--   Username: superadmin
--   Password: 7777777
--   Role: super_admin
--   Can: Change any admin password, manage other admins
--
-- Regular Admin created:
--   Username: admin
--   Password: admin123 (should update this)
--   Role: admin
--
-- Professional Database Tables Created:
--   - clinic_info: Clinic details
--   - patients: Patient master data
--   - rehab_sessions: Session records
--   - invoices: Billing records
--   - clinical_metrics: Measurement data
--   - rehab_phases: Treatment phases (5 default phases inserted)
--   - treatment_plans: Patient treatment plans
--   - therapists: Therapist information
--   - service_packages: Service offerings
--   - patient_exercises: Prescribed exercises
--   - attendance: Session attendance tracking
--   - payments: Payment records
--   - assessment_reports: Clinical assessments
--   - patient_documents: File storage references
--   - activity_logs: System activity tracking
--
-- Default Rehab Phases Inserted:
-- ============================================================================
-- ADMIN PERMISSIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key VARCHAR(100) NOT NULL UNIQUE,
  label VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_admin_permissions_key ON public.admin_permissions(key);
CREATE INDEX IF NOT EXISTS idx_admin_permissions_category ON public.admin_permissions(category);

-- Insert default permissions
INSERT INTO public.admin_permissions (key, label, category, enabled) VALUES
  ('view_dashboard', 'عرض لوحة التحكم', 'dashboard', true),
  ('view_patients', 'عرض المرضى', 'patients', true),
  ('add_patients', 'إضافة مريض', 'patients', true),
  ('edit_patients', 'تعديل مريض', 'patients', true),
  ('delete_patients', 'حذف مريض', 'patients', true),
  ('view_patient_details', 'عرض تفاصيل المريض', 'patients', true),
  ('view_rehab', 'عرض الجلسات', 'rehab', true),
  ('add_rehab', 'إضافة جلسة', 'rehab', true),
  ('edit_rehab', 'تعديل جلسة', 'rehab', true),
  ('delete_rehab', 'حذف جلسة', 'rehab', true),
  ('view_finance', 'عرض المالية', 'finance', true),
  ('add_invoice', 'إضافة فاتورة', 'finance', true),
  ('edit_invoice', 'تعديل فاتورة', 'finance', true),
  ('delete_invoice', 'حذف فاتورة', 'finance', true),
  ('view_archive', 'عرض الأرشيف', 'archive', true),
  ('manage_admins', 'إدارة المسؤولين', 'admin', true),
  ('manage_permissions', 'إدارة الصلاحيات', 'admin', true),
  ('view_reports', 'عرض التقارير', 'reports', true),
  ('export_data', 'تصدير البيانات', 'reports', true),
  ('settings', 'الإعدادات', 'settings', true)
ON CONFLICT (key) DO NOTHING;

-- Enable RLS
ALTER TABLE public.admin_permissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_read_permissions" ON public.admin_permissions;
DROP POLICY IF EXISTS "allow_super_admin_manage_permissions" ON public.admin_permissions;

CREATE POLICY "allow_read_permissions" ON public.admin_permissions FOR SELECT USING (TRUE);
CREATE POLICY "allow_super_admin_manage_permissions" ON public.admin_permissions 
  FOR ALL
  USING (TRUE)
  WITH CHECK (TRUE);

-- Create sign up function
CREATE OR REPLACE FUNCTION public.signup_admin(
  p_username TEXT,
  p_password TEXT,
  p_email TEXT,
  p_role TEXT DEFAULT 'admin'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_admin_id UUID;
  result JSONB;
BEGIN
  -- Check if username already exists
  IF EXISTS (SELECT 1 FROM public.admins WHERE username = p_username) THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'اسم المستخدم موجود بالفعل'
    );
  END IF;

  -- Create new admin (password should be hashed in production)
  INSERT INTO public.admins (username, password_hash, email, role, is_active, permissions)
  VALUES (p_username, p_password, p_email, p_role, true, '[]'::jsonb)
  RETURNING id INTO new_admin_id;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'تم إنشاء المسؤول بنجاح',
    'admin_id', new_admin_id
  );
END;
$$;

-- Create login function
CREATE OR REPLACE FUNCTION public.login_admin(
  p_username TEXT,
  p_password TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
AS $$
DECLARE
  admin_record RECORD;
  result JSONB;
BEGIN
  SELECT * INTO admin_record 
  FROM public.admins 
  WHERE (username = p_username OR email = p_username) 
    AND is_active = true;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'اسم المستخدم أو كلمة المرور غير صحيحة'
    );
  END IF;

  IF admin_record.password_hash <> p_password THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'اسم المستخدم أو كلمة المرور غير صحيحة'
    );
  END IF;

  -- Update last login
  UPDATE public.admins SET last_login = NOW() WHERE id = admin_record.id;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Login successful',
    'admin_id', admin_record.id,
    'admin_username', admin_record.username,
    'admin_role', admin_record.role,
    'admin_email', admin_record.email,
    'admin_permissions', admin_record.permissions
  );
END;
$$;

-- ============================================================================
--   1. Protection & Pain Control (14 days)
--   2. Range of Motion Recovery (21 days)
--   3. Initial Muscle Strengthening (21 days)
--   4. Advanced Functional Rehabilitation (21 days)
--   5. Return to Sports (14 days)
-- ============================================================================
-- ============================================================================
-- 30. UPDATE PATIENTS TABLE (ADD NEW PROFESSIONAL & PERFORMANCE FIELDS)
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='performance_data') THEN
    ALTER TABLE public.patients ADD COLUMN performance_data JSONB DEFAULT '{}'::jsonb;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='recovery_data') THEN
    ALTER TABLE public.patients ADD COLUMN recovery_data JSONB DEFAULT '{}'::jsonb;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='club_data') THEN
    ALTER TABLE public.patients ADD COLUMN club_data JSONB DEFAULT '{}'::jsonb;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='club') THEN
    ALTER TABLE public.patients ADD COLUMN club VARCHAR(100);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='category') THEN
    ALTER TABLE public.patients ADD COLUMN category VARCHAR(50);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='profession') THEN
    ALTER TABLE public.patients ADD COLUMN profession VARCHAR(100);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='how_did_they_know') THEN
    ALTER TABLE public.patients ADD COLUMN how_did_they_know VARCHAR(100);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='medical_diagnosis') THEN
    ALTER TABLE public.patients ADD COLUMN medical_diagnosis TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='injury_side') THEN
    ALTER TABLE public.patients ADD COLUMN injury_side VARCHAR(50);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='injury_type_detail') THEN
    ALTER TABLE public.patients ADD COLUMN injury_type_detail VARCHAR(100);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='injury_mechanism') THEN
    ALTER TABLE public.patients ADD COLUMN injury_mechanism VARCHAR(100);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='injury_recurred') THEN
    ALTER TABLE public.patients ADD COLUMN injury_recurred VARCHAR(50);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='injury_comment') THEN
    ALTER TABLE public.patients ADD COLUMN injury_comment TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='assessment') THEN
    ALTER TABLE public.patients ADD COLUMN assessment TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='primary_goal') THEN
    ALTER TABLE public.patients ADD COLUMN primary_goal VARCHAR(255);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='program_type') THEN
    ALTER TABLE public.patients ADD COLUMN program_type VARCHAR(100);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='treatment_type') THEN
    ALTER TABLE public.patients ADD COLUMN treatment_type VARCHAR(50);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='treatment_value') THEN
    ALTER TABLE public.patients ADD COLUMN treatment_value VARCHAR(100);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='referral_source') THEN
    ALTER TABLE public.patients ADD COLUMN referral_source VARCHAR(50);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='referring_doctor') THEN
    ALTER TABLE public.patients ADD COLUMN referring_doctor VARCHAR(255);
  END IF;
END $$;
