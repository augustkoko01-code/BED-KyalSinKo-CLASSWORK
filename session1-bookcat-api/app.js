
require('dotenv').config();

const express = require('express');
const app = express();

// Import Controllers
const authorController = require('./controllers/authorController');
const publisherController = require('./controllers/publisherController');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');

app.use(express.json());


// AUTHOR ROUTES
app.get('/authors', authorController.getAllAuthors);
app.get('/authors/:id', authorController.getAuthorByID);
app.post('/authors', authorController.createAuthor);
app.put('/authors/:id', authorController.updateAuthor);
app.delete('/authors/:id', authorController.deleteAuthor);


// PUBLISHER ROUTES
app.get('/publishers', publisherController.getAllPublishers);
app.get('/publishers/:id', publisherController.getPublisherByID);
app.post('/publishers', publisherController.createPublisher);
app.put('/publishers/:id', publisherController.updatePublisher);
app.delete('/publishers/:id', publisherController.deletePublisher);


// BOOK ROUTES
app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByISBN);
app.post('/books', bookController.createBook);


// BOOK COPY ROUTES
app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopyByID);
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateCopyRentalRate);
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);
app.post('/books/:isbn/copies', bookCopyController.createCopy);

// START SERVER
app.listen(3000, () => {
    console.log('Listening on port 3000');
});
