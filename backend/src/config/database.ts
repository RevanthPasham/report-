import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set in .env file!');
  console.error('Please set DATABASE_URL in your .env file.');
  console.error('Format: postgresql://username:password@host:port/database');
  console.error('For NeonDB: postgresql://user:password@host/database?sslmode=require');
  process.exit(1);
}

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  dialectOptions: {
    ssl: process.env.DATABASE_URL?.includes('sslmode=require') ? {
      require: true,
      rejectUnauthorized: false,
    } : false,
  },
});

export default sequelize;
