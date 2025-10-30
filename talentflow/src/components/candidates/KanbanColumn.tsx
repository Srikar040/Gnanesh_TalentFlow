import React from 'react';
import { Candidate, CandidateStage } from '../../types';
import KanbanCard from './KanbanCard';
import './KanbanColumn.css';

interface KanbanColumnProps {
  stage: CandidateStage;
  title: string;
  color: string;
  candidates: Candidate[];
  onDragStart: (e: React.DragEvent, candidateId: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, newStage: CandidateStage) => void;
  getJobTitle: (jobId: string) => string;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
  stage,
  title,
  color,
  candidates,
  onDragStart,
  onDragOver,
  onDrop,
  getJobTitle
}) => {
  return (
    <div 
      className="kanban-column"
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, stage)}
    >
      <div className="column-header" style={{ borderLeftColor: color }}>
        <h3 className="column-title">{title}</h3>
        <span className="candidate-count">{candidates.length}</span>
      </div>
      
      <div className="column-content">
        {candidates.map(candidate => (
          <KanbanCard
            key={candidate.id}
            candidate={candidate}
            onDragStart={onDragStart}
            getJobTitle={getJobTitle}
          />
        ))}
        
        {candidates.length === 0 && (
          <div className="empty-column">
            <p>No candidates</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;