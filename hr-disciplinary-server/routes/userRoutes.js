const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const verifyRole = require('../middleware/verifyRole');
const { getUsers, updateUser, deleteUser } = require('../controllers/userController');

router.use(verifyToken, verifyRole('admin'));

router.get('/', getUsers);
router.patch('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
