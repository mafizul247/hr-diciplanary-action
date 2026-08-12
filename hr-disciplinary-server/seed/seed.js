// Run with: npm run seed
// Creates the admin account, a handful of dummy users with different roles,
// and dummy employees so the app is usable immediately after setup.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Employee = require('../models/Employee');
const DisciplinaryCase = require('../models/DisciplinaryCase');

const run = async () => {
  await connectDB();

  console.log('Clearing existing users, employees and cases...');
  await User.deleteMany({});
  await Employee.deleteMany({});
  await DisciplinaryCase.deleteMany({});

  console.log('Creating employees...');
  const employees = await Employee.insertMany([
    {
      employeeId: 'EMP-0001',
      name: 'Md. Karim Hossain',
      email: 'karim.hossain@example.com',
      phone: '01710000001',
      department: 'Production',
      designation: 'Machine Operator',
      joiningDate: new Date('2019-03-01'),
      status: 'active',
      previousRecord: 'No prior disciplinary record',
    },
    {
      employeeId: 'EMP-0002',
      name: 'Rima Akter',
      email: 'rima.akter@example.com',
      phone: '01710000002',
      department: 'Accounts',
      designation: 'Accounts Officer',
      joiningDate: new Date('2020-07-15'),
      status: 'active',
      previousRecord: 'One verbal warning in 2023 for late attendance',
    },
    {
      employeeId: 'EMP-0003',
      name: 'Jasim Uddin',
      email: 'jasim.uddin@example.com',
      phone: '01710000003',
      department: 'Warehouse',
      designation: 'Store Keeper',
      joiningDate: new Date('2018-01-10'),
      status: 'active',
      previousRecord: 'No prior disciplinary record',
    },
    {
      employeeId: 'EMP-0004',
      name: 'Sultana Parvin',
      email: 'sultana.parvin@example.com',
      phone: '01710000004',
      department: 'HR',
      designation: 'HR Executive',
      joiningDate: new Date('2021-05-20'),
      status: 'active',
      previousRecord: 'No prior disciplinary record',
    },
    {
      employeeId: 'EMP-0005',
      name: 'Abdul Malek',
      email: 'abdul.malek@example.com',
      phone: '01710000005',
      department: 'Security',
      designation: 'Security Guard',
      joiningDate: new Date('2022-02-01'),
      status: 'active',
      previousRecord: 'No prior disciplinary record',
    },
  ]);

  console.log('Creating users...');

  // Admin: full access to every module
  const admin = await User.create({
    name: 'System Administrator',
    email: 'admin@gmail.com',
    password: '789654',
    role: 'admin',
  });

  // Dummy HR manager - creates/manages disciplinary cases
  const hrManager = await User.create({
    name: 'Shahriar Hasan Samid',
    email: 'hr.manager@example.com',
    password: 'hr123456',
    role: 'hr_manager',
  });

  // Dummy department manager - reviews cases, adds remarks
  const deptManager = await User.create({
    name: 'Nasrin Sultana',
    email: 'dept.manager@example.com',
    password: 'dept123456',
    role: 'dept_manager',
  });

  // Dummy employee-role users, linked to employee records so they can log in
  // and see only their own case(s)
  const employeeUser1 = await User.create({
    name: employees[0].name,
    email: employees[0].email,
    password: 'emp123456',
    role: 'employee',
    employee: employees[0]._id,
  });

  const employeeUser2 = await User.create({
    name: employees[1].name,
    email: employees[1].email,
    password: 'emp123456',
    role: 'employee',
    employee: employees[1]._id,
  });

  console.log('Creating a sample disciplinary case (Misconduct Identified stage)...');
  await DisciplinaryCase.create({
    caseId: `DC-${new Date().getFullYear()}-0001`,
    employee: employees[2]._id, // Jasim Uddin
    misconductType: 'habitual_late_attendance',
    description: 'Reported late to duty on 9 occasions over the last 45 days despite verbal counselling.',
    status: 'misconduct_identified',
    createdBy: hrManager._id,
    timeline: [
      {
        stage: 'misconduct_identified',
        remarks: 'Case opened by HR after repeated attendance issues flagged by shift supervisor',
        by: hrManager._id,
        byName: hrManager.name,
      },
    ],
  });

  console.log('\nSeed complete.\n');
  console.log('Login credentials:');
  console.table([
    { role: 'admin', email: admin.email, password: '789654' },
    { role: 'hr_manager', email: hrManager.email, password: 'hr123456' },
    { role: 'dept_manager', email: deptManager.email, password: 'dept123456' },
    { role: 'employee', email: employeeUser1.email, password: 'emp123456', note: employees[0].name },
    { role: 'employee', email: employeeUser2.email, password: 'emp123456', note: employees[1].name },
  ]);

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
