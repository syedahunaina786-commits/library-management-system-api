const Book = require('../models/Book');
const User = require('../models/User');
const Borrow = require('../models/Borrow');

exports.borrowBook = async (req, res, next) => {
  try {
    const memberId = req.body.memberId || req.user._id;
    const { bookId, days = 14 } = req.body;
    const maxLimit = Number(process.env.MAX_BORROW_LIMIT) || 3;

    const member = await User.findById(memberId);
    if (!member || !member.isActive) {
      return res.status(404).json({ success: false, message: 'Active member not found' });
    }

    const activeBorrows = await Borrow.countDocuments({ member: memberId, status: 'Borrowed' });
    if (activeBorrows >= maxLimit) {
      return res.status(400).json({ success: false, message: `Borrow limit (${maxLimit}) reached` });
    }

    const book = await Book.findById(bookId);
    if (!book || book.availableCopies < 1) {
      return res.status(400).json({ success: false, message: 'Book is currently unavailable' });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + Number(days));

    const record = await Borrow.create({ member: memberId, book: bookId, dueDate });
    book.availableCopies -= 1;
    await book.save();

    res.status(201).json({ success: true, message: 'Book borrowed successfully', data: record });
  } catch (error) {
    next(error);
  }
};

exports.returnBook = async (req, res, next) => {
  try {
    const record = await Borrow.findById(req.params.id);
    if (!record || record.status === 'Returned') {
      return res.status(400).json({ success: false, message: 'Invalid or already returned record' });
    }

    const returnDate = new Date();
    let fine = 0;
    if (returnDate > record.dueDate) {
      const overdueDays = Math.ceil((returnDate - record.dueDate) / (1000 * 60 * 60 * 24));
      fine = overdueDays * (Number(process.env.FINE_PER_DAY) || 50);
    }

    record.returnDate = returnDate;
    record.status = 'Returned';
    record.fine = fine;
    await record.save();

    await Book.findByIdAndUpdate(record.book, { $inc: { availableCopies: 1 } });

    res.status(200).json({ success: true, message: 'Book returned successfully', fine, data: record });
  } catch (error) {
    next(error);
  }
};

exports.getBorrowHistory = async (req, res, next) => {
  try {
    const filter = req.user.role === 'Member' ? { member: req.user._id } : {};
    const history = await Borrow.find(filter)
      .populate('member', 'name email')
      .populate('book', 'title author isbn')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: history.length, data: history });
  } catch (error) {
    next(error);
  }
};

exports.getOverdueBooks = async (req, res, next) => {
  try {
    const overdue = await Borrow.find({ status: 'Borrowed', dueDate: { $lt: new Date() } })
      .populate('member', 'name email')
      .populate('book', 'title author isbn');
    res.status(200).json({ success: true, count: overdue.length, data: overdue });
  } catch (error) {
    next(error);
  }
};
