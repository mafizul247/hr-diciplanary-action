const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const verifyRole = require('../middleware/verifyRole');
const { getCases, getCase, createCase, transitionCase } = require('../controllers/caseController');

router.use(verifyToken);

router.get('/', getCases);
router.get('/:id', getCase);
router.post('/', verifyRole('admin', 'hr_manager'), createCase);
router.patch('/:id/transition', transitionCase); // fine-grained role checks happen inside per action

module.exports = router;
