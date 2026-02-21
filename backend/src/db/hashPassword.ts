import { hashPassword } from '../utils/auth';

/**
 * Hash a password - useful for SQL queries
 * Usage: tsx src/db/hashPassword.ts yourpassword
 */
async function hash() {
  const password = process.argv[2];
  
  if (!password) {
    console.error('Usage: tsx src/db/hashPassword.ts <password>');
    process.exit(1);
  }

  try {
    const hashed = await hashPassword(password);
    console.log('\n✅ Hashed Password:');
    console.log(hashed);
    console.log('\n📝 Use this in your SQL query:\n');
    console.log(`UPDATE users SET password_hash = '${hashed}' WHERE email = 'admin@hostel.com';`);
    console.log('\nOr to create new admin:');
    console.log(`INSERT INTO users (id, name, email, password_hash, role, is_verified, created_at, updated_at)`);
    console.log(`VALUES (gen_random_uuid(), 'Admin User', 'admin@hostel.com', '${hashed}', 'ADMIN', true, NOW(), NOW());`);
  } catch (error) {
    console.error('Error hashing password:', error);
    process.exit(1);
  }
}

hash();
