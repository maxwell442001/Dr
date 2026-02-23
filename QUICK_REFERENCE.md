# RehabPro Admin System - Quick Reference Card

## 🚀 Quick Start (5 Minutes)

### 1️⃣ Run SQL Setup
- Open Supabase dashboard → SQL Editor
- Paste `SUPABASE_SQL_SETUP.sql`
- Click Run

### 2️⃣ Verify Tables
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_name IN ('admins', 'admin_sessions', 'admin_audit_logs');
```

### 3️⃣ Add Routes to App
```typescript
import AdminLogin from '@/pages/AdminLogin';
import AdminManagement from '@/pages/AdminManagement';

// Add to your routes:
{ path: '/admin-login', element: <AdminLogin /> }
{ path: '/admin-management', element: <AdminManagement /> }
```

### 4️⃣ Test Login
Visit: `http://localhost:8080/admin-login`
```
Username: superadmin
Password: 7777777
```

### 5️⃣ Manage Admins
Visit: `http://localhost:8080/admin-management`
(Must be logged in as super admin)

---

## 🔑 Credentials Cheat Sheet

| User | Username | Password | Role | Can Do |
|------|----------|----------|------|--------|
| Super Admin | superadmin | 7777777 | Super Admin | Everything |
| Admin | admin | admin123 | Admin | View (limited) |

---

## 📁 Files Reference

| File | Purpose | Action |
|------|---------|--------|
| `SUPABASE_SQL_SETUP.sql` | Database schema | Run in Supabase SQL Editor |
| `src/lib/admin-auth.ts` | Auth service | Import in components |
| `src/pages/AdminLogin.tsx` | Login page | Add to routes |
| `src/pages/AdminManagement.tsx` | Admin panel | Add to routes |
| `GETTING_STARTED.md` | Setup guide | Read first |
| `ADMIN_SETUP_GUIDE.md` | Detailed guide | Reference |
| `SQL_REFERENCE.md` | SQL commands | Copy-paste SQL |

---

## 🎯 Common Tasks

### Login as Super Admin
```typescript
import { authenticateAdmin } from '@/lib/admin-auth';

const result = await authenticateAdmin('superadmin', '7777777');
if (result.success) {
  // Logged in!
}
```

### Create New Admin
```typescript
import { createAdmin } from '@/lib/admin-auth';

await createAdmin('newadmin', 'password123', 'admin@example.com', 'admin');
```

### Change Admin Password (Super Admin Only)
```typescript
import { changeAdminPassword } from '@/lib/admin-auth';

await changeAdminPassword(targetAdminId, 'newpassword', superAdminId);
```

### Check Login Status
```typescript
import { isAdminLoggedIn, isSuperAdmin } from '@/lib/admin-auth';

if (isAdminLoggedIn()) {
  if (isSuperAdmin()) {
    // Show admin management
  } else {
    // Show limited dashboard
  }
}
```

### Logout
```typescript
import { clearAdminSession } from '@/lib/admin-auth';

clearAdminSession();
window.location.href = '/admin-login';
```

---

## 🗄️ Database Tables

### admins
```
id | username | password_hash | email | role | is_active | last_login | created_at
```

### admin_sessions
```
id | admin_id | token | ip_address | user_agent | expires_at | created_at
```

### admin_audit_logs
```
id | admin_id | action | description | affected_user_id | old_values | new_values | created_at
```

---

## 🔒 Security Checklist

- [ ] Run SQL setup in Supabase
- [ ] Change superadmin password from 7777777
- [ ] Test login/logout
- [ ] Create your first admin
- [ ] Test password change
- [ ] Check audit logs
- [ ] Review RLS policies
- [ ] Set up HTTPS (production)
- [ ] Test with different admin role

---

## 🆘 Troubleshooting

| Problem | Solution |
|---------|----------|
| Can't login | Check SQL ran successfully, verify tables exist |
| Password wrong | Reset using SQL: `UPDATE admins SET password_hash = crypt(...) WHERE username = 'superadmin'` |
| Routes not found | Add routes to your main router config |
| Table doesn't exist | Run `SUPABASE_SQL_SETUP.sql` again |
| Permission denied | Check RLS policies, ensure user is authenticated |

---

## 📊 SQL Queries Cheat Sheet

### Get All Admins
```sql
SELECT username, email, role, is_active FROM admins;
```

### Login
```sql
SELECT * FROM authenticate_admin('superadmin', '7777777');
```

### Create Session
```sql
SELECT create_admin_session('admin-id', 'token', '192.168.1.1', 'user-agent', 480);
```

### Change Password
```sql
SELECT change_admin_password('target-id', 'newpass', 'super-admin-id');
```

### View Audit Log
```sql
SELECT created_at, admin_id, action, description FROM admin_audit_logs LIMIT 20;
```

### Deactivate Admin
```sql
UPDATE admins SET is_active = FALSE WHERE username = 'admin';
```

### Activate Admin
```sql
UPDATE admins SET is_active = TRUE WHERE username = 'admin';
```

---

## 🌐 URLs

| URL | Purpose | Auth Required |
|-----|---------|---|
| `/admin-login` | Login page | ❌ No |
| `/admin-management` | Admin panel | ✅ Yes (Super Admin) |
| `/` | Dashboard | ✅ Yes |

---

## 💡 Tips & Tricks

1. **Import needed functions:**
   ```typescript
   import { 
     authenticateAdmin, 
     getCurrentAdmin, 
     isSuperAdmin 
   } from '@/lib/admin-auth';
   ```

2. **Protect routes:**
   ```typescript
   if (!isAdminLoggedIn()) return <Navigate to="/admin-login" />;
   ```

3. **Show admin info:**
   ```typescript
   const admin = getCurrentAdmin();
   console.log(admin.username, admin.role);
   ```

4. **Check permissions:**
   ```typescript
   if (isSuperAdmin()) {
     // Show management buttons
   }
   ```

5. **Session duration:**
   ```typescript
   // Default 8 hours = 480 minutes
   // Can change in admin-auth.ts
   ```

---

## 📱 UI Components Location

| Component | File | Features |
|-----------|------|----------|
| Login | `AdminLogin.tsx` | Form, validation, dark theme |
| Management | `AdminManagement.tsx` | Table, create, delete, password |

---

## 🎨 Design System Used

- **Font:** Cairo (display), Tajawal (body)
- **Theme:** Dark luxury (#080C16 background)
- **Accent:** Gold (#C8A84B)
- **Direction:** RTL (Arabic support)
- **Icons:** Lucide React

---

## ✅ Feature Checklist

- ✅ Super admin login with 7777777
- ✅ Create admin accounts
- ✅ Change admin passwords
- ✅ Activate/Deactivate accounts
- ✅ Session tracking
- ✅ Audit logging
- ✅ Beautiful UI
- ✅ SQL functions
- ✅ TypeScript service
- ✅ Documentation

---

## 📞 Support Resources

| Need | Look At |
|------|---------|
| Quick setup | `GETTING_STARTED.md` |
| Detailed guide | `ADMIN_SETUP_GUIDE.md` |
| SQL commands | `SQL_REFERENCE.md` |
| Overview | `IMPLEMENTATION_SUMMARY.md` |
| Code reference | `src/lib/admin-auth.ts` |

---

## 🚀 Next Actions

1. Run SQL setup → `SUPABASE_SQL_SETUP.sql`
2. Add routes → Update your router config
3. Test login → Visit `/admin-login`
4. Create admin → Use admin management page
5. Change password → Super admin can change any password

---

## 📋 Session Details

- **Duration:** 480 minutes (8 hours)
- **Token:** Generated with UUID + timestamp
- **Expiration:** Auto-checks on every API call
- **Tracking:** IP address + user agent stored
- **Cleanup:** Expired sessions auto-cleaned

---

## 🔐 Password Requirements

- **Minimum length:** 6 characters
- **Hashing:** Bcrypt with salt
- **Comparison:** Secure constant-time comparison
- **Reset:** Super admin only

---

## 📊 Database Statistics

- **Tables:** 3 (admins, sessions, logs)
- **Indexes:** 5 (for fast queries)
- **Functions:** 6 (auth & utils)
- **RLS Policies:** 4 (security)
- **Default Accounts:** 2 (super + regular)

---

**Quick Reference Card - Keep This Handy! 📌**

For detailed information, see the full guides. For quick setup, follow GETTING_STARTED.md
