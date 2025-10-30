import React, { useState } from 'react';
import { CandidateStage } from '../../types';
import './StageSelector.css';

interface StageSelectorProps {
  currentStage: CandidateStage;
  onStageChange: (newStage: CandidateStage) => void;
}

const StageSelector: React.FC<StageSelectorProps> = ({ 
  currentStage, 
  onStageChange 
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const stages: { value: CandidateStage; label: string; color: string }[] = [
    { value: 'applied', label: 'Applied', color: '#3b82f6' },
    { value: 'screen', label: 'Screen', color: '#f59e0b' },
    { value: 'tech', label: 'Technical', color: '#ec4899' },
    { value: 'offer', label: 'Offer', color: '#10b981' },
    { value: 'hired', label: 'Hired', color: '#10b981' },
    { value: 'rejected', label: 'Rejected', color: '#ef4444' }
  ];

  const currentStageInfo = stages.find(stage => stage.value === currentStage);

  return (
    <div className="stage-selector">
      <button 
        className="stage-selector-trigger"
        onClick={() => setIsOpen(!isOpen)}
        style={{ borderLeftColor: currentStageInfo?.color }}
      >
        <span className="stage-label">{currentStageInfo?.label}</span>
        <span className="dropdown-arrow">▼</span>
      </button>

      {isOpen && (
        <div className="stage-dropdown">
          {stages.map(stage => (
            <button
              key={stage.value}
              className={`stage-option ${stage.value === currentStage ? 'selected' : ''}`}
              onClick={() => {
                onStageChange(stage.value);
                setIsOpen(false);
              }}
              style={{ borderLeftColor: stage.color }}
            >
              {stage.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default StageSelector;