import app from './app.js';
import connectDB from './config/db.js';
import { runMigrations } from './migrations/runner.js';

const PORT = process.env.PORT || 5000;

// Establish database connection first before running migrations and opening HTTP listener
connectDB().then(async () => {
  await runMigrations();
  
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
}).catch((error) => {
  console.error(`Database connection failure: ${error.message}`);
  process.exit(1);
});
