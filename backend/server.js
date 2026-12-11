const dns = require('dns');
dns.setServers(['8.8.8.8']);

require('dotenv').config();

const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(cors());

// Connect MongoDB
connectDB();

// API Routes
app.use('/api/employees', require('./routes/employeeRoutes'));
app.use('/api/checklists', require('./routes/checklistRoutes'));
app.use('/api/resources', require('./routes/resourceRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));

// Home route
app.get('/', (req, res) => {
    res.send('Employee Onboarding Assistant Backend is Running!');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});