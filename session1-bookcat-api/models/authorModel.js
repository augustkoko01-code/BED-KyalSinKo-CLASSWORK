
const sql = require('mssql');
const dbConfig = require('../dbConfig');


// GET /authors
async function getAllAuthors() {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request().query(
            'SELECT AuthorID, Name FROM Author'
        );

        return result.recordset;
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
}


// GET /authors/:id
async function getAuthorByID(authorId) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();
        request.input('id', sql.SmallInt, authorId);

        const sqlQuery = `
            SELECT AuthorID, Name
            FROM Author
            WHERE AuthorID = @id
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


// POST /authors
async function createAuthor(id, name) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('id', sql.SmallInt, id);
        request.input('name', sql.VarChar(100), name);

        const sqlQuery = `
            INSERT INTO Author (AuthorID, Name)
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


// PUT /authors/:id
async function updateAuthor(authorId, name) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('id', sql.SmallInt, authorId);
        request.input('name', sql.VarChar(100), name);

        const sqlQuery = `
            UPDATE Author
            SET Name = @name
            OUTPUT INSERTED.*
            WHERE AuthorID = @id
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


// DELETE /authors/:id
async function deleteAuthor(authorId) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('id', sql.SmallInt, authorId);

        const sqlQuery = `
            DELETE FROM Author
            WHERE AuthorID = @id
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
    getAllAuthors,
    getAuthorByID,
    createAuthor,
    updateAuthor,
    deleteAuthor
};
