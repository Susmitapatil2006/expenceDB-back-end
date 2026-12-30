
const mongoose = require('mongoose');
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

let connectionPromise = null;

const connectDB = async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            return;
        }

        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is missing');
        }

        if (!connectionPromise) {
            connectionPromise = mongoose.connect(
                process.env.MONGODB_URI,
                {
                    serverSelectionTimeoutMS: 10000
                }
            ).catch(error => {
                connectionPromise = null;
                throw error;
            });
        }

        await connectionPromise;

        console.log(
            'Database connected:',
            mongoose.connection.host
        );

    } catch (error) {
        console.error('Database error:', error.message);
        throw error;
    }
};

module.exports = connectDB;
