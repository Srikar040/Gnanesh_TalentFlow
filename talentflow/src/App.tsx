import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { seedDatabase } from './services/database/db';
import LoginPage from './pages/LoginPage';
import HRDashboard from './pages/HRDashboard';
import CandidateDashboard from './pages/CandidateDashboard';
import JobsBoard from './pages/JobsBoard';
import JobDetail from './pages/JobDetail';
import CandidatesList from './pages/CandidatesList';
import CandidateProfile from './pages/CandidateProfile';
import AssessmentBuilder from './pages/AssessmentBuilder';
import ApplyForm from './pages/ApplyForm';
import Layout from './components/layout/Layout';
import './App.css';

// Protected Route Component
const ProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  allowedRoles?: ('hr' | 'candidate')[] 
}> = ({ children, allowedRoles = ['hr', 'candidate'] }) => {
  const { isAuthenticated, role } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (role && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated, role } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={
        isAuthenticated ? 
          <Navigate to={role === 'hr' ? '/hr/dashboard' : '/candidate/jobs'} replace /> 
          : <LoginPage />
      } />
      
      {/* HR Routes */}
      <Route path="/hr" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<HRDashboard />} />
        <Route path="jobs" element={<JobsBoard />} />
        <Route path="jobs/:jobId" element={<JobDetail />} />
        <Route path="candidates" element={<CandidatesList />} />
        <Route path="candidates/:candidateId" element={<CandidateProfile />} />
        <Route path="assessments/:jobId" element={<AssessmentBuilder />} />
      </Route>
      
      {/* Candidate Routes */}
      <Route path="/candidate" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="jobs" element={<CandidateDashboard />} />
        <Route path="jobs/:jobId" element={<JobDetail />} />
        <Route path="jobs/:jobId/apply" element={<ApplyForm />} />
        <Route path="assessments/:assessmentId" element={<div>Take Assessment</div>} />
      </Route>
      
      <Route path="/" element={
        <Navigate to={isAuthenticated ? 
          (role === 'hr' ? '/hr/dashboard' : '/candidate/jobs') 
          : '/login'
        } replace />
      } />
      
      <Route path="*" element={<div>404 - Page Not Found</div>} />
    </Routes>
  );
};

const App: React.FC = () => {
useEffect(() => {
  // Initialize database with seed data
  seedDatabase();
  
  // Start MSW in development
  if (process.env.NODE_ENV === 'development') {
    const initializeMsw = async () => {
      const { worker } = await import('./services/api/mocks/browser');
      await worker.start();
    };
    initializeMsw();
  }
}, []);

  return (
    <DndProvider backend={HTML5Backend}>
      <Router>
        <AuthProvider>
          <div className="App">
            <AppRoutes />
          </div>
        </AuthProvider>
      </Router>
    </DndProvider>
  );
};

export default App;