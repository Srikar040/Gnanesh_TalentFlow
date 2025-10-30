import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Layout.css';

const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isHR = user?.role === 'hr';
  const isCandidate = user?.role === 'candidate';

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-brand">
          <h2>🚀 TalentFlow</h2>
        </div>
        
        <div className="navbar-nav">
          {isHR && (
            <>
              <Link 
                to="/hr/dashboard" 
                className={`nav-link ${location.pathname.includes('dashboard') ? 'active' : ''}`}
              >
                Dashboard
              </Link>
              <Link 
                to="/hr/jobs" 
                className={`nav-link ${location.pathname.includes('/jobs') && !location.pathname.includes('candidates') ? 'active' : ''}`}
              >
                Jobs
              </Link>
              <Link 
                to="/hr/candidates" 
                className={`nav-link ${location.pathname.includes('candidates') ? 'active' : ''}`}
              >
                Candidates
              </Link>
            </>
          )}
          
          {isCandidate && (
            <>
              <Link 
                to="/candidate/jobs" 
                className={`nav-link ${location.pathname.includes('jobs') ? 'active' : ''}`}
              >
                Find Jobs
              </Link>
              <Link 
                to="/candidate/applications" 
                className={`nav-link ${location.pathname.includes('applications') ? 'active' : ''}`}
              >
                My Applications
              </Link>
            </>
          )}
        </div>

        <div className="navbar-user">
          <span className="user-info">Welcome, {user?.name}</span>
          <span className="user-role">({user?.role})</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;