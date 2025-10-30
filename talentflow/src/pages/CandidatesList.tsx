// src/pages/CandidatesList.tsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
// IMPORTANT: Change 'List' import to 'FixedSizeList' since your environment now recognizes it
import { FixedSizeList } from 'react-window';
import { Candidate, CandidateStage } from '../types';
import { db } from '../services/database/db';
import KanbanBoard from '../components/candidates/KanbanBoard';
import './CandidatesList.css';

const CandidatesList: React.FC = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [filteredCandidates, setFilteredCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<CandidateStage | 'all'>('all');
  const [jobFilter, setJobFilter] = useState<string>('all');

  // Virtual list settings
  const [windowHeight, setWindowHeight] = useState(window.innerHeight - 200);
  const itemSize = 80;

  useEffect(() => {
    loadCandidates();
    window.addEventListener('resize', updateWindowHeight);
    return () => window.removeEventListener('resize', updateWindowHeight);
  }, []);

  useEffect(() => {
    filterCandidates();
  }, [candidates, searchTerm, stageFilter, jobFilter]);

  const updateWindowHeight = () => {
    setWindowHeight(window.innerHeight - 200);
  };

  const loadCandidates = async () => {
    try {
      setLoading(true);
      const all = await db.candidates.toArray();
      setCandidates(all);
    } catch (err) {
      console.error('Error loading candidates:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterCandidates = () => {
    let filtered = candidates;

    if (searchTerm) {
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (stageFilter !== 'all') {
      filtered = filtered.filter(c => c.stage === stageFilter);
    }

    if (jobFilter !== 'all') {
      filtered = filtered.filter(c => c.jobId === jobFilter);
    }

    setFilteredCandidates(filtered);
  };

  const handleCandidateUpdate = async (candidateId: string, updates: Partial<Candidate>) => {
    try {
      await db.candidates.update(candidateId, updates);
      await loadCandidates();
    } catch (err) {
      console.error('Error updating candidate:', err);
    }
  };

  const uniqueJobs = useMemo(() => {
    const jobIds = Array.from(new Set(candidates.map(c => c.jobId)));
    return jobIds;
  }, [candidates]);

  const renderRow = useCallback(
    ({ index, style }: { index: number; style: React.CSSProperties }): React.ReactElement => {
      const candidate = filteredCandidates[index];
      if (!candidate) {
        return <div style={style} className="candidate-row empty" key={`empty-${index}`}></div>;
      }

      return (
        <div style={style} className="candidate-row" key={candidate.id}>
          <div className="candidate-info">
            <img
              src={candidate.avatar}
              alt={candidate.name}
              className="candidate-avatar"
            />
            <div className="candidate-details">
              <Link to={`/hr/candidates/${candidate.id}`} className="candidate-name">
                {candidate.name}
              </Link>
              <div className="candidate-email">{candidate.email}</div>
              <div className="candidate-meta">
                <span className="candidate-phone">{candidate.phone}</span>
                <span className="candidate-job">Job: {candidate.jobId}</span>
              </div>
            </div>
          </div>

          <div className="candidate-stage">
            <span className={`stage-badge ${candidate.stage}`}>
              {candidate.stage}
            </span>
          </div>

          <div className="candidate-actions">
            <Link
              to={`/hr/candidates/${candidate.id}`}
              className="view-profile-btn"
            >
              View Profile
            </Link>
          </div>
        </div>
      );
    },
    [filteredCandidates]
  );

  if (loading) {
    return (
      <div className="candidates-list">
        <div className="loading">Loading candidates...</div>
      </div>
    );
  }

  return (
    <div className="candidates-list">
      <div className="candidates-header">
        <div className="header-content">
          <h1>Candidates Management</h1>
          <p>Manage {candidates.length} candidates</p>
        </div>
        <div className="view-toggle">
          <button
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            List View
          </button>
          <button
            className={`toggle-btn ${viewMode === 'kanban' ? 'active' : ''}`}
            onClick={() => setViewMode('kanban')}
          >
            Kanban View
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search candidates by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filter-controls">
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as CandidateStage | 'all')}
            className="filter-select"
          >
            <option value="all">All Stages</option>
            <option value="applied">Applied</option>
            <option value="screen">Screen</option>
            <option value="tech">Tech</option>
            <option value="offer">Offer</option>
            <option value="hired">Hired</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Jobs</option>
            {uniqueJobs.map(jobId => (
              <option key={jobId} value={jobId}>{jobId}</option>
            ))}
          </select>
        </div>
      </div>

      {viewMode === 'list' ? (
        <>
          <div className="results-info">
            Showing {filteredCandidates.length} of {candidates.length} candidates
          </div>

          {filteredCandidates.length > 0 ? (
            <div className="virtual-list-container" style={{ height: windowHeight }}>
              <FixedSizeList
                height={windowHeight}
                itemCount={filteredCandidates.length}
                itemSize={itemSize}
                width="100%"
              >
                {renderRow} 
              </FixedSizeList>
            </div>
          ) : (
            <div className="no-candidates">
              <h3>No candidates found</h3>
              <p>Try adjusting your search criteria</p>
            </div>
          )}
        </>
      ) : (
        <div className="kanban-container">
          <KanbanBoard
            candidates={filteredCandidates}
            onCandidateUpdate={handleCandidateUpdate}
          />
        </div>
      )}
    </div>
  );
};

export default CandidatesList;