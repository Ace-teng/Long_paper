import { pool } from '../config/database';

export interface Note {
  id: number;
  week_start: string;
  week_end: string;
  title: string;
  content: string;
  tags: string[];
  image_path: string | null;
  position_x: number;
  position_y: number;
  created_at: Date;
  updated_at: Date;
}

export const getAllNotes = async (): Promise<Note[]> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT * FROM notes ORDER BY created_at DESC'
  );
  return (rows as any[]).map(row => {
    let parsedTags: string[] = [];
    if (row.tags) {
      if (typeof row.tags === 'string') {
        try {
          parsedTags = JSON.parse(row.tags);
        } catch {
          parsedTags = [];
        }
      } else if (Array.isArray(row.tags)) {
        parsedTags = row.tags;
      }
    }
    return {
      ...row,
      tags: parsedTags
    };
  }) as Note[];
};

export const getNotesByWeek = async (weekStart: string): Promise<Note[]> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT * FROM notes WHERE week_start = ? ORDER BY created_at DESC',
    [weekStart]
  );
  return (rows as any[]).map(row => {
    let parsedTags: string[] = [];
    if (row.tags) {
      if (typeof row.tags === 'string') {
        try {
          parsedTags = JSON.parse(row.tags);
        } catch {
          parsedTags = [];
        }
      } else if (Array.isArray(row.tags)) {
        parsedTags = row.tags;
      }
    }
    return {
      ...row,
      tags: parsedTags
    };
  }) as Note[];
};

export const getNoteById = async (id: number): Promise<Note | null> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT * FROM notes WHERE id = ?',
    [id]
  );
  if ((rows as any[]).length === 0) return null;
  const row = (rows as any[])[0];
  
  let parsedTags: string[] = [];
  if (row.tags) {
    if (typeof row.tags === 'string') {
      try {
        parsedTags = JSON.parse(row.tags);
      } catch {
        parsedTags = [];
      }
    } else if (Array.isArray(row.tags)) {
      parsedTags = row.tags;
    }
  }
  
  return {
    ...row,
    tags: parsedTags
  } as Note;
};

export const createNote = async (
  weekStart: string,
  weekEnd: string,
  title: string,
  content: string,
  tags: string[],
  imagePath: string | null,
  positionX: number,
  positionY: number
): Promise<Note> => {
  // 确保tags是有效的数组
  const tagsArray = Array.isArray(tags) ? tags : [];
  const tagsJson = JSON.stringify(tagsArray);
  
  console.log('Database: Creating note...');
  console.log('Parameters:', {
    weekStart,
    weekEnd,
    title: title?.substring(0, 20) || '(empty)',
    contentLength: content?.length || 0,
    tagsJson,
    imagePath: imagePath || 'null',
    positionX,
    positionY
  });
  
  try {
    // 插入数据（tags作为JSON字符串存储）
    // 如果tags为空，使用'[]'作为默认值
    const tagsValue = tagsJson || '[]';
    
    // 确保所有值都是有效的
    const weekStartValue = String(weekStart || '').trim();
    const weekEndValue = String(weekEnd || '').trim();
    
    if (!weekStartValue || !weekEndValue) {
      throw new Error('weekStart 和 weekEnd 不能为空');
    }
    
    const [result] = await pool.execute(
      `INSERT INTO notes (week_start, week_end, title, content, tags, image_path, position_x, position_y)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        weekStartValue, 
        weekEndValue, 
        String(title || ''), 
        String(content || ''), 
        tagsValue, 
        imagePath || null, 
        Number(positionX) || 0, 
        Number(positionY) || 0
      ]
    );
    
    const insertId = (result as any).insertId;
    console.log('Insert ID:', insertId);
    
    if (!insertId) {
      throw new Error('Failed to get insert ID from database');
    }
    
    // 查询刚创建的记录
    const [rows] = await pool.execute<any[]>(
      'SELECT * FROM notes WHERE id = ?',
      [insertId]
    );
    
    if ((rows as any[]).length === 0) {
      throw new Error('Note not found after creation');
    }
    
    const row = (rows as any[])[0];
    console.log('Retrieved row:', {
      id: row.id,
      week_start: row.week_start,
      tags_type: typeof row.tags,
      tags_value: row.tags
    });
    
    // 处理tags字段（可能是JSON对象、字符串或数组）
    let parsedTags: string[] = [];
    if (row.tags !== null && row.tags !== undefined) {
      if (typeof row.tags === 'string') {
        try {
          parsedTags = JSON.parse(row.tags);
        } catch (e) {
          console.warn('Failed to parse tags as JSON:', row.tags);
          parsedTags = [];
        }
      } else if (Array.isArray(row.tags)) {
        parsedTags = row.tags;
      } else if (typeof row.tags === 'object') {
        // MySQL JSON类型可能返回对象，尝试转换为数组
        try {
          parsedTags = Object.values(row.tags) as string[];
        } catch {
          parsedTags = [];
        }
      }
    }
    
    const note = {
      ...row,
      tags: parsedTags
    } as Note;
    
    console.log('Note created successfully:', note.id);
    return note;
  } catch (error: any) {
    console.error('=== Database error in createNote ===');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error?.message);
    console.error('Error code:', error?.code);
    console.error('SQL State:', error?.sqlState);
    console.error('SQL Message:', error?.sqlMessage);
    console.error('Error stack:', error?.stack);
    
    // 如果是JSON相关错误，提供更友好的提示
    if (error?.code === 'ER_BAD_FIELD_ERROR' || error?.sqlMessage?.includes('JSON')) {
      throw new Error('数据库表结构问题：tags字段可能不是JSON类型。请运行修复数据库表.bat或执行: ALTER TABLE notes MODIFY COLUMN tags TEXT DEFAULT \'[]\';');
    }
    
    throw error;
  }
};

export const updateNote = async (
  id: number,
  title: string,
  content: string,
  tags: string[],
  imagePath: string | null,
  positionX?: number,
  positionY?: number
): Promise<Note | null> => {
  try {
    console.log('Database: Updating note...');
    console.log('Parameters:', {
      id,
      title: title?.substring(0, 20) || '(empty)',
      contentLength: content?.length || 0,
      tagsCount: tags?.length || 0,
      imagePath: imagePath || 'null'
    });
    
    const tagsArray = Array.isArray(tags) ? tags : [];
    const tagsJson = JSON.stringify(tagsArray);
    
    // 构建更新字段
    const updateFields: string[] = ['title = ?', 'content = ?', 'tags = ?', 'updated_at = CURRENT_TIMESTAMP'];
    const updateParams: any[] = [title, content, tagsJson];
    
    // 如果提供了 imagePath，更新图片路径
    if (imagePath !== null && imagePath !== undefined) {
      updateFields.push('image_path = ?');
      updateParams.push(imagePath);
    }
    
    // 如果提供了 positionX，更新位置X
    if (positionX !== undefined && positionX !== null) {
      updateFields.push('position_x = ?');
      updateParams.push(positionX);
    }
    
    // 如果提供了 positionY，更新位置Y
    if (positionY !== undefined && positionY !== null) {
      updateFields.push('position_y = ?');
      updateParams.push(positionY);
    }
    
    updateParams.push(id);
    
    const updateQuery = `UPDATE notes 
     SET ${updateFields.join(', ')}
     WHERE id = ?`;
    
    const [result] = await pool.execute(updateQuery, updateParams);
    const affectedRows = (result as any).affectedRows;
    
    console.log('Update affected rows:', affectedRows);
    
    if (affectedRows === 0) {
      console.warn('No rows affected, note may not exist');
      return null;
    }
    
    // 查询更新后的记录
    const [rows] = await pool.execute<any[]>(
      'SELECT * FROM notes WHERE id = ?',
      [id]
    );
    
    if ((rows as any[]).length === 0) {
      console.error('Note not found after update');
      return null;
    }
    
    const row = (rows as any[])[0];
    
    // 处理tags字段
    let parsedTags: string[] = [];
    if (row.tags !== null && row.tags !== undefined) {
      if (typeof row.tags === 'string') {
        try {
          parsedTags = JSON.parse(row.tags);
        } catch (e) {
          console.warn('Failed to parse tags as JSON:', row.tags);
          parsedTags = [];
        }
      } else if (Array.isArray(row.tags)) {
        parsedTags = row.tags;
      }
    }
    
    const note = {
      ...row,
      tags: parsedTags
    } as Note;
    
    console.log('Note updated successfully:', note.id);
    return note;
  } catch (error: any) {
    console.error('=== Database error in updateNote ===');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error?.message);
    console.error('Error code:', error?.code);
    console.error('SQL State:', error?.sqlState);
    console.error('SQL Message:', error?.sqlMessage);
    console.error('Error stack:', error?.stack);
    
    throw error;
  }
};

export const deleteNote = async (id: number): Promise<boolean> => {
  const [result] = await pool.execute(
    'DELETE FROM notes WHERE id = ?',
    [id]
  );
  return (result as any).affectedRows > 0;
};

