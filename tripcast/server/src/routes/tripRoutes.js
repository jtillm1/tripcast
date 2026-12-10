const express = require('express');
const trips = require('../controllers/tripController');
const requireAuth = require('../middleware/requireAuth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// Every trip route requires a logged-in user.
router.use(requireAuth);

router.get('/', asyncHandler(trips.listTrips));             // Read all
router.post('/', asyncHandler(trips.createTrip));           // Create
router.get('/:id', asyncHandler(trips.getTrip));            // Read one
router.put('/:id', asyncHandler(trips.updateTrip));         // Update
router.delete('/:id', asyncHandler(trips.deleteTrip));      // Delete
router.get('/:id/forecast', asyncHandler(trips.getTripForecast)); // External API

module.exports = router;
