import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// Get all courses with lecturer name
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.id, c.course_code, c.course_name, c.lecturer_id, u.fullname AS lecturer_name
      FROM courses c
      LEFT JOIN users u ON c.lecturer_id = u.id
      ORDER BY c.course_name
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get courses for a specific lecturer
router.get('/lecturer/:lecturerId', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.id, c.course_code, c.course_name, c.lecturer_id, u.fullname AS lecturer_name
      FROM courses c
      LEFT JOIN users u ON c.lecturer_id = u.id
      WHERE c.lecturer_id = $1
      ORDER BY c.course_name
    `, [req.params.lecturerId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create course
router.post('/', async (req, res) => {
  try {
    const { course_code, course_name, lecturer_id } = req.body;
    const result = await pool.query(
      'INSERT INTO courses (course_code, course_name, lecturer_id) VALUES ($1, $2, $3) RETURNING *',
      [course_code, course_name, lecturer_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update course
router.put('/:id', async (req, res) => {
  try {
    const { course_code, course_name, lecturer_id } = req.body;
    const result = await pool.query(
      'UPDATE courses SET course_code=$1, course_name=$2, lecturer_id=$3 WHERE id=$4 RETURNING *',
      [course_code, course_name, lecturer_id, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete course
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM courses WHERE id = $1', [req.params.id]);
    res.json({ message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;