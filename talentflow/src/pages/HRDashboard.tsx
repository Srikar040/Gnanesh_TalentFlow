import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Job, Candidate } from '../types';
import { db } from '../services/database/db';
import './HRDashboard.css';

const HRDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalCandidates: 0,
    candidatesByStage: {
      applied: 0,
      screen: 0,
      tech: 0,
      offer: 0,
      hired: 0,
      rejected: 0
    }
  });
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [recentCandidates, setRecentCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const jobs = await db.jobs.toArray();
    const candidates = await db.candidates.toArray();

    const activeJobs = jobs.filter(job => job.status === 'active');
    
    const candidatesByStage = {
      applied: candidates.filter(c => c.stage === 'applied').length,
      screen: candidates.filter(c => c.stage === 'screen').length,
      tech: candidates.filter(c => c.stage === 'tech').length,
      offer: candidates.filter(c => c.stage === 'offer').length,
      hired: candidates.filter(c => c.stage === 'hired').length,
      rejected: candidates.filter(c => c.stage === 'rejected').length
    };

    setStats({
      totalJobs: jobs.length,
      activeJobs: activeJobs.length,
      totalCandidates: candidates.length,
      candidatesByStage
    });

    setRecentJobs(jobs.slice(0, 5));
    setRecentCandidates(candidates.slice(0, 5));
  };

  return (
    <div className="hr-dashboard">
      <div className="dashboard-header">
        <h1>HR Dashboard</h1>
        <p>Welcome to TalentFlow Hiring Platform</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💼</div>
          <div className="stat-info">
            <h3>{stats.totalJobs}</h3>
            <p>Total Jobs</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{stats.activeJobs}</h3>
            <p>Active Jobs</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>{stats.totalCandidates}</h3>
            <p>Total Candidates</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>{stats.candidatesByStage.hired}</h3>
            <p>Hired Candidates</p>
          </div>
        </div>
      </div>

      {/* Candidate Pipeline */}
      <div className="pipeline-section">
        <h2>Candidate Pipeline</h2>
        <div className="pipeline-stats">
          {Object.entries(stats.candidatesByStage).map(([stage, count]) => (
            <div key={stage} className="pipeline-stage">
              <span className="stage-name">{stage}</span>
              <span className="stage-count">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-content">
        {/* Recent Jobs */}
        <div className="recent-section">
          <div className="section-header">
            <h2>Recent Jobs</h2>
            <Link to="/hr/jobs" className="view-all">View All</Link>
          </div>
          <div className="jobs-list">
            {recentJobs.map(job => (
              <div key={job.id} className="job-item">
                <div className="job-info">
                  <h4>{job.title}</h4>
                  <p>{job.location} • {job.salary}</p>
                </div>
                <div className={`job-status ${job.status}`}>
                  {job.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Candidates */}
        <div className="recent-section">
          <div className="section-header">
            <h2>Recent Candidates</h2>
            <Link to="/hr/candidates" className="view-all">View All</Link>
          </div>
          <div className="candidates-list">
            {recentCandidates.map(candidate => (
              <div key={candidate.id} className="candidate-item">
                <img 
                  src={candidate.avatar} 
                  alt={candidate.name}
                  className="candidate-avatar"
                />
                <div className="candidate-info">
                  <h4>{candidate.name}</h4>
                  <p>{candidate.email}</p>
                </div>
                <div className={`candidate-stage ${candidate.stage}`}>
                  {candidate.stage}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HRDashboard;