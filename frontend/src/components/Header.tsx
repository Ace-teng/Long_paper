import React from 'react';
import './Header.css';

interface HeaderProps {
  onToday?: () => void;
  onPreviousWeek?: () => void;
  onNextWeek?: () => void;
  onLoadMoreYears?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onToday, onPreviousWeek, onNextWeek, onLoadMoreYears }) => {
  return (
    <header className="header">
      <div className="header-left">
        <h1 className="app-title">长纸条</h1>
      </div>
      <div className="header-right">
        <span className="hint-text">点击主线添加笔记</span>
        {onPreviousWeek && (
          <button className="nav-button" onClick={onPreviousWeek} title="上一周">
            ←
          </button>
        )}
        {onNextWeek && (
          <button className="nav-button" onClick={onNextWeek} title="下一周">
            →
          </button>
        )}
        {onToday && (
          <button className="today-button" onClick={onToday}>
            本周
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
