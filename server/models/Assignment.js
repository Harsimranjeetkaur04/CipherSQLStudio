const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
    title: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, required: true, enum: ['Easy', 'Medium', 'Hard'] },
    description: { type: String },
    question: { type: String, required: true },
    sampleTables: [{
        tableName: String,
        columns: [{
            columnName: String,
            dataType: String
        }],
        rows: []
    }],
    expectedOutput: {
        type: { type: String },
        value: mongoose.Schema.Types.Mixed
    },
    defaultSchemaName: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Assignment', AssignmentSchema);
