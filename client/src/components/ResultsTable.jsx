import React from 'react';

const isRowEqual = (a, b) =>
    JSON.stringify(a) === JSON.stringify(b);

const ResultsTable = ({ results, error, feedback }) => {
    if (error) {
        return <div className="error-box">{error}</div>;
    }

    if (!results?.actual?.length && !results?.expected?.length) {
        return <div className="empty-state">Run a query to see results here.</div>;
    }

    const actual = results.actual || [];
    const expected = results.expected || [];

    const showComparison = expected.length > 0;
    const isCorrect = feedback?.isCorrect;

    const renderTable = (rows, highlightFn) => {
        if (!rows.length) return <p>No rows</p>;

        const columns = Object.keys(rows[0]);

        return (
            <div className="table-responsive">
                <table className="data-table">
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th key={col}>{col}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, i) => (
                            <tr
                                key={i}
                                className={highlightFn?.(row) || ''}
                            >
                                {columns.map((col) => (
                                    <td key={col}>{row[col]}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="results-wrapper">
            {feedback && (
                <div
                    className={`feedback ${isCorrect ? 'success' : 'error'
                        }`}
                >
                    {feedback.message}
                </div>
            )}

            {showComparison ? (
                <div className="diff-grid">
                    <div>
                        <h4>{isCorrect ? '✅' : '❌'} Your Output</h4>
                        {renderTable(actual, (row) =>
                            isCorrect ? '' : (expected.some((e) => isRowEqual(e, row)) ? '' : 'row-extra')
                        )}
                    </div>

                    <div>
                        <h4>✅ Expected Output</h4>
                        {renderTable(expected, (row) =>
                            isCorrect ? '' : (actual.some((a) => isRowEqual(a, row)) ? '' : 'row-missing')
                        )}
                    </div>
                </div>
            ) : (

                <div>
                    <h4 style={{ marginBottom: '0.5rem', opacity: 0.8 }}>Query Results</h4>
                    {renderTable(actual)}
                </div>
            )}
        </div>
    );
};

export default ResultsTable;
