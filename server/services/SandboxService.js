const { pgPool } = require('../config/db');

class SandboxService {
    async executeQuery(schemaName, query) {
        const client = await pgPool.connect();
        try {
            await client.query(`SET search_path TO ${schemaName}`);
            await client.query('BEGIN');

            const result = await client.query(query);

            await client.query('ROLLBACK');

            return result.rows;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
}

module.exports = new SandboxService();
