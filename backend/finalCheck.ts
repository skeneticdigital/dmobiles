import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function checkTables() {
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

        const [rows] = await connection.query('SHOW TABLES');
        console.log('Final Verification - Tables in TiDB:');
        console.log(rows);
        await connection.end();
    } catch (err) {
        console.error('Final Verification Failed: ', err.message);
    }
}

checkTables();
