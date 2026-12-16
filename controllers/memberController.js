const User = require('../models/User');

exports.addMember = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const member = await User.create({ name, email, password, role: 'Member' });
    res.status(201).json({
      success: true,
      data: { id: member._id, name: member.name, email: member.email, role: member.role, isActive: member.isActive }
    });
  } catch (error) {
    next(error);
  }
};

exports.getMembers = async (req, res, next) => {
  try {
    const members = await User.find({ role: 'Member' });
    res.status(200).json({ success: true, count: members.length, data: members });
  } catch (error) {
    next(error);
  }
};

exports.getMemberById = async (req, res, next) => {
  try {
    const member = await User.findOne({ _id: req.params.id, role: 'Member' });
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.status(200).json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

exports.updateMember = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const member = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'Member' },
      { name, email },
      { new: true, runValidators: true }
    );
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.status(200).json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

exports.deactivateMember = async (req, res, next) => {
  try {
    const member = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'Member' },
      { isActive: false },
      { new: true }
    );
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.status(200).json({ success: true, message: 'Member deactivated', data: member });
  } catch (error) {
    next(error);
  }
};
