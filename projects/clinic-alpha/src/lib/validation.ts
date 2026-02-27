/**
 * ============================================================================
 * Advanced Data Validation & Business Rules Engine
 * ============================================================================
 * Comprehensive validation, error handling, and business rule enforcement
 * ============================================================================
 */

// ============================================================================
// 1. PATIENT DATA VALIDATION
// ============================================================================

export interface PatientValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export function validatePatientData(patient: {
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;
  phone?: string;
  email?: string;
  age?: number;
  height?: number;
  weight?: number;
  sport?: string;
  injury_date?: string;
}): PatientValidationError[] {
  const errors: PatientValidationError[] = [];

  // Validate names
  if (patient.first_name && patient.first_name.trim().length < 2) {
    errors.push({
      field: 'first_name',
      message: 'First name must be at least 2 characters',
      severity: 'error',
    });
  }

  if (patient.last_name && patient.last_name.trim().length < 2) {
    errors.push({
      field: 'last_name',
      message: 'Last name must be at least 2 characters',
      severity: 'error',
    });
  }

  // Validate phone
  if (patient.phone) {
    const phoneRegex = /^[\d\s\-\+\(\)]{7,}$/;
    if (!phoneRegex.test(patient.phone)) {
      errors.push({
        field: 'phone',
        message: 'Invalid phone number format',
        severity: 'error',
      });
    }
  }

  // Validate email
  if (patient.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(patient.email)) {
      errors.push({
        field: 'email',
        message: 'Invalid email format',
        severity: 'error',
      });
    }
  }

  // Validate age
  if (patient.age) {
    if (patient.age < 0 || patient.age > 150) {
      errors.push({
        field: 'age',
        message: 'Age must be between 0 and 150',
        severity: 'error',
      });
    }
  }

  // Validate DOB consistency with age
  if (patient.date_of_birth && patient.age) {
    const dob = new Date(patient.date_of_birth);
    const calculatedAge = new Date().getFullYear() - dob.getFullYear();
    if (Math.abs(calculatedAge - patient.age) > 1) {
      errors.push({
        field: 'age',
        message: 'Age does not match date of birth',
        severity: 'warning',
      });
    }
  }

  // Validate height and weight
  if (patient.height && (patient.height < 50 || patient.height > 250)) {
    errors.push({
      field: 'height',
      message: 'Height must be between 50 and 250 cm',
      severity: 'error',
    });
  }

  if (patient.weight && (patient.weight < 20 || patient.weight > 300)) {
    errors.push({
      field: 'weight',
      message: 'Weight must be between 20 and 300 kg',
      severity: 'error',
    });
  }

  // Validate injury date not in future
  if (patient.injury_date) {
    const injuryDate = new Date(patient.injury_date);
    if (injuryDate > new Date()) {
      errors.push({
        field: 'injury_date',
        message: 'Injury date cannot be in the future',
        severity: 'error',
      });
    }
  }

  return errors;
}

// ============================================================================
// 2. SESSION DATA VALIDATION
// ============================================================================

export interface SessionValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export function validateSessionData(session: {
  session_date?: string;
  session_time?: string;
  duration_minutes?: number;
  reps?: number;
  sets?: number;
  intensity?: number;
  pain_level?: number;
}): SessionValidationError[] {
  const errors: SessionValidationError[] = [];

  // Validate session date not in future
  if (session.session_date) {
    const sessionDate = new Date(session.session_date);
    if (sessionDate > new Date()) {
      errors.push({
        field: 'session_date',
        message: 'Session date cannot be in the future',
        severity: 'error',
      });
    }
  }

  // Validate duration
  if (session.duration_minutes) {
    if (session.duration_minutes < 5 || session.duration_minutes > 120) {
      errors.push({
        field: 'duration_minutes',
        message: 'Session duration must be between 5 and 120 minutes',
        severity: 'error',
      });
    }
  }

  // Validate reps
  if (session.reps && (session.reps < 1 || session.reps > 100)) {
    errors.push({
      field: 'reps',
      message: 'Reps must be between 1 and 100',
      severity: 'error',
    });
  }

  // Validate sets
  if (session.sets && (session.sets < 1 || session.sets > 20)) {
    errors.push({
      field: 'sets',
      message: 'Sets must be between 1 and 20',
      severity: 'error',
    });
  }

  // Validate intensity (1-10 scale)
  if (session.intensity && (session.intensity < 1 || session.intensity > 10)) {
    errors.push({
      field: 'intensity',
      message: 'Intensity must be between 1 and 10',
      severity: 'error',
    });
  }

  // Validate pain level (1-10 scale)
  if (session.pain_level) {
    if (session.pain_level < 0 || session.pain_level > 10) {
      errors.push({
        field: 'pain_level',
        message: 'Pain level must be between 0 and 10',
        severity: 'error',
      });
    }
    // Warning if pain is high (> 7)
    if (session.pain_level > 7) {
      errors.push({
        field: 'pain_level',
        message: 'Pain level is high - monitor patient',
        severity: 'warning',
      });
    }
  }

  return errors;
}

// ============================================================================
// 3. INVOICE & PAYMENT VALIDATION
// ============================================================================

export interface InvoiceValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export function validateInvoiceData(invoice: {
  amount?: number;
  paid_amount?: number;
  invoice_date?: string;
  due_date?: string;
  sessions_count?: number;
}): InvoiceValidationError[] {
  const errors: InvoiceValidationError[] = [];

  // Validate amount
  if (invoice.amount && invoice.amount <= 0) {
    errors.push({
      field: 'amount',
      message: 'Amount must be greater than 0',
      severity: 'error',
    });
  }

  // Validate paid amount
  if (invoice.paid_amount !== undefined && invoice.paid_amount < 0) {
    errors.push({
      field: 'paid_amount',
      message: 'Paid amount cannot be negative',
      severity: 'error',
    });
  }

  // Validate paid amount doesn't exceed total
  if (
    invoice.amount &&
    invoice.paid_amount &&
    invoice.paid_amount > invoice.amount
  ) {
    errors.push({
      field: 'paid_amount',
      message: 'Paid amount cannot exceed invoice total',
      severity: 'error',
    });
  }

  // Validate dates
  if (invoice.invoice_date && invoice.due_date) {
    const invDate = new Date(invoice.invoice_date);
    const dueDate = new Date(invoice.due_date);
    if (dueDate < invDate) {
      errors.push({
        field: 'due_date',
        message: 'Due date must be after invoice date',
        severity: 'error',
      });
    }
  }

  // Warn if invoice date is in future
  if (invoice.invoice_date) {
    const invDate = new Date(invoice.invoice_date);
    if (invDate > new Date()) {
      errors.push({
        field: 'invoice_date',
        message: 'Invoice date is in the future',
        severity: 'warning',
      });
    }
  }

  // Validate sessions count
  if (invoice.sessions_count && invoice.sessions_count < 1) {
    errors.push({
      field: 'sessions_count',
      message: 'Sessions count must be at least 1',
      severity: 'error',
    });
  }

  return errors;
}

// ============================================================================
// 4. BUSINESS RULES ENGINE
// ============================================================================

export interface BusinessRuleViolation {
  rule: string;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  action?: string;
}

/**
 * Check business rules for patient discharge
 */
export function checkDischargeRules(patientData: {
  recovery_percentage?: number;
  attendance_percentage?: number;
  current_phase?: number;
  final_assessment_completed?: boolean;
  balance?: number;
}): BusinessRuleViolation[] {
  const violations: BusinessRuleViolation[] = [];

  // Recovery must be > 85%
  if (!patientData.recovery_percentage || patientData.recovery_percentage < 85) {
    violations.push({
      rule: 'RECOVERY_THRESHOLD',
      message: `Recovery is ${patientData.recovery_percentage || 0}% - must be ≥ 85%`,
      severity: 'high',
      action: 'Continue treatment',
    });
  }

  // Attendance must be > 80%
  if (!patientData.attendance_percentage || patientData.attendance_percentage < 80) {
    violations.push({
      rule: 'ATTENDANCE_THRESHOLD',
      message: `Attendance is ${patientData.attendance_percentage || 0}% - must be ≥ 80%`,
      severity: 'high',
      action: 'Address attendance issues',
    });
  }

  // Must be in final phase
  if (!patientData.current_phase || patientData.current_phase !== 5) {
    violations.push({
      rule: 'PHASE_REQUIREMENT',
      message: 'Patient must complete all phases before discharge',
      severity: 'high',
      action: 'Complete treatment phases',
    });
  }

  // Final assessment required
  if (!patientData.final_assessment_completed) {
    violations.push({
      rule: 'ASSESSMENT_REQUIREMENT',
      message: 'Final assessment must be completed',
      severity: 'critical',
      action: 'Schedule and complete final assessment',
    });
  }

  // No outstanding balance
  if (patientData.balance && patientData.balance > 0) {
    violations.push({
      rule: 'PAYMENT_REQUIREMENT',
      message: `Patient has outstanding balance of ${patientData.balance}`,
      severity: 'medium',
      action: 'Collect payment before discharge',
    });
  }

  return violations;
}

/**
 * Check rules for phase progression
 */
export function checkPhaseProgressionRules(patientData: {
  current_phase?: number;
  sessions_in_phase?: number;
  min_sessions_required?: number;
  rom_improvement?: number;
  strength_improvement?: number;
}): BusinessRuleViolation[] {
  const violations: BusinessRuleViolation[] = [];

  // Minimum sessions required
  const minSessions = patientData.min_sessions_required || 8;
  if (!patientData.sessions_in_phase || patientData.sessions_in_phase < minSessions) {
    violations.push({
      rule: 'MIN_SESSIONS',
      message: `${patientData.sessions_in_phase || 0}/${minSessions} sessions completed in current phase`,
      severity: 'medium',
      action: 'Continue current phase sessions',
    });
  }

  // ROM improvement required
  if (!patientData.rom_improvement || patientData.rom_improvement < 15) {
    violations.push({
      rule: 'ROM_IMPROVEMENT',
      message: `ROM improvement ${patientData.rom_improvement || 0}% - target 15%+`,
      severity: 'medium',
      action: 'Monitor ROM progress',
    });
  }

  // Strength improvement required
  if (!patientData.strength_improvement || patientData.strength_improvement < 10) {
    violations.push({
      rule: 'STRENGTH_IMPROVEMENT',
      message: `Strength improvement ${patientData.strength_improvement || 0}% - target 10%+`,
      severity: 'medium',
      action: 'Increase exercise intensity',
    });
  }

  return violations;
}

/**
 * Check financial rules
 */
export function checkFinancialRules(finData: {
  invoice_amount?: number;
  package_balance?: number;
  overdue_days?: number;
  previous_payment_missed?: boolean;
}): BusinessRuleViolation[] {
  const violations: BusinessRuleViolation[] = [];

  // Check for overdue invoices > 30 days
  if (finData.overdue_days && finData.overdue_days > 30) {
    violations.push({
      rule: 'OVERDUE_PAYMENT',
      message: `Payment ${finData.overdue_days} days overdue`,
      severity: 'high',
      action: 'Send payment reminder or suspend services',
    });
  }

  // Check for negative balance (overpayment)
  if (finData.package_balance && finData.package_balance < -100) {
    violations.push({
      rule: 'OVERPAYMENT',
      message: `Patient has overpaid by ${Math.abs(finData.package_balance)}`,
      severity: 'low',
      action: 'Issue refund',
    });
  }

  // Check for missed payments history
  if (finData.previous_payment_missed) {
    violations.push({
      rule: 'PAYMENT_HISTORY',
      message: 'Previous missed payments on record',
      severity: 'medium',
      action: 'Require upfront payment or deposit',
    });
  }

  return violations;
}

// ============================================================================
// 5. DATA FORMAT & SANITIZATION
// ============================================================================

/**
 * Sanitize patient phone number
 */
export function sanitizePhoneNumber(phone: string): string {
  return phone.replace(/\D/g, '').slice(-10);
}

/**
 * Format currency value
 */
export function formatCurrency(amount: number, currency: string = 'EGP'): string {
  return new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency: currency,
  }).format(amount);
}

/**
 * Format date to ISO string
 */
export function formatDateISO(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
}

/**
 * Calculate age from date of birth
 */
export function calculateAge(dob: string): number {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
}

/**
 * Calculate BMI
 */
export function calculateBMI(height: number, weight: number): number {
  // height in cm, weight in kg
  const heightInMeters = height / 100;
  return Math.round((weight / (heightInMeters * heightInMeters)) * 100) / 100;
}

/**
 * Calculate recovery percentage based on metrics
 */
export function calculateRecoveryPercentage(
  initialValue: number,
  currentValue: number,
  targetValue: number
): number {
  if (targetValue === initialValue) return 0;

  const progress = currentValue - initialValue;
  const totalDistance = targetValue - initialValue;
  const percentage = (progress / totalDistance) * 100;

  return Math.min(Math.max(Math.round(percentage), 0), 100); // Clamp 0-100
}

/**
 * Calculate attendance percentage
 */
export function calculateAttendancePercentage(
  sessionsAttended: number,
  sessionsScheduled: number
): number {
  if (sessionsScheduled === 0) return 0;
  return Math.round((sessionsAttended / sessionsScheduled) * 100);
}

// ============================================================================
// 6. ERROR HANDLING & LOGGER
// ============================================================================

export class BackendError extends Error {
  constructor(
    public code: string,
    public message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'BackendError';
  }
}

export function handleBackendError(error: unknown): BackendError {
  if (error instanceof BackendError) {
    return error;
  }

  if (error instanceof Error) {
    return new BackendError('UNKNOWN_ERROR', error.message);
  }

  return new BackendError('UNKNOWN_ERROR', 'An unknown error occurred', error);
}

export function logError(
  component: string,
  operation: string,
  error: unknown,
  context?: unknown
) {
  console.error(`[${component}] ${operation}:`, error);
  if (context) {
    console.error('Context:', context);
  }
}
