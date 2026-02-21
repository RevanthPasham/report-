import { Request, Response } from 'express';
import User from '../models/User';
import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken, generateOTP } from '../utils/auth';
import { sendOTPEmail } from '../services/emailService';
import { AuthRequest } from '../middleware/auth';

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required' });
      return;
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }

    const password_hash = await hashPassword(password);

    // Auto-verify on registration (no OTP needed)
    const user = await User.create({
      name,
      email,
      password_hash,
      role: 'STUDENT',
      is_verified: true, // Auto-verify on registration
      otp_code: null,
      otp_expiry: null,
    });

    res.status(201).json({
      message: 'Registration successful. You can now login.',
      userId: user.id,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
}

export async function verifyOTP(req: Request, res: Response): Promise<void> {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400).json({ error: 'Email and OTP are required' });
      return;
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (user.is_verified) {
      res.status(400).json({ error: 'User already verified' });
      return;
    }

    if (user.otp_code !== otp) {
      res.status(400).json({ error: 'Invalid OTP' });
      return;
    }

    if (!user.otp_expiry || new Date() > user.otp_expiry) {
      res.status(400).json({ error: 'OTP expired' });
      return;
    }

    user.is_verified = true;
    user.otp_code = null;
    user.otp_expiry = null;
    await user.save();

    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ error: 'OTP verification failed' });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password, otp } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const isValidPassword = await comparePassword(password, user.password_hash);
    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // If account was created before email verification was required (or got out of sync), treat as verified once password is correct
    if (!user.is_verified) {
      user.is_verified = true;
      user.otp_code = null;
      user.otp_expiry = null;
      await user.save();
    }

    // Check if OTP is provided (required for login)
    if (!otp) {
      // Generate and send OTP for login
      const otp_code = generateOTP();
      const otp_expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

      user.otp_code = otp_code;
      user.otp_expiry = otp_expiry;
      await user.save();

      // Try to send OTP email
      try {
        await sendOTPEmail(email, otp_code, user.name);
        res.status(200).json({
          message: 'OTP sent to your email. Please verify to complete login.',
          requiresOTP: true,
        });
      } catch (emailError: any) {
        console.error('Failed to send OTP email:', emailError.message);
        // Return OTP in response for testing when email fails
        res.status(200).json({
          message: `OTP generated but email could not be sent. Use this OTP for testing: ${otp_code}`,
          requiresOTP: true,
          otp: otp_code, // Return OTP in response for testing
          warning: 'Email service not configured. OTP shown above for testing.',
        });
      }
      return;
    }

    // Verify OTP
    if (user.otp_code !== otp) {
      res.status(401).json({ error: 'Invalid OTP' });
      return;
    }

    if (!user.otp_expiry || new Date() > user.otp_expiry) {
      res.status(401).json({ error: 'OTP expired. Please request a new one.' });
      return;
    }

    // OTP verified, clear it and generate tokens
    user.otp_code = null;
    user.otp_expiry = null;
    await user.save();

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken(user.id, user.role);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax', // lax in dev so cookie is sent when frontend (e.g. :3000) talks to backend (:5000)
      maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
    });

    res.json({
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
}

export async function refresh(req: Request, res: Response): Promise<void> {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      res.status(401).json({ error: 'No refresh token provided' });
      return;
    }

    const { verifyRefreshToken } = await import('../utils/auth');
    const decoded = verifyRefreshToken(refreshToken);

    const user = await User.findByPk(decoded.userId);
    if (!user || !user.is_verified) {
      res.status(401).json({ error: 'Invalid refresh token' });
      return;
    }

    const accessToken = generateAccessToken(user.id, user.role);

    res.json({ accessToken });
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
}

export async function logout(req: AuthRequest, res: Response): Promise<void> {
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
}

export async function resendOTP(req: Request, res: Response): Promise<void> {
  try {
    const { email, forLogin } = req.body;

    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // If resending for login, user must be verified
    if (forLogin && !user.is_verified) {
      res.status(400).json({ error: 'Please verify your email first' });
      return;
    }

    // If resending for registration, user must not be verified
    if (!forLogin && user.is_verified) {
      res.status(400).json({ error: 'User already verified' });
      return;
    }

    // Generate new OTP and invalidate old one
    const otp_code = generateOTP();
    const otp_expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    user.otp_code = otp_code;
    user.otp_expiry = otp_expiry;
    await user.save();

    // Try to send OTP email
    try {
      await sendOTPEmail(email, otp_code, user.name);
      res.json({ message: 'New OTP sent to your email' });
    } catch (emailError: any) {
      console.error('Failed to send OTP email:', emailError.message);
      // Still return OTP for testing if email fails
      res.json({ 
        message: 'OTP generated but email could not be sent',
        otp: otp_code, // Return OTP for testing (remove in production)
        warning: 'Email service not configured. OTP returned for testing only.',
      });
    }
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({ error: 'Failed to resend OTP' });
  }
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Don't reveal if user exists for security
      res.json({ message: 'If the email exists, an OTP has been sent' });
      return;
    }

    if (!user.is_verified) {
      res.status(400).json({ error: 'Please verify your email first' });
      return;
    }

    // Generate OTP for password reset
    const otp_code = generateOTP();
    const otp_expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    user.otp_code = otp_code;
    user.otp_expiry = otp_expiry;
    await user.save();

    // Send password reset OTP email
    await sendOTPEmail(email, otp_code, user.name);

    res.json({ message: 'OTP sent to your email for password reset' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to process request' });
  }
}

export async function verifyResetOTP(req: Request, res: Response): Promise<void> {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400).json({ error: 'Email and OTP are required' });
      return;
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (user.otp_code !== otp) {
      res.status(400).json({ error: 'Invalid OTP' });
      return;
    }

    if (!user.otp_expiry || new Date() > user.otp_expiry) {
      res.status(400).json({ error: 'OTP expired' });
      return;
    }

    res.json({ message: 'OTP verified successfully' });
  } catch (error) {
    console.error('Verify reset OTP error:', error);
    res.status(500).json({ error: 'OTP verification failed' });
  }
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      res.status(400).json({ error: 'Email, OTP, and new password are required' });
      return;
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (user.otp_code !== otp) {
      res.status(400).json({ error: 'Invalid OTP' });
      return;
    }

    if (!user.otp_expiry || new Date() > user.otp_expiry) {
      res.status(400).json({ error: 'OTP expired' });
      return;
    }

    // Reset password and clear OTP
    user.password_hash = await hashPassword(newPassword);
    user.otp_code = null;
    user.otp_expiry = null;
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
}

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: ['id', 'name', 'email', 'role'],
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
}
