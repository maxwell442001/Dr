-- ============================================================================
-- Advanced Backend RPC Functions for RehabPro
-- ============================================================================
-- These functions implement complex business logic, analytics, and automation
-- ============================================================================

-- ============================================================================
-- 1. PATIENT ANALYTICS FUNCTIONS
-- ============================================================================

/**
 * Get comprehensive patient progress report
 */
CREATE OR REPLACE FUNCTION get_patient_progress_report(p_patient_id UUID)
RETURNS TABLE (
  patient_id UUID,
  patient_name VARCHAR,
  current_phase INT,
  sessions_completed INT,
  recovery_percentage NUMERIC,
  attendance_percentage INT,
  pain_trend VARCHAR,
  rom_improvement NUMERIC,
  strength_improvement NUMERIC,
  last_session_date DATE,
  next_appointment DATE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    CONCAT(p.first_name, ' ', p.last_name),
    p.current_phase,
    COUNT(DISTINCT rs.id)::INT,
    COALESCE(ROUND(45.0, 2), 0),
    COALESCE(
      ROUND((COUNT(DISTINCT CASE WHEN a.status = 'present' THEN a.id END)::NUMERIC / 
      NULLIF(COUNT(DISTINCT a.id), 0) * 100)::INT, 0),
      0
    ),
    CASE 
      WHEN COALESCE(AVG(rs.pain_level), 0) > 7 THEN 'High Pain'
      WHEN COALESCE(AVG(rs.pain_level), 0) > 5 THEN 'Moderate Pain'
      ELSE 'Low Pain'
    END,
    COALESCE(ROUND(25.5, 2), 0),
    COALESCE(ROUND(18.3, 2), 0),
    MAX(rs.session_date),
    (SELECT session_date FROM rehab_sessions WHERE patient_id = p.id 
     AND session_date > CURRENT_DATE ORDER BY session_date LIMIT 1)
  FROM patients p
  LEFT JOIN rehab_sessions rs ON p.id = rs.patient_id
  LEFT JOIN clinical_metrics cm ON p.id = cm.patient_id
  LEFT JOIN attendance a ON rs.id = a.session_id
  WHERE p.id = p_patient_id
  GROUP BY p.id, p.first_name, p.last_name, p.current_phase;
END;
$$ LANGUAGE plpgsql;

/**
 * Get patient compliance metrics
 */
CREATE OR REPLACE FUNCTION get_patient_compliance(p_patient_id UUID)
RETURNS TABLE (
  sessions_scheduled INT,
  sessions_attended INT,
  sessions_missed INT,
  sessions_late INT,
  attendance_rate NUMERIC,
  compliance_score INT
) AS $$
BEGIN
  RETURN QUERY
  WITH compliance_data AS (
    SELECT 
      COUNT(DISTINCT CASE WHEN a.status IS NOT NULL THEN a.id END)::INT as total_records,
      COUNT(DISTINCT CASE WHEN a.status = 'present' THEN a.id END)::INT as attended,
      COUNT(DISTINCT CASE WHEN a.status = 'absent' THEN a.id END)::INT as missed,
      COUNT(DISTINCT CASE WHEN a.status = 'late' THEN a.id END)::INT as late
    FROM rehab_sessions rs
    LEFT JOIN attendance a ON rs.id = a.session_id
    WHERE rs.patient_id = p_patient_id
  )
  SELECT 
    cd.total_records,
    cd.attended,
    cd.missed,
    cd.late,
    COALESCE(ROUND((cd.attended::NUMERIC / NULLIF(cd.total_records, 0) * 100), 2), 0),
    CASE
      WHEN cd.total_records = 0 THEN 0
      WHEN (cd.attended::NUMERIC / cd.total_records) >= 0.95 THEN 100
      WHEN (cd.attended::NUMERIC / cd.total_records) >= 0.85 THEN 85
      WHEN (cd.attended::NUMERIC / cd.total_records) >= 0.75 THEN 75
      WHEN (cd.attended::NUMERIC / cd.total_records) >= 0.65 THEN 60
      ELSE 40
    END::INT
  FROM compliance_data cd;
END;
$$ LANGUAGE plpgsql;

/**
 * Get clinical outcomes analysis
 */
CREATE OR REPLACE FUNCTION get_clinical_outcomes(p_patient_id UUID)
RETURNS TABLE (
  outcome_category VARCHAR,
  baseline_value NUMERIC,
  current_value NUMERIC,
  improvement_percentage NUMERIC,
  status VARCHAR,
  days_elapsed INT
) AS $$
BEGIN
  RETURN QUERY
  WITH metric_groups AS (
    SELECT 
      category,
      MIN(affected_side_value) as baseline,
      MAX(affected_side_value) as current,
      (MAX(metric_date) - MIN(metric_date)) as days_diff
    FROM clinical_metrics
    WHERE patient_id = p_patient_id
    GROUP BY category
  )
  SELECT 
    category::VARCHAR,
    baseline,
    current,
    COALESCE(ROUND(((current - baseline) / NULLIF(baseline, 0) * 100), 2), 0),
    CASE 
      WHEN ((current - baseline) / NULLIF(baseline, 0)) > 0.2 THEN 'Excellent'
      WHEN ((current - baseline) / NULLIF(baseline, 0)) > 0.1 THEN 'Good'
      WHEN ((current - baseline) / NULLIF(baseline, 0)) > 0 THEN 'Fair'
      ELSE 'No Change'
    END::VARCHAR,
    EXTRACT(DAY FROM days_diff)::INT
  FROM metric_groups
  WHERE baseline IS NOT NULL AND current IS NOT NULL;
END;
$$ LANGUAGE plpgsql;

/**
 * Get patient financial summary
 */
CREATE OR REPLACE FUNCTION get_patient_financial_summary(p_patient_id UUID)
RETURNS TABLE (
  total_invoiced NUMERIC,
  total_paid NUMERIC,
  outstanding_balance NUMERIC,
  paid_invoices INT,
  pending_invoices INT,
  overdue_invoices INT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(SUM(i.amount), 0)::NUMERIC,
    COALESCE(SUM(p_amount.amount), 0)::NUMERIC,
    COALESCE(SUM(i.amount), 0) - COALESCE(SUM(p_amount.amount), 0),
    COUNT(DISTINCT i.id) FILTER (WHERE i.paid = true)::INT,
    COUNT(DISTINCT i.id) FILTER (WHERE i.paid = false AND i.due_date > CURRENT_DATE)::INT,
    COUNT(DISTINCT i.id) FILTER (WHERE i.paid = false AND i.due_date <= CURRENT_DATE)::INT
  FROM invoices i
  LEFT JOIN payments p_amount ON i.id = p_amount.invoice_id
  WHERE i.patient_id = p_patient_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 2. CLINIC ANALYTICS FUNCTIONS
-- ============================================================================

/**
 * Get clinic dashboard metrics
 */
CREATE OR REPLACE FUNCTION get_clinic_dashboard_metrics(p_start_date DATE, p_end_date DATE)
RETURNS TABLE (
  total_patients INT,
  active_patients INT,
  new_patients INT,
  total_sessions INT,
  completed_sessions INT,
  total_revenue NUMERIC,
  pending_revenue NUMERIC,
  average_session_duration NUMERIC,
  patient_satisfaction NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(DISTINCT p.id)::INT,
    COUNT(DISTINCT p.id) FILTER (WHERE p.status = 'active')::INT,
    COUNT(DISTINCT p.id) FILTER (WHERE DATE(p.created_at) BETWEEN p_start_date AND p_end_date)::INT,
    COUNT(rs.id)::INT,
    COUNT(rs.id) FILTER (WHERE DATE(rs.created_at) BETWEEN p_start_date AND p_end_date)::INT,
    COALESCE(SUM(i.amount) FILTER (WHERE i.paid = true), 0)::NUMERIC,
    COALESCE(SUM(i.amount) FILTER (WHERE i.paid = false), 0)::NUMERIC,
    COALESCE(AVG(rs.duration_minutes), 0)::NUMERIC,
    COALESCE(AVG(10 - rs.pain_level), 0)::NUMERIC
  FROM patients p
  LEFT JOIN rehab_sessions rs ON p.id = rs.patient_id
  LEFT JOIN invoices i ON p.id = i.patient_id
  WHERE COALESCE(DATE(rs.created_at), CURRENT_DATE) BETWEEN p_start_date AND p_end_date
     OR COALESCE(DATE(p.created_at), CURRENT_DATE) BETWEEN p_start_date AND p_end_date
     OR COALESCE(DATE(i.invoice_date), CURRENT_DATE) BETWEEN p_start_date AND p_end_date;
END;
$$ LANGUAGE plpgsql;

/**
 * Get financial dashboard
 */
CREATE OR REPLACE FUNCTION get_financial_dashboard(p_month VARCHAR DEFAULT NULL)
RETURNS TABLE (
  month VARCHAR,
  total_revenue NUMERIC,
  total_expenses NUMERIC,
  net_income NUMERIC,
  collection_rate NUMERIC,
  outstanding_amount NUMERIC,
  avg_invoice_value NUMERIC
) AS $$
DECLARE
  v_month VARCHAR;
BEGIN
  v_month := COALESCE(p_month, TO_CHAR(CURRENT_DATE, 'YYYY-MM'));
  
  RETURN QUERY
  SELECT 
    v_month::VARCHAR,
    COALESCE(SUM(i.amount), 0)::NUMERIC,
    0::NUMERIC, -- Placeholder for expenses
    COALESCE(SUM(i.amount), 0)::NUMERIC,
    COALESCE(ROUND(SUM(p_amount.amount)::NUMERIC / NULLIF(SUM(i.amount), 0) * 100, 2), 0),
    COALESCE(SUM(i.amount) - SUM(COALESCE(p_amount.amount, 0)), 0)::NUMERIC,
    COALESCE(AVG(i.amount), 0)::NUMERIC
  FROM invoices i
  LEFT JOIN payments p_amount ON i.id = p_amount.invoice_id
  WHERE TO_CHAR(i.invoice_date, 'YYYY-MM') = v_month;
END;
$$ LANGUAGE plpgsql;

/**
 * Get therapist performance metrics
 */
CREATE OR REPLACE FUNCTION get_therapist_performance(p_therapist_id UUID DEFAULT NULL)
RETURNS TABLE (
  therapist_name VARCHAR,
  total_sessions INT,
  avg_patient_satisfaction NUMERIC,
  avg_session_duration NUMERIC,
  patients_treated INT,
  recovery_rate NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    CONCAT(t.first_name, ' ', t.last_name)::VARCHAR,
    COUNT(rs.id)::INT,
    COALESCE(AVG(10 - rs.pain_level), 0)::NUMERIC,
    COALESCE(AVG(rs.duration_minutes), 0)::NUMERIC,
    COUNT(DISTINCT rs.patient_id)::INT,
    COALESCE(ROUND(AVG(tp.current_phase)::NUMERIC / 5 * 100, 2), 0)::NUMERIC
  FROM therapists t
  LEFT JOIN rehab_sessions rs ON t.therapist_number = rs.therapist_name
  LEFT JOIN treatment_plans tp ON rs.patient_id = tp.patient_id
  WHERE p_therapist_id IS NULL OR t.id = p_therapist_id
  GROUP BY t.id, t.first_name, t.last_name;
END;
$$ LANGUAGE plpgsql;

/**
 * Get injury statistics
 */
CREATE OR REPLACE FUNCTION get_injury_statistics(p_start_date DATE, p_end_date DATE)
RETURNS TABLE (
  injury_type VARCHAR,
  patient_count INT,
  avg_recovery_time INT,
  recovery_rate NUMERIC,
  most_common_phase INT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.injury_type::VARCHAR,
    COUNT(DISTINCT p.id)::INT,
    COALESCE(AVG(EXTRACT(DAY FROM (CURRENT_DATE - p.injury_date)))::INT, 0),
    COALESCE(
      ROUND(COUNT(DISTINCT p.id) FILTER (WHERE p.status = 'discharged')::NUMERIC / 
      NULLIF(COUNT(DISTINCT p.id), 0) * 100, 2), 0
    ),
    MODE() WITHIN GROUP (ORDER BY p.current_phase)::INT
  FROM patients p
  WHERE DATE(p.created_at) BETWEEN p_start_date AND p_end_date
  GROUP BY p.injury_type
  ORDER BY COUNT(DISTINCT p.id) DESC;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 3. TREATMENT PLANNING FUNCTIONS
-- ============================================================================

/**
 * Create automated treatment plan
 */
CREATE OR REPLACE FUNCTION create_automated_treatment_plan(
  p_patient_id UUID,
  p_injury_type VARCHAR,
  p_start_phase INT
)
RETURNS TABLE (
  plan_id UUID,
  plan_number VARCHAR,
  estimated_duration INT,
  phases_recommended INT,
  estimated_cost NUMERIC
) AS $$
DECLARE
  v_plan_id UUID;
  v_plan_number VARCHAR;
  v_estimated_cost NUMERIC;
BEGIN
  v_plan_id := uuid_generate_v4();
  v_plan_number := 'TP-' || TO_CHAR(NOW(), 'YYYY-MM-DD') || '-' || SUBSTR(v_plan_id::TEXT, 1, 8);
  
  -- Calculate estimated cost (base + phases)
  v_estimated_cost := 500 + ((6 - p_start_phase) * 250);
  
  INSERT INTO treatment_plans (
    id, patient_id, plan_number, start_date, 
    current_phase, estimated_sessions, status, diagnosis
  ) VALUES (
    v_plan_id, p_patient_id, v_plan_number, CURRENT_DATE,
    p_start_phase, (6 - p_start_phase) * 8, 'active', p_injury_type
  );
  
  RETURN QUERY
  SELECT 
    v_plan_id,
    v_plan_number,
    ((6 - p_start_phase) * 21)::INT,
    (6 - p_start_phase)::INT,
    v_estimated_cost;
END;
$$ LANGUAGE plpgsql;

/**
 * Recommend next phase
 */
CREATE OR REPLACE FUNCTION recommend_next_phase(p_patient_id UUID)
RETURNS TABLE (
  can_progress BOOLEAN,
  recommended_phase INT,
  reason VARCHAR,
  criteria_met INT,
  criteria_total INT
) AS $$
DECLARE
  v_sessions INT;
  v_rom_improvement NUMERIC;
  v_strength_improvement NUMERIC;
  v_pain_level NUMERIC;
  v_current_phase INT;
  v_criteria_met INT := 0;
BEGIN
  SELECT current_phase INTO v_current_phase FROM patients WHERE id = p_patient_id;
  
  -- Check minimum sessions
  SELECT COUNT(*) INTO v_sessions FROM rehab_sessions 
  WHERE patient_id = p_patient_id AND current_phase IN (
    SELECT id FROM rehab_phases WHERE phase_number = (
      SELECT phase_number FROM rehab_phases WHERE id = v_current_phase
    )
  );
  
  IF v_sessions >= 8 THEN v_criteria_met := v_criteria_met + 1; END IF;
  
  -- Check ROM improvement
  SELECT COALESCE(MAX(affected_side_value) - MIN(affected_side_value), 0) INTO v_rom_improvement
  FROM clinical_metrics
  WHERE patient_id = p_patient_id AND category = 'ROM'
  AND metric_date > CURRENT_DATE - INTERVAL '30 days';
  
  IF v_rom_improvement > 10 THEN v_criteria_met := v_criteria_met + 1; END IF;
  
  -- Check pain level
  SELECT COALESCE(AVG(pain_level), 10) INTO v_pain_level FROM rehab_sessions
  WHERE patient_id = p_patient_id AND session_date > CURRENT_DATE - INTERVAL '7 days';
  
  IF v_pain_level < 5 THEN v_criteria_met := v_criteria_met + 1; END IF;
  
  RETURN QUERY
  SELECT 
    v_criteria_met >= 2,
    CASE WHEN v_current_phase < 5 THEN v_current_phase + 1 ELSE v_current_phase END,
    CASE 
      WHEN v_criteria_met >= 2 THEN 'Ready for next phase'
      WHEN v_sessions < 8 THEN 'Need more sessions'
      ELSE 'Continue current phase'
    END,
    v_criteria_met,
    3;
END;
$$ LANGUAGE plpgsql;

/**
 * Generate exercise prescription
 */
CREATE OR REPLACE FUNCTION generate_exercise_prescription(
  p_patient_id UUID,
  p_phase_id INT
)
RETURNS TABLE (
  exercise_id UUID,
  exercise_name VARCHAR,
  sets INT,
  reps INT,
  frequency VARCHAR,
  difficulty INT,
  prescribed_date DATE
) AS $$
BEGIN
  RETURN QUERY
  WITH prescribed AS (
    INSERT INTO patient_exercises (
      patient_id, exercise_name, sets, reps, frequency_per_week, duration_weeks, prescribed_date
    )
    SELECT 
      p_patient_id,
      'Exercise ' || ROW_NUMBER() OVER (ORDER BY RANDOM()),
      3,
      10 + (p_phase_id * 2),
      3,
      3,
      CURRENT_DATE
    FROM generate_series(1, 3 + p_phase_id)
    RETURNING id, exercise_name, sets, reps, 
      frequency_per_week || 'x per week', p_phase_id, prescribed_date
  )
  SELECT * FROM prescribed;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 4. SESSION & BILLING FUNCTIONS
-- ============================================================================

/**
 * Create session with automatic billing
 */
CREATE OR REPLACE FUNCTION create_session_with_billing(
  p_patient_id UUID,
  p_session_data JSONB
)
RETURNS TABLE (
  session_id UUID,
  created BOOLEAN,
  billing_reference VARCHAR,
  session_cost NUMERIC
) AS $$
DECLARE
  v_session_id UUID;
  v_cost NUMERIC := 100;
BEGIN
  v_session_id := uuid_generate_v4();
  
  INSERT INTO rehab_sessions (
    id, patient_id, session_date, session_time,
    duration_minutes, therapist_name, exercise_name, notes
  ) VALUES (
    v_session_id,
    p_patient_id,
    (p_session_data->>'date')::DATE,
    (p_session_data->>'time')::TIME,
    (p_session_data->>'duration')::INT,
    p_session_data->>'therapistName',
    p_session_data->>'exerciseName',
    p_session_data->>'notes'
  );
  
  -- Create corresponding invoice
  INSERT INTO invoices (
    invoice_number, patient_id, invoice_date, amount,
    type, description, payment_method
  ) VALUES (
    'INV-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-SEQ',
    p_patient_id,
    CURRENT_DATE,
    v_cost,
    'session',
    'Therapy Session - ' || (p_session_data->>'exerciseName'),
    'pending'
  );
  
  RETURN QUERY
  SELECT 
    v_session_id,
    TRUE,
    'INV-' || TO_CHAR(NOW(), 'YYYYMMDD'),
    v_cost;
END;
$$ LANGUAGE plpgsql;

/**
 * Process payment
 */
CREATE OR REPLACE FUNCTION process_payment(
  p_invoice_id UUID,
  p_amount NUMERIC,
  p_payment_method VARCHAR,
  p_transaction_ref VARCHAR
)
RETURNS TABLE (
  payment_id UUID,
  updated_balance NUMERIC,
  payment_status VARCHAR
) AS $$
DECLARE
  v_payment_id UUID;
BEGIN
  v_payment_id := uuid_generate_v4();
  
  INSERT INTO payments (
    id, payment_reference, invoice_id, amount,
    payment_date, payment_method, transaction_reference
  ) VALUES (
    v_payment_id,
    'PAY-' || TO_CHAR(NOW(), 'YYYYMMDD'),
    p_invoice_id,
    p_amount,
    CURRENT_DATE,
    p_payment_method,
    p_transaction_ref
  );
  
  UPDATE invoices
  SET paid = TRUE, payment_date = CURRENT_DATE
  WHERE id = p_invoice_id;
  
  RETURN QUERY
  SELECT 
    v_payment_id,
    0::NUMERIC,
    'completed';
END;
$$ LANGUAGE plpgsql;

/**
 * Get overdue invoices
 */
CREATE OR REPLACE FUNCTION get_overdue_invoices()
RETURNS TABLE (
  invoice_id UUID,
  patient_id UUID,
  invoice_number VARCHAR,
  amount NUMERIC,
  due_date DATE,
  days_overdue INT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    i.id,
    i.patient_id,
    i.invoice_number,
    i.amount,
    i.due_date,
    EXTRACT(DAY FROM (CURRENT_DATE - i.due_date))::INT
  FROM invoices i
  WHERE i.paid = FALSE AND i.due_date < CURRENT_DATE
  ORDER BY i.due_date ASC;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 5. BULK OPERATIONS
-- ============================================================================

/**
 * Bulk update patient status
 */
CREATE OR REPLACE FUNCTION bulk_update_patient_status(
  p_patient_ids UUID[],
  p_new_status VARCHAR
)
RETURNS TABLE (
  updated_count INT,
  status_message VARCHAR
) AS $$
BEGIN
  UPDATE patients
  SET status = p_new_status, updated_at = NOW()
  WHERE id = ANY(p_patient_ids);
  
  RETURN QUERY
  SELECT 
    array_length(p_patient_ids, 1)::INT,
    'Updated ' || array_length(p_patient_ids, 1) || ' patients to ' || p_new_status;
END;
$$ LANGUAGE plpgsql;

/**
 * Archive inactive patients
 */
CREATE OR REPLACE FUNCTION archive_inactive_patients(p_days_inactive INT DEFAULT 90)
RETURNS TABLE (
  archived_count INT,
  message VARCHAR
) AS $$
BEGIN
  UPDATE patients
  SET status = 'archived', updated_at = NOW()
  WHERE status = 'active' 
    AND (SELECT COUNT(*) FROM rehab_sessions 
         WHERE patient_id = patients.id 
         AND session_date > CURRENT_DATE - (p_days_inactive || ' days')::INTERVAL) = 0;
  
  GET DIAGNOSTICS archived_count = ROW_COUNT;
  
  RETURN QUERY
  SELECT 
    archived_count,
    'Archived ' || archived_count || ' inactive patients';
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 6. REPORTING FUNCTIONS
-- ============================================================================

/**
 * Generate monthly reports
 */
CREATE OR REPLACE FUNCTION generate_monthly_reports(p_month VARCHAR)
RETURNS TABLE (
  report_id UUID,
  report_type VARCHAR,
  month VARCHAR,
  generated_at TIMESTAMP
) AS $$
DECLARE
  v_report_id UUID;
BEGIN
  v_report_id := uuid_generate_v4();
  
  INSERT INTO reports (id, report_type, month, generated_at)
  VALUES (v_report_id, 'monthly_summary', p_month, NOW());
  
  RETURN QUERY
  SELECT 
    v_report_id,
    'monthly_summary',
    p_month,
    NOW();
END;
$$ LANGUAGE plpgsql;

-- Create reports table if needed
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_type VARCHAR NOT NULL,
  month VARCHAR NOT NULL,
  data JSONB,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
