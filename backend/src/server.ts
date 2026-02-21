import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import sequelize from './config/database';
import authRoutes from './routes/authRoutes';
import complaintRoutes from './routes/complaintRoutes';
import adminRoutes from './routes/adminRoutes';
import uploadRoutes from './routes/uploadRoutes';
// Import models to ensure they're registered
import User from './models/User';
import Complaint from './models/Complaint';
import StatusHistory from './models/StatusHistory';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// Start server
async function startServer() {
  try {
    console.log('🔌 Attempting to connect to database...');
    
    // Extract database info for logging (without password)
    const dbUrl = process.env.DATABASE_URL || '';
    const dbInfo = dbUrl.replace(/:[^:@]+@/, ':****@'); // Hide password
    console.log('📊 Database URL:', dbInfo);
    
    await sequelize.authenticate();
    console.log('✅ Database connection established.');

    // Sync database tables using Sequelize models only
    // Check if tables exist and have correct structure
    const tableExists = await sequelize.getQueryInterface().showAllTables();
    const usersTableExists = tableExists.includes('users');
    
    if (usersTableExists) {
      // Check if password_hash column exists
      const tableDescription = await sequelize.getQueryInterface().describeTable('users');
      if (!tableDescription.password_hash) {
        console.log('⚠️  Users table exists but missing password_hash column. Dropping and recreating...');
        await sequelize.drop({ cascade: true });
        await sequelize.sync({ force: false });
        console.log('✅ Database tables recreated with correct structure.');
      } else {
        console.log('✅ Database tables synchronized (using Sequelize models).');
      }
    } else {
      // Tables don't exist, create them
      console.log('📦 Creating database tables...');
      await sequelize.sync({ force: false });
      console.log('✅ Database tables created (using Sequelize models).');
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 API available at http://localhost:${PORT}/api`);
    });
  } catch (error: any) {
    console.error('\n❌ Unable to start server!');
    console.error('Error:', error.message);
    
    if (error.name === 'SequelizeConnectionRefusedError' || error.code === 'ECONNREFUSED') {
      console.error('\n💡 Database Connection Troubleshooting:');
      console.error('1. Check if your PostgreSQL database is running');
      console.error('2. Verify DATABASE_URL in your .env file is correct');
      console.error('3. For local PostgreSQL: Ensure the service is running');
      console.error('4. For NeonDB/Cloud: Check your connection string');
      console.error('5. Verify network connectivity and firewall settings');
      console.error('\n📝 Example DATABASE_URL formats:');
      console.error('   Local: postgresql://user:password@localhost:5432/hostel_complaints');
      console.error('   NeonDB: postgresql://user:password@host.neon.tech/dbname?sslmode=require');
    }
    
    process.exit(1);
  }
}

startServer();
