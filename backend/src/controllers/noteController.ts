import { Request, Response } from 'express';
import * as noteModel from '../models/noteModel';

export const getAllNotes = async (req: Request, res: Response) => {
  try {
    const notes = await noteModel.getAllNotes();
    res.status(200).json(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
};

export const getNotesByWeek = async (req: Request, res: Response) => {
  try {
    const { weekStart } = req.params;
    const notes = await noteModel.getNotesByWeek(weekStart);
    res.status(200).json(notes);
  } catch (error) {
    console.error('Error fetching notes by week:', error);
    res.status(500).json({ error: 'Failed to fetch notes by week' });
  }
};

export const getNoteById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const note = await noteModel.getNoteById(parseInt(id));
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.status(200).json(note);
  } catch (error) {
    console.error('Error fetching note:', error);
    res.status(500).json({ error: 'Failed to fetch note' });
  }
};

export const createNote = async (req: Request, res: Response) => {
  try {
    console.log('=== Create Note Request ===');
    console.log('Body:', JSON.stringify(req.body, null, 2));
    console.log('File:', req.file ? req.file.filename : 'none');
    console.log('Headers:', req.headers);
    
    const {
      weekStart,
      weekEnd,
      title,
      content,
      tags,
      positionX,
      positionY,
    } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    // 验证必要字段
    if (!weekStart || !weekEnd) {
      console.error('Missing weekStart or weekEnd');
      console.error('Received weekStart:', weekStart);
      console.error('Received weekEnd:', weekEnd);
      return res.status(400).json({ error: '周开始和结束日期是必需的' });
    }
    
    // 确保日期格式正确
    if (typeof weekStart !== 'string' || typeof weekEnd !== 'string') {
      return res.status(400).json({ error: '日期格式错误' });
    }

    // 解析tags（可能是JSON字符串或数组）
    let tagsArray: string[] = [];
    if (typeof tags === 'string') {
      try {
        const parsed = JSON.parse(tags);
        tagsArray = Array.isArray(parsed) ? parsed : [parsed];
      } catch {
        tagsArray = tags.split(',').map((t: string) => t.trim()).filter((t: string) => t);
      }
    } else if (Array.isArray(tags)) {
      tagsArray = tags;
    }

    console.log('Parsed data:', {
      weekStart,
      weekEnd,
      title: title?.substring(0, 30),
      contentLength: content?.length,
      tagsArray,
      positionX,
      positionY,
      imagePath
    });

    const note = await noteModel.createNote(
      weekStart,
      weekEnd,
      title || '',
      content || '',
      tagsArray,
      imagePath,
      parseInt(String(positionX)) || 0,
      parseInt(String(positionY)) || 0
    );

    console.log('Note created successfully:', note.id);
    res.status(201).json(note);
  } catch (error: any) {
    console.error('=== Error creating note ===');
    console.error('Error message:', error?.message);
    console.error('Error code:', error?.code);
    console.error('SQL State:', error?.sqlState);
    console.error('SQL Message:', error?.sqlMessage);
    console.error('Error stack:', error?.stack);
    console.error('Request body:', req.body);
    console.error('Request file:', req.file);
    
    const errorMessage = error?.sqlMessage || error?.message || 'Failed to create note';
    
    res.status(500).json({ 
      error: errorMessage,
      code: error?.code || 'UNKNOWN_ERROR',
      sqlState: error?.sqlState,
      details: process.env.NODE_ENV === 'development' ? {
        message: error?.message,
        stack: error?.stack
      } : undefined
    });
  }
};

export const updateNote = async (req: Request, res: Response) => {
  try {
    console.log('=== Update Note Request ===');
    console.log('Params:', req.params);
    console.log('Body:', JSON.stringify(req.body, null, 2));
    console.log('File:', req.file ? req.file.filename : 'none');
    
    const { id } = req.params;
    const { title, content, tags, imagePath: bodyImagePath, positionX, positionY } = req.body;
    
    // 处理图片路径：优先使用新上传的文件，否则使用body中的imagePath，否则保持原值
    let finalImagePath: string | null = null;
    if (req.file) {
      finalImagePath = `/uploads/${req.file.filename}`;
    } else if (bodyImagePath) {
      finalImagePath = bodyImagePath;
    } else {
      // 如果没有提供新图片，保持原值（在model中处理）
      finalImagePath = null;
    }

    // 解析tags（可能是JSON字符串或数组）
    let tagsArray: string[] = [];
    if (typeof tags === 'string') {
      try {
        const parsed = JSON.parse(tags);
        tagsArray = Array.isArray(parsed) ? parsed : [parsed];
      } catch {
        tagsArray = tags.split(',').map((t: string) => t.trim()).filter((t: string) => t);
      }
    } else if (Array.isArray(tags)) {
      tagsArray = tags;
    }

    console.log('Parsed update data:', {
      id: parseInt(id),
      title: title?.substring(0, 30),
      contentLength: content?.length,
      tagsArray,
      imagePath: finalImagePath
    });

    const note = await noteModel.updateNote(
      parseInt(id),
      title || '',
      content || '',
      tagsArray,
      finalImagePath,
      positionX !== undefined ? parseFloat(positionX) : undefined,
      positionY !== undefined ? parseFloat(positionY) : undefined
    );

    if (!note) {
      console.error('Note not found:', id);
      return res.status(404).json({ error: 'Note not found' });
    }

    console.log('Note updated successfully:', note.id);
    res.status(200).json(note);
  } catch (error: any) {
    console.error('=== Error updating note ===');
    console.error('Error message:', error?.message);
    console.error('Error code:', error?.code);
    console.error('SQL State:', error?.sqlState);
    console.error('SQL Message:', error?.sqlMessage);
    console.error('Error stack:', error?.stack);
    console.error('Request params:', req.params);
    console.error('Request body:', req.body);
    
    const errorMessage = error?.sqlMessage || error?.message || 'Failed to update note';
    
    res.status(500).json({ 
      error: errorMessage,
      code: error?.code || 'UNKNOWN_ERROR',
      sqlState: error?.sqlState,
      details: process.env.NODE_ENV === 'development' ? {
        message: error?.message,
        stack: error?.stack
      } : undefined
    });
  }
};

export const deleteNote = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = await noteModel.deleteNote(parseInt(id));

    if (!success) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.status(200).json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ error: 'Failed to delete note' });
  }
};

