# Admin User Setup Guide

## 🎯 Method 1: Using Script (Recommended - Easiest)

### Option A: Use Default Credentials
```bash
cd backend
npm run seed:admin
```

This creates:
- Email: `admin@hostel.com`
- Password: `admin123`

### Option B: Custom Credentials
```bash
cd backend
ADMIN_EMAIL=your-admin@hostel.com ADMIN_PASSWORD=yourpassword tsx src/db/createAdmin.ts
```

Or edit `backend/src/db/createAdmin.ts` and change the default values, then run:
```bash
tsx src/db/createAdmin.ts
```

---

## 🎯 Method 2: Using SQL Query (Manual)

### Step 1: Generate Hashed Password
```bash
cd backend
tsx src/db/hashPassword.ts yourpassword
```

This will output:
- The hashed password
- Ready-to-use SQL queries

### Step 2: Run SQL Query

**Option A: Create New Admin**
```sql
INSERT INTO users (id, name, email, password_hash, role, is_verified, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'Admin User',
  'admin@hostel.com',
  'YOUR_HASHED_PASSWORD_HERE',
  'ADMIN',
  true,
  NOW(),
  NOW()
);
```

**Option B: Update Existing User to Admin**
```sql
UPDATE users 
SET 
  password_hash = 'YOUR_HASHED_PASSWORD_HERE',
  role = 'ADMIN',
  is_verified = true
WHERE email = 'admin@hostel.com';
```

### Step 3: Connect to Database

**For NeonDB:**
- Use the SQL Editor in NeonDB dashboard
- Or use any PostgreSQL client

**For Local PostgreSQL:**
```bash
psql -U postgres -d hostel_complaints
```

Then paste and run the SQL query.

---

## 🎯 Method 3: Direct SQL with Bcrypt Hash

If you have bcrypt installed globally:
```bash
npm install -g bcrypt-cli
bcrypt-cli hash yourpassword
```

Then use the hash in SQL:
```sql
INSERT INTO users (id, name, email, password_hash, role, is_verified, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'Admin User',
  'admin@hostel.com',
  '$2a$10$YOUR_BCRYPT_HASH_HERE',
  'ADMIN',
  true,
  NOW(),
  NOW()
);
```

---

## 📝 Complete SQL Query Example

Replace `YOUR_HASHED_PASSWORD` with the hash from `hashPassword.ts`:

```sql
-- Create admin user
INSERT INTO users (id, name, email, password_hash, role, is_verified, otp_code, otp_expiry, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'Admin User',
  'admin@hostel.com',
  'YOUR_HASHED_PASSWORD_HERE',
  'ADMIN',
  true,
  NULL,
  NULL,
  NOW(),
  NOW()
);

-- Verify it was created
SELECT id, name, email, role, is_verified FROM users WHERE role = 'ADMIN';
```

---

## ✅ Verify Admin User

After creating, verify with:
```sql
SELECT id, name, email, role, is_verified FROM users WHERE role = 'ADMIN';
```

You should see your admin user.

---

## 🔐 Default Admin Credentials (if using seed script)

- **Email**: `admin@hostel.com`
- **Password**: `admin123`

**⚠️ IMPORTANT**: Change the password after first login!

---

## 🚀 Quick Start

**Easiest way:**
```bash
cd backend
npm run seed:admin
```

Then login with:
- Email: `admin@hostel.com`
- Password: `admin123`

Done! 🎉
