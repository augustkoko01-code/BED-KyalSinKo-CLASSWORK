
const sql = require('mssql');
const dbConfig = require('../dbConfig');


// GET /publishers
async function getAllPublishers() {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request().query(
            'SELECT PublisherID, Name FROM Publisher'
        );

        return result.recordset;
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
}


// GET /publishers/:id
async function getPublisherByID(publisherId) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();
        request.input('id', sql.SmallInt, publisherId);

        const sqlQuery = `
            SELECT PublisherID, Name
            FROM Publisher
            WHERE PublisherID = @id
        `;

        const result = await request.query(sqlQuery);

        if (result.recordset.length === 0) {
            return null;
        }

        return result.recordset[0];
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
}


// POST /publishers
async function createPublisher(id, name) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('id', sql.SmallInt, id);
        request.input('name', sql.VarChar(100), name);

        const sqlQuery = `
            INSERT INTO Publisher (PublisherID, Name)
            OUTPUT INSERTED.*
            VALUES (@id, @name)
        `;

        const result = await request.query(sqlQuery);

        return result.recordset[0];
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
}


// PUT /publishers/:id
async function updatePublisher(publisherId, name) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('id', sql.SmallInt, publisherId);
        request.input('name', sql.VarChar(100), name);

        const sqlQuery = `
            UPDATE Publisher
            SET Name = @name
            OUTPUT INSERTED.*
            WHERE PublisherID = @id
        `;

        const result = await request.query(sqlQuery);

        if (result.rowsAffected[0] === 0) {
            return null;
        }

        return result.recordset[0];
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
}


// DELETE /publishers/:id
async function deletePublisher(publisherId) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('id', sql.SmallInt, publisherId);

        const sqlQuery = `
            DELETE FROM Publisher
            WHERE PublisherID = @id
        `;

        const result = await request.query(sqlQuery);

        return result.rowsAffected[0] > 0;
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
}


// Export Model functions
module.exports = {
    getAllPublishers,
    getPublisherByID,
    createPublisher,
    updatePublisher,
    deletePublisher
};
