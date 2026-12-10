const express = require('express');
const auth = require('../controllers/authController');
const requireAuth = require('../middleware/requireAuth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.post('/register', asyncHandler(auth.register));
router.post('/login', asyncHandler(auth.login));
router.post('/logout', auth.logout);
router.get('/me', requireAuth, asyncHandler(auth.me));

module.exports = router;
