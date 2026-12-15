const express = require('express');
const { body } = require('express-validator');
const { addMember, getMembers, getMemberById, updateMember, deactivateMember } = require('../controllers/memberController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('Admin', 'Librarian'));

router.route('/')
  .get(getMembers)
  .post([
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    validateRequest
  ], addMember);

router.route('/:id')
  .get(getMemberById)
  .put(updateMember);

router.patch('/:id/deactivate', deactivateMember);

module.exports = router;
