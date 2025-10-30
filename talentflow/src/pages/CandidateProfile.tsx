import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Candidate, TimelineEvent, Note, Job } from '../types';
import { db } from '../services/database/db';
import NotesSection from '../components/candidates/NotesSection';
import TimelineSection from '../components/candidates/TimelineSection';
import StageSelector from '../components/candidates/StageSelector'
import './CandidateProfile.css';

const CandidateProfile: React.FC = () => {
  const { candidateId } = useParams<{ candidateId: string }>();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'timeline' | 'notes'>('profile');

  useEffect(() => {
    if (candidateId) {
      loadCandidateData();
    }
  }, [candidateId]);

  const loadCandidateData = async () => {
    try {
      setLoading(true);
      
      // Load candidate
      const candidateData = await db.candidates.get(candidateId!);
      if (!candidateData) {
        console.error('Candidate not found');
        return;
      }
      setCandidate(candidateData);

      // Load job details
      if (candidateData.jobId) {
        const jobData = await db.jobs.get(candidateData.jobId);
        setJob(jobData || null);
      }

      // Load timeline events
      await loadTimelineEvents(candidateData);

    } catch (error) {
      console.error('Error loading candidate data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTimelineEvents = async (candidateData: Candidate) => {
    // Generate timeline events based on candidate data
    const events: TimelineEvent[] = [
      {
        id: '1',
        action: 'applied',
        timestamp: candidateData.appliedAt,
        details: `Applied for ${job?.title || 'the position'}`,
        userName: 'System'
      },
      {
        id: '2',
        action: 'stage_change',
        timestamp: new Date(candidateData.appliedAt.getTime() + 24 * 60 * 60 * 1000),
        details: `Moved to ${candidateData.stage} stage`,
        userName: 'HR Manager'
      }
    ];

    // Add more events based on stage progression
    if (candidateData.stage !== 'applied') {
      events.push({
        id: '3',
        action: 'reviewed',
        timestamp: new Date(candidateData.appliedAt.getTime() + 2 * 24 * 60 * 60 * 1000),
        details: 'Profile reviewed by hiring team',
        userName: 'Hiring Manager'
      });
    }

    setTimeline(events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));
  };

  const handleStageChange = async (newStage: Candidate['stage']) => {
    if (!candidate) return;

    try {
      // Update candidate stage
      await db.candidates.update(candidate.id, { stage: newStage });
      
      // Add timeline event
      const newEvent: TimelineEvent = {
        id: `event-${Date.now()}`,
        action: 'stage_change',
        timestamp: new Date(),
        details: `Stage changed from ${candidate.stage} to ${newStage}`,
        userName: 'HR Manager'
      };

      setTimeline(prev => [newEvent, ...prev]);
      setCandidate(prev => prev ? { ...prev, stage: newStage } : null);
      
    } catch (error) {
      console.error('Error updating candidate stage:', error);
    }
  };

  const handleNoteAdded = (newNote: Note) => {
    if (!candidate) return;
    
    // Add timeline event for note
    const noteEvent: TimelineEvent = {
      id: `note-${Date.now()}`,
      action: 'note_added',
      timestamp: new Date(),
      details: `Note added: "${newNote.content.substring(0, 50)}..."`,
      userName: newNote.author
    };

    setTimeline(prev => [noteEvent, ...prev]);
  };

  if (loading) {
    return (
      <div className="candidate-profile">
        <div className="loading">Loading candidate profile...</div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="candidate-profile">
        <div className="error-state">
          <h2>Candidate not found</h2>
          <Link to="/hr/candidates" className="back-link">← Back to Candidates</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="candidate-profile">
      {/* Header */}
      <div className="profile-header">
        <Link to="/hr/candidates" className="back-link">← Back to Candidates</Link>
        
        <div className="candidate-header-info">
          <div className="candidate-avatar-section">
            <img 
              src={candidate.avatar} 
              alt={candidate.name}
              className="candidate-avatar-large"
            />
            <div className="candidate-basic-info">
              <h1>{candidate.name}</h1>
              <p className="candidate-email">{candidate.email}</p>
              <p className="candidate-phone">{candidate.phone}</p>
            </div>
          </div>

          <div className="candidate-meta">
            <div className="meta-item">
              <span className="meta-label">Applied</span>
              <span className="meta-value">
                {candidate.appliedAt.toLocaleDateString()}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Position</span>
              <span className="meta-value">
                {job?.title || candidate.jobId}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Current Stage</span>
              <div className="meta-value">
                <StageSelector
                  currentStage={candidate.stage}
                  onStageChange={handleStageChange}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button 
          className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Profile
        </button>
        <button 
          className={`tab ${activeTab === 'timeline' ? 'active' : ''}`}
          onClick={() => setActiveTab('timeline')}
        >
          Timeline
        </button>
        <button 
          className={`tab ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          Notes
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'profile' && (
          <div className="profile-tab">
            <div className="profile-details-grid">
              <div className="detail-section">
                <h3>Contact Information</h3>
                <div className="contact-info">
                  <div className="contact-item">
                    <strong>Email:</strong> {candidate.email}
                  </div>
                  <div className="contact-item">
                    <strong>Phone:</strong> {candidate.phone}
                  </div>
                  <div className="contact-item">
                    <strong>Applied:</strong> {candidate.appliedAt.toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Application Details</h3>
                <div className="application-info">
                  <div className="application-item">
                    <strong>Job:</strong> {job?.title || candidate.jobId}
                  </div>
                  <div className="application-item">
                    <strong>Location:</strong> {job?.location || 'Not specified'}
                  </div>
                  <div className="application-item">
                    <strong>Salary Range:</strong> {job?.salary || 'Not specified'}
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Stage Information</h3>
                <div className="stage-progress">
                  <div className="progress-bar">
                    {['applied', 'screen', 'tech', 'offer', 'hired'].map((stage, index) => (
                      <div
                        key={stage}
                        className={`progress-step ${
                          getStageIndex(candidate.stage) >= index ? 'completed' : ''
                        } ${candidate.stage === stage ? 'current' : ''}`}
                      >
                        <div className="step-dot"></div>
                        <span className="step-label">{stage}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'timeline' && (
          <TimelineSection 
            timeline={timeline}
            candidate={candidate}
          />
        )}

        {activeTab === 'notes' && (
          <NotesSection 
            candidate={candidate}
            onNoteAdded={handleNoteAdded}
          />
        )}
      </div>
    </div>
  );
};

// Helper function to get stage index for progress bar
const getStageIndex = (stage: Candidate['stage']): number => {
  const stages: Candidate['stage'][] = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected'];
  return stages.indexOf(stage);
};

export default CandidateProfile;