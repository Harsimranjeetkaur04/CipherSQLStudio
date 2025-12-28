const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const UserProgress = require('../models/UserProgress');
const User = require('../models/User');
const SandboxService = require('../services/SandboxService');
const LLMService = require('../services/LLMService');

router.post('/auth/signup', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ error: 'User already exists' });

        const user = new User({ email, password });
        await user.save();

        res.json({ userId: user._id, email: user.email });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user || user.password !== password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        res.json({ userId: user._id, email: user.email });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/assignments', async (req, res) => {
    console.log("GET /assignments");
    try {
        const assignments = await Assignment.find({}, 'title difficulty description question topic');
        res.json(assignments);
        console.log(`Returned ${assignments.length} assignments`);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/assignments/:id', async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

        const totalAttemptsDoc = await UserProgress.aggregate([
            { $match: { assignmentId: assignment._id } },
            { $group: { _id: null, total: { $sum: "$attempts" }, successful: { $sum: "$successfulAttempts" } } }
        ]);

        const stats = totalAttemptsDoc[0] || { total: 0, successful: 0 };
        const successRate = stats.total > 0 ? Math.round((stats.successful / stats.total) * 100) : 0;

        const responseData = {
            ...assignment.toObject(),
            stats: {
                attempts: stats.total,
                successRate: `${successRate}%`
            }
        };

        res.json(responseData);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/execute', async (req, res) => {
    const { assignmentId, query, userId = "anonymous" } = req.body;
    try {
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

        const results = await SandboxService.executeQuery(assignment.defaultSchemaName, query);

        let isCorrect = false;
        let message = "Incorrect output.";

        if (assignment.expectedOutput) {
            const expected = assignment.expectedOutput;

            if (expected.type === 'table') {
                const resultStr = JSON.stringify(results);
                const expectedStr = JSON.stringify(expected.value);

                if (resultStr === expectedStr) {
                    isCorrect = true;
                } else if (results.length === expected.value.length) {
                    if (JSON.stringify(results) === JSON.stringify(expected.value)) {
                        isCorrect = true;
                    }
                }
            } else if (expected.type === 'column') {
                const values = results.map(r => Object.values(r)[0]);
                if (JSON.stringify(values.sort()) === JSON.stringify(expected.value.sort())) {
                    isCorrect = true;
                }
            }
        }

        if (isCorrect) message = "Correct!";

        let progress = await UserProgress.findOne({ userId, assignmentId });
        if (!progress) {
            progress = new UserProgress({ userId, assignmentId });
        }

        progress.attempts += 1;
        progress.lastQuery = query;
        if (isCorrect) {
            progress.successfulAttempts = (progress.successfulAttempts || 0) + 1;
            if (!progress.isSolved) {
                progress.isSolved = true;
                progress.status = 'completed';
            }
        }
        await progress.save();

        const totalAttemptsDoc = await UserProgress.aggregate([
            { $match: { assignmentId: assignment._id } },
            { $group: { _id: null, total: { $sum: "$attempts" }, successful: { $sum: "$successfulAttempts" } } }
        ]);

        const stats = totalAttemptsDoc[0] || { total: 0, successful: 0 };
        const successRate = stats.total > 0 ? Math.round((stats.successful / stats.total) * 100) : 0;

        res.json({
            results,
            isCorrect,
            message,
            stats: {
                attempts: stats.total,
                successRate: `${successRate}%`
            },
            expectedResults: assignment.expectedOutput?.value || null
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.post('/hint', async (req, res) => {
    const { assignmentId, query } = req.body;
    try {
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

        const hint = await LLMService.getHint(assignment.question, query, assignment.sampleTables);
        res.json({ hint });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/progress/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const completed = await UserProgress.find({
            userId,
            isSolved: true
        }, 'assignmentId');

        res.json(completed.map(p => p.assignmentId));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
