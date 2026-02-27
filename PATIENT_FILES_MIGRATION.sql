-- ============================================================================
-- Patient Files Table Migration
-- ============================================================================
-- This SQL script creates the patient_files table to support multi-file
-- uploads (PDFs, images, screenshots, etc.) for injury documentation
-- ============================================================================

-- Create patient_files table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.patient_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  base64 TEXT,
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100),
  file_size INTEGER,
  file_type VARCHAR(50) DEFAULT 'other', -- 'image', 'pdf', 'other'
  caption TEXT,
  storage_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_files_patient_id ON public.patient_files(patient_id);
CREATE INDEX IF NOT EXISTS idx_files_date ON public.patient_files(date);
CREATE INDEX IF NOT EXISTS idx_files_type ON public.patient_files(file_type);

-- Enable Row Level Security
ALTER TABLE public.patient_files ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "allow_authenticated_read_files" ON public.patient_files;
DROP POLICY IF EXISTS "allow_authenticated_insert_files" ON public.patient_files;
DROP POLICY IF EXISTS "allow_authenticated_update_files" ON public.patient_files;
DROP POLICY IF EXISTS "allow_authenticated_delete_files" ON public.patient_files;

-- Policy: Allow authenticated users to read files
CREATE POLICY "allow_authenticated_read_files" ON public.patient_files
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Allow authenticated users to insert files
CREATE POLICY "allow_authenticated_insert_files" ON public.patient_files
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Allow authenticated users to update files
CREATE POLICY "allow_authenticated_update_files" ON public.patient_files
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Allow authenticated users to delete files
CREATE POLICY "allow_authenticated_delete_files" ON public.patient_files
  FOR DELETE
  TO authenticated
  USING (true);

-- Add trigger to update updated_at timestamp
DROP TRIGGER IF EXISTS update_patient_files_timestamp ON public.patient_files;
CREATE TRIGGER update_patient_files_timestamp
  BEFORE UPDATE ON public.patient_files
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();

-- ============================================================================
-- Storage Bucket for Patient Files (Optional - for storing files in S3)
-- ============================================================================
-- Uncomment the following section if you want to use Supabase Storage

-- CREATE BUCKET IF NOT EXISTS patient_files (
--   name: 'patient_files',
--   public: false,
--   allowed_mime_types: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'],
--   file_size_limit: 10485760 -- 10MB
-- );

-- ============================================================================
-- End of Migration
-- ============================================================================
