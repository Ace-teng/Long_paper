import axios from 'axios';
import { Note } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const UPLOAD_BASE_URL = import.meta.env.VITE_UPLOAD_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const noteService = {
  getAllNotes: async (): Promise<Note[]> => {
    const response = await api.get<Note[]>('/notes');
    return response.data;
  },

  getNotesByWeek: async (weekStart: string): Promise<Note[]> => {
    const response = await api.get<Note[]>(`/notes/week/${weekStart}`);
    return response.data;
  },

  getNoteById: async (id: number): Promise<Note> => {
    const response = await api.get<Note>(`/notes/${id}`);
    return response.data;
  },

  createNote: async (noteData: {
    weekStart: string;
    weekEnd: string;
    title: string;
    content: string;
    tags: string[];
    positionX: number;
    positionY: number;
    image?: File;
  }): Promise<Note> => {
    const formData = new FormData();
    formData.append('weekStart', noteData.weekStart);
    formData.append('weekEnd', noteData.weekEnd);
    formData.append('title', noteData.title);
    formData.append('content', noteData.content);
    formData.append('tags', JSON.stringify(noteData.tags));
    formData.append('positionX', noteData.positionX.toString());
    formData.append('positionY', noteData.positionY.toString());
    
    if (noteData.image) {
      formData.append('image', noteData.image);
    }

    const response = await api.post<Note>('/notes', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateNote: async (
    id: number,
    noteData: {
      title: string;
      content: string;
      tags: string[];
      image?: File;
      imagePath?: string | null;
      positionX?: number;
      positionY?: number;
    }
  ): Promise<Note> => {
    const formData = new FormData();
    formData.append('title', noteData.title || '');
    formData.append('content', noteData.content || '');
    formData.append('tags', JSON.stringify(noteData.tags || []));
    
    if (noteData.image) {
      formData.append('image', noteData.image);
    } else if (noteData.imagePath !== undefined && noteData.imagePath !== null) {
      formData.append('imagePath', noteData.imagePath);
    }
    
    if (noteData.positionX !== undefined) {
      formData.append('positionX', noteData.positionX.toString());
    }
    if (noteData.positionY !== undefined) {
      formData.append('positionY', noteData.positionY.toString());
    }

    console.log('API: Updating note', id, {
      title: noteData.title?.substring(0, 20),
      hasImage: !!noteData.image,
      imagePath: noteData.imagePath
    });

    const response = await api.put<Note>(`/notes/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteNote: async (id: number): Promise<void> => {
    await api.delete(`/notes/${id}`);
  },
};

