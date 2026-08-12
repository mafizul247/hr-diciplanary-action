const User = require('../models/User');

// GET /api/users (admin)
exports.getUsers = async (req, res) => {
  const users = await User.find().populate('employee', 'name employeeId department designation');
  res.json(users.map((u) => u.toSafeObject()));
};

// PATCH /api/users/:id (admin) - update role / active status
exports.updateUser = async (req, res) => {
  const { role, isActive, name } = req.body;
  const update = {};
  if (role) update.role = role;
  if (typeof isActive === 'boolean') update.isActive = isActive;
  if (name) update.name = name;

  const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user.toSafeObject());
};

// DELETE /api/users/:id (admin)
exports.deleteUser = async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User removed' });
};
