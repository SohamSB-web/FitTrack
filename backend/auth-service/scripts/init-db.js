require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// First connect without database to create it
const adminPool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: 'postgres', // Connect to default postgres database
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'Soham'
});

// Then connect to the fittrack database
const dbPool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'fittrack',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres'
});

async function initializeDatabase() {
  try {
    console.log('🚀 Starting database initialization...\n');

    // Step 1: Create database if it doesn't exist
    console.log('Step 1: Checking if database exists...');
    const dbName = process.env.DB_NAME || 'fittrack';
    
    const checkDbResult = await adminPool.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    );

    if (checkDbResult.rows.length === 0) {
      console.log(`Creating database '${dbName}'...`);
      await adminPool.query(`CREATE DATABASE ${dbName}`);
      console.log('✅ Database created successfully\n');
    } else {
      console.log(`✅ Database '${dbName}' already exists\n`);
    }

    await adminPool.end();

    // Step 2: Run schema
    console.log('Step 2: Running database schema...');
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    await dbPool.query(schema);
    console.log('✅ Schema executed successfully\n');

    // Step 3: Verify tables
    console.log('Step 3: Verifying tables...');
    const tablesResult = await dbPool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `);

    console.log('Tables found:');
    tablesResult.rows.forEach(row => {
      console.log(`  - ${row.table_name}`);
    });

    // Step 4: Verify indexes
    console.log('\nStep 4: Verifying indexes...');
    const indexesResult = await dbPool.query(`
      SELECT indexname 
      FROM pg_indexes 
      WHERE schemaname = 'public'
    `);

    console.log('Indexes found:');
    indexesResult.rows.forEach(row => {
      console.log(`  - ${row.indexname}`);
    });

    // Step 5: Test insert (optional)
    console.log('\n🎉 Database initialization completed successfully!');
    console.log('\nConnection details:');
    console.log(`  Host: ${process.env.DB_HOST || 'localhost'}`);
    console.log(`  Port: ${process.env.DB_PORT || 5432}`);
    console.log(`  Database: ${dbName}`);
    console.log(`  User: ${process.env.DB_USER || 'postgres'}`);
    
    await dbPool.end();
    process.exit(0);

  } catch (error) {
    console.error('❌ Database initialization failed!');
    console.error('\nError Details:');
    console.error('  Code:', error.code);
    console.error('  Message:', error.message);
    
    // Specific error handling
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 PostgreSQL service is NOT running!');
      console.error('\nTo fix:');
      console.error('  1. Open Services (Win+R → services.msc)');
      console.error('  2. Find "postgresql-x64-XX" service');
      console.error('  3. Right-click → Start');
      console.error('\nOr run in PowerShell as Admin:');
      console.error('  Get-Service postgresql*');
      console.error('  Start-Service postgresql-x64-16  # Change version');
    } else if (error.code === '28P01') {
      console.error('\n💡 Password authentication failed!');
      console.error('\nTo fix:');
      console.error('  1. Check DB_PASSWORD in .env file');
      console.error('  2. No quotes needed around password');
      console.error('  3. Current password:', process.env.DB_PASSWORD ? '***hidden***' : 'NOT SET');
    } else if (error.code === '28000') {
      console.error('\n💡 User does not exist or no permission!');
      console.error('\nTo fix:');
      console.error('  1. Verify PostgreSQL is installed correctly');
      console.error('  2. Try: psql -U postgres');
    } else {
      console.error('\nTroubleshooting:');
      console.error('1. Ensure PostgreSQL is running');
      console.error('2. Check your .env file credentials');
      console.error('3. Verify the postgres user has database creation permissions');
      console.error(`4. Try running: psql -U postgres -c "CREATE DATABASE ${process.env.DB_NAME || 'fittrack'}"`);
    }
    
    await adminPool.end().catch(() => {});
    await dbPool.end().catch(() => {});
    process.exit(1);
  }
}

// Run initialization
initializeDatabase();
