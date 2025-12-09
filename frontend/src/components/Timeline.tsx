import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { noteService } from '../services/api';
import { Note, WeekInfo } from '../types';
import { generateWeeksByYears, getTodayWeek, formatWeekRange, isCurrentWeek, YearGroup } from '../utils/dateUtils';
import { getYear } from 'date-fns';
import { getWeekColor } from '../utils/colors';
import NoteCard from './NoteCard';
import NoteModal from './NoteModal';
import BranchLine from './BranchLine';
import './Timeline.css';

export interface TimelineHandle {
  goToToday: () => void;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
  loadMoreYears: () => void;
}

const Timeline = forwardRef<TimelineHandle>((_props, ref) => {
  const [yearGroups, setYearGroups] = useState<YearGroup[]>([]);
  const [selectedYear, setSelectedYear] = useState<number | null>(null); // 当前选中的年份（单选）
  const [notes, setNotes] = useState<Note[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clickPosition, setClickPosition] = useState({ x: 0, y: 0, weekKey: '' });
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<number | null>(null);
  const [draggingPosition, setDraggingPosition] = useState<{ x: number; weekKey: string } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const timelineScrollRef = useRef<HTMLDivElement>(null);
  const weekRefs = useRef<Map<string, HTMLDivElement>>(new Map()); // key: "year-weekIndex"
  const weekContentRefs = useRef<Map<string, HTMLDivElement>>(new Map()); // key: "year-weekIndex"

  // 初始化：只加载2025和2026年
  useEffect(() => {
    const groups = generateWeeksByYears(2025, 2026);
    setYearGroups(groups);
    
    // 默认显示当前年份（如果是2025或2026），否则显示2025
    const currentYear = getYear(new Date());
    const defaultYear = (currentYear === 2025 || currentYear === 2026) ? currentYear : 2025;
    setSelectedYear(defaultYear);
    
    loadNotes();
  }, []);

  // 等待DOM完全渲染后再滚动到本周
  useEffect(() => {
    if (yearGroups.length > 0 && notes.length >= 0) {
      const timer = setTimeout(() => {
        goToToday();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [yearGroups, notes]);

  // 获取所有显示的周（扁平化，用于查找和导航）
  const getAllWeeks = (): Array<{ week: WeekInfo; year: number; weekIndex: number; weekKey: string }> => {
    const allWeeks: Array<{ week: WeekInfo; year: number; weekIndex: number; weekKey: string }> = [];
    yearGroups.forEach(group => {
      if (selectedYear === group.year) {
        group.weeks.forEach((week, weekIndex) => {
          const weekKey = `${group.year}-${weekIndex}`;
          allWeeks.push({ week, year: group.year, weekIndex, weekKey });
        });
      }
    });
    return allWeeks;
  };

  // 滚动到指定周
  const scrollToWeek = (weekKey: string) => {
    if (!timelineScrollRef.current) return;
    
    const weekElement = weekRefs.current.get(weekKey);
    if (weekElement && timelineScrollRef.current) {
      const containerWidth = timelineScrollRef.current.offsetWidth;
      const weekLeft = weekElement.offsetLeft;
      const weekWidth = weekElement.offsetWidth;
      const scrollPosition = weekLeft - (containerWidth / 2) + (weekWidth / 2);
      
      timelineScrollRef.current.scrollTo({
        left: Math.max(0, scrollPosition),
        behavior: 'smooth',
      });
    }
  };

  // 滚动到本周
  const goToToday = () => {
    const todayWeek = getTodayWeek();
    const allWeeks = getAllWeeks();
    const currentWeek = allWeeks.find(w => w.week.weekStartStr === todayWeek.weekStartStr);
    if (currentWeek) {
      scrollToWeek(currentWeek.weekKey);
    }
  };

  // 滚动到上一周
  const goToPreviousWeek = () => {
    if (!timelineScrollRef.current) return;
    
    const allWeeks = getAllWeeks();
    if (allWeeks.length === 0) return;
    
    const scrollLeft = timelineScrollRef.current.scrollLeft;
    const containerWidth = timelineScrollRef.current.offsetWidth;
    const centerX = scrollLeft + containerWidth / 2;
    
    // 找到中心位置对应的周
    let currentIndex = 0;
    for (let i = 0; i < allWeeks.length; i++) {
      const weekElement = weekRefs.current.get(allWeeks[i].weekKey);
      if (weekElement) {
        const weekLeft = weekElement.offsetLeft;
        const weekWidth = weekElement.offsetWidth;
        if (centerX >= weekLeft && centerX <= weekLeft + weekWidth) {
          currentIndex = i;
          break;
        }
      }
    }
    
    const previousIndex = Math.max(0, currentIndex - 1);
    scrollToWeek(allWeeks[previousIndex].weekKey);
  };

  // 滚动到下一周
  const goToNextWeek = () => {
    if (!timelineScrollRef.current) return;
    
    const allWeeks = getAllWeeks();
    if (allWeeks.length === 0) return;
    
    const scrollLeft = timelineScrollRef.current.scrollLeft;
    const containerWidth = timelineScrollRef.current.offsetWidth;
    const centerX = scrollLeft + containerWidth / 2;
    
    // 找到中心位置对应的周
    let currentIndex = allWeeks.length - 1;
    for (let i = 0; i < allWeeks.length; i++) {
      const weekElement = weekRefs.current.get(allWeeks[i].weekKey);
      if (weekElement) {
        const weekLeft = weekElement.offsetLeft;
        const weekWidth = weekElement.offsetWidth;
        if (centerX >= weekLeft && centerX <= weekLeft + weekWidth) {
          currentIndex = i;
          break;
        }
      }
    }
    
    const nextIndex = Math.min(allWeeks.length - 1, currentIndex + 1);
    scrollToWeek(allWeeks[nextIndex].weekKey);
  };

  // 加载更多年份（暂时不需要，因为只保留2025和2026）
  const loadMoreYears = () => {
    // 功能已禁用，只保留2025和2026年
  };

  useImperativeHandle(ref, () => ({
    goToToday,
    goToPreviousWeek,
    goToNextWeek,
    loadMoreYears,
  }));

  const loadNotes = async () => {
    try {
      const allNotes = await noteService.getAllNotes();
      setNotes(allNotes);
    } catch (error) {
      console.error('Failed to load notes:', error);
    }
  };

  // 计算主线在指定X位置的Y坐标（蜿蜒曲线）
  const getTimelineY = (x: number, weekIndex: number, containerHeight: number): number => {
    const baseY = containerHeight / 2;
    const amplitude = containerHeight * 0.08; // 波动幅度（减小起伏）
    const frequency = 0.003; // 波动频率（降低频率使曲线更平缓）
    const phase = weekIndex * 0.3; // 每个周有不同的相位
    return baseY + amplitude * Math.sin((x * frequency) + phase);
  };

  // 处理主线点击：在点击位置添加笔记
  const handleTimelineClick = (e: React.MouseEvent, year: number, weekIndex: number, week: WeekInfo) => {
    const target = e.target as HTMLElement;
    // 如果点击的是笔记卡片或连线，不处理
    if (
      target.closest('.note-card') ||
      target.closest('.branch-line') ||
      target.closest('.branch-path') ||
      target.closest('.branch-click-area') ||
      target.closest('.week-divider') ||
      target.closest('.timeline-node') ||
      target.closest('.year-header')
    ) {
      return;
    }

    const weekKey = `${year}-${weekIndex}`;
    const weekContentElement = weekContentRefs.current.get(weekKey);
    if (!weekContentElement) return;

    const weekContentRect = weekContentElement.getBoundingClientRect();
    const clickX = e.clientX - weekContentRect.left;

    const weekContentHeight = weekContentElement.offsetHeight;
    
    // 计算点击位置在曲线上的实际Y坐标（节点位置）
    const nodeY = getTimelineY(clickX, weekIndex, weekContentHeight);
    
    // 检查该位置附近是否已有笔记，决定放在上方还是下方
    const weekNotes = getNotesForWeek(week);
    const cardHeight = 150;
    const branchLength = 120; // 分支长度
    const minDistance = 20; // 最小距离
    
    // 检查上方和下方是否有笔记占用
    const tolerance = 100; // 检查范围（X轴方向）
    const existingNotes = weekNotes.filter(note => {
      const noteX = (note.position_x > 0 && note.position_x < 2000) 
        ? note.position_x 
        : 900; // 默认值
      return Math.abs(noteX - clickX) < tolerance;
    });
    
    // 检查上方和下方是否有空间
    let placeAbove = false;
    let placeBelow = false;
    
    existingNotes.forEach(note => {
      const noteY = (note.position_y > 0 && note.position_y < 1000)
        ? note.position_y
        : 100; // 默认值
      const distance = Math.abs(noteY - nodeY);
      
      if (noteY < nodeY && distance < branchLength + cardHeight + minDistance) {
        placeAbove = true; // 上方被占用
      }
      if (noteY > nodeY && distance < branchLength + cardHeight + minDistance) {
        placeBelow = true; // 下方被占用
      }
    });
    
    // 决定放在上方还是下方
    let cardY: number;
    if (placeAbove && !placeBelow) {
      // 上方被占用，放在下方
      cardY = nodeY + branchLength;
    } else if (placeBelow && !placeAbove) {
      // 下方被占用，放在上方
      cardY = nodeY - branchLength - cardHeight;
    } else {
      // 随机选择或根据点击位置决定
      const random = Math.random();
      if (random < 0.5) {
        // 放在上方
        cardY = nodeY - branchLength - cardHeight;
      } else {
        // 放在下方
        cardY = nodeY + branchLength;
      }
    }
    
    // 限制在周容器范围内
    cardY = Math.max(cardHeight / 2 + 10, Math.min(weekContentHeight - cardHeight / 2 - 10, cardY));

    // 保存相对于 week-content 的坐标
    setClickPosition({ x: clickX, y: cardY, weekKey });
    setEditingNote(null);
    setIsModalOpen(true);
  };

  const handleNoteClick = (note: Note) => {
    setEditingNote(note);
    const allWeeks = getAllWeeks();
    const weekInfo = allWeeks.find(w => w.week.weekStartStr === note.week_start);
    if (weekInfo) {
      setClickPosition({
        x: note.position_x,
        y: note.position_y,
        weekKey: weekInfo.weekKey,
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveNote = async (noteData: {
    title: string;
    content: string;
    tags: string[];
    image?: File;
  }) => {
    try {
      if (editingNote) {
        await noteService.updateNote(editingNote.id, {
          ...noteData,
          imagePath: editingNote.image_path || null,
          positionX: editingNote.position_x,
          positionY: editingNote.position_y,
        });
      } else {
        // 从 weekKey 解析年份和weekIndex
        const [yearStr, weekIndexStr] = clickPosition.weekKey.split('-');
        const year = parseInt(yearStr);
        const weekIndex = parseInt(weekIndexStr);
        
        const yearGroup = yearGroups.find(g => g.year === year);
        if (!yearGroup || !yearGroup.weeks[weekIndex]) {
          alert('周信息不完整，请重试');
          return;
        }
        
        const week = yearGroup.weeks[weekIndex];
        
        await noteService.createNote({
          weekStart: week.weekStartStr,
          weekEnd: week.weekEndStr,
          title: noteData.title || '',
          content: noteData.content || '',
          tags: noteData.tags || [],
          positionX: Math.round(clickPosition.x),
          positionY: Math.round(clickPosition.y),
          image: noteData.image,
        });
      }
      await loadNotes();
      setIsModalOpen(false);
    } catch (error: any) {
      console.error('Failed to save note:', error);
      const errorMessage = error?.response?.data?.error || error?.message || '保存失败，请重试';
      alert(`保存失败: ${errorMessage}`);
    }
  };

  const handleDeleteNote = async (id: number) => {
    try {
      await noteService.deleteNote(id);
      await loadNotes();
      if (editingNote && editingNote.id === id) {
        setIsModalOpen(false);
      }
    } catch (error) {
      console.error('Failed to delete note:', error);
      alert('删除失败，请重试');
    }
  };

  // 处理节点拖动开始
  const handleNodeMouseDown = (e: React.MouseEvent, note: Note, weekKey: string) => {
    e.stopPropagation();
    e.preventDefault();
    
    const weekContentElement = weekContentRefs.current.get(weekKey);
    if (!weekContentElement) return;

    const weekContentRect = weekContentElement.getBoundingClientRect();
    const startX = e.clientX - weekContentRect.left;
    
    const nodeId = note.id;
    let currentX = startX;
    
    setDraggingNodeId(nodeId);
    setDraggingPosition({ x: startX, weekKey });

    // 添加全局事件监听
    const handleMouseMove = (e: MouseEvent) => {
      const weekContentElement = weekContentRefs.current.get(weekKey);
      if (!weekContentElement) return;

      const weekContentRect = weekContentElement.getBoundingClientRect();
      const newX = e.clientX - weekContentRect.left;
      
      // 限制在 week-content 范围内
      const weekContentWidth = weekContentElement.offsetWidth;
      const clampedX = Math.max(0, Math.min(weekContentWidth, newX));
      
      currentX = clampedX;
      setDraggingPosition({ x: clampedX, weekKey });
    };

    const handleMouseUp = async () => {
      const finalNote = notes.find(n => n.id === nodeId);
      if (!finalNote) {
        setDraggingNodeId(null);
        setDraggingPosition(null);
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        return;
      }

      // 更新笔记的 position_x（Y位置保持不变）
      try {
        await noteService.updateNote(nodeId, {
          title: finalNote.title,
          content: finalNote.content,
          tags: finalNote.tags,
          imagePath: finalNote.image_path,
          positionX: Math.round(currentX), // 新的X位置
          positionY: finalNote.position_y, // Y位置保持不变
        });
        
        // 重新加载笔记以更新显示
        await loadNotes();
      } catch (error) {
        console.error('Failed to update note position:', error);
        alert('保存位置失败，请重试');
      }

      setDraggingNodeId(null);
      setDraggingPosition(null);
      
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // 计算连线起点和终点（从节点到笔记框）
  const calculateBranchPoints = (note: Note, weekKey: string, weekIndex: number): { startX: number; startY: number; endX: number; endY: number } | null => {
    const weekContentElement = weekContentRefs.current.get(weekKey);
    if (!weekContentElement) return null;

    const weekContentHeight = weekContentElement.offsetHeight;
    
    // 如果正在拖动，使用拖动位置；否则使用保存的位置
    let relativeX = note.position_x;
    let relativeY = note.position_y;
    
    if (draggingNodeId === note.id && draggingPosition && draggingPosition.weekKey === weekKey) {
      relativeX = draggingPosition.x;
    }
    
    // 如果坐标超出合理范围，使用默认值
    if (relativeX < 0 || relativeX > 2000) {
      relativeX = 900; // 默认居中
    }
    if (relativeY < 0 || relativeY > 1000) {
      relativeY = 100; // 默认位置
    }
    
    // 计算节点在曲线上的Y位置（相对于 week-content）
    const nodeY = getTimelineY(relativeX, weekIndex, weekContentHeight);
    
    // 起点：节点在曲线上的位置（相对于 week-content）
    const startX = relativeX;
    const startY = nodeY;
    
    // 终点：笔记框顶部中心（相对于 week-content）
    const endX = relativeX; // 笔记框在节点正上方或正下方，X位置相同
    const endY = relativeY;
    
    return { startX, startY, endX, endY };
  };

  // 绘制蜿蜒曲线路径组件
  const TimelinePathSVG: React.FC<{ weekIndex: number; weekColor: { border: string } }> = ({ weekIndex, weekColor }) => {
    const pathRef = useRef<SVGPathElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
      const updatePath = () => {
        if (!svgRef.current || !pathRef.current) return;
        
        const width = svgRef.current.clientWidth;
        const height = svgRef.current.clientHeight;
        const segments = 300;
        const points: string[] = [];
        
        for (let i = 0; i <= segments; i++) {
          const x = (i / segments) * width;
          const y = getTimelineY(x, weekIndex, height);
          points.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
        }
        
        pathRef.current.setAttribute('d', points.join(' '));
      };

      updatePath();
      window.addEventListener('resize', updatePath);
      return () => window.removeEventListener('resize', updatePath);
    }, [weekIndex]);

    return (
      <svg className="timeline-path-svg" width="100%" height="100%" ref={svgRef}>
        <path
          ref={pathRef}
          fill="none"
          stroke={weekColor.border}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="timeline-curve"
        />
      </svg>
    );
  };

  const getNotesForWeek = (week: WeekInfo): Note[] => {
    return notes.filter(note => note.week_start === week.weekStartStr);
  };

  // 切换年份显示（单选模式）
  const switchYear = (year: number) => {
    setSelectedYear(year);
  };

  if (yearGroups.length === 0) {
    return (
      <div className="timeline-container" ref={containerRef}>
        <div style={{ padding: '20px', textAlign: 'center' }}>加载中...</div>
      </div>
    );
  }

  return (
    <div className="timeline-container" ref={containerRef}>
      {/* 年份选择器 */}
      <div className="year-selector">
        <div className="year-selector-title">切换年份：</div>
        <div className="year-buttons">
          {yearGroups.map(group => (
            <button
              key={group.year}
              className={`year-button ${selectedYear === group.year ? 'active' : ''}`}
              onClick={() => switchYear(group.year)}
            >
              {group.year}年
            </button>
          ))}
        </div>
      </div>

      <div className="timeline-scroll" ref={timelineScrollRef}>
        <div className="timeline-weeks">
        {yearGroups.map((yearGroup) => {
          // 只显示当前选中的年份
          if (selectedYear !== yearGroup.year) return null;
          
          return (
            <React.Fragment key={yearGroup.year}>
              {/* 年份标题 */}
              <div className="year-header">
                <h2 className="year-title">{yearGroup.year}年</h2>
                <div className="year-week-count">共 {yearGroup.weeks.length} 周</div>
              </div>
              
              {/* 该年份的所有周 */}
              {yearGroup.weeks.map((week, weekIndex) => {
                const weekKey = `${yearGroup.year}-${weekIndex}`;
                const weekNotes = getNotesForWeek(week);
                const weekColor = getWeekColor(weekIndex);
                const isCurrent = isCurrentWeek(week);
                
                return (
                  <div
                    key={weekKey}
                    className={`week-section ${isCurrent ? 'current-week' : ''}`}
                    style={{
                      backgroundColor: weekColor.secondary,
                      borderColor: weekColor.border,
                    }}
                    ref={(el) => {
                      if (el) {
                        weekRefs.current.set(weekKey, el);
                      } else {
                        weekRefs.current.delete(weekKey);
                      }
                    }}
                  >
                    <div className="week-header" style={{ borderBottomColor: weekColor.border }}>
                      <span className="week-range" style={{ color: weekColor.text }}>
                        {formatWeekRange(week)}
                      </span>
                      {isCurrent && (
                        <span className="current-indicator" style={{ backgroundColor: weekColor.border }}>
                          本周
                        </span>
                      )}
                    </div>
                    
                    <div 
                      className="week-content"
                      onClick={(e) => handleTimelineClick(e, yearGroup.year, weekIndex, week)}
                      ref={(el) => {
                        if (el) {
                          weekContentRefs.current.set(weekKey, el);
                        } else {
                          weekContentRefs.current.delete(weekKey);
                        }
                      }}
                    >
                      <TimelinePathSVG weekIndex={weekIndex} weekColor={weekColor} />
                      
                      {/* 渲染该周的笔记节点和连线 */}
                      {weekNotes.map(note => {
                        const branchPoints = calculateBranchPoints(note, weekKey, weekIndex);
                        if (!branchPoints) return null;

                        const weekContentElement = weekContentRefs.current.get(weekKey);
                        if (!weekContentElement) return null;
                        
                        return (
                          <React.Fragment key={note.id}>
                            {/* 节点（在曲线上）- 使用 absolute 定位，相对于 week-content */}
                            <div
                              className={`timeline-node ${draggingNodeId === note.id ? 'dragging' : ''}`}
                              style={{
                                position: 'absolute',
                                left: `${branchPoints.startX}px`,
                                top: `${branchPoints.startY}px`,
                                transform: 'translate(-50%, -50%)',
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                backgroundColor: weekColor.border,
                                border: '2px solid #fff',
                                boxShadow: draggingNodeId === note.id 
                                  ? '0 4px 8px rgba(0, 0, 0, 0.4)' 
                                  : '0 2px 4px rgba(0, 0, 0, 0.2)',
                                zIndex: draggingNodeId === note.id ? 10 : 5,
                                cursor: draggingNodeId === note.id ? 'grabbing' : 'grab',
                              }}
                              onMouseDown={(e) => handleNodeMouseDown(e, note, weekKey)}
                              onClick={(e) => {
                                // 如果拖动过，不触发点击事件
                                if (draggingNodeId === note.id) {
                                  e.stopPropagation();
                                  return;
                                }
                                e.stopPropagation();
                                handleNoteClick(note);
                              }}
                            />
                            
                            {/* 连线 - 使用相对坐标（absolute 定位，相对于 week-content） */}
                            <BranchLine
                              startX={branchPoints.startX}
                              startY={branchPoints.startY}
                              endX={branchPoints.endX}
                              endY={branchPoints.endY}
                              onClick={() => handleNoteClick(note)}
                            />
                            
                            {/* 笔记框 - 使用相对坐标（absolute 定位，相对于 week-content） */}
                            <NoteCard
                              note={note}
                              onClick={() => handleNoteClick(note)}
                              onDelete={handleDeleteNote}
                              weekIndex={weekIndex}
                              branchPoints={branchPoints}
                            />
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          );
        })}
        </div>
      </div>

      <NoteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveNote}
        onDelete={editingNote ? () => handleDeleteNote(editingNote.id) : undefined}
        initialNote={editingNote}
      />
    </div>
  );
});

Timeline.displayName = 'Timeline';

export default Timeline;
