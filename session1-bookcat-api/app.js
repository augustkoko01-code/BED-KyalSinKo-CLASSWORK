
require('dotenv').config();

const express = require('express');
const app = express();
const sql = require('mssql');

// Lab 9: Step 1
const Joi = require('joi');

// Lab 9: Step 2
// One schema for the copy 
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(), // isbn must be string, exactly 10 characters, is required 
    copyNo: Joi.number().integer().min(1).required() // copyNo must be whole num, at least 1, is required
});

// Validate new book copy
const newCopySchema = Joi.object({
    copyNo: Joi.number().integer().min(1).max(255).required(),
    rentalRate: Joi.number().positive().required()
});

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

app.use(express.json());

// Welcome route
app.get('/', (req, res) => {
    res.send('Welcome to the Book Category API');
});

// Categories route
app.get('/categories', (req, res) => {
    res.json([
        { id: 1, name: 'Fiction' },
        { id: 2, name: 'Non-Fiction' },
        { id: 3, name: 'Biography' }
    ]);
});

// About route
app.get('/about', (req, res) => {
    res.send('Hi! I am a Year 1 IT student. I am learning how to build web applications using Node.js and Express.');
});


// TUTORIAL 1
// GET /authors
app.get('/authors', async (req, res) => {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request().query(
            'SELECT AuthorID, Name FROM Author'
        );

        res.status(200).json(result.recordset);
    }
    catch (err) {
        console.error('Database error:', err);
        res.status(500).json({ error: 'Database error' });
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
});


// GET /authors/:id
app.get('/authors/:id', async (req, res) => {
    const authorId = Number(req.params.id);

    if (!Number.isInteger(authorId)) {
    return res.status(400).json({ error: 'Invalid id' });
    }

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
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(result.recordset[0]);
    }
    catch (err) {
        console.error('Database error:', err);
        res.status(500).json({ error: 'Database error' });
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
});


// TUTORIAL 3a
// POST /authors
app.post('/authors', async (req, res) => {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('id', sql.SmallInt, req.body.id);
        request.input('name', sql.VarChar(100), req.body.name);

        const sqlQuery = `
            INSERT INTO Author (AuthorID, Name)
            OUTPUT INSERTED.*
            VALUES (@id, @name)
        `;

        const result = await request.query(sqlQuery);

        res.status(201).json(result.recordset[0]);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
});


// PUT /authors/:id
app.put('/authors/:id', async (req, res) => {
    const authorId = Number(req.params.id);

    if (!Number.isInteger(authorId)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('id', sql.SmallInt, authorId);
        request.input('name', sql.VarChar(100), req.body.name);

        const sqlQuery = `
            UPDATE Author
            SET Name = @name
            OUTPUT INSERTED.*
            WHERE AuthorID = @id
        `;

        const result = await request.query(sqlQuery);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(result.recordset[0]);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
});


// TUTORIAL 3b
// DELETE /authors/:id
app.delete('/authors/:id', async (req, res) => {
    const authorId = Number(req.params.id);

    if (!Number.isInteger(authorId)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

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

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
});

// PRACTICE 1 & 2
// GET /publishers 
app.get('/publishers', async (req, res) => {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request().query(
            'SELECT PublisherID, Name FROM Publisher'
        );

        res.status(200).json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) {
            await connection.close();
        }
    }
});

// GET /publishers/:id 
app.get('/publishers/:id', async (req, res) => {
    const publisherId = Number(req.params.id);

    if (!Number.isInteger(publisherId)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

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
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(result.recordset[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) {
            await connection.close();
        }
    }
});

// POST /publishers 
app.post('/publishers', async (req, res) => {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('id', sql.SmallInt, req.body.id);
        request.input('name', sql.VarChar(100), req.body.name);

        const sqlQuery = `
            INSERT INTO Publisher (PublisherID, Name)
            OUTPUT INSERTED.*
            VALUES (@id, @name)
        `;

        const result = await request.query(sqlQuery);

        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) {
            await connection.close();
        }
    }
});

// PUT /publishers/:id 
app.put('/publishers/:id', async (req, res) => {
    const publisherId = Number(req.params.id);

    if (!Number.isInteger(publisherId)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('id', sql.SmallInt, publisherId);
        request.input('name', sql.VarChar(100), req.body.name);

        const sqlQuery = `
            UPDATE Publisher
            SET Name = @name
            OUTPUT INSERTED.*
            WHERE PublisherID = @id
        `;

        const result = await request.query(sqlQuery);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(result.recordset[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) {
            await connection.close();
        }
    }
});

// DELETE /publishers/:id 
app.delete('/publishers/:id', async (req, res) => {
    const publisherId = Number(req.params.id);

    if (!Number.isInteger(publisherId)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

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

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) {
            await connection.close();
        }
    }
});

// Lab 10: 
// Step 1: Replace GET /books from Lab 6
app.get('/books', async(req, res) => {
    
    const {title} = req.query;

    let connection;

    try {

        connection = await sql.connect(dbConfig);

        const request = connection.request();

        let query = "SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book";

        // if title was provided, add search condition 
        if (title) {

            query += " WHERE Title LIKE '%' + @title + '%'";

            request.input('title', sql.VarChar(200), title);
        }

        const result = await request.query(query);

        res.status(200).json(result.recordset);
    }
    catch(err) {

        console.error(err);

        res.status(500).json({
            error: 'Server error'
        });
    }
    finally {
        if (connection) await connection.close();
    }
});

// Lab 6: GET one book by ISBN
// GET /books/:isbn
app.get('/books/:isbn', async(req, res) => {
    
    let connection; // declare variable to store database connection 
    
    try { // if sth goes wrong in try blk skip to catch blk
        
        connection = await sql.connect(dbConfig); // connects to SQL server database using database configuration // wait for process to finish 
        
        const request = connection.request(); // create SQL request obj used to send SQL commands to database through connection
        
        request.input('isbn', sql.Char(10), req.params.isbn); // adds ISBN from url as parameter to SQL request 
        
        const result = await request.query(
            'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book WHERE ISBN = @isbn'
        ); // requests database to execute SQL query // wait to finish // store result 
        
        if (result.recordset.length === 0) { // if no book is found
            return res.status(404).json({error:'Not found'}); // sends 404 error response 
        }
        
        res.status(200).json(result.recordset[0]); // sends 200 OK response and requested book's data in json format to client
    }
    catch(err) { // execute catch blk if error occurs in try blk 
        
        console.error(err); // display error details in console 
        
        res.status(500).json({error:'Database error'}); // sends 500 error response in json format to client 
    }
    finally { // execute after try/catach 
        
        if (connection) await connection.close(); // if connection exists, close 
    }
});

// Lab 6: POST a new book and its author, in one transaction 
// POST /books
app.post('/books', async(req, res) => {
        
    let connection;
    let transaction;

    try {
        const {isbn, title, yearPublish, publisherId, bookCat, authorId } = req.body;

        connection = await sql.connect(dbConfig);
        transaction = new sql.Transaction(connection);

        await transaction.begin();

        const bookRequest = transaction.request();

        bookRequest.input('isbn', sql.Char(10), isbn);
        bookRequest.input('title', sql.VarChar(200), title);
        bookRequest.input('yearPublish', sql.Char(4), yearPublish);
        bookRequest.input('publisherId', sql.SmallInt, publisherId);
        bookRequest.input('bookCat', sql.Char(2), bookCat);

        const bookResult = await bookRequest.query(
            'INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat) '+
            'OUTPUT INSERTED.* VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)'
        );

        const authorRequest = transaction.request();

        authorRequest.input('isbn', sql.Char(10), isbn);
        authorRequest.input('authorId', sql.SmallInt, authorId);

        await authorRequest.query(
            'INSERT INTO BookAuthor (ISBN, AuthorID) VALUES (@isbn, @authorId)'
        );

        await transaction.commit();

        res.status(201).json(bookResult.recordset[0]);
    }
    catch(err) {
        console.error(err);

        if (transaction) {
            try{
                await transaction.rollback();
            }
            catch(rollbackErr) {
                console.error(rollbackErr);
            }
        }
        
        res.status(500).json({error:'Database error'});
    }
    finally {
        if (connection) await connection.close();
    }
}
);

// Lab 7: GET one copy of a book 
// GET /books/:isbn/copies/:copyNo
app.get('/books/:isbn/copies/:copyNo', async(req,res)=>{

    let connection; 
    
    try {

        connection = await sql.connect(dbConfig);  

        const request = connection.request();

        request.input('isbn', sql.Char(10), req.params.isbn);

        request.input('copyNo', sql.TinyInt, req.params.copyNo);

        const result = await request.query(
            'SELECT ISBN, CopyNo, RentalRate, Status FROM BookCopy ' +
            'WHERE ISBN = @isbn AND CopyNo = @copyNo'
        );

        if (result.recordset.length === 0) {
            return res.status(404).json({ error: 'Not found'});
        }

        res.status(200).json(result.recordset[0]);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error'});
    }
    finally {
        if (connection) await connection.close();
    }
});

// Lab 7: PUT; change one copy's rental rate
// PUT /books/:isbn/copies/:copyNo
app.put('/books/:isbn/copies/:copyNo', async(req, res) => {

    let connection; // to store connection 

    try {

        connection = await sql.connect(dbConfig); 

        const request = connection.request(); 

        request.input('rentalRate', sql.SmallMoney, req.body.rentalRate);
        request.input('isbn', sql.Char(10), req.params.isbn);
        request.input('copyNo', sql.TinyInt, req.params.copyNo);

        const result = await request.query(
            'UPDATE BookCopy SET RentalRate = @rentalRate OUTPUT INSERTED.* '+
            'WHERE ISBN = @isbn AND CopyNo = @copyNo'
        ); 

        if (result.rowsAffected[0] === 0) {

            return res.status(404).json({ error: 'Not found'});
        }

        res.status(200).json(result.recordset[0]);
    }
    catch(err) {

        console.error(err);

        res.status(500).json({ error: 'Database error'});
    }
    finally {

        if (connection) await connection.close();
    }
});

// Lab 7: DELETE one copy 
// DELETE /books/:isbn/copies/:copyNo
app.delete('/books/:isbn/copies/:copyNo', async (req, res) => {

    let connection;

    try {

        connection = await sql.connect(dbConfig);

        const request = connection.request();

        request.input('isbn', sql.Char(10), req.params.isbn);
        request.input('copyNo', sql.TinyInt, req.params.copyNo);

        const result = await request.query(
            'DELETE FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo'
        );

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Not found'});
        }

        res.status(204).send();
    }
    catch(err) {
        
        console.error(err);

        res.status(500).json({ error: 'Database error'});
    }
    finally {

        if (connection) await connection.close();
    }
});

// POST /books/:isbn/copies

// POST /books/:isbn/copies
app.post('/books/:isbn/copies', async (req, res) => {

    let connection;

    try {
        const isbn = req.params.isbn;

        // Validate ISBN format
        if (!/^\d{10}$/.test(isbn)) {
            return res.status(400).json({
                error: 'Invalid ISBN'
            });
        }

        // Validate request body using Joi
        const { error } = newCopySchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                error: error.details[0].message
            });
        }

        const { copyNo, rentalRate } = req.body;

        // Connect to database
        connection = await sql.connect(dbConfig);

        // Check whether the book exists
        const bookResult = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .query(`
                SELECT ISBN
                FROM Book
                WHERE ISBN = @isbn
            `);

        // A4: Book does not exist
        if (bookResult.recordset.length === 0) {
            return res.status(404).json({
                error: 'Book not found'
            });
        }

        // Insert the new book copy
        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .input('rentalRate', sql.SmallMoney, rentalRate)
            .query(`
                INSERT INTO BookCopy
                    (ISBN, CopyNo, RentalRate, Status, DateIn)
                OUTPUT INSERTED.*
                VALUES
                    (@isbn, @copyNo, @rentalRate, 'D',
                     CAST(GETDATE() AS date))
            `);

        // A1: Successfully created
        return res.status(201).json(result.recordset[0]);

    }
    catch (err) {
        console.error(err);

        // A2: Duplicate copy number
        if (err.number === 2627 || err.number === 2601) {
            return res.status(409).json({
                error: 'Copy already exists'
            });
        }

        // A3: Database constraint violation
        if (err.number === 547) {
            return res.status(400).json({
                error: 'Invalid request body'
            });
        }

        // Other database errors
        return res.status(500).json({
            error: 'Database error'
        });
    }
    finally {
        if (connection) {
            await connection.close();
        }
    }
});



// Lab 8 : Step 1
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

        // update the copy's status to 'D' - available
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

// Lab 8: Step 3
// The rent route
// PUT /books/:isbn/copies/:copyNo/rent
app.put('/books/:isbn/copies/:copyNo/rent', async(req, res) => {

    // const isbn = req.params.isbn;
    // const copyNo = parseInt(req.params.copyNo);

    // Lab 9: Step 3
    // Validate the rent route 
    const {error, value} = copySchema.validate(req.params);

    // if validation fails
    if (error) 
        return res.status(400).json({
            error: error.details[0].message
        });

    // store the validated values returned by Joi
    const isbn = value.isbn;
    const copyNo = value.copyNo;

    try {
        
        const available = await checkAvailable(isbn, copyNo);

        if ( available === null ) 
            return res.status(404).json({ error: 'Not found'});

        if (available === false) 
            return res.status(409).json({ error: 'Copy is already rented'});

        await markRented(isbn, copyNo);

        res.status(200).json( {
            ISBN: isbn,
            copyNo: copyNo,
            Status: 'M'
        });
    }
    catch(err) {

        console.error(err);
        
        res.status(500).json({ error: 'Server error'});
    }
});

// Lab 9: Step 5
// The return route
// PUT /books/:isbn/copies/:copyNo/return
app.put('/books/:isbn/copies/:copyNo/return', async(req, res) => {

    // validate route parameters using copySchema
    const {error, value} = copySchema.validate(req.params);

    if (error)
        return res.status(400).json({
            error: error.details[0].message
    });

    try {

        const available = await checkAvailable(value.isbn, value.copyNo);

        if (available === null)
            return res.status(404).json({
                error: 'Not found'
        });

        if (available === true)
            return res.status(409).json({
                error: 'Copy is not rented'
        });

        await markReturned(value.isbn, value.copyNo);

        res.status(200).json({
            ISBN: value.isbn,
            copyNo: value.copyNo,
            Status: 'D'
        });
    }
    catch(err) {
        
        console.error(err);

        res.status(500).json({
            error: 'Server error'
        });
    }
});

// START SERVER
app.listen(3000, () => {
    console.log('Listening on port 3000');
});
