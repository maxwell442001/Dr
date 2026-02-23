# RehabPro Admin System - Complete SQL Reference

## Quick Copy-Paste SQL Commands

### 1. ENABLE REQUIRED EXTENSION
```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
```

### 2. CREATE TABLES

#### Admins Table
```sql
CREATE TABLE IF NOT EXISTS public.admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admins_username ON public.admins(username);
CREATE INDEX idx_admins_role ON public.admins(role);
```

#### Admin Sessions Table
```sql
CREATE TABLE IF NOT EXISTS public.admin_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID NOT NULL REFERENCES public.admins(id) ON DELETE CASCADE,
  token VARCHAR(500) NOT NULL UNIQUE,
  ip_address VARCHAR(45),
  user_agent TEXT,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_sessions_admin_id ON public.admin_sessions(admin_id);
CREATE INDEX idx_admin_sessions_token ON public.admin_sessions(token);
```

#### Admin Audit Logs Table
```sql
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID REFERENCES public.admins(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL,
  description TEXT,
  affected_user_id UUID,
  old_values JSONB,
  new_values JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_admin_id ON public.admin_audit_logs(admin_id);
CREATE INDEX idx_audit_logs_created_at ON public.admin_audit_logs(created_at);
```

### 3. CREATE FUNCTIONS

#### Hash Password Function
```sql
CREATE OR REPLACE FUNCTION public.hash_password(password TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN crypt(password, gen_salt('bf'));
END;
$$ LANGUAGE plpgsql IMMUTABLE;
```

#### Verify Password Function
```sql
CREATE OR REPLACE FUNCTION public.verify_admin_password(provided_password TEXT, stored_hash TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN stored_hash = crypt(provided_password, stored_hash);
END;
$$ LANGUAGE plpgsql IMMUTABLE;
```

#### Authenticate Admin Function
```sql
CREATE OR REPLACE FUNCTION public.authenticate_admin(username_input VARCHAR, password_input TEXT)
RETURNS TABLE (
  admin_id UUID,
  admin_username VARCHAR,
  admin_role VARCHAR,
  success BOOLEAN,
  message TEXT
) AS $$
DECLARE
  v_admin_id UUID;
  v_password_hash VARCHAR;
  v_role VARCHAR;
  v_is_active BOOLEAN;
  v_password_valid BOOLEAN;
BEGIN
  SELECT id, password_hash, role, is_active 
  INTO v_admin_id, v_password_hash, v_role, v_is_active
  FROM public.admins 
  WHERE username = username_input;
  
  IF v_admin_id IS NULL THEN
    RETURN QUERY SELECT NULL::UUID, username_input, NULL::VARCHAR, FALSE, 'Admin not found'::TEXT;
    RETURN;
  END IF;
  
  IF NOT v_is_active THEN
    RETURN QUERY SELECT v_admin_id, username_input, v_role, FALSE, 'Admin account is inactive'::TEXT;
    RETURN;
  END IF;
  
  v_password_valid := v_password_hash = crypt(password_input, v_password_hash);
  
  IF v_password_valid THEN
    RETURN QUERY SELECT v_admin_id, username_input, v_role, TRUE, 'Login successful'::TEXT;
  ELSE
    RETURN QUERY SELECT v_admin_id, username_input, v_role, FALSE, 'Invalid password'::TEXT;
  END IF;
END;
$$ LANGUAGE plpgsql;
```

#### Create Admin Session Function
```sql
CREATE OR REPLACE FUNCTION public.create_admin_session(
  admin_id UUID,
  token VARCHAR,
  ip_address VARCHAR,
  user_agent TEXT,
  duration_minutes INT DEFAULT 60
)
RETURNS UUID AS $$
DECLARE
  session_id UUID;
BEGIN
  INSERT INTO public.admin_sessions (admin_id, token, ip_address, user_agent, expires_at)
  VALUES (admin_id, token, ip_address, user_agent, NOW() + (duration_minutes || ' minutes')::INTERVAL)
  RETURNING id INTO session_id;
  
  UPDATE public.admins SET last_login = CURRENT_TIMESTAMP WHERE id = admin_id;
  
  RETURN session_id;
END;
$$ LANGUAGE plpgsql;
```

#### Change Admin Password Function (Super Admin Only)
```sql
CREATE OR REPLACE FUNCTION public.change_admin_password(
  target_admin_id UUID,
  new_password TEXT,
  changer_admin_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  is_super_admin BOOLEAN;
BEGIN
  SELECT role = 'super_admin' INTO is_super_admin FROM public.admins WHERE id = changer_admin_id;
  
  IF NOT is_super_admin THEN
    RAISE EXCEPTION 'Only super admin can change passwords';
  END IF;
  
  UPDATE public.admins 
  SET password_hash = crypt(new_password, gen_salt('bf')),
      updated_at = CURRENT_TIMESTAMP
  WHERE id = target_admin_id;
  
  PERFORM public.log_admin_action(
    changer_admin_id,
    'PASSWORD_CHANGED',
    'Admin password changed',
    target_admin_id
  );
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
```

#### Log Admin Action Function
```sql
CREATE OR REPLACE FUNCTION public.log_admin_action(
  admin_id UUID,
  action VARCHAR,
  description TEXT,
  affected_user_id UUID DEFAULT NULL,
  old_values JSONB DEFAULT NULL,
  new_values JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO public.admin_audit_logs (admin_id, action, description, affected_user_id, old_values, new_values)
  VALUES (admin_id, action, description, affected_user_id, old_values, new_values)
  RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$ LANGUAGE plpgsql;
```

### 4. ENABLE ROW LEVEL SECURITY

```sql
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Allow admins to read admin data
CREATE POLICY "allow_admin_read" ON public.admins
  FOR SELECT
  USING (TRUE);

-- Policy: Allow super_admin to update any admin
CREATE POLICY "allow_super_admin_update" ON public.admins
  FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.admins 
    WHERE id = auth.uid() AND role = 'super_admin'
  ));

-- Policy: Allow admins to read their own sessions
CREATE POLICY "allow_admin_read_own_sessions" ON public.admin_sessions
  FOR SELECT
  USING (admin_id = auth.uid());

-- Policy: Allow inserts to audit logs
CREATE POLICY "allow_audit_log_insert" ON public.admin_audit_logs
  FOR INSERT
  WITH CHECK (TRUE);
```

### 5. INSERT SUPER ADMIN USER

**Super Admin (Password: 7777777)**
```sql
INSERT INTO public.admins (username, password_hash, email, role, is_active)
VALUES (
  'superadmin',
  crypt('7777777', gen_salt('bf')),
  'superadmin@rehab-pro.local',
  'super_admin',
  TRUE
)
ON CONFLICT (username) DO NOTHING;
```

**Regular Admin (Password: admin123) - CHANGE THIS!**
```sql
INSERT INTO public.admins (username, password_hash, email, role, is_active)
VALUES (
  'admin',
  crypt('admin123', gen_salt('bf')),
  'admin@rehab-pro.local',
  'admin',
  TRUE
)
ON CONFLICT (username) DO NOTHING;
```

---

## SQL Usage Examples

### Login Admin
```sql
SELECT * FROM public.authenticate_admin('superadmin', '7777777');
```

**Expected Response:**
```
admin_id              | admin-uuid-here
admin_username       | superadmin
admin_role           | super_admin
success              | TRUE
message              | Login successful
```

### Get All Admins
```sql
SELECT id, username, email, role, is_active, last_login, created_at 
FROM public.admins 
ORDER BY created_at DESC;
```

### Create New Admin Session
```sql
SELECT public.create_admin_session(
  'admin-uuid-here',
  'session-token-here',
  '192.168.1.100',
  'Mozilla/5.0 Windows...',
  480
);
```

### Change Admin Password
```sql
SELECT public.change_admin_password(
  'target-admin-uuid',
  'newpassword123',
  'superadmin-uuid-here'
);
```

### View Active Sessions
```sql
SELECT 
  s.id,
  s.admin_id,
  a.username,
  s.ip_address,
  s.created_at,
  s.expires_at,
  s.expires_at > NOW() AS is_valid
FROM public.admin_sessions s
JOIN public.admins a ON s.admin_id = a.id
WHERE s.expires_at > NOW()
ORDER BY s.created_at DESC;
```

### View Audit Logs
```sql
SELECT 
  l.created_at,
  a.username,
  l.action,
  l.description,
  l.affected_user_id,
  l.old_values,
  l.new_values
FROM public.admin_audit_logs l
LEFT JOIN public.admins a ON l.admin_id = a.id
ORDER BY l.created_at DESC
LIMIT 50;
```

### Deactivate Admin
```sql
UPDATE public.admins 
SET is_active = FALSE, updated_at = CURRENT_TIMESTAMP
WHERE id = 'admin-uuid-here';
```

### Activate Admin
```sql
UPDATE public.admins 
SET is_active = TRUE, updated_at = CURRENT_TIMESTAMP
WHERE id = 'admin-uuid-here';
```

### Delete Admin (Careful!)
```sql
DELETE FROM public.admins WHERE id = 'admin-uuid-here';
```

### Clean Up Expired Sessions
```sql
DELETE FROM public.admin_sessions 
WHERE expires_at < NOW();
```

---

## Verification Queries

### Check if Tables Exist
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('admins', 'admin_sessions', 'admin_audit_logs');
```

### Check if Functions Exist
```sql
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
  AND routine_name LIKE 'auth%' OR routine_name LIKE '%admin%';
```

### Check if Indexes Exist
```sql
SELECT indexname 
FROM pg_indexes 
WHERE schemaname = 'public' 
  AND tablename IN ('admins', 'admin_sessions', 'admin_audit_logs');
```

### Check RLS Policies
```sql
SELECT tablename, policyname, qual, qual_with_check 
FROM pg_policies 
WHERE schemaname = 'public';
```

### Count All Admins
```sql
SELECT COUNT(*) as total_admins FROM public.admins;
```

### Count Active Sessions
```sql
SELECT COUNT(*) as active_sessions 
FROM public.admin_sessions 
WHERE expires_at > NOW();
```

### Get Latest Audit Log
```sql
SELECT * FROM public.admin_audit_logs 
ORDER BY created_at DESC 
LIMIT 10;
```

---

## Troubleshooting Queries

### Check if Super Admin Exists
```sql
SELECT * FROM public.admins WHERE role = 'super_admin' AND is_active = TRUE;
```

### Find Admin by Username
```sql
SELECT * FROM public.admins WHERE username = 'superadmin';
```

### Check Failed Login Attempts
```sql
SELECT COUNT(*) as failed_attempts, ip_address 
FROM admin_audit_logs 
WHERE action = 'FAILED_LOGIN' 
  AND created_at > NOW() - INTERVAL '1 hour' 
GROUP BY ip_address;
```

### Get Last 10 Admin Actions
```sql
SELECT 
  created_at,
  (SELECT username FROM admins WHERE id = admin_id) as admin_name,
  action,
  description
FROM admin_audit_logs
ORDER BY created_at DESC
LIMIT 10;
```

### Verify Password Hash Works
```sql
SELECT 
  username,
  password_hash,
  password_hash = crypt('7777777', password_hash) as is_password_correct
FROM admins 
WHERE username = 'superadmin';
```

---

## Database Backup

### Backup Command
```bash
pg_dump -U postgres -h localhost -d rehab_pro > backup.sql
```

### Restore Command
```bash
psql -U postgres -h localhost -d rehab_pro < backup.sql
```

---

**Generated:** 2026-02-23
**Version:** 1.0.0
