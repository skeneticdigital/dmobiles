import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '4000'),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  ssl: {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true,
  },
};

async function migrate() {
  const connection = await mysql.createConnection(dbConfig);
  console.log('Connected to TiDB');

  try {
    // 1. Add description column to products table if it doesn't exist
    await connection.query(`
      ALTER TABLE products 
      ADD COLUMN IF NOT EXISTS description TEXT AFTER unitPrice
    `);
    console.log('Added description column to products');

    // 2. Rename unitPrice to price if it exists
    // Note: TiDB supports CHANGE COLUMN
    await connection.query(`
      ALTER TABLE products 
      CHANGE COLUMN unitPrice price DECIMAL(10, 2) DEFAULT 0
    `);
    console.log('Renamed unitPrice to price in products');

    // 3. Add deletedAt column to products if it doesn't exist (used in server.ts:217)
    await connection.query(`
      ALTER TABLE products 
      ADD COLUMN IF NOT EXISTS deletedAt TIMESTAMP NULL AFTER isDeleted
    `);
    console.log('Added deletedAt column to products');

  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await connection.end();
  }
}

migrate();
