
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./config/db');
const transactionRoute = require('./routes/transactionRoute');

const server = express();

server.use(cors());
server.use(bodyParser.json());

// Home route
server.get('/', (req, res) => {
    res.send('Backend is running successfully!');
});

// MongoDB connection middleware
server.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error('Database connection failed:', error.message);

        return res.status(500).json({
            status: false,
            message: error.message
        });
    }
});

// Transaction routes
server.use('/transaction', transactionRoute);

// Local server
if (require.main === module) {
    server.listen(process.env.PORT || 5000, () => {
        console.log('Server running on port 5000');
    });
}

// Vercel export
module.exports = server;
