const express = require('express');
const { getProfile, getAllUsers, updateUserStatus } = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { updateStatusSchema } = require('../validators/user.validator');

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.get('/', restrictTo('admin'), getAllUsers);
router.patch('/:id/status', restrictTo('admin'), validate(updateStatusSchema), updateUserStatus);

module.exports = router;