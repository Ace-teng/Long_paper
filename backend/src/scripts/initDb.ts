import { pool } from '../config/database';

const initDatabase = async () => {
  try {
    // 先检查表是否存在
    const [tables] = await pool.execute<any[]>(
      "SHOW TABLES LIKE 'notes'"
    );
    
    if ((tables as any[]).length > 0) {
      console.log('表已存在，检查tags字段类型...');
      const [columns] = await pool.execute<any[]>(
        "SHOW COLUMNS FROM notes WHERE Field = 'tags'"
      );
      
      if ((columns as any[]).length > 0) {
        const column = (columns as any[])[0];
        if (column.Type.toUpperCase().includes('JSON')) {
          console.log('检测到JSON类型，尝试修改为TEXT类型以提高兼容性...');
          try {
            await pool.execute(`
              ALTER TABLE notes MODIFY COLUMN tags TEXT DEFAULT '[]'
            `);
            console.log('✅ tags字段已修改为TEXT类型');
          } catch (e: any) {
            console.log('⚠️  修改tags字段失败，继续使用现有类型:', e.message);
          }
        }
      }
    }
    
    // 创建表（使用TEXT类型以提高兼容性）
    // 注意：TEXT类型不能有DEFAULT值
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS notes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        week_start VARCHAR(10) NOT NULL,
        week_end VARCHAR(10) NOT NULL,
        title VARCHAR(255),
        content TEXT,
        tags TEXT,
        image_path VARCHAR(500),
        position_x INT DEFAULT 0,
        position_y INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // 创建索引（如果已存在会报错，忽略即可）
    try {
      await pool.execute(`
        CREATE INDEX idx_notes_week_start ON notes(week_start)
      `);
    } catch (e: any) {
      if (e.code !== 'ER_DUP_KEYNAME') {
        console.log('索引 idx_notes_week_start 可能已存在');
      }
    }

    try {
      await pool.execute(`
        CREATE INDEX idx_notes_created_at ON notes(created_at)
      `);
    } catch (e: any) {
      if (e.code !== 'ER_DUP_KEYNAME') {
        console.log('索引 idx_notes_created_at 可能已存在');
      }
    }

    console.log('✅ Database initialized successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
};

initDatabase();

