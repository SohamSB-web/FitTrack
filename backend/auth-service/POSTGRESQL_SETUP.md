# PostgreSQL Setup Guide for Windows

## Issue: "Make sure PostgreSQL is running and credentials are correct"

This error occurs when the Node.js backend cannot connect to PostgreSQL. Follow these steps to resolve it:

---

## Step 1: Check if PostgreSQL is Installed

Open PowerShell and run:
```powershell
psql --version
```

**If you see a version number:** PostgreSQL is installed ✅  
**If you see an error:** PostgreSQL is NOT installed ❌

### Install PostgreSQL (if not installed)

1. Download from: https://www.postgresql.org/download/windows/
2. Run the installer
3. During installation:
   - Set password for `postgres` user (remember this!)
   - Port: 5432 (default)
   - Click "Next" through other options

---

## Step 2: Check if PostgreSQL Service is Running

### Method 1: Using Services
1. Press `Win + R`
2. Type `services.msc` and press Enter
3. Look for `postgresql-x64-XX` (where XX is version like 14, 15, 16)
4. Check Status column - should say "Running"

**If NOT running:**
- Right-click → Start

### Method 2: Using PowerShell (Run as Administrator)
```powershell
# Check status
Get-Service -Name postgresql*

# Start service if stopped
Start-Service -Name postgresql-x64-16  # Change version number to match yours
```

### Method 3: Using Command Prompt (Run as Administrator)
```cmd
# Check status
sc query postgresql-x64-16

# Start service
net start postgresql-x64-16
```

---

## Step 3: Test PostgreSQL Connection

Open Command Prompt or PowerShell and run:
```bash
psql -U postgres
```

You'll be prompted for a password. Enter the password you set during installation.

**If successful:** You'll see `postgres=#` prompt ✅  
**If failed:** Shows connection error ❌

### Common Issues:

#### Issue: "psql: command not found"
**Solution:** Add PostgreSQL to PATH
1. Find PostgreSQL bin folder (usually `C:\Program Files\PostgreSQL\16\bin`)
2. Add to System PATH:
   - Right-click "This PC" → Properties → Advanced System Settings
   - Environment Variables → System Variables → Path → Edit
   - New → Add: `C:\Program Files\PostgreSQL\16\bin`
   - Click OK, restart terminal

#### Issue: "password authentication failed"
**Solution:** Reset postgres password
```bash
# Method 1: Using pgAdmin (GUI)
# Open pgAdmin → Right-click postgres → Properties → Definition → Set new password

# Method 2: Using pg_hba.conf
# 1. Find pg_hba.conf (usually in C:\Program Files\PostgreSQL\16\data)
# 2. Change 'md5' to 'trust' for localhost
# 3. Restart PostgreSQL service
# 4. Run: psql -U postgres
# 5. Change password: ALTER USER postgres PASSWORD 'your-new-password';
# 6. Change 'trust' back to 'md5' in pg_hba.conf
# 7. Restart service again
```

---

## Step 4: Create .env File

Navigate to auth-service folder:
```bash
cd "C:\Users\Soham\OneDrive\Documents\JAVA projects\Mini project\FitTrack\backend\auth-service"
```

Create `.env` file with your PostgreSQL credentials:

### Option A: Copy from example
```bash
copy .env.example .env
```

### Option B: Create manually
Create a new file named `.env` (no extension) with this content:

```env
PORT=5000
JWT_SECRET=your-super-secret-key-change-this-in-production

# PostgreSQL Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fittrack
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE

# gRPC Configuration
GRPC_EXERCISE_SERVICE_URL=localhost:50051
```

**IMPORTANT:** Replace `YOUR_POSTGRES_PASSWORD_HERE` with your actual postgres password!

---

## Step 5: Initialize Database

Run the initialization script:
```bash
npm run init-db
```

This will:
1. Create the `fittrack` database
2. Create the `users` table
3. Create indexes
4. Verify the setup

**Expected output:**
```
🚀 Starting database initialization...

Step 1: Checking if database exists...
✅ Database 'fittrack' created successfully

Step 2: Running database schema...
✅ Schema executed successfully

Step 3: Verifying tables...
Tables found:
  - users

Step 4: Verifying indexes...
Indexes found:
  - users_pkey
  - idx_users_email
  - idx_users_google_id

🎉 Database initialization completed successfully!
```

---

## Step 6: Verify Connection Manually

Test the connection:
```bash
psql -U postgres -d fittrack
```

Run test query:
```sql
\dt  -- List tables
\d users  -- Show users table structure
SELECT COUNT(*) FROM users;  -- Should return 0
\q  -- Quit
```

---

## Step 7: Start Auth Service

```bash
npm run dev
```

**Expected output:**
```
[Auth Service] Server running on port 5000
[Auth Service] gRPC client configured to connect to Exercise Service on localhost:50051
[Database] Connected to PostgreSQL
[Database] PostgreSQL connection test successful
[Database] Users table found
```

**If you still see the error**, continue to troubleshooting below.

---

## Troubleshooting Common Errors

### Error: "ECONNREFUSED"
**Cause:** PostgreSQL service is not running  
**Solution:** Start the service (see Step 2)

### Error: "password authentication failed for user postgres"
**Cause:** Wrong password in .env file  
**Solution:** 
1. Check your password is correct
2. No quotes around password in .env
3. No spaces after `DB_PASSWORD=`

### Error: "database 'fittrack' does not exist"
**Cause:** Database not created yet  
**Solution:** Run `npm run init-db`

### Error: "role 'postgres' does not exist"
**Cause:** PostgreSQL not installed correctly  
**Solution:** Reinstall PostgreSQL

### Error: "FATAL: role 'Soham' does not exist"
**Cause:** psql is trying to use Windows username  
**Solution:** Always specify user: `psql -U postgres`

### Error: "connection timeout"
**Cause:** Firewall or wrong host/port  
**Solution:**
1. Check DB_HOST=localhost (not 127.0.0.1)
2. Check DB_PORT=5432
3. Disable firewall temporarily for testing

---

## Quick Diagnostic Script

Save this as `test-db.js` in auth-service folder:

```javascript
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
  try {
    console.log('Testing connection with:');
    console.log('Host:', process.env.DB_HOST || 'localhost');
    console.log('Port:', process.env.DB_PORT || 5432);
    console.log('Database:', process.env.DB_NAME || 'fittrack');
    console.log('User:', process.env.DB_USER || 'postgres');
    console.log('Password:', process.env.DB_PASSWORD ? '***hidden***' : 'NOT SET');
    
    const client = await pool.connect();
    console.log('\n✅ Connection successful!');
    
    const result = await client.query('SELECT NOW()');
    console.log('Server time:', result.rows[0].now);
    
    client.release();
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Connection failed!');
    console.error('Error:', err.message);
    process.exit(1);
  }
}

test();
```

Run it:
```bash
node test-db.js
```

---

## Alternative: Use Docker PostgreSQL (Optional)

If you prefer Docker:

```bash
# Pull and run PostgreSQL
docker run --name fittrack-postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15

# Check if running
docker ps

# Connect
docker exec -it fittrack-postgres psql -U postgres
```

Update .env:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fittrack
DB_USER=postgres
DB_PASSWORD=postgres
```

---

## Need More Help?

Run these commands and share the output:

```powershell
# Check service
Get-Service postgresql*

# Check if port is listening
netstat -an | Select-String "5432"

# Check PostgreSQL version
psql --version

# Test connection
psql -U postgres -c "SELECT version();"
```

If still stuck, check:
1. Your .env file exists in `backend/auth-service/`
2. PostgreSQL logs: `C:\Program Files\PostgreSQL\16\data\log\`
3. pg_hba.conf allows local connections
