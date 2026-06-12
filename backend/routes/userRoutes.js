import express from 'express';
import { savePreferences, getProfile } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/preferences', protect, savePreferences);
router.get('/profile', protect, getProfile);

export default router;
