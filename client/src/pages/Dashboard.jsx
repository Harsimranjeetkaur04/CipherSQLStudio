import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ completed: 0, total: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProgress = async () => {
            if (!user?.userId) return;
            try {
                const progressRes = await axios.get(`http://localhost:5000/api/progress/${user.userId}`);
                const completedCount = progressRes.data.length;

                const assignmentsRes = await axios.get('http://localhost:5000/api/assignments');
                const totalCount = assignmentsRes.data.length;

                setStats({ completed: completedCount, total: totalCount });
            } catch (err) {
                console.error("Failed to fetch dashboard stats", err);
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();
    }, [user]);

    return (
        <div className="user-dashboard-container">
            <div className="dashboard-header">
                <h1>Welcome, <span className="text-gradient">{user?.email?.split('@')[0]}</span></h1>
                <p className="subtitle">Ready to continue your SQL mastery?</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card surface-panel">
                    <h3>Completed Assignments</h3>
                    <div className="stat-value">{loading ? '...' : stats.completed} <span className="stat-total">/ {stats.total}</span></div>
                    <div className="progress-bar-bg">
                        <div
                            className="progress-bar-fill"
                            style={{ width: `${stats.total ? (stats.completed / stats.total) * 100 : 0}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            <div className="action-area">
                <button
                    className="btn-primary"
                    onClick={() => navigate('/assignments')}
                    style={{ fontSize: '1.2rem', padding: '1rem 2rem' }}
                >
                    👉 Continue Practice
                </button>
            </div>
        </div>
    );
};

export default Dashboard;
