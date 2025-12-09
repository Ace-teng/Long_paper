import React, { useRef } from 'react';
import Header from './components/Header';
import Timeline, { TimelineHandle } from './components/Timeline';
import './App.css';

const App: React.FC = () => {
  const timelineRef = useRef<TimelineHandle>(null);

  const handleToday = () => {
    timelineRef.current?.goToToday();
  };

  const handlePreviousWeek = () => {
    timelineRef.current?.goToPreviousWeek();
  };

  const handleNextWeek = () => {
    timelineRef.current?.goToNextWeek();
  };

  const handleLoadMoreYears = () => {
    timelineRef.current?.loadMoreYears();
  };

  return (
    <div className="app">
      <Header 
        onToday={handleToday}
        onPreviousWeek={handlePreviousWeek}
        onNextWeek={handleNextWeek}
        onLoadMoreYears={handleLoadMoreYears}
      />
      <main className="main-content">
        <Timeline ref={timelineRef} />
      </main>
    </div>
  );
};

export default App;
