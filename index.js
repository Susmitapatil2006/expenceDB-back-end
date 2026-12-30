
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./config/db');
const transactionRoute = require('./routes/transactionRoute');

const server = express();

server.use(cors());
server.use(bodyParser.json());

// MongoDB connection
server.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error('Database connection failed:', error);

        res.status(500).json({
            status: false,
            message: 'Database connection failed'
        });
    }
});
// Home route
server.get('/', (req, res) => {
    res.send('Backend is running successfully!');
});
// Routes
server.use('/transaction', transactionRoute);

// Local server
if (require.main === module) {
    server.listen(process.env.PORT || 5000, () => {
        console.log('Server running on port 5000');
    });
}

// Vercel serverless export
module.exports = server;
