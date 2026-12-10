const express = require('express');
const weather = require('../controllers/weatherController');
const requireAuth = require('../middleware/requireAuth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/search', requireAuth, asyncHandler(weather.searchCity));

module.exports = router;
