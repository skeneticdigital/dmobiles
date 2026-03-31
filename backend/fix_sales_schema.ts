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
    // 1. Drop the old sales table and recreate it with the correct columns
    // We drop it because the schema was completely different from what the code expects
    await connection.query(`DROP TABLE IF EXISTS sales`);
    console.log('Dropped old sales table');

    await connection.query(`
      CREATE TABLE sales (
        id INT AUTO_INCREMENT PRIMARY KEY,
        productId INT,
        productName VARCHAR(255),
        quantity INT,
        totalPrice DECIMAL(10, 2),
        date DATE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Created new sales table with correct schema');

  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await connection.end();
  }
}

migrate();
