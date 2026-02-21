# Database Setup - Step by Step

## ⚠️ Your Current Issue

Your `.env` file has placeholder values:
```
DATABASE_URL=postgresql://user:password@localhost:5432/hostel_complaints
```

You need to replace `user` and `password` with **real credentials**.

---

## 🎯 Option 1: NeonDB (EASIEST - 5 minutes)

### Step 1: Create Account
1. Visit: https://neon.tech
2. Click "Sign Up" (use GitHub/Google for faster signup)
3. Verify your email

### Step 2: Create Project
1. Click "Create Project"
2. Name it: `hostel-complaints` (or any name)
3. Select a region (closest to you)
4. Click "Create Project"

### Step 3: Get Connection String
1. After project creation, you'll see a connection string
2. It will look like:
   ```
   postgresql://username:password@ep-xxxxx.region.aws.neon.tech/neondb?sslmode=require
   ```
3. Click "Copy" button next to the connection string

### Step 4: Update .env File
1. Open `backend/.env` in a text editor
2. Find this line:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/hostel_complaints
   ```
3. Replace the entire line with:
   ```
   DATABASE_URL=your-copied-neondb-connection-string-here
   ```
   (Paste the connection string you copied from NeonDB)

4. Save the file

### Step 5: Test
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
1. Download: https://www.postgresql.org/download/windows/
2. Run installer
3. **Important**: Remember the password you set for `postgres` user
4. Complete installation

### Step 2: Start PostgreSQL
1. Press `Win + R`
2. Type: `services.msc`
3. Press Enter
4. Find service named `postgresql-x64-XX` (XX is version number)
5. Right-click → **Start**

### Step 3: Create Database
1. Open **pgAdmin 4** (installed with PostgreSQL)
2. Connect to server (use password you set during installation)
3. Right-click on "Databases" → Create → Database
4. Database name: `hostel_complaints`
5. Click "Save"

### Step 4: Update .env File
1. Open `backend/.env`
2. Find:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/hostel_complaints
   ```
3. Replace with:
   ```
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/hostel_complaints
   ```
   Replace `YOUR_PASSWORD` with the password you set during PostgreSQL installation

4. Save the file

### Step 5: Test
```bash
cd backend
npm run dev
```

---

## 🐳 Option 3: Docker (If you have Docker)

### Step 1: Run PostgreSQL Container
```bash
docker run --name hostel-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=hostel_complaints -p 5432:5432 -d postgres
```

### Step 2: Update .env File
1. Open `backend/.env`
2. Replace DATABASE_URL with:
   ```
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/hostel_complaints
   ```

### Step 3: Test
```bash
cd backend
npm run dev
```

---

## ✅ Verification

After updating `.env`, verify it's correct:

**Windows PowerShell:**
```powershell
cd backend
Get-Content .env | Select-String "DATABASE_URL"
```

You should see your actual connection string (not `user:password`).

---

## 🆘 Still Having Issues?

1. **Check .env file location**: Make sure `.env` is in the `backend` folder
2. **Check for typos**: Connection string must be exact
3. **Restart server**: After changing `.env`, restart the server
4. **Check database is running**: For local PostgreSQL, ensure service is started

---

## 💡 Recommendation

**Use NeonDB** - It's the fastest and easiest option:
- ✅ No installation needed
- ✅ Free tier
- ✅ Works immediately
- ✅ No local setup required

Just sign up, create project, copy connection string, paste in `.env` - done! 🎉
