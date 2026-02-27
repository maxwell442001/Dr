# Multi-File Upload Feature for Injury Forms

## Overview
This feature allows you to upload multiple files (PDFs, photos, screenshots, PNG, JPG) when adding a new injury/patient record in the "إضافة إصابة جديدة" form.

## Supported File Types
- **PDF documents** (.pdf)
- **Images**: 
  - PNG (.png)
  - JPG/JPEG (.jpg, .jpeg)
  - GIF (.gif)
  - WebP (.webp)
  - HEIC/HEIF (.heic, .heif)

## Features

### 1. Drag & Drop Upload
- Click on the upload area or drag and drop files directly
- Multiple files can be selected at once
- Visual feedback when files are selected

### 2. File Preview
- Each uploaded file is displayed with:
  - File icon (📄 for PDF, 🖼️ for images)
  - File name
  - File size in KB
- Remove individual files using the 🗑️ إزالة button

### 3. Validation
- Automatic validation of file types
- Error message if unsupported file types are selected
- Success toast notifications for successful uploads

## How to Use

### In the Add Patient Form:
1. Navigate to "إضافة مصاب جديد" (Add New Patient)
2. Fill in the patient's basic information
3. Scroll to the "ملفات الإصابة (صور، تقارير، أشعة)" section
4. Click on the upload area or drag and drop files
5. Select multiple files (PDFs, images, etc.)
6. Review uploaded files in the preview grid
7. Remove any unwanted files using the remove button
8. Submit the form

## Technical Implementation

### Frontend Changes
**File: `src/pages/AddPatient.tsx`**
- Added `selectedFiles` state to store multiple files
- Added `handleMultiFileSelect()` for processing multiple file uploads
- Added `handleRemoveFile()` for removing individual files
- Added `getFileIcon()` for displaying appropriate file icons
- Updated `handleSubmit()` to upload all selected files

### Backend Changes
**File: `src/lib/db.ts`**
- Added `PatientFile` interface for file metadata
- Updated `DB` interface to include `files` array
- Added `addPatientFile()` function to store files
- Added `getPatientFiles()` function to retrieve all files
- Added `getPatientFilesByType()` function to filter by type
- Added `deletePatientFile()` function to remove files

**File: `src/lib/supabase-client.ts`**
- Added `uploadPatientFile()` for Supabase storage
- Added `getPatientFiles()` for retrieving files from Supabase
- Added `deletePatientFile()` for removing files from Supabase

### Database Schema
**File: `PATIENT_FILES_MIGRATION.sql`**
```sql
CREATE TABLE public.patient_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  base64 TEXT,
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100),
  file_size INTEGER,
  file_type VARCHAR(50) DEFAULT 'other',
  caption TEXT,
  storage_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Database Setup

### For Supabase Users:
Run the migration script in your Supabase SQL Editor:
```bash
# Open Supabase Dashboard
# Go to SQL Editor
# Copy and paste contents of PATIENT_FILES_MIGRATION.sql
# Run the script
```

### For Local Storage Users:
No additional setup required - files are automatically stored in localStorage.

## File Storage

### Local Storage (Default)
- Files are stored as base64 strings in localStorage
- Suitable for small to medium file sizes
- Limited by browser localStorage quota (typically 5-10MB)

### Supabase Storage (Optional)
- Files can be stored in Supabase database
- Better for production use
- Supports larger file sizes
- Enables file access across devices

## API Functions

### Add a File
```typescript
import { addPatientFile } from '@/lib/db';

addPatientFile(
  patientId,      // Patient UUID
  file,           // File object
  base64Data,     // Base64 encoded file data
  caption         // Optional caption
);
```

### Get All Files
```typescript
import { getPatientFiles } from '@/lib/db';

const files = getPatientFiles(patientId);
```

### Get Files by Type
```typescript
import { getPatientFilesByType } from '@/lib/db';

const images = getPatientFilesByType(patientId, 'image');
const pdfs = getPatientFilesByType(patientId, 'pdf');
```

### Delete a File
```typescript
import { deletePatientFile } from '@/lib/db';

deletePatientFile(fileId);
```

## Best Practices

1. **File Size**: Keep files under 5MB for optimal performance
2. **File Naming**: Use descriptive file names for easy identification
3. **Cleanup**: Remove unnecessary files to save storage space
4. **Backup**: Regularly backup patient files if using local storage

## Future Enhancements

Potential improvements for future versions:
- File compression for images
- Image preview modal
- File reordering
- Batch file deletion
- File search functionality
- Cloud storage integration (AWS S3, Google Cloud Storage)

## Troubleshooting

### Issue: Files not uploading
- Check browser console for errors
- Verify file type is supported
- Ensure sufficient storage space

### Issue: "File too large" error
- Compress images before uploading
- Consider using Supabase storage for larger files
- Split large PDFs into smaller files

### Issue: Files not persisting
- For localStorage: Check browser storage limits
- For Supabase: Verify database connection
- Clear browser cache and try again

## Support

For issues or questions, please refer to the main documentation or contact the development team.
