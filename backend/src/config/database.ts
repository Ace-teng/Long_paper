import * as mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  database: process.env.DB_NAME || 'long_paper_db',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// 测试连接
pool.getConnection()
  .then((connection: mysql.PoolConnection) => {
    console.log('✅ Database connection pool created');
    connection.release();
  })
  .catch((err: Error) => {
    console.error('❌ Database connection error:', err.message);
  });

