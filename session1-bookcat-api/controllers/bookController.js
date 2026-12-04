
const bookModel = require('../models/bookModel');


// GET /books
// Supports searching books by title
async function getAllBooks(req, res) {

    const { title } = req.query;

    try {
        const books = await bookModel.getAllBooks(title);

        res.status(200).json(books);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}


// GET /books/:isbn
async function getBookByISBN(req, res) {

    try {
        const book = await bookModel.getBookByISBN(req.params.isbn);

        if (book === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(book);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}


// POST /books
// Create a new book and its author
async function createBook(req, res) {

    try {
        const { isbn, title, yearPublish, publisherId, bookCat, authorId } = req.body;

        const newBook = await bookModel.createBook(
            isbn,
            title,
            yearPublish,
            publisherId,
            bookCat,
            authorId
        );

        res.status(201).json(newBook);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}


// Export Controller functions
module.exports = {
    getAllBooks,
    getBookByISBN,
    createBook
};
