-- RehabPro Clinic - Supabase SQL Schema
-- UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────────────
-- Drop Views First (to avoid dependency issues)
-- ─────────────────────────────────────────────────────────────────────
DROP VIEW IF EXISTS pending_payments CASCADE;
DROP VIEW IF EXISTS pending_sessions CASCADE;
DROP VIEW IF EXISTS patient_summary CASCADE;

-- ─────────────────────────────────────────────────────────────────────
-- 1. الجدول الأساسي: المصابون (Patients)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  age INTEGER,
  weight DECIMAL(5, 2),
  height DECIMAL(5, 2),
  sport VARCHAR(255),
  position VARCHAR(255),
  phone VARCHAR(20),
  injury_type VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at TIMESTAMP DEFAULT NOW(),
  package_balance INTEGER DEFAULT 0,
  current_phase INTEGER DEFAULT 1,
  limb_length DECIMAL(5, 2),
  notes TEXT,
  country VARCHAR(255),
  city VARCHAR(255),
  club VARCHAR(255),
  treatment_type VARCHAR(50) CHECK (treatment_type IN ('sessions', 'period')),
  treatment_value VARCHAR(255),
  referral_source VARCHAR(50) CHECK (referral_source IN ('self', 'doctor')),
  referring_doctor VARCHAR(255),
  category VARCHAR(50) CHECK (category IN ('rehab', 'performance', 'recovery', 'club')),
  is_selected BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patients_status ON patients(status);
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(name);
CREATE INDEX IF NOT EXISTS idx_patients_created_at ON patients(created_at);

-- ─────────────────────────────────────────────────────────────────────
-- 2. جدول الجلسات العلاجية (Rehab Sessions)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS rehab_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  patient_name VARCHAR(255),
  date DATE NOT NULL,
  time TIME,
  exercise VARCHAR(255),
  reps INTEGER,
  sets INTEGER,
  intensity INTEGER,
  pain_level INTEGER,
  pain_before INTEGER,
  pain_after INTEGER,
  duration INTEGER,
  exercises TEXT,
  status VARCHAR(50),
  is_package_session BOOLEAN DEFAULT FALSE,
  notes TEXT,
  attended BOOLEAN DEFAULT FALSE,
  price DECIMAL(10, 2) DEFAULT 0,
  is_paid BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_patient_id ON rehab_sessions(patient_id);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON rehab_sessions(date);

-- ─────────────────────────────────────────────────────────────────────
-- 3. جدول الفواتير (Invoices)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  type VARCHAR(50) CHECK (type IN ('consultation', 'session', 'package', 'assessment')),
  amount DECIMAL(10, 2) NOT NULL,
  paid BOOLEAN DEFAULT FALSE,
  description TEXT,
  payment_method VARCHAR(50) CHECK (payment_method IN ('cash', 'transfer')),
  sessions_count INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invoices_patient_id ON invoices(patient_id);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(date);
CREATE INDEX IF NOT EXISTS idx_invoices_paid ON invoices(paid);

-- ─────────────────────────────────────────────────────────────────────
-- 4. جدول المقاييس (Clinical Metrics)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS clinical_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  category VARCHAR(50) CHECK (category IN ('ROM', 'Strength', 'Functional', 'Girth')),
  name VARCHAR(255) NOT NULL,
  unit VARCHAR(50),
  affected_value DECIMAL(10, 2),
  unaffected_value DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_metrics_patient_id ON clinical_metrics(patient_id);
CREATE INDEX IF NOT EXISTS idx_metrics_date ON clinical_metrics(date);

-- ─────────────────────────────────────────────────────────────────────
-- 5. جدول الملاحظات (Clinical Notes)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS clinical_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  content TEXT NOT NULL,
  author VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notes_patient_id ON clinical_notes(patient_id);
CREATE INDEX IF NOT EXISTS idx_notes_date ON clinical_notes(date);

-- ─────────────────────────────────────────────────────────────────────
-- 6. جدول اختبار FMS (FMS Test)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fms_tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  squat INTEGER,
  hurdle_step INTEGER,
  lunge INTEGER,
  shoulder_mobility INTEGER,
  active_straight_leg_raise INTEGER,
  trunk_stability INTEGER,
  rotary_stability INTEGER,
  total_score INTEGER,
  scores JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fms_patient_id ON fms_tests(patient_id);
CREATE INDEX IF NOT EXISTS idx_fms_date ON fms_tests(date);

-- ─────────────────────────────────────────────────────────────────────
-- 7. جدول الصور (Patient Images)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS patient_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  base64 TEXT,
  file_name VARCHAR(255),
  mime_type VARCHAR(100),
  caption TEXT,
  storage_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_images_patient_id ON patient_images(patient_id);
CREATE INDEX IF NOT EXISTS idx_images_date ON patient_images(date);

-- ─────────────────────────────────────────────────────────────────────
-- 8. جدول البيانات المالية الإجمالية (Financial Summary)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS financial_summary (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  total_paid DECIMAL(10, 2) DEFAULT 0,
  total_pending DECIMAL(10, 2) DEFAULT 0,
  sessions_completed INTEGER DEFAULT 0,
  sessions_remaining INTEGER DEFAULT 0,
  last_payment_date DATE,
  next_session_date DATE,
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_summary_patient_id ON financial_summary(patient_id);

-- ─────────────────────────────────────────────────────────────────────
-- الدوال المساعدة
-- ─────────────────────────────────────────────────────────────────────

-- تحديث تاريخ التعديل تلقائياً
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger للمصابين
DROP TRIGGER IF EXISTS update_patients_timestamp ON patients;
CREATE TRIGGER update_patients_timestamp
BEFORE UPDATE ON patients
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger للجلسات
DROP TRIGGER IF EXISTS update_sessions_timestamp ON rehab_sessions;
CREATE TRIGGER update_sessions_timestamp
BEFORE UPDATE ON rehab_sessions
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger للفواتير
DROP TRIGGER IF EXISTS update_invoices_timestamp ON invoices;
CREATE TRIGGER update_invoices_timestamp
BEFORE UPDATE ON invoices
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger للمقاييس
DROP TRIGGER IF EXISTS update_metrics_timestamp ON clinical_metrics;
CREATE TRIGGER update_metrics_timestamp
BEFORE UPDATE ON clinical_metrics
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- ─────────────────────────────────────────────────────────────────────
-- RLS (Row Level Security) - اختياري
-- ─────────────────────────────────────────────────────────────────────
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehab_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE fms_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_summary ENABLE ROW LEVEL SECURITY;

-- ─────────────────────────────────────────────────────────────────────
-- Views مفيدة
-- ─────────────────────────────────────────────────────────────────────

-- عرض ملخص المصاب
DROP VIEW IF EXISTS patient_summary CASCADE;
CREATE VIEW patient_summary AS
SELECT 
  p.id,
  p."name" AS patient_name,
  p.status,
  COUNT(DISTINCT rs.id) AS total_sessions,
  COUNT(DISTINCT inv.id) AS total_invoices,
  COALESCE(SUM(CASE WHEN inv.paid = true THEN inv.amount ELSE 0 END), 0::numeric) AS total_paid,
  COALESCE(SUM(CASE WHEN inv.paid = false THEN inv.amount ELSE 0 END), 0::numeric) AS total_pending,
  MAX(rs.date) AS last_session_date,
  p.created_at
FROM patients p
LEFT JOIN rehab_sessions rs ON p.id = rs.patient_id
LEFT JOIN invoices inv ON p.id = inv.patient_id
GROUP BY p.id, p."name", p.status, p.created_at;

-- عرض الجلسات المتأخرة
DROP VIEW IF EXISTS pending_sessions CASCADE;
CREATE VIEW pending_sessions AS
SELECT 
  p.id,
  p."name" AS patient_name,
  p.phone,
  rs.date,
  rs.exercise,
  rs.pain_level,
  rs.intensity
FROM patients p
JOIN rehab_sessions rs ON p.id = rs.patient_id
WHERE rs.attended = false 
AND rs.date < CURRENT_DATE
AND p.status = 'active';

-- عرض الديون المعلقة
DROP VIEW IF EXISTS pending_payments CASCADE;
CREATE VIEW pending_payments AS
SELECT 
  p.id,
  p."name" AS patient_name,
  p.phone,
  inv.date,
  inv.amount,
  inv.description,
  inv."type"
FROM patients p
JOIN invoices inv ON p.id = inv.patient_id
WHERE inv.paid = false
AND p.status = 'active';

-- ─────────────────────────────────────────────────────────────────────
-- إضافة بيانات تجريبية (اختياري)
-- تم التعليق لتجنب أي تكرار عند تشغيل السكريبت مرات متعددة
-- ─────────────────────────────────────────────────────────────────────
-- INSERT INTO patients (name, age, weight, height, sport, position, phone, injury_type, status, category)
-- VALUES 
--   ('أحمد محمد', 25, 75, 180, 'كرة القدم', 'مهاجم', '01012345678', 'تمزق الرباط الصليبي', 'active', 'rehab'),
--   ('محمد علي', 22, 70, 175, 'كرة السلة', 'لاعب', '01023456789', 'التواء الكاحل', 'active', 'rehab');
