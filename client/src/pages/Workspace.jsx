import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import QuestionPanel from '../components/QuestionPanel';
import CodeEditor from '../components/CodeEditor';
import ResultsTable from '../components/ResultsTable';

const SchemaTableNode = ({ table }) => {
    const [isExpanded, setIsExpanded] = useState(true);

    return (
        <div className="table-node">
            <div
                className="table-header"
                onClick={() => setIsExpanded(!isExpanded)}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#64748b' }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <line x1="3" y1="9" x2="21" y2="9" />
                    <line x1="9" y1="21" x2="9" y2="9" />
                </svg>
                <span className="table-name">
                    {table.tableName} <span className="toggle-indicator">[{isExpanded ? '-' : '+'}]</span>
                </span>
            </div>

            {isExpanded && (
                <div className="table-columns-tree">
                    {table.columns.map((col, idx) => (
                        <div key={col.columnName} className="column-node">
                            <span className="col-name">{col.columnName}</span>
                            <span className="col-type">[{col.dataType}]</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const Workspace = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const resultsRef = useRef(null);

    const [assignment, setAssignment] = useState(null);
    const [code, setCode] = useState('-- Write your SQL query here\nSELECT * FROM employees;');
    const [results, setResults] = useState(null);
    const [error, setError] = useState(null);
    const [hint, setHint] = useState(null);
    const [loadingHint, setLoadingHint] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        const fetchAssignment = async () => {
            const res = await axios.get(`http://localhost:5000/api/assignments/${id}`);
            setAssignment(res.data);
            setStats(res.data.stats);

            if (res.data.sampleTables?.length) {
                setCode(`SELECT * FROM ${res.data.sampleTables[0].tableName};`);
            }
        };

        fetchAssignment();
    }, [id]);

    useEffect(() => {
        if (hint) {
            const timer = setTimeout(() => {
                setHint(null);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [hint]);

    const runQuery = async () => {
        setError(null);
        setResults(null);
        setFeedback(null);

        try {
            const res = await axios.post('http://localhost:5000/api/execute', {
                assignmentId: id,
                query: code,
                userId: user?.userId || 'anonymous'
            });

            if (res.data.stats) {
                setStats(res.data.stats);
            }

            setResults({
                actual: res.data.results,
                expected: res.data.expectedResults || null,
            });

            if (res.data.message) {
                setFeedback({
                    isCorrect: res.data.isCorrect,
                    message: res.data.message,
                });
            }

            setTimeout(() => {
                resultsRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                });
            }, 100);

        } catch (err) {
            setError(err.response?.data?.error || err.message);
            setTimeout(() => {
                resultsRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                });
            }, 100);
        }
    };

    const getHint = async () => {
        setLoadingHint(true);
        setHint(null);

        try {
            const res = await axios.post('http://localhost:5000/api/hint', {
                assignmentId: id,
                query: code,
            });
            setHint(res.data.hint);
        } finally {
            setLoadingHint(false);
        }
    };

    if (!assignment) {
        return <div style={{ padding: '2rem' }}>Loading workspace…</div>;
    }

    return (
        <div className="workspace-container">
            <aside className="prompt-sidebar surface-panel panel-elevated">
                <QuestionPanel assignment={assignment} stats={stats} />
            </aside>

            <main className="editor-area">
                <div className="editor-container surface-panel panel-elevated">
                    <header className="editor-header">
                        <span>SQL Editor</span>
                        <div className="actions">
                            <div className="hint-wrapper">
                                <button
                                    className="btn-secondary"
                                    onClick={getHint}
                                    disabled={loadingHint}>
                                    {loadingHint ? 'Thinking…' : '💡 Hint'}
                                </button>
                                {hint && (
                                    <div className="hint-popup">
                                        <strong>Hint</strong>
                                        <p>{hint}</p>
                                    </div>
                                )}
                            </div>
                            <button className="btn-primary" onClick={runQuery}>
                                ▶ Run
                            </button>
                        </div>
                    </header>

                    <div className="monaco-wrapper">
                        <CodeEditor value={code} onChange={setCode} />
                    </div>

                </div>
                <div
                    ref={resultsRef}
                    className="results-container surface-panel panel-elevated"
                >
                    <ResultsTable results={results} error={error} feedback={feedback} />
                </div>
            </main>

            <aside className="schema-sidebar surface-panel panel-elevated">
                <h3>Database Schema</h3>
                {assignment.sampleTables?.map((table, idx) => (
                    <SchemaTableNode key={idx} table={table} />
                ))}
            </aside>
        </div>
    );
};

export default Workspace;
