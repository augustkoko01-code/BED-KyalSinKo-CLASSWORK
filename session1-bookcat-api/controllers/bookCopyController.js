
const bookCopyModel = require('../models/bookCopyModel');
const Joi = require('joi');


// Validate ISBN and copy number for rent and return
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).required()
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


// Export Controller functions
module.exports = {
    getCopyByID,
    updateCopyRentalRate,
    deleteCopy,
    rentCopy,
    returnCopy
};
