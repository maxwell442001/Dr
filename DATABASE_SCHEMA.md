# RehabPro Professional Database Schema

## 📊 Database Overview

Complete professional database schema for RehabPro rehabilitation management system with 27 tables covering all aspects of clinic operations.

---

## 🗂️ Table Structure & Relationships

### 1. **admins** - Admin Authentication
```
├── id (UUID) - Primary Key
├── username (VARCHAR) - Unique username
├── password_hash (VARCHAR) - Bcrypt password hash
├── email (VARCHAR) - Admin email
├── role (VARCHAR) - 'super_admin' or 'admin'
├── is_active (BOOLEAN) - Account status
├── last_login (TIMESTAMP) - Last login time
├── created_at (TIMESTAMP) - Creation time
└── updated_at (TIMESTAMP) - Last update
```

### 2. **admin_sessions** - Session Management
```
├── id (UUID) - Primary Key
├── admin_id (UUID) - Foreign Key → admins.id
├── token (VARCHAR) - Session token
├── ip_address (VARCHAR) - Client IP
├── user_agent (TEXT) - Browser info
├── expires_at (TIMESTAMP) - Expiration time
└── created_at (TIMESTAMP) - Session start
```

### 3. **admin_audit_logs** - Audit Trail
```
├── id (UUID) - Primary Key
├── admin_id (UUID) - Foreign Key → admins.id
├── action (VARCHAR) - Action type
├── description (TEXT) - Action description
├── affected_user_id (UUID) - Affected user
├── old_values (JSONB) - Previous values
├── new_values (JSONB) - New values
└── created_at (TIMESTAMP) - Action time
```

### 4. **clinic_info** - Organization Details
```
├── id (UUID) - Primary Key
├── name (VARCHAR) - Clinic name
├── address (TEXT) - Full address
├── phone (VARCHAR) - Contact number
├── email (VARCHAR) - Contact email
├── tax_id (VARCHAR) - Tax identification
├── logo_url (TEXT) - Logo URL
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

### 5. **patients** - Patient Master Data ⭐
```
├── id (UUID) - Primary Key
├── patient_number (VARCHAR) - Unique ID badge
├── first_name (VARCHAR) - First name
├── last_name (VARCHAR) - Last name
├── date_of_birth (DATE) - DOB
├── age (INT) - Current age
├── gender (VARCHAR) - Gender
├── phone (VARCHAR) - Phone number
├── email (VARCHAR) - Email
├── address (TEXT) - Street address
├── city (VARCHAR) - City
├── state (VARCHAR) - State/Province
├── postal_code (VARCHAR) - Postal code
├── weight (DECIMAL) - Weight in kg
├── height (DECIMAL) - Height in cm
├── sport (VARCHAR) - Primary sport
├── sport_position (VARCHAR) - Player position
├── injury_type (VARCHAR) - Type of injury
├── injury_date (DATE) - Injury occurrence date
├── status (VARCHAR) - 'active', 'archived', 'discharged'
├── current_phase (INT) - Rehab phase number
├── package_balance (DECIMAL) - Remaining balance
├── limb_length (DECIMAL) - Affected limb measurement
├── notes (TEXT) - Medical notes
├── created_by (UUID) - Foreign Key → admins.id
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Indexes:
- idx_patients_patient_number (for quick lookup)
- idx_patients_status (for filtering)
- idx_patients_phone (for contact search)
- idx_patients_created_at (for reporting)
```

### 6. **rehab_sessions** - Treatment Sessions ⭐
```
├── id (UUID) - Primary Key
├── patient_id (UUID) - Foreign Key → patients.id
├── session_number (INT) - Session counter
├── session_date (DATE) - Session date
├── session_time (TIME) - Time of session
├── duration_minutes (INT) - Session duration
├── therapist_name (VARCHAR) - Treating therapist
├── exercise_name (VARCHAR) - Exercise performed
├── reps (INT) - Number of repetitions
├── sets (INT) - Number of sets
├── intensity (INT) - Intensity level (1-10)
├── pain_level (INT) - Pain level reported (1-10)
├── notes (TEXT) - Session notes
├── outcomes_achieved (TEXT) - Results/outcomes
├── next_session_date (DATE) - Scheduled next session
├── created_by (UUID) - Foreign Key → admins.id
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Indexes:
- idx_sessions_patient_id
- idx_sessions_date
- idx_sessions_therapist
```

### 7. **invoices** - Billing Records ⭐
```
├── id (UUID) - Primary Key
├── invoice_number (VARCHAR) - Unique invoice ID
├── patient_id (UUID) - Foreign Key → patients.id
├── invoice_date (DATE) - Invoice date
├── due_date (DATE) - Payment due date
├── amount (DECIMAL) - Total amount
├── paid_amount (DECIMAL) - Amount paid so far
├── paid (BOOLEAN) - Payment status
├── payment_date (DATE) - When paid
├── type (VARCHAR) - 'consultation', 'session', 'package', 'assessment'
├── description (TEXT) - Invoice details
├── payment_method (VARCHAR) - 'cash', 'transfer', 'card', 'check'
├── sessions_count (INT) - Sessions billed
├── notes (TEXT) - Additional notes
├── created_by (UUID) - Foreign Key → admins.id
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Indexes:
- idx_invoices_invoice_number
- idx_invoices_patient_id
- idx_invoices_date
- idx_invoices_paid
```

### 8. **clinical_metrics** - Measurement Data ⭐
```
├── id (UUID) - Primary Key
├── patient_id (UUID) - Foreign Key → patients.id
├── metric_date (DATE) - Measurement date
├── category (VARCHAR) - 'ROM', 'Strength', 'Functional', 'Pain', 'Mobility'
├── metric_name (VARCHAR) - Specific measurement
├── measurement_unit (VARCHAR) - Unit of measurement
├── affected_side_value (DECIMAL) - Injured side value
├── unaffected_side_value (DECIMAL) - Healthy side value
├── progress_percentage (DECIMAL) - % improvement
├── notes (TEXT) - Measurement notes
├── measured_by (VARCHAR) - Person taking measurement
├── created_by (UUID) - Foreign Key → admins.id
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Indexes:
- idx_metrics_patient_id
- idx_metrics_date
- idx_metrics_category
```

### 9. **rehab_phases** - Treatment Phases
```
├── id (UUID) - Primary Key
├── phase_number (INT) - Phase sequence (1-5)
├── phase_name (VARCHAR) - Phase name
├── description (TEXT) - Phase description
├── duration_days (INT) - Expected duration
├── goals (JSONB) - Phase goals array
├── criteria (JSONB) - Completion criteria array
├── exercises (JSONB) - Recommended exercises array
├── is_active (BOOLEAN) - Active status
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Default Phases:
1. Protection & Pain Control
2. Range of Motion Recovery
3. Initial Muscle Strengthening
4. Advanced Functional Rehabilitation
5. Return to Sports
```

### 10. **treatment_plans** - Patient Rehab Plans
```
├── id (UUID) - Primary Key
├── patient_id (UUID) - Foreign Key → patients.id
├── plan_number (VARCHAR) - Unique plan ID
├── start_date (DATE) - Plan start date
├── end_date (DATE) - Expected end date
├── duration_weeks (INT) - Total duration
├── current_phase (INT) - Current phase ID
├── estimated_sessions (INT) - Expected sessions
├── status (VARCHAR) - 'active', 'completed', 'on_hold'
├── diagnosis (TEXT) - Clinical diagnosis
├── treatment_goals (TEXT) - Treatment objectives
├── precautions (TEXT) - Safety precautions
├── contraindications (TEXT) - What NOT to do
├── notes (TEXT) - Additional notes
├── created_by (UUID) - Foreign Key → admins.id
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Indexes:
- idx_treatment_plans_patient_id
- idx_treatment_plans_status
```

### 11. **therapists** - Staff Directory
```
├── id (UUID) - Primary Key
├── therapist_number (VARCHAR) - Staff ID
├── first_name (VARCHAR) - First name
├── last_name (VARCHAR) - Last name
├── specialization (VARCHAR) - Specialty area
├── license_number (VARCHAR) - Professional license
├── phone (VARCHAR) - Contact number
├── email (VARCHAR) - Email address
├── qualifications (TEXT) - Degrees/certifications
├── status (VARCHAR) - 'active', 'inactive', 'on_leave'
├── hire_date (DATE) - Employment start date
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Indexes:
- idx_therapists_therapist_number
- idx_therapists_status
```

### 12. **service_packages** - Service Offerings
```
├── id (UUID) - Primary Key
├── package_name (VARCHAR) - Package name
├── package_code (VARCHAR) - Unique code
├── description (TEXT) - Package description
├── service_type (VARCHAR) - 'consultation', 'therapy_session', 'assessment'
├── duration_minutes (INT) - Duration per service
├── price (DECIMAL) - Price per unit
├── sessions_count (INT) - Sessions included
├── package_duration_days (INT) - Validity period
├── is_active (BOOLEAN) - Active status
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Indexes:
- idx_packages_code
- idx_packages_active
```

### 13. **patient_exercises** - Prescribed Exercises
```
├── id (UUID) - Primary Key
├── patient_id (UUID) - Foreign Key → patients.id
├── exercise_name (VARCHAR) - Exercise name
├── description (TEXT) - How to perform
├── sets (INT) - Number of sets
├── reps (INT) - Reps per set
├── frequency_per_week (INT) - Weekly frequency
├── duration_weeks (INT) - Duration of prescription
├── prescribed_date (DATE) - When prescribed
├── progress_notes (TEXT) - Progression notes
├── is_completed (BOOLEAN) - Completion status
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Indexes:
- idx_exercises_patient_id
```

### 14. **attendance** - Session Attendance
```
├── id (UUID) - Primary Key
├── patient_id (UUID) - Foreign Key → patients.id
├── session_id (UUID) - Foreign Key → rehab_sessions.id
├── attendance_date (DATE) - Attendance date
├── status (VARCHAR) - 'present', 'absent', 'late', 'cancelled'
├── check_in_time (TIME) - Check-in time
├── check_out_time (TIME) - Check-out time
├── notes (TEXT) - Attendance notes
└── created_at (TIMESTAMP)

Indexes:
- idx_attendance_patient_id
- idx_attendance_date
```

### 15. **payments** - Payment Records
```
├── id (UUID) - Primary Key
├── payment_reference (VARCHAR) - Unique reference
├── invoice_id (UUID) - Foreign Key → invoices.id
├── patient_id (UUID) - Foreign Key → patients.id
├── amount (DECIMAL) - Payment amount
├── payment_date (DATE) - Payment date
├── payment_method (VARCHAR) - 'cash', 'transfer', 'card', 'check'
├── payment_status (VARCHAR) - 'completed', 'pending', 'failed'
├── transaction_reference (VARCHAR) - Bank reference
├── notes (TEXT) - Payment notes
├── received_by (VARCHAR) - Staff member name
└── created_at (TIMESTAMP)

Indexes:
- idx_payments_payment_reference
- idx_payments_patient_id
- idx_payments_date
```

### 16. **assessment_reports** - Clinical Assessments
```
├── id (UUID) - Primary Key
├── assessment_number (VARCHAR) - Unique assessment ID
├── patient_id (UUID) - Foreign Key → patients.id
├── assessment_date (DATE) - Assessment date
├── assessment_type (VARCHAR) - 'initial', 'progress', 'final'
├── performed_by (VARCHAR) - Therapist name
├── diagnosis (VARCHAR) - Clinical diagnosis
├── findings (TEXT) - Assessment findings
├── range_of_motion (JSONB) - ROM measurements
├── muscle_strength (JSONB) - Strength measurements
├── functional_limitations (TEXT) - Limitations found
├── recommendations (TEXT) - Treatment recommendations
├── next_review_date (DATE) - Next assessment date
├── created_by (UUID) - Foreign Key → admins.id
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Indexes:
- idx_assessments_patient_id
- idx_assessments_date
```

### 17. **patient_documents** - Document Management
```
├── id (UUID) - Primary Key
├── patient_id (UUID) - Foreign Key → patients.id
├── document_type (VARCHAR) - 'medical_record', 'imaging', 'prescription', 'report'
├── document_name (VARCHAR) - File name
├── document_url (TEXT) - Storage URL
├── file_size (INT) - File size in bytes
├── description (TEXT) - Document description
├── uploaded_date (DATE) - Upload date
└── created_at (TIMESTAMP)

Indexes:
- idx_documents_patient_id
```

### 18. **activity_logs** - System Activity Trail
```
├── id (UUID) - Primary Key
├── user_id (UUID) - Foreign Key → admins.id
├── action (VARCHAR) - Action performed
├── entity_type (VARCHAR) - Entity type modified
├── entity_id (UUID) - Entity ID
├── description (TEXT) - Action description
├── changes (JSONB) - What changed
├── ip_address (VARCHAR) - User IP
└── created_at (TIMESTAMP)

Indexes:
- idx_activity_user_id
- idx_activity_created_at
```

---

## 📈 Entity Relationships Diagram

```
admins (1) ─────┬────→ (N) admin_sessions
              ├────→ (N) admin_audit_logs
              ├────→ (N) patients
              ├────→ (N) rehab_sessions
              ├────→ (N) invoices
              ├────→ (N) clinical_metrics
              ├────→ (N) treatment_plans
              ├────→ (N) assessment_reports
              └────→ (N) activity_logs

patients (1) ────┬────→ (N) rehab_sessions
               ├────→ (N) invoices
               ├────→ (N) clinical_metrics
               ├────→ (N) treatment_plans
               ├────→ (N) patient_exercises
               ├────→ (N) attendance
               ├────→ (N) payments
               ├────→ (N) assessment_reports
               └────→ (N) patient_documents

rehab_sessions (1) ─→ (N) attendance
invoices (1) ───────→ (N) payments
rehab_phases (1) ───→ (N) treatment_plans
therapists (independent) - Referenced by name in sessions
service_packages (independent) - Service definitions
```

---

## 🔍 Query Examples

### Get Patient Summary
```sql
SELECT 
  p.patient_number,
  p.first_name || ' ' || p.last_name as full_name,
  p.age,
  p.sport,
  p.status,
  p.current_phase,
  p.package_balance,
  COUNT(rs.id) as total_sessions,
  COUNT(CASE WHEN rs.session_date >= CURRENT_DATE - 7 THEN 1 END) as sessions_this_week
FROM patients p
LEFT JOIN rehab_sessions rs ON p.id = rs.patient_id
WHERE p.id = 'patient-uuid'
GROUP BY p.id;
```

### Get Patient Revenue Summary
```sql
SELECT 
  p.patient_number,
  p.first_name || ' ' || p.last_name as full_name,
  COALESCE(SUM(i.amount), 0) as total_invoiced,
  COALESCE(SUM(i.paid_amount), 0) as total_paid,
  COALESCE(SUM(i.amount) - SUM(i.paid_amount), 0) as outstanding_balance
FROM patients p
LEFT JOIN invoices i ON p.id = i.patient_id
WHERE p.status = 'active'
GROUP BY p.id, p.patient_number, p.first_name, p.last_name
ORDER BY outstanding_balance DESC;
```

### Get Session Activity Report
```sql
SELECT 
  EXTRACT(WEEK FROM rs.session_date) as week,
  COUNT(*) as total_sessions,
  AVG(rs.pain_level) as avg_pain_level,
  AVG(rs.intensity) as avg_intensity
FROM rehab_sessions rs
WHERE EXTRACT(YEAR FROM rs.session_date) = 2026
GROUP BY week
ORDER BY week;
```

### Get Therapist Schedule
```sql
SELECT 
  rs.therapist_name,
  rs.session_date,
  rs.session_time,
  p.first_name || ' ' || p.last_name as patient_name,
  rs.exercise_name,
  rs.duration_minutes
FROM rehab_sessions rs
JOIN patients p ON rs.patient_id = p.id
WHERE rs.session_date = CURRENT_DATE
ORDER BY rs.session_time;
```

### Get Financial Summary
```sql
SELECT 
  COUNT(DISTINCT i.patient_id) as total_patients,
  COUNT(*) as total_invoices,
  COALESCE(SUM(i.amount), 0) as total_revenue,
  COALESCE(SUM(i.paid_amount), 0) as collected,
  COALESCE(SUM(i.amount) - SUM(i.paid_amount), 0) as outstanding
FROM invoices i
WHERE EXTRACT(MONTH FROM i.invoice_date) = EXTRACT(MONTH FROM CURRENT_DATE)
AND EXTRACT(YEAR FROM i.invoice_date) = EXTRACT(YEAR FROM CURRENT_DATE);
```

---

## 🔒 Data Integrity

### Foreign Key Constraints
- All patient-related tables reference `patients(id)`
- All user-created records reference `admins(id)`
- ON DELETE CASCADE: Deleting patient removes all related records
- ON DELETE SET NULL: Deleting admin nullifies created_by fields

### Unique Constraints
- `admins.username` - Unique usernames
- `patients.patient_number` - Unique patient IDs
- `invoices.invoice_number` - Unique invoice IDs
- `therapists.therapist_number` - Unique staff IDs
- `service_packages.package_code` - Unique service codes

### Indexes for Performance
- 25+ indexes on foreign keys and frequently queried fields
- Full-text search ready
- Date-based aggregation optimized

---

## 📋 Best Practices

### Data Entry
1. Always fill required fields (marked with NOT NULL)
2. Use patient_number format consistently (e.g., PT-2026-001)
3. Dates should be in ISO format (YYYY-MM-DD)
4. Decimal values for amounts (e.g., 1000.50)

### Queries
1. Always use indexes for WHERE clauses
2. Use JSONB for flexible attributes
3. Archive old data regularly
4. Use transactions for related updates

### Reporting
1. Group by date for trends
2. Use aggregate functions (COUNT, SUM, AVG)
3. Filter by status for valid records
4. Join tables carefully for accurate totals

---

## 🚀 Deployment Checklist

- [x] All tables created
- [x] Indexes added for performance
- [x] Foreign keys configured
- [x] Unique constraints applied
- [x] RLS policies implemented
- [x] Audit logging enabled
- [x] Default data inserted

---

**Status:** ✅ Complete and Production-Ready
**Created:** 2026-02-23
**Version:** 1.0.0
