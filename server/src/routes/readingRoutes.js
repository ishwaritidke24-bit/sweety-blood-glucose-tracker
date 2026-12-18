const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const {
  createReading,
  listReadings,
  getReading,
  updateReading,
  deleteReading,
} = require('../controllers/readingController');

const router = express.Router();

router.use(requireAuth);

router.post('/', createReading);
router.get('/', listReadings);
router.get('/:id', getReading);
router.put('/:id', updateReading);
router.delete('/:id', deleteReading);

module.exports = router;
