const express = require('express');
const { body } = require('express-validator');
const { addBook, getBooks, getBookById, updateBook, deleteBook } = require('../controllers/bookController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateMiddleware');

const router = express.Router();

router.route('/')
  .get(getBooks)
  .post(protect, authorize('Admin', 'Librarian'), [
    body('title').notEmpty().withMessage('Title is required'),
    body('author').notEmpty().withMessage('Author is required'),
    body('isbn').notEmpty().withMessage('ISBN is required'),
    body('category').notEmpty().withMessage('Category is required'),
    validateRequest
  ], addBook);

router.route('/:id')
  .get(getBookById)
  .put(protect, authorize('Admin', 'Librarian'), updateBook)
  .delete(protect, authorize('Admin'), deleteBook);

module.exports = router;
