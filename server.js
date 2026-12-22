const express = require('express');
const mysql = require('mysql2');

const app = express();
app.use(express.json());           // form ka data padhne ke liye
app.use(express.static('public')); // index.html dikhane ke liye

// Database se connection
const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: process.env.DB_PASSWORD,
  database: 'student_db'
});

// Saare courses dikhao
app.get('/courses', (req, res) => {
  db.query('SELECT * FROM courses', (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json(rows);
  });
});

// Students dikhao aur naam se search karo
app.get('/students', (req, res) => {
  const search = '%' + (req.query.search || '') + '%';
  const sql = `SELECT students.id, students.name, students.email, students.marks,
                      courses.name AS course
               FROM students
               JOIN courses ON students.course_id = courses.id
               WHERE students.name LIKE ?`;

  db.query(sql, [search], (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json(rows);
  });
});

// Naya student add karo
app.post('/students', (req, res) => {
  const { name, email, marks, course_id } = req.body;
  const sql = 'INSERT INTO students (name, email, marks, course_id) VALUES (?, ?, ?, ?)';

  db.query(sql, [name, email, marks, course_id], (err) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Student added' });
  });
});

// Marks update karo
app.put('/students/:id', (req, res) => {
  const sql = 'UPDATE students SET marks = ? WHERE id = ?';

  db.query(sql, [req.body.marks, req.params.id], (err) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Student updated' });
  });
});

// Student delete karo
app.delete('/students/:id', (req, res) => {
  db.query('DELETE FROM students WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Student deleted' });
  });
});

// Har course mein kitne students aur average marks
app.get('/report', (req, res) => {
  const sql = `SELECT courses.name AS course,
                      COUNT(students.id) AS total,
                      AVG(students.marks) AS average
               FROM courses
               LEFT JOIN students ON students.course_id = courses.id
               GROUP BY courses.id, courses.name`;

  db.query(sql, (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json(rows);
  });
});

app.listen(3000, () => console.log('Server chal raha hai: http://localhost:3000'));