/**
 * ============================================================================
 * Advanced Backend RPC Functions for RehabPro
 * ============================================================================
 * This file contains all the advanced Supabase RPC function implementations
 * for complex business logic, reporting, analytics, and data processing
 * ============================================================================
 */

import { supabase } from './supabase';
import { Database } from './database-types';

// ============================================================================
// 1. PATIENT ANALYTICS & REPORTING FUNCTIONS
// ============================================================================

/**
 * Get comprehensive patient progress report with metrics and comparisons
 */
export async function getPatientProgressReport(patientId: string) {
  try {
    const { data, error } = await supabase.rpc('get_patient_progress_report', {
      p_patient_id: patientId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting patient progress report:', error);
    throw error;
  }
}

/**
 * Get patient compliance score and attendance statistics
 */
export async function getPatientComplianceMetrics(patientId: string) {
  try {
    const { data, error } = await supabase.rpc('get_patient_compliance', {
      p_patient_id: patientId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting patient compliance metrics:', error);
    throw error;
  }
}

/**
 * Get clinical outcomes analysis with improvement percentage
 */
export async function getClinicalOutcomesAnalysis(patientId: string) {
  try {
    const { data, error } = await supabase.rpc('get_clinical_outcomes', {
      p_patient_id: patientId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting clinical outcomes:', error);
    throw error;
  }
}

/**
 * Get financial summary for patient (invoices, payments, balance)
 */
export async function getPatientFinancialSummary(patientId: string) {
  try {
    const { data, error } = await supabase.rpc('get_patient_financial_summary', {
      p_patient_id: patientId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting patient financial summary:', error);
    throw error;
  }
}

// ============================================================================
// 2. CLINIC ANALYTICS & BUSINESS INTELLIGENCE
// ============================================================================

/**
 * Get clinic dashboard metrics (total patients, revenue, sessions)
 */
export async function getClinicDashboardMetrics(startDate: string, endDate: string) {
  try {
    const { data, error } = await supabase.rpc('get_clinic_dashboard_metrics', {
      p_start_date: startDate,
      p_end_date: endDate,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting clinic dashboard metrics:', error);
    throw error;
  }
}

/**
 * Get financial dashboard (revenue, pending payments, collections)
 */
export async function getFinancialDashboard(month?: string) {
  try {
    const { data, error } = await supabase.rpc('get_financial_dashboard', {
      p_month: month || new Date().toISOString().slice(0, 7),
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting financial dashboard:', error);
    throw error;
  }
}

/**
 * Get therapist performance metrics and statistics
 */
export async function getTherapistPerformanceMetrics(therapistId?: string) {
  try {
    const { data, error } = await supabase.rpc('get_therapist_performance', {
      p_therapist_id: therapistId || null,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting therapist performance:', error);
    throw error;
  }
}

/**
 * Get injury type statistics and recovery trends
 */
export async function getInjuryStatistics(startDate: string, endDate: string) {
  try {
    const { data, error } = await supabase.rpc('get_injury_statistics', {
      p_start_date: startDate,
      p_end_date: endDate,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting injury statistics:', error);
    throw error;
  }
}

// ============================================================================
// 3. TREATMENT PLANNING & AUTOMATION
// ============================================================================

/**
 * Create automated treatment plan based on injury and phase
 */
export async function createAutomatedTreatmentPlan(
  patientId: string,
  injuryType: string,
  startPhase: number
) {
  try {
    const { data, error } = await supabase.rpc(
      'create_automated_treatment_plan',
      {
        p_patient_id: patientId,
        p_injury_type: injuryType,
        p_start_phase: startPhase,
      }
    );

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating automated treatment plan:', error);
    throw error;
  }
}

/**
 * Recommend next phase based on patient progress and metrics
 */
export async function recommendNextPhase(patientId: string) {
  try {
    const { data, error } = await supabase.rpc('recommend_next_phase', {
      p_patient_id: patientId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error recommending next phase:', error);
    throw error;
  }
}

/**
 * Generate exercise prescription based on current phase and limb
 */
export async function generateExercisePrescription(
  patientId: string,
  phaseId: number
) {
  try {
    const { data, error } = await supabase.rpc('generate_exercise_prescription', {
      p_patient_id: patientId,
      p_phase_id: phaseId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error generating exercise prescription:', error);
    throw error;
  }
}

// ============================================================================
// 4. INVOICE & PAYMENT AUTOMATION
// ============================================================================

/**
 * Generate invoice for patient based on sessions and services
 */
export async function generateInvoice(
  patientId: string,
  sessionCount: number,
  description: string
) {
  try {
    const { data, error } = await supabase.rpc('generate_invoice', {
      p_patient_id: patientId,
      p_session_count: sessionCount,
      p_description: description,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error generating invoice:', error);
    throw error;
  }
}

/**
 * Process payment and update invoice status
 */
export async function processPayment(
  invoiceId: string,
  amount: number,
  paymentMethod: string,
  transactionRef: string
) {
  try {
    const { data, error } = await supabase.rpc('process_payment', {
      p_invoice_id: invoiceId,
      p_amount: amount,
      p_payment_method: paymentMethod,
      p_transaction_ref: transactionRef,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error processing payment:', error);
    throw error;
  }
}

/**
 * Get list of overdue invoices and send notifications
 */
export async function getOverdueInvoices() {
  try {
    const { data, error } = await supabase.rpc('get_overdue_invoices');

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting overdue invoices:', error);
    throw error;
  }
}

// ============================================================================
// 5. SESSION & ATTENDANCE MANAGEMENT
// ============================================================================

/**
 * Create session with automatic billing
 */
export async function createSessionWithBilling(
  patientId: string,
  sessionData: {
    date: string;
    time: string;
    duration: number;
    therapistName: string;
    exerciseName: string;
    notes: string;
  }
) {
  try {
    const { data, error } = await supabase.rpc('create_session_with_billing', {
      p_patient_id: patientId,
      p_session_data: JSON.stringify(sessionData),
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating session with billing:', error);
    throw error;
  }
}

/**
 * Auto-generate next session appointments based on frequency
 */
export async function autoGenerateNextSessions(patientId: string, weeks: number) {
  try {
    const { data, error } = await supabase.rpc('auto_generate_next_sessions', {
      p_patient_id: patientId,
      p_weeks: weeks,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error auto-generating sessions:', error);
    throw error;
  }
}

/**
 * Mark attendance and calculate session metrics
 */
export async function markAttendance(
  sessionId: string,
  status: 'present' | 'absent' | 'late' | 'cancelled'
) {
  try {
    const { data, error } = await supabase.rpc('mark_attendance', {
      p_session_id: sessionId,
      p_status: status,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error marking attendance:', error);
    throw error;
  }
}

// ============================================================================
// 6. PATIENT SEARCH & FILTERING (WITH FULL-TEXT SEARCH)
// ============================================================================

/**
 * Advanced patient search with full-text search and filters
 */
export async function advancedPatientSearch(
  searchTerm: string,
  filters?: {
    status?: string;
    sport?: string;
    injuryType?: string;
    phase?: number;
    minAge?: number;
    maxAge?: number;
  }
) {
  try {
    const { data, error } = await supabase.rpc('advanced_patient_search', {
      p_search_term: searchTerm,
      p_filters: JSON.stringify(filters || {}),
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error in advanced patient search:', error);
    throw error;
  }
}

/**
 * Get patients due for review or check-up
 */
export async function getPatientsForReview() {
  try {
    const { data, error } = await supabase.rpc('get_patients_for_review');

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting patients for review:', error);
    throw error;
  }
}

// ============================================================================
// 7. CLINICAL METRICS & PROGRESS TRACKING
// ============================================================================

/**
 * Record clinical metric with automatic progress calculation
 */
export async function recordClinicalMetric(
  patientId: string,
  metricData: {
    category: string;
    metricName: string;
    unit: string;
    affectedValue: number;
    unaffectedValue: number;
    notes: string;
  }
) {
  try {
    const { data, error } = await supabase.rpc('record_clinical_metric', {
      p_patient_id: patientId,
      p_metric_data: JSON.stringify(metricData),
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error recording clinical metric:', error);
    throw error;
  }
}

/**
 * Get metric trends over time (ROM, Strength, etc.)
 */
export async function getMetricTrends(
  patientId: string,
  metricCategory: string,
  days: number = 90
) {
  try {
    const { data, error } = await supabase.rpc('get_metric_trends', {
      p_patient_id: patientId,
      p_metric_category: metricCategory,
      p_days: days,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting metric trends:', error);
    throw error;
  }
}

/**
 * Calculate recovery percentage and estimated discharge date
 */
export async function calculateRecoveryProgress(patientId: string) {
  try {
    const { data, error } = await supabase.rpc('calculate_recovery_progress', {
      p_patient_id: patientId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error calculating recovery progress:', error);
    throw error;
  }
}

// ============================================================================
// 8. BULK OPERATIONS
// ============================================================================

/**
 * Bulk update patient statuses
 */
export async function bulkUpdatePatientStatus(
  patientIds: string[],
  newStatus: string
) {
  try {
    const { data, error } = await supabase.rpc('bulk_update_patient_status', {
      p_patient_ids: patientIds,
      p_new_status: newStatus,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error in bulk update:', error);
    throw error;
  }
}

/**
 * Archive inactive patients
 */
export async function archiveInactivePatients(daysInactive: number = 90) {
  try {
    const { data, error } = await supabase.rpc('archive_inactive_patients', {
      p_days_inactive: daysInactive,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error archiving inactive patients:', error);
    throw error;
  }
}

/**
 * Generate monthly reports for all patients
 */
export async function generateMonthlyReports(month: string) {
  try {
    const { data, error } = await supabase.rpc('generate_monthly_reports', {
      p_month: month,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error generating monthly reports:', error);
    throw error;
  }
}

// ============================================================================
// 9. DATA INTEGRITY & VALIDATION
// ============================================================================

/**
 * Validate patient data integrity
 */
export async function validatePatientData(patientId: string) {
  try {
    const { data, error } = await supabase.rpc('validate_patient_data', {
      p_patient_id: patientId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error validating patient data:', error);
    throw error;
  }
}

/**
 * Check for data conflicts and inconsistencies
 */
export async function checkDataConsistency() {
  try {
    const { data, error } = await supabase.rpc('check_data_consistency');

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error checking data consistency:', error);
    throw error;
  }
}

// ============================================================================
// 10. EXPORT & REPORTING
// ============================================================================

/**
 * Export patient data to PDF report
 */
export async function exportPatientToPDF(patientId: string) {
  try {
    const { data, error } = await supabase.rpc('export_patient_to_pdf', {
      p_patient_id: patientId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error exporting patient to PDF:', error);
    throw error;
  }
}

/**
 * Generate clinic monthly report
 */
export async function generateClinicReport(year: number, month: number) {
  try {
    const { data, error } = await supabase.rpc('generate_clinic_report', {
      p_year: year,
      p_month: month,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error generating clinic report:', error);
    throw error;
  }
}