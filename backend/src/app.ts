import express from 'express';
import cors from 'cors';
import path from 'path';
import noteRoutes from './routes/noteRoutes';
import { pool } from './config/database';

const app = express();
const PORT = process.env.PORT || 5000;

// 中间件
// CORS配置 - 生产环境允许指定域名访问
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? (process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*')
    : '*', // 开发环境允许所有来源
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 静态文件服务 - 图片上传
const uploadsPath = process.env.UPLOAD_DIR 
  ? path.join(process.env.UPLOAD_DIR)
  : path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsPath));

// API 路由
app.use('/api/notes', noteRoutes);

// 生产环境：提供前端静态文件（如果前端和后端部署在同一服务器）
if (process.env.NODE_ENV === 'production' && process.env.SERVE_FRONTEND === 'true') {
  const frontendPath = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(frontendPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
}

// 错误处理中间件（必须在路由之后）
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('=== Unhandled Error Middleware ===');
  console.error('Error:', err);
  console.error('URL:', req.url);
  console.error('Method:', req.method);
  console.error('Body:', req.body);
  res.status(err.status || 500).json({ 
    error: err.message || 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Long Paper API is running' });
});

app.listen(PORT, async () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📝 API endpoint: http://localhost:${PORT}/api/notes`);
  console.log(`💾 Database: ${process.env.DB_NAME || 'long_paper_db'}`);
  
  // 测试数据库连接
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
    
    // 测试表是否存在
    const [rows] = await pool.execute('SHOW TABLES LIKE "notes"');
    if ((rows as any[]).length === 0) {
      console.warn('⚠️  警告: notes 表不存在！请运行 创建表.sql');
    } else {
      console.log('✅ notes 表存在');
    }
  } catch (err: any) {
    console.error('❌ Database connection failed:', err.message);
    console.error('请检查 .env 文件中的数据库配置');
  }
});

