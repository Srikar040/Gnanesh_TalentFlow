import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Assessment, Question, QuestionType, Job } from '../types';
import { db } from '../services/database/db';
import AssessmentForm from '../components/assessments/AssessmentForm'
import AssessmentPreview from '../components/assessments/AssessmentPreview';
import './AssessmentBuilder.css';

const AssessmentBuilder: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'builder' | 'preview'>('builder');
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (jobId) {
      loadAssessmentData();
    }
  }, [jobId]);

  const loadAssessmentData = async () => {
    try {
      setLoading(true);
      
      // Load job details
      const jobData = await db.jobs.get(jobId!);
      setJob(jobData || null);

      // Load or create assessment
      let assessmentData = await db.assessments.get(jobId!);
      
      if (!assessmentData) {
        // Create default assessment structure
        assessmentData = {
          id: jobId!,
          jobId: jobId!,
          title: `${jobData?.title || 'Job'} Assessment`,
          description: 'Custom assessment for this position',
          sections: [
            {
              id: 'section-1',
              title: 'Technical Skills',
              questions: []
            }
          ]
        };
        await db.assessments.add(assessmentData);
      }
      
      setAssessment(assessmentData);
    } catch (error) {
      console.error('Error loading assessment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssessmentUpdate = async (updatedAssessment: Assessment) => {
    try {
      await db.assessments.put(updatedAssessment);
      setAssessment(updatedAssessment);
      setIsDirty(false);
    } catch (error) {
      console.error('Error saving assessment:', error);
    }
  };

  const handleChange = (updates: Partial<Assessment>) => {
    if (assessment) {
      const updatedAssessment = { ...assessment, ...updates };
      setAssessment(updatedAssessment);
      setIsDirty(true);
    }
  };

  const handleSave = () => {
    if (assessment) {
      handleAssessmentUpdate(assessment);
    }
  };

  if (loading) {
    return (
      <div className="assessment-builder">
        <div className="loading">Loading assessment builder...</div>
      </div>
    );
  }

  if (!assessment || !job) {
    return (
      <div className="assessment-builder">
        <div className="error-state">
          <h2>Assessment not found</h2>
          <Link to="/hr/jobs" className="back-link">← Back to Jobs</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="assessment-builder">
      {/* Header */}
      <div className="builder-header">
        <Link to={`/hr/jobs/${jobId}`} className="back-link">← Back to Job</Link>
        
        <div className="header-content">
          <div>
            <h1>Assessment Builder</h1>
            <p className="job-title">For: {job.title}</p>
          </div>
          
          <div className="header-actions">
            {isDirty && (
              <span className="unsaved-changes">Unsaved changes</span>
            )}
            <button 
              onClick={handleSave}
              disabled={!isDirty}
              className="save-btn"
            >
              Save Assessment
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="builder-tabs">
        <button 
          className={`tab ${activeTab === 'builder' ? 'active' : ''}`}
          onClick={() => setActiveTab('builder')}
        >
          📝 Builder
        </button>
        <button 
          className={`tab ${activeTab === 'preview' ? 'active' : ''}`}
          onClick={() => setActiveTab('preview')}
        >
          👀 Preview
        </button>
      </div>

      {/* Content */}
      <div className="builder-content">
        {activeTab === 'builder' ? (
          <AssessmentForm
            assessment={assessment}
            onChange={handleChange}
            onSave={handleAssessmentUpdate}
          />
        ) : (
          <AssessmentPreview
            assessment={assessment}
            job={job}
          />
        )}
      </div>
    </div>
  );
};

export default AssessmentBuilder;