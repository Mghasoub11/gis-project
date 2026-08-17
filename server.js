const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Get all features
app.get('/api/features', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, name, type, ST_AsGeoJSON(geom) AS geometry, created_at FROM features ORDER BY id'
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create a new feature
app.post('/api/features', async (req, res) => {
    try {
        const { name, type, geometry } = req.body;
        const result = await pool.query(
            'INSERT INTO features (name, type, geom) VALUES ($1, $2, ST_SetSRID(ST_GeomFromGeoJSON($3), 4326)) RETURNING *',
            [name, type, JSON.stringify(geometry)]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update a feature
app.put('/api/features/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, type, geometry } = req.body;
        const result = await pool.query(
            'UPDATE features SET name=$1, type=$2, geom=ST_SetSRID(ST_GeomFromGeoJSON($3), 4326) WHERE id=$4 RETURNING *',
            [name, type, JSON.stringify(geometry), id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete a feature
app.delete('/api/features/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM features WHERE id=$1', [id]);
        res.json({ message: 'Deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});