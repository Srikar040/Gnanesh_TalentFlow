import React from 'react';
import { Link } from 'react-router-dom';
import { Candidate } from '../../types';
import './KanbanCard.css';

interface KanbanCardProps {
  candidate: Candidate;
  onDragStart: (e: React.DragEvent, candidateId: string) => void;
  getJobTitle: (jobId: string) => string;
}

const KanbanCard: React.FC<KanbanCardProps> = ({ 
  candidate, 
  onDragStart,
  getJobTitle 
}) => {
  const handleDragStart = (e: React.DragEvent) => {
    onDragStart(e, candidate.id);
  };

  const getDaysSinceApplied = () => {
    const applied = candidate.appliedAt;
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - applied.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div 
      className="kanban-card"
      draggable
      onDragStart={handleDragStart}
    >
      <div className="card-header">
        <img 
          src={candidate.avatar} 
          alt={candidate.name}
          className="candidate-avatar"
        />
        <div className="candidate-info">
          <Link 
            to={`/hr/candidates/${candidate.id}`}
            className="candidate-name"
            onClick={(e) => e.stopPropagation()}
          >
            {candidate.name}
          </Link>
          <div className="candidate-email">{candidate.email}</div>
        </div>
      </div>
      
      <div className="card-content">
        <div className="job-title">{getJobTitle(candidate.jobId)}</div>
        <div className="candidate-meta">
          <span className="applied-days">{getDaysSinceApplied()} days ago</span>
          {candidate.phone && (
            <span className="candidate-phone">{candidate.phone}</span>
          )}
        </div>
      </div>
      
      <div className="card-actions">
        <Link 
          to={`/hr/candidates/${candidate.id}`}
          className="view-profile-btn"
          onClick={(e) => e.stopPropagation()}
        >
          View
        </Link>
      </div>
    </div>
  );
};

export default KanbanCard;