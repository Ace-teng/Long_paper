import React from 'react';
import { Note } from '../types';
import './TimelineSequence.css';

interface TimelineSequenceProps {
  notes: Note[];
  weekIndex: number;
  containerWidth: number;
  containerHeight: number;
  getTimelineY: (x: number, weekIndex: number, containerHeight: number) => number;
  calculateBranchPoints: (
    note: Note,
    weekIndex: number,
    containerWidth: number,
    containerHeight: number
  ) => { startX: number; startY: number; endX: number; endY: number } | null;
  weekColor: {
    border: string;
    primary: string;
    secondary: string;
  };
  onNoteClick?: (note: Note) => void;
}

const TimelineSequence: React.FC<TimelineSequenceProps> = ({
  notes,
  weekIndex,
  containerWidth,
  containerHeight,
  getTimelineY,
  calculateBranchPoints,
  weekColor,
  onNoteClick,
}) => {
  // 过滤掉无效的笔记
  const validNotes = notes.filter(note => 
    note &&
    note.id &&
    note.position_x !== undefined && 
    note.position_x !== null && 
    !isNaN(note.position_x) &&
    note.position_x >= 0 && 
    note.position_x <= containerWidth
  );
  
  if (validNotes.length === 0) {
    return null; // 没有有效笔记不需要连线
  }

  // 使用对比色：深蓝色，与橙色/黄色背景形成对比
  const lineColor = '#2563eb'; // 蓝色
  const pointColor = '#1e40af'; // 深蓝色

  return (
    <svg
      className="timeline-sequence"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none', // SVG容器不拦截点击，只有具体的连线/标记点才可点击
        zIndex: 2,
        overflow: 'visible',
      }}
    >
      {/* 为每个笔记绘制从主干到事件点的连线 */}
      {validNotes.map((note) => {
        // 计算笔记在主干上的位置
        const trunkX = note.position_x;
        const trunkY = getTimelineY(trunkX, weekIndex, containerHeight);
        
        // 使用相同的逻辑计算卡片位置
        const branchPoints = calculateBranchPoints(note, weekIndex, containerWidth, containerHeight);
        
        if (!branchPoints) {
          return null;
        }
        
        // 卡片位置就是枝条的终点
        const cardX = branchPoints.endX;
        const cardY = branchPoints.endY;
        
        const handleClick = (e: React.MouseEvent) => {
          if (onNoteClick) {
            e.stopPropagation();
            onNoteClick(note);
          }
        };
        
        return (
          <g 
            key={note.id} 
            onClick={handleClick} 
            style={{ 
              cursor: onNoteClick ? 'pointer' : 'default',
              pointerEvents: onNoteClick ? 'all' : 'none' // 只有连线/标记点区域可点击
            }}
          >
            {/* 从主干到事件点的连线 - 增加点击区域 */}
            <line
              x1={trunkX}
              y1={trunkY}
              x2={cardX}
              y2={cardY}
              stroke="transparent"
              strokeWidth="10"
              strokeLinecap="round"
              className="sequence-line-click-area"
              style={{ pointerEvents: onNoteClick ? 'all' : 'none' }}
            />
            <line
              x1={trunkX}
              y1={trunkY}
              x2={cardX}
              y2={cardY}
              stroke={lineColor}
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.6"
              className="sequence-line"
              style={{ pointerEvents: 'none' }}
            />
            
            {/* 在主干上标记笔记的位置 */}
            <circle
              cx={trunkX}
              cy={trunkY}
              r="10"
              fill="transparent"
              stroke="transparent"
              className="sequence-point-click-area"
              style={{ pointerEvents: onNoteClick ? 'all' : 'none' }}
            />
            <circle
              cx={trunkX}
              cy={trunkY}
              r="6"
              fill={pointColor}
              stroke="#fff"
              strokeWidth="2"
              opacity="1"
              className="sequence-point"
              style={{ pointerEvents: 'none' }}
            />
          </g>
        );
      })}
    </svg>
  );
};

export default TimelineSequence;

