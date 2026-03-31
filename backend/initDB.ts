import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDB() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
        port: Number(process.env.DB_PORT) || 4000,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE || 'test',
        ssl: {
            minVersion: 'TLSv1.2',
            rejectUnauthorized: false
        },
        multipleStatements: true
    });

    console.log('Connected to TiDB for initialization.');

    try {
        const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        await connection.query(sql);
        console.log('Database schema initialized successfully.');
    } catch (err) {
        console.error('Error initializing database: ', err);
    } finally {
        await connection.end();
    }
}

initDB();
