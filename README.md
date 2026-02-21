# Hostel Complaint Management System

A full-stack web application for managing hostel complaints with role-based access control, image uploads, and automated email notifications.

## Tech Stack

### Backend
- Node.js + Express + TypeScript
- Sequelize ORM
- PostgreSQL (NeonDB)
- JWT Authentication (Access + Refresh tokens)
- Cloudinary (Image storage)
- Nodemailer (Email + OTP)

### Frontend
- React + TypeScript
- TailwindCSS
- Axios
- Zustand (State management)
- React Router

## Features

### Student Features
- Register with college email
- OTP email verification
- Login with persistent session (15 days)
- Create complaints with title, description, category, and image
- View complaint history
- Track complaint status (OPEN → IN_PROGRESS → RESOLVED)

### Admin Features
- Login
- View all complaints
- Filter complaints by status, category, and date
- Update complaint status
- Add resolution remarks
- Automatic email notification when complaint is resolved

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL database (or NeonDB account)
- Cloudinary account
- Email service (Gmail with App Password recommended)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Configure `.env` with your credentials:
```env
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
CLOUDINARY_CLOUD_NAME=your-cloud-name   # From Cloudinary Dashboard, e.g. "dqbxnz8pm" (not a folder name)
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

5. Run database migrations:
```bash
npm run migrate
```

6. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout

### Student
- `POST /api/complaints` - Create complaint
- `GET /api/complaints/my` - Get user's complaints
- `GET /api/complaints/:id` - Get complaint by ID

### Admin
- `GET /api/admin/complaints` - Get all complaints (with filters)
- `PATCH /api/admin/complaints/:id/status` - Update complaint status
- `PATCH /api/admin/complaints/:id/remark` - Update admin remark

### Upload
- `POST /api/upload` - Upload image (returns Cloudinary URL)

## Database Schema

### Users
- id (UUID)
- name
- email (unique)
- password_hash
- role (STUDENT | ADMIN)
- is_verified (boolean)
- otp_code
- otp_expiry
- created_at
- updated_at

### Complaints
- id (UUID)
- user_id (foreign key)
- title
- description
- category (ELECTRICITY | WATER | CLEANLINESS | MAINTENANCE | OTHER)
- image_url
- status (OPEN | IN_PROGRESS | RESOLVED)
- admin_remark
- resolved_at
- created_at
- updated_at

### Status History
- id (UUID)
- complaint_id (foreign key)
- old_status
- new_status
- changed_by_admin
- changed_at

## Security Features

- Password hashing with bcrypt
- JWT access tokens (15 minutes expiry)
- HTTP-only refresh token cookies (15 days expiry)
- Role-based access control
- Protected routes
- OTP email verification

## Status Colors

- **OPEN** - Red
- **IN_PROGRESS** - Yellow
- **RESOLVED** - Green

## Development

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run migrate` - Run database migrations

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Notes

- Access tokens are stored in localStorage
- Refresh tokens are stored in HTTP-only cookies
- Image uploads are limited to 5MB
- OTP expires in 5 minutes
- Email notifications are sent automatically when complaints are resolved

## Troubleshooting

### "No refresh token provided"

You **don’t paste** a refresh token anywhere. The backend sets it automatically as an HTTP-only cookie when you **complete login** (after entering the OTP).

- If you see this error, your session cookie is missing or not sent (e.g. first visit, or after clearing cookies). **Log in again** (email → password → OTP) and the app will set a new refresh token.
- The app will redirect you to the login page when refresh fails; just sign in again.
