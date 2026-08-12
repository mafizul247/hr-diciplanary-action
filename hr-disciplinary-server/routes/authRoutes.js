const express = require('express');
const router = express.Router();
const { login, register, me } = require('../controllers/authController');
const verifyToken = require('../middleware/verifyToken');
const verifyRole = require('../middleware/verifyRole');

router.post('/login', login);

// Registration is protected: must be logged in AND be an admin.
// There is no public sign-up route anywhere in this API.
router.post('/register', verifyToken, verifyRole('admin'), register);

router.get('/me', verifyToken, me);

module.exports = router;
