import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function listDatabases() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
            port: Number(process.env.DB_PORT) || 4000,
            user: process.env.DB_USER || '2BGW1FmPpqdfH2h.root',
            password: process.env.DB_PASSWORD || 'WFScJ0nlCfoPkwBJ',
            ssl: {
                minVersion: 'TLSv1.2',
                rejectUnauthorized: false
            }
        });

        const [rows] = await connection.query('SHOW DATABASES');
        console.log('Available databases: ', rows);
        await connection.end();
    } catch (err) {
        console.error('Failed to list databases: ', err);
    }
}

listDatabases();
