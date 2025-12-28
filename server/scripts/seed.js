const mongoose = require('mongoose');
const { Pool } = require('pg');
const Assignment = require('../models/Assignment');
const UserProgress = require('../models/UserProgress');
require('dotenv').config();

const assignments = [
    {
        title: "Basic Selection",
        topic: "Basic Queries",
        difficulty: "Easy",
        description: "Retrieve all columns from the employees table.",
        question: "Select all data from the 'employees' table.",
        defaultSchemaName: "schema_easy_1",
        sampleTables: [
            {
                tableName: "employees",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                    { columnName: "department", dataType: "TEXT" },
                    { columnName: "salary", dataType: "INTEGER" }
                ],
                rows: [
                    { id: 1, name: "Alice", department: "HR", salary: 50000 },
                    { id: 2, name: "Bob", department: "Engineering", salary: 80000 },
                    { id: 3, name: "Charlie", department: "Engineering", salary: 75000 }
                ]
            }
        ],
        expectedOutput: {
            type: "table",
            value: [
                { id: 1, name: "Alice", department: "HR", salary: 50000 },
                { id: 2, name: "Bob", department: "Engineering", salary: 80000 },
                { id: 3, name: "Charlie", department: "Engineering", salary: 75000 }
            ]
        }
    },
    {
        title: "High Earners",
        topic: "Basic Queries",
        difficulty: "Easy",
        description: "Find employees earning more than 70000.",
        question: "Select name and salary of employees where salary is greater than 70000.",
        defaultSchemaName: "schema_easy_2",
        sampleTables: [
            {
                tableName: "employees",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                    { columnName: "salary", dataType: "INTEGER" }
                ],
                rows: [
                    { id: 1, name: "Alice", salary: 50000 },
                    { id: 2, name: "Bob", salary: 80000 },
                    { id: 3, name: "Charlie", salary: 75000 }
                ]
            }
        ],
        expectedOutput: {
            type: "table",
            value: [
                { name: "Bob", salary: 80000 },
                { name: "Charlie", salary: 75000 }
            ]
        }
    },

    {
        title: "Department Count",
        topic: "Aggregates",
        difficulty: "Medium",
        description: "Count how many employees are in each department.",
        question: "Select department and count of employees as 'emp_count' from employees table, grouped by department.",
        defaultSchemaName: "schema_med_1",
        sampleTables: [
            {
                tableName: "employees",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                    { columnName: "department", dataType: "TEXT" }
                ],
                rows: [
                    { id: 1, name: "Alice", department: "HR" },
                    { id: 2, name: "Bob", department: "Engineering" },
                    { id: 3, name: "Charlie", department: "Engineering" },
                    { id: 4, name: "David", department: "marketing" }
                ]
            }
        ],
        expectedOutput: {
            type: "table",
            value: [
                { department: "Engineering", emp_count: "2" },
                { department: "HR", emp_count: "1" },
                { department: "marketing", emp_count: "1" }
            ]
        }
    },
    {
        title: "Medium Selection",
        topic: "Basic Queries",
        difficulty: "Medium",
        description: "Get names of all Developers using WHERE clause.",
        question: "Select the name of employees where the role is 'Developer'.",
        defaultSchemaName: "schema_med_2",
        sampleTables: [
            {
                tableName: "employees",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                    { columnName: "role", dataType: "TEXT" }
                ],
                rows: [
                    { id: 1, name: "Alice", role: "Manager" },
                    { id: 2, name: "Bob", role: "Developer" },
                    { id: 3, name: "Charlie", role: "Designer" },
                    { id: 4, name: "David", role: "Developer" }
                ]
            }
        ],
        expectedOutput: {
            type: "table",
            value: [
                { name: "Bob" },
                { name: "David" }
            ]
        }
    },

    {
        title: "Department Budget",
        topic: "Aggregates",
        difficulty: "Hard",
        description: "Calculate total salary budget per department, ordered by budget descending.",
        question: "Select department and sum of salary as 'total_budget' from employees group by department order by total_budget desc.",
        defaultSchemaName: "schema_hard_1",
        sampleTables: [
            {
                tableName: "employees",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                    { columnName: "department", dataType: "TEXT" },
                    { columnName: "salary", dataType: "INTEGER" }
                ],
                rows: [
                    { id: 1, name: "Alice", department: "Engineering", salary: 120000 },
                    { id: 2, name: "Bob", department: "Engineering", salary: 100000 },
                    { id: 3, name: "Charlie", department: "Sales", salary: 80000 },
                    { id: 4, name: "David", department: "Sales", salary: 90000 },
                    { id: 5, name: "Eve", department: "HR", salary: 60000 }
                ]
            }
        ],
        expectedOutput: {
            type: "table",
            value: [
                { department: "Engineering", total_budget: "220000" },
                { department: "Sales", total_budget: "170000" },
                { department: "HR", total_budget: "60000" }
            ]
        }
    },
    {
        title: "Employee Department Locations",
        topic: "Joins",
        difficulty: "Hard",
        description: "Join Employees with Departments to show employee name and city.",
        question: "Select e.name, d.city from employees e join departments d on e.dept_id = d.id order by e.name.",
        defaultSchemaName: "schema_hard_2",
        sampleTables: [
            {
                tableName: "departments",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "dept_name", dataType: "TEXT" },
                    { columnName: "city", dataType: "TEXT" }
                ],
                rows: [
                    { id: 101, dept_name: "Engineering", city: "San Francisco" },
                    { id: 102, dept_name: "Sales", city: "New York" },
                    { id: 103, dept_name: "HR", city: "Chicago" }
                ]
            },
            {
                tableName: "employees",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                    { columnName: "dept_id", dataType: "INTEGER" },
                    { columnName: "salary", dataType: "INTEGER" }
                ],
                rows: [
                    { id: 1, name: "Alice", dept_id: 101, salary: 120000 },
                    { id: 2, name: "Bob", dept_id: 101, salary: 100000 },
                    { id: 3, name: "Charlie", dept_id: 102, salary: 80000 },
                    { id: 4, name: "David", dept_id: 102, salary: 90000 }
                ]
            }
        ],
        expectedOutput: {
            type: "table",
            value: [
                { name: "Alice", city: "San Francisco" },
                { name: "Bob", city: "San Francisco" },
                { name: "Charlie", city: "New York" },
                { name: "David", city: "New York" }
            ]
        }
    },
    {
        title: "Above Average Salary",
        topic: "Subqueries",
        difficulty: "Hard",
        description: "Find employees who earn more than the average salary of all employees.",
        question: "Select name, salary from employees where salary > (select avg(salary) from employees) order by salary desc.",
        defaultSchemaName: "schema_hard_3",
        sampleTables: [
            {
                tableName: "employees",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                    { columnName: "salary", dataType: "INTEGER" }
                ],
                rows: [
                    { id: 1, name: "Alice", salary: 50000 },
                    { id: 2, name: "Bob", salary: 100000 },
                    { id: 3, name: "Charlie", salary: 75000 },
                    { id: 4, name: "David", salary: 120000 },
                    { id: 5, name: "Eve", salary: 60000 }
                ]
            }
        ],
        expectedOutput: {
            type: "table",
            value: [
                { name: "David", salary: 120000 },
                { name: "Bob", salary: 100000 }
            ]
        }
    }
];

const seed = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Mongo Connected');
    console.log('Mongo Connected');
    await Assignment.deleteMany({});
    await UserProgress.deleteMany({});
    console.log('Cleared Assignments and User Progress');

    const pool = new Pool({
        user: process.env.PG_USER,
        host: process.env.PG_HOST,
        database: process.env.PG_DATABASE,
        password: process.env.PG_PASSWORD,
        port: process.env.PG_PORT,
    });
    const pgClient = await pool.connect();
    console.log('Postgres Connected');

    for (const data of assignments) {
        const assignment = new Assignment(data);
        await assignment.save();
        console.log(`Saved Assignment: ${data.title}`);

        const schema = data.defaultSchemaName;
        await pgClient.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
        await pgClient.query(`CREATE SCHEMA ${schema}`);
        console.log(`Created Schema: ${schema}`);

        for (const table of data.sampleTables) {
            const cols = table.columns.map(c => `${c.columnName} ${c.dataType}`).join(', ');
            await pgClient.query(`CREATE TABLE ${schema}.${table.tableName} (${cols})`);

            for (const row of table.rows) {
                const keys = Object.keys(row).join(', ');
                const values = Object.values(row).map(v => typeof v === 'string' ? `'${v}'` : v).join(', ');
                await pgClient.query(`INSERT INTO ${schema}.${table.tableName} (${keys}) VALUES (${values})`);
            }
            console.log(`Populated Table: ${schema}.${table.tableName}`);
        }
    }

    console.log('Seeding Complete');
    process.exit();
};

seed();
