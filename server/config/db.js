const mongoose = require('mongoose');
const { Pool } = require('pg');
require('dotenv').config();


const connectMongo = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('MongoDB Connection Error:', err.message);
        process.exit(1);
    }
};


const pgPool = new Pool({
    user: process.env.PG_USER,
    host: process.env.PG_HOST,
    database: process.env.PG_DATABASE,
    password: process.env.PG_PASSWORD,
    port: process.env.PG_PORT,
});

pgPool.on('error', (err, client) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
});

const connectPG = async () => {
    try {
        const client = await pgPool.connect();
        console.log('PostgreSQL Connected');
        client.release();
    } catch (err) {
        console.error('PostgreSQL Connection Error:', err.message);
    }
};

module.exports = { connectMongo, pgPool, connectPG };
