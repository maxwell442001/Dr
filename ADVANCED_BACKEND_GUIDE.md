# Advanced Backend Implementation Guide

## Overview

This document describes the advanced backend features implemented for RehabPro - a comprehensive rehabilitation clinic management system with enterprise-grade scalability, performance, and reliability.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Advanced RPC Functions](#advanced-rpc-functions)
3. [Data Validation & Business Rules](#data-validation--business-rules)
4. [Notification System](#notification-system)
5. [Caching & Performance](#caching--performance)
6. [File Storage & Management](#file-storage--management)
7. [Implementation Examples](#implementation-examples)
8. [Performance Monitoring](#performance-monitoring)

---

## Architecture Overview

### Components

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend                            │
│                  (TypeScript/TSX)                           │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┬─────────────┐
        │                             │             │
        ▼                             ▼             ▼
    ┌─────────────┐          ┌──────────────┐  ┌──────────┐
    │  RPC Layer  │  ◄──────►│   Caching    │  │Validation│
    │ (Advanced   │          │   Service    │  │  Engine  │
    │  Functions) │          └──────────────┘  └──────────┘
    └──────┬──────┘
           │
      ┌────▼─────────────────────────────────────────────┐
      │         Supabase Backend                         │
      │  ┌────────────────────────────────────────────┐  │
      │  │  PostgreSQL Database                       │  │
      │  │  - 27 Professional Tables                  │  │
      │  │  - Advanced RPC Functions                  │  │
      │  │  - Row Level Security (RLS)                │  │
      │  │  - Full-text Search                        │  │
      │  │  - Real-time Subscriptions                 │  │
      │  └────────────────────────────────────────────┘  │
      │  ┌────────────────────────────────────────────┐  │
      │  │  Storage Service                           │  │
      │  │  - Patient Documents                       │  │
      │  │  - Medical Records                         │  │
      │  │  - Assessment Reports                      │  │
      │  │  - Patient Avatars                         │  │
      │  └────────────────────────────────────────────┘  │
      │  ┌────────────────────────────────────────────┐  │
      │  │  Real-time Subscriptions                   │  │
      │  │  - Patient Updates                         │  │
      │  │  - Session Changes                         │  │
      │  │  - Payment Notifications                   │  │
      │  └────────────────────────────────────────────┘  │
      └────────────────────────────────────────────────────┘
```

### Service Layers

1. **Backend RPC Service** (`backend-rpc.ts`)
   - Advanced analytics and reporting
   - Treatment planning automation
   - Financial management
   - Data validation and integrity

2. **Validation Service** (`validation.ts`)
   - Patient data validation
   - Session validation
   - Invoice validation
   - Business rules enforcement
   - Data sanitization

3. **Notification Service** (`notifications.ts`)
   - Email notifications
   - In-app notifications
   - Real-time subscriptions
   - Scheduled notifications
   - User preferences management

4. **Caching Service** (`caching.ts`)
   - In-memory cache with TTL
   - Local storage persistence
   - Request deduplication
   - Performance monitoring

5. **File Storage Service** (`file-storage.ts`)
   - File upload/download
   - Document organization
   - Storage management
   - File validation

---

## Advanced RPC Functions

### 1. Patient Analytics & Reporting

#### `get_patient_progress_report(patient_id)`
Returns comprehensive patient progress data including:
- Session count and attendance
- Recovery percentage
- ROM and strength improvements
- Pain trends
- Last session and next appointment

**Usage:**
```typescript
const report = await getPatientProgressReport(patientId);
```

**Returns:**
```typescript
{
  patient_name: "Ahmed El-Mahdy",
  current_phase: 3,
  sessions_completed: 12,
  recovery_percentage: 45.5,
  attendance_percentage: 92,
  pain_trend: "Low Pain",
  rom_improvement: 25.3,
  strength_improvement: 18.7,
  last_session_date: "2024-02-20",
  next_appointment: "2024-02-23"
}
```

#### `get_patient_compliance(patient_id)`
Calculates patient compliance metrics:
- Sessions attendance rate
- Missed sessions count
- Late arrivals
- Overall compliance score (0-100)

**Usage:**
```typescript
const compliance = await getPatientComplianceMetrics(patientId);
```

#### `get_clinical_outcomes(patient_id)`
Analyzes clinical improvement across categories:
- Range of Motion (ROM)
- Strength performance
- Functional abilities
- Pain reduction

**Usage:**
```typescript
const outcomes = await getClinicalOutcomesAnalysis(patientId);
```

### 2. Clinic Analytics

#### `get_clinic_dashboard_metrics(start_date, end_date)`
Aggregated clinic statistics:
- Total and active patients
- Sessions count
- Revenue and pending payments
- Average session duration
- Patient satisfaction scores

**Usage:**
```typescript
const metrics = await getClinicDashboardMetrics(
  "2024-01-01",
  "2024-02-28"
);
```

#### `get_financial_dashboard(month)`
Monthly financial overview:
- Total revenue and expenses
- Collection rate
- Outstanding payments
- Average invoice value

**Usage:**
```typescript
const financials = await getFinancialDashboard("2024-02");
```

#### `get_injury_statistics(start_date, end_date)`
Injury analysis and trends:
- Most common injury types
- Average recovery time
- Recovery rate by injury
- Phase progression patterns

**Usage:**
```typescript
const stats = await getInjuryStatistics(
  "2024-01-01",
  "2024-02-28"
);
```

### 3. Treatment Planning

#### `create_automated_treatment_plan(patient_id, injury_type, start_phase)`
Automatically generates treatment plan:
- Calculates estimated duration
- Determines phase count
- Estimates total cost
- Creates initial plan record

**Usage:**
```typescript
const plan = await createAutomatedTreatmentPlan(
  patientId,
  "ACL Tear",
  1
);
```

#### `recommend_next_phase(patient_id)`
Intelligent phase progression recommendation:
- Checks minimum session requirements
- Validates ROM improvements
- Assesses pain levels
- Returns progression criteria met

**Usage:**
```typescript
const recommendation = await recommendNextPhase(patientId);
// { can_progress: true, recommended_phase: 4, reason: "Ready for next phase" }
```

#### `generate_exercise_prescription(patient_id, phase_id)`
Automatically prescribes phase-appropriate exercises:
- 3+ exercises per phase level
- Progressive difficulty
- Customized repetitions and sets
- Phase-based frequency

**Usage:**
```typescript
const exercises = await generateExercisePrescription(patientId, 2);
```

### 4. Session & Billing Automation

#### `create_session_with_billing(patient_id, session_data)`
Creates therapy session with automatic invoice:
- Records session details
- Generates invoice automatically
- Sets billing reference
- Tracks costs

**Usage:**
```typescript
const session = await createSessionWithBilling(patientId, {
  date: "2024-02-23",
  time: "10:00",
  duration: 60,
  therapistName: "Dr. Fatima",
  exerciseName: "ROM Exercises",
  notes: "Good progress"
});
```

#### `process_payment(invoice_id, amount, method, transaction_ref)`
Processes payment and updates records:
- Records payment with reference
- Updates invoice status
- Marks as paid
- Logs transaction

**Usage:**
```typescript
const payment = await processPayment(
  invoiceId,
  1500,
  "transfer",
  "TXN-2024-001"
);
```

---

## Data Validation & Business Rules

### Patient Validation

```typescript
import { validatePatientData } from "@/lib/validation";

const errors = validatePatientData({
  first_name: "Ahmed",
  last_name: "El-Mahdy",
  age: 32,
  height: 175,
  weight: 85,
  sport: "Football",
  injury_date: "2024-01-15"
});
```

**Validates:**
- Name length (min 2 chars)
- Phone format
- Email format
- Age range (0-150)
- Height/weight realistic values
- Date of birth consistency
- Injury date not in future

### Session Validation

```typescript
import { validateSessionData } from "@/lib/validation";

const errors = validateSessionData({
  session_date: "2024-02-23",
  duration_minutes: 60,
  reps: 15,
  sets: 3,
  intensity: 7,
  pain_level: 4
});
```

**Validates:**
- Session date not in future
- Duration 5-120 minutes
- Reps 1-100 range
- Sets 1-20 range
- Intensity 1-10 scale
- Pain level 0-10 scale
- Warns if pain > 7

### Business Rules

#### Discharge Eligibility Check

```typescript
import { checkDischargeRules } from "@/lib/validation";

const violations = checkDischargeRules({
  recovery_percentage: 88,
  attendance_percentage: 92,
  current_phase: 5,
  final_assessment_completed: true,
  balance: 0
});
```

**Requirements:**
- Recovery ≥ 85%
- Attendance ≥ 80%
- Completed phase 5
- Final assessment done
- No outstanding balance

#### Phase Progression Rules

```typescript
import { checkPhaseProgressionRules } from "@/lib/validation";

const violations = checkPhaseProgressionRules({
  current_phase: 2,
  sessions_in_phase: 10,
  min_sessions_required: 8,
  rom_improvement: 18,
  strength_improvement: 12
});
```

**Requirements:**
- Minimum sessions completed
- ROM improvement ≥ 15%
- Strength improvement ≥ 10%

---

## Notification System

### Email Notifications

#### Appointment Reminders
```typescript
import { sendAppointmentReminderEmail } from "@/lib/notifications";

await sendAppointmentReminderEmail(
  "patient@email.com",
  "Ahmed El-Mahdy",
  "2024-02-24",
  "10:00",
  "Dr. Fatima"
);
```

#### Payment Notifications
```typescript
import { sendInvoiceEmail } from "@/lib/notifications";

await sendInvoiceEmail(
  "patient@email.com",
  "Ahmed El-Mahdy",
  "INV-2024-0156",
  1500,
  "2024-03-10",
  "https://..."
);
```

#### Progress Reports
```typescript
import { sendProgressReportEmail } from "@/lib/notifications";

await sendProgressReportEmail(
  "patient@email.com",
  "Ahmed El-Mahdy",
  "2024-02-23",
  45.5,
  ["Improved ROM by 25°", "Pain reduced by 40%"],
  "2024-03-01"
);
```

### In-App Notifications

```typescript
import { createInAppNotification } from "@/lib/notifications";

await createInAppNotification({
  recipient_id: patientId,
  title: "Appointment Reminder",
  message: "Your session is tomorrow at 10:00 AM",
  type: "reminder",
  action_url: "/appointments"
});
```

### Real-time Subscriptions

```typescript
import { subscribeToNotifications } from "@/lib/notifications";

const channel = subscribeToNotifications(
  userId,
  (notification) => {
    console.log("New notification:", notification);
    // Update UI in real-time
  },
  (error) => {
    console.error("Subscription error:", error);
  }
);

// Later: unsubscribe
unsubscribeFromChannel(channel);
```

### Scheduled Notifications

```typescript
import { scheduleAppointmentReminder } from "@/lib/notifications";

// Sends reminder 24 hours before appointment
await scheduleAppointmentReminder(
  patientId,
  "patient@email.com",
  "Ahmed El-Mahdy",
  "2024-02-24",
  "10:00",
  "Dr. Fatima"
);
```

---

## Caching & Performance

### In-Memory Caching

```typescript
import { cacheManager } from "@/lib/caching";

// Set cache (5 min default TTL)
cacheManager.set("patient:123", patientData, 10 * 60 * 1000);

// Get from cache
const cached = cacheManager.get("patient:123");

// Check cache exists
if (cacheManager.has("patient:123")) {
  // Use cached data
}

// Delete cache
cacheManager.delete("patient:123");

// Clear pattern
cacheManager.deletePattern("patient:123:.*");
```

### Optimized Data Fetching

```typescript
import { fetchPatientCached } from "@/lib/caching";

// Automatically caches for 10 minutes
const patient = await fetchPatientCached(patientId);

// Force fresh data
const freshPatient = await fetchPatientCached(patientId, true);
```

### Request Deduplication

```typescript
import { requestDeduplicator } from "@/lib/caching";

// Multiple simultaneous requests return same promise
const promise1 = requestDeduplicator.execute(
  "get-patient-123",
  () => fetchPatient(patientId)
);
const promise2 = requestDeduplicator.execute(
  "get-patient-123",
  () => fetchPatient(patientId)
);

// Both resolve to same data, API called once
```

### Local Storage Caching

```typescript
import { 
  saveToLocalStorage, 
  getFromLocalStorage,
  removeFromLocalStorage 
} from "@/lib/caching";

// Save with 1-hour expiration
saveToLocalStorage("user-preferences", preferencesData, 60);

// Get (auto-removes if expired)
const prefs = getFromLocalStorage("user-preferences");

// Remove
removeFromLocalStorage("user-preferences");
```

### Paginated Loading

```typescript
import { PaginatedDataLoader } from "@/lib/caching";

const loader = new PaginatedDataLoader(
  20, // Page size
  async (page, limit) => {
    const { data, count } = await fetchPatients(page, limit);
    return { data, count };
  }
);

// Load initial page
await loader.loadMore();

// Load more
await loader.loadMore();

// Get all loaded data
const allData = loader.getData();

// Check if can load more
if (loader.canLoadMore()) {
  await loader.loadMore();
}
```

### Performance Monitoring

```typescript
import { performanceMonitor } from "@/lib/caching";

// Monitor operation
performanceMonitor.recordMetric("fetchPatients", 250); // ms

// Get average duration
const avgDuration = performanceMonitor.getAverageDuration("fetchPatients");

// Get report
const report = performanceMonitor.getReport();
// { totalMetrics: 150, avgDuration: 245.3, cachedRequests: 89 }
```

---

## File Storage & Management

### Upload Patient Document

```typescript
import { uploadPatientDocument } from "@/lib/file-storage";

const fileInput = document.querySelector("input[type='file']");
const file = fileInput.files[0];

const uploaded = await uploadPatientDocument(
  patientId,
  file,
  "medical_record"
);

console.log(uploaded.url); // Access the file URL
```

### Upload Avatar

```typescript
import { uploadPatientAvatar } from "@/lib/file-storage";

const avatarFile = await selectImageFile();
const result = await uploadPatientAvatar(patientId, avatarFile);
```

### Download File

```typescript
import { downloadFile, getSignedUrl } from "@/lib/file-storage";

// Get signed URL (for private files, valid for 1 hour)
const url = await getSignedUrl(
  "patient-documents",
  "patient-123/medical_record/scan.pdf",
  3600
);

// Download as blob
const blob = await downloadFile("patient-documents", filePath);

// Create download link
const link = document.createElement("a");
link.href = URL.createObjectURL(blob);
link.download = "document.pdf";
link.click();
```

### File Validation

```typescript
import { 
  validateFileType,
  validateFileSize,
  isImageFile,
  isDocumentFile,
  formatFileSize
} from "@/lib/file-storage";

const file = fileInput.files[0];

// Validate type
const typeCheck = validateFileType(file, [
  "application/pdf",
  "image/jpeg",
  "image/png"
]);

if (!typeCheck.valid) {
  console.error(typeCheck.error);
}

// Validate size (max 10 MB)
const sizeCheck = validateFileSize(file, 10);

if (!sizeCheck.valid) {
  console.error(sizeCheck.error);
}

// Check file type
if (isImageFile(file.name)) {
  // It's an image
}

if (isDocumentFile(file.name)) {
  // It's a document
}

// Format size
console.log(formatFileSize(file.size)); // "2.5 MB"
```

### Bulk Operations

```typescript
import { bulkDeleteFiles, moveFile } from "@/lib/file-storage";

// Delete multiple files
await bulkDeleteFiles("patient-documents", [
  "patient-123/doc1.pdf",
  "patient-123/doc2.pdf"
]);

// Move file
await moveFile(
  "patient-documents",
  "patient-123/old.pdf",
  "patient-456/new.pdf"
);
```

---

## Implementation Examples

### Complete Patient Report Generation

```typescript
import { 
  getPatientProgressReport,
  getClinicalOutcomesAnalysis,
  getPatientFinancialSummary,
  getPatientComplianceMetrics,
  calculateRecoveryPercentage
} from "@/lib/backend-rpc";

async function generatePatientReport(patientId) {
  try {
    // Fetch all data in parallel
    const [progress, outcomes, financial, compliance] = await Promise.all([
      getPatientProgressReport(patientId),
      getClinicalOutcomesAnalysis(patientId),
      getPatientFinancialSummary(patientId),
      getPatientComplianceMetrics(patientId)
    ]);

    // Compile report
    return {
      summary: {
        patientName: progress.patient_name,
        currentPhase: progress.current_phase,
        recoveryPercentage: progress.recovery_percentage,
        complianceScore: compliance.compliance_score
      },
      clinical: {
        outcomes,
        sessionsCompleted: progress.sessions_completed,
        attendanceRate: compliance.attendance_rate,
        painTrend: progress.pain_trend
      },
      financial: {
        totalInvoiced: financial.total_invoiced,
        totalPaid: financial.total_paid,
        pendingBalance: financial.outstanding_balance
      },
      nextSteps: compliance.compliance_score > 80 
        ? "Ready for next phase"
        : "Continue current phase"
    };
  } catch (error) {
    console.error("Error generating report:", error);
    throw error;
  }
}
```

### Automated Session Creation with Notifications

```typescript
import {
  createSessionWithBilling,
  sendAppointmentReminderEmail
} from "@/lib/backend-rpc";
import { createInAppNotification } from "@/lib/notifications";

async function scheduleTherapySession(patientData, sessionDetails) {
  try {
    // Create session with automatic billing
    const session = await createSessionWithBilling(
      patientData.id,
      {
        date: sessionDetails.date,
        time: sessionDetails.time,
        duration: sessionDetails.duration,
        therapistName: sessionDetails.therapistName,
        exerciseName: sessionDetails.exerciseName,
        notes: sessionDetails.notes
      }
    );

    // Send email reminder
    await sendAppointmentReminderEmail(
      patientData.email,
      patientData.name,
      sessionDetails.date,
      sessionDetails.time,
      sessionDetails.therapistName
    );

    // Create in-app notification
    await createInAppNotification({
      recipient_id: patientData.id,
      title: "New Session Scheduled",
      message: `Therapy session on ${sessionDetails.date} at ${sessionDetails.time}`,
      type: "reminder",
      action_url: `/sessions/${session.session_id}`
    });

    return session;
  } catch (error) {
    console.error("Error scheduling session:", error);
    throw error;
  }
}
```

### Smart Patient Search

```typescript
import { advancedPatientSearch } from "@/lib/backend-rpc";
import { fetchPatientsCached } from "@/lib/caching";

async function searchPatients(searchTerm, filters) {
  try {
    // Try advanced search
    const results = await advancedPatientSearch(searchTerm, {
      status: filters?.status,
      sport: filters?.sport,
      injuryType: filters?.injuryType,
      phase: filters?.phase
    });

    // Cache results
    if (results.length > 0) {
      results.forEach(patient => {
        cacheManager.set(`patient:${patient.id}`, patient, 15 * 60 * 1000);
      });
    }

    return results;
  } catch (error) {
    console.error("Search error:", error);
    throw error;
  }
}
```

---

## Performance Monitoring

### Monitor API Performance

```typescript
import { performanceMonitor } from "@/lib/caching";

// In your data fetching function
const start = performance.now();

try {
  const data = await fetchPatient(patientId);
  const duration = performance.now() - start;
  
  performanceMonitor.recordMetric("fetchPatient", duration);
  
  return data;
} catch (error) {
  throw error;
}
```

### View Performance Report

```typescript
const report = performanceMonitor.getReport();

console.log(`
  Total Metrics: ${report.totalMetrics}
  Average Duration: ${report.avgDuration.toFixed(2)}ms
  Cached Requests: ${report.cachedRequests}
  Slowest Operation: ${report.slowestOperation?.operation} (${report.slowestOperation?.duration}ms)
`);
```

---

## Database Tables (27 Total)

### Admin Management
- `admins` - Admin user accounts
- `admin_sessions` - Active login sessions
- `admin_audit_logs` - All admin actions

### Patient Management
- `patients` - Patient master data
- `clinic_info` - Clinic information

###Clinical
- `rehab_sessions` - Therapy sessions
- `clinical_metrics` - Measurement data
- `rehab_phases` - Treatment phases (5 default)
- `treatment_plans` - Patient treatment plans
- `assessment_reports` - Clinical assessments

### Staff
- `therapists` - Therapist information

### Services
- `service_packages` - Service offerings
- `patient_exercises` - Prescribed exercises

### Operations
- `attendance` - Session attendance
- `patient_documents` - File references
- `activity_logs` - System activity

### Financial
- `invoices` - Billing records
- `payments` - Payment records

---

## Recommended Next Steps

1. **Deploy SQL Schema**
   - Run `SUPABASE_SQL_SETUP.sql` first
   - Then run `ADVANCED_RPC_FUNCTIONS.sql`

2. **Set Up Storage Buckets**
   - Create buckets: `patient-documents`, `patient-avatars`, `assessment-reports`

3. **Create Edge Functions** (Optional)
   - For automated email delivery
   - For scheduled notifications
   - For complex batch operations

4. **Implement in React Components**
   - Import services and use in pages
   - Add error handling
   - Integrate with UI state management

5. **Test Performance**
   - Monitor cache hit rates
   - Track API response times
   - Validate business rules

---

## Support & Troubleshooting

For detailed information on:
- **RPC Functions**: See `ADVANCED_RPC_FUNCTIONS.sql`
- **Validation Rules**: See `src/lib/validation.ts`
- **Notifications**: See `src/lib/notifications.ts`
- **Caching Strategies**: See `src/lib/caching.ts`
- **File Management**: See `src/lib/file-storage.ts`
