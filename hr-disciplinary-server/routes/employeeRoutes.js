const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const verifyRole = require('../middleware/verifyRole');
const {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} = require('../controllers/employeeController');

router.use(verifyToken);

router.get('/', getEmployees);
router.get('/:id', getEmployee);
router.post('/', verifyRole('admin', 'hr_manager'), createEmployee);
router.put('/:id', verifyRole('admin', 'hr_manager'), updateEmployee);
router.delete('/:id', verifyRole('admin'), deleteEmployee);

module.exports = router;
