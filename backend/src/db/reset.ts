import sequelize from '../config/database';
import User from '../models/User';
import Complaint from '../models/Complaint';
import StatusHistory from '../models/StatusHistory';

/**
 * Reset database - drops all tables and recreates them
 * WARNING: This will delete all data!
 * Only use this in development
 */
async function resetDatabase() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');

    // Drop all tables explicitly
    console.log('Dropping all existing tables...');
    await sequelize.drop({ cascade: true });
    console.log('All tables dropped.');

    // Recreate tables from models
    console.log('Recreating tables from Sequelize models...');
    await sequelize.sync({ force: false });
    console.log('Database reset complete. All tables recreated from Sequelize models.');
    console.log('Tables created: users, complaints, status_history');

    process.exit(0);
  } catch (error) {
    console.error('Unable to reset database:', error);
    process.exit(1);
  }
}

resetDatabase();
