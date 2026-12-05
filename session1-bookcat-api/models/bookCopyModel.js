
const sql = require('mssql');
const dbConfig = require('../dbConfig');


// GET /books/:isbn/copies/:copyNo
async function getCopyByID(isbn, copyNo) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('isbn', sql.Char(10), isbn);
        request.input('copyNo', sql.TinyInt, copyNo);

        const result = await request.query(
            'SELECT ISBN, CopyNo, RentalRate, Status FROM BookCopy ' +
            'WHERE ISBN = @isbn AND CopyNo = @copyNo'
        );

        if (result.recordset.length === 0) {
            return null;
        }

        return result.recordset[0];
    }
    finally {
        if (connection) await connection.close();
    }
}


// PUT /books/:isbn/copies/:copyNo
// Change one copy's rental rate
async function updateCopyRentalRate(isbn, copyNo, rentalRate) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('rentalRate', sql.SmallMoney, rentalRate);
        request.input('isbn', sql.Char(10), isbn);
        request.input('copyNo', sql.TinyInt, copyNo);

        const result = await request.query(
            'UPDATE BookCopy SET RentalRate = @rentalRate OUTPUT INSERTED.* ' +
            'WHERE ISBN = @isbn AND CopyNo = @copyNo'
        );

        if (result.rowsAffected[0] === 0) {
            return null;
        }

        return result.recordset[0];
    }
    finally {
        if (connection) await connection.close();
    }
}


// DELETE /books/:isbn/copies/:copyNo
async function deleteCopy(isbn, copyNo) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('isbn', sql.Char(10), isbn);
        request.input('copyNo', sql.TinyInt, copyNo);

        const result = await request.query(
            'DELETE FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo'
        );

        return result.rowsAffected[0] > 0;
    }
    finally {
        if (connection) await connection.close();
    }
}


// Lab 8: Step 1
// The check helper
async function checkAvailable(isbn, copyNo) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
        .input('isbn', sql.Char(10), isbn)
        .input('copyNo', sql.TinyInt, copyNo)
        .query(
            'SELECT Status FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo'
        );

        if (result.recordset.length === 0) return null;

        return result.recordset[0].Status === 'D';
    }
    finally {
        if (connection) await connection.close();
    }
}


// Lab 8: Step 2
// The write helper
async function markRented(isbn, copyNo) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        await connection.request()
        .input('isbn', sql.Char(10), isbn)
        .input('copyNo', sql.TinyInt, copyNo)
        .query(
            "UPDATE BookCopy SET Status = 'M' WHERE ISBN = @isbn AND CopyNo = @copyNo"
        );
    }
    finally {
        if (connection) await connection.close();
    }
}


// Lab 9: Step 4
// The return helper
async function markReturned(isbn, copyNo) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        // Update the copy's status to 'D' - available
        await connection.request()
        .input('isbn', sql.Char(10), isbn)
        .input('copyNo', sql.TinyInt, copyNo)
        .query(
            "UPDATE BookCopy SET Status = 'D' WHERE ISBN = @isbn AND CopyNo = @copyNo"
        );
    }
    finally {
        if (connection) await connection.close();
    }
}

// Lab 11: POST /books/:isbn/copies
// Add a new copy to the BookCopy table
async function addCopy(isbn, copyNo, rentalRate) {

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .input('rentalRate', sql.SmallMoney, rentalRate)
            .query(`
                INSERT INTO BookCopy
                    (ISBN, CopyNo, RentalRate, Status, DateIn)
                OUTPUT INSERTED.*
                VALUES (@isbn, @copyNo, @rentalRate, 'D',
                        CAST(GETDATE() AS date))
            `);

        return result.recordset[0];
    }
    finally {
        if (connection) await connection.close();
    }
}

// Export Model functions
module.exports = {
    getCopyByID,
    updateCopyRentalRate,
    deleteCopy,
    checkAvailable,
    markRented,
    markReturned,
    addCopy
};