import React, { useState, useEffect } from 'react';
import { Candidate, CandidateStage, Job } from '../../types';
import { db } from '../../services/database/db';
import KanbanColumn from './KanbanColumn';
import './KanbanBoard.css';

interface KanbanBoardProps {
  candidates: Candidate[];
  onCandidateUpdate: (candidateId: string, updates: Partial<Candidate>) => void;
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ 
  candidates, 
  onCandidateUpdate 
}) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    const allJobs = await db.jobs.toArray();
    setJobs(allJobs);
  };

  const stages: { stage: CandidateStage; title: string; color: string }[] = [
    { stage: 'applied', title: 'Applied', color: '#3b82f6' },
    { stage: 'screen', title: 'Screening', color: '#f59e0b' },
    { stage: 'tech', title: 'Technical', color: '#ec4899' },
    { stage: 'offer', title: 'Offer', color: '#10b981' },
    { stage: 'hired', title: 'Hired', color: '#10b981' },
    { stage: 'rejected', title: 'Rejected', color: '#ef4444' }
  ];

  const getCandidatesForStage = (stage: CandidateStage) => {
    let filtered = candidates.filter(candidate => candidate.stage === stage);
    
    if (searchTerm) {
      filtered = filtered.filter(candidate =>
        candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        jobs.find(job => job.id === candidate.jobId)?.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return filtered;
  };

  const handleDragStart = (e: React.DragEvent, candidateId: string) => {
    e.dataTransfer.setData('candidateId', candidateId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, newStage: CandidateStage) => {
    e.preventDefault();
    const candidateId = e.dataTransfer.getData('candidateId');
    
    if (candidateId) {
      const candidate = candidates.find(c => c.id === candidateId);
      if (candidate && candidate.stage !== newStage) {
        await onCandidateUpdate(candidateId, { stage: newStage });
      }
    }
  };

  const getJobTitle = (jobId: string) => {
    const job = jobs.find(j => j.id === jobId);
    return job?.title || jobId;
  };

  return (
    <div className="kanban-board">
      <div className="kanban-header">
        <h2>Candidate Pipeline</h2>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search candidates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      <div className="kanban-columns">
        {stages.map(({ stage, title, color }) => (
          <KanbanColumn
            key={stage}
            stage={stage}
            title={title}
            color={color}
            candidates={getCandidatesForStage(stage)}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            getJobTitle={getJobTitle}
          />
        ))}
      </div>
    </div>
  );
};

export default KanbanBoard;