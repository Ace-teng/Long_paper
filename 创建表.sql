-- 创建notes表的简化版本（推荐使用）
USE long_paper_db;

-- 创建notes表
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

-- 创建索引（如果已存在会报错，可以忽略，不影响使用）
-- 如果报错说索引已存在，直接忽略即可
CREATE INDEX idx_notes_week_start ON notes(week_start);
CREATE INDEX idx_notes_created_at ON notes(created_at);

-- 显示成功信息
SELECT '表 notes 创建成功！' AS message;

