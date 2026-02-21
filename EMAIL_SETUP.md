# Email Setup Guide - Gmail Configuration

## ❌ Current Error

You're getting this error:
```
535-5.7.8 Username and Password not accepted
```

This means your Gmail credentials are incorrect or you're using your regular password instead of an App Password.

---

## ✅ Solution: Use Gmail App Password

Gmail requires an **App Password** for third-party applications. Here's how to set it up:

### Step 1: Enable 2-Step Verification

1. Go to https://myaccount.google.com/security
2. Under "Signing in to Google", click **2-Step Verification**
3. Follow the steps to enable it (if not already enabled)

### Step 2: Generate App Password

1. Go to https://myaccount.google.com/apppasswords
2. You might need to sign in again
3. Under "Select app", choose **Mail**
4. Under "Select device", choose **Other (Custom name)**
5. Type: `Hostel Complaints App`
6. Click **Generate**
7. **Copy the 16-character password** (it looks like: `abcd efgh ijkl mnop`)

### Step 3: Update .env File

Open `backend/.env` and update:

```env
EMAIL=your-email@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop
```

**Important:**
- Use your **regular Gmail address** for `EMAIL`
- Use the **16-character App Password** (remove spaces or keep them, both work) for `EMAIL_PASSWORD`
- Do NOT use your regular Gmail password

### Step 4: Restart Server

```bash
cd backend
npm run dev
```

---

## 🔧 Alternative: Other Email Services

### Option 1: Outlook/Hotmail

```env
EMAIL=your-email@outlook.com
EMAIL_PASSWORD=your-app-password
```

For Outlook, also update `EMAIL_HOST`:
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
```

### Option 2: Yahoo Mail

```env
EMAIL=your-email@yahoo.com
EMAIL_PASSWORD=your-app-password
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
```

### Option 3: Custom SMTP

If you have your own SMTP server:
```env
EMAIL=your-email@yourdomain.com
EMAIL_PASSWORD=your-password
EMAIL_HOST=smtp.yourdomain.com
EMAIL_PORT=587
```

---

## 🧪 Test Email Configuration

After updating `.env`, test by registering a new user. You should receive an OTP email.

---

## ⚠️ Common Issues

### Issue: "Username and Password not accepted"
- **Solution**: Make sure you're using App Password, not regular password
- **Solution**: Verify 2-Step Verification is enabled
- **Solution**: Check for typos in .env file

### Issue: "Less secure app access"
- **Solution**: Gmail no longer supports "Less secure apps". You MUST use App Password.

### Issue: Email not sending
- **Solution**: Check spam folder
- **Solution**: Verify EMAIL and EMAIL_PASSWORD in .env
- **Solution**: Check server logs for errors

---

## 📝 Quick Checklist

- [ ] 2-Step Verification enabled on Gmail
- [ ] App Password generated
- [ ] `.env` file updated with App Password
- [ ] Server restarted
- [ ] Test registration to receive OTP

---

## 🎯 Current .env Configuration

Your `backend/.env` should have:

```env
EMAIL=your-email@gmail.com
EMAIL_PASSWORD=your-16-character-app-password
```

**NOT:**
```env
EMAIL_PASSWORD=your-regular-gmail-password  ❌ This won't work!
```

---

## 💡 Pro Tip

If you're having trouble with Gmail, you can temporarily disable email verification for testing by modifying the registration controller, but this is NOT recommended for production.
