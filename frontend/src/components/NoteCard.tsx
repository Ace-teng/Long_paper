import React from 'react';
import { Note } from '../types';
import './NoteCard.css';

interface NoteCardProps {
  note: Note;
  onClick: () => void;
  onDelete?: (noteId: number) => void;
  weekIndex?: number;
  branchPoints?: { startX: number; startY: number; endX: number; endY: number };
}

const NoteCard: React.FC<NoteCardProps> = ({ 
  note, 
  onClick, 
  onDelete,
  weekIndex,
  branchPoints
}) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete && confirm('确定要删除这条笔记吗？')) {
      onDelete(note.id);
    }
  };

  if (!branchPoints) return null;

  // 使用 branchPoints 中的 endX 和 endY（相对于 week-content 的坐标）
  // 使用 absolute 定位，相对于 week-content

  return (
    <div
      className="note-card"
      style={{
        position: 'absolute',
        left: `${branchPoints.endX}px`,
        top: `${branchPoints.endY}px`,
        transform: 'translate(-50%, 0)',
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {onDelete && (
        <button
          className="note-card-delete"
          onClick={handleDelete}
          title="删除笔记"
        >
          ×
        </button>
      )}
      {note.image_path && (
        <img
          src={note.image_path.startsWith('http') 
            ? note.image_path 
            : `${import.meta.env.VITE_UPLOAD_URL || 'http://localhost:5000'}${note.image_path}`}
          alt={note.title}
          className="note-image"
        />
      )}
      <div className="note-content">
        {note.title && <h3 className="note-title">{note.title}</h3>}
        {note.content && (
          <div
            className="note-text"
            dangerouslySetInnerHTML={{ __html: note.content }}
          />
        )}
        {note.tags && note.tags.length > 0 && (
          <div className="note-tags">
            {note.tags.map((tag, index) => (
              <span key={index} className="note-tag">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NoteCard;
