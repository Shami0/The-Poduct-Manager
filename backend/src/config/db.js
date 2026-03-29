// src/config/db.js
// -----------------
// Creates a CONNECTION POOL to MySQL.
// A pool reuses connections instead of creating a new one per request — much faster.

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST,
  port:     process.env.DB_PORT,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,   // queue requests if all connections are busy
  connectionLimit: 10,        // max 10 simultaneous connections
  queueLimit: 0               // unlimited queue
});

// Test the connection when the server starts
pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL connected successfully');
    conn.release(); // always release back to the pool
  })
  .catch(err => {
    console.error('❌ MySQL connection failed:', err.message);
    process.exit(1); // stop the server if DB is unreachable
  });

module.exports = pool;