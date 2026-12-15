const express = require('express');
const { body } = require('express-validator');
const { borrowBook, returnBook, getBorrowHistory, getOverdueBooks } = require('../controllers/borrowController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', [
  body('bookId').notEmpty().withMessage('Book ID is required'),
  validateRequest
], borrowBook);

router.put('/:id/return', returnBook);
router.get('/history', getBorrowHistory);
router.get('/overdue', authorize('Admin', 'Librarian'), getOverdueBooks);

module.exports = router;
