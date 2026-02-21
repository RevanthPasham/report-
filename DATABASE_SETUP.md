# Database Setup Guide

## Connection Error Troubleshooting

If you're getting `ConnectionRefusedError` or `ECONNREFUSED`, follow these steps:

## Option 1: Using NeonDB (Cloud PostgreSQL - Recommended)

1. **Sign up for NeonDB** (free tier available):
   - Go to https://neon.tech
   - Create a free account
   - Create a new project

2. **Get your connection string**:
   - Copy the connection string from NeonDB dashboard
   - It looks like: `postgresql://user:password@host.neon.tech/dbname?sslmode=require`

3. **Update your `.env` file**:
   ```env
   DATABASE_URL=postgresql://user:password@host.neon.tech/dbname?sslmode=require
   ```

4. **Test the connection**:
   ```bash
   cd backend
   npm run dev
   ```

## Option 2: Using Local PostgreSQL

1. **Install PostgreSQL**:
   - Windows: Download from https://www.postgresql.org/download/windows/
   - Mac: `brew install postgresql`
   - Linux: `sudo apt-get install postgresql`

2. **Start PostgreSQL service**:
   - Windows: Start PostgreSQL service from Services
   - Mac: `brew services start postgresql`
   - Linux: `sudo systemctl start postgresql`

3. **Create database**:
   ```sql
   CREATE DATABASE hostel_complaints;
   ```

4. **Update your `.env` file**:
   ```env
   DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/hostel_complaints
   ```
   Replace `yourpassword` with your PostgreSQL password.

5. **Test the connection**:
   ```bash
   cd backend
   npm run dev
   ```

## Option 3: Using Docker PostgreSQL

1. **Run PostgreSQL in Docker**:
   ```bash
   docker run --name hostel-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=hostel_complaints -p 5432:5432 -d postgres
   ```

2. **Update your `.env` file**:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/hostel_complaints
   ```

3. **Test the connection**:
   ```bash
   cd backend
   npm run dev
   ```

## Verifying Your Connection String

Your `DATABASE_URL` should follow this format:
```
postgresql://username:password@host:port/database
```

For cloud databases (NeonDB, Supabase, etc.), add SSL:
```
postgresql://username:password@host:port/database?sslmode=require
```

## Common Issues

### Issue: Connection Refused
- **Solution**: Check if PostgreSQL is running
- **Solution**: Verify the host and port in DATABASE_URL
- **Solution**: Check firewall settings

### Issue: Authentication Failed
- **Solution**: Verify username and password
- **Solution**: Check if user has access to the database

### Issue: Database Does Not Exist
- **Solution**: Create the database first
- **Solution**: Verify database name in DATABASE_URL

### Issue: SSL Required
- **Solution**: Add `?sslmode=require` to your DATABASE_URL
- **Solution**: For local PostgreSQL, remove SSL requirement

## Quick Test

After setting up your database, test the connection:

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

If you see errors, check the troubleshooting section above.
