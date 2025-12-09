-- 长纸条应用数据库初始化脚本 (MySQL)
-- 执行此脚本以创建所需的数据库表

-- 创建notes表（使用TEXT类型存储tags以提高兼容性）
-- 注意：TEXT类型不能有DEFAULT值，所以tags字段没有默认值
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 创建索引以提高查询性能
-- 注意：如果索引已存在会报错，可以忽略
CREATE INDEX idx_notes_week_start ON notes(week_start);
CREATE INDEX idx_notes_created_at ON notes(created_at);

-- 显示创建结果
SELECT 'Database initialized successfully!' AS message;
