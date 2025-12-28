const express = require('express');
const cors = require('cors');
const { connectMongo, connectPG } = require('./config/db');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

connectMongo();
connectPG();

const apiRoutes = require('./routes/api');
app.use('/api', apiRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
