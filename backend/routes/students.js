import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// Get all students with user info
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.id, s.student_number, s.user_id, u.fullname, u.email
      FROM students s
      JOIN users u ON s.user_id = u.id
      ORDER BY u.fullname
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single student
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.id, s.student_number, s.user_id, u.fullname, u.email
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE s.id = $1
    `, [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create student (creates user + student record in a transaction)
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const { fullname, email, password, student_number } = req.body;
    await client.query('BEGIN');
    const userResult = await client.query(
      "INSERT INTO users (fullname, email, password, role) VALUES ($1, $2, $3, 'student') RETURNING id",
      [fullname, email, password]
    );
    const userId = userResult.rows[0].id;
    const studentResult = await client.query(
      'INSERT INTO students (student_number, user_id) VALUES ($1, $2) RETURNING *',
      [student_number, userId]
    );
    await client.query('COMMIT');
    res.status(201).json({ ...studentResult.rows[0], fullname, email });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Delete student
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM students WHERE id = $1', [req.params.id]);
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;