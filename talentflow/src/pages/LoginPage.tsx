import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './LoginPage.css';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const setDemoCredentials = (role: 'hr' | 'candidate') => {
    if (role === 'hr') {
      setEmail('hr@talentflow.com');
      setPassword('demo');
    } else {
      setEmail('candidate@example.com');
      setPassword('demo');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const success = await login(email, password);
      if (!success) {
        setError('Invalid credentials. Use hr@talentflow.com or candidate@example.com');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>🚀 TalentFlow</h1>
          <p>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="login-button"
          >
            {isLoading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="demo-credentials">
          <h3>Demo Credentials:</h3>
          <div className="demo-buttons">
            <button
              type="button"
              onClick={() => setDemoCredentials('hr')}
              className="demo-button hr"
            >
              Use HR Credentials
            </button>
            <button
              type="button"
              onClick={() => setDemoCredentials('candidate')}
              className="demo-button candidate"
            >
              Use Candidate Credentials
            </button>
          </div>
          <div className="credentials-info">
            <p><strong>HR:</strong> hr@talentflow.com / demo</p>
            <p><strong>Candidate:</strong> candidate@example.com / demo</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;