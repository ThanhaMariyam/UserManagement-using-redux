const express = require('express');
const router = express.Router();
const { login, register, getUser } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', login);
router.post('/register', register);
router.get('/me', protect, getUser);

module.exports = router;