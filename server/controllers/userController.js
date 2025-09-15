const User = require('../models/User');
const bcrypt = require('bcrypt');

const getUsers = async (req, res) => {
  const { search } = req.query;
  try {
    const query = { role: 'user' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const users = await User.find(query).select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

const createUser = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User exists' });
    user = new User({ name, email, password: await bcrypt.hash(password, 10), role: 'user' });
    await user.save();
    res.json({ id: user._id, name, email, role: user.role });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;
  try {
    const user = await User.findByIdAndUpdate(id, { name, email }, { new: true }).select('-password');
    if (!user || user.role !== 'user') return res.status(404).json({ msg: 'User not found or not editable' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findByIdAndDelete(id);
    if (!user || user.role !== 'user') return res.status(404).json({ msg: 'User not found or not editable' });
    res.json({ msg: 'User deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

const uploadProfile = async (req, res) => {
  const { id } = req.params;
  try {
    if (!id || !req.file) {
      return res.status(400).json({ msg: 'Invalid user ID or no file uploaded' });
    }
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ msg: 'User not found' });
    user.profileImage = `/Uploads/${req.file.filename}`;
    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role, profileImage: user.profileImage });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
};

module.exports = { getUsers, createUser, updateUser, deleteUser, uploadProfile };