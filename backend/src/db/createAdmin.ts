import sequelize from '../config/database';
import User from '../models/User';
import { hashPassword } from '../utils/auth';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Create admin user with custom email and password
 * Usage: 
 *   ADMIN_EMAIL=admin@hostel.com ADMIN_PASSWORD=yourpassword tsx src/db/createAdmin.ts
 * Or edit the values below
 */
async function createAdmin() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');

    // Set admin credentials (you can change these)
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@hostel.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists with email:', adminEmail);
      console.log('Updating password...');
      
      // Update password
      const password_hash = await hashPassword(adminPassword);
      existingAdmin.password_hash = password_hash;
      existingAdmin.role = 'ADMIN';
      existingAdmin.is_verified = true;
      await existingAdmin.save();
      
      console.log('✅ Admin password updated successfully!');
      console.log('Email:', adminEmail);
      console.log('Password:', adminPassword);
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

    console.log('✅ Admin user created successfully!');
    console.log('Email:', adminEmail);
    console.log('Password:', adminPassword);
    console.log('Please change the password after first login.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Unable to create admin:', error);
    process.exit(1);
  }
}

createAdmin();
