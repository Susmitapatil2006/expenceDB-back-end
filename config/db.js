
const mongoose = require('mongoose');
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

const connectDB = async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            return;
        }

        const mongoURI = process.env.MONGODB_URI;

        if (!mongoURI) {
            throw new Error('MONGODB_URI is not defined');
        }

        await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 10000
        });

        console.log(
            `Database connected: ${mongoose.connection.host}`
        );

    } catch (error) {
        console.error(
            'Database connection error:',
            error.message
        );

        throw error;
    }
};

module.exports = connectDB;
