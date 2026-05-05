const express = require('express');
const { getTickets, createTicket, updateTicket, deleteTicket } = require('../controllers/customerServiceController');

const router = express.Router();
router.get('/', getTickets);
router.post('/', createTicket);
router.put('/:id', updateTicket);
router.delete('/:id', deleteTicket);
module.exports = router;
