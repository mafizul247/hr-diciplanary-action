const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// POST /api/auth/login  (public)
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);
    res.json({ token, user: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

// POST /api/auth/register  (PROTECTED: admin only, see routes)
// Registration is intentionally NOT public. The route is guarded by
// verifyToken + verifyRole('admin') in routes/authRoutes.js, so only
// someone already logged in as an admin can ever reach this handler -
// no extra key needs to be typed in.
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, employee } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'A user with this email already exists' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password,
      role: role || 'employee',
      employee: employee || null,
    });

    res.status(201).json({ user: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
};

// GET /api/auth/me (protected)
exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('employee');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: user.toSafeObject(), employee: user.employee || null });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load profile', error: err.message });
  }
};
