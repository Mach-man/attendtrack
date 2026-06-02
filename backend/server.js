import express from 'express';
import cors from 'cors';
import usersRouter from './routes/users.js';
import coursesRouter from './routes/courses.js';
import attendanceRouter from './routes/attendance.js';
import studentsRouter from './routes/students.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/users', usersRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/students', studentsRouter);

app.get('/api/health', (req, res) => res.json({ status: 'OK' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));