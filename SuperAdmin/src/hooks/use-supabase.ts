// Custom Hooks for Supabase
// src/hooks/use-supabase.ts

import { useState, useEffect, useCallback } from 'react';
import {
  getPatients,
  getPatientById,
  getSessionsByPatient,
  getInvoicesByPatient,
  getPatientImages,
  uploadPatientImage,
  addPatientSupabase,
  updatePatientSupabase,
  addSessionSupabase,
  archivePatientSupabase,
} from '@/lib/supabase-client';

// ─────────────────────────────────────────────────────────────────────
// Hook: استخدام قائمة المصابين
// ─────────────────────────────────────────────────────────────────────

export const usePatients = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPatients = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getPatients();
      setPatients(data);
    } catch (err: any) {
      setError(err?.message || 'فشل جلب المصابين');
      console.error('Error fetching patients:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const refetch = useCallback(() => {
    fetchPatients();
  }, [fetchPatients]);

  return { patients, isLoading, error, refetch };
};

// ─────────────────────────────────────────────────────────────────────
// Hook: استخدام بيانات مصاب واحد
// ─────────────────────────────────────────────────────────────────────

export const usePatient = (patientId: string | null) => {
  const [patient, setPatient] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(!!patientId);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!patientId) {
      setPatient(null);
      setIsLoading(false);
      return;
    }

    const fetchPatient = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getPatientById(patientId);
        setPatient(data);
      } catch (err: any) {
        setError(err?.message || 'فشل جلب بيانات المصاب');
        console.error('Error fetching patient:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPatient();
  }, [patientId]);

  const updatePatient = useCallback(async (updates: any) => {
    if (!patientId) return null;
    try {
      setError(null);
      const updated = await updatePatientSupabase(patientId, updates);
      if (updated) {
        setPatient(updated);
      }
      return updated;
    } catch (err: any) {
      setError(err?.message || 'فشل تحديث بيانات المصاب');
      console.error('Error updating patient:', err);
      return null;
    }
  }, [patientId]);

  return { patient, isLoading, error, updatePatient };
};

// ─────────────────────────────────────────────────────────────────────
// Hook: استخدام جلسات المصاب
// ─────────────────────────────────────────────────────────────────────

export const useSessions = (patientId: string | null) => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(!!patientId);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!patientId) {
      setSessions([]);
      setIsLoading(false);
      return;
    }

    const fetchSessions = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getSessionsByPatient(patientId);
        setSessions(data);
      } catch (err: any) {
        setError(err?.message || 'فشل جلب الجلسات');
        console.error('Error fetching sessions:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSessions();
  }, [patientId]);

  const addSession = useCallback(async (sessionData: any) => {
    try {
      setError(null);
      const newSession = await addSessionSupabase({
        ...sessionData,
        patient_id: patientId,
      });
      if (newSession) {
        setSessions([newSession, ...sessions]);
      }
      return newSession;
    } catch (err: any) {
      setError(err?.message || 'فشل إضافة جلسة');
      console.error('Error adding session:', err);
      return null;
    }
  }, [patientId, sessions]);

  return { sessions, isLoading, error, addSession };
};

// ─────────────────────────────────────────────────────────────────────
// Hook: استخدام فواتير المصاب
// ─────────────────────────────────────────────────────────────────────

export const useInvoices = (patientId: string | null) => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(!!patientId);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!patientId) {
      setInvoices([]);
      setIsLoading(false);
      return;
    }

    const fetchInvoices = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getInvoicesByPatient(patientId);
        setInvoices(data);
      } catch (err: any) {
        setError(err?.message || 'فشل جلب الفواتير');
        console.error('Error fetching invoices:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvoices();
  }, [patientId]);

  return { invoices, isLoading, error, refetch: () => {} };
};

// ─────────────────────────────────────────────────────────────────────
// Hook: استخدام صور المصاب
// ─────────────────────────────────────────────────────────────────────

export const usePatientImages = (patientId: string | null) => {
  const [images, setImages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(!!patientId);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!patientId) {
      setImages([]);
      setIsLoading(false);
      return;
    }

    const fetchImages = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getPatientImages(patientId);
        setImages(data);
      } catch (err: any) {
        setError(err?.message || 'فشل جلب الصور');
        console.error('Error fetching images:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchImages();
  }, [patientId]);

  const uploadImage = useCallback(async (file: File, caption?: string) => {
    if (!patientId) return null;
    
    try {
      setIsUploading(true);
      setError(null);
      const newImage = await uploadPatientImage(patientId, file, caption);
      if (newImage) {
        setImages([newImage, ...images]);
      }
      return newImage;
    } catch (err: any) {
      setError(err?.message || 'فشل رفع الصورة');
      console.error('Error uploading image:', err);
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [patientId, images]);

  const deleteImage = useCallback((imageId: string) => {
    setImages(images.filter(img => img.id !== imageId));
  }, [images]);

  return { 
    images, 
    isLoading, 
    error, 
    isUploading,
    uploadImage,
    deleteImage,
  };
};

// ─────────────────────────────────────────────────────────────────────
// Hook: عام لأي عملية async
// ─────────────────────────────────────────────────────────────────────

export const useAsync = <T,>(
  asyncFunction: () => Promise<T>,
  immediate = true
) => {
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async () => {
    setStatus('pending');
    setData(null);
    setError(null);
    try {
      const result = await asyncFunction();
      setStatus('success');
      setData(result);
      return result;
    } catch (err: any) {
      setStatus('error');
      setError(err?.message || 'خطأ غير معروف');
      console.error('Async error:', err);
      return null;
    }
  }, [asyncFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { status, data, error, execute };
};

// ─────────────────────────────────────────────────────────────────────
// Hook: مثال على الاستخدام
// ─────────────────────────────────────────────────────────────────────

/*
// في المكون:
function PatientList() {
  const { patients, isLoading, error, refetch } = usePatients();

  if (isLoading) return <div>جاري التحميل...</div>;
  if (error) return <div>خطأ: {error}</div>;

  return (
    <div>
      {patients.map(p => (
        <div key={p.id}>{p.name}</div>
      ))}
      <button onClick={refetch}>تحديث</button>
    </div>
  );
}

// مثال آخر:
function PatientDetail({ patientId }) {
  const { patient, updatePatient } = usePatient(patientId);
  const { images, isUploading, uploadImage } = usePatientImages(patientId);

  const handleUpload = async (file: File) => {
    const image = await uploadImage(file, 'صورة جديدة');
    if (image) {
      console.log('تم رفع الصورة بنجاح');
    }
  };

  return (
    <div>
      <h1>{patient?.name}</h1>
      <input 
        type="file" 
        onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
        disabled={isUploading}
      />
      <div>
        {images.map(img => (
          <img key={img.id} src={`data:image/jpeg;base64,${img.base64}`} />
        ))}
      </div>
    </div>
  );
}
*/
