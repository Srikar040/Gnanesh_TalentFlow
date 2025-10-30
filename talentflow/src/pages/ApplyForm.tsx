import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Job, Candidate } from '../types';
import { db } from '../services/database/db';
import { useAuth } from '../contexts/AuthContext';
import './ApplyForm.css';

const ApplyForm: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    resume: null as File | null,
    coverLetter: ''
  });

  useEffect(() => {
    if (jobId) {
      loadJob();
    }
  }, [jobId]);

  const loadJob = async () => {
    try {
      setLoading(true);
      const jobData = await db.jobs.get(jobId!);
      if (!jobData) {
        navigate('/candidate/jobs');
        return;
      }
      setJob(jobData);
    } catch (error) {
      console.error('Error loading job:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData(prev => ({
      ...prev,
      resume: file
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job || !user) return;

    setSubmitting(true);

    try {
      // Check if candidate already applied
      const existingCandidate = await db.candidates
        .where('[jobId+userId]')
        .equals([job.id, user.id])
        .first();

      if (existingCandidate) {
        alert('You have already applied for this position.');
        return;
      }

      // Create new candidate
      const newCandidate: Candidate = {
        id: `candidate-${Date.now()}`,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        stage: 'applied',
        jobId: job.id,
        userId: user.id,
        appliedAt: new Date(),
        notes: [],
        avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70) + 1}`
      };

      await db.candidates.add(newCandidate);

      // Navigate to success page or back to jobs
      alert('Application submitted successfully!');
      navigate('/candidate/jobs');

    } catch (error) {
      console.error('Error submitting application:', error);
      alert('Failed to submit application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="apply-form">
        <div className="loading">Loading job details...</div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="apply-form">
        <div className="error-state">
          <h2>Job not found</h2>
          <Link to="/candidate/jobs" className="back-link">← Back to Jobs</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="apply-form">
      <div className="form-header">
        <Link to={`/candidate/jobs/${job.id}`} className="back-link">← Back to Job Details</Link>
        <h1>Apply for {job.title}</h1>
        <p>at {job.company}</p>
      </div>

      <div className="job-summary">
        <div className="job-info">
          <h3>{job.title}</h3>
          <p>{job.company} • {job.location}</p>
          <p>{job.salary}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="application-form">
        <div className="form-section">
          <h3>Personal Information</h3>

          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="Enter your full name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              placeholder="Enter your email address"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="Enter your phone number"
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Application Details</h3>

          <div className="form-group">
            <label htmlFor="resume">Resume/CV *</label>
            <input
              type="file"
              id="resume"
              name="resume"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx"
              required
            />
            <small>Accepted formats: PDF, DOC, DOCX</small>
          </div>

          <div className="form-group">
            <label htmlFor="coverLetter">Cover Letter</label>
            <textarea
              id="coverLetter"
              name="coverLetter"
              value={formData.coverLetter}
              onChange={handleInputChange}
              rows={6}
              placeholder="Tell us why you're interested in this position and what makes you a great fit..."
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate(`/candidate/jobs/${job.id}`)}
            className="cancel-btn"
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="submit-btn"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApplyForm;
