
const express = require('express');
const pool = require('./db');
const app = express();

const PORT = 5000;
const cors = require('cors');

app.use(express.json());
app.use(cors());


// 1. CREATE - Register a student

app.post('/api/students', async (req, res) => {
    const { name, email, studentId, course, mealplan } = req.body;

    if (!name || !email || !studentId || !course || !mealplan) {
        return res.status(400).json({
            error: "All the fields are required!"
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO Students 
            (name, email, student_id, course, meal_plan)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *;`,
            [name, email, studentId, course, mealplan]
        );

        res.status(201).json({
            message: "Student Registered Successfully",
            student: result.rows[0]
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: "Email or Student ID already exists"
            });
        }

        res.status(500).json({
            error: error.message
        });
    }
});


// 2. READ - Get all students

app.get('/api/students', async (req, res) => {

    try {
        const result = await pool.query(
            'SELECT * FROM Students ORDER BY id ASC'
        );

        res.status(200).json({
            message: "Students retrieved successfully",
            students: result.rows
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});



// 3. UPDATE - Update a student by ID

app.put('/api/students/:id', async (req, res) => {

    const { id } = req.params;
    const { name, email, studentId, course, mealplan } = req.body;

    try {
        const result = await pool.query(
            `UPDATE Students
             SET name = $1,
                 email = $2,
                 student_id = $3,
                 course = $4,
                 meal_plan = $5
             WHERE id = $6
             RETURNING *;`,
            [name, email, studentId, course, mealplan, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student updated successfully",
            student: result.rows[0]
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: "Email or Student ID already exists"
            });
        }

        res.status(500).json({
            error: error.message
        });
    }
});



// 4. DELETE - Delete a student by ID

app.delete('/api/students/:id', async (req, res) => {

    const { id } = req.params;

    try {
        const result = await pool.query(
            `DELETE FROM Students
             WHERE id = $1
             RETURNING *;`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully",
            student: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
