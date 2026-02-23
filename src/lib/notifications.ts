/**
 * ============================================================================
 * Advanced Notification Service
 * ============================================================================
 * Email notifications, SMS alerts, in-app notifications, and real-time updates
 * ============================================================================
 */

import { supabase } from './supabase';

// ============================================================================
// 1. EMAIL NOTIFICATION SERVICE
// ============================================================================

export interface EmailTemplate {
  subject: string;
  template: string;
  variables: Record<string, string>;
}

/**
 * Send appointment reminder email
 */
export async function sendAppointmentReminderEmail(
  patientEmail: string,
  patientName: string,
  appointmentDate: string,
  appointmentTime: string,
  therapistName: string
) {
  try {
    const { data, error } = await supabase.functions.invoke('send-email', {
      body: {
        to: patientEmail,
        template: 'appointment_reminder',
        variables: {
          patientName,
          appointmentDate,
          appointmentTime,
          therapistName,
        },
      },
    });

    if (error) throw error;
    console.log('Appointment reminder sent to', patientEmail);
    return data;
  } catch (error) {
    console.error('Error sending appointment reminder:', error);
    throw error;
  }
}

/**
 * Send invoice email
 */
export async function sendInvoiceEmail(
  patientEmail: string,
  patientName: string,
  invoiceNumber: string,
  amount: number,
  dueDate: string,
  downloadLink: string
) {
  try {
    const { data, error } = await supabase.functions.invoke('send-email', {
      body: {
        to: patientEmail,
        template: 'invoice_notification',
        variables: {
          patientName,
          invoiceNumber,
          amount: amount.toString(),
          dueDate,
          downloadLink,
        },
      },
    });

    if (error) throw error;
    console.log('Invoice email sent to', patientEmail);
    return data;
  } catch (error) {
    console.error('Error sending invoice email:', error);
    throw error;
  }
}

/**
 * Send payment confirmation email
 */
export async function sendPaymentConfirmationEmail(
  patientEmail: string,
  patientName: string,
  amount: number,
  paymentReference: string,
  paymentDate: string
) {
  try {
    const { data, error } = await supabase.functions.invoke('send-email', {
      body: {
        to: patientEmail,
        template: 'payment_confirmation',
        variables: {
          patientName,
          amount: amount.toString(),
          paymentReference,
          paymentDate,
        },
      },
    });

    if (error) throw error;
    console.log('Payment confirmation email sent to', patientEmail);
    return data;
  } catch (error) {
    console.error('Error sending payment confirmation:', error);
    throw error;
  }
}

/**
 * Send progress report email
 */
export async function sendProgressReportEmail(
  patientEmail: string,
  patientName: string,
  reportDate: string,
  recoveryPercentage: number,
  achievements: string[],
  nextPhaseDate?: string
) {
  try {
    const { data, error } = await supabase.functions.invoke('send-email', {
      body: {
        to: patientEmail,
        template: 'progress_report',
        variables: {
          patientName,
          reportDate,
          recoveryPercentage: recoveryPercentage.toString(),
          achievements: achievements.join(', '),
          nextPhaseDate: nextPhaseDate || 'TBD',
        },
      },
    });

    if (error) throw error;
    console.log('Progress report email sent to', patientEmail);
    return data;
  } catch (error) {
    console.error('Error sending progress report:', error);
    throw error;
  }
}

/**
 * Send discharge summary email
 */
export async function sendDischargeSummaryEmail(
  patientEmail: string,
  patientName: string,
  dischargeDate: string,
  finalRecoveryPercentage: number,
  homeExercises: string[],
  followUpDate?: string
) {
  try {
    const { data, error } = await supabase.functions.invoke('send-email', {
      body: {
        to: patientEmail,
        template: 'discharge_summary',
        variables: {
          patientName,
          dischargeDate,
          finalRecoveryPercentage: finalRecoveryPercentage.toString(),
          homeExercises: homeExercises.join(', '),
          followUpDate: followUpDate || 'As recommended',
        },
      },
    });

    if (error) throw error;
    console.log('Discharge summary email sent to', patientEmail);
    return data;
  } catch (error) {
    console.error('Error sending discharge summary:', error);
    throw error;
  }
}

/**
 * Send payment overdue reminder
 */
export async function sendOverduePaymentReminder(
  patientEmail: string,
  patientName: string,
  invoiceNumber: string,
  amount: number,
  daysOverdue: number
) {
  try {
    const { data, error } = await supabase.functions.invoke('send-email', {
      body: {
        to: patientEmail,
        template: 'overdue_payment_reminder',
        variables: {
          patientName,
          invoiceNumber,
          amount: amount.toString(),
          daysOverdue: daysOverdue.toString(),
        },
      },
    });

    if (error) throw error;
    console.log('Overdue payment reminder sent to', patientEmail);
    return data;
  } catch (error) {
    console.error('Error sending overdue payment reminder:', error);
    throw error;
  }
}

// ============================================================================
// 2. IN-APP NOTIFICATION SERVICE
// ============================================================================

export interface InAppNotification {
  id?: string;
  recipient_id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error' | 'reminder';
  action_url?: string;
  is_read: boolean;
  created_at?: string;
}

/**
 * Create in-app notification
 */
export async function createInAppNotification(
  notification: InAppNotification
): Promise<InAppNotification> {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert([notification])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating in-app notification:', error);
    throw error;
  }
}

/**
 * Get unread notifications for user
 */
export async function getUnreadNotifications(userId: string) {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('recipient_id', userId)
      .eq('is_read', false)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting unread notifications:', error);
    throw error;
  }
}

/**
 * Mark notification as read
 */
export async function markNotificationAsRead(notificationId: string) {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
}

/**
 * Mark all notifications as read for user
 */
export async function markAllNotificationsAsRead(userId: string) {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', userId)
      .eq('is_read', false);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
}

// ============================================================================
// 3. REAL-TIME NOTIFICATIONS SERVICE
// ============================================================================

/**
 * Subscribe to real-time notifications for a user
 */
export function subscribeToNotifications(
  userId: string,
  onNotification: (notification: InAppNotification) => void,
  onError?: (error: Error) => void
) {
  const channel = supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `recipient_id=eq.${userId}`,
      },
      (payload: any) => {
        onNotification(payload.new);
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log(`Subscribed to notifications for user ${userId}`);
      } else if (status === 'CHANNEL_ERROR' && onError) {
        onError(new Error('Failed to subscribe to notifications'));
      }
    });

  return channel;
}

/**
 * Subscribe to patient updates
 */
export function subscribeToPatientUpdates(
  patientId: string,
  onUpdate: (patient: any) => void,
  onError?: (error: Error) => void
) {
  const channel = supabase
    .channel(`patients:${patientId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'patients',
        filter: `id=eq.${patientId}`,
      },
      (payload: any) => {
        onUpdate(payload.new || payload.old);
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log(`Subscribed to updates for patient ${patientId}`);
      } else if (status === 'CHANNEL_ERROR' && onError) {
        onError(new Error('Failed to subscribe to patient updates'));
      }
    });

  return channel;
}

/**
 * Subscribe to session updates
 */
export function subscribeToSessionUpdates(
  patientId: string,
  onUpdate: (session: any) => void,
  onError?: (error: Error) => void
) {
  const channel = supabase
    .channel(`sessions:${patientId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'rehab_sessions',
        filter: `patient_id=eq.${patientId}`,
      },
      (payload: any) => {
        onUpdate(payload.new || payload.old);
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log(`Subscribed to session updates for patient ${patientId}`);
      } else if (status === 'CHANNEL_ERROR' && onError) {
        onError(new Error('Failed to subscribe to session updates'));
      }
    });

  return channel;
}

/**
 * Unsubscribe from real-time updates
 */
export async function unsubscribeFromChannel(channel: any) {
  await supabase.removeChannel(channel);
}

// ============================================================================
// 4. NOTIFICATION SCHEDULING
// ============================================================================

/**
 * Schedule appointment reminder (sends 24 hours before)
 */
export async function scheduleAppointmentReminder(
  patientId: string,
  patientEmail: string,
  patientName: string,
  appointmentDate: string,
  appointmentTime: string,
  therapistName: string
) {
  try {
    const appointmentDateTime = new Date(`${appointmentDate}T${appointmentTime}`);
    const reminderTime = new Date(appointmentDateTime.getTime() - 24 * 60 * 60 * 1000);

    // Store the scheduled reminder
    const { data, error } = await supabase.from('scheduled_notifications').insert([
      {
        patient_id: patientId,
        notification_type: 'appointment_reminder',
        scheduled_for: reminderTime.toISOString(),
        metadata: {
          email: patientEmail,
          patientName,
          appointmentDate,
          appointmentTime,
          therapistName,
        },
      },
    ]);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error scheduling appointment reminder:', error);
    throw error;
  }
}

/**
 * Schedule payment reminder
 */
export async function schedulePaymentReminder(
  patientId: string,
  patientEmail: string,
  invoiceNumber: string,
  amount: number,
  dueDate: string,
  daysBeforeDue: number = 3
) {
  try {
    const due = new Date(dueDate);
    const reminderTime = new Date(due.getTime() - daysBeforeDue * 24 * 60 * 60 * 1000);

    const { data, error } = await supabase.from('scheduled_notifications').insert([
      {
        patient_id: patientId,
        notification_type: 'payment_reminder',
        scheduled_for: reminderTime.toISOString(),
        metadata: {
          email: patientEmail,
          invoiceNumber,
          amount,
          dueDate,
        },
      },
    ]);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error scheduling payment reminder:', error);
    throw error;
  }
}

// ============================================================================
// 5. BULK NOTIFICATION SERVICE
// ============================================================================

/**
 * Send notification to multiple patients
 */
export async function sendBulkNotification(
  patientIds: string[],
  title: string,
  message: string,
  type: 'info' | 'warning' | 'success' | 'error' | 'reminder' = 'info',
  actionUrl?: string
) {
  try {
    const notifications = patientIds.map((patientId) => ({
      recipient_id: patientId,
      title,
      message,
      type,
      action_url: actionUrl,
      is_read: false,
    }));

    const { data, error } = await supabase
      .from('notifications')
      .insert(notifications);

    if (error) throw error;
    console.log(`Bulk notification sent to ${patientIds.length} patients`);
    return data;
  } catch (error) {
    console.error('Error sending bulk notification:', error);
    throw error;
  }
}

/**
 * Send overdue payment notifications to all patients with overdue invoices
 */
export async function sendAllOverduePaymentNotifications() {
  try {
    const { data: overdueInvoices, error } = await supabase
      .from('invoices')
      .select('id, patient_id, patients(email, first_name), invoice_number, amount')
      .eq('paid', false)
      .lt('due_date', new Date().toISOString().split('T')[0]);

    if (error) throw error;

    for (const invoice of overdueInvoices || []) {
      const patientEmail = (invoice as any).patients?.email;
      const patientName = (invoice as any).patients?.first_name;

      if (patientEmail && patientName) {
        await sendOverduePaymentReminder(
          patientEmail,
          patientName,
          invoice.invoice_number,
          invoice.amount,
          Math.floor(
            (new Date().getTime() - new Date((invoice as any).due_date).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        );
      }
    }

    console.log('Overdue payment notifications sent');
  } catch (error) {
    console.error('Error sending overdue payment notifications:', error);
    throw error;
  }
}

// ============================================================================
// 6. NOTIFICATION PREFERENCES
// ============================================================================

export interface NotificationPreferences {
  user_id: string;
  email_on_appointment: boolean;
  email_on_payment: boolean;
  email_on_progress: boolean;
  sms_appointments: boolean;
  push_notifications: boolean;
  quiet_hours_start?: string; // HH:MM
  quiet_hours_end?: string; // HH:MM
}

/**
 * Get user notification preferences
 */
export async function getNotificationPreferences(
  userId: string
): Promise<NotificationPreferences | null> {
  try {
    const { data, error } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  } catch (error) {
    console.error('Error getting notification preferences:', error);
    return null;
  }
}

/**
 * Update notification preferences
 */
export async function updateNotificationPreferences(
  preferences: NotificationPreferences
) {
  try {
    const { data, error } = await supabase
      .from('notification_preferences')
      .upsert(preferences)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    throw error;
  }
}

/**
 * Check if notification should be sent based on quiet hours
 */
export function shouldSendNotification(preferences: NotificationPreferences): boolean {
  if (!preferences.quiet_hours_start || !preferences.quiet_hours_end) {
    return true;
  }

  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  const isInQuietHours = 
    currentTime >= preferences.quiet_hours_start && 
    currentTime <= preferences.quiet_hours_end;

  return !isInQuietHours;
}