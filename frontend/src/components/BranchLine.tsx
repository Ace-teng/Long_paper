import React from 'react';
import './BranchLine.css';

interface BranchLineProps {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  onClick?: () => void;
}

const BranchLine: React.FC<BranchLineProps> = ({ startX, startY, endX, endY, onClick }) => {
  // startX, startY, endX, endY 是相对于 week-content 的坐标
  // 使用 absolute 定位，相对于 week-content

  // 使用二次贝塞尔曲线连接起点和终点
  const midX = (startX + endX) / 2;
  const midY = (startY + endY) / 2;
  const controlX = midX;
  const controlY = midY + Math.abs(endY - startY) * 0.3;
  
  // 计算SVG边界
  const padding = 20;
  const minX = Math.min(startX, endX, controlX) - padding;
  const maxX = Math.max(startX, endX, controlX) + padding;
  const minY = Math.min(startY, endY, controlY) - padding;
  const maxY = Math.max(startY, endY, controlY) + padding;
  const svgWidth = maxX - minX;
  const svgHeight = maxY - minY;
  
  // 调整坐标到SVG视图框内
  const adjustedStartX = startX - minX;
  const adjustedStartY = startY - minY;
  const adjustedEndX = endX - minX;
  const adjustedEndY = endY - minY;
  const adjustedControlX = controlX - minX;
  const adjustedControlY = controlY - minY;
  
  return (
    <svg
      className="branch-line"
      style={{
        position: 'absolute',
        top: minY,
        left: minX,
        width: svgWidth,
        height: svgHeight,
        pointerEvents: onClick ? 'all' : 'none',
        zIndex: 2,
        overflow: 'visible',
        cursor: onClick ? 'pointer' : 'default',
      }}
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      preserveAspectRatio="none"
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* 点击区域 */}
      <path
        d={`M ${adjustedStartX} ${adjustedStartY} Q ${adjustedControlX} ${adjustedControlY} ${adjustedEndX} ${adjustedEndY}`}
        fill="none"
        stroke="transparent"
        strokeWidth="10"
        strokeLinecap="round"
        className="branch-click-area"
      />
      {/* 可见线条 */}
      <path
        d={`M ${adjustedStartX} ${adjustedStartY} Q ${adjustedControlX} ${adjustedControlY} ${adjustedEndX} ${adjustedEndY}`}
        fill="none"
        stroke="#8b6f47"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.6"
        className="branch-path"
        style={{ pointerEvents: 'none' }}
      />
    </svg>
  );
};

export default BranchLine;
