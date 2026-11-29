
require('dotenv').config();

const express = require('express');
const app = express();
const sql = require('mssql');

const dbConfig = {
    server: process.env.DB_SERVER,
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

// Lab 6
// GET all books 
app.get('/books', async(req, res) => { // when sb sends get request to /books route, Express runs this function 
    let connection; // declare variable to store databse connection 
    try { // execute 
        
        connection = await sql.connect(dbConfig); // connects to SQL server database using database configuration // wait for process to finish 
        
        const result = await connection.request().query(
            'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book' // get given columns from book table for all books 
        ); // request database to execute SQL query // wait for process to finish 
        
        res.status(200).json(result.recordset);
    }
    catch(err) { // excute code within catch block if error occurs in try block
        
        console.error(err); // display error details in console 
        
        res.status(500).json({ error: 'Database error'});// sends 500 error response in json format to client 
    }
    finally { // execute after try/catch 
    
        if (connection) await connection.close(); // if connection was successfully created, closes database // wait for process to finish before moving to next line 
    }
});

// GET one book by ISBN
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

// POST a new book and its author, in one transaction 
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

// Lab 7
// GET one copy of a book 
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

// PUT; change one copy's rental rate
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

// DELETE one copy 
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

// START SERVER
app.listen(3000, () => {
    console.log('Listening on port 3000');
});
