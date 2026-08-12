const Employee = require('../models/Employee');

// GET /api/employees (any authenticated user - hr/admin/manager see all, employee sees own via /me)
exports.getEmployees = async (req, res) => {
  const employees = await Employee.find().sort({ createdAt: -1 });
  res.json(employees);
};

// GET /api/employees/:id
exports.getEmployee = async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return res.status(404).json({ message: 'Employee not found' });
  res.json(employee);
};

// POST /api/employees (admin, hr_manager)
exports.createEmployee = async (req, res) => {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json(employee);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create employee', error: err.message });
  }
};

// PUT /api/employees/:id (admin, hr_manager)
exports.updateEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!employee) return res.status(404).json({ message: 'Employee not found' });
  res.json(employee);
};

// DELETE /api/employees/:id (admin)
exports.deleteEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndDelete(req.params.id);
  if (!employee) return res.status(404).json({ message: 'Employee not found' });
  res.json({ message: 'Employee removed' });
};
