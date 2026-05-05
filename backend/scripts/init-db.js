const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

(async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  const sqlPath = path.join(__dirname, '../../database.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  await connection.query(sql);
  await connection.end();

  console.log('Base de datos inicializada correctamente.');
})().catch((error) => {
  console.error('Error al inicializar la base de datos:', error.message);
  process.exit(1);
});
