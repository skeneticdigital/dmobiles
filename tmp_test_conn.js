const mysql = require('mysql2');
const connection = mysql.createConnection({
  host: 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
  port: 4000,
  user: '3ShjdeKv99Eauzg.root',
  password: '1oKuzN9F6uHeBKy4',
  database: 'test',
  ssl: {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: false
  }
});

connection.connect((err) => {
  if (err) {
    console.error('FAILED TO CONNECT:', err.message);
    process.exit(1);
  } else {
    console.log('SUCCESSFULLY CONNECTED TO TIDB!');
    connection.end();
  }
});
