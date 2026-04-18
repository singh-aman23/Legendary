'use client';

import React, { useState } from 'react';
import axios from 'axios';
import { Search, RefreshCw, ExternalLink } from 'lucide-react';

// Utility for Codeforces difficulty colors
const getDifficultyClass = (rating) => {
  if (!rating) return '';
  if (rating <= 1100) return 'diff-gray';
  if (rating <= 1300) return 'diff-green';
  if (rating <= 1500) return 'diff-cyan';
  if (rating <= 1800) return 'diff-blue';
  if (rating <= 2000) return 'diff-purple';
  if (rating <= 2200) return 'diff-orange';
  return 'diff-red';
};

export default function Home() {
  const [rating, setRating] = useState('');
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchProblems = async (targetRating) => {
    if (!targetRating) {
      setError('Please enter a valid rating.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`/api/problems?rating=${targetRating}`);
      setProblems(response.data);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('An error occurred while fetching problems.');
      }
      setProblems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchProblems(rating);
  };

  const handleTryAnother = () => {
    fetchProblems(rating);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>LEGENDARY</h1>
      </header>

      <main className="main-content">
        <div className="panel">
          <h2>Find Codeforces Problems</h2>
          <form onSubmit={handleSubmit} className="search-form">
            <input
              type="number"
              className="search-input"
              placeholder="Enter rating (e.g., 800, 1200, 1500)"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              min="800"
              max="3500"
              step="100"
              required
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Search size={18} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              Search
            </button>
          </form>
          
          {error && <div className="error-message">{error}</div>}
        </div>

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Fetching legendary problems...</p>
          </div>
        )}

        {!loading && problems.length > 0 && (
          <div className="panel">
            <h2>
              Results for Rating: <span className={getDifficultyClass(parseInt(rating))}>{rating}</span>
            </h2>
            <table className="problems-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Problem Name</th>
                  <th>ID</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {problems.map((problem, index) => (
                  <tr key={`${problem.contestId}-${problem.index}`}>
                    <td>{index + 1}</td>
                    <td>
                      <a 
                        href={`https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`problem-link ${getDifficultyClass(problem.rating)}`}
                      >
                        {problem.name}
                      </a>
                    </td>
                    <td>{problem.contestId}{problem.index}</td>
                    <td>
                      <a 
                        href={`https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn"
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem' }}
                      >
                        <ExternalLink size={14} style={{ verticalAlign: 'middle' }} /> Solve
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            <div className="actions">
              <button onClick={handleTryAnother} className="btn" disabled={loading}>
                <RefreshCw size={18} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                Try Another Set
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
