
const bookModel = require('../models/bookModel');
const bookCopyModel = require('../models/bookCopyModel');
const Joi = require('joi');


// Validate ISBN and copy number for rent and return
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).required()
});

// Lab 11: Validate data for adding a new copy
const addCopySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).max(255).required(),
    rentalRate: Joi.number().min(2.5).required()
});

// GET /books/:isbn/copies/:copyNo
async function getCopyByID(req, res) {

    try {
        const copy = await bookCopyModel.getCopyByID(
            req.params.isbn,
            req.params.copyNo
        );

        if (copy === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(copy);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}


// PUT /books/:isbn/copies/:copyNo
// Change one copy's rental rate
async function updateCopyRentalRate(req, res) {

    try {
        const updatedCopy = await bookCopyModel.updateCopyRentalRate(
            req.params.isbn,
            req.params.copyNo,
            req.body.rentalRate
        );

        if (updatedCopy === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(updatedCopy);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}


// DELETE /books/:isbn/copies/:copyNo
async function deleteCopy(req, res) {

    try {
        const deleted = await bookCopyModel.deleteCopy(
            req.params.isbn,
            req.params.copyNo
        );

        if (deleted === false) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}


// PUT /books/:isbn/copies/:copyNo/rent
// The rent route
async function rentCopy(req, res) {

    // Validate the rent route
    const { error, value } = copySchema.validate(req.params);

    // If validation fails
    if (error)
        return res.status(400).json({
            error: error.details[0].message
        });

    // Store the validated values returned by Joi
    const isbn = value.isbn;
    const copyNo = value.copyNo;

    try {
        const available = await bookCopyModel.checkAvailable(isbn, copyNo);

        if (available === null)
            return res.status(404).json({ error: 'Not found' });

        if (available === false)
            return res.status(409).json({ error: 'Copy is already rented' });

        await bookCopyModel.markRented(isbn, copyNo);

        res.status(200).json({
            ISBN: isbn,
            copyNo: copyNo,
            Status: 'M'
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}


// PUT /books/:isbn/copies/:copyNo/return
// The return route
async function returnCopy(req, res) {

    // Validate route parameters using copySchema
    const { error, value } = copySchema.validate(req.params);

    if (error)
        return res.status(400).json({
            error: error.details[0].message
        });

    try {
        const available = await bookCopyModel.checkAvailable(
            value.isbn,
            value.copyNo
        );

        if (available === null)
            return res.status(404).json({
                error: 'Not found'
            });

        if (available === true)
            return res.status(409).json({
                error: 'Copy is not rented'
            });

        await bookCopyModel.markReturned(value.isbn, value.copyNo);

        res.status(200).json({
            ISBN: value.isbn,
            copyNo: value.copyNo,
            Status: 'D'
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Server error'
        });
    }
}

// Lab 11: POST /books/:isbn/copies

// Fix-it:
// Predict: status 500 Internal Server Error 
// Explain: 
// `const copy = await bookCopyModel.addCopy(value.isbn, value.copyNo, value.rentalRate);' fails 
// because ISBN 0000000099 does not exist in the book table. Insertion is rejected by the foreign key constraint to maintain referential integrity.
// Fix: 
// Add two lines inside the try block:
// const book = await bookModel.getBookByISBN(value.isbn); 
// if (book === null) {
//     return res.status(404).json({ error: 'Not found' });
// } 

// Add a new copy of an existing book
async function createCopy(req, res) {

    const body = req.body || {};

    // Validate the request data
    const { error, value } = addCopySchema.validate({
        isbn: req.params.isbn,
        copyNo: body.copyNo,
        rentalRate: body.rentalRate
    });

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    try {
        // Check whether the book exists
        const book = await bookModel.getBookByISBN(value.isbn);

        if (book === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        // Check whether the copy already exists
        const existing = await bookCopyModel.getCopyByID(
            value.isbn,
            value.copyNo
        );

        if (existing !== null) {
            return res.status(409).json({
                error: 'Copy already exists'
            });
        }

        // Insert the new copy
        const copy = await bookCopyModel.addCopy(
            value.isbn,
            value.copyNo,
            value.rentalRate
        );

        res.status(201).json(copy);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}


// Export Controller functions
module.exports = {
    getCopyByID,
    updateCopyRentalRate,
    deleteCopy,
    rentCopy,
    returnCopy,
    createCopy
};