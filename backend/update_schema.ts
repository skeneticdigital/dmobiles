import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function updateSchema() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT) || 4000,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_DATABASE || 'test',
            ssl: {
                minVersion: 'TLSv1.2',
                rejectUnauthorized: false
            }
        });

        console.log('Connecting to TiDB Cloud...');
        
        // Add visitCount and deviceImages columns to bills table
        // We use IF NOT EXISTS logic via a safer query or catch the error if they exist.
        try {
            await connection.query('ALTER TABLE bills ADD COLUMN visitCount INT DEFAULT 1');
            console.log('Added visitCount column');
        } catch (err) {
            console.log('visitCount column might already exist:', err.message);
        }

        try {
            await connection.query('ALTER TABLE bills ADD COLUMN deviceImages JSON');
            console.log('Added deviceImages column');
        } catch (err) {
            console.log('deviceImages column might already exist:', err.message);
        }

        console.log('Schema update completed successfully!');
        await connection.end();
    } catch (err) {
        console.error('Failed to update schema:', err.message);
    }
}

updateSchema();
