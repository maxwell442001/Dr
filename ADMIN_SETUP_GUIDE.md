# RehabPro Admin Authentication - Setup Guide

## Overview
This guide explains how to set up the admin authentication system for RehabPro with super admin capabilities using Supabase.

---

## 🚀 Quick Start

### 1. Super Admin Credentials
```
Username: superadmin
Password: 7777777
Role: super_admin
Permissions: Can change passwords for all other admins, manage admin accounts
```

### 2. Default Admin Account
```
Username: admin
Password: admin123 (change this!)
Role: admin
```

---

## 📋 SQL Setup Instructions

### Step 1: Run SQL in Supabase
1. Log in to your Supabase dashboard: https://app.supabase.com
2. Navigate to your project
3. Open **SQL Editor** from the sidebar
4. Create a new query
5. Copy the entire contents from `SUPABASE_SQL_SETUP.sql`
6. Paste into the SQL editor
7. Click **Run** (or press `Ctrl+Enter`)

### Step 2: Verify Tables Created
The following tables should now exist in your database:
- `admins` - Stores admin users
- `admin_sessions` - Tracks login sessions
- `admin_audit_logs` - Logs admin actions

---

## 💾 Database Schema

### admins Table
```sql
Column          | Type      | Description
----------------|-----------|---------------------------------------
id              | UUID      | Primary key
username        | VARCHAR   | Unique username
password_hash   | VARCHAR   | Bcrypt hashed password
email           | VARCHAR   | Email address
role            | VARCHAR   | 'super_admin' or 'admin'
is_active       | BOOLEAN   | Account status
last_login      | TIMESTAMP | Last login timestamp
created_at      | TIMESTAMP | Creation timestamp
updated_at      | TIMESTAMP | Last update timestamp
```

### admin_sessions Table
```sql
Column          | Type      | Description
----------------|-----------|---------------------------------------
id              | UUID      | Primary key
admin_id        | UUID      | Foreign key to admins
token           | VARCHAR   | Session token
ip_address      | VARCHAR   | IP address of login
user_agent      | TEXT      | Browser user agent
expires_at      | TIMESTAMP | Session expiration time
created_at      | TIMESTAMP | Creation timestamp
```

### admin_audit_logs Table
```sql
Column          | Type      | Description
----------------|-----------|---------------------------------------
id              | UUID      | Primary key
admin_id        | UUID      | Admin who performed action
action          | VARCHAR   | Action type
description     | TEXT      | Action description
affected_user_id| UUID      | User affected by action
old_values      | JSONB     | Previous values
new_values      | JSONB     | New values
created_at      | TIMESTAMP | Creation timestamp
```

---

## 🔐 Security Features

### Password Hashing
- All passwords are hashed using bcrypt
- Original passwords are never stored
- Passwords are verified using secure comparison

### Session Management
- Sessions have expiration time (default: 8 hours)
- Each session has unique token
- IP address and user agent tracked for security

### Audit Logging
- All admin actions logged
- Who changed what and when
- Affected user tracking

### Row Level Security (RLS)
- Enabled on all admin tables
- Only admins can read admin data
- Only super admins can update other admins

---

## 🔑 Key Functions (SQL)

### 1. Authenticate Admin
```sql
SELECT * FROM authenticate_admin('superadmin', '7777777');
```
Returns:
- admin_id: User's ID
- admin_username: Username
- admin_role: Role of user
- success: Boolean success status
- message: Status message

### 2. Change Admin Password (Super Admin Only)
```sql
SELECT change_admin_password(
  'admin-id-here',        -- Target admin
  'newpassword',          -- New password
  'super-admin-id-here'   -- Super admin making change
);
```

### 3. Create Admin Session
```sql
SELECT create_admin_session(
  'admin-id-here',        -- Admin ID
  'session-token',        -- Session token
  '192.168.1.1',         -- IP address
  'Mozilla/5.0...',      -- User agent
  480                     -- Duration in minutes (8 hours = 480)
);
```

### 4. Log Admin Action
```sql
SELECT log_admin_action(
  'admin-id-here',        -- Admin performing action
  'PASSWORD_CHANGED',     -- Action type
  'Changed password for admin',  -- Description
  'affected-admin-id',    -- Affected admin
  old_values,             -- Previous values (JSONB)
  new_values              -- New values (JSONB)
);
```

---

## 🖥️ TypeScript API

### Import the Admin Auth Service
```typescript
import {
  authenticateAdmin,
  createAdminSession,
  getAdmins,
  createAdmin,
  changeAdminPassword,
  deactivateAdmin,
  activateAdmin,
  saveAdminSession,
  getAdminSession,
  clearAdminSession,
  isAdminLoggedIn,
  getCurrentAdmin,
  isSuperAdmin,
} from "@/lib/admin-auth";
```

### Login Example
```typescript
const result = await authenticateAdmin('superadmin', '7777777');

if (result.success) {
  // Create session
  const sessionId = await createAdminSession(
    result.admin_id,
    token,
    ip_address,
    user_agent
  );
  
  // Save session locally
  saveAdminSession(token, admin);
  
  // Navigate to dashboard
  navigate('/');
} else {
  console.error('Login failed:', result.message);
}
```

### Change Password Example (Super Admin)
```typescript
const result = await changeAdminPassword(
  target_admin_id,
  new_password,
  current_admin_id  // Must be super admin
);

if (result.success) {
  console.log('Password changed successfully');
} else {
  console.error(result.message);
}
```

### Create Admin Example
```typescript
const result = await createAdmin(
  'newadmin',
  'securepassword',
  'admin@example.com',
  'admin'  // or 'super_admin'
);

if (result.success) {
  console.log('Admin created:', result.admin);
}
```

---

## 📱 UI Components

### 1. AdminLogin Page
Located at: `/src/pages/AdminLogin.tsx`
- Beautiful dark-luxury design
- Username and password fields
- Error handling and display
- Auto-redirect on successful login

### 2. AdminManagement Page
Located at: `/src/pages/AdminManagement.tsx`
- View all admins
- Create new admin accounts (super admin only)
- Change admin passwords (super admin only)
- Activate/deactivate accounts (super admin only)
- Audit trail display

---

## 🔗 Integration Steps

### 1. Update Router Configuration
Add these routes to your router (e.g., `main.tsx` or App.tsx):

```typescript
import AdminLogin from '@/pages/AdminLogin';
import AdminManagement from '@/pages/AdminManagement';

const routes = [
  {
    path: '/admin-login',
    element: <AdminLogin />,
  },
  {
    path: '/admin-management',
    element: <AdminManagement />,
  },
  // ... other routes
];
```

### 2. Add Protected Route Component (Optional)
Create a component to protect admin routes:

```typescript
import { Navigate } from 'react-router-dom';
import { isAdminLoggedIn, isSuperAdmin } from '@/lib/admin-auth';

function ProtectedRoute({ children, requireSuperAdmin = false }) {
  if (!isAdminLoggedIn()) {
    return <Navigate to="/admin-login" />;
  }

  if (requireSuperAdmin && !isSuperAdmin()) {
    return <Navigate to="/" />;
  }

  return children;
}

export default ProtectedRoute;
```

### 3. Use Protected Routes
```typescript
<Route
  path="/admin-management"
  element={
    <ProtectedRoute requireSuperAdmin={true}>
      <AdminManagement />
    </ProtectedRoute>
  }
/>
```

---

## 🔒 Best Practices

### For Super Admin
1. Change default password (7777777) to something secure
2. Keep super admin account secure - it has complete control
3. Regularly review audit logs for suspicious activity
4. Only grant super admin role to trusted users
5. Deactivate unused admin accounts

### For Regular Admins
1. Change your password after first login
2. Do not share login credentials
3. Logout when finished
4. Report any suspicious activity to super admin

### For Developers
1. Always use HTTPS in production
2. Never expose password hashes
3. Validate all inputs server-side
4. Use environment variables for sensitive configs
5. Regularly update the auth service

---

## 🧪 Testing

### Test Super Admin Login
```
URL: http://localhost:8080/admin-login
Username: superadmin
Password: 7777777
```

### Test Admin Creation
1. Login as super admin
2. Go to `/admin-management`
3. Click "مسؤول جديد" (Create Admin)
4. Fill in details and submit

### Test Password Change
1. Login as super admin
2. Go to `/admin-management`
3. Click "كلمة المرور" (Password) for any admin
4. Enter new password and confirm
5. Click "تحديث كلمة المرور" (Update Password)

### Test Admin Deactivation
1. Login as super admin
2. Go to `/admin-management`
3. Click "تعطيل" (Disable) for any admin
4. Admin should no longer be able to login

---

## 🆘 Troubleshooting

### Password Hash Not Working
- Ensure `pgcrypto` extension is enabled in SQL
- Check that bcrypt library is installed
- Verify SQL function is created correctly

### Sessions Not Creating
- Check admin_sessions table permissions
- Verify admin exists before creating session
- Check token is not null

### Audit Logs Not Appearing
- Ensure admin_audit_logs table exists
- Check admin_id is valid UUID
- Verify function returned successfully

### RLS Policies Blocking Access
- Login with admin account first
- Check that admin has is_active = true
- Ensure auth.uid() matches in policy

---

## 📊 SQL Maintenance

### View All Admins
```sql
SELECT id, username, email, role, is_active, last_login 
FROM admins 
ORDER BY created_at DESC;
```

### View Active Sessions
```sql
SELECT 
  s.id,
  a.username,
  s.ip_address,
  s.created_at,
  s.expires_at
FROM admin_sessions s
JOIN admins a ON s.admin_id = a.id
WHERE s.expires_at > NOW()
ORDER BY s.created_at DESC;
```

### View Audit Logs
```sql
SELECT 
  l.created_at,
  a.username,
  l.action,
  l.description
FROM admin_audit_logs l
LEFT JOIN admins a ON l.admin_id = a.id
ORDER BY l.created_at DESC
LIMIT 100;
```

### Reset Admin Password (Emergency)
```sql
UPDATE admins 
SET password_hash = crypt('newpassword', gen_salt('bf'))
WHERE username = 'admin';
```

---

## 🚀 Deployment

### Production Checklist
- [ ] Change all default passwords
- [ ] Enable HTTPS only
- [ ] Set appropriate RLS policies
- [ ] Configure IP whitelist (if needed)
- [ ] Set up email notifications for login
- [ ] Enable 2FA (if available)
- [ ] Review and archive old audit logs
- [ ] Set up monitoring and alerts
- [ ] Document backup procedures
- [ ] Plan disaster recovery

---

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/sql-syntax.html)
- [Bcrypt Best Practices](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [Session Management Guide](https://owasp.org/www-community/attacks/Session_fixation)

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review SQL logs in Supabase dashboard
3. Check browser console for errors
4. Review audit logs for suspicious activity

---

**Last Updated:** 2026-02-23
**Version:** 1.0.0
