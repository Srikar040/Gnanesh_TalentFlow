import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Job } from '../types';
import { db, seedDatabase } from '../services/database/db';
import CreateJobModal from '../components/jobs/CreateJobModal';
import { JobDragItemWrapper } from '../components/jobs/JobDragDrop';
import { useAuth } from '../contexts/AuthContext';
import './JobsBoard.css';

const JobsBoard: React.FC = () => {
  const { role } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'archived'>('all');
  const [tagFilter, setTagFilter] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      setLoading(true);
      let allJobs = await db.jobs.toArray();

      // If no jobs exist, seed the database
      if (allJobs.length === 0) {
        await seedDatabase();
        allJobs = await db.jobs.toArray();
      }

      const sortedJobs = allJobs.sort((a, b) => a.order - b.order);
      setJobs(sortedJobs);
    } catch (error) {
      console.error('Error loading jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterJobs = () => {
    let filtered = jobs;

    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(job => job.status === statusFilter);
    }

    if (tagFilter) {
      filtered = filtered.filter(job => job.tags.includes(tagFilter));
    }

    setFilteredJobs(filtered);
    setCurrentPage(1);
  };

  useEffect(() => {
    filterJobs();
  }, [jobs, searchTerm, statusFilter, tagFilter, filterJobs]);

  // Optimistic reordering
  const handleReorder = async (fromOrder: number, toOrder: number) => {
    setIsReordering(true);
    
    const originalJobs = [...jobs];
    
    try {
      const reorderedJobs = reorderJobsOptimistically(jobs, fromOrder, toOrder);
      setJobs(reorderedJobs);

      const success = await simulateReorderApiCall(fromOrder, toOrder);
      
      if (!success) {
        throw new Error('Reorder failed on server');
      }

      await updateJobOrdersInDB(reorderedJobs);
      
    } catch (error) {
      console.error('Reorder failed, rolling back:', error);
      setJobs(originalJobs);
      alert('Failed to reorder jobs. Please try again.');
    } finally {
      setIsReordering(false);
    }
  };

  const reorderJobsOptimistically = (jobs: Job[], fromOrder: number, toOrder: number): Job[] => {
    const jobToMove = jobs.find(job => job.order === fromOrder);
    if (!jobToMove) return jobs;

    const otherJobs = jobs.filter(job => job.order !== fromOrder);
    
    const newJobs = [];
    let currentOrder = 1;
    
    for (const job of otherJobs) {
      if (currentOrder === toOrder) {
        newJobs.push({ ...jobToMove, order: currentOrder });
        currentOrder++;
      }
      newJobs.push({ ...job, order: currentOrder });
      currentOrder++;
    }
    
    if (toOrder > otherJobs.length) {
      newJobs.push({ ...jobToMove, order: currentOrder });
    }
    
    return newJobs.sort((a, b) => a.order - b.order);
  };

  const simulateReorderApiCall = async (fromOrder: number, toOrder: number): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return Math.random() > 0.1;
  };

  const updateJobOrdersInDB = async (jobs: Job[]) => {
    for (const job of jobs) {
      await db.jobs.update(job.id, { order: job.order });
    }
  };

  const handleArchiveToggle = async (jobId: string, currentStatus: 'active' | 'archived') => {
    try {
      const newStatus = currentStatus === 'active' ? 'archived' : 'active';
      await db.jobs.update(jobId, { status: newStatus });
      await loadJobs();
    } catch (error) {
      console.error('Error updating job status:', error);
    }
  };

  const handleDelete = async (jobId: string, jobTitle: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete the job "${jobTitle}"? This action cannot be undone.`);
    if (!confirmed) return;

    try {
      await db.jobs.delete(jobId);
      await loadJobs();
    } catch (error) {
      console.error('Error deleting job:', error);
      alert('Failed to delete the job. Please try again.');
    }
  };

  // Get current jobs for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentJobs = filteredJobs.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);

  // Get unique tags for filter dropdown
  const allTags = Array.from(new Set(jobs.flatMap(job => job.tags)));

  if (loading) {
    return (
      <div className="jobs-board">
        <div className="loading">Loading jobs...</div>
      </div>
    );
  }

  return (
    <div className="jobs-board">
      <div className="jobs-header">
        <div className="header-content">
          <h1>{role === 'hr' ? 'Jobs Management' : 'Available Jobs'}</h1>
          <p>{role === 'hr' ? `Create and manage job postings ${isReordering ? '(Reordering...)' : ''}` : 'Browse and apply for job opportunities'}</p>
        </div>
        {role === 'hr' && (
          <button
            className="create-job-btn"
            onClick={() => setShowCreateModal(true)}
          >
            + Create New Job
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search jobs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filter-controls">
          {role === 'hr' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          )}

          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Tags</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="jobs-table-container">
        <table className="jobs-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Title</th>
              <th>Status</th>
              <th>Tags</th>
              <th>Location</th>
              <th>Salary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentJobs.map((job, index) => (
              <JobDragItemWrapper
                key={job.id}
                job={job}
                index={index}
                onReorder={handleReorder}
              >
                <tr className={job.status}>
                  <td className="order-cell">{job.order}</td>
                  <td className="title-cell">
                    <Link to={role === 'hr' ? `/hr/jobs/${job.id}` : `/candidate/jobs/${job.id}`} className="job-title-link">
                      {job.title}
                    </Link>
                    <div className="job-company">{job.company}</div>
                  </td>
                  <td>
                    <span className={`status-badge ${job.status}`}>
                      {job.status}
                    </span>
                  </td>
                  <td>
                    <div className="tags-list">
                      {job.tags.map(tag => (
                        <span key={tag} className="tag">{tag}</span>
                      ))}
                    </div>
                  </td>
                  <td>{job.location}</td>
                  <td>{job.salary}</td>
                  <td>
                    <div className="action-buttons">
                      {role === 'hr' && (
                        <>
                          <Link
                            to={`/hr/jobs/${job.id}`}
                            className="action-btn view"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleArchiveToggle(job.id, job.status)}
                            className={`action-btn ${job.status === 'active' ? 'archive' : 'activate'}`}
                          >
                            {job.status === 'active' ? 'Archive' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleDelete(job.id, job.title)}
                            className="action-btn delete"
                          >
                            Delete
                          </button>
                        </>
                      )}
                      {role === 'candidate' && (
                        <Link
                          to={`/candidate/jobs/${job.id}`}
                          className="action-btn view"
                        >
                          View Details
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              </JobDragItemWrapper>
            ))}
          </tbody>
        </table>

        {currentJobs.length === 0 && (
          <div className="no-jobs">
            <h3>No jobs found</h3>
            <p>{role === 'hr' ? 'Try adjusting your filters or create a new job' : 'Try adjusting your filters to find more jobs'}</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
            className="pagination-btn"
          >
            Previous
          </button>
          
          <span className="pagination-info">
            Page {currentPage} of {totalPages}
          </span>
          
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
            className="pagination-btn"
          >
            Next
          </button>
        </div>
      )}

      {/* Create Job Modal */}
      {showCreateModal && (
        <CreateJobModal
          onClose={() => setShowCreateModal(false)}
          onJobCreated={loadJobs}
        />
      )}
    </div>
  );
};

export default JobsBoard;
