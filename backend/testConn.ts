import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

// Simple Test with mysql2 (non-promise) to match the reference project's db.js
const connection = mysql.createConnection({
    host: process.env.DB_HOST || 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
    port: Number(process.env.DB_PORT) || 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE || 'test',
    ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: false
    }
});

connection.connect((err) => {
    if (err) {
        console.error('Connection failed! Details:');
        console.error('Host:', process.env.DB_HOST);
        console.error('User:', process.env.DB_USER);
        console.error('Error:', err.message);
        process.exit(1);
    }
    console.log('Successfully connected to TiDB Cloud!');
    connection.query('SHOW TABLES', (err, results) => {
        if (err) console.error('Query failed: ', err.message);
        else console.log('Tables: ', results);
        connection.end();
    });
});
