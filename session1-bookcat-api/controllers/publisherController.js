
const publisherModel = require('../models/publisherModel');


// GET /publishers
async function getAllPublishers(req, res) {

    try {
        const publishers = await publisherModel.getAllPublishers();

        res.status(200).json(publishers);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}


// GET /publishers/:id
async function getPublisherByID(req, res) {

    const publisherId = Number(req.params.id);

    if (!Number.isInteger(publisherId)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    try {
        const publisher = await publisherModel.getPublisherByID(publisherId);

        if (publisher === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(publisher);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}


// POST /publishers
async function createPublisher(req, res) {

    try {
        const newPublisher = await publisherModel.createPublisher(
            req.body.id,
            req.body.name
        );

        res.status(201).json(newPublisher);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}


// PUT /publishers/:id
async function updatePublisher(req, res) {

    const publisherId = Number(req.params.id);

    if (!Number.isInteger(publisherId)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    try {
        const updatedPublisher = await publisherModel.updatePublisher(
            publisherId,
            req.body.name
        );

        if (updatedPublisher === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(updatedPublisher);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}


// DELETE /publishers/:id
async function deletePublisher(req, res) {

    const publisherId = Number(req.params.id);

    if (!Number.isInteger(publisherId)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    try {
        const deleted = await publisherModel.deletePublisher(publisherId);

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


// Export Controller functions
module.exports = {
    getAllPublishers,
    getPublisherByID,
    createPublisher,
    updatePublisher,
    deletePublisher
};
