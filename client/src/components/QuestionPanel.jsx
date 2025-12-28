import React from 'react';

const QuestionPanel = ({ assignment, stats }) => {
    if (!assignment) return <div className="question-panel">Loading...</div>;

    const displayStats = stats || assignment.stats || {};

    return (
        <div className="question-panel">
            <h2>{assignment.title}</h2>

            <div className="section">
                <h3>Question</h3>
                <p>{assignment.question}</p>
            </div>

            <div className="stats-container">
                <div className="stat-box">
                    <span className="label">Attempts</span>
                    <span className="value">{displayStats?.attempts || 0}</span>
                </div>

                <div className="stat-box success">
                    <span className="label">Success Rate</span>
                    <span className="value">{displayStats?.successRate || '0%'}</span>
                </div>
            </div>

            <div className="section">
                <h3>Description</h3>
                <p>{assignment.description}</p>
            </div>

            <div className="section">
                <h3>Schema & Sample Data</h3>

                {assignment.sampleTables?.map((table, idx) => (
                    <div key={idx} className="table-block">
                        <p className="table-title">Table: {table.tableName}</p>



                        {table.rows?.length > 0 && (
                            <div className="table-responsive">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            {table.columns.map(c => (
                                                <th key={c.columnName}>{c.columnName}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {table.rows.map((row, i) => (
                                            <tr key={i}>
                                                {table.columns.map(c => (
                                                    <td key={c.columnName}>{row[c.columnName]}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default QuestionPanel;
