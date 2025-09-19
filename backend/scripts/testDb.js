const dotenv = require('dotenv');
const connectDB = require('../config/db');

dotenv.config();

(async () => {
  try {
    await connectDB();
    console.log('DB connection test succeeded');
    process.exit(0);
  } catch (err) {
    console.error('DB connection test failed:', err.message);
    process.exit(1);
  }
})();
