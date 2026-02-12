const { Pool } = require('pg');

// PostgreSQL connection pool configuration
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  database: process.env.DB_NAME || 'fittrack',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'Soham',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test connection
pool.on('connect', () => {
  console.log('[Database] Connected to PostgreSQL');
});

pool.on('error', (err) => {
  console.error('[Database] PostgreSQL connection error:', err);
  process.exit(-1);
});

// Test database connection on startup
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('[Database] PostgreSQL connection test successful');
    
    // Check if users table exists
    const result = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `);
    
    if (result.rows[0].exists) {
      console.log('[Database] Users table found');
    } else {
      console.warn('[Database] WARNING: Users table does not exist. Please run schema.sql');
    }
    
    client.release();
  } catch (err) {
    console.error('[Database] Connection test failed:', err.message);
    console.error('[Database] Make sure PostgreSQL is running and credentials are correct');
  }
};

module.exports = {
  pool,
  testConnection
};
