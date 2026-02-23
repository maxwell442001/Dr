/**
 * ============================================================================
 * File Upload & Storage Service
 * ============================================================================
 * Handle file uploads, storage, and document management
 * ============================================================================
 */

import { supabase } from './supabase';

// ============================================================================
// 1. FILE UPLOAD SERVICE
// ============================================================================

export interface FileUploadOptions {
  bucketName: string;
  fileName: string;
  contentType: string;
  public?: boolean;
}

export interface UploadedFile {
  path: string;
  url: string;
  size: number;
  contentType: string;
  uploadedAt: string;
}

/**
 * Upload file to Supabase storage
 */
export async function uploadFile(
  file: File,
  options: FileUploadOptions
): Promise<UploadedFile> {
  try {
    // Validate file
    if (!file) {
      throw new Error('No file provided');
    }

    if (file.size > 50 * 1024 * 1024) {
      throw new Error('File size exceeds 50MB limit');
    }

    // Create file path with timestamp
    const timestamp = new Date().getTime();
    const fileName = `${timestamp}-${options.fileName}`;
    const filePath = `${options.bucketName}/${fileName}`;

    // Upload file
    const { data, error } = await supabase.storage
      .from(options.bucketName)
      .upload(fileName, file, {
        contentType: options.contentType,
        upsert: false,
      });

    if (error) throw error;

    // Get public URL if public
    let url = '';
    if (options.public) {
      const { data: urlData } = supabase.storage
        .from(options.bucketName)
        .getPublicUrl(fileName);
      url = urlData.publicUrl;
    }

    return {
      path: data.path,
      url,
      size: file.size,
      contentType: options.contentType,
      uploadedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
}

/**
 * Upload patient document
 */
export async function uploadPatientDocument(
  patientId: string,
  file: File,
  documentType: 'medical_record' | 'imaging' | 'prescription' | 'report'
): Promise<UploadedFile> {
  try {
    const bucketName = 'patient-documents';
    const fileName = `${patientId}/${documentType}/${file.name}`;

    const uploadedFile = await uploadFile(file, {
      bucketName,
      fileName,
      contentType: file.type,
      public: false,
    });

    // Store metadata in database
    await supabase.from('patient_documents').insert([
      {
        patient_id: patientId,
        document_type: documentType,
        document_name: file.name,
        document_url: uploadedFile.path,
        file_size: uploadedFile.size,
        uploaded_date: new Date().toISOString().split('T')[0],
      },
    ]);

    return uploadedFile;
  } catch (error) {
    console.error('Error uploading patient document:', error);
    throw error;
  }
}

/**
 * Upload patient avatar
 */
export async function uploadPatientAvatar(
  patientId: string,
  file: File
): Promise<UploadedFile> {
  try {
    const bucketName = 'patient-avatars';
    const fileName = `${patientId}/avatar.jpg`;

    const uploadedFile = await uploadFile(file, {
      bucketName,
      fileName,
      contentType: file.type || 'image/jpeg',
      public: true,
    });

    // Update patient record with avatar URL
    await supabase
      .from('patients')
      .update({ avatar_url: uploadedFile.url })
      .eq('id', patientId);

    return uploadedFile;
  } catch (error) {
    console.error('Error uploading patient avatar:', error);
    throw error;
  }
}

/**
 * Upload assessment report PDF
 */
export async function uploadAssessmentReport(
  patientId: string,
  assessmentId: string,
  file: File
): Promise<UploadedFile> {
  try {
    const bucketName = 'assessment-reports';
    const fileName = `${patientId}/${assessmentId}/${file.name}`;

    const uploadedFile = await uploadFile(file, {
      bucketName,
      fileName,
      contentType: file.type || 'application/pdf',
      public: false,
    });

    return uploadedFile;
  } catch (error) {
    console.error('Error uploading assessment report:', error);
    throw error;
  }
}

// ============================================================================
// 2. FILE DOWNLOAD & RETRIEVAL
// ============================================================================

/**
 * Download file from storage
 */
export async function downloadFile(
  bucketName: string,
  filePath: string
): Promise<Blob> {
  try {
    const { data, error } = await supabase.storage
      .from(bucketName)
      .download(filePath);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error downloading file:', error);
    throw error;
  }
}

/**
 * Get public URL for file
 */
export function getPublicFileUrl(
  bucketName: string,
  filePath: string
): string {
  const { data } = supabase.storage
    .from(bucketName)
    .getPublicUrl(filePath);

  return data.publicUrl;
}

/**
 * Get signed URL (for private files)
 */
export async function getSignedUrl(
  bucketName: string,
  filePath: string,
  expiresIn: number = 3600
): Promise<string> {
  try {
    const { data, error } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(filePath, expiresIn);

    if (error) throw error;
    return data.signedUrl;
  } catch (error) {
    console.error('Error getting signed URL:', error);
    throw error;
  }
}

/**
 * List files in patient folder
 */
export async function listPatientDocuments(patientId: string) {
  try {
    const { data, error } = await supabase.storage
      .from('patient-documents')
      .list(`${patientId}/`, {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' },
      });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error listing patient documents:', error);
    throw error;
  }
}

// ============================================================================
// 3. FILE DELETION
// ============================================================================

/**
 * Delete file from storage
 */
export async function deleteFile(
  bucketName: string,
  filePath: string
): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(bucketName)
      .remove([filePath]);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
}

/**
 * Delete patient document
 */
export async function deletePatientDocument(
  documentId: string,
  filePath: string
): Promise<boolean> {
  try {
    // Delete from storage
    await deleteFile('patient-documents', filePath);

    // Delete from database
    await supabase
      .from('patient_documents')
      .delete()
      .eq('id', documentId);

    return true;
  } catch (error) {
    console.error('Error deleting patient document:', error);
    throw error;
  }
}

/**
 * Delete patient avatar
 */
export async function deletePatientAvatar(patientId: string): Promise<boolean> {
  try {
    // Delete from storage
    await deleteFile('patient-avatars', `${patientId}/avatar.jpg`);

    // Update patient record
    await supabase
      .from('patients')
      .update({ avatar_url: null })
      .eq('id', patientId);

    return true;
  } catch (error) {
    console.error('Error deleting patient avatar:', error);
    throw error;
  }
}

// ============================================================================
// 4. BULK OPERATIONS
// ============================================================================

/**
 * Bulk delete files
 */
export async function bulkDeleteFiles(
  bucketName: string,
  filePaths: string[]
): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(bucketName)
      .remove(filePaths);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error bulk deleting files:', error);
    throw error;
  }
}

/**
 * Move file to different location
 */
export async function moveFile(
  bucketName: string,
  fromPath: string,
  toPath: string
): Promise<boolean> {
  try {
    // Download file
    const file = await downloadFile(bucketName, fromPath);

    // Upload to new location
    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(toPath, file);

    if (uploadError) throw uploadError;

    // Delete original
    await deleteFile(bucketName, fromPath);

    return true;
  } catch (error) {
    console.error('Error moving file:', error);
    throw error;
  }
}

// ============================================================================
// 5. FILE VALIDATION
// ============================================================================

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  extension?: string;
  size?: number;
}

/**
 * Validate file type
 */
export function validateFileType(
  file: File,
  allowedTypes: string[]
): FileValidationResult {
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed`,
    };
  }

  return {
    valid: true,
    extension: file.name.split('.').pop(),
    size: file.size,
  };
}

/**
 * Validate file size
 */
export function validateFileSize(
  file: File,
  maxSizeInMB: number
): FileValidationResult {
  const maxBytes = maxSizeInMB * 1024 * 1024;

  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `File size exceeds ${maxSizeInMB}MB limit`,
    };
  }

  return {
    valid: true,
    size: file.size,
  };
}

/**
 * Validate image dimensions
 */
export function validateImageDimensions(
  img: HTMLImageElement,
  minWidth: number,
  minHeight: number,
  maxWidth: number,
  maxHeight: number
): FileValidationResult {
  if (
    img.width < minWidth ||
    img.height < minHeight ||
    img.width > maxWidth ||
    img.height > maxHeight
  ) {
    return {
      valid: false,
      error: `Image dimensions must be between ${minWidth}x${minHeight} and ${maxWidth}x${maxHeight}`,
    };
  }

  return {
    valid: true,
    size: img.width * img.height,
  };
}

// ============================================================================
// 6. FILE UTILITIES
// ============================================================================

/**
 * Generate human-readable file size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Get file extension
 */
export function getFileExtension(fileName: string): string {
  return fileName.split('.').pop()?.toLowerCase() || '';
}

/**
 * Get file mime type
 */
export function getFileMimeType(extension: string): string {
  const mimeTypes: Record<string, string> = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    txt: 'text/plain',
    zip: 'application/zip',
  };

  return mimeTypes[extension] || 'application/octet-stream';
}

/**
 * Check if file is image
 */
export function isImageFile(fileName: string): boolean {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
  return imageExtensions.includes(getFileExtension(fileName));
}

/**
 * Check if file is document
 */
export function isDocumentFile(fileName: string): boolean {
  const docExtensions = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'];
  return docExtensions.includes(getFileExtension(fileName));
}

// ============================================================================
// 7. STORAGE MANAGEMENT
// ============================================================================

/**
 * Get bucket storage info
 */
export async function getBucketStorageInfo(bucketName: string) {
  try {
    const { data, error } = await supabase.storage.listBuckets();

    if (error) throw error;

    const bucket = data?.find((b) => b.name === bucketName);
    return bucket;
  } catch (error) {
    console.error('Error getting bucket info:', error);
    throw error;
  }
}

/**
 * Create backup of patient documents
 */
export async function backupPatientDocuments(
  patientId: string
): Promise<{ files: any[]; timestamp: string }> {
  try {
    const files = await listPatientDocuments(patientId);

    // Create backup metadata
    const backup = {
      files,
      timestamp: new Date().toISOString(),
      patientId,
    };

    // Save backup info
    localStorage.setItem(
      `patient-backup-${patientId}`,
      JSON.stringify(backup)
    );

    return backup;
  } catch (error) {
    console.error('Error creating backup:', error);
    throw error;
  }
}
