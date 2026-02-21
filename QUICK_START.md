# Quick Start - Database Setup

## 🚀 Easiest Option: Use NeonDB (Cloud PostgreSQL - FREE)

### Step 1: Create NeonDB Account
1. Go to https://neon.tech
2. Click "Sign Up" (free tier available)
3. Create a new project

### Step 2: Get Connection String
1. After creating project, you'll see a connection string
2. It looks like: `postgresql://username:password@ep-xxx-xxx.region.aws.neon.tech/neondb?sslmode=require`
3. Copy this entire string

### Step 3: Update .env File
1. Open `backend/.env`
2. Replace the DATABASE_URL line with:
   ```env
   DATABASE_URL=your-neondb-connection-string-here
   ```
   (Paste the connection string you copied from NeonDB)

### Step 4: Test Connection
```bash
cd backend
npm run dev
```

You should see:
```
✅ Database connection established.
✅ Database tables created (using Sequelize models).
🚀 Server running on port 5000
```

---

## 🖥️ Option 2: Local PostgreSQL

### Step 1: Install PostgreSQL
- **Windows**: Download from https://www.postgresql.org/download/windows/
- During installation, remember the password you set for the `postgres` user

### Step 2: Start PostgreSQL Service
- **Windows**: Open Services (Win+R, type `services.msc`)
- Find "postgresql-x64-XX" service
- Right-click → Start

### Step 3: Create Database
1. Open pgAdmin (comes with PostgreSQL) or use psql
2. Connect to PostgreSQL server
3. Run this SQL:
   ```sql
   CREATE DATABASE hostel_complaints;
   ```

### Step 4: Update .env File
Open `backend/.env` and update:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/hostel_complaints
```
Replace `YOUR_PASSWORD` with the password you set during installation.

### Step 5: Test Connection
```bash
cd backend
npm run dev
```

---

## 🐳 Option 3: Docker (Quick Test)

If you have Docker installed:

```bash
docker run --name hostel-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=hostel_complaints -p 5432:5432 -d postgres
```

Then update `backend/.env`:
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/hostel_complaints
```

---

## ⚠️ Current Issue

Your current `.env` has placeholder values:
```
DATABASE_URL=postgresql://user:password@localhost:5432/hostel_complaints
```

You need to replace this with:
- **NeonDB**: Your actual NeonDB connection string
- **Local**: `postgresql://postgres:YOUR_PASSWORD@localhost:5432/hostel_complaints`
- **Docker**: `postgresql://postgres:postgres@localhost:5432/hostel_complaints`

---

## 🎯 Recommended: Use NeonDB

**Why NeonDB?**
- ✅ Free tier available
- ✅ No installation needed
- ✅ Works immediately
- ✅ Cloud-hosted (accessible from anywhere)
- ✅ Automatic backups

**Steps:**
1. Sign up at https://neon.tech (2 minutes)
2. Create project
3. Copy connection string
4. Paste in `.env` file
5. Done! 🎉
