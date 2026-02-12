require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'fittrack',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres'
});

async function test() {
  console.log('═══════════════════════════════════════════');
  console.log('PostgreSQL Connection Test');
  console.log('═══════════════════════════════════════════\n');
  
  console.log('Testing connection with:');
  console.log('  Host:', process.env.DB_HOST || 'localhost');
  console.log('  Port:', process.env.DB_PORT || 5432);
  console.log('  Database:', process.env.DB_NAME || 'fittrack');
  console.log('  User:', process.env.DB_USER || 'postgres');
  console.log('  Password:', process.env.DB_PASSWORD ? '***hidden***' : '⚠️  NOT SET IN .env FILE');
  console.log('');
  
  try {
    const client = await pool.connect();
    console.log('✅ Connection successful!\n');
    
    // Test query
    const result = await client.query('SELECT NOW() as server_time, version() as pg_version');
    console.log('Server Details:');
    console.log('  Time:', result.rows[0].server_time);
    console.log('  Version:', result.rows[0].pg_version.split(',')[0]);
    console.log('');
    
    // Check if fittrack database exists
    const dbCheck = await client.query(`
      SELECT datname FROM pg_database WHERE datname = $1
    `, [process.env.DB_NAME || 'fittrack']);
    
    if (dbCheck.rows.length > 0) {
      console.log('✅ Database "fittrack" exists');
      
      // Check if users table exists
      const tableCheck = await client.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'users'
        )
      `);
      
      if (tableCheck.rows[0].exists) {
        console.log('✅ Users table exists');
        
        // Count users
        const countResult = await client.query('SELECT COUNT(*) FROM users');
        console.log(`   Found ${countResult.rows[0].count} user(s)`);
      } else {
        console.log('⚠️  Users table does NOT exist');
        console.log('   Run: npm run init-db');
      }
    } else {
      console.log('⚠️  Database "fittrack" does NOT exist');
      console.log('   Run: npm run init-db');
    }
    
    client.release();
    await pool.end();
    
    console.log('\n═══════════════════════════════════════════');
    console.log('🎉 All checks passed! Your database is ready.');
    console.log('═══════════════════════════════════════════\n');
    process.exit(0);
    
  } catch (err) {
    console.log('❌ Connection failed!\n');
    console.log('Error Details:');
    console.log('  Code:', err.code);
    console.log('  Message:', err.message);
    console.log('');
    
    // Provide specific troubleshooting
    if (err.code === 'ECONNREFUSED') {
      console.log('💡 Troubleshooting:');
      console.log('  1. PostgreSQL service is not running');
      console.log('  2. Run: Get-Service postgresql* (PowerShell)');
      console.log('  3. Start service if stopped');
      console.log('  4. Check if port 5432 is correct\n');
    } else if (err.code === '28P01') {
      console.log('💡 Troubleshooting:');
      console.log('  1. Wrong password in .env file');
      console.log('  2. Check DB_PASSWORD value');
      console.log('  3. No quotes needed around password');
      console.log('  4. Make sure .env file exists\n');
    } else if (err.code === '3D000') {
      console.log('💡 Troubleshooting:');
      console.log('  1. Database "fittrack" does not exist');
      console.log('  2. Run: npm run init-db');
      console.log('  3. Or manually: psql -U postgres -c "CREATE DATABASE fittrack"\n');
    } else if (err.code === '28000') {
      console.log('💡 Troubleshooting:');
      console.log('  1. User "postgres" does not exist');
      console.log('  2. PostgreSQL may not be installed correctly');
      console.log('  3. Try: psql -U postgres (to test manually)\n');
    } else {
      console.log('💡 General troubleshooting:');
      console.log('  1. Check if PostgreSQL is installed: psql --version');
      console.log('  2. Check if service is running: Get-Service postgresql*');
      console.log('  3. Verify .env file exists in backend/auth-service/');
      console.log('  4. Read POSTGRESQL_SETUP.md for detailed help\n');
    }
    
    console.log('═══════════════════════════════════════════\n');
    await pool.end().catch(() => {});
    process.exit(1);
  }
}

test();
