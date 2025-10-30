import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Job } from '../types';
import { db } from '../services/database/db';
import './CandidateDashboard.css';

const CandidateDashboard: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    const filtered = jobs.filter(job =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredJobs(filtered);
  }, [searchTerm, jobs]);

  const loadJobs = async () => {
    const allJobs = await db.jobs.toArray();
    const activeJobs = allJobs.filter(job => job.status === 'active');
    setJobs(activeJobs);
    setFilteredJobs(activeJobs);
  };

  return (
    <div className="candidate-dashboard">
      <div className="dashboard-header">
        <h1>Find Your Dream Job</h1>
        <p>Discover opportunities that match your skills and aspirations</p>
      </div>

      <div className="search-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search jobs by title, description, or skills..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      <div className="jobs-grid">
        {filteredJobs.map(job => (
          <div key={job.id} className="job-card">
            <div className="job-card-header">
              <div className="company-info">
                <div className="company-logo">
                  {job.brandLogo ? (
                    <img src={job.brandLogo} alt={job.company} />
                  ) : (
                    <div className="logo-placeholder">🏢</div>
                  )}
                </div>
                <div className="company-details">
                  <h3>{job.company}</h3>
                  <p>{job.location}</p>
                </div>
              </div>
              <div className="job-meta">
                <span className="salary">{job.salary}</span>
              </div>
            </div>

            <div className="job-card-body">
              <h4>{job.title}</h4>
              <p className="job-description">
                {job.description?.substring(0, 120)}...
              </p>
              
              <div className="job-tags">
                {job.tags.map(tag => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
            </div>

            <div className="job-card-footer">
              <Link to={`/candidate/jobs/${job.id}`} className="view-job-btn">
                View Details
              </Link>
              <Link to={`/candidate/jobs/${job.id}/apply`} className="apply-btn">
                Apply Now
              </Link>
            </div>
          </div>
        ))}
      </div>

      {filteredJobs.length === 0 && (
        <div className="no-jobs">
          <h3>No jobs found</h3>
          <p>Try adjusting your search criteria</p>
        </div>
      )}
    </div>
  );
};

export default CandidateDashboard;