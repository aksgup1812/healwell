const mysql = require('mysql2/promise');
require('dotenv').config();

/* Create one shared MySQL connection pool for all API routes. */
const databaseUrl = process.env.MYSQL_URL || process.env.DATABASE_URL;
const certificate = process.env.DB_TLS_CA_BASE64;
const connectionOptions = databaseUrl ? { uri: databaseUrl } : {
  host: process.env.DB_HOST || process.env.MYSQLHOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3306),
  user: process.env.DB_USER || process.env.MYSQLUSER,
  password: process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD,
  database: process.env.DB_NAME || process.env.MYSQLDATABASE
};
const pool = mysql.createPool({
  ...connectionOptions,
  ...(certificate && { ssl: { ca: Buffer.from(certificate, 'base64').toString('utf8'), rejectUnauthorized: true } }),
  connectTimeout: 5000,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
});

/* Run a lightweight connection check during startup or health checks. */
async function testConnection() {
  await pool.query('SELECT 1');
  return true;
}

module.exports = { pool, testConnection };
