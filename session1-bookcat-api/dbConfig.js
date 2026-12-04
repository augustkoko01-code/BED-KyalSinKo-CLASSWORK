// load environment variables from .env file
require('dotenv').config();

// store database connection configuration
const dbConfig = {
    server: process.env.DB_SERVER,
    port: 1433,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: {
        trustServerCertificate: true
    }
};

// export dbConfig so other files can import and use 
module.exports = dbConfig;
