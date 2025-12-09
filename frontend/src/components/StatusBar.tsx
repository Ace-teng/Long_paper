import React from 'react';
import './StatusBar.css';

const StatusBar: React.FC = () => {
  return (
    <footer className="status-bar">
      <div className="status-left">
        <span>长纸条 v1.0.0</span>
      </div>
      <div className="status-right">
        <span>横向滚动查看时间轴</span>
      </div>
    </footer>
  );
};

export default StatusBar;

