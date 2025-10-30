import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Job, Candidate } from '../types';
import { db } from '../services/database/db';
import CreateJobModal from '../components/jobs/CreateJobModal';
import './JobDetail.css';

const JobDetail: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'candidates' | 'assessment'>('overview');

  useEffect(() => {
    if (jobId) {
      loadJobAndCandidates();
    }
  }, [jobId]);

  const loadJobAndCandidates = async () => {
    try {
      setLoading(true);
      const jobData = await db.jobs.get(jobId!);
      if (!jobData) {
        navigate('/hr/jobs');
        return;
      }
      setJob(jobData);

      // Load candidates for this job
      const allCandidates = await db.candidates.toArray();
      const jobCandidates = allCandidates.filter(candidate => candidate.jobId === jobId);
      setCandidates(jobCandidates);
    } catch (error) {
      console.error('Error loading job:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCandidatesByStage = (stage: Candidate['stage']) => {
    return candidates.filter(candidate => candidate.stage === stage);
  };

  if (loading) {
    return (
      <div className="job-detail">
        <div className="loading">Loading job details...</div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="job-detail">
        <div className="error-state">
          <h2>Job not found</h2>
          <Link to="/hr/jobs" className="back-link">← Back to Jobs</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="job-detail">
      {/* Header */}
      <div className="job-header">
        <div className="header-content">
          <Link to="/hr/jobs" className="back-link">← Back to Jobs</Link>
          <div className="job-title-section">
            <h1>{job.title}</h1>
            <div className="job-meta">
              <span className={`status-badge ${job.status}`}>{job.status}</span>
              <span className="company">{job.company}</span>
              <span className="location">{job.location}</span>
              <span className="salary">{job.salary}</span>
            </div>
          </div>
        </div>
        <div className="header-actions">
          <button 
            onClick={() => setShowEditModal(true)}
            className="edit-btn"
          >
            Edit Job
          </button>
          <Link 
            to={`/hr/assessments/${job.id}`}
            className="assessment-btn"
          >
            Manage Assessment
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab ${activeTab === 'candidates' ? 'active' : ''}`}
          onClick={() => setActiveTab('candidates')}
        >
          Candidates ({candidates.length})
        </button>
        <button 
          className={`tab ${activeTab === 'assessment' ? 'active' : ''}`}
          onClick={() => setActiveTab('assessment')}
        >
          Assessment
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="job-description-section">
              <h3>Job Description</h3>
              <p>{job.description || 'No description provided.'}</p>
            </div>

            <div className="job-details-grid">
              <div className="detail-card">
                <h4>Tags & Skills</h4>
                <div className="tags-list">
                  {job.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              </div>

              <div className="detail-card">
                <h4>Candidate Pipeline</h4>
                <div className="pipeline-stats">
                  <div className="pipeline-item">
                    <span className="stage">Applied</span>
                    <span className="count">{getCandidatesByStage('applied').length}</span>
                  </div>
                  <div className="pipeline-item">
                    <span className="stage">Screen</span>
                    <span className="count">{getCandidatesByStage('screen').length}</span>
                  </div>
                  <div className="pipeline-item">
                    <span className="stage">Tech</span>
                    <span className="count">{getCandidatesByStage('tech').length}</span>
                  </div>
                  <div className="pipeline-item">
                    <span className="stage">Offer</span>
                    <span className="count">{getCandidatesByStage('offer').length}</span>
                  </div>
                  <div className="pipeline-item">
                    <span className="stage">Hired</span>
                    <span className="count">{getCandidatesByStage('hired').length}</span>
                  </div>
                  <div className="pipeline-item">
                    <span className="stage">Rejected</span>
                    <span className="count">{getCandidatesByStage('rejected').length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'candidates' && (
          <div className="candidates-tab">
            <div className="candidates-header">
              <h3>Candidates for this Position</h3>
              <span className="total-candidates">{candidates.length} candidates</span>
            </div>

            {candidates.length > 0 ? (
              <div className="candidates-table">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Stage</th>
                      <th>Applied</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidates.map(candidate => (
                      <tr key={candidate.id}>
                        <td>
                          <div className="candidate-info">
                            <img 
                              src={candidate.avatar} 
                              alt={candidate.name}
                              className="candidate-avatar"
                            />
                            <Link 
                              to={`/hr/candidates/${candidate.id}`}
                              className="candidate-name"
                            >
                              {candidate.name}
                            </Link>
                          </div>
                        </td>
                        <td>{candidate.email}</td>
                        <td>
                          <span className={`stage-badge ${candidate.stage}`}>
                            {candidate.stage}
                          </span>
                        </td>
                        <td>
                          {new Date(candidate.appliedAt).toLocaleDateString()}
                        </td>
                        <td>
                          <Link 
                            to={`/hr/candidates/${candidate.id}`}
                            className="view-candidate-btn"
                          >
                            View Profile
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="no-candidates">
                <h4>No candidates yet</h4>
                <p>Candidates will appear here when they apply for this position.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'assessment' && (
          <div className="assessment-tab">
            <div className="assessment-info">
              <h3>Job Assessment</h3>
              <p>Create and manage assessments for this job position.</p>
              <Link 
                to={`/hr/assessments/${job.id}`}
                className="manage-assessment-btn"
              >
                Manage Assessment
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Edit Job Modal */}
      {showEditModal && job && (
        <CreateJobModal
          onClose={() => setShowEditModal(false)}
          onJobCreated={loadJobAndCandidates}
          editJob={job}
        />
      )}
    </div>
  );
};

export default JobDetail;