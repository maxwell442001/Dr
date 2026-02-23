# RehabPro Admin System - Getting Started

## 📝 Summary

I've created a complete admin authentication and management system for RehabPro with the following:

### What's Included:
1. **Super Admin Account** with password `7777777`
2. **Admin Tables** in Supabase (admins, sessions, audit logs)
3. **Authentication Functions** (login, password change, session management)
4. **UI Components** (Login page, Admin Management page)
5. **TypeScript Service** for admin operations
6. **Complete Documentation** and SQL reference

---

## 🚀 Quick Setup (5 Steps)

### Step 1: Run SQL in Supabase
1. Go to: https://app.supabase.com
2. Open your project
3. Go to **SQL Editor** → **New query**
4. Copy-paste contents from `SUPABASE_SQL_SETUP.sql`
5. Click **Run**

### Step 2: Verify Tables Created
Run this in SQL Editor to confirm:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('admins', 'admin_sessions', 'admin_audit_logs');
```

Should return 3 tables.

### Step 3: Add Routes to Your App
In your router config (`main.tsx` or `App.tsx`):

```typescript
import AdminLogin from '@/pages/AdminLogin';
import AdminManagement from '@/pages/AdminManagement';

// Add to routes:
{
  path: '/admin-login',
  element: <AdminLogin />,
},
{
  path: '/admin-management',
  element: <AdminManagement />,
}
```

### Step 4: Test Login
1. Go to: `http://localhost:8080/admin-login`
2. Username: `superadmin`
3. Password: `7777777`
4. Click Login

### Step 5: Create New Admins
1. Login as super admin
2. Go to: `http://localhost:8080/admin-management`
3. Click "مسؤول جديد" (Create Admin)
4. Fill in details and submit

---

## 🔑 Default Credentials

### Super Admin
```
Username: superadmin
Password: 7777777
Role: Super Admin
Can: Change any password, manage admins
```

### Regular Admin
```
Username: admin
Password: admin123
Role: Admin
Can: View patient data (depends on implementation)
```

---

## 📁 Files Created

| File | Purpose |
|------|---------|
| `SUPABASE_SQL_SETUP.sql` | SQL to create all tables and functions |
| `src/lib/admin-auth.ts` | TypeScript service for admin operations |
| `src/pages/AdminLogin.tsx` | Beautiful login page |
| `src/pages/AdminManagement.tsx` | Admin management dashboard |
| `ADMIN_SETUP_GUIDE.md` | Detailed setup guide |
| `SQL_REFERENCE.md` | SQL commands reference |
| `GETTING_STARTED.md` | This file |

---

## 🔐 Key Features

✅ Super admin can change any admin's password
✅ Admin accounts can be activated/deactivated
✅ Session tracking with expiration
✅ Audit logging of all admin actions
✅ Secure password hashing with bcrypt
✅ Beautiful dark-luxury UI matching your dashboard
✅ Row-level security on database
✅ TypeScript support

---

## 💻 API Functions

### Authentication
```typescript
// Login
const result = await authenticateAdmin(username, password);

// Save session
saveAdminSession(token, admin);

// Check if logged in
if (isAdminLoggedIn()) { ... }

// Get current admin
const admin = getCurrentAdmin();

// Check if super admin
if (isSuperAdmin()) { ... }
```

### Admin Management
```typescript
// Get all admins
const admins = await getAdmins();

// Create new admin
await createAdmin(username, password, email, role);

// Change password (super admin only)
await changeAdminPassword(targetAdminId, newPassword, superAdminId);

// Deactivate admin
await deactivateAdmin(adminId);

// Activate admin
await activateAdmin(adminId);
```

---

## 🔗 Useful Links

- **Login Page:** `/admin-login`
- **Admin Management:** `/admin-management`
- **Supabase Dashboard:** https://app.supabase.com
- **SQL Reference:** See `SQL_REFERENCE.md`
- **Full Setup Guide:** See `ADMIN_SETUP_GUIDE.md`

---

## ⚠️ Important Notes

1. **Change Default Password:** The super admin password is set to `7777777` for demo. Change it immediately in production!

2. **Environment Variables:** Make sure your Supabase keys are in `.env`:
   ```
   VITE_SUPABASE_URL=your_url
   VITE_SUPABASE_ANON_KEY=your_key
   ```

3. **HTTPS:** Always use HTTPS in production for authentication

4. **Session Duration:** Default session is 8 hours. Adjust in code if needed:
   ```typescript
   await createAdminSession(..., 480); // 480 minutes = 8 hours
   ```

---

## 🆘 Quick Troubleshooting

### Can't login with superadmin/7777777
- Check that SQL was run successfully
- Verify tables exist in Supabase
- Check browser console for errors

### Password change not working
- Ensure you're logged in as super admin
- Check that `change_admin_password` function exists
- Review SQL Reference for manual reset

### Can't see Admin Management page
- Make sure routes are added to your router
- Check that you're logged in
- Verify you're accessing `/admin-management` URL

### Sessions not persisting
- Check localStorage is enabled
- Clear browser cache
- Check that `saveAdminSession` is being called

---

## 📊 Database Schema Overview

### admins
- Stores admin user accounts
- Fields: username, password_hash, email, role, is_active, last_login, created_at, updated_at

### admin_sessions
- Tracks login sessions
- Fields: admin_id, token, ip_address, user_agent, expires_at, created_at

### admin_audit_logs
- Logs all admin actions
- Fields: admin_id, action, description, affected_user_id, old_values, new_values, created_at

---

## 📞 Next Steps

1. ✅ Run the SQL setup
2. ✅ Test login with superadmin/7777777
3. ✅ Create your first admin user
4. ✅ Change default super admin password
5. ✅ Review audit logs
6. ✅ Test deactivating/activating admins

---

## 📚 More Information

- **Full Setup Guide:** `ADMIN_SETUP_GUIDE.md`
- **SQL Commands:** `SQL_REFERENCE.md`
- **SQL Setup File:** `SUPABASE_SQL_SETUP.sql`

---

**Ready to go!** Start with Step 1 of the Quick Setup above.

