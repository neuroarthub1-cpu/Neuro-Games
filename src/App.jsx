import React, { useState } from 'react';
import TrafficLightSort from './games/TrafficLightSort';
import SpatialSequenceRecall from './games/SpatialSequenceRecall';
import DistractorTrailFollow from './games/DistractorTrailFollow';
import MentalRotationChallenge from './games/MentalRotationChallenge';
import { Gamepad2, Brain, Sparkles, Activity } from 'lucide-react';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('sort');

  const renderGame = () => {
    switch (activeTab) {
      case 'sort':
        return <TrafficLightSort />;
      case 'sequence':
        return <SpatialSequenceRecall />;
      case 'trail':
        return <DistractorTrailFollow />;
      case 'rotation':
        return <MentalRotationChallenge />;
      default:
        return <TrafficLightSort />;
    }
  };

  return (
    <div className="flex-col h-full w-full">
      <div className="main-content">
        {renderGame()}
      </div>

      <nav className="bottom-nav">
        <button
          className={`nav-item ${activeTab === 'sort' ? 'active' : ''}`}
          onClick={() => setActiveTab('sort')}
        >
          <Activity size={24} />
          <span>Sort</span>
        </button>
        <button
          className={`nav-item ${activeTab === 'sequence' ? 'active' : ''}`}
          onClick={() => setActiveTab('sequence')}
        >
          <Brain size={24} />
          <span>Sequence</span>
        </button>
        <button
          className={`nav-item ${activeTab === 'trail' ? 'active' : ''}`}
          onClick={() => setActiveTab('trail')}
        >
          <Sparkles size={24} />
          <span>Trail</span>
        </button>
        <button
          className={`nav-item ${activeTab === 'rotation' ? 'active' : ''}`}
          onClick={() => setActiveTab('rotation')}
        >
          <Gamepad2 size={24} />
          <span>Rotate</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
