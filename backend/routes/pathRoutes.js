import express from 'express';
import { generatePath, getDashboardData, markTopicCompleted, getNextRecommendation } from '../controllers/pathController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/generate', protect, generatePath);
router.get('/dashboard', protect, getDashboardData);
router.put('/topic/:topicId/complete', protect, markTopicCompleted);
router.get('/recommendation', protect, getNextRecommendation);

export default router;
