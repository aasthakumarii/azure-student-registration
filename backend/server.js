const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// PostgreSQL Connection Pool
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 5432,
  ssl:
    process.env.DB_SSL === "true"
      ? { rejectUnauthorized: false }
      : false
});

// Initialize Database
async function initializeDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(15) NOT NULL,
        dateOfBirth DATE NOT NULL,
        gender VARCHAR(10) NOT NULL,
        address VARCHAR(255) NOT NULL,
        city VARCHAR(50) NOT NULL,
        state VARCHAR(50) NOT NULL,
        zipCode VARCHAR(10) NOT NULL,
        enrollmentDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("Database initialized successfully!");
  } catch (error) {
    console.error("Database initialization error:", error);
    process.exit(1);
  }
}

// Get all students
app.get('/api/students', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM students ORDER BY enrollmentDate DESC'
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Failed to fetch students'
    });
  }
});

// Get student by ID
app.get('/api/students/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM students WHERE id = $1',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Student not found'
      });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Failed to fetch student'
    });
  }
});

// Register student
app.post('/api/students', async (req, res) => {

  const {
    name,
    email,
    phone,
    dateOfBirth,
    gender,
    address,
    city,
    state,
    zipCode
  } = req.body;

  if (
    !name ||
    !email ||
    !phone ||
    !dateOfBirth ||
    !gender ||
    !address ||
    !city ||
    !state ||
    !zipCode
  ) {
    return res.status(400).json({
      error: 'All fields are required'
    });
  }

  try {

    const result = await pool.query(
      `
      INSERT INTO students
      (name,email,phone,dateOfBirth,gender,address,city,state,zipCode)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING id
      `,
      [
        name,
        email,
        phone,
        dateOfBirth,
        gender,
        address,
        city,
        state,
        zipCode
      ]
    );

    res.status(201).json({
      message: 'Student registered successfully',
      studentId: result.rows[0].id
    });

  } catch (error) {

    if (error.code === '23505') {
      return res.status(400).json({
        error: 'Email already exists'
      });
    }

    console.error(error);

    res.status(500).json({
      error: 'Failed to register student'
    });

  }
});

// Update student
app.put('/api/students/:id', async (req, res) => {

  const {
    name,
    email,
    phone,
    dateOfBirth,
    gender,
    address,
    city,
    state,
    zipCode
  } = req.body;

  try {

    const result = await pool.query(
      `
      UPDATE students
      SET
      name=$1,
      email=$2,
      phone=$3,
      dateOfBirth=$4,
      gender=$5,
      address=$6,
      city=$7,
      state=$8,
      zipCode=$9,
      updatedAt=CURRENT_TIMESTAMP
      WHERE id=$10
      `,
      [
        name,
        email,
        phone,
        dateOfBirth,
        gender,
        address,
        city,
        state,
        zipCode,
        req.params.id
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: 'Student not found'
      });
    }

    res.json({
      message: 'Student updated successfully'
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: 'Failed to update student'
    });

  }
});

// Delete student
app.delete('/api/students/:id', async (req, res) => {

  try {

    const result = await pool.query(
      'DELETE FROM students WHERE id=$1',
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: 'Student not found'
      });
    }

    res.json({
      message: 'Student deleted successfully'
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: 'Failed to delete student'
    });

  }
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'Server is running'
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });