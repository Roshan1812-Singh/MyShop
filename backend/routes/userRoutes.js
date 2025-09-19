const express = require('express');
const router = express.Router();

const User = require('../models/User');
const {protect, admin} = require('../middleware/authMiddleware');

router.get('/', protect, admin, async(req, res) => {
  const users = await User.find({}).select('-password')
  res.json(users)
});

router.delete('/:id', protect, admin, async(req, res) => {
  const user = await User.findById(req.params.id)
  if (user) {
    await user.remove();
    res.json({ message: 'User removed' });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

module.exports = router;