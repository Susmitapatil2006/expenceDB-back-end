
const mongoose = require('mongoose');
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

const connectDB = async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            return;
        }

        await mongoose.connect(process.env.MONGO_URL);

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
