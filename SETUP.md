# Setup Guide

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=your-secret-key-change-in-production
JWT_REFRESH_SECRET=your-refresh-secret-key-change-in-production
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@hostel.com
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

Run migrations:
```bash
npm run migrate
```

Start the server:
```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Creating an Admin User

To create an admin user, you can either:

1. Manually insert into the database:
```sql
INSERT INTO users (id, name, email, password_hash, role, is_verified, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'Admin Name',
  'admin@hostel.com',
  '$2a$10$...', -- bcrypt hash of your password
  'ADMIN',
  true,
  NOW(),
  NOW()
);
```

2. Or modify the registration endpoint temporarily to allow admin registration.

## Environment Variables Explained

- **DATABASE_URL**: PostgreSQL connection string (NeonDB format: `postgresql://user:password@host/database?sslmode=require`)
- **JWT_SECRET**: Secret key for access tokens (use a strong random string)
- **JWT_REFRESH_SECRET**: Secret key for refresh tokens (use a different strong random string)
- **CLOUDINARY_*****: Get these from your Cloudinary dashboard
- **EMAIL_*****: For Gmail, use an App Password (not your regular password)
- **FRONTEND_URL**: URL where your frontend is hosted (for CORS)

## Testing the Application

1. Register a new student account
2. Check email for OTP
3. Verify OTP
4. Login
5. Create a complaint
6. Login as admin to view and manage complaints

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL format
- Verify network access if using cloud database

### Email Not Sending
- Check EMAIL_USER and EMAIL_PASS
- For Gmail, enable "Less secure app access" or use App Password
- Check spam folder

### Image Upload Failing
- Verify Cloudinary credentials
- Check file size (max 5MB)
- Ensure image format is supported

### CORS Errors
- Verify FRONTEND_URL matches your frontend URL
- Check backend CORS configuration
