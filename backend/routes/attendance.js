import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// Get attendance for a course on a specific date (for marking register)
router.get('/register', async (req, res) => {
  try {
    const { course_id, date } = req.query;
    if (!course_id || !date) {
      return res.status(400).json({ error: 'course_id and date are required' });
    }
    const result = await pool.query(`
      SELECT
        s.id AS student_id,
        s.student_number,
        u.fullname,
        a.id AS attendance_id,
        a.status
      FROM students s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN attendance a
        ON a.student_id = s.id
        AND a.course_id = $1
        AND a.attendance_date = $2
      ORDER BY u.fullname
    `, [course_id, date]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit/update attendance for a full register (bulk upsert)
router.post('/register', async (req, res) => {
  const client = await pool.connect();
  try {
    const { course_id, date, records } = req.body;
    if (!course_id || !date || !Array.isArray(records)) {
      return res.status(400).json({ error: 'course_id, date, and records[] are required' });
    }
    await client.query('BEGIN');
    for (const record of records) {
      const { student_id, status } = record;
      await client.query(`
        INSERT INTO attendance (student_id, course_id, attendance_date, status)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (student_id, course_id, attendance_date)
        DO UPDATE SET status = EXCLUDED.status
      `, [student_id, course_id, date, status]);
    }
    await client.query('COMMIT');
    res.json({ message: `Attendance saved for ${records.length} students` });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Get attendance summary for a course (all dates)
router.get('/summary/course/:courseId', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        a.attendance_date,
        COUNT(*) FILTER (WHERE a.status = 'present') AS present,
        COUNT(*) FILTER (WHERE a.status = 'absent') AS absent,
        COUNT(*) FILTER (WHERE a.status = 'late') AS late,
        COUNT(*) AS total
      FROM attendance a
      WHERE a.course_id = $1
      GROUP BY a.attendance_date
      ORDER BY a.attendance_date DESC
    `, [req.params.courseId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get attendance for a specific student across all courses
router.get('/student/:studentId', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        a.id, a.attendance_date, a.status,
        c.course_code, c.course_name
      FROM attendance a
      JOIN courses c ON a.course_id = c.id
      WHERE a.student_id = $1
      ORDER BY a.attendance_date DESC
    `, [req.params.studentId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all attendance records (admin view)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        a.id, a.attendance_date, a.status,
        s.student_number, u.fullname AS student_name,
        c.course_code, c.course_name
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN courses c ON a.course_id = c.id
      ORDER BY a.attendance_date DESC, u.fullname
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;