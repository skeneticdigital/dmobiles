import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

// Using a Connection Pool for TiDB Cloud (Best Practice)
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
    port: Number(process.env.DB_PORT) || 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE || 'test',
    ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: false
    },
    // TiDB Specific Optimizations
    connectionLimit: 10,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    supportBigNumbers: true,
    decimalNumbers: true
});

// Test connection
pool.getConnection((err, connection) => {
    if (err) {
        console.error('\x1b[31m✘\x1b[0m TiDB Cloud Connection Failed: ', err.message);
        return;
    }
    console.log('\x1b[32m✔\x1b[0m Successfully connected to TiDB Cloud');
    connection.release();
});

export default pool.promise();
