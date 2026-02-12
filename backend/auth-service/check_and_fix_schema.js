require('dotenv').config();
const { pool } = require('./src/config/database');

const checkAndFixSchema = async () => {
  console.log('🔍 Checking current achievements table structure...\n');
  
  try {
    // Check current table structure
    const structure = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'achievements' 
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Current achievements table structure:');
    console.table(structure.rows);
    
    const columns = structure.rows.map(row => row.column_name);
    const hasAchievementId = columns.includes('achievement_id');
    const hasAchievementType = columns.includes('achievement_type');
    const hasPoints = columns.includes('points');
    
    console.log('\n🔧 Schema Analysis:');
    console.log(`- Has achievement_id column: ${hasAchievementId}`);
    console.log(`- Has achievement_type column: ${hasAchievementType}`);
    console.log(`- Has points column: ${hasPoints}`);
    
    if (!hasAchievementId || !hasPoints) {
      console.log('\n🛠️ Applying schema fixes...');
      
      // Add missing columns
      if (!hasAchievementId) {
        await pool.query('ALTER TABLE achievements ADD COLUMN IF NOT EXISTS achievement_id VARCHAR(100)');
        console.log('✅ Added achievement_id column');
      }
      
      if (!hasPoints) {
        await pool.query('ALTER TABLE achievements ADD COLUMN IF NOT EXISTS points INTEGER DEFAULT 0');
        console.log('✅ Added points column');
      }
      
      // If we have both columns, migrate data and drop old column
      if (hasAchievementType && hasAchievementId) {
        console.log('🔄 Migrating data from achievement_type to achievement_id...');
        await pool.query(`
          UPDATE achievements 
          SET achievement_id = achievement_type 
          WHERE achievement_id IS NULL AND achievement_type IS NOT NULL
        `);
        
        console.log('🗑️ Dropping old achievement_type column...');
        await pool.query('ALTER TABLE achievements DROP COLUMN IF EXISTS achievement_type');
        console.log('✅ Old column dropped');
      }
      
      // Make achievement_id NOT NULL if it exists but is nullable
      if (hasAchievementId) {
        await pool.query('ALTER TABLE achievements ALTER COLUMN achievement_id SET NOT NULL');
        console.log('✅ Made achievement_id NOT NULL');
      }
      
      console.log('\n📋 Updated table structure:');
      const newStructure = await pool.query(`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = 'achievements' 
        ORDER BY ordinal_position
      `);
      console.table(newStructure.rows);
      
    } else if (hasAchievementType && !hasAchievementId) {
      console.log('\n🔄 Renaming achievement_type to achievement_id...');
      await pool.query('ALTER TABLE achievements RENAME COLUMN achievement_type TO achievement_id');
      console.log('✅ Column renamed');
      
    } else if (hasAchievementType && hasAchievementId) {
      console.log('\n🔄 Both columns exist - migrating and cleaning up...');
      
      // Migrate data from achievement_type to achievement_id
      await pool.query(`
        UPDATE achievements 
        SET achievement_id = achievement_type 
        WHERE achievement_id IS NULL AND achievement_type IS NOT NULL
      `);
      console.log('✅ Migrated data to achievement_id');
      
      // Drop old achievement_type column
      await pool.query('ALTER TABLE achievements DROP COLUMN IF EXISTS achievement_type');
      console.log('✅ Dropped old achievement_type column');
      
      // Make achievement_id NOT NULL
      await pool.query('ALTER TABLE achievements ALTER COLUMN achievement_id SET NOT NULL');
      console.log('✅ Made achievement_id NOT NULL');
      
      console.log('\n📋 Updated table structure:');
      const newStructure = await pool.query(`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = 'achievements' 
        ORDER BY ordinal_position
      `);
      console.table(newStructure.rows);
      
    } else {
      console.log('\n✅ Schema is already correct!');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
};

checkAndFixSchema();