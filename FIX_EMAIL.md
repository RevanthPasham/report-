# Fix Email Error - Quick Guide

## ❌ Current Error
```
535-5.7.8 Username and Password not accepted
```

## ✅ Quick Fix (3 Steps)

### Step 1: Get Gmail App Password

1. **Enable 2-Step Verification** (if not already):
   - Go to: https://myaccount.google.com/security
   - Click "2-Step Verification" → Enable it

2. **Generate App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" → "Other (Custom name)"
   - Name: `Hostel App`
   - Click "Generate"
   - **Copy the 16-character password** (looks like: `abcd efgh ijkl mnop`)

### Step 2: Update .env File

Open `backend/.env` and find these lines:

```env
EMAIL=your-email@gmail.com
EMAIL_PASSWORD=your-password-here
```

**Replace with:**
```env
EMAIL=your-actual-gmail@gmail.com
EMAIL_PASSWORD=abcdefghijklmnop
```

**Important:**
- `EMAIL` = Your Gmail address (e.g., `revanthduke200@gmail.com`)
- `EMAIL_PASSWORD` = The 16-character App Password (remove spaces or keep them)

### Step 3: Restart Server

```bash
cd backend
npm run dev
```

You should see: `✅ Email service ready`

---

## 🧪 Test It

1. Try registering a new user
2. Check your email inbox for OTP
3. If you see the OTP email, it's working! ✅

---

## ⚠️ Still Not Working?

### Check These:

1. **2-Step Verification enabled?**
   - Must be enabled to generate App Password

2. **Using App Password?**
   - NOT your regular Gmail password
   - Must be the 16-character App Password

3. **Correct email in .env?**
   - Must match the Gmail account you generated App Password for

4. **No typos?**
   - Check for extra spaces or characters

---

## 🔄 Alternative: Skip Email for Testing

If you want to test without email, you can manually verify users in the database:

```sql
UPDATE users SET is_verified = true WHERE email = 'user@example.com';
```

Then users can login without OTP verification.

---

## 📝 Example .env

```env
# Your Gmail address
EMAIL=revanthduke200@gmail.com

# 16-character App Password (spaces optional)
EMAIL_PASSWORD=abcd efgh ijkl mnop
```

Or without spaces:
```env
EMAIL_PASSWORD=abcdefghijklmnop
```

Both work! ✅
