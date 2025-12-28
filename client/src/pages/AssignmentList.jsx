import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AssignmentList = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState([]);
  const [filters, setFilters] = useState({
    difficulty: 'All',
    topic: 'All',
    search: ''
  });

  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/assignments');
        setAssignments(res.data);
      } catch (err) {
        console.error('Failed to fetch assignments', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();

    const fetchProgress = async () => {
      if (user?.userId) {
        try {
          const res = await axios.get(`http://localhost:5000/api/progress/${user.userId}`);
          setCompleted(res.data);
        } catch (err) {
          console.error("Failed to fetch progress", err);
        }
      }
    };

    fetchProgress();
  }, [user]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const topics = ['All Topics', ...new Set(assignments.map(a => a.topic || 'General'))];

  const filteredAssignments = assignments.filter(a => {
    const difficulty = a.difficulty?.toLowerCase();
    const topic = a.topic?.toLowerCase();

    const matchDifficulty =
      filters.difficulty === 'All' ||
      difficulty === filters.difficulty.toLowerCase();

    const matchTopic =
      filters.topic === 'All' ||
      topic === filters.topic.toLowerCase();

    const search = filters.search.toLowerCase();
    const matchSearch =
      a.title.toLowerCase().includes(search) ||
      a.description.toLowerCase().includes(search);

    return matchDifficulty && matchTopic && matchSearch;
  });

  if (loading) {
    return (
      <div className="flex-center" style={{ height: '50vh', color: 'var(--color-text-muted)' }}>
        Loading assignments...
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <aside className="filters-sidebar surface-panel">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search..."
            value={filters.search}
            onChange={e => handleFilterChange('search', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Topic</label>
          <select
            value={filters.topic}
            onChange={e => handleFilterChange('topic', e.target.value)}
          >
            {topics.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Difficulty</label>
          <select
            value={filters.difficulty}
            onChange={e => handleFilterChange('difficulty', e.target.value)}
          >
            <option value="All">All</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </aside>

      <section className="assignment-content">
        <header className="dashboard-header">
          <h2>Assignment Discovery Dashboard</h2>
          <span className="results-count">
            Showing {filteredAssignments.length} results
          </span>
        </header>

        <div className="assignments-grid">
          {filteredAssignments.length > 0 ? (
            filteredAssignments.map(assignment => {
              const isCompleted = completed.includes(assignment._id);

              return (
                <div
                  key={assignment._id}
                  className={`assignment-card ${isCompleted ? 'completed' : ''}`}
                  onClick={() => navigate(`/assignment/${assignment._id}`)}
                >
                  <div className="card-header">
                    <span className={`badge badge-${assignment.difficulty.toLowerCase()}`}>
                      {assignment.difficulty}
                    </span>
                  </div>

                  <h3>{assignment.title}</h3>
                  <p>{assignment.description}</p>

                  <div className="card-footer">
                    <div className={isCompleted ? 'circle-complete' : 'circle-incomplete'}></div>
                    <button className="btn-start">
                      {isCompleted ? 'Retry' : 'Start'}
                    </button>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="flex-center" style={{ height: '200px' }}>
              <p>No assignments found.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AssignmentList;