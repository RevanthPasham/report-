import sequelize from '../config/database';
import User from '../models/User';
import { hashPassword } from '../utils/auth';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Seed admin user
 * Run this script to create an admin user
 * Usage: npm run seed:admin
 */
async function seedAdmin() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@hostel.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });
    if (existingAdmin) {
      console.log('Admin user already exists with email:', adminEmail);
      process.exit(0);
      return;
    }

    // Create admin user
    const password_hash = await hashPassword(adminPassword);
    const admin = await User.create({
      name: 'Admin User',
      email: adminEmail,
      password_hash,
      role: 'ADMIN',
      is_verified: true, // Admin doesn't need OTP verification
      otp_code: null,
      otp_expiry: null,
    });

    console.log('Admin user created successfully!');
    console.log('Email:', adminEmail);
    console.log('Password:', adminPassword);
    console.log('Please change the password after first login.');

    process.exit(0);
  } catch (error) {
    console.error('Unable to seed admin:', error);
    process.exit(1);
  }
}

seedAdmin();
