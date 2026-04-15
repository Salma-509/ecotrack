const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve Frontend Files Statically (Solves file:/// CORS DB connection errors globally)
app.use(express.static(__dirname));

const { MongoMemoryServer } = require('mongodb-memory-server');

// MongoDB Connection (Default local instance for project dev)
const PORT = process.env.PORT || 5005;
let MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecotrack';

const Report = require('./models/Report');

async function connectDB() {
    try {
        await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('MongoDB Database successfully connected to ecotrack.');
        await seedFakeData();
    } catch (err) {
        console.log('Local MongoDB not found, falling back to In-Memory DB...');
        try {
            const mongoServer = await MongoMemoryServer.create();
            MONGO_URI = mongoServer.getUri();
            await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
            console.log('In-memory MongoDB Database successfully connected.');
            await seedFakeData();
        } catch (memErr) {
            console.error('Failed to start in-memory MongoDB:', memErr);
        }
    }
}

async function seedFakeData() {
    try {
        const count = await Report.countDocuments();
        if (count > 0) return; // DB is already seeded

        console.log('Seeding fake data (completed, pending, in progress)...');
        const mockReports = [
            {
                wasteType: 'plastic',
                severity: 'medium',
                description: 'Plastic bottles scattered near the park entrance.',
                citizenName: 'Ravi Kumar',
                location: { lat: 12.971599, lng: 77.594566 },
                status: 'pending'
            },
            {
                wasteType: 'organic',
                severity: 'low',
                description: 'Vegetable waste dumped near the street corner.',
                citizenName: 'Suresh M',
                location: { lat: 13.082680, lng: 80.270721 },
                status: 'completed',
                completedAt: new Date()
            },
            {
                wasteType: 'biomedical',
                severity: 'critical',
                description: 'Used syringes and medical waste unattended.',
                citizenName: 'Ravi Kumar',
                location: { lat: 28.704060, lng: 77.102493 },
                status: 'in_progress'
            },
            {
                wasteType: 'hazardous',
                severity: 'high',
                description: 'Chemical spill near the industrial estate.',
                citizenName: 'Demo User',
                location: { lat: 19.076090, lng: 72.877426 },
                status: 'assigned'
            },
            {
                wasteType: 'construction',
                severity: 'high',
                description: 'Debris left over blocking the footpath.',
                citizenName: 'Priya S',
                location: { lat: 17.385044, lng: 78.486671 },
                status: 'completed',
                completedAt: new Date()
            },
            {
                wasteType: 'plastic',
                severity: 'high',
                description: 'Large pile of plastic bags in drain.',
                citizenName: 'Ravi Kumar',
                location: { lat: 28.6139, lng: 77.2090 },
                status: 'completed',
                completedAt: new Date()
            }
        ];

        await Report.insertMany(mockReports);
        console.log('Fake data seeded completely.');
    } catch (err) {
        console.error('Data seed failed:', err);
    }
}

connectDB();

// Routes Configuration
app.use('/api/auth', require('./routes/auth'));
app.use('/api/reports', require('./routes/reports'));

// Heartbeat Test Route
app.get('/', (req, res) => {
    res.send('EcoTrack Backend API is LIVE.');
});

app.listen(PORT, () => {
    console.log(`EcoTrack Server running on http://localhost:${PORT}`);
});
