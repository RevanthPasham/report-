import sequelize from '../config/database';
import User from '../models/User';
import Complaint from '../models/Complaint';
import StatusHistory from '../models/StatusHistory';

async function migrate() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');

    await sequelize.sync({ force: false, alter: true });
    console.log('Database models synchronized.');

    process.exit(0);
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
}

migrate();
