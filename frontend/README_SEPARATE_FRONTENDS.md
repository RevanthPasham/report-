# Separate Frontends Setup

This project now has **two separate frontend applications**:

1. **frontend-candidate** - For students/candidates (Port 3000)
2. **frontend-admin** - For admins (Port 3001)

## Structure

```
frontend/
├── frontend-candidate/    # Student/Candidate frontend
│   ├── src/
│   │   ├── pages/         # Student pages only
│   │   ├── components/    # Student components
│   │   ├── store/        # Auth store
│   │   └── lib/          # Axios config
│   └── package.json
│
└── frontend-admin/        # Admin frontend
    ├── src/
    │   ├── pages/         # Admin pages only
    │   ├── components/    # Admin components
    │   ├── store/        # Auth store
    │   └── lib/          # Axios config
    └── package.json
```

## Setup Instructions

### 1. Install Dependencies

**For Candidate Frontend:**
```bash
cd frontend/frontend-candidate
npm install
```

**For Admin Frontend:**
```bash
cd frontend/frontend-admin
npm install
```

### 2. Run the Applications

**Start Candidate Frontend (Port 3000):**
```bash
cd frontend/frontend-candidate
npm run dev
```

**Start Admin Frontend (Port 3001):**
```bash
cd frontend/frontend-admin
npm run dev
```

**Start Backend (Port 5000):**
```bash
cd backend
npm run dev
```

## Access URLs

- **Candidate Frontend:** http://localhost:3000
- **Admin Frontend:** http://localhost:3001
- **Backend API:** http://localhost:5000

## Features

### Candidate Frontend
- Student registration
- Student login with OTP
- Create complaints with image upload
- View complaint history
- View complaint details with images

### Admin Frontend
- Admin login with OTP
- View all complaints
- Filter complaints by status, category, date
- Update complaint status
- Add admin remarks
- View solved problems
- View repeated issues

## Image Upload Fix

The image upload issue has been fixed:

1. **Upload Process:**
   - User selects image
   - Image is uploaded to Cloudinary
   - `image_url` is returned and saved in state
   - When creating complaint, `image_url` is sent to backend
   - Backend saves `image_url` to database

2. **Display:**
   - Images are displayed in complaint lists
   - Images are displayed in complaint details
   - Placeholder shown if image is missing or fails to load
   - Console logs added for debugging

3. **Debugging:**
   - Check browser console for image URLs
   - Check backend logs for saved image_url values
   - Verify Cloudinary configuration in backend/.env

## Important Notes

- Each frontend has its own `package.json` and dependencies
- Each frontend runs on a different port
- Both frontends connect to the same backend API
- Authentication tokens are stored in localStorage
- Images are uploaded to Cloudinary and URLs are saved in database
